/**
 * SMALLINVASION — Phase 3B Production GLSL Shaders & Material Enhancers
 * Pure ES Module (compatible with native browser ESM AND Next.js 16 / Turbopack without loaders).
 * Zero lamina, zero !!raw-loader!, zero THREE.Clock dependencies.
 */

export const GLSL_NOISE_COMMON = /* glsl */ `
  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float hash31(vec3 p) {
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm3(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.04 + vec2(0.19, -0.13);
      a *= 0.5;
    }
    return v;
  }

  float fbm5(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.03 + vec2(0.17, -0.11);
      a *= 0.5;
    }
    return v;
  }
`;

export const SKY_DOME_VERT = /* glsl */ `
  varying vec3 vLocalDir;
  void main() {
    vLocalDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const DISTANT_STARS_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  attribute float aIntensity;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vSize;
  varying float vTwinkle;
  varying vec3 vColor;
  varying float vIntensity;

  void main() {
    vSize = aSize;
    vColor = aColor;
    vIntensity = aIntensity;
    vTwinkle = 0.58 + 0.42 * sin(uTime * (1.2 + aSeed * 2.6) + aSeed * 42.0);

    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aSize * uPixelRatio;
  }
`;

export const DISTANT_STARS_FRAG = /* glsl */ `
  precision highp float;

  uniform float uStarVis;

  varying float vSize;
  varying float vTwinkle;
  varying vec3 vColor;
  varying float vIntensity;

  void main() {
    if (uStarVis <= 0.002) discard;

    vec2 uv = gl_PointCoord - 0.5;
    float r = length(uv) * 2.0;
    if (r > 1.0) discard;

    // Anti-aliased photographic pinpoint disc (2.0-5.2 px * dpr)
    float disc = smoothstep(1.0, 0.18, r);
    float gauss = exp(-r * r * 3.4);
    float pinpoint = mix(disc * disc, gauss, 0.48) * smoothstep(1.0, 0.68, r);

    // 5% bright guide stars (6.0-9.5 px * dpr): luminous core + gentle 4-point optical diffraction halo
    float heroWeight = smoothstep(5.3, 6.0, vSize);
    float heroCore = exp(-r * r * 12.0) * 0.95 + exp(-r * 3.6) * 0.30 * smoothstep(1.0, 0.45, r);
    vec2 p = vec2(uv.x * 0.9848 - uv.y * 0.1736, uv.x * 0.1736 + uv.y * 0.9848);
    float spikeH = exp(-abs(p.y) * 17.5) * exp(-abs(p.x) * 4.4);
    float spikeV = exp(-abs(p.x) * 17.5) * exp(-abs(p.y) * 4.4);
    float spikes = (spikeH + spikeV) * 0.56 * smoothstep(1.0, 0.18, r) * smoothstep(0.03, 0.18, r);
    float heroProfile = min(heroCore + spikes, 1.0);

    float shapeAlpha = mix(pinpoint, heroProfile, heroWeight);
    float alpha = clamp(shapeAlpha * vTwinkle * uStarVis, 0.0, 1.0);
    if (alpha <= 0.002) discard;

    gl_FragColor = vec4(vColor * vIntensity, alpha);
  }
`;

/**
 * Builds a spherical field of 1,800 distant stars at radius = 340 (strictly behind Earth and rocket).
 * Uses renderOrder = -4 (< horizonMesh -3) + depthTest: true so both Earth and opaque rocket/beacon occlude stars.
 */
