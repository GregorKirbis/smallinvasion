/**
 * SMALLINVASION — Phase 3B / 4 Cinematic Procedural Web Audio Engine (0 KB External Files)
 * Inspired by Interstellar / Dune / Hans Zimmer / Igloo.inc aerospace launch-to-deep-space scores.
 * Strict Compliance:
 *  - MUTED by default (WCAG 1.4.2), lazy AudioContext only on explicit user click
 *  - Zero exponentialRampToValueAtTime(0, ...): strictly uses AUDIO_EPS (0.0001) floor
 *  - Zero GC / zero node allocation inside updateFlightState()
 */

import {
  buildPersistentGraph,
  clamp,
  createBiquad,
  createBrassOrganWave,
  createShimmerWave,
  createSoftClipCurve,
  createStereoRumbleNoiseBuffer,
  playStereoChordSwell,
  routeDryWet,
  scheduleAdsrGain,
  triggerPitchSweep,
} from './audio-dsp.js';

export class ProceduralSpatialAudio {
  constructor(reducedMotion = false) {
    this.ctx = null;
    this.graph = null;
    this.assets = null;
    this.enabled = false;
    this.reducedMotion = Boolean(reducedMotion);
    this.suspendTimer = null;

    this.last = { windHz: 180, windGain: 0, engHz: 120, engGain: 0, subGain: 0, organHz: 320, organGain: 0 };
    this.visualEnergy = 0;
    this.eventEnergy = 0;
    this.lastFrameMs = 0;
    this.hasSeparated = false;
    this.lastSeparationMs = 0;
    this.lastSignalPingMs = 0;
    this.lastWaypointMs = 0;

    this.onVisChange = () => {
      if (!this.ctx || !this.graph) return;
      if (typeof document !== 'undefined' && document.hidden) {
        this.fadeOutAndSuspend();
      } else if (this.enabled) {
        void this.fadeInAndResume();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.onVisChange);
    }
  }

  setReducedMotion(reduced) {
    this.reducedMotion = Boolean(reduced);
    if (this.graph && this.ctx && this.ctx.state !== 'closed') {
      this.graph.organLfoDepth.gain.setTargetAtTime(this.reducedMotion ? 0 : 95, this.ctx.currentTime, 0.08);
    }
  }

  getVisualEnergy() {
    return this.enabled ? this.visualEnergy : 0;
  }

  isGraphReady() {
    return Boolean(this.enabled && this.ctx && this.ctx.state !== 'closed' && this.graph && this.assets);
  }

  smoothParam(param, key, target, tau, deadband, now) {
    if (Math.abs(target - this.last[key]) >= deadband) {
      this.last[key] = target;
      param.setTargetAtTime(target, now, tau);
    }
  }

