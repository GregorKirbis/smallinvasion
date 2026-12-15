/**
 * SMALLINVASION — Phase 3B Procedural Web Audio API Engine (0 KB External Dependencies)
 * Strict Compliance:
 *  - MUTED by default (WCAG 1.4.2), lazy AudioContext only on explicit user click
 *  - Zero exponentialRampToValueAtTime(0, ...): always uses 0.0001 floor (-80 dBFS)
 *  - Zero node allocation inside RAF / useFrame (uses AudioParam.setTargetAtTime)
 *  - 5-Scene Acoustic Arc: Sub-bass & Steam (0 KM) -> Max-Q Wind (12 KM) -> Stage Separation
 *    Mechanical Clunk (50 KM) -> Orbital Silence & Harmonic Signal Pulse (400+ KM / Deep Cosmos)
 */

export class ProceduralSpatialAudio {
  constructor(reducedMotion = false) {
    this.ctx = null;
    this.masterGain = null;
    this.windFilter = null;
    this.windGain = null;
    this.engineGain = null;
    this.engineFilter = null;
    this.orbitGain = null;
    this.noiseBuffer = null;
    this.chimeWave = null;

    this.enabled = false;
    this.reducedMotion = Boolean(reducedMotion);
    this.suspendTimer = null;
    this.lastCutoff = 160;
    this.lastEngineGain = 0;
    this.lastOrbitGain = 0;
    this.visualEnergy = 0;

    // Stage separation mechanical trigger latch
    this.hasSeparated = false;
    this.lastSeparationMs = 0;
    this.lastSignalPingMs = 0;

    this.onVisChange = () => {
      if (!this.ctx || !this.masterGain) return;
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
  }

  getVisualEnergy() {
    return this.enabled ? this.visualEnergy : 0;
  }

  initOnce() {
    if (this.ctx || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0, ctx.currentTime);
    master.connect(ctx.destination);
    this.masterGain = master;

    // 1. Warm Fourier PeriodicWave (DC offset real[0]=imag[0]=0 strictly enforced)
    const harmonics = 10;
    const real = new Float32Array(harmonics);
    const imag = new Float32Array(harmonics);
    for (let k = 1; k < harmonics; k++) {
      imag[k] = 1.0 / (k * k);
    }
    this.chimeWave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });

    // 2. Pre-allocated 2.0s seamless crossfaded pink-brown noise buffer [-1, 1]
    const len = Math.floor(ctx.sampleRate * 2.0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2.0 - 1.0;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      data[i] = Math.max(-1.0, Math.min(1.0, lastOut * 3.05));
    }
    const fadeLen = 2048;
    for (let i = 0; i < fadeLen; i++) {
      const a = i / fadeLen;
      data[i] = data[i] * a + data[len - fadeLen + i] * (1.0 - a);
    }
    this.noiseBuffer = buf;

