/**
 * SMALLINVASION — Phase 3B Spatial Stage Configuration & OKLCH Atmospheric Curves
 * Direction A: Tactical Matte-Carbon & Volumetric FBM Atmosphere (MODE B)
 * Source of truth: GATE-2 (ui-dictionary.json) & 05-design-system/design-tokens.json
 */

export const CLIENT_BRAND = Object.freeze({
  name: 'SMALLINVASION',
  tagline: 'Making a Big Impact',
  establishedYear: 2022,
  architectureMode: 'MODE B',
  direction: 'A',
  directionName: 'Tactical Matte-Carbon & Volumetric FBM Atmosphere',
  crewDesignation: 'SI-01 // CREW',
});

/**
 * Locked spline waypoints synchronized with GATE-2 copy/en/ui-dictionary.json.
 * No JetBrains Mono; typography relies solely on Barlow Condensed, Space Grotesk, and IBM Plex Sans.
 */
export const WAYPOINTS = Object.freeze([
  {
    id: 'SCENE-01',
    order: 1,
    sceneCode: '01',
    anchor: '#scene-01',
    t: 0.0,
    phaseName: 'LAUNCHPAD',
    phase: '01 // LAUNCHPAD',
    altitudeDisplay: '000.0 KM',
    alt: 'ALT: 000.0 KM',
    velocityDisplay: 'MACH 0.0',
    vel: 'VEL: MACH 0.0',
    disciplineTag: 'CREATIVE ENGINEERING STUDIO \u00b7 EST. 2022',
    headingLevel: 'h1',
    headline: 'CREATIVE ENGINEERING FOR ESCAPE VELOCITY',
    subline: 'Spatial WebGL flagships, SaaS architecture, and AI systems. Est. 2022.',
    ctaLabel: null,
    ctaKicker: null,
    ariaLabel: 'Scene 01: Launchpad, 0 km altitude',
    railX: -4.07,
    railY: 0.0,
    freq: 196.0,
  },
  {
    id: 'SCENE-02',
    order: 2,
    sceneCode: '02',
    anchor: '#scene-02',
    t: 0.25,
    phaseName: 'TROPOSPHERE',
    phase: '02 // TROPOSPHERE',
    altitudeDisplay: '012.0 KM',
    alt: 'ALT: 012.0 KM',
    velocityDisplay: 'MACH 3.4',
    vel: 'VEL: MACH 3.4',
    disciplineTag: 'CUSTOM WEB \u00b7 3D, PORTALS & PLATFORMS',
    headingLevel: 'h2',
    headline: 'BESPOKE WEB. ZERO TEMPLATES.',
    subline: 'From interactive 3D flagships to complex portals, engineered cleanly from scratch.',
    ctaLabel: null,
    ctaKicker: null,
    ariaLabel: 'Scene 02: Troposphere, 12 km altitude',
    railX: 3.45,
    railY: 0.0,
    freq: 220.0,
  },
  {
    id: 'SCENE-03',
    order: 3,
    sceneCode: '03',
    anchor: '#scene-03',
    t: 0.5,
    phaseName: 'STRATOSPHERE',
    phase: '03 // STRATOSPHERE',
    altitudeDisplay: '050.0 KM',
    alt: 'ALT: 050.0 KM',
    velocityDisplay: 'MACH 11.2',
    vel: 'VEL: MACH 11.2',
    disciplineTag: 'END-TO-END SAAS & CLOUD SYSTEMS',
    headingLevel: 'h2',
    headline: 'FULL-STACK SAAS. ZERO BALLAST.',
    subline: 'Multi-stack backends, scalable data architecture, and custom interfaces built end-to-end.',
    ctaLabel: null,
    ctaKicker: null,
    ariaLabel: 'Scene 03: Stratosphere, 50 km altitude',
    railX: 3.95,
    railY: 0.0,
    freq: 261.63,
  },
  {
    id: 'SCENE-04',
    order: 4,
    sceneCode: '04',
    anchor: '#scene-04',
    t: 0.75,
    phaseName: 'DEEP ORBIT',
    phase: '04 // DEEP ORBIT',
    altitudeDisplay: '400+ KM',
    alt: 'ALT: 400+ KM',
    velocityDisplay: '7.67 KM/S',
    vel: 'VEL: 7.67 KM/S',
    disciplineTag: 'AI & INTERACTIVE SYSTEMS',
    headingLevel: 'h2',
    headline: 'AUTONOMOUS INTERFACES FOR AI SYSTEMS',
    subline: 'Live AI workflows, agent pipelines, and reliable interfaces built for real operations.',
    ctaLabel: null,
    ctaKicker: null,
    ariaLabel: 'Scene 04: Deep Orbit, over 400 km altitude',
    railX: -3.85,
    railY: 0.0,
    freq: 293.66,
  },
  {
    id: 'SCENE-05',
    order: 5,
    sceneCode: '05',
    anchor: '#scene-05',
    t: 1.0,
    phaseName: 'THE SIGNAL',
    phase: '05 // THE SIGNAL',
    altitudeDisplay: 'DEEP COSMOS',
    alt: 'ALT: DEEP COSMOS',
    velocityDisplay: 'SIGNAL LOCK',
    vel: 'VEL: SIGNAL LOCK',
    disciplineTag: 'SMALLINVASION \u00b7 DIRECT DISPATCH',
    headingLevel: 'h2',
    headline: 'LOCK COORDINATES. INITIATE TRANSMISSION.',
    subline: 'Direct line to senior engineers. Zero account managers or pitch theater.',
    ctaLabel: 'INITIATE TRANSMISSION',
    ctaKicker: 'No sales filters. Direct technical reply.',
    ariaLabel: 'Scene 05: The Signal, Deep Cosmos',
    railX: 0.0,
    railY: -2.0,
    freq: 329.63,
  },
]);