export function buildDistantStarField(THREE, uniforms, disposables) {
  const starCount = 1800;
  const starRadius = 340;
  const positions = new Float32Array(starCount * 3);
  const sizes = new Float32Array(starCount);
  const seeds = new Float32Array(starCount);
  const colors = new Float32Array(starCount * 3);
  const intensities = new Float32Array(starCount);

  let s = 4271;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < starCount; i++) {
    const cosTheta = 2.0 * rand() - 1.0;
    const sinTheta = Math.sqrt(Math.max(0.0, 1.0 - cosTheta * cosTheta));
    const phi = rand() * Math.PI * 2.0;

    positions[i * 3] = starRadius * sinTheta * Math.cos(phi);
    positions[i * 3 + 1] = starRadius * cosTheta;
    positions[i * 3 + 2] = starRadius * sinTheta * Math.sin(phi);

    const tierRoll = rand();
    if (tierRoll < 0.75) {
      sizes[i] = 2.0 + rand() * 1.2;
      intensities[i] = 0.82 + rand() * 0.28;
    } else if (tierRoll < 0.95) {
      sizes[i] = 3.5 + rand() * 1.7;
      intensities[i] = 1.05 + rand() * 0.30;
    } else {
      sizes[i] = 6.0 + rand() * 3.5;
      intensities[i] = 1.32 + rand() * 0.33;
    }
    seeds[i] = rand();

    const tempRoll = rand();
    if (tempRoll < 0.34) {
      colors[i * 3] = 0.78;
      colors[i * 3 + 1] = 0.90;
      colors[i * 3 + 2] = 1.0;
    } else if (tempRoll < 0.72) {
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 1.0;
      colors[i * 3 + 2] = 1.0;
    } else {
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.86;
      colors[i * 3 + 2] = 0.66;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aIntensity', new THREE.BufferAttribute(intensities, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), starRadius + 10);

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: DISTANT_STARS_VERT,
    fragmentShader: DISTANT_STARS_FRAG,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = -4;
  points.visible = false;

  if (Array.isArray(disposables)) {
    disposables.push(geo, mat);
  }
  return points;
}

export const SKY_DOME_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vLocalDir;

  uniform float uTime;
  uniform float uAmberGlow;
  uniform float uStarVis;
  uniform vec3 uColorShadow;
  uniform vec3 uColorMid;
  uniform vec3 uColorHigh;
  uniform vec3 uAmberMid;
  uniform vec3 uAmberPeak;

  ${GLSL_NOISE_COMMON}

  vec3 rotateAxis(vec3 v, vec3 axis, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
  }

  void main() {
    vec3 dir = normalize(vLocalDir);
    float y = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    vec2 sphereUv = vec2(atan(dir.z, dir.x) * 0.3183 + 0.5, y);

    float tNeb = uTime * 0.025;
    float n = fbm5(sphereUv * vec2(4.0, 2.5) + vec2(tNeb, -tNeb * 0.4));

    // 3-Point OKLCH Ramp (Shadow -> Mid -> Highlight, zero muddy brown)
    float band = clamp(y + (n - 0.5) * 0.14, 0.0, 1.0);
    vec3 col = mix(uColorShadow, uColorMid, smoothstep(0.08, 0.52, band));
    col = mix(col, uColorHigh, smoothstep(0.52, 0.94, band));

    // Distant Milky Way Cosmic Nebula & Shooting Star (visible when sky darkens from t >= 0.24)
    if (uStarVis > 0.005) {
      // Locked to exact rigid rotation of the r=340 distantStars sphere (0 rad/s at uTime == 0)
      vec3 rotAxis = normalize(vec3(0.0, 0.9578, 0.2873));
      vec3 starDir = rotateAxis(dir, rotAxis, -uTime * 0.01044);
      vec2 skyUv = (starDir.xy / sqrt(max(1.0 - starDir.z, 0.02))) * 1.41421356;

      float skyMask = smoothstep(-0.35, 0.25, dir.y);

      // Subtle diagonal Milky Way cosmic dust band (brightness strictly <= 0.045 for >= 16:1 WCAG)
      vec2 mwCoord = vec2(skyUv.x * 0.78 - skyUv.y * 0.62, skyUv.x * 0.62 + skyUv.y * 0.78);
      float mwWave = 0.11 * sin(mwCoord.x * 2.1 + 0.4) + 0.045 * cos(mwCoord.x * 4.7);
      float mwBandDist = (mwCoord.y - 0.06 + mwWave) * 3.4;
      float bandProfile = exp(-(mwBandDist * mwBandDist));
      float dustN1 = fbm5(mwCoord * vec2(3.1, 5.2) + vec2(tNeb * 0.35, -tNeb * 0.18));
      float dustN2 = fbm5(mwCoord * vec2(7.4, 10.8) - vec2(tNeb * 0.22, tNeb * 0.14));
      float rift = smoothstep(0.34, 0.74, dustN2);
      float mwDensity = bandProfile * smoothstep(0.28, 0.86, dustN1) * (0.40 + 0.60 * rift);

      vec3 mwSapphire = vec3(0.010, 0.021, 0.045);
      vec3 mwGoldDust = vec3(0.042, 0.028, 0.014);
      vec3 mwCol = mix(mwSapphire, mwGoldDust, smoothstep(0.40, 0.84, dustN1) * bandProfile);
      vec3 mwContrib = min(mwCol * mwDensity * 0.76, vec3(0.044));

      col += mwContrib * uStarVis * skyMask;

      // Clearly visible distant shooting star across upper dark sky (SCENE-03..05: uStarVis > 0.35; 0 at uTime == 0)
      float meteorVis = smoothstep(0.35, 0.55, uStarVis) * smoothstep(0.05, 0.25, uTime);
      if (meteorVis > 0.005) {
        float period = 4.2;
        float cycleIdx = floor(uTime / period);
        float cycleTime = mod(uTime, period);
        float localT = (cycleTime - 0.35) / 1.10;
        if (localT > 0.0 && localT < 1.0) {
          vec2 baseSkyUv = (dir.xy / sqrt(max(1.0 - dir.z, 0.02))) * 1.41421356;
          float h1 = hash31(vec3(cycleIdx, 13.1, 7.3));
          float h2 = hash31(vec3(cycleIdx, 29.7, 19.1));
          float h3 = hash31(vec3(cycleIdx, 47.3, 37.9));
          float h4 = hash31(vec3(cycleIdx, 71.9, 53.3));

          vec2 origin = vec2((h1 - 0.5) * 0.40, 0.21 + h2 * 0.10);
          float sideSign = origin.x > 0.0 ? -1.0 : 1.0;
          float baseAngle = -0.22 - h4 * 0.30;
          vec2 mDir = normalize(vec2(sideSign * cos(baseAngle), sin(baseAngle)));

          float travelLen = 0.28 + h3 * 0.12;
          float ease = localT * (1.6 - 0.6 * localT);
          vec2 headPos = origin + mDir * (ease * travelLen);

          float sinArc = max(sin(localT * 3.14159265), 0.0001);
          float env = pow(sinArc, 1.25);
          float tailLen = (0.11 + 0.05 * h2) * sinArc;
          vec2 rel = baseSkyUv - headPos;
          float backDist = dot(rel, -mDir);
          float perpDist = length(rel - (-mDir) * clamp(backDist, 0.0, tailLen));
          float alongFrac = clamp(backDist / max(tailLen, 0.0001), 0.0, 1.0);
          float trailDecayBase = max(1.0 - alongFrac, 0.0001);

          float headGlow = exp(-length(rel) * 110.0) * 1.45;
          float trailLine = exp(-perpDist * 320.0) * pow(trailDecayBase, 1.65) * smoothstep(-0.004, 0.002, backDist);
          float trailGlow = exp(-perpDist * 95.0) * pow(trailDecayBase, 2.2) * 0.42 * smoothstep(-0.006, 0.002, backDist);

          float upperSkyMask = smoothstep(0.01, 0.11, dir.y);
          vec3 meteorCol = mix(vec3(1.00, 0.99, 0.95), vec3(1.00, 0.84, 0.54), alongFrac);
          col += meteorCol * (headGlow + trailLine + trailGlow) * env * meteorVis * upperSkyMask;
        }
      }
    }

    // SCENE-05 Deep Cosmos Signal Amber Nebula (strictly upper-focal behind transmitter)
    if (uAmberGlow > 0.001) {
      float upperMask = smoothstep(0.02, 0.24, dir.y);
      float beaconFocus = exp(-length(dir.xy - vec2(0.0, 0.22)) * 7.2);
      float neb = fbm5(dir.xy * 2.8 + vec2(tNeb * 0.45, -tNeb * 0.28));
      float glow = beaconFocus * upperMask * (0.42 + 0.58 * neb) * uAmberGlow;
      col += uAmberMid * glow * 0.44 + uAmberPeak * pow(glow, 1.45) * 0.36;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const CLOUD_FBM_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec4 vClipPos;
  varying float vViewDepth;
  varying vec2 vWakeOffset;

  uniform float uTime;
  uniform float uReducedMotion;
  uniform float uSeed;
  uniform float uDriftSpeed;
  uniform float uWakeStrength;
  uniform vec3 uNozzleWorldPos;

  void main() {
    vUv = uv;
    float activeMotion = 1.0 - uReducedMotion;
    float t = uTime * activeMotion;

    vec2 centered = uv * 2.0 - 1.0;
    float radialDist = length(centered);
    float edgeWeight = smoothstep(0.15, 0.95, radialDist);

    // Subtle 3D volumetric surface undulation across subdivided quad (8x5)
    vec3 displaced = position;
    float waveA = sin(centered.x * 2.7 + t * (0.46 * uDriftSpeed) + uSeed * 2.13);
    float waveB = cos(centered.y * 2.3 - t * (0.34 * uDriftSpeed) + uSeed * 1.47);
    displaced.z += (waveA * 0.16 + waveB * 0.11) * (1.0 - edgeWeight * 0.32);
    displaced.y += waveA * 0.032 * edgeWeight;

    vec4 wp = modelMatrix * vec4(displaced, 1.0);

    // Aerodynamic slipstream push around ascending rocket plume
    vec2 toNozzle = wp.xy - uNozzleWorldPos.xy;
    float wakeProx = exp(-dot(toNozzle, toNozzle) * 0.028) * uWakeStrength * activeMotion;
    float sideDir = toNozzle.x >= 0.0 ? 1.0 : -1.0;
    float sidePush = sideDir * wakeProx * 0.42;
    float downWash = -wakeProx * 0.28;
    wp.x += sidePush * edgeWeight;
    wp.y += downWash * edgeWeight;
    vWakeOffset = vec2(sidePush, downWash);

    vWorldPos = wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    vViewDepth = max(-mvPos.z, 0.0);
    vClipPos = projectionMatrix * mvPos;
    gl_Position = vClipPos;
  }
`;

export const CLOUD_FBM_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec4 vClipPos;
  varying float vViewDepth;
  varying vec2 vWakeOffset;

  uniform float uTime;
  uniform float uReducedMotion;
  uniform float uSeed;
  uniform float uLayerDepth;
  uniform float uDriftSpeed;
  uniform float uWindDir;
  uniform float uLoopAlpha;
  uniform float uWakeStrength;
  uniform float uOpacityScale;
  uniform float uNearFadeDist;
  uniform float uSceneFade;
  uniform float uCopyShadow;
  uniform float uIsPortrait;
  uniform vec3 uNozzleWorldPos;
  uniform vec3 uCloudDeep;
  uniform vec3 uCloudMid;
  uniform vec3 uCloudHighlight;
  uniform vec3 uScatterOrange;
  uniform vec3 uHorizonColor;

  ${GLSL_NOISE_COMMON}

  // 6-octave isotropic FBM: octaves 1-3 form broad cumulus mass, 4-6 feather cotton edges
  vec2 fbmCloud(vec2 p, vec2 detailDrift) {
    float vLow = 0.0;
    float vFull = 0.0;
    float a = 0.50;
    float normLow = 0.0;
    float normFull = 0.0;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 6; i++) {
      vec2 sp = (i >= 3) ? (p + detailDrift * float(i - 2) * 0.32) : p;
      float n = vnoise(sp);
      vFull += a * n;
      normFull += a;
      if (i < 3) {
        vLow += a * n;
        normLow += a;
      }
      p = rot * p * 2.03 + vec2(0.17, -0.11);
      a *= 0.52;
    }
    return vec2(vLow / normLow, vFull / normFull);
  }

  // Single soft horizontal-oval cloud mask shattered by low-freq FBM + feathered by high octaves
  float sampleCloudDensity(
    vec2 uvCentered,
    vec2 pBaseOffset,
    vec2 detailDrift,
    float driftT,
    float windDir
  ) {
    vec2 pSample = (uvCentered * 0.5 + 0.5) * vec2(2.45, 1.85) + pBaseOffset;

    // Tiny organic warp (0.08 amplitude) avoids both plastic ovals and smoky twisted ribbons
    vec2 warp = vec2(
      vnoise(pSample * 0.65 + vec2(driftT * 0.10 * windDir, 0.0)),
      vnoise(pSample * 0.65 + vec2(5.2, 1.3) + vec2(0.0, driftT * 0.07))
    ) - 0.5;
    vec2 octaves = fbmCloud(pSample + 0.08 * warp, detailDrift);
    float fbmLow = octaves.x;
    float fbmFull = octaves.y;

    float yScale = mix(1.48, 1.15, smoothstep(-0.25, 0.25, uvCentered.y));
    float baseDist = length(uvCentered * vec2(0.85, yScale));
    float envelope = 1.0 - smoothstep(0.14, 0.96, baseDist + (0.48 - fbmLow) * 0.66);
    float quadGuard = 1.0 - smoothstep(0.75, 0.99, length(uvCentered));

    float core = envelope * (0.48 + 0.72 * fbmFull);
    float eroded = core - (1.0 - fbmFull) * 0.22 * (1.0 - envelope * 0.65);
    return clamp(eroded, 0.0, 1.0) * quadGuard;
  }

  void main() {
    float baseFade = uSceneFade * uLoopAlpha;
    if (baseFade <= 0.004) discard;

    // Soft camera-proximity fade prevents foreground clouds from clipping hard into the lens
    float nearRef = max(uNearFadeDist, 0.1);
    float nearCamFade = smoothstep(nearRef * 0.45, nearRef * 1.25, vViewDepth);
    if (nearCamFade <= 0.004) discard;

    vec2 centered = vUv * 2.0 - 1.0;
    if (length(centered) >= 0.995) discard;

    // Calm wind drift & slow edge erosion over time (100% frozen when uReducedMotion = 1)
    float activeMotion = 1.0 - uReducedMotion;
    float t = uTime * activeMotion;
    float speed = max(uDriftSpeed, 0.35);

    vec2 macroWind = vec2(uWindDir * (0.08 + 0.09 * speed), -0.012 * speed) * t;
    vec2 detailDrift = vec2(uWindDir * (0.06 + 0.06 * speed), 0.018 * speed + 0.02 * uWakeStrength) * t;
    vec2 wakeWarp = vWakeOffset * (0.28 + 0.36 * uWakeStrength) * activeMotion;
    vec2 pBaseOffset = vec2(uSeed * 1.73, uSeed * 0.91) + macroWind + wakeWarp;

    float density = sampleCloudDensity(centered, pBaseOffset, detailDrift, t * speed, uWindDir);

    // Feathered cloud vapor edge falloff; lighter atmospheric veils on fast foreground layer
    float fgWisp = smoothstep(0.76, 1.0, uLayerDepth);
    float alphaLow = mix(0.14, 0.22, fgWisp);
    float alphaHigh = mix(0.52, 0.66, fgWisp);
    float alpha = smoothstep(alphaLow, alphaHigh, density)
      * nearCamFade
      * baseFade
      * uOpacityScale
      * (0.80 + 0.20 * uLayerDepth);
    if (alpha <= 0.004) discard;

    // Volumetric 2-point directional light-march derivative toward upper-left moonlight
    vec2 lightDir = normalize(vec2(-0.55, 0.85));
    float dLight = sampleCloudDensity(centered + lightDir * 0.14, pBaseOffset, detailDrift, t * speed, uWindDir);
    float dLight2 = sampleCloudDensity(centered + lightDir * 0.30, pBaseOffset, detailDrift, t * speed, uWindDir);

    float slopeLit = clamp(exp(-(dLight - density) * 2.8) * 0.56, 0.0, 1.0);
    float marchOccl = exp(-(dLight * 0.58 + dLight2 * 0.42) * 2.15);
    float powder = 1.0 - exp(-density * 3.4);
    float edgeScatter = smoothstep(0.10, 0.46, density) * (1.0 - smoothstep(0.48, 0.88, density));

    float lit = clamp(marchOccl * 0.62 + slopeLit * 0.38, 0.0, 1.0);
    float silverRim = edgeScatter * pow(max(lit, 0.0001), 1.35) * 0.22;

    float shadowToMid = smoothstep(0.10, 0.56, lit * 0.72 + powder * 0.28);
    float midToHigh = clamp(smoothstep(0.36, 0.88, lit) * 0.88 + silverRim, 0.0, 1.0);
    vec3 col = mix(uCloudDeep, uCloudMid, shadowToMid);
    col = mix(col, uCloudHighlight, midToHigh);

    // Aerial perspective: blend far-Z background cumulus banks smoothly into tropospheric horizon mist
    float farFactor = 1.0 - smoothstep(0.0, 0.52, uLayerDepth);
    float distFog = smoothstep(26.0, 62.0, vViewDepth);
    float aerialMix = clamp(farFactor * 0.32 + distFog * 0.18, 0.0, 0.46);
    col = mix(col, uHorizonColor, aerialMix);

    // Tightly localized #F47B20 exhaust bounce light on inner cloud rims near rocket nozzle
    float distToNozzle = length(vWorldPos - uNozzleWorldPos);
    float leftCorridor = 1.0 - smoothstep(-0.4, 2.2, vWorldPos.x - uNozzleWorldPos.x);
    float verticalCorridor = smoothstep(-4.2, 0.6, vWorldPos.y - uNozzleWorldPos.y)
      * (1.0 - smoothstep(0.8, 4.8, vWorldPos.y - uNozzleWorldPos.y));
    float rimBand = smoothstep(0.24, 0.54, density) * (1.0 - smoothstep(0.58, 0.90, density) * 0.45);
    float wakeBoost = 1.0 + uWakeStrength * 0.40;
    float scatterMask = exp(-distToNozzle * 0.36)
      * leftCorridor
      * verticalCorridor
      * (0.28 + 0.72 * rimBand)
      * wakeBoost;
    col += uScatterOrange * scatterMask * 0.56 * (0.45 + 0.55 * uLayerDepth);

    // Copy corridor tonal protection preserves WCAG >= 5.2:1 on SCENE-02 copy (right desktop / lower mobile)
    float ndcX = vClipPos.x / max(vClipPos.w, 0.0001);
    float ndcY = vClipPos.y / max(vClipPos.w, 0.0001);
    float desktopYBand = smoothstep(-0.48, -0.16, ndcY) * (1.0 - smoothstep(0.24, 0.56, ndcY));
    float desktopCopyGuard = smoothstep(-0.08, 0.44, ndcX) * desktopYBand * (1.0 - uIsPortrait);
    float mobileCopyGuard = (1.0 - smoothstep(-0.44, -0.02, ndcY)) * uIsPortrait;
    float copyZoneShadow = max(desktopCopyGuard, mobileCopyGuard);
    col *= 1.0 - copyZoneShadow * 0.76 * uCopyShadow;
    alpha *= 1.0 - copyZoneShadow * 0.48 * uCopyShadow;

    // Premultiplied alpha output eliminates dark border fringes
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

export const PLUME_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const PLUME_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  uniform float uTime;
  uniform float uThrust;
  uniform float uVacuumSpread; // 0.0 = tight atmospheric Mach shock diamonds, 1.0 = broad vacuum plume
  uniform vec3 uCoreHot;
  uniform vec3 uMidOrange;

  ${GLSL_NOISE_COMMON}

  void main() {
    if (uThrust <= 0.01) discard;

    // vUv.y = 1.0 at nozzle throat, 0.0 at exhaust tail
    float fromThroat = 1.0 - vUv.y;
    float t = uTime * 8.4;

    float turb = fbm5(vec2(vUv.x * 6.5, fromThroat * 4.8 - t));
    // Realistic Prandtl-Meyer Mach shock diamonds (3-4 crisp pinched nodes in atmospheric ascent)
    float nodeFreq = mix(22.5, 14.0, uVacuumSpread);
    float nodePhase = fromThroat * nodeFreq - t * 0.85;
    float rawWave = sin(nodePhase) * 0.5 + 0.5;
    float diamondCone = pow(rawWave, mix(5.8, 2.2, uVacuumSpread)) * smoothstep(0.02, 0.10, fromThroat) * smoothstep(0.92, 0.14, fromThroat);
    float machCore = exp(-abs(sin(nodePhase * 0.5)) * 4.6) * (1.0 - uVacuumSpread * 0.55) * (1.0 - fromThroat * 0.52);

    float edgeSoft = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), mix(1.45, 1.12, uVacuumSpread));
    float coreAxis = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), mix(2.6, 1.75, uVacuumSpread));
    float taper = smoothstep(0.0, 0.06, fromThroat) * smoothstep(1.0, 0.10, fromThroat);

    float density = clamp(
      (taper * (0.48 + turb * 0.52) + diamondCone * 0.72 + machCore * 0.56) * edgeSoft,
      0.0,
      1.0
    );

    // High-temperature white-blue core transitioning outward & downstream into glowing #F47B20 orange
    vec3 sheathOrange = mix(uMidOrange * 1.42, uCoreHot * 1.80, smoothstep(0.18, 0.72, density));
    vec3 electricBlue = vec3(0.32, 0.78, 1.72);
    vec3 whiteBlueCore = vec3(1.88, 2.08, 2.52);

    float blueMix = clamp(coreAxis * (1.12 - fromThroat * 0.62) + diamondCone * 0.65, 0.0, 1.0);
    vec3 col = mix(sheathOrange, electricBlue, smoothstep(0.18, 0.68, blueMix));
    float hotMask = clamp(coreAxis * (1.0 - fromThroat * 0.52) + machCore * 0.55, 0.0, 1.0);
    col = mix(col, whiteBlueCore, smoothstep(0.45, 0.90, hotMask));

    float alpha = density * uThrust;
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

export const INTERSTAGE_RING_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const INTERSTAGE_RING_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uPulse;
  uniform vec3 uCoreHot;
  uniform vec3 uMidOrange;
  ${GLSL_NOISE_COMMON}

  void main() {
    if (uPulse <= 0.005) discard;
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);
    float ringBand = smoothstep(0.28, 0.58, r) * (1.0 - smoothstep(0.62, 0.98, r));
    float n = fbm5(centered * 4.5 + vec2(uTime * 3.2, -uTime * 2.1));
    float alpha = ringBand * (0.55 + 0.45 * n) * uPulse;
    vec3 col = mix(uMidOrange * 1.4, uCoreHot * 1.85, ringBand * n);
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

export const HORIZON_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec4 vClipPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPos = viewMatrix * wp;
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    vClipPos = projectionMatrix * mvPos;
    gl_Position = vClipPos;
  }
`;

export const HORIZON_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec4 vClipPos;

  uniform float uTime;
  uniform float uOpacity;
  uniform float uOrbitMode;
  uniform float uScene03Mix;
  uniform float uScene04Mix;
  uniform float uIsPortrait;
  uniform sampler2D uEarthMap;
  uniform float uEarthReady;
  uniform vec2 uTexOffset;
  uniform vec3 uSunDir;
  uniform vec3 uSurfaceDark;
  uniform vec3 uAtmosMid;
  uniform vec3 uAtmosLimb;

  ${GLSL_NOISE_COMMON}

  void main() {
    if (uOpacity <= 0.005) discard;
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float sinTheta = sqrt(max(0.0, 1.0 - ndotv * ndotv));

    // Linear-in-screen-space optical shallow-DOF outer limb feathering (0 jagged pixels, seamless halo join)
    float edgeAA = 1.0 - smoothstep(0.986, 1.0, sinTheta);
    if (edgeAA <= 0.001) discard;
    float fresnel = 1.0 - ndotv;

    // Equirectangular orbital drift (uTime = 0 automatically freezes under prefers-reduced-motion)
    vec2 baseUv = vec2(vUv.x + uTexOffset.x - uTime * 0.0035, clamp(vUv.y + uTexOffset.y, 0.02, 0.98));

    // 9-tap circular optical shallow-DOF kernel + gentle LOD bias 0.75 (preserves swirling clouds & coastlines)
    float blurR = 0.0032;
    vec2 bScale = vec2(blurR * 0.65, blurR);
    vec3 texEarth = texture2D(uEarthMap, baseUv, 0.75).rgb * 0.20;
    texEarth += texture2D(uEarthMap, vec2(baseUv.x + 0.36 * bScale.x, clamp(baseUv.y + 0.36 * bScale.y, 0.01, 0.99)), 0.75).rgb * 0.12;
    texEarth += texture2D(uEarthMap, vec2(baseUv.x - 0.36 * bScale.x, clamp(baseUv.y + 0.36 * bScale.y, 0.01, 0.99)), 0.75).rgb * 0.12;
    texEarth += texture2D(uEarthMap, vec2(baseUv.x + 0.36 * bScale.x, clamp(baseUv.y - 0.36 * bScale.y, 0.01, 0.99)), 0.75).rgb * 0.12;
    texEarth += texture2D(uEarthMap, vec2(baseUv.x - 0.36 * bScale.x, clamp(baseUv.y - 0.36 * bScale.y, 0.01, 0.99)), 0.75).rgb * 0.12;
    texEarth += texture2D(uEarthMap, vec2(baseUv.x + 0.96 * bScale.x, baseUv.y), 0.75).rgb * 0.08;
    texEarth += texture2D(uEarthMap, vec2(baseUv.x - 0.96 * bScale.x, baseUv.y), 0.75).rgb * 0.08;
    texEarth += texture2D(uEarthMap, vec2(baseUv.x, clamp(baseUv.y + 0.96 * bScale.y, 0.01, 0.99)), 0.75).rgb * 0.08;
    texEarth += texture2D(uEarthMap, vec2(baseUv.x, clamp(baseUv.y - 0.96 * bScale.y, 0.01, 0.99)), 0.75).rgb * 0.08;

    // Immediate procedural fallback before satellite WebP completes decode
    float fbClouds = fbm5(baseUv * vec2(8.0, 4.0));
    vec3 fbEarth = mix(uSurfaceDark * 1.8 + vec3(0.012, 0.038, 0.12), vec3(0.55, 0.64, 0.78), smoothstep(0.45, 0.82, fbClouds));
    vec3 earthCol = mix(fbEarth, texEarth, uEarthReady);

    // Upper-left (S3/S5) -> Upper-right (S4) solar illumination + deep sapphire twilight (zero muddy brown)
    vec3 Nw = normalize(vWorldNormal);
    vec3 sunLeft = normalize(uSunDir);
    vec3 sunRight = normalize(vec3(-uSunDir.x, uSunDir.y, uSunDir.z));
    vec3 L = normalize(mix(sunLeft, sunRight, uScene04Mix * (1.0 - uIsPortrait)));
    float sunDiffuse = smoothstep(-0.18, 0.84, dot(Nw, L));
    vec3 shadowLift = vec3(0.16, 0.26, 0.46);
    vec3 sunTint = vec3(1.06, 1.01, 0.94);
    vec3 litEarth = earthCol * mix(shadowLift, sunTint, 0.22 + 0.78 * sunDiffuse);

    // Golden-amber solar specular glint strictly on sapphire ocean regions
    float texLum = dot(earthCol, vec3(0.2126, 0.7152, 0.0722));
    float blueDom = clamp((earthCol.b - max(earthCol.r, earthCol.g) * 0.90) * 8.0, 0.0, 1.0);
    float oceanMask = blueDom * (1.0 - smoothstep(0.16, 0.42, texLum));
    vec3 Vw = normalize(cameraPosition - vWorldPos);
    vec3 H = normalize(L + Vw);
    float oceanSpec = pow(max(dot(Nw, H), 0.0), 14.0) * oceanMask * sunDiffuse;
    litEarth += vec3(1.00, 0.76, 0.42) * oceanSpec * 0.36;

    // Subtle drifting high-altitude cirrus FBM sheen
    float cirrus = fbm5(baseUv * vec2(12.5, 6.2) + vec2(-uTime * 0.0052, uTime * 0.0018));
    float cirrusMask = smoothstep(0.54, 0.86, cirrus) * smoothstep(0.05, 0.60, sunDiffuse);
    litEarth = mix(litEarth, vec3(0.86, 0.93, 1.00) * (0.48 + 0.52 * sunDiffuse), cirrusMask * 0.13);

    // Smooth Rayleigh atmospheric arc: aerial veil -> #4BA8FF azure -> soft icy cyan rim (seamless into halo)
    float aerialVeil = smoothstep(0.16, 0.84, fresnel);
    float azureBand = pow(smoothstep(0.36, 0.93, fresnel), 1.75);
    float horizonCrest = pow(smoothstep(0.68, 0.975, fresnel), 1.9) * (1.0 - smoothstep(0.96, 1.0, sinTheta));

    vec3 rayleighAzure = mix(uAtmosMid, vec3(0.16, 0.50, 0.98), 0.90);
    vec3 rayleighCyan = mix(uAtmosLimb, vec3(0.40, 0.78, 1.02), 0.86);
    vec3 rayleighIce = vec3(0.72, 0.89, 1.04);

    float sunLimbBoost = 0.58 + 0.56 * sunDiffuse;
    vec3 col = mix(litEarth, rayleighAzure * sunLimbBoost, aerialVeil * 0.38);
    col = mix(col, rayleighCyan * sunLimbBoost, azureBand * 0.74);
    col += rayleighIce * horizonCrest * sunLimbBoost * 0.58;

    // Smooth spherical day-night terminator & concentric curved orbital dusk for WCAG >= 5.5:1 (0 horizontal cuts!)
    float ndcX = vClipPos.x / max(vClipPos.w, 0.0001);
    float ndcY = vClipPos.y / max(vClipPos.w, 0.0001);
    float curveAmt = mix(0.52, 0.10, uIsPortrait);
    float curvedY = ndcY + ndcX * ndcX * curveAmt;
    float rimKeep = 1.0 - smoothstep(0.62, 0.92, fresnel) * 0.72;
    float rightTerm = smoothstep(-0.30, 0.14, ndcX) * uScene03Mix * (1.0 - uIsPortrait);
    float leftTerm = (1.0 - smoothstep(-0.24, 0.24, ndcX)) * uScene04Mix * (1.0 - uIsPortrait);
    float bottomDusk = (1.0 - smoothstep(-0.42, 0.08, curvedY)) * rimKeep * uOrbitMode;
    float mobileDusk = (1.0 - smoothstep(-0.42, 0.06, curvedY)) * rimKeep * uIsPortrait;
    float sideGuard = clamp(max(rightTerm, leftTerm), 0.0, 1.0);
    float bottomGuard = clamp(max(bottomDusk, mobileDusk), 0.0, 1.0);

    vec3 sideCap = vec3(0.012, 0.036, 0.092) + min(col, vec3(0.22)) * 0.08;
    vec3 bottomCap = vec3(0.008, 0.022, 0.060) + min(col, vec3(0.20)) * 0.06;
    col = mix(col, min(col, sideCap), sideGuard * 0.96);
    col = mix(col, min(col, bottomCap), bottomGuard * 0.96);

    gl_FragColor = vec4(col, clamp(uOpacity * edgeAA, 0.0, 1.0));
  }
`;

export const ATMO_HALO_VERT = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;
  varying vec4 vClipPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPos = viewMatrix * wp;
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    vClipPos = projectionMatrix * mvPos;
    gl_Position = vClipPos;
  }
`;

export const ATMO_HALO_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;
  varying vec4 vClipPos;

  uniform float uOpacity;
  uniform float uOrbitMode;
  uniform float uScene03Mix;
  uniform float uScene04Mix;
  uniform float uIsPortrait;
  uniform float uScaleRatio;
  uniform vec3 uSunDir;

  void main() {
    if (uOpacity <= 0.005) discard;
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    // Linear-in-screen-space radial ratio (r / R_halo) eliminates sqrt() outer-edge hard ring!
    float radialRatio = sqrt(max(0.0, 1.0 - ndotv * ndotv));
    float innerRimRatio = 1.0 / uScaleRatio;
    float peakRatio = innerRimRatio * 0.992;
    float outerFrac = clamp((1.0 - radialRatio) / max(1.0 - peakRatio, 0.001), 0.0, 1.0);

    // Outside planet limb: smooth exponential scatter decay to exact 0.0 at outer halo edge
    float outerDecay = smoothstep(0.0, 0.24, outerFrac) * pow(outerFrac, 2.35);
    // Inside planet limb: gently dissolves inward over upper edge so surface stays vibrant
    float innerDissolve = smoothstep(peakRatio - 0.056, peakRatio - 0.004, radialRatio);
    float haloProfile = mix(outerDecay, innerDissolve, step(radialRatio, peakRatio));
    if (haloProfile <= 0.002) discard;

    vec3 sunLeft = normalize(uSunDir);
    vec3 sunRight = normalize(vec3(-uSunDir.x, uSunDir.y, uSunDir.z));
    vec3 L = normalize(mix(sunLeft, sunRight, uScene04Mix * (1.0 - uIsPortrait)));
    float sunDiffuse = smoothstep(-0.18, 0.84, dot(normalize(vWorldNormal), L));
    float sunPower = 0.56 + 0.58 * sunDiffuse;

    vec3 deepSapphire = vec3(0.025, 0.13, 0.46);
    vec3 azureGlow = vec3(0.20, 0.56, 1.00);
    vec3 iceRim = vec3(0.56, 0.86, 1.04);

    float rimPeak = smoothstep(0.25, 1.0, outerFrac) * innerDissolve;
    vec3 haloCol = mix(deepSapphire, azureGlow, smoothstep(0.12, 0.78, outerFrac));
    haloCol = mix(haloCol, iceRim, pow(rimPeak, 2.6) * 0.62);

    float ndcX = vClipPos.x / max(vClipPos.w, 0.0001);
    float rightTerm = smoothstep(-0.30, 0.14, ndcX) * uScene03Mix * (1.0 - uIsPortrait);
    float leftTerm = (1.0 - smoothstep(-0.24, 0.24, ndcX)) * uScene04Mix * (1.0 - uIsPortrait);
    float textGuard = clamp(max(rightTerm, leftTerm), 0.0, 1.0);

    float alpha = clamp(haloProfile * sunPower * uOpacity * (1.0 - textGuard * 0.90), 0.0, 1.0);
    gl_FragColor = vec4(haloCol * 0.86, alpha);
  }
`;

export const STREAK_PARTICLES_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  attribute float aLayer;

  uniform float uTime;
  uniform float uPointMultiplier;
  uniform float uSpeedAmp;
  uniform float uScrollT;

  varying float vSeed;
  varying float vAlpha;
  varying float vLayer;

  void main() {
    vSeed = aSeed;
    vLayer = aLayer;
    vAlpha = 0.0;
    vec3 p = position;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = 0.0;
  }
`;

export const STREAK_PARTICLES_FRAG = /* glsl */ `
  precision highp float;
  varying float vSeed;
  varying float vAlpha;
  varying float vLayer;

  uniform vec3 uColorWhite;
  uniform vec3 uColorOrange;

  void main() {
    float dNorm = length(gl_PointCoord - vec2(0.5)) * 2.0;
    if (dNorm > 1.0) discard;
    float strength = pow(1.0 - dNorm, 2.6);
    vec3 col = mix(uColorWhite, uColorOrange, step(0.84, vLayer));
    gl_FragColor = vec4(col * strength, strength * vAlpha);
  }
`;

export const PLUME_POINTS_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aAngle;
  attribute vec4 aColour;

  uniform float uPointMultiplier;

  varying vec4 vColour;
  varying vec2 vAngle;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    if (-mvPosition.z < 1.8) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAngle = vec2(1.0, 0.0);
      vColour = vec4(0.0);
      return;
    }
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aSize * uPointMultiplier / max(-mvPosition.z, 1.8), 1.0, 68.0);
    vAngle = vec2(cos(aAngle), sin(aAngle));
    vColour = aColour;
  }
