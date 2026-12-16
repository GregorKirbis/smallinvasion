/**
 * SMALLINVASION — Pure Web Audio DSP Buffer, Wave & Graph Builders (0 KB external assets)
 * Provides stereo cathedral impulse response, seamless stereo pink-brown noise,
 * zero-DC analog soft-clip curve, brass/shimmer PeriodicWaves, and persistent bus builder.
 */

export const AUDIO_EPS = 0.0001; // -80 dBFS floor (never pass 0 to exponentialRampToValueAtTime)

export function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

export function createBiquad(ctx, type, freq, q = 1.0) {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, ctx.currentTime);
  f.Q.setValueAtTime(q, ctx.currentTime);
  return f;
}

export function createPannerNode(ctx, pan) {
  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(pan, ctx.currentTime);
    return p;
  }
  return ctx.createGain();
}

export function routeDryWet(ctx, node, buses, dryLevel, wetLevel) {
  if (!ctx || ctx.state === 'closed') return;
  const t0 = ctx.currentTime;
  if (dryLevel > 0 && buses.masterGain) {
    const dry = ctx.createGain();
    dry.gain.setValueAtTime(dryLevel, t0);
    node.connect(dry).connect(buses.masterGain);
  }
  if (wetLevel > 0 && buses.reverbSend) {
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(wetLevel, t0);
    node.connect(wet).connect(buses.reverbSend);
  }
}

/**
 * Builds a ~3.2s stereo cathedral / deep-space ConvolverNode impulse response
 * with prime-spaced stereo early reflections and progressive HF-damped diffuse tail.
 */
export function createCathedralImpulseResponse(ctx, durationSec = 3.2, decay = 2.55) {
  const sr = ctx.sampleRate;
  const len = Math.max(1, Math.floor(sr * durationSec));
  const ir = ctx.createBuffer(2, len, sr);
  const left = ir.getChannelData(0);
  const right = ir.getChannelData(1);

  let lpL = 0;
  let lpR = 0;
  const fadeIn = Math.max(1, Math.floor(sr * 0.004));
  const tailFade = Math.max(1, Math.floor(len * 0.06));
  const tailStart = len - tailFade;

  for (let i = 0; i < len; i++) {
    const progress = i / len;
    const env = Math.pow(1.0 - progress, decay);
    const dampAlpha = 0.58 - 0.49 * Math.pow(progress, 0.72);
    const wL = ((Math.random() + Math.random() + Math.random()) / 1.5 - 1.0) * env;
    const wR = ((Math.random() + Math.random() + Math.random()) / 1.5 - 1.0) * env;
    lpL += dampAlpha * (wL - lpL);
    lpR += dampAlpha * (wR - lpR);

    let fade = 1.0;
    if (i < fadeIn) fade = i / fadeIn;
    else if (i > tailStart) fade = (len - i) / tailFade;
    left[i] = lpL * 0.34 * fade;
    right[i] = lpR * 0.34 * fade;
  }

  const tapsMs = [11.3, 17.9, 25.7, 34.1, 46.8, 61.3, 79.4];
  for (let t = 0; t < tapsMs.length; t++) {
    const idx = Math.floor(tapsMs[t] * 0.001 * sr);
    if (idx >= len) continue;
    const amp = 0.28 * Math.pow(0.8, t);
    const sign = t % 2 === 0 ? 1 : -1;
    left[idx] = clamp(left[idx] + amp * (t % 2 === 0 ? 1.0 : 0.45) * sign, -1, 1);
    right[idx] = clamp(right[idx] + amp * (t % 2 === 1 ? 1.0 : 0.45) * -sign, -1, 1);
  }
  return ir;
}