/**
 * Strictly vertical +Y flight trajectory waypoints (X = 0, Z = 0 throughout ascent).
 * Rocket stands at Y = 2.25 on the elevated Y = 0 launch table and climbs monotonically to Y = 166.0.
 */
export const CURVE_CONTROL_POINTS = Object.freeze([
  [0, 2.25, 0],
  [0, 4.2, 0],
  [0, 19.0, 0],
  [0, 42.0, 0],
  [0, 84.0, 0],
  [0, 126.0, 0],
  [0, 166.0, 0],
]);

/**
 * 3-Point OKLCH Atmospheric Curves [L, C, H] — Zero Muddy Gradients.
 * Smooth transition across polarity switch (t = 0.16) keeps light launchpad >= 5.3:1
 * and dark troposphere/cosmos >= 8.0:1 for all typography & HUD elements.
 */
export const OKLCH_STOPS = Object.freeze([
  { t: 0.0, sh: [0.87, 0.01, 245], md: [0.925, 0.008, 240], hi: [0.985, 0.004, 85], amber: 0.0, starVis: 0.0 },
  { t: 0.08, sh: [0.82, 0.012, 245], md: [0.885, 0.01, 242], hi: [0.955, 0.006, 225], amber: 0.0, starVis: 0.0 },
  { t: 0.175, sh: [0.17, 0.018, 250], md: [0.25, 0.022, 246], hi: [0.38, 0.02, 238], amber: 0.0, starVis: 0.0 },
  { t: 0.25, sh: [0.16, 0.018, 250], md: [0.235, 0.022, 246], hi: [0.355, 0.02, 238], amber: 0.0, starVis: 0.01 },
  { t: 0.5, sh: [0.165, 0.022, 258], md: [0.245, 0.036, 252], hi: [0.51, 0.088, 238], amber: 0.0, starVis: 1.0 },
  { t: 0.75, sh: [0.135, 0.012, 255], md: [0.185, 0.02, 250], hi: [0.38, 0.055, 245], amber: 0.0, starVis: 1.0 },
  { t: 0.86, sh: [0.105, 0.008, 255], md: [0.135, 0.009, 255], hi: [0.18, 0.014, 250], amber: 0.15, starVis: 1.0 },
  { t: 1.0, sh: [0.075, 0.006, 250], md: [0.115, 0.012, 248], hi: [0.145, 0.014, 245], amber: 0.58, starVis: 1.0 },
]);