  initOnce() {
    if (this.ctx || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;
    this.assets = {
      brassWave: createBrassOrganWave(ctx),
      shimmerWave: createShimmerWave(ctx),
      noiseBuffer: createStereoRumbleNoiseBuffer(ctx, 3.0),
      softClipCurve: createSoftClipCurve(2.4, 2049),
    };
    this.graph = buildPersistentGraph(ctx, this.assets, this.reducedMotion);
  }

  async toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.initOnce();
      await this.fadeInAndResume();
      this.playHudTick(1.06);
      this.playIgnitionSwell();
    } else {
      this.fadeOutAndSuspend();
    }
    return this.enabled;
  }

  async fadeInAndResume() {
    if (!this.ctx || !this.graph || this.ctx.state === 'closed') return;
    if (this.suspendTimer) {
      clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.graph.masterGain.gain.cancelScheduledValues(now);
    this.graph.masterGain.gain.setTargetAtTime(0.42, now, 0.12);
  }

  fadeOutAndSuspend() {
    if (!this.ctx || !this.graph || this.ctx.state === 'closed') return;
    const now = this.ctx.currentTime;
    this.graph.masterGain.gain.cancelScheduledValues(now);
    this.graph.masterGain.gain.setTargetAtTime(0.0, now, 0.022);
    this.visualEnergy = 0;
    this.eventEnergy = 0;
    this.suspendTimer = setTimeout(() => {
      const hidden = typeof document !== 'undefined' && document.hidden;
      if (this.ctx && this.ctx.state === 'running' && (!this.enabled || hidden)) {
        void this.ctx.suspend();
      }
    }, 95);
  }

  /** 0-GC continuous update called from RAF / useFrame across the 5-scene flight arc. */
  updateFlightState(t, speed01, sceneIdx, nowMs = performance.now()) {
    if (!this.isGraphReady()) {
      this.visualEnergy = 0;
      return;
    }
    if (typeof document !== 'undefined' && document.hidden) return;

    const dtSec = this.lastFrameMs > 0 ? clamp((nowMs - this.lastFrameMs) * 0.001, 0, 0.1) : 0.016;
    this.lastFrameMs = nowMs;
    this.eventEnergy = Math.max(0, this.eventEnergy - dtSec * 0.65);

    const g = this.graph;
    const s = this.reducedMotion ? 0 : clamp(speed01, 0, 1);
    const now = this.ctx.currentTime;
    const airDensity = t > 0.56 ? 0.035 : t > 0.44 ? 0.52 - ((t - 0.44) / 0.12) * 0.485 : 1.0;
    const ignitionBoost = clamp((t - 0.005) / 0.045, 0, 1);

    const targetWindHz =
      t > 0.56 ? 95 + s * 65 : t < 0.12 ? 210 + s * 320 : 190 + Math.pow(s, 0.8) * 1460 * airDensity;
    const targetWindGain = t < 0.12 ? 0.14 + s * 0.18 : 0.016 + (0.1 + s * 0.25) * airDensity;
    this.smoothParam(g.windFilter.frequency, 'windHz', targetWindHz, 0.045, 2.0, now);
    this.smoothParam(g.windGain.gain, 'windGain', targetWindGain, 0.055, 0.002, now);

    const engFade = t < 0.445 ? 1.0 - clamp((t - 0.35) / 0.095, 0, 1) : 0.0;
    const targetEng = t < 0.445 ? (0.13 + 0.15 * ignitionBoost + s * 0.11) * engFade : 0.0;
    const targetSub = t < 0.445 ? (0.12 + 0.13 * ignitionBoost + s * 0.08) * engFade : 0.0;
    const targetEngHz = 105 + ignitionBoost * 55 + s * 115;
    this.smoothParam(g.engineGain.gain, 'engGain', targetEng, 0.06, 0.002, now);
    this.smoothParam(g.subGain.gain, 'subGain', targetSub, 0.06, 0.002, now);
    this.smoothParam(g.engineFilter.frequency, 'engHz', targetEngHz, 0.06, 2.0, now);

    const ascentMix = clamp((t - 0.12) / 0.32, 0, 1);
    const orbitMix = clamp((t - 0.44) / 0.42, 0, 1);
    this.smoothParam(g.organGain.gain, 'organGain', 0.075 + ascentMix * 0.09 + orbitMix * 0.08, 0.14, 0.002, now);
    this.smoothParam(g.organFilter.frequency, 'organHz', 310 + ascentMix * 310 + orbitMix * 240, 0.14, 2.0, now);

    if (!this.hasSeparated && t >= 0.435) {
      this.hasSeparated = true;
      if (nowMs - this.lastSeparationMs > 900) {
        this.lastSeparationMs = nowMs;
        this.playStageSeparation();
      }
    } else if (this.hasSeparated && t <= 0.36) {
      this.hasSeparated = false;
    }

    if (sceneIdx === 4 && t > 0.9 && !this.reducedMotion && nowMs - this.lastSignalPingMs > 4600) {
      this.lastSignalPingMs = nowMs;
      this.playSignalEcho();
    }

    const baseEnergy = 0.24 + s * 0.46 + (t < 0.14 ? 0.18 : 0) + orbitMix * 0.14;
    this.visualEnergy = clamp(baseEnergy + this.eventEnergy, 0, 1);
  }

  playIgnitionSwell() {
    if (!this.isGraphReady()) return;
    this.eventEnergy = 0.28;
    const { brassWave } = this.assets;
    const voices = [[55.0, brassWave, 0.0, 0.42], [73.42, brassWave, -0.35, 0.34], [110.0, brassWave, 0.35, 0.28]];
    playStereoChordSwell(this.ctx, this.graph, voices, {
      lpStart: 140, lpPeak: 430, lpEnd: 180, lpIdle: 210, lpPeakAt: 0.45, lpEndAt: 1.15,
      attack: 0.22, hold: 0.08, peakGain: 0.16, release: 0.85, dry: 0.72, wet: 0.78, reducedMotion: this.reducedMotion,
    });
  }

  /** Cinema sub-drop boom (96 -> 26 Hz) + heavy metallic bolt release + wide stereo vent hiss. */
  playStageSeparation() {
    if (!this.isGraphReady()) return;
    const t0 = this.ctx.currentTime;
    this.eventEnergy = 0.45;

    const boomLp = createBiquad(this.ctx, 'lowpass', 300, 0.9);
    const boomEnv = this.ctx.createGain();
    const boomStop = scheduleAdsrGain(boomEnv.gain, t0, 0.008, 0.46, 1.4);
    boomLp.connect(boomEnv);
    routeDryWet(this.ctx, boomEnv, this.graph, 0.9, 0.62);

    const subBoom = boomLp;
    triggerPitchSweep(this.ctx, 'sine', 96, 26, 0.42, subBoom, boomStop);
    const punchShaper = this.ctx.createWaveShaper();
    punchShaper.curve = this.assets.softClipCurve;
    punchShaper.connect(boomLp);
    triggerPitchSweep(this.ctx, 'triangle', 148, 36, 0.28, punchShaper, boomStop);

    const boltBp = createBiquad(this.ctx, 'bandpass', 680, 2.2);
    const boltEnv = this.ctx.createGain();
    const boltStop = scheduleAdsrGain(boltEnv.gain, t0, 0.004, 0.24, 0.2);
    boltBp.connect(boltEnv);
    routeDryWet(this.ctx, boltEnv, this.graph, 0.78, 0.78);
    triggerPitchSweep(this.ctx, 'triangle', 540, 389, 0.16, boltBp, boltStop);
    triggerPitchSweep(this.ctx, 'sawtooth', 830, 598, 0.16, boltBp, boltStop);

    const ventSrc = this.ctx.createBufferSource();
    ventSrc.buffer = this.assets.noiseBuffer;
    const ventHp = createBiquad(this.ctx, 'highpass', 380, 0.7);
    const ventLp = createBiquad(this.ctx, 'lowpass', 3200, 0.7);
    ventLp.frequency.exponentialRampToValueAtTime(420, t0 + 0.85);
    const ventEnv = this.ctx.createGain();
    const ventStop = scheduleAdsrGain(ventEnv.gain, t0, 0.012, 0.25, 0.92);
    ventSrc.connect(ventHp).connect(ventLp).connect(ventEnv);
    routeDryWet(this.ctx, ventEnv, this.graph, 0.72, 0.56);
    ventSrc.start(t0, 0.15);
    ventSrc.stop(ventStop);
  }

  /** Dark cinematic brass/organ "braaam" chord swell around waypoint freqHz. */
  playWaypointHarmonic(freqHz) {
    if (!this.isGraphReady()) return;
    const nowMs = performance.now();
    if (nowMs - this.lastWaypointMs < 180) return;
    this.lastWaypointMs = nowMs;
    this.eventEnergy = 0.34;

    const f = Math.max(55, freqHz || 196);
    const { brassWave, shimmerWave } = this.assets;
    const chord = [
      [f * 0.5, brassWave, 0.0, 0.36],
      [f * 0.996, brassWave, -0.45, 0.26],
      [f * 1.004, brassWave, 0.45, 0.26],
      [f * 1.5, shimmerWave, 0.24, 0.15],
    ];
    playStereoChordSwell(this.ctx, this.graph, chord, {
      q: 1.15, lpStart: 210, lpPeak: 1320, lpEnd: 340, lpIdle: 440, lpPeakAt: 0.28, lpEndAt: 2.25,
      attack: 0.22, hold: 0.12, peakGain: 0.22, release: 2.05, dry: 0.72, wet: 0.88, reducedMotion: this.reducedMotion,
    });
  }

  /** Haunting Deep-Space Contact Pulse: warm D4 + A4 harmonic bloom & sub-bass heartbeat. */
  playSignalEcho() {
    if (!this.isGraphReady()) return;
    const t0 = this.ctx.currentTime;
    this.eventEnergy = 0.28;
    const { shimmerWave } = this.assets;
    const tones = [[293.66, shimmerWave, -0.32, 0.55], [440.0, shimmerWave, 0.32, 0.42], [587.33, shimmerWave, 0.0, 0.18]];
    playStereoChordSwell(this.ctx, this.graph, tones, {
      q: 1.2, lpStart: 420, lpPeak: 1650, lpEnd: 440, lpIdle: 520, lpPeakAt: 0.22, lpEndAt: 2.5,
      attack: 0.14, hold: 0.1, peakGain: 0.13, release: 2.45, dry: 0.55, wet: 0.95, reducedMotion: this.reducedMotion,
    });

    const pulseEnv = this.ctx.createGain();
    const pulseStop = scheduleAdsrGain(pulseEnv.gain, t0, 0.045, 0.18, 1.05);
    pulseEnv.connect(this.graph.masterGain);
    triggerPitchSweep(this.ctx, 'sine', 55.0, 36.71, 0.55, pulseEnv, pulseStop);
  }

  /** Dramatic resonant D-minor/fifth confirmation swell with long cathedral reverb tail. */
  playTransmitConfirm() {
    if (!this.isGraphReady()) return;
    this.eventEnergy = 0.42;
    const { brassWave, shimmerWave } = this.assets;
    const chord = [
      [73.42, brassWave, 0.0, 0.34], [146.83, brassWave, -0.3, 0.25],
      [220.0, shimmerWave, 0.3, 0.24], [293.66, shimmerWave, -0.5, 0.2], [349.23, shimmerWave, 0.5, 0.15],
    ];
    playStereoChordSwell(this.ctx, this.graph, chord, {
      q: 1.0, lpStart: 300, lpPeak: 1950, lpEnd: 460, lpIdle: 520, lpPeakAt: 0.26, lpEndAt: 2.7,
      attack: 0.14, hold: 0.2, peakGain: 0.22, release: 2.55, dry: 0.68, wet: 0.92, reducedMotion: this.reducedMotion,
    });
  }

  /** Crisp, dark tactile aerospace mechanical switch click (low-mid weight + subtle reverb). */
  playHudTick(pitch = 1.0) {
    if (!this.isGraphReady()) return;
    const t0 = this.ctx.currentTime;
    const p = clamp(pitch, 0.6, 1.8);

    const src = this.ctx.createBufferSource();
    src.buffer = this.assets.noiseBuffer;
    src.playbackRate.setValueAtTime(p * (0.97 + Math.random() * 0.06), t0);
    const bp = createBiquad(this.ctx, 'bandpass', 1380 * p, 2.1);
    const nEnv = this.ctx.createGain();
    const nStop = scheduleAdsrGain(nEnv.gain, t0, 0.003, 0.16, 0.015);
    src.connect(bp).connect(nEnv);
    routeDryWet(this.ctx, nEnv, this.graph, 0.95, 0.16);
    src.start(t0, Math.random() * 0.6);
    src.stop(nStop);

    const bEnv = this.ctx.createGain();
    const bStop = scheduleAdsrGain(bEnv.gain, t0, 0.003, 0.14, 0.018);
    bEnv.connect(this.graph.masterGain);
    triggerPitchSweep(this.ctx, 'sine', 175 * p, 70, 0.016, bEnv, bStop);
  }

  playHoverTick() {
    this.playHudTick(1.16);
  }

  dispose() {
    this.enabled = false;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisChange);
    }
    if (this.suspendTimer) clearTimeout(this.suspendTimer);
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
    }
    this.ctx = null;
    this.graph = null;
    this.assets = null;
  }
}