/** Generates a 3.0s stereo seamless pink-brown rumble buffer [-1, 1] with equal-power loop crossfade. */
export function createStereoRumbleNoiseBuffer(ctx, durationSec = 3.0) {
  const sr = ctx.sampleRate;
  const len = Math.max(4096, Math.floor(sr * durationSec));
  const buf = ctx.createBuffer(2, len, sr);
  const left = buf.getChannelData(0);
  const right = buf.getChannelData(1);

  let brownShared = 0;
  let brownL = 0;
  let brownR = 0;
  let bL0 = 0, bL1 = 0, bL2 = 0;
  let bR0 = 0, bR1 = 0, bR2 = 0;

  for (let i = 0; i < len; i++) {
    const wShared = Math.random() * 2.0 - 1.0;
    const wL = Math.random() * 2.0 - 1.0;
    const wR = Math.random() * 2.0 - 1.0;

    brownShared = (brownShared + 0.018 * wShared) / 1.018;
    brownL = (brownL + 0.026 * wL) / 1.026;
    brownR = (brownR + 0.026 * wR) / 1.026;

    bL0 = 0.997 * bL0 + wL * 0.029;
    bL1 = 0.985 * bL1 + wL * 0.032;
    bL2 = 0.95 * bL2 + wL * 0.048;

    bR0 = 0.997 * bR0 + wR * 0.029;
    bR1 = 0.985 * bR1 + wR * 0.032;
    bR2 = 0.95 * bR2 + wR * 0.048;

    left[i] = clamp(brownShared * 1.65 + brownL * 1.15 + (bL0 + bL1 + bL2 + wL * 0.065) * 0.62, -1.0, 1.0);
    right[i] = clamp(brownShared * 1.65 + brownR * 1.15 + (bR0 + bR1 + bR2 + wR * 0.065) * 0.62, -1.0, 1.0);
  }

  const fadeLen = Math.min(3072, Math.floor(len * 0.1));
  for (let i = 0; i < fadeLen; i++) {
    const phase = (i / fadeLen) * Math.PI * 0.5;
    const inGain = Math.sin(phase);
    const outGain = Math.cos(phase);
    const tailIdx = len - fadeLen + i;
    left[i] = clamp(left[i] * inGain + left[tailIdx] * outGain, -1.0, 1.0);
    right[i] = clamp(right[i] * inGain + right[tailIdx] * outGain, -1.0, 1.0);
  }
  return buf;
}

/** Analog asymmetric soft-clipping curve (odd sample count ensures exact 0.0 center). */
export function createSoftClipCurve(drive = 2.4, samples = 2049) {
  const curve = new Float32Array(samples);
  const norm = Math.tanh(drive + 0.12);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2.0) / (samples - 1) - 1.0;
    curve[i] = clamp(Math.tanh(x * drive + 0.12 * x * x) / norm, -1.0, 1.0);
  }
  return curve;
}

/** Rich pipe-organ / brass horn Fourier PeriodicWave (real[0] = imag[0] = 0). */
export function createBrassOrganWave(ctx) {
  const harmonics = 28;
  const real = new Float32Array(harmonics);
  const imag = new Float32Array(harmonics);
  real[0] = imag[0] = 0.0;
  for (let k = 1; k < harmonics; k++) {
    let amp = 1.0 / Math.pow(k, 1.14);
    if (k === 2) amp *= 1.18;
    else if (k === 3) amp *= 1.12;
    else if (k >= 4 && k <= 7) amp *= 1.06;
    imag[k] = amp * Math.cos(k * 0.34);
    real[k] = amp * Math.sin(k * 0.34) * 0.24;
  }
  return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
}

/** Warm crystalline glass-organ Fourier PeriodicWave (real[0] = imag[0] = 0). */
export function createShimmerWave(ctx) {
  const harmonics = 14;
  const real = new Float32Array(harmonics);
  const imag = new Float32Array(harmonics);
  real[0] = imag[0] = 0.0;
  for (let k = 1; k < harmonics; k++) {
    let amp = 1.0 / Math.pow(k, 1.72);
    if (k === 2 || k === 3 || k === 5) amp *= 1.15;
    imag[k] = amp;
  }
  return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
}