export const BRAND_LINEAR_COLORS = Object.freeze({
  charcoalInk: [0.0123, 0.0123, 0.011],
  warmGraphite: [0.0242, 0.0232, 0.0222],
  ceramicWhite: [1.0, 1.0, 1.0],
  signalOrange: [0.9047, 0.1981, 0.0144],
  orangeHot: [0.9879, 0.4187, 0.0899],
  amberMid: [0.0302, 0.0102, 0.0043],
  amberPeak: [0.6368, 0.1517, 0.0321],
  horizonSurfaceDark: [0.0032, 0.0055, 0.0104],
  horizonAtmosMid: [0.0091, 0.0197, 0.0373],
  horizonAtmosLimb: [0.046, 0.2231, 0.412],
});

export const HUD_DICTIONARY = Object.freeze({
  skipToMirrorLabel: 'Skip 3D stage and read studio overview',
  returnHomeAriaLabel: 'SMALLINVASION \u2014 Making a Big Impact. Return to launchpad (0 km)',
  soundMutedLabel: 'SOUND: OFF',
  soundActiveLabel: 'SOUND: ON',
  soundMuteAriaLabel: 'Mute procedural spatial audio soundtrack',
  soundUnmuteAriaLabel: 'Enable procedural spatial audio soundtrack (currently muted)',
  transmitLabel: '[ TRANSMIT ]',
  transmitAriaLabel: 'Open direct studio transmission terminal',
  calibrationFullLabel: 'CALIBRATING STAGE // ',
  calibrationShortLabel: 'CAL // ',
  scrollCueLabel: 'SCROLL OR \u2191\u2193 TO NAVIGATE',
  reducedMotionBadge: 'REDUCED MOTION ACTIVE \u2014 STEP TRANSITIONS ENABLED',
  navAriaLabel: 'Flight altitude scenes navigation',
  semanticMirrorAriaLabel: 'SMALLINVASION \u2014 Spatial Creative Engineering Experience',
});

export const TRANSMIT_DICTIONARY = Object.freeze({
  eyebrow: 'SMALLINVASION // DIRECT UPLINK',
  heading: 'INITIATE TRANSMISSION',
  subline: 'Share your technical scope and target launch window. Direct line to senior engineers.',
  closeLabel: 'CLOSE [ ESC ]',
  closeAriaLabel: 'Close transmission terminal',
  fields: {
    senderName: {
      label: 'YOUR NAME',
      placeholder: 'Elena Vance',
      validationError: 'Enter your name (2 to 80 characters).',
    },
    workEmail: {
      label: 'WORK EMAIL',
      placeholder: 'elena@company.com',
      validationError: 'Enter a valid work email address.',
    },
    companyName: {
      label: 'COMPANY OR STUDIO',
      placeholder: 'Orbital Systems Inc.',
      validationError: 'Enter your company or organization name.',
    },
    missionBrief: {
      label: 'MISSION BRIEF',
      placeholder: 'Outline your product goals, architecture stack (WebGL, SaaS, AI), and target timeline.',
      validationError: 'Describe your scope in at least 10 characters.',
    },
    gdprAccepted: {
      label: 'I consent to SMALLINVASION processing these details to respond to my inquiry.',
      privacyLinkLabel: 'Privacy Policy',
      privacyHref: '/privacy',
      validationError: 'Confirm data processing consent before transmitting.',
    },
  },
  actions: {
    submitIdle: 'SEND COORDINATES',
    submitPending: 'TRANSMITTING...',
    returnToOrbit: 'RETURN TO ORBIT',
  },
  states: {
    successEyebrow: 'UPLINK CONFIRMED',
    successHeading: 'SIGNAL RECEIVED',
    successBody: 'Your coordinates are logged with the SMALLINVASION engineering desk. A senior lead will respond directly.',
  },
  directDispatchNote: 'Direct engineering dispatch: signal@smallinvasion.com \u00b7 Zero CAPTCHA',
});

