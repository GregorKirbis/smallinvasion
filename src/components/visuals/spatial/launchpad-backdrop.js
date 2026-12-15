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

    float bottomFade = smoothstep(0.0, 0.025, vUv.y);

    // Portrait mobile only: softly dissolve lower slope into SkyDome gradient (zero horizontal bottom seam)
    float portraitMist = uIsPortrait * (1.0 - smoothstep(-0.34, -0.04, ndc.y));
    col = mix(col, domeCol, portraitMist * 0.88);

    float alpha = topFade * bottomFade * uAltitudeFade * (1.0 - portraitMist);
    if (alpha <= 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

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
  // Calibrated 1:1 so image flame trench (u = 0.686, y_top = 0.689) sits dead-center under rocket nozzles (0, 2.21, 0)
  const geo = new THREE.PlaneGeometry(29.2, 16.425, 1, 1);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: BACKDROP_VERT,
    fragmentShader: BACKDROP_FRAG,
    transparent: true,
    depthWrite: false,
    fog: false,
  });

  const computeDesktopCoverScale = () => {
    const aspect =
      typeof window !== 'undefined' && window.innerHeight > 0
        ? window.innerWidth / window.innerHeight
        : 16 / 9;
    const visHalfH = Math.tan((21 * Math.PI) / 180) * 19.2;
    const visHalfW = visHalfH * aspect;
    const needLeft = Math.abs(-4.07) + visHalfW + 1.6;
    const needRight = visHalfW - 4.07 + 1.6;
    const needBottom = 2.21 - (4.76 - visHalfH - 0.8);
    return Math.max(1.0, needLeft / 19.711, needRight / 9.489, needBottom / 5.3095);
  };

  const mesh = new THREE.Mesh(geo, mat);
  const initScale = computeDesktopCoverScale();
  mesh.scale.set(initScale, initScale, 1.0);
  mesh.position.set(-5.111 * initScale, 2.21 + 2.903 * initScale, -1.4);
  mesh.renderOrder = -2;

  const update = (t, isPortrait, skyShadow, skyMid, skyHigh) => {
    const liftT = smoothstepVal(0.015, 0.135, t);
    const fade = 1.0 - smoothstepVal(0.045, 0.135, t);
    if (isPortrait) {
      mesh.scale.set(0.90, 0.90, 1.0);
      mesh.position.set(-4.838, 5.005, -1.4);
    } else {
      const s = computeDesktopCoverScale();
      mesh.scale.set(s, s, 1.0);
      mesh.position.set(-5.111 * s, 2.21 + 2.903 * s, -1.4);
    }
    uniforms.uAltitudeFade.value = fade;
    uniforms.uLiftT.value = liftT;
    uniforms.uIsPortrait.value = isPortrait ? 1.0 : 0.0;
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

  const handle = { mesh, uniforms, update, dispose };
  if (Array.isArray(disposables)) disposables.push(handle);
  return handle;
}

function smoothstepVal(edge0, edge1, x) {
  const c = Math.min(1, Math.max(0, (x - edge0) / Math.max(edge1 - edge0, 1e-5)));
  return c * c * (3 - 2 * c);
}
