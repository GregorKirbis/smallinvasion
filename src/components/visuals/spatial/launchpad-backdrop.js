/**
 * SMALLINVASION — Phase 3B 3D Spatial Launchpad Backplate (Y = 0 World Anchor)
 * Loads /media/launchpad-backplate.webp into a Three.js world-space plane
 * fixed to ground elevation (Y = 0) with custom GLSL sky/horizon/alpha blending.
 */

const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec4 vClipPos;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vClipPos = projectionMatrix * viewMatrix * wp;
    gl_Position = vClipPos;
  }
`;

const BACKDROP_FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  varying vec4 vClipPos;
  varying vec3 vWorldPos;

  uniform sampler2D uMap;
  uniform float uTexReady;
  uniform float uAltitudeFade;
  uniform float uLiftT;
  uniform float uIsPortrait;
  uniform vec3 uSkyShadow;
  uniform vec3 uSkyMid;
  uniform vec3 uSkyHigh;

  void main() {
    if (uAltitudeFade <= 0.004) discard;

    // 2-octave organic wave prevents any horizontal straight-line seam across the sky
    float wave = sin(vUv.x * 9.5) * 0.025 + sin(vUv.x * 21.0 + 1.4) * 0.014;

    vec2 ndc = vClipPos.xy / max(vClipPos.w, 0.0001);

    // Exact 3D SkyDome gradient color at this world fragment's ray direction
    vec3 skyDir = normalize(vWorldPos - cameraPosition);
    float domeY = clamp(skyDir.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 domeCol = mix(uSkyShadow, uSkyMid, smoothstep(0.08, 0.52, domeY));
    domeCol = mix(domeCol, uSkyHigh, smoothstep(0.52, 0.94, domeY));

    // WebGL2 SRGB8_ALPHA8 hardware-decodes SRGBColorSpace textures directly into linear RGB.
    vec3 texLinear = texture2D(uMap, vUv).rgb;
    vec3 col = mix(domeCol, texLinear, uTexReady);

    // Identify photographic sky pixels (blue upper-right sky & bright warm morning left sky)
    // while keeping dark steel tower trusses and lightning masts crisp at t = 0
    float luma = dot(texLinear, vec3(0.2126, 0.7152, 0.0722));
    float blueSky = smoothstep(0.05, 0.20, texLinear.b - texLinear.r) * smoothstep(0.24, 0.44, texLinear.b);
    float brightSky = smoothstep(0.56, 0.78, luma);
    float skyMask = clamp(max(blueSky, brightSky), 0.0, 1.0);

    // Continuous sky-color harmonization in upper band (widens downward smoothly during liftoff)
    float skyJoinStart = mix(mix(0.80, 0.76, uIsPortrait), 0.36, uLiftT) + wave * 0.65;
    float skyJoinEnd = mix(0.94, 0.74, uLiftT) + wave * 0.35;
    float skyJoin = smoothstep(skyJoinStart, skyJoinEnd, vUv.y) * skyMask;
    float extremeTopSky = smoothstep(0.895 + wave * 0.35, 0.965, vUv.y);
    float liftSkyJoin = smoothstep(0.42 + wave * 0.5, 0.74, vUv.y) * smoothstep(0.08, 0.65, uLiftT);
    float skyMatchMix = clamp(max(max(skyJoin * mix(0.90, 1.0, uLiftT), extremeTopSky), liftSkyJoin), 0.0, 1.0);
    col = mix(col, domeCol, skyMatchMix);

    // Soft atmospheric aerial-perspective sky-veil across the entire photo during ascent (ALT: 002..008 KM)
    col = mix(col, domeCol, uLiftT * 0.68);

    // Wide organic wavy top alpha fade:
    // t = 0: sky blends smoothly across 0.75 + wave .. 0.975 (lightning masts/tower remain crisp up to 0.895)
    // Liftoff (uLiftT 0 -> 1): widens smoothly down to 0.34 + wave .. 0.76 so entire pad dissolves invisibly
    float fadeStart = mix(mix(0.75, 0.71, uIsPortrait), 0.34, uLiftT) + wave;
    float fadeEnd = mix(mix(0.975, 0.955, uIsPortrait), 0.76, uLiftT);
    float skyTopFade = 1.0 - smoothstep(fadeStart, fadeEnd, vUv.y);
    float structTopFade = 1.0 - smoothstep(0.895 + wave * 0.35, 0.975, vUv.y);
    float mastProtect = (1.0 - skyMask) * (1.0 - smoothstep(0.01, 0.24, uLiftT));
    float topFade = mix(skyTopFade, max(skyTopFade, structTopFade), mastProtect * 0.94);

    // Seamless horizontal atmospheric edge dissolve (prevents any hard vertical quad cut during liftoff/parallax)
    float hFadeWidth = clamp(mix(0.025, 0.22, uLiftT), 0.02, 0.45);
    float leftFade = smoothstep(0.0, hFadeWidth, vUv.x);
    float rightFade = 1.0 - smoothstep(1.0 - hFadeWidth, 1.0, vUv.x);
    float sideFade = leftFade * rightFade;
    col = mix(domeCol, col, sideFade);

    float bottomFade = smoothstep(0.0, 0.025, vUv.y);
    col = mix(domeCol, col, bottomFade);

    // Portrait mobile only: softly dissolve lower slope into SkyDome gradient (zero horizontal bottom seam)
    float portraitMist = uIsPortrait * (1.0 - smoothstep(-0.34, -0.04, ndc.y));
    col = mix(col, domeCol, portraitMist * 0.88);

    float alpha = topFade * bottomFade * sideFade * uAltitudeFade * (1.0 - portraitMist);
    if (alpha <= 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const PLANE_WIDTH = 29.2;
const PLANE_HEIGHT = 16.425;
const BACKDROP_Z = -1.4;
// Calibrated 1:1 so image flame trench (u = 0.686, y_top = 0.689) stays aligned behind rocket nozzles (0, 2.21, 0)
const TRENCH_LOCAL_X = (0.686 - 0.5) * PLANE_WIDTH;
const TRENCH_LOCAL_Y = (0.5 - 0.689) * PLANE_HEIGHT;
const LEFT_EXT = PLANE_WIDTH * 0.5 + TRENCH_LOCAL_X;
const RIGHT_EXT = PLANE_WIDTH * 0.5 - TRENCH_LOCAL_X;
const BOTTOM_EXT = PLANE_HEIGHT * 0.5 + TRENCH_LOCAL_Y;
const PORTRAIT_COVERAGE_SAMPLES = [0.0, 0.055, 0.135];
const DESKTOP_COVERAGE_SAMPLES = [0.0, 0.055];

function resolveFallbackViewport() {
  if (typeof window !== 'undefined' && window.innerHeight > 0 && window.innerWidth > 0) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isPortrait = w <= h || w < 820;
    return { aspect: w / h, fovDeg: isPortrait ? 58 : 42, isPortrait };
  }
  return { aspect: 16 / 9, fovDeg: 42, isPortrait: false };
}

function computeCoverLayout(aspect, fovDeg, isPortrait) {
  const safeAspect =
    Number.isFinite(aspect) && aspect > 0 ? Math.max(0.25, Math.min(aspect, 6.0)) : 16 / 9;
  const safeFov =
    Number.isFinite(fovDeg) && fovDeg > 5 ? fovDeg : isPortrait ? 58 : 42;
  const halfFovRad = (safeFov * Math.PI) / 360;
  const tanHalfV = Math.tan(halfFovRad);
  const tanHalfH = tanHalfV * safeAspect;

  // Perspective ray anchor on Z = -1.4 through rocket nozzles (0, 2.21, 0) from t = 0 camera
  const anchorX = isPortrait ? 0.050 : 0.320;
  const anchorY = isPortrait ? 2.211 : 2.009;

  const samples = isPortrait ? PORTRAIT_COVERAGE_SAMPLES : DESKTOP_COVERAGE_SAMPLES;
  let needLeft = 0;
  let needRight = 0;
  let needBottom = 0;

  for (let i = 0; i < samples.length; i++) {
    const t = samples[i];
    const s1 = 1.0 - smoothstepVal(0.04, 0.14, t);
    const u = t / 0.25;
    const su = u * u * (3 - 2 * u);
    const camX = isPortrait ? -0.75 * s1 : -4.07 + 7.52 * su;
    const ry =
      t <= 0.028
        ? 2.25 + Math.pow(t / 0.028, 2) * 0.22
        : 2.47 +
          Math.pow((t - 0.028) / 0.222, 2) *
            (1.85 - 0.85 * ((t - 0.028) / 0.222)) *
            (42.0 - 2.47);
    const camY = isPortrait
      ? ry - 0.05 * s1 + 0.20 * (1.0 - s1)
      : ry + 2.51 * s1 + 3.65 * (1.0 - s1);
    const camZ = isPortrait ? 18.6 + 2.4 * s1 : 16.4 + 1.4 * s1;
    const dZ = camZ - BACKDROP_Z;

    const mg = smoothstepVal(0.035, 0.14, t);
    const maxTanH = Math.tan(Math.atan(tanHalfH) + 0.028 * mg);
    const maxTanV = Math.tan(halfFovRad + 0.022 * mg * (isPortrait ? 0.18 : 1.0));
    const visHalfW = dZ * maxTanH + 0.36 * mg + 0.12;
    const visHalfH = dZ * maxTanV + 0.20 * mg + 0.12;

    const marginX = 1.2;
    const marginB = 0.75;
    needLeft = Math.max(needLeft, anchorX - (camX - visHalfW) + marginX);
    needRight = Math.max(needRight, camX + visHalfW - anchorX + marginX);
    if (!isPortrait) {
      needBottom = Math.max(needBottom, anchorY - (camY - visHalfH) + marginB);
    }
  }

  const scale = Math.max(
    isPortrait ? 0.90 : 1.0,
    needLeft / LEFT_EXT,
    needRight / RIGHT_EXT,
    needBottom / BOTTOM_EXT,
  );

  return {
    scale,
    posX: anchorX - TRENCH_LOCAL_X * scale,
    posY: anchorY - TRENCH_LOCAL_Y * scale,
  };
}

export function buildLaunchpadBackdrop(THREE, options = {}, disposables = []) {
  const textureUrl = options.textureUrl || '/media/launchpad-backplate.webp';
  const maxAniso = options.maxAnisotropy || 8;

  const uniforms = {
    uMap: { value: null },
    uTexReady: { value: 0.0 },
    uAltitudeFade: { value: 1.0 },
    uLiftT: { value: 0.0 },
    uIsPortrait: { value: 0.0 },
    uSkyShadow: { value: new THREE.Color(0.6238, 0.6655, 0.7044) },
    uSkyMid: { value: new THREE.Color(0.7575, 0.799, 0.8311) },
    uSkyHigh: { value: new THREE.Color(0.9669, 0.9549, 0.9307) },
  };

  // Fallback 1x1 bright sky texture prevents WebGL unbound sampler warning before image loads
  const fallbackTex = new THREE.DataTexture(new Uint8Array([228, 232, 235, 255]), 1, 1);
  fallbackTex.colorSpace = THREE.SRGBColorSpace;
  fallbackTex.needsUpdate = true;
  uniforms.uMap.value = fallbackTex;

  let loadedTex = null;
  let disposed = false;

  if (typeof THREE.TextureLoader === 'function' && typeof window !== 'undefined') {
    const loader = new THREE.TextureLoader();
    loader.load(
      textureUrl,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.anisotropy = Math.min(8, maxAniso);
        tex.needsUpdate = true;
        loadedTex = tex;
        uniforms.uMap.value = tex;
        uniforms.uTexReady.value = 1.0;
        if (typeof options.onReady === 'function') options.onReady();
      },
      undefined,
      () => {
        // Graceful fallback already active via sky-matched uMap
        if (typeof options.onError === 'function') options.onError();
      },
    );
  }

  // Exact 16:9 spatial coastal launchpad plane anchored on Earth (Z = -1.4) directly behind the rocket
  const geo = new THREE.PlaneGeometry(PLANE_WIDTH, PLANE_HEIGHT, 1, 1);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: BACKDROP_VERT,
    fragmentShader: BACKDROP_FRAG,
    transparent: true,
    depthWrite: false,
    fog: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -2;

  let cachedAspect = -1;
  let cachedFovDeg = -1;
  let cachedIsPortrait = null;

  const applyCoverTransform = (aspect, fovDeg, isPortrait) => {
    const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : resolveFallbackViewport().aspect;
    const safeFov = Number.isFinite(fovDeg) && fovDeg > 5 ? fovDeg : isPortrait ? 58 : 42;
    if (
      Math.abs(safeAspect - cachedAspect) < 1e-4 &&
      Math.abs(safeFov - cachedFovDeg) < 1e-3 &&
      isPortrait === cachedIsPortrait
    ) {
      return;
    }
    cachedAspect = safeAspect;
    cachedFovDeg = safeFov;
    cachedIsPortrait = isPortrait;
    const layout = computeCoverLayout(safeAspect, safeFov, isPortrait);
    mesh.scale.set(layout.scale, layout.scale, 1.0);
    mesh.position.set(layout.posX, layout.posY, BACKDROP_Z);
    uniforms.uIsPortrait.value = isPortrait ? 1.0 : 0.0;
  };

  const initVp = resolveFallbackViewport();
  applyCoverTransform(initVp.aspect, initVp.fovDeg, initVp.isPortrait);

  const resize = (aspect, fovDeg, isPortrait) => {
    applyCoverTransform(aspect, fovDeg, Boolean(isPortrait));
  };

  const update = (t, isPortrait, skyShadow, skyMid, skyHigh, aspect, fovDeg) => {
    const liftT = smoothstepVal(0.015, 0.135, t);
    const fade = 1.0 - smoothstepVal(0.045, 0.135, t);
    const nextAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : cachedAspect;
    const nextFov = Number.isFinite(fovDeg) && fovDeg > 5 ? fovDeg : isPortrait ? 58 : 42;
    applyCoverTransform(nextAspect, nextFov, Boolean(isPortrait));

    uniforms.uAltitudeFade.value = fade;
    uniforms.uLiftT.value = liftT;
    uniforms.uSkyShadow.value.copy(skyShadow);
    uniforms.uSkyMid.value.copy(skyMid);
    uniforms.uSkyHigh.value.copy(skyHigh);
    mesh.visible = fade > 0.004;
  };

  const dispose = () => {
    disposed = true;
    geo.dispose();
    mat.dispose();
    fallbackTex.dispose();
    if (loadedTex) loadedTex.dispose();
  };

  const handle = { mesh, uniforms, resize, update, dispose };
  if (Array.isArray(disposables)) disposables.push(handle);
  return handle;
}

function smoothstepVal(edge0, edge1, x) {
  const c = Math.min(1, Math.max(0, (x - edge0) / Math.max(edge1 - edge0, 1e-5)));
  return c * c * (3 - 2 * c);
}
