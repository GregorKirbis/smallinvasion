import { BRAND_LINEAR_COLORS, smoothstep } from './scene-config';
import { createVolumetricCloudNoiseTextures } from './volumetric-cloud-noise';
import {
  VOLUMETRIC_BLUR_FRAG,
  VOLUMETRIC_CLOUD_RAYMARCH_FRAG,
  VOLUMETRIC_COMPOSITE_FRAG,
  VOLUMETRIC_COMPOSITE_VERT,
  VOLUMETRIC_RAYMARCH_VERT,
} from './volumetric-cloud-shaders';

const CLOUD_MIN = [-44.0, 16.5, -38.0];
const CLOUD_MAX = [44.0, 69.0, -0.95];

function createRaymarchUniforms(THREE, noise) {
  return {
    uShapeTex3D: { value: noise.shapeTex3D },
    uDetailTex3D: { value: noise.detailTex3D },
    uCameraPos: { value: new THREE.Vector3() },
    uInvProjMatrix: { value: new THREE.Matrix4() },
    uInvViewMatrix: { value: new THREE.Matrix4() },
    uBoundsMin: { value: new THREE.Vector3(...CLOUD_MIN) },
    uBoundsMax: { value: new THREE.Vector3(...CLOUD_MAX) },
    uTime: { value: 0 },
    uReducedMotion: { value: 0 },
    uSceneFade: { value: 0 },
    uIsPortrait: { value: 0 },
    uCopyShadow: { value: 1.0 },
    uNozzleWorldPos: { value: new THREE.Vector3(0, 39, 0) },
    uSunDir: { value: new THREE.Vector3(-0.22, 0.14, -0.965).normalize() },
    uSunColor: { value: new THREE.Color(1.24, 1.22, 1.18) },
    uAmbientSkyColor: { value: new THREE.Color(0.068, 0.095, 0.138) },
    uShadowColor: { value: new THREE.Color(0.012, 0.018, 0.032) },
    uScatterOrange: { value: new THREE.Color(...BRAND_LINEAR_COLORS.signalOrange) },
    uHorizonColor: { value: new THREE.Color(0.044, 0.059, 0.078) },
    uMaxFineSteps: { value: 22 },
  };
}

/**
 * 3D Raymarched Volumetric Cloud System for SCENE-02 (Troposphere Y = 17..68).
 * Renders into a 0.42x HalfFloat FBO (<= 680x400), applies a 2-pass H/V 7-tap separable
 * Gaussian blur via a single pre-allocated ping-pong target (fboBlur), and composites
 * behind the rocket at Z = -0.95 with hardware 4x MSAA occlusion and premultiplied alpha.
 */