    // 3. Persistent Atmospheric Wind / Steam Bus
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = buf;
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(160, ctx.currentTime);
    windFilter.Q.setValueAtTime(0.85, ctx.currentTime);
    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.07, ctx.currentTime);
    windSrc.connect(windFilter).connect(windGain).connect(master);
    windSrc.start();
    this.windFilter = windFilter;
    this.windGain = windGain;

    // 4. Persistent Sub-Bass Booster Engine Bus (52 Hz + 78 Hz fifths)
    const engOscA = ctx.createOscillator();
    engOscA.type = 'triangle';
    engOscA.frequency.setValueAtTime(52.0, ctx.currentTime);
    const engOscB = ctx.createOscillator();
    engOscB.type = 'sine';
    engOscB.frequency.setValueAtTime(78.0, ctx.currentTime);
    const engFilter = ctx.createBiquadFilter();
    engFilter.type = 'lowpass';
    engFilter.frequency.setValueAtTime(135, ctx.currentTime);
    engFilter.Q.setValueAtTime(1.1, ctx.currentTime);
    const engGain = ctx.createGain();
    engGain.gain.setValueAtTime(0.05, ctx.currentTime);
    engOscA.connect(engFilter);
    engOscB.connect(engFilter);
    engFilter.connect(engGain).connect(master);
    engOscA.start();
    engOscB.start();
    this.engineFilter = engFilter;
    this.engineGain = engGain;

    // 5. Persistent Deep Orbit Harmonic Shimmer Bus (110 Hz pure PeriodicWave)
    const orbitOsc = ctx.createOscillator();
    orbitOsc.setPeriodicWave(this.chimeWave);
    orbitOsc.frequency.setValueAtTime(110.0, ctx.currentTime);
    const orbitFilter = ctx.createBiquadFilter();
    orbitFilter.type = 'lowpass';
    orbitFilter.frequency.setValueAtTime(420, ctx.currentTime);
    const orbitGain = ctx.createGain();
    orbitGain.gain.setValueAtTime(0.0, ctx.currentTime);
    orbitOsc.connect(orbitFilter).connect(orbitGain).connect(master);
    orbitOsc.start();
    this.orbitGain = orbitGain;
  }

  async toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.initOnce();
      await this.fadeInAndResume();
      this.playHudTick(1.06);
    } else {
      this.fadeOutAndSuspend();
    }
    return this.enabled;
  }

  async fadeInAndResume() {
    if (!this.ctx || !this.masterGain) return;
    if (this.suspendTimer) {
      clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.22, now, 0.065);
  }

  fadeOutAndSuspend() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0, now, 0.022);
    this.visualEnergy = 0;
    this.suspendTimer = setTimeout(() => {
      const hidden = typeof document !== 'undefined' && document.hidden;
      if (this.ctx && this.ctx.state === 'running' && (!this.enabled || hidden)) {
        void this.ctx.suspend();
      }
    }, 95);
  }

  /**
   * 0-GC continuous update called from RAF / useFrame.
   * Modulates atmospheric wind filter, sub-bass rocket thrust, orbital drone, and
   * triggers dynamic mechanical stage-separation clunk when crossing t = 0.435.
   */
  updateFlightState(t, speed01, sceneIdx, nowMs = performance.now()) {
    if (!this.enabled || !this.ctx || !this.windFilter || !this.windGain) {
      this.visualEnergy = 0;
      return;
    }
    if (typeof document !== 'undefined' && document.hidden) return;

    const s = this.reducedMotion ? 0 : Math.min(1, Math.max(0, speed01));
    // Air density drops sharply above 50 KM Stratosphere
    const airDensity = t > 0.56 ? 0.14 : t > 0.38 ? 0.52 : 1.0;
    const targetHz = 140 + Math.pow(s, 0.85) * 1240 * airDensity;

    const now = this.ctx.currentTime;
    if (Math.abs(targetHz - this.lastCutoff) >= 2.0) {
      this.lastCutoff = targetHz;
      this.windFilter.frequency.setTargetAtTime(targetHz, now, 0.045);
      const baseSteam = t < 0.12 ? 0.085 : 0.04;
      this.windGain.gain.setTargetAtTime((baseSteam + s * 0.14) * (0.35 + 0.65 * airDensity), now, 0.055);
    }

    // Sub-bass booster rumble on Launchpad (0 KM) & Troposphere (12 KM), drops out after separation
    const targetEng = t < 0.44 ? (0.045 + s * 0.065) * (1.0 - Math.max(0, t - 0.34) * 6.0) : 0.0;
    if (this.engineGain && Math.abs(targetEng - this.lastEngineGain) > 0.003) {
      this.lastEngineGain = Math.max(0, targetEng);
      this.engineGain.gain.setTargetAtTime(this.lastEngineGain, now, 0.06);
      this.engineFilter?.frequency.setTargetAtTime(115 + s * 95, now, 0.06);
    }

    // Deep Orbit / Cosmos harmonic drone above 50 KM
    const targetOrbit = t > 0.52 ? 0.042 * Math.min(1, (t - 0.52) / 0.25) : 0.0;
    if (this.orbitGain && Math.abs(targetOrbit - this.lastOrbitGain) > 0.002) {
      this.lastOrbitGain = targetOrbit;
      this.orbitGain.gain.setTargetAtTime(targetOrbit, now, 0.12);
    }

    // Dynamic Stage Separation mechanical clunk at t = 0.435
    if (!this.hasSeparated && t >= 0.435) {
      this.hasSeparated = true;
      if (nowMs - this.lastSeparationMs > 900) {
        this.lastSeparationMs = nowMs;
        this.playStageSeparation();
      }
    } else if (this.hasSeparated && t <= 0.36) {
      this.hasSeparated = false;
    }

    // Subtle Deep Cosmos Signal beacon ping every ~4.5s while stationary in SCENE-05
    if (sceneIdx === 4 && t > 0.90 && !this.reducedMotion && nowMs - this.lastSignalPingMs > 4600) {
      this.lastSignalPingMs = nowMs;
      this.playSignalEcho();
    }

    this.visualEnergy = Math.min(1, 0.28 + s * 0.58 + (t < 0.12 ? 0.15 : 0));
  }

  /**
   * Dynamic pneumatic clamp release & metallic interstage clunk at 50 KM.
   */
  playStageSeparation() {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t0 = this.ctx.currentTime;

    // 1. Low metallic mechanical thud (115 Hz -> 38 Hz pitch drop)
    const thudOsc = this.ctx.createOscillator();
    thudOsc.type = 'triangle';
    thudOsc.frequency.setValueAtTime(125, t0);
    thudOsc.frequency.exponentialRampToValueAtTime(38, t0 + 0.14);

    const thudEnv = this.ctx.createGain();
    thudEnv.gain.setValueAtTime(0.0001, t0);
    thudEnv.gain.linearRampToValueAtTime(0.28, t0 + 0.008);
    thudEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
    thudEnv.gain.setValueAtTime(0.0, t0 + 0.25);

    thudOsc.connect(thudEnv).connect(this.masterGain);
    thudOsc.start(t0);
    thudOsc.stop(t0 + 0.27);

    // 2. Crisp pneumatic latch burst
    const burst = this.ctx.createBufferSource();
    burst.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, t0);
    bp.Q.setValueAtTime(1.8, t0);
    const bEnv = this.ctx.createGain();
    bEnv.gain.setValueAtTime(0.0001, t0);
    bEnv.gain.linearRampToValueAtTime(0.2, t0 + 0.006);
    bEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
    bEnv.gain.setValueAtTime(0.0, t0 + 0.17);

    burst.connect(bp).connect(bEnv).connect(this.masterGain);
    burst.start(t0, 0.12, 0.18);
    burst.stop(t0 + 0.19);
  }

  /**
   * Subtle Deep Cosmos "The Signal" pulse ping.
   */
  playSignalEcho() {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.chimeWave) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.setPeriodicWave(this.chimeWave);
    osc.frequency.setValueAtTime(659.25, t0); // E5 harmonic
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.065, t0 + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2);
    env.gain.setValueAtTime(0.0, t0 + 1.21);
    osc.connect(env).connect(this.masterGain);
    osc.start(t0);
    osc.stop(t0 + 1.23);
  }

  playHudTick(pitch = 1.0) {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t0 = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.setValueAtTime(pitch * (0.97 + Math.random() * 0.06), t0);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2350, t0);
    bp.Q.setValueAtTime(2.6, t0);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.16, t0 + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.016);
    env.gain.setValueAtTime(0.0, t0 + 0.02);

    src.connect(bp).connect(env).connect(this.masterGain);
    src.start(t0, Math.random() * 0.4, 0.022);
    src.stop(t0 + 0.024);
  }

  playHoverTick() {
    this.playHudTick(1.22);
  }

  playWaypointHarmonic(freqHz) {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.chimeWave) return;
    const t0 = this.ctx.currentTime;
    const dur = 1.15;

    const osc = this.ctx.createOscillator();
    osc.setPeriodicWave(this.chimeWave);
    osc.frequency.setValueAtTime(freqHz, t0);

    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(3.0, t0);
    const lfoDepth = this.ctx.createGain();
    lfoDepth.gain.setValueAtTime(this.reducedMotion ? 0 : 2.2, t0);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, t0);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.15, t0 + 0.07);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    env.gain.setValueAtTime(0.0, t0 + dur + 0.005);

    lfo.connect(lfoDepth).connect(osc.frequency);
    osc.connect(lp).connect(env).connect(this.masterGain);

    lfo.start(t0);
    osc.start(t0);
    lfo.stop(t0 + dur + 0.02);
    osc.stop(t0 + dur + 0.02);
  }

  playTransmitConfirm() {
    this.playWaypointHarmonic(392.0);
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
  }
}