`;

export const PLUME_POINTS_FRAG = /* glsl */ `
  precision highp float;
  varying vec4 vColour;
  varying vec2 vAngle;
  uniform float uPremultiplyFactor; // 0.0 = pure additive embers, 1.0 = premultiplied fire-to-smoke/steam

  ${GLSL_NOISE_COMMON}

  void main() {
    vec2 centered = gl_PointCoord - 0.5;
    float dist = length(centered);
    if (dist > 0.5) discard;

    vec2 rotUv = mat2(vAngle.x, vAngle.y, -vAngle.y, vAngle.x) * centered + 0.5;
    float puff = 0.62 + 0.38 * vnoise(rotUv * 4.4);
    float radialSoft = smoothstep(0.5, 0.06, dist);
    float finalAlpha = vColour.a * radialSoft * puff;

    // Premultiplied (ONE, ONE_MINUS_SRC_ALPHA) supports fire + launchpad steam cleanly
    gl_FragColor = vec4(vColour.rgb * finalAlpha, finalAlpha * uPremultiplyFactor);
  }
`;

export const SIGNAL_WAVE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SIGNAL_WAVE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColorCore;
  uniform vec3 uColorHot;

  void main() {
    if (uOpacity <= 0.005) discard;
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    float angle = atan(p.y, p.x);
    float radialFade = smoothstep(1.0, 0.18, r) * smoothstep(0.04, 0.16, r);
    // Keep bottom hemisphere softly attenuated so lower-third SCENE-05 eyebrow preserves >= 8:1 WCAG
    float lowerGuard = smoothstep(-0.88, -0.22, p.y);
    float wave = sin(r * 18.0 - uTime * 2.6) * 0.5 + 0.5;
    float ripples = pow(wave, 5.0) * radialFade;
    float ticks = smoothstep(0.86, 0.98, cos(angle * 24.0)) * smoothstep(0.56, 0.62, r) * (1.0 - smoothstep(0.64, 0.72, r));

    vec3 col = mix(uColorHot, uColorCore, ripples * 0.8 + ticks);
    float alpha = clamp((ripples * 0.52 + ticks * 0.42) * uOpacity * (0.35 + 0.65 * lowerGuard), 0.0, 1.0);
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

export const POST_VIGNETTE_GRAIN_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrainAmp: { value: 0.02 },
    uVignetteDarkness: { value: 0.14 },
    uScrimTop: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrainAmp;
    uniform float uVignetteDarkness;
    uniform float uScrimTop;
    varying vec2 vUv;

    float filmGrain(vec2 uv, float t) {
      return fract(sin(dot(uv + fract(t * 0.17), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    }

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 col = texel.rgb;

      // Soft HDR shoulder compression strictly above 0.97 (preserves OKLCH midtones)
      col = col / (1.0 + max(col - 0.97, 0.0) * 0.55);

      // Radial Optical Vignette
      float dist = length(vUv * 2.0 - 1.0);
      float vig = mix(1.0, 1.0 - uVignetteDarkness, smoothstep(0.38, 1.38, dist));
      col *= vig;

      // Invisible top/bottom HUD readability guard in dark altitudes
      if (uScrimTop > 0.001) {
        float topMask = smoothstep(0.76, 1.0, vUv.y) * 0.36 + (1.0 - smoothstep(0.0, 0.24, vUv.y)) * 0.32;
        col *= 1.0 - topMask * uScrimTop;
      }

      col = max(col, vec3(0.0));

      gl_FragColor = vec4(col, texel.a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>

      // Post-sRGB 35mm Film Grain (prevents gamma amplification on dark cosmos)
      float g = filmGrain(gl_FragCoord.xy, uTime) * uGrainAmp;
      gl_FragColor.rgb = clamp(gl_FragColor.rgb + g, 0.0, 1.0);
    }
  `,
};