export function createVolumetricCloudSystem(THREE, disposables, onNoiseReady) {
  let noiseReadyAtMs = 0;
  let rayUniforms = null;
  const noise = createVolumetricCloudNoiseTextures(THREE, {
    onReady: (readyNoise) => {
      if (rayUniforms) {
        rayUniforms.uShapeTex3D.value = readyNoise.shapeTex3D;
        rayUniforms.uDetailTex3D.value = readyNoise.detailTex3D;
      }
      noiseReadyAtMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (typeof onNoiseReady === 'function') {
        onNoiseReady();
      }
    },
  });

  const isLowTier =
    typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 8) <= 4;

  const fboOpts = {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    generateMipmaps: false,
    depthBuffer: false,
    stencilBuffer: false,
  };

  const cloudFbo = new THREE.WebGLRenderTarget(320, 180, fboOpts);
  const fboBlur = new THREE.WebGLRenderTarget(320, 180, fboOpts);

  const quadGeo = new THREE.PlaneGeometry(2, 2, 1, 1);
  const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  rayUniforms = createRaymarchUniforms(THREE, noise);

  const rayMat = new THREE.ShaderMaterial({
    uniforms: rayUniforms,
    vertexShader: VOLUMETRIC_RAYMARCH_VERT,
    fragmentShader: VOLUMETRIC_CLOUD_RAYMARCH_FRAG,
    depthTest: false,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });

  const rayScene = new THREE.Scene();
  const rayQuad = new THREE.Mesh(quadGeo, rayMat);
  rayQuad.frustumCulled = false;
  rayScene.add(rayQuad);

  // 2-pass H/V separable 7-tap Gaussian blur on small FBO (0 allocations in update/useFrame)
  const blurUniforms = {
    uSourceTex: { value: cloudFbo.texture },
    uTexelSize: { value: new THREE.Vector2(1 / 320, 1 / 180) },
    uBlurDir: { value: new THREE.Vector2(1, 0) },
  };
  const blurMat = new THREE.ShaderMaterial({
    uniforms: blurUniforms,
    vertexShader: VOLUMETRIC_RAYMARCH_VERT,
    fragmentShader: VOLUMETRIC_BLUR_FRAG,
    depthTest: false,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const blurScene = new THREE.Scene();
  const blurQuad = new THREE.Mesh(quadGeo, blurMat);
  blurQuad.frustumCulled = false;
  blurScene.add(blurQuad);

  // World-space composite plane at Z = -0.95 (depthTest: true -> occluded behind opaque rocket)
  const compGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
  const compUniforms = {
    uCloudTex: { value: cloudFbo.texture },
    uTexelSize: { value: new THREE.Vector2(1 / 320, 1 / 180) },
  };
  const compMat = new THREE.ShaderMaterial({
    uniforms: compUniforms,
    vertexShader: VOLUMETRIC_COMPOSITE_VERT,
    fragmentShader: VOLUMETRIC_COMPOSITE_FRAG,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const compositeMesh = new THREE.Mesh(compGeo, compMat);
  compositeMesh.position.set(0, 42, -0.95);
  compositeMesh.renderOrder = -1;
  compositeMesh.frustumCulled = false;
  compositeMesh.visible = false;

  // Scratch matrices & color objects (0 GC allocations in update)
  const invProj = new THREE.Matrix4();
  const invView = new THREE.Matrix4();
  const prevClearColor = new THREE.Color();
  const stormShadowCol = new THREE.Color(0.012, 0.018, 0.032);
  const stormAmbientCol = new THREE.Color(0.068, 0.095, 0.138);
  const stormSunCol = new THREE.Color(1.24, 1.22, 1.18);
  const morningSunCol = new THREE.Color(0.86, 0.86, 0.85);
  const morningShadowCol = new THREE.Color();
  const morningAmbientCol = new THREE.Color();
  let lastFboW = 0;
  let lastFboH = 0;

  // DPR-independent FBO sizing (0.42x CSS resolution, capped at 680x400)
  const resize = (width, height) => {
    const cssW = Math.max(width || 1, 1);
    const cssH = Math.max(height || 1, 1);
    let rawW = Math.round(cssW * 0.42);
    let rawH = Math.round(cssH * 0.42);
    if (rawW > 680 || rawH > 400) {
      const clampScale = Math.min(680 / rawW, 400 / rawH);
      rawW = Math.round(rawW * clampScale);
      rawH = Math.round(rawH * clampScale);
    }
    const targetW = Math.max(64, rawW);
    const targetH = Math.max(64, rawH);

    if (targetW !== lastFboW || targetH !== lastFboH) {
      lastFboW = targetW;
      lastFboH = targetH;
      cloudFbo.setSize(targetW, targetH);
      fboBlur.setSize(targetW, targetH);
      const invW = 1 / targetW;
      const invH = 1 / targetH;
      blurUniforms.uTexelSize.value.set(invW, invH);
      compUniforms.uTexelSize.value.set(invW, invH);
    }
  };

  const update = (params) => {
    const { gl, camera, t, isPortrait, nozzleWorldPos, horizonColor, elapsedSec, reducedMotion } =
      params;

    if (!noise.isReady) {
      compositeMesh.visible = false;
      return;
    }

    const cloudFade = smoothstep(0.068, 0.19, t) * (1.0 - smoothstep(0.365, 0.495, t));
    let noiseFade = 1.0;
    if (!reducedMotion && noiseReadyAtMs > 0) {
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      noiseFade = 0.02 + 0.98 * smoothstep(0.0, 0.35, Math.max(0, (nowMs - noiseReadyAtMs) * 0.001));
    }
    const effectiveFade = cloudFade * noiseFade;
    const visible = effectiveFade >= 0.005;

    compositeMesh.visible = visible;
    if (!visible) return;

    // Ensure camera world matrix reflects current frame position & mouse parallax
    camera.updateMatrixWorld();
    invProj.copy(camera.projectionMatrixInverse);
    invView.copy(camera.matrixWorld);

    const copyShadow = smoothstep(0.085, 0.175, t);
    const morningMix = 1.0 - smoothstep(0.075, 0.185, t);
    const fineSteps = isLowTier || isPortrait ? 20 : 22;

    rayUniforms.uCameraPos.value.copy(camera.position);
    rayUniforms.uInvProjMatrix.value.copy(invProj);
    rayUniforms.uInvViewMatrix.value.copy(invView);
    rayUniforms.uTime.value = reducedMotion ? 0.0 : elapsedSec;
    rayUniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
    rayUniforms.uSceneFade.value = effectiveFade;
    rayUniforms.uIsPortrait.value = isPortrait ? 1.0 : 0.0;
    rayUniforms.uCopyShadow.value = copyShadow;
    rayUniforms.uNozzleWorldPos.value.copy(nozzleWorldPos);
    rayUniforms.uHorizonColor.value.copy(horizonColor);

    morningShadowCol.copy(horizonColor).multiplyScalar(0.62);
    morningAmbientCol.copy(horizonColor).multiplyScalar(0.95);
    rayUniforms.uShadowColor.value.lerpColors(stormShadowCol, morningShadowCol, morningMix);
    rayUniforms.uAmbientSkyColor.value.lerpColors(stormAmbientCol, morningAmbientCol, morningMix);
    rayUniforms.uSunColor.value.lerpColors(stormSunCol, morningSunCol, morningMix);

    rayUniforms.uSunDir.value
      .set(isPortrait ? -0.08 : -0.22, isPortrait ? 0.16 : 0.14, -0.965)
      .normalize();
    rayUniforms.uMaxFineSteps.value = fineSteps;

    // Position world-space composite plane at Z = -0.95 covering full frustum + mouse-tilt margin
    const persp = camera;
    const distToPlane = Math.max(1.0, camera.position.z - -0.95);
    const halfH = Math.tan(THREE.MathUtils.degToRad(persp.fov || 45) * 0.5) * distToPlane;
    const halfW = halfH * (persp.aspect || 16 / 9);
    compositeMesh.position.set(camera.position.x, camera.position.y, -0.95);
    compositeMesh.scale.set(halfW * 2.75, halfH * 2.75, 1.0);

    // Offscreen HalfFloat pipeline: Raymarch -> H-Blur (cloudFbo->fboBlur) -> V-Blur (fboBlur->cloudFbo)
    const invW = 1 / Math.max(cloudFbo.width, 1);
    const invH = 1 / Math.max(cloudFbo.height, 1);
    blurUniforms.uTexelSize.value.set(invW, invH);
    compUniforms.uTexelSize.value.set(invW, invH);

    const prevTarget = gl.getRenderTarget();
    const prevAutoClear = gl.autoClear;
    const prevClearAlpha = gl.getClearAlpha();
    gl.getClearColor(prevClearColor);
    gl.autoClear = true;
    gl.setClearColor(0x000000, 0);

    gl.setRenderTarget(cloudFbo);
    gl.clear();
    gl.render(rayScene, orthoCam);

    blurUniforms.uSourceTex.value = cloudFbo.texture;
    blurUniforms.uBlurDir.value.set(1.0, 0.0);
    gl.setRenderTarget(fboBlur);
    gl.clear();
    gl.render(blurScene, orthoCam);

    blurUniforms.uSourceTex.value = fboBlur.texture;
    blurUniforms.uBlurDir.value.set(0.0, 1.0);
    gl.setRenderTarget(cloudFbo);
    gl.clear();
    gl.render(blurScene, orthoCam);

    gl.setClearColor(prevClearColor, prevClearAlpha);
    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAutoClear;
  };

  const refreshShaders = () => {
    let dirty = false;
    if (
      rayMat.vertexShader !== VOLUMETRIC_RAYMARCH_VERT ||
      rayMat.fragmentShader !== VOLUMETRIC_CLOUD_RAYMARCH_FRAG
    ) {
      rayMat.vertexShader = VOLUMETRIC_RAYMARCH_VERT;
      rayMat.fragmentShader = VOLUMETRIC_CLOUD_RAYMARCH_FRAG;
      rayMat.needsUpdate = true;
      dirty = true;
    }
    if (
      blurMat.vertexShader !== VOLUMETRIC_RAYMARCH_VERT ||
      blurMat.fragmentShader !== VOLUMETRIC_BLUR_FRAG
    ) {
      blurMat.vertexShader = VOLUMETRIC_RAYMARCH_VERT;
      blurMat.fragmentShader = VOLUMETRIC_BLUR_FRAG;
      blurMat.needsUpdate = true;
      dirty = true;
    }
    if (
      compMat.vertexShader !== VOLUMETRIC_COMPOSITE_VERT ||
      compMat.fragmentShader !== VOLUMETRIC_COMPOSITE_FRAG
    ) {
      compMat.vertexShader = VOLUMETRIC_COMPOSITE_VERT;
      compMat.fragmentShader = VOLUMETRIC_COMPOSITE_FRAG;
      if (!compMat.uniforms.uTexelSize) {
        compMat.uniforms.uTexelSize = compUniforms.uTexelSize;
      }
      compMat.needsUpdate = true;
      dirty = true;
    }
    return dirty;
  };

  const dispose = () => {
    noise.dispose();
    cloudFbo.dispose();
    fboBlur.dispose();
    quadGeo.dispose();
    compGeo.dispose();
    rayMat.dispose();
    blurMat.dispose();
    compMat.dispose();
  };

  const handle = {
    compositeMesh,
    resize,
    update,
    refreshShaders,
    dispose,
  };
  if (Array.isArray(disposables)) disposables.push(handle);
  return handle;
}