export const STAGE_SEPARATION_T = 0.42;
export const POLARITY_DARK_THRESHOLD_T = 0.16;

export function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-5));
  return t * t * (3 - 2 * t);
}

export function scrollCurve(p, start, dist) {
  return Math.sin(clamp01((p - start) / dist) * Math.PI);
}

/**
 * Builds the world-space CatmullRomCurve3 trajectory using a caller-supplied THREE module.
 */
export function createFlightCurve(THREE) {
  const pts = CURVE_CONTROL_POINTS.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
}

export function oklchToLinear(L, C, H, outColor) {
  const rad = H * (Math.PI / 180);
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const r = Math.min(1, Math.max(0, 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s));
  const g = Math.min(1, Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s));
  const bl = Math.min(1, Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s));
  outColor.setRGB(r, g, bl);
}

function lerpHueSafe(h0, h1, c0, c1, alpha) {
  if (c0 < 0.015 || c1 < 0.015) return alpha < 0.5 ? h0 : h1;
  const diff = ((h1 - h0 + 540) % 360) - 180;
  return (h0 + diff * alpha + 360) % 360;
}

/**
 * Samples OKLCH atmospheric stop colors in-place (0 GC allocations).
 * Writes RGB linear values to outColor and returns { amber, starVis } when key === 'sh'.
 */
export function sampleOklchStops(t, key, outColor) {
  const stops = OKLCH_STOPS;
  if (t <= stops[0].t) {
    const s = stops[0][key];
    oklchToLinear(s[0], s[1], s[2], outColor);
    return stops[0].amber;
  }
  const last = stops.length - 1;
  if (t >= stops[last].t) {
    const s = stops[last][key];
    oklchToLinear(s[0], s[1], s[2], outColor);
    return stops[last].amber;
  }
  let idx = 0;
  while (idx < last - 1 && t > stops[idx + 1].t) idx++;
  const a = stops[idx];
  const b = stops[idx + 1];
  const u = (t - a.t) / Math.max(b.t - a.t, 1e-5);
  const su = u * u * (3 - 2 * u);
  const sa = a[key];
  const sb = b[key];
  const L = sa[0] + (sb[0] - sa[0]) * su;
  const C = sa[1] + (sb[1] - sa[1]) * su;
  const H = lerpHueSafe(sa[2], sb[2], sa[1], sb[1], su);
  oklchToLinear(L, C, H, outColor);
  return a.amber + (b.amber - a.amber) * su;
}

export function sampleStarVisibility(t) {
  return smoothstep(0.11, 0.23, t) * 0.78 + smoothstep(0.25, 0.45, t) * 0.22;
}

/**
 * Interpolates cameraRail X/Y offset cleanly across the 5 flight stops.
 * Writes directly into outOffset to avoid per-frame object allocation.
 */
export function sampleRailOffsets(t, outOffset) {
  let idx = 0;
  while (idx < WAYPOINTS.length - 2 && t > WAYPOINTS[idx + 1].t) idx++;
  const a = WAYPOINTS[idx];
  const b = WAYPOINTS[idx + 1];
  const u = clamp01((t - a.t) / Math.max(b.t - a.t, 1e-5));
  const su = u * u * (3 - 2 * u);
  outOffset.x = a.railX + (b.railX - a.railX) * su;
  outOffset.y = a.railY + (b.railY - a.railY) * su;
  return outOffset;
}

/**
 * Samples strictly vertical +Y ascent altitude [2.25 -> 166.0] with ignition dwell on pad
 * during t = 0.00..0.028 followed by accelerating climb through Troposphere, Stratosphere,
 * Deep Orbit, and Cosmos (X = 0, Z = 0). Zero GC allocations.
 */
