/**
 * SMALLINVASION — Phase 3B Launchpad Volumetric FBM Exhaust Smoke & Cryo Vapor System
 * Anchored at Y = 0 launchpad trench vents; billows intensely outward (+X / -X) during ignition
 * and liftoff without hard edges or sphere primitives.
 */

import { GLSL_NOISE_COMMON } from './shaders.js';
import { smoothstep } from './scene-config.js';

const SMOKE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec4 vClipPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vClipPos = projectionMatrix * viewMatrix * wp;
    gl_Position = vClipPos;
  }
`;

const SMOKE_FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec4 vClipPos;

  uniform float uTime;
  uniform float uSeed;
  uniform float uDirSign;
  uniform float uDensity;
  uniform float uIgnitionGlow;
  uniform float uIsPortrait;
  uniform vec3 uSmokeDeep;
  uniform vec3 uSmokeMid;
  uniform vec3 uSmokeCrown;
  uniform vec3 uIgnitionOrange;
  uniform vec3 uIgnitionBlue;

  ${GLSL_NOISE_COMMON}

  void main() {
    if (uDensity <= 0.005) discard;

    vec2 ndc = vClipPos.xy / max(vClipPos.w, 0.0001);
    float portraitGuard = 1.0 - uIsPortrait * (1.0 - smoothstep(-0.20, -0.04, ndc.y));
    if (portraitGuard <= 0.005) discard;

    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);
    float radialMask = 1.0 - smoothstep(0.16, 0.95, r);
    if (radialMask <= 0.003) discard;

    // Outward rolling velocity away from central photographic flame trench
    float t = uTime * 0.44;
    vec2 flow = vec2(-uDirSign * t * 0.92, -t * 0.24);
    vec2 p = vUv * vec2(4.8, 3.9) + vec2(uSeed * 2.13, uSeed * 1.17) + flow;

    vec2 q = vec2(
      fbm3(p + vec2(0.0, t * 0.22)),
      fbm3(p + vec2(4.1, 2.3) - flow * 0.45)
    );
    float base = fbm5(p * 1.15 + 1.85 * q);
    float billowDetail = vnoise(p * 4.4 + q * 2.2) * 0.14;
    float density = clamp(base - billowDetail * (1.0 - base), 0.0, 1.0);

    float alpha = smoothstep(0.24, 0.72, density) * radialMask * uDensity * portraitGuard;
    if (alpha <= 0.004) discard;

    // Morning sunlight crown from TOP-LEFT (-X, +Y) matching launchpad-backplate.webp + cool shadow folds
    float topLeftSun = dot(centered, normalize(vec2(-0.65, 0.76)));
    float sunCrown = smoothstep(-0.42, 0.72, topLeftSun + (density - 0.46) * 0.48);
    vec3 col = mix(uSmokeDeep, uSmokeMid, smoothstep(0.20, 0.64, density));
    col = mix(col, uSmokeCrown, sunCrown * 0.70);

    // Internal flame-trench ignition scatter (white-blue throat + Signal Orange rim)
    float trenchProx = exp(-abs(vWorldPos.x) * 0.42) * (1.0 - smoothstep(1.4, 4.2, vWorldPos.y));
    float innerHeat = trenchProx * uIgnitionGlow * (0.45 + 0.55 * density);
    col += uIgnitionOrange * innerHeat * 0.78 + uIgnitionBlue * pow(trenchProx, 2.0) * uIgnitionGlow * 0.62;

    // Premultiplied output prevents dark edge halos against bright morning sky
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

export function buildExhaustSmokeSystem(THREE, disposables = []) {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(1, 1);

  const sharedUniforms = {
    uTime: { value: 0.0 },
    uDensity: { value: 0.14 },
    uIgnitionGlow: { value: 0.06 },
    uIsPortrait: { value: 0.0 },
    uSmokeDeep: { value: new THREE.Color(0.32, 0.36, 0.41) },
    uSmokeMid: { value: new THREE.Color(0.70, 0.74, 0.78) },
    uSmokeCrown: { value: new THREE.Color(0.97, 0.96, 0.94) },
    uIgnitionOrange: { value: new THREE.Color(0.94, 0.34, 0.06) },
    uIgnitionBlue: { value: new THREE.Color(0.45, 0.82, 1.0) },
  };

  const puffs = [];
  let seed = 7319;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Symmetric left (-X) and right (+X) volumetric FBM exhaust billows from photographic flame trench (Y = 2.08)
  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const dirSign = sideIdx === 0 ? -1 : 1;
    for (let i = 0; i < 6; i++) {
      const frac = i / 5;
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          ...sharedUniforms,
          uSeed: { value: sideIdx * 13.7 + i * 2.41 + 0.8 },
          uDirSign: { value: dirSign },
        },
        vertexShader: SMOKE_VERT,
        fragmentShader: SMOKE_FRAG,
        transparent: true,
        depthWrite: false,
        fog: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
      });

      const mesh = new THREE.Mesh(geo, mat);
      const baseX = dirSign * (0.95 + frac * 3.15 + (rand() - 0.5) * 0.40);
      const baseY = 2.04 - frac * 0.34 + (rand() - 0.5) * 0.22;
      const baseZ = -0.35 + rand() * 1.15;
      const baseScale = 2.15 + frac * 2.55 + rand() * 0.45;

      mesh.position.set(baseX, baseY, baseZ);
      mesh.scale.set(baseScale * 1.34, baseScale * 0.90, 1);
      mesh.renderOrder = 2;
      group.add(mesh);

      puffs.push({
        mesh,
        mat,
        dirSign,
        frac,
        baseX,
        baseY,
        baseZ,
        baseScale,
      });
    }
  }

  const update = (t, elapsedSec, cameraPos, isPortrait, isReducedMotion) => {
    const ignitionRamp = smoothstep(0.005, 0.048, t);
    const altitudeFade = 1.0 - smoothstep(0.105, 0.205, t);
    const density = (0.065 + ignitionRamp * 0.90) * altitudeFade;
    const visible = t < 0.205 && density > 0.005;
    group.visible = visible;
    if (!visible) return;

    // 0% scroll = whisper-light cryo vapor inside trench keeping steel deck 100% crisp;
    // t = 0.01..0.18 = dramatic outward FBM billow left/right over concrete ramp (ref-launchpad-style.jpg)
    const lateralExpand = 0.26 + ignitionRamp * (isPortrait ? 1.25 : 1.58);
    const scaleBoost = (isPortrait ? 0.64 : 1.0) * (0.32 + ignitionRamp * 0.92);

    sharedUniforms.uTime.value = isReducedMotion ? 0.0 : elapsedSec;
    sharedUniforms.uIsPortrait.value = isPortrait ? 1.0 : 0.0;
    sharedUniforms.uDensity.value = density;
    sharedUniforms.uIgnitionGlow.value = (0.04 + ignitionRamp * 0.96) * (1.0 - smoothstep(0.06, 0.14, t));

    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      p.mesh.position.set(
        p.baseX * lateralExpand,
        p.baseY + ignitionRamp * (0.34 + p.frac * 0.58),
        p.baseZ,
      );
      p.mesh.scale.set(p.baseScale * scaleBoost * 1.34, p.baseScale * scaleBoost * 0.90, 1);
      p.mesh.lookAt(cameraPos);
    }
  };

  const dispose = () => {
    geo.dispose();
    for (let i = 0; i < puffs.length; i++) {
      puffs[i].mat.dispose();
    }
  };

  const handle = { group, sharedUniforms, update, dispose };
  if (Array.isArray(disposables)) disposables.push(handle);
  return handle;
}