/** Canonical click-free ADSR gain envelope using AUDIO_EPS (-80 dBFS) floor. */
export function scheduleAdsrGain(gainParam, t0, attackSec, peakGain, releaseSec) {
  const atk = Math.max(0.003, attackSec);
  const rel = Math.max(0.01, releaseSec);
  const endT = t0 + atk + rel;
  gainParam.cancelScheduledValues(t0);
  gainParam.setValueAtTime(AUDIO_EPS, t0);
  gainParam.linearRampToValueAtTime(Math.max(AUDIO_EPS, peakGain), t0 + atk);
  gainParam.exponentialRampToValueAtTime(AUDIO_EPS, endT);
  gainParam.setValueAtTime(0.0, endT + 0.006);
  return endT + 0.025;
}

/** Canonical click-free cinematic swell envelope with sustain hold plateau. */
export function scheduleSwellGain(gainParam, t0, attackSec, holdSec, peakGain, releaseSec) {
  const atk = Math.max(0.01, attackSec);
  const hold = Math.max(0.0, holdSec);
  const rel = Math.max(0.04, releaseSec);
  const peakT = t0 + atk;
  const relStart = peakT + hold;
  const endT = relStart + rel;

  gainParam.cancelScheduledValues(t0);
  gainParam.setValueAtTime(AUDIO_EPS, t0);
  gainParam.linearRampToValueAtTime(Math.max(AUDIO_EPS, peakGain), peakT);
  if (hold > 0) gainParam.setValueAtTime(Math.max(AUDIO_EPS, peakGain), relStart);
  gainParam.exponentialRampToValueAtTime(AUDIO_EPS, endT);
  gainParam.setValueAtTime(0.0, endT + 0.008);
  return endT + 0.03;
}

export function triggerPitchSweep(ctx, type, fStart, fEnd, sweepSec, dest, stopAt) {
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(fStart, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(10, fEnd), t0 + sweepSec);
  osc.connect(dest);
  osc.start(t0);
  osc.stop(stopAt);
}

/** Triggers a multi-voice stereo PeriodicWave chord swell through a sweeping lowpass filter. */
export function playStereoChordSwell(ctx, buses, voices, opts) {
  const t0 = ctx.currentTime;
  const lp = createBiquad(ctx, 'lowpass', opts.reducedMotion ? opts.lpIdle : opts.lpStart, opts.q ?? 1.05);
  if (!opts.reducedMotion && opts.lpPeak > opts.lpStart) {
    lp.frequency.exponentialRampToValueAtTime(opts.lpPeak, t0 + opts.lpPeakAt);
    lp.frequency.exponentialRampToValueAtTime(Math.max(40, opts.lpEnd), t0 + opts.lpEndAt);
  }
  const env = ctx.createGain();
  const stopAt = scheduleSwellGain(env.gain, t0, opts.attack, opts.hold, opts.peakGain, opts.release);
  lp.connect(env);
  routeDryWet(ctx, env, buses, opts.dry, opts.wet);

  for (let i = 0; i < voices.length; i++) {
    const [freq, wave, pan, level] = voices[i];
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(freq, t0);
    const vGain = ctx.createGain();
    vGain.gain.setValueAtTime(level, t0);
    osc.connect(vGain).connect(createPannerNode(ctx, pan)).connect(lp);
    osc.start(t0);
    osc.stop(stopAt);
  }
}