export function sampleVerticalAscent(t, outPos) {
  const c = clamp01(t);
  let y = 2.25;
  if (c <= 0.028) {
    // Ignition pressure buildup & clamp release before rapid tower clearance
    const u = c / 0.028;
    y = 2.25 + u * u * 0.22;
  } else if (c <= 0.25) {
    // Liftoff acceleration from pad (2.47) up to Troposphere clouds (42.0)
    const u = (c - 0.028) / (0.25 - 0.028);
    const eased = u * u * (1.85 - 0.85 * u);
    y = 2.47 + eased * (42.0 - 2.47);
  } else {
    // Steady high-Mach vertical ascent 42.0 -> 84.0 -> 126.0 -> 166.0
    const u = (c - 0.25) / 0.75;
    y = 42.0 + u * (166.0 - 42.0);
  }
  outPos.set(0, y, 0);
  return outPos;
}

/**
 * Computes deterministic vertical camera rig targets and ignition micro-shake.
 * Guarantees rocket remains 100% plumb upright at launchpad and hero-framed across all 5 scenes.
 */
export function computeVerticalCameraTarget(t, isPortrait, elapsedSec, reducedMotion, railOffset, outTarget) {
  const c = clamp01(t);
  const s1 = 1.0 - smoothstep(0.04, 0.14, c);
  const s2 = scrollCurve(c, 0.14, 0.22);
  const s3 = scrollCurve(c, 0.39, 0.22);
  const s4 = scrollCurve(c, 0.64, 0.22);
  const s5 = smoothstep(0.75, 1.0, c);

  sampleVerticalAscent(c, outTarget.rocketPos);
  const ry = outTarget.rocketPos.y;

  const liftoffLag = scrollCurve(c, 0.014, 0.13) * (isPortrait ? 0.22 : 0.25);
  const shakeEnv = reducedMotion ? 0.0 : scrollCurve(c, 0.004, 0.085);
  const shakeX = shakeEnv * (Math.sin(elapsedSec * 53.0) * 0.055 + Math.cos(elapsedSec * 89.0) * 0.03);
  const shakeY = shakeEnv * (Math.cos(elapsedSec * 61.0) * 0.048 + Math.sin(elapsedSec * 97.0) * 0.024);

  const camX = isPortrait ? -0.75 * s1 : railOffset.x;
  const camY = isPortrait
    ? ry - 0.05 * s1 + 0.20 * (1.0 - s1) * (1.0 - s5) - 2.35 * s5 - liftoffLag
    : ry + 2.51 * s1 + 3.65 * (1.0 - s1) * (1.0 - s5) - 4.55 * s5 - liftoffLag;
  const camZ = isPortrait
    ? 18.6 + 2.4 * s1 + 0.6 * s2 + 1.0 * s3 + 1.0 * s4 + 5.2 * s5
    : 16.4 + 1.4 * s1 - 0.2 * s2 + 0.2 * s3 - 0.2 * s4 + 20.8 * s5;

  outTarget.camPos.set(camX, camY, camZ);
  outTarget.shakeX = shakeX;
  outTarget.shakeY = shakeY;
  outTarget.s1 = s1;
  outTarget.s2 = s2;
  outTarget.s3 = s3;
  outTarget.s4 = s4;
  outTarget.s5 = s5;
  return outTarget;
}

/**
 * Enforces Director Invariant #2 & Vertical Heavy-Lift Attitude:
 * Rocket stands strictly upright at 0.00 deg pitch/bank/yaw on launchpad (t <= 0.04).
 * Post-liftoff subtle aerodynamic angle & slight orbital showcase yaw keep the 3-core craft vertical.
 */
export function computeRocketAttitude(t, tangentX, mouseX, s5, outAttitude) {
  const liftoffBlend = smoothstep(0.04, 0.16, t);
  const maxBankRad = (6.0 * Math.PI) / 180;
  const rawBank = Math.min(maxBankRad, Math.max(-maxBankRad, -tangentX * 0.4));

  outAttitude.liftoffBlend = liftoffBlend;
  outAttitude.pitchTilt = liftoffBlend * 0.032 * (1.0 - s5 * 0.85);
  outAttitude.bankRad = liftoffBlend * rawBank * (1.0 - s5 * 0.85);
  outAttitude.yawTurn = liftoffBlend * (Math.sin(t * Math.PI * 1.1) * 0.22 + mouseX * 0.08);
  return outAttitude;
}