/**
 * Injects machined aerospace seams, Fresnel edge rim-light, and lower thruster thermal bounce
 * directly into PBR-textured MeshStandardMaterials without breaking normal/roughness maps.
 */
export function enhanceHullMaterial(mat, opts) {
  const key = `si-hull-3b-${opts.tag}`;
  mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = opts.rimUniform;
    shader.uniforms.uRimSkyColor = opts.rimSkyUniform || { value: { x: 0.85, y: 0.88, z: 0.90 } };
    shader.uniforms.uRimSkyMix = { value: opts.rimSkyMix !== undefined ? opts.rimSkyMix : 0.13 };
    shader.uniforms.uThrustColor = opts.thrustUniform;
    shader.uniforms.uThrustAmt = opts.thrustAmt;
    shader.uniforms.uRimPow = { value: opts.rimPow || 3.2 };
    shader.uniforms.uRimGain = { value: opts.rimGain || 1.15 };

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocalPos;\nvarying vec3 vWorldPos;')
      .replace(
        '#include <project_vertex>',
        'vLocalPos = transformed;\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <project_vertex>',
      );

    const seamSnippet = opts.noGridSeams
      ? '#include <color_fragment>'
      : `#include <color_fragment>
        float ang = atan(vLocalPos.z, vLocalPos.x);
        float radSeam = smoothstep(0.020, 0.0, abs(fract(ang * 1.2732) - 0.5));
        diffuseColor.rgb *= (1.0 - radSeam * 0.14);`;

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vLocalPos;
        varying vec3 vWorldPos;
        uniform vec3 uRimColor;
        uniform vec3 uRimSkyColor;
        uniform float uRimSkyMix;
        uniform vec3 uThrustColor;
        uniform float uThrustAmt;
        uniform float uRimPow;
        uniform float uRimGain;`,
      )
      .replace('#include <color_fragment>', seamSnippet)
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = max(roughnessFactor, 0.22);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec3 rimViewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - clamp(abs(dot(rimViewDir, normalize(normal))), 0.0, 1.0), uRimPow);
        float ascentGlowGate = smoothstep(0.18, 0.55, uThrustAmt);
        float bottomBounce = smoothstep(1.35, 0.08, vLocalPos.y) * uThrustAmt;
        totalEmissiveRadiance += uRimColor * (fresnel * uRimGain * ascentGlowGate * 0.45) + uThrustColor * (bottomBounce * 0.20);`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float fresnelRim = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 3.5);
        outgoingLight = mix(outgoingLight, uRimSkyColor, clamp(fresnelRim * uRimSkyMix, 0.0, 0.15));
        #include <opaque_fragment>`,
      );
  };
  return mat;
}