/** Builds persistent Master Limiter, Stereo Cathedral Reverb, Max-Q Wind, Sub-Bass Engine & D-minor9 Organ. */
export function buildPersistentGraph(ctx, assets, reducedMotion) {
  const t0 = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0, t0);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-11, t0);
  comp.knee.setValueAtTime(14, t0);
  comp.ratio.setValueAtTime(7, t0);
  comp.attack.setValueAtTime(0.004, t0);
  comp.release.setValueAtTime(0.19, t0);
  masterGain.connect(comp).connect(ctx.destination);

  const reverbSend = ctx.createGain();
  const convolver = ctx.createConvolver();
  convolver.buffer = createCathedralImpulseResponse(ctx, 3.2, 2.55);
  const reverbDamp = createBiquad(ctx, 'lowpass', 4200, 0.7);
  const reverbReturn = ctx.createGain();
  reverbReturn.gain.setValueAtTime(0.5, t0);
  reverbSend.connect(convolver).connect(reverbDamp).connect(reverbReturn).connect(masterGain);

  const buses = { masterGain, reverbSend };

  // Layer 1A: Stereo Max-Q Wind & Cryogenic Steam Roar
  const windSrc = ctx.createBufferSource();
  windSrc.buffer = assets.noiseBuffer;
  windSrc.loop = true;
  const windFilter = createBiquad(ctx, 'lowpass', 180, 1.05);
  const windGain = ctx.createGain();
  windGain.gain.setValueAtTime(0.12, t0);
  windSrc.connect(windFilter).connect(windGain);
  routeDryWet(ctx, windGain, buses, 1.0, 0.28);
  windSrc.start(t0);

  // Layer 1B: Saturated D-Minor Rocket Thunder + Pure 36.71 Hz Sub-Bass
  const engDrive = ctx.createGain();
  engDrive.gain.setValueAtTime(0.48, t0);
  const engShaper = ctx.createWaveShaper();
  engShaper.curve = assets.softClipCurve;
  engShaper.oversample = '2x';
  const engineFilter = createBiquad(ctx, 'lowpass', 125, 1.35);
  const engineGain = ctx.createGain();
  engineGain.gain.setValueAtTime(0.15, t0);
  const engSpecs = [['sawtooth', 73.42], ['sawtooth', 73.95], ['triangle', 55.0]];
  for (let i = 0; i < engSpecs.length; i++) {
    const osc = ctx.createOscillator();
    osc.type = engSpecs[i][0];
    osc.frequency.setValueAtTime(engSpecs[i][1], t0);
    osc.connect(engDrive);
    osc.start(t0);
  }
  engDrive.connect(engShaper).connect(engineFilter).connect(engineGain);
  routeDryWet(ctx, engineGain, buses, 1.0, 0.18);

  const subOsc = ctx.createOscillator();
  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime(36.71, t0);
  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.14, t0);
  subOsc.connect(subGain).connect(masterGain);
  subOsc.start(t0);

  // Layer 2: Interstellar / Dune Stereo Cathedral Organ (D-minor9 / D-sus2)
  const organFilter = createBiquad(ctx, 'lowpass', 320, 0.85);
  const organGain = ctx.createGain();
  organGain.gain.setValueAtTime(0.075, t0);
  organFilter.connect(organGain);
  routeDryWet(ctx, organGain, buses, 1.0, 0.86);

  const voices = [
    [73.42, 0, 0.0, 0.28], [110.0, -5, -0.36, 0.22],
    [146.83, 4, 0.36, 0.2], [164.81, -6, -0.68, 0.14], [174.61, 5, 0.68, 0.11],
  ];
  for (let i = 0; i < voices.length; i++) {
    const [freq, detune, pan, level] = voices[i];
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(assets.brassWave);
    osc.frequency.setValueAtTime(freq, t0);
    osc.detune.setValueAtTime(detune, t0);
    const vGain = ctx.createGain();
    vGain.gain.setValueAtTime(level, t0);
    osc.connect(vGain).connect(createPannerNode(ctx, pan)).connect(organFilter);
    osc.start(t0);
  }

  const organLfo = ctx.createOscillator();
  organLfo.type = 'sine';
  organLfo.frequency.setValueAtTime(0.11, t0);
  const organLfoDepth = ctx.createGain();
  organLfoDepth.gain.setValueAtTime(reducedMotion ? 0 : 95, t0);
  organLfo.connect(organLfoDepth).connect(organFilter.frequency);
  organLfo.start(t0);

  return { masterGain, reverbSend, windFilter, windGain, engineFilter, engineGain, subGain, organFilter, organGain, organLfoDepth };
}
