'use client';

import type * as React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdaptiveDpr, Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

import {
  BRAND_LINEAR_COLORS,
  POLARITY_DARK_THRESHOLD_T,
  STAGE_SEPARATION_T,
  WAYPOINTS,
  clamp01,
  computeRocketAttitude,
  computeVerticalCameraTarget,
  sampleOklchStops,
  sampleRailOffsets,
  sampleStarVisibility,
  scrollCurve,
  smoothstep,
  type SpatialWaypoint,
} from './scene-config';
import { createTextureBundle } from './pbr-textures';
import { buildLaunchpadBackdrop } from './launchpad-backdrop';
import { buildExhaustSmokeSystem } from './exhaust-smoke';
import {
  ATMO_HALO_FRAG,
  ATMO_HALO_VERT,
  DISTANT_STARS_FRAG,
  DISTANT_STARS_VERT,
  HORIZON_FRAG,
  HORIZON_VERT,
  SKY_DOME_FRAG,
  SKY_DOME_VERT,
  buildDistantStarField,
} from './shaders';
import { createVolumetricCloudSystem, type VolumetricCloudUpdateParams } from './volumetric-clouds';
import {
  PlumeRingParticles,
  buildArchitecturalRocket,
  buildLaunchComplex,
  buildSignalTransmitter,
} from './rocket-builder';
import type { ProceduralSpatialAudio } from './audio-engine';

export interface SpatialTelemetrySnapshot {
  readonly progress: number;
  readonly polarity: 'light' | 'dark';
  readonly activeSceneIndex: number;
  readonly altitudeText: string;
  readonly velocityText: string;
  readonly phaseText: string;
  readonly sceneAlphas: readonly [number, number, number, number, number];
  readonly scrollVelocity: number;
  readonly mouseX: number;
  readonly mouseY: number;
  readonly elapsedSec: number;
}

export type TelemetryFrameCallback = (snapshot: SpatialTelemetrySnapshot) => void;
export type InvalidateCallback = () => void;
export type WebglAvailabilityCallback = (available: boolean) => void;
export type LoadProgressCallback = (pct: number) => void;
export type StageReadyCallback = () => void;

export interface RocketAscentSceneProps {
  readonly waypoints?: readonly SpatialWaypoint[];
  readonly scrollTargetRef: React.MutableRefObject<number>;
  readonly audioEngineRef?: React.MutableRefObject<ProceduralSpatialAudio | null>;
  readonly onTelemetryFrame?: TelemetryFrameCallback;
  readonly invalidateRef?: React.MutableRefObject<InvalidateCallback | null>;
  readonly onWebglAvailabilityChange?: WebglAvailabilityCallback;
  readonly onLoadProgress?: LoadProgressCallback;
  readonly onStageReady?: StageReadyCallback;
  readonly stageReady?: boolean;
  readonly reducedMotionOverride?: boolean;
  readonly backplateUrl?: string;
  readonly earthMapUrl?: string;
  readonly altitudePrefix?: string;
  readonly velocityPrefix?: string;
  readonly canvasAriaLabel: string;
  readonly className?: string;
  readonly fallback?: React.ReactNode;
}

interface StageRigProps {
  readonly waypoints: readonly SpatialWaypoint[];
  readonly scrollTargetRef: React.MutableRefObject<number>;
  readonly audioEngineRef?: React.MutableRefObject<ProceduralSpatialAudio | null>;
  readonly onTelemetryFrame?: TelemetryFrameCallback;
  readonly invalidateRef?: React.MutableRefObject<InvalidateCallback | null>;
  readonly reportProgress: LoadProgressCallback;
  readonly fireStageReady: StageReadyCallback;
  readonly reducedMotion: boolean;
  readonly backplateUrl: string;
  readonly earthMapUrl: string;
  readonly altitudePrefix: string;
  readonly velocityPrefix: string;
  readonly edgeMistRef: React.RefObject<HTMLDivElement | null>;
}

function SpatialAscentStage({
  waypoints,
  scrollTargetRef,
  audioEngineRef,
  onTelemetryFrame,
  invalidateRef,
  reportProgress,
  fireStageReady,
  reducedMotion,
  backplateUrl,
  earthMapUrl,
  altitudePrefix,
  velocityPrefix,
  edgeMistRef,
}: StageRigProps) {
  const { camera, size, gl, scene, invalidate } = useThree();

  const stageRefs = useRef<{
    skyDome: THREE.Mesh | null;
    rocketAnchor: THREE.Group | null;
    rocketBank: THREE.Group | null;
    hemiLight: THREE.HemisphereLight | null;
    keyLight: THREE.DirectionalLight | null;
    fillLight: THREE.DirectionalLight | null;
    rimLight: THREE.DirectionalLight | null;
    scrollCurrent: number;
    prevScroll: number;
    mouseTarget: { x: number; y: number };
    mouseCurrent: { x: number; y: number };
    elapsed: number;
    isFirstCamFrame: boolean;
    lastPolarity: 'light' | 'dark';
    lastSceneIdx: number;
    lastAlt: string;
    lastVel: string;
    isPortrait: boolean;
  }>({
    skyDome: null,
    rocketAnchor: null,
    rocketBank: null,
    hemiLight: null,
    keyLight: null,
    fillLight: null,
    rimLight: null,
    scrollCurrent: clamp01(scrollTargetRef.current),
    prevScroll: clamp01(scrollTargetRef.current),
    mouseTarget: { x: 0, y: 0 },
    mouseCurrent: { x: 0, y: 0 },
    elapsed: 0,
    isFirstCamFrame: true,
    lastPolarity: 'light',
    lastSceneIdx: -1,
    lastAlt: '',
    lastVel: '',
    isPortrait: false,
  });

  // Pre-allocated math scratchpads (0 GC allocations inside useFrame)
  const scratch = useMemo(
    () => ({
      nozzleWorld: new THREE.Vector3(),
      steamOrigin: new THREE.Vector3(0, 2.08, 0),
      shadowCol: new THREE.Color(),
      midCol: new THREE.Color(),
      highCol: new THREE.Color(),
      dayRimCol: new THREE.Color(),
      spaceRimSkyCol: new THREE.Color(),
      spaceStarPlanetRim: new THREE.Color(0.24, 0.35, 0.50),
      sunKeyCol: new THREE.Color(0xfff5e6),
      spaceKeyCol: new THREE.Color(0xfff6eb),
      padFillCol: new THREE.Color(0x9bb4cc),
      spaceFillCol: new THREE.Color(0x9aa7ae),
      padRimCol: new THREE.Color(0xc8dced),
      spaceRimCol: new THREE.Color(0xfead55),
      quat: new THREE.Quaternion(),
      euler: new THREE.Euler(),
      railOffset: { x: -4.07, y: 0 },
      attitude: { liftoffBlend: 0, pitchTilt: 0, bankRad: 0, yawTurn: 0 },
      camTarget: {
        rocketPos: new THREE.Vector3(0, 2.25, 0),
        camPos: new THREE.Vector3(-4.07, 4.76, 17.8),
        shakeX: 0,
        shakeY: 0,
        s1: 1,
        s2: 0,
        s3: 0,
        s4: 0,
        s5: 0,
      },
      camLagPos: new THREE.Vector3(-4.07, 4.76, 17.8),
      cloudUpdate: {
        gl,
        camera: camera as THREE.PerspectiveCamera,
        t: 0,
        elapsedSec: 0,
        isPortrait: false,
        reducedMotion: false,
        nozzleWorldPos: new THREE.Vector3(0, 39, 0),
        horizonColor: new THREE.Color(0.044, 0.059, 0.078),
      } as { -readonly [K in keyof VolumetricCloudUpdateParams]: VolumetricCloudUpdateParams[K] },
      snapshot: {
        progress: 0,
        polarity: 'light' as 'light' | 'dark',
        activeSceneIndex: 0,
        altitudeText: waypoints[0]?.alt ?? '',
        velocityText: waypoints[0]?.vel ?? '',
        phaseText: waypoints[0]?.phase ?? '',
        sceneAlphas: [1, 0, 0, 0, 0] as [number, number, number, number, number],
        scrollVelocity: 0,
        mouseX: 0,
        mouseY: 0,
        elapsedSec: 0,
      },
    }),
    [waypoints, gl, camera],
  );

  // Pre-allocated shared uniforms (useMemo with empty deps [] to prevent frozen shader bug)
  const sharedUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uThrust: { value: 1.0 },
      uBoosterThrust: { value: 1.0 },
      uBoosterVacuumSpread: { value: 0.0 },
      uUpperThrust: { value: 0.0 },
      uRimColor: { value: new THREE.Color(...BRAND_LINEAR_COLORS.orangeHot) },
      uRimSkyColor: { value: new THREE.Color(0.87, 0.88, 0.89) },
      uThrustColor: { value: new THREE.Color(...BRAND_LINEAR_COLORS.signalOrange) },
    }),
    [],
  );

  const skyUniforms = useMemo(
    () => ({
      uTime: sharedUniforms.uTime,
      uAmberGlow: { value: 0 },
      uStarVis: { value: 0 },
      uColorShadow: { value: new THREE.Color(0.6238, 0.6655, 0.7044) },
      uColorMid: { value: new THREE.Color(0.7575, 0.799, 0.8311) },
      uColorHigh: { value: new THREE.Color(0.9669, 0.9549, 0.9307) },
      uAmberMid: { value: new THREE.Color(...BRAND_LINEAR_COLORS.amberMid) },
      uAmberPeak: { value: new THREE.Color(...BRAND_LINEAR_COLORS.amberPeak) },
    }),
    [sharedUniforms],
  );

  const distantStarsUniforms = useMemo(
    () => ({
      uTime: sharedUniforms.uTime,
      uStarVis: { value: 0 },
      uPixelRatio: { value: 1 },
    }),
    [sharedUniforms],
  );

  const horizonUniforms = useMemo(
    () => ({
      uTime: sharedUniforms.uTime,
      uOpacity: { value: 0 },
      uOrbitMode: { value: 0 },
      uScene03Mix: { value: 0 },
      uScene04Mix: { value: 0 },
      uIsPortrait: { value: 0 },
      uEarthMap: { value: null as THREE.Texture | null },
      uEarthReady: { value: 0 },
      uTexOffset: { value: new THREE.Vector2(-0.015, -0.04) },
      uSunDir: { value: new THREE.Vector3(-0.62, 0.56, 0.55).normalize() },
      uSurfaceDark: { value: new THREE.Color(...BRAND_LINEAR_COLORS.horizonSurfaceDark) },
      uAtmosMid: { value: new THREE.Color(...BRAND_LINEAR_COLORS.horizonAtmosMid) },
      uAtmosLimb: { value: new THREE.Color(...BRAND_LINEAR_COLORS.horizonAtmosLimb) },
    }),
    [sharedUniforms],
  );

  // Build world-space assemblies, PBR textures (off-thread Worker), 3D backplate, volumetric FBM smoke & 3D raymarched clouds once
  const world = useMemo(() => {
    const disposables: Array<{ dispose?: () => void }> = [];
    const maxAniso = gl.capabilities.getMaxAnisotropy();

    let stageDisposed = false;
    let raf1Id: number | null = null;
    let raf2Id: number | null = null;
    let backplateSettled = false;
    let pbrSettled = false;
    let rocket: ReturnType<typeof buildArchitecturalRocket> | null = null;
    let signalBeacon: ReturnType<typeof buildSignalTransmitter> | null = null;
    let isEarthDisposed = false;
    let earthLoadStarted = false;
    let earthDelayTimer: ReturnType<typeof setTimeout> | null = null;
    let earthFallbackTimer: ReturnType<typeof setTimeout> | null = null;
    let loadedEarthTex: THREE.Texture | null = null;

    const finishBackplateFrames = () => {
      if (stageDisposed || !backplateSettled || !pbrSettled) return;
      invalidate();
      if (typeof window === 'undefined') {
        reportProgress(100);
        fireStageReady();
        return;
      }
      raf1Id = window.requestAnimationFrame(() => {
        if (stageDisposed) return;
        invalidate();
        raf2Id = window.requestAnimationFrame(() => {
          if (stageDisposed) return;
          reportProgress(100);
          fireStageReady();
        });
      });
    };

    const handlePbrReady = (readyBundle: ReturnType<typeof createTextureBundle>) => {
      if (stageDisposed) return;
      if (rocket) {
        readyBundle.applyToObject(rocket.root);
        rocket.root.visible = true;
      }
      if (signalBeacon) {
        readyBundle.applyToObject(signalBeacon.group);
      }
      pbrSettled = true;
      reportProgress(backplateSettled ? 92 : 65);
      invalidate();
      finishBackplateFrames();
    };

    const pbr = createTextureBundle(THREE, {
      async: true,
      maxAnisotropy: maxAniso,
      onReady: handlePbrReady,
    });
    disposables.push(pbr);
    if (pbr.isReady) {
      pbrSettled = true;
    }

    const startEarthLoad = () => {
      if (isEarthDisposed || earthLoadStarted) return;
      earthLoadStarted = true;
      if (earthDelayTimer !== null) {
        clearTimeout(earthDelayTimer);
        earthDelayTimer = null;
      }
      if (earthFallbackTimer !== null) {
        clearTimeout(earthFallbackTimer);
        earthFallbackTimer = null;
      }
      new THREE.TextureLoader().load(
        earthMapUrl,
        (tex) => {
          if (isEarthDisposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = true;
          tex.anisotropy = maxAniso;
          tex.needsUpdate = true;
          loadedEarthTex = tex;
          horizonUniforms.uEarthMap.value = tex;
          horizonUniforms.uEarthReady.value = 1.0;
          invalidate();
        },
        undefined,
        () => {},
      );
    };

    const scheduleEarthLoadAfterBackplate = () => {
      if (isEarthDisposed || earthLoadStarted || earthDelayTimer !== null) return;
      earthDelayTimer = setTimeout(startEarthLoad, 250);
    };

    // Safety fallback so Earth still loads for SCENE-03 if backplate is delayed
    earthFallbackTimer = setTimeout(startEarthLoad, 2500);

    const handleBackplateSettled = () => {
      if (stageDisposed) return;
      backplateSettled = true;
      reportProgress(pbrSettled ? 92 : 55);
      scheduleEarthLoadAfterBackplate();
      finishBackplateFrames();
    };

    const launchpadBackdrop = buildLaunchpadBackdrop(
      THREE,
      {
        textureUrl: backplateUrl,
        maxAnisotropy: maxAniso,
        onReady: handleBackplateSettled,
        onError: handleBackplateSettled,
      },
      disposables,
    );
    rocket = buildArchitecturalRocket(THREE, sharedUniforms, pbr, disposables);
    rocket.root.position.y = -4.2;
    rocket.root.visible = pbr.isReady;

    const launchComplex = buildLaunchComplex(THREE, pbr, disposables);
    launchComplex.group.position.set(0, 0, 0);

    const exhaustSmoke = buildExhaustSmokeSystem(THREE, disposables);

    const distantStars = buildDistantStarField(THREE, distantStarsUniforms, disposables);

    signalBeacon = buildSignalTransmitter(THREE, sharedUniforms, pbr, disposables);
    signalBeacon.group.position.set(0.0, 171.4, -8.5);
    signalBeacon.group.visible = false;

    // 3D Volumetric Raymarched Troposphere Cloud System (SCENE-02 // Y = 17..68, async Web Worker noise)
    const volumetricClouds = createVolumetricCloudSystem(THREE, disposables, invalidate);

    // High-Resolution Orbital Earth Globe (96x64) + Rayleigh Halo Shell (SCENE-03..05)
    const earthFallbackTex = new THREE.DataTexture(new Uint8Array([10, 26, 62, 255]), 1, 1);
    earthFallbackTex.colorSpace = THREE.SRGBColorSpace;
    earthFallbackTex.needsUpdate = true;
    disposables.push(earthFallbackTex);

    horizonUniforms.uEarthMap.value = earthFallbackTex;
    horizonUniforms.uEarthReady.value = 0;

    const earthRadius = 188.0;
    const atmoHaloRatio = 1.052;

    const horizonGeo = new THREE.SphereGeometry(earthRadius, 96, 64);
    const horizonMat = new THREE.ShaderMaterial({
      uniforms: horizonUniforms,
      vertexShader: HORIZON_VERT,
      fragmentShader: HORIZON_FRAG,
      transparent: true,
      depthWrite: false,
    });
    const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
    horizonMesh.rotation.order = 'ZXY';
    horizonMesh.rotation.set(-0.40, -Math.PI * 0.5, -0.10);
    horizonMesh.position.set(0.0, -110.0, -184.0);
    horizonMesh.renderOrder = -3;
    horizonMesh.visible = false;

    const atmoHaloGeo = new THREE.SphereGeometry(earthRadius * atmoHaloRatio, 96, 64);
    const atmoHaloUniforms = {
      uOpacity: horizonUniforms.uOpacity,
      uOrbitMode: horizonUniforms.uOrbitMode,
      uScene03Mix: horizonUniforms.uScene03Mix,
      uScene04Mix: horizonUniforms.uScene04Mix,
      uIsPortrait: horizonUniforms.uIsPortrait,
      uScaleRatio: { value: atmoHaloRatio },
      uSunDir: horizonUniforms.uSunDir,
    };
    const atmoHaloMat = new THREE.ShaderMaterial({
      uniforms: atmoHaloUniforms,
      vertexShader: ATMO_HALO_VERT,
      fragmentShader: ATMO_HALO_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const atmoHaloMesh = new THREE.Mesh(atmoHaloGeo, atmoHaloMat);
    atmoHaloMesh.position.copy(horizonMesh.position);
    atmoHaloMesh.renderOrder = -2;
    atmoHaloMesh.visible = false;

    disposables.push(horizonGeo, horizonMat, atmoHaloGeo, atmoHaloMat, {
      dispose: () => {
        stageDisposed = true;
        if (raf1Id !== null && typeof window !== 'undefined') {
          window.cancelAnimationFrame(raf1Id);
          raf1Id = null;
        }
        if (raf2Id !== null && typeof window !== 'undefined') {
          window.cancelAnimationFrame(raf2Id);
          raf2Id = null;
        }
        isEarthDisposed = true;
        if (earthDelayTimer !== null) {
          clearTimeout(earthDelayTimer);
          earthDelayTimer = null;
        }
        if (earthFallbackTimer !== null) {
          clearTimeout(earthFallbackTimer);
          earthFallbackTimer = null;
        }
        loadedEarthTex?.dispose();
      },
    });

    // Exhaust Embers + Launchpad Trench Cryo Steam (Prewarmed for reduced-motion)
    const plumeParticles = new PlumeRingParticles(THREE, 460, 'additive');
    const steamParticles = new PlumeRingParticles(THREE, 260, 'premultiplied');
    disposables.push(plumeParticles, steamParticles);

    for (let k = 0; k < 45; k++) {
      steamParticles.step(1 / 30, scratch.steamOrigin, 0.10, 0.9, 0.24);
    }

    return {
      pbr,
      launchpadBackdrop,
      rocket,
      launchComplex,
      exhaustSmoke,
      distantStars,
      signalBeacon,
      volumetricClouds,
      horizonMesh,
      atmoHaloMesh,
      plumeParticles,
      steamParticles,
      disposables,
    };
  }, [
    backplateUrl,
    distantStarsUniforms,
    earthMapUrl,
    fireStageReady,
    gl,
    horizonUniforms,
    invalidate,
    reportProgress,
    scratch,
    sharedUniforms,
  ]);

  // Fog setup, 35% geometry readiness milestone & full GPU resource disposal on unmount
  useEffect(() => {
    scene.fog = new THREE.FogExp2(0xe2e7eb, 0.0045);
    if (invalidateRef) {
      invalidateRef.current = invalidate;
    }
    reportProgress(35);
    return () => {
      if (invalidateRef) {
        invalidateRef.current = null;
      }
      for (let i = 0; i < world.disposables.length; i++) {
        world.disposables[i]?.dispose?.();
      }
    };
  }, [invalidate, invalidateRef, reportProgress, scene, world]);

  // Responsive Portrait/Landscape FOV & PointMultiplier refresh on resize only (never inside useFrame)
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const isPort = size.width <= size.height || size.width < 820;
    stageRefs.current.isPortrait = isPort;
    persp.fov = isPort ? 58 : 42;
    persp.far = 900;
    persp.aspect = Math.max(size.width, 1) / Math.max(size.height, 1);
    persp.updateProjectionMatrix();

    const dpr = Math.min(gl.getPixelRatio(), 1.5);
    const pm = (size.height * dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(persp.fov) * 0.5));
    const plumeMul = world.plumeParticles.mat.uniforms.uPointMultiplier;
    if (plumeMul) plumeMul.value = pm;
    const steamMul = world.steamParticles.mat.uniforms.uPointMultiplier;
    if (steamMul) steamMul.value = pm;
    distantStarsUniforms.uPixelRatio.value = dpr;
    world.volumetricClouds.resize(size.width, size.height, dpr);
    invalidate();
  }, [camera, distantStarsUniforms, gl, invalidate, size.height, size.width, world]);

  // Recompile distantStars & volumetric cloud GLSL immediately on Next.js Fast Refresh (HMR) shader edits
  useEffect(() => {
    let dirty = false;
    const mat = world.distantStars.material as THREE.ShaderMaterial;
    if (mat.vertexShader !== DISTANT_STARS_VERT || mat.fragmentShader !== DISTANT_STARS_FRAG) {
      mat.vertexShader = DISTANT_STARS_VERT;
      mat.fragmentShader = DISTANT_STARS_FRAG;
      mat.needsUpdate = true;
      dirty = true;
    }
    if (world.volumetricClouds.refreshShaders()) {
      dirty = true;
    }
    if (dirty) invalidate();
  }, [invalidate, world]);

  // Pointer parallax listener (passive, skipped when reducedMotion is active)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      stageRefs.current.mouseTarget.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      stageRefs.current.mouseTarget.y = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  useFrame((_state, delta) => {
    const sr = stageRefs.current;
    const rawDelta = Math.max(0.0, delta || 0.016);
    const dt = Math.min(rawDelta, 0.05);
    const scrollDt = Math.min(rawDelta, 0.22);
    if (!reducedMotion) {
      sr.elapsed += dt;
    }
    const elapsedSec = reducedMotion ? 0 : sr.elapsed;

    const targetT = clamp01(scrollTargetRef.current);
    if (!reducedMotion) {
      let friction = 1.0;
      for (let i = 0; i < waypoints.length; i++) {
        const wp = waypoints[i];
        if (!wp) continue;
        const d = Math.abs(sr.scrollCurrent - wp.t);
        if (d < 0.065) {
          friction = Math.min(friction, Math.max(0.55, d / 0.065));
        }
      }
      const lerpAlpha = Math.min(1.0, (1.0 - Math.exp(-4.8 * scrollDt)) * (0.62 + 0.38 * friction));
      sr.scrollCurrent += (targetT - sr.scrollCurrent) * lerpAlpha;
      if (Math.abs(targetT - sr.scrollCurrent) < 0.0006) {
        sr.scrollCurrent = targetT;
      }

      const mouseAlpha = 1.0 - Math.exp(-4.0 * dt);
      sr.mouseCurrent.x += (sr.mouseTarget.x - sr.mouseCurrent.x) * mouseAlpha;
      sr.mouseCurrent.y += (sr.mouseTarget.y - sr.mouseCurrent.y) * mouseAlpha;
    } else {
      sr.scrollCurrent = targetT;
      sr.mouseCurrent.x = 0;
      sr.mouseCurrent.y = 0;
    }

    const t = clamp01(sr.scrollCurrent);
    const scrollVel = Math.abs(t - sr.prevScroll) / Math.max(dt, 0.008);
    sr.prevScroll = t;
    sharedUniforms.uTime.value = elapsedSec;

    // 1. Strictly Vertical +Y Rocket Ascent & Camera Tracking with Soft Lerp Lag + Ignition Micro-Shake
    const isPort = sr.isPortrait;
    sampleRailOffsets(t, scratch.railOffset);
    computeVerticalCameraTarget(t, isPort, elapsedSec, reducedMotion, scratch.railOffset, scratch.camTarget);
    const { s1, s2, s3, s5 } = scratch.camTarget;
    const edgeMistEl = edgeMistRef.current;
    if (edgeMistEl) {
      edgeMistEl.style.opacity = String(s1);
      edgeMistEl.style.display = s1 > 0.005 ? 'block' : 'none';
    }

    if (sr.isFirstCamFrame || reducedMotion) {
      scratch.camLagPos.copy(scratch.camTarget.camPos);
      sr.isFirstCamFrame = false;
    } else {
      const camFollowAlpha = 1.0 - Math.exp(-10.0 * scrollDt);
      scratch.camLagPos.lerp(scratch.camTarget.camPos, camFollowAlpha);
      scratch.camLagPos.y = THREE.MathUtils.clamp(
        scratch.camLagPos.y,
        scratch.camTarget.camPos.y - 0.32,
        scratch.camTarget.camPos.y + 0.32,
      );
    }

    const mouseGate = smoothstep(0.035, 0.14, t);
    const yParallaxDamp = isPort ? 0.18 : Math.max(0.28, 1.0 - 0.4 * s2 - 0.55 * s3);
    camera.position.set(
      scratch.camLagPos.x + sr.mouseCurrent.x * 0.36 * mouseGate + scratch.camTarget.shakeX,
      scratch.camLagPos.y + sr.mouseCurrent.y * 0.2 * mouseGate * yParallaxDamp + scratch.camTarget.shakeY,
      scratch.camLagPos.z,
    );
    camera.rotation.set(
      sr.mouseCurrent.y * 0.022 * mouseGate * yParallaxDamp,
      -sr.mouseCurrent.x * 0.028 * mouseGate,
      0,
    );
    if (sr.skyDome) {
      sr.skyDome.position.copy(camera.position);
    }
    world.distantStars.position.copy(camera.position);
    world.distantStars.rotation.y = elapsedSec * 0.01;
    world.distantStars.rotation.z = elapsedSec * 0.003;

    // 2. Plumb 0.00 deg Rocket on Launchpad -> Vertical +Y Climb
    if (sr.rocketAnchor) {
      sr.rocketAnchor.position.copy(scratch.camTarget.rocketPos);
    }
    computeRocketAttitude(t, 0.0, sr.mouseCurrent.x, s5, scratch.attitude);
    const idleFloatY = reducedMotion ? 0 : scratch.attitude.liftoffBlend * Math.sin(elapsedSec * 1.35) * 0.04;
    if (sr.rocketBank) {
      scratch.euler.set(scratch.attitude.pitchTilt, scratch.attitude.yawTurn, scratch.attitude.bankRad);
      scratch.quat.setFromEuler(scratch.euler);
      sr.rocketBank.quaternion.slerp(
        scratch.quat,
        reducedMotion || scratch.attitude.liftoffBlend === 0 ? 1.0 : 0.08,
      );
    }
    world.rocket.root.position.y = -4.2 + idleFloatY;

    // 3. Y = 0 Launch Complex Retraction (remains anchored at Y = 0, naturally drops below viewport)
    const armOpen = smoothstep(0.01, 0.052, t);
    world.launchComplex.group.visible = t < 0.19;
    for (let i = 0; i < world.launchComplex.clampPivots.length; i++) {
      const pivot = world.launchComplex.clampPivots[i];
      if (pivot) {
        pivot.rotation.z = (i < 2 ? 1 : -1) * armOpen * 0.92;
      }
    }
    for (let i = 0; i < world.launchComplex.umbilicalArms.length; i++) {
      const entry = world.launchComplex.umbilicalArms[i];
      if (entry) {
        entry.arm.rotation.y = -armOpen * 1.18;
      }
    }

    // 4. Dual Side Strap-On Booster Separation in SCENE-03 (50 KM, t >= 0.42)
    const sep = smoothstep(STAGE_SEPARATION_T, 0.62, t);
    world.rocket.leftBooster.position.set(-0.6 - sep * 1.35, -sep * 6.05, -sep * 2.45);
    world.rocket.leftBooster.rotation.set(sep * 0.24, sep * 0.14, sep * 0.22);
    world.rocket.rightBooster.position.set(0.6 + sep * 0.55, -sep * 6.45, -sep * 2.95);
    world.rocket.rightBooster.rotation.set(sep * 0.28, -sep * 0.12, -sep * 0.11);
    const showSideBoosters = t < 0.72;
    world.rocket.leftBooster.visible = showSideBoosters;
    world.rocket.rightBooster.visible = showSideBoosters;
    world.rocket.rcsUniforms.uThrust.value = scrollCurve(t, 0.425, 0.14) * 0.9;

    // 5. 3-Core High-Temp Thruster Plumes (subtle pre-ignition at 0%, full blast on scroll, core continues in space)
    const ignitionSurge = smoothstep(0.006, 0.042, t);
    const padPlumeLen = 0.22 + 0.78 * ignitionSurge;
    const plumeLenY = (isPort ? 0.72 : 1.0) * padPlumeLen * (1.0 - 0.14 * s2 - 0.44 * s5);
    world.rocket.corePlume.scale.set(isPort ? 0.88 : 1.0, plumeLenY, isPort ? 0.88 : 1.0);
    world.rocket.leftBoosterPlume.scale.set(0.66, plumeLenY * 0.86, 0.66);
    world.rocket.rightBoosterPlume.scale.set(0.66, plumeLenY * 0.86, 0.66);

    const basePower = 0.16 + 0.84 * ignitionSurge;
    const coreThrust =
      basePower *
      (1.0 - smoothstep(0.64, 0.78, t) * 0.7) *
      (1.0 - smoothstep(0.84, 0.96, t) * 0.76);
    const sideThrust = basePower * (1.0 - smoothstep(0.41, 0.48, t));
    sharedUniforms.uUpperThrust.value = coreThrust;
    sharedUniforms.uBoosterThrust.value = sideThrust;
    sharedUniforms.uBoosterVacuumSpread.value = smoothstep(0.22, 0.54, t);
    sharedUniforms.uThrust.value = Math.max(coreThrust, sideThrust);

    // 6. OKLCH Atmospheric Curves, Fog Sync, 3D Backplate & Volumetric Launchpad Smoke
    const amberMix = sampleOklchStops(t, 'sh', scratch.shadowCol);
    sampleOklchStops(t, 'md', scratch.midCol);
    sampleOklchStops(t, 'hi', scratch.highCol);

    skyUniforms.uColorShadow.value.copy(scratch.shadowCol);
    skyUniforms.uColorMid.value.copy(scratch.midCol);
    skyUniforms.uColorHigh.value.copy(scratch.highCol);
    skyUniforms.uAmberGlow.value = amberMix;
    const starVis = sampleStarVisibility(t);
    skyUniforms.uStarVis.value = starVis;
    distantStarsUniforms.uStarVis.value = starVis;
    distantStarsUniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 1.5);
    world.distantStars.visible = starVis > 0.002;
    scratch.dayRimCol.lerpColors(scratch.midCol, scratch.highCol, 0.55);
    scratch.spaceRimSkyCol.lerpColors(scratch.spaceStarPlanetRim, scratch.highCol, 0.22);
    sharedUniforms.uRimSkyColor.value.lerpColors(
      scratch.dayRimCol,
      scratch.spaceRimSkyCol,
      smoothstep(0.12, 0.36, t),
    );

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(scratch.midCol);
      scene.fog.density = 0.0045 * (1.0 - smoothstep(0.28, 0.52, t));
    }
    const climbLightBlend = smoothstep(0.08, 0.24, t);
    if (sr.hemiLight) {
      sr.hemiLight.color.copy(scratch.highCol);
      sr.hemiLight.groundColor.copy(scratch.shadowCol);
      sr.hemiLight.intensity = THREE.MathUtils.lerp(0.62, 0.88, climbLightBlend);
    }
    if (sr.keyLight) {
      sr.keyLight.position.set(
        THREE.MathUtils.lerp(-12, 5, climbLightBlend),
        THREE.MathUtils.lerp(14, 7, climbLightBlend),
        THREE.MathUtils.lerp(10, 5, climbLightBlend),
      );
      sr.keyLight.color.lerpColors(scratch.sunKeyCol, scratch.spaceKeyCol, climbLightBlend);
      sr.keyLight.intensity = THREE.MathUtils.lerp(2.65, 1.68, climbLightBlend);
    }
    if (sr.fillLight) {
      sr.fillLight.position.set(
        THREE.MathUtils.lerp(10, -6, climbLightBlend),
        THREE.MathUtils.lerp(2, 1, climbLightBlend),
        THREE.MathUtils.lerp(4, 3, climbLightBlend),
      );
      sr.fillLight.color.lerpColors(scratch.padFillCol, scratch.spaceFillCol, climbLightBlend);
      sr.fillLight.intensity = THREE.MathUtils.lerp(0.46, 0.68, climbLightBlend);
    }
    if (sr.rimLight) {
      sr.rimLight.position.set(
        THREE.MathUtils.lerp(4, 2, climbLightBlend),
        THREE.MathUtils.lerp(5, 4, climbLightBlend),
        THREE.MathUtils.lerp(-8, -6, climbLightBlend),
      );
      sr.rimLight.color.lerpColors(scratch.padRimCol, scratch.spaceRimCol, climbLightBlend);
      sr.rimLight.intensity = THREE.MathUtils.lerp(0.55, 2.45, climbLightBlend);
    }

    world.launchpadBackdrop.update(t, isPort, scratch.shadowCol, scratch.midCol, scratch.highCol);
    if (world.launchComplex.contactUniforms) {
      world.launchComplex.contactUniforms.uTime.value = reducedMotion ? 0 : elapsedSec;
      world.launchComplex.contactUniforms.uIgnition.value = ignitionSurge * (1.0 - smoothstep(0.07, 0.15, t));
      world.launchComplex.contactUniforms.uFade.value = 1.0 - smoothstep(0.09, 0.19, t);
    }
    if (world.launchComplex.moundUniforms) {
      world.launchComplex.moundUniforms.uIsPortrait.value = isPort ? 1.0 : 0.0;
      world.launchComplex.moundUniforms.uSkyHigh.value.copy(scratch.highCol);
    }
    world.exhaustSmoke.update(t, elapsedSec, camera.position, isPort, reducedMotion);

    // 7. Single-Pass 3D Raymarched Volumetric Troposphere Clouds (SCENE-02)
    sr.rocketAnchor?.updateMatrixWorld(true);
    world.rocket.nozzleMarker.getWorldPosition(scratch.nozzleWorld);
    const cu = scratch.cloudUpdate;
    cu.gl = gl;
    cu.camera = camera as THREE.PerspectiveCamera;
    cu.t = t;
    cu.elapsedSec = elapsedSec;
    cu.isPortrait = isPort;
    cu.reducedMotion = reducedMotion;
    cu.nozzleWorldPos = scratch.nozzleWorld;
    cu.horizonColor = scratch.midCol;
    world.volumetricClouds.update(cu);

    // 8. Orbital Earth Globe & Rayleigh Halo (SCENE-03 55%, SCENE-04 75%, SCENE-05 100%)
    const planetEmerge = smoothstep(0.30, 0.52, t);
    const s4Swell = Math.sin(clamp01((t - 0.52) / 0.46) * Math.PI);
    const s5Settle = smoothstep(0.76, 0.98, t);
    const planetDy = isPort
      ? THREE.MathUtils.lerp(218.0, 178.0, planetEmerge) - 10.0 * s4Swell + 14.0 * s5Settle
      : THREE.MathUtils.lerp(214.0, 168.0, planetEmerge) - 14.0 * s4Swell + 8.0 * s5Settle;
    const planetDz = isPort
      ? THREE.MathUtils.lerp(196.0, 186.0, planetEmerge) - 6.0 * s4Swell + 8.0 * s5Settle
      : THREE.MathUtils.lerp(192.0, 178.0, planetEmerge) - 4.0 * s4Swell + 8.0 * s5Settle;
    const planetY = scratch.camLagPos.y - planetDy;
    const planetZ = scratch.camLagPos.z - planetDz;
    world.horizonMesh.position.set(0.0, planetY, planetZ);
    world.atmoHaloMesh.position.set(0.0, planetY, planetZ);

    const horizonOp = smoothstep(0.30, 0.44, t);
    world.horizonMesh.visible = horizonOp > 0.005;
    world.atmoHaloMesh.visible = horizonOp > 0.005;
    horizonUniforms.uOpacity.value = horizonOp;
    horizonUniforms.uOrbitMode.value = smoothstep(0.76, 0.92, t);
    horizonUniforms.uScene03Mix.value = smoothstep(0.32, 0.44, t) * (1.0 - smoothstep(0.58, 0.68, t));
    horizonUniforms.uScene04Mix.value = smoothstep(0.60, 0.70, t) * (1.0 - smoothstep(0.84, 0.92, t));
    horizonUniforms.uIsPortrait.value = isPort ? 1.0 : 0.0;
    const sigVis = smoothstep(0.78, 0.95, t);
    if (sigVis > 0.01 && world.pbr.isReady) {
      world.signalBeacon.group.visible = true;
    } else {
      world.signalBeacon.group.visible = false;
    }
    world.signalBeacon.waveUniforms.uOpacity.value = sigVis;
    for (let r = 0; r < world.signalBeacon.rings.length; r++) {
      const ring = world.signalBeacon.rings[r];
      if (!ring) continue;
      const phase = reducedMotion ? r * 0.33 : (elapsedSec * 0.42 + r * 0.33) % 1.0;
      ring.scale.setScalar(0.62 + phase * 0.92);
      (ring.material as THREE.MeshBasicMaterial).opacity = sigVis * (1.0 - phase) * 0.36;
    }

    // 9. Exhaust Plume Embers & Launchpad Trench Steam
    const showPlume = t >= 0.012 && t < 0.72;
    const showSteam = t < 0.18;
    world.plumeParticles.points.visible = showPlume;
    world.steamParticles.points.visible = showSteam;
    if (!reducedMotion) {
      if (showPlume) {
        const emitThrust = t >= 0.016 && t < 0.68 ? (isPort ? coreThrust * 0.52 : coreThrust) : 0.0;
        const plumeReach = isPort ? 0.72 - 0.22 * s2 : 1.0 - 0.2 * s2;
        world.plumeParticles.step(dt, scratch.nozzleWorld, emitThrust, plumeReach);
      }

      if (t < 0.16) {
        const steamLevel = (1.0 - smoothstep(0.05, 0.16, t)) * (0.10 + 1.10 * ignitionSurge);
        world.steamParticles.step(dt, scratch.steamOrigin, steamLevel, isPort ? 0.72 : 1.0, 0.24 + ignitionSurge * 0.66);
      }
    }

    // 9. Update Procedural Audio Engine & Telemetry Snapshot (0 React setState)
    let nearestIdx = 0;
    let minDist = 9;
    for (let i = 0; i < waypoints.length; i++) {
      const wp = waypoints[i];
      if (!wp) continue;
      const d = Math.abs(t - wp.t);
      if (d < minDist) {
        minDist = d;
        nearestIdx = i;
      }
    }

    audioEngineRef?.current?.updateFlightState(t, clamp01(scrollVel * 3.5), nearestIdx);

    const a1 = 1.0 - smoothstep(0.06, 0.16, t);
    const a2 = scrollCurve(t, 0.14, 0.22);
    const a3 = scrollCurve(t, 0.39, 0.22);
    const a4 = scrollCurve(t, 0.64, 0.22);
    const a5 = smoothstep(0.86, 0.96, t);

    const nearestWp = waypoints[nearestIdx];
    const polarity: 'light' | 'dark' = t >= POLARITY_DARK_THRESHOLD_T ? 'dark' : 'light';
    if (polarity !== sr.lastPolarity) {
      sr.lastPolarity = polarity;
    }
    if (nearestIdx !== sr.lastSceneIdx) {
      sr.lastSceneIdx = nearestIdx;
      if (nearestWp) {
        audioEngineRef?.current?.playWaypointHarmonic(nearestWp.freq);
      }
    }

    let altStr = nearestWp?.alt ?? '';
    let velStr = nearestWp?.vel ?? '';
    if (minDist > 0.025 && t < 0.88) {
      let km = 0;
      if (t < 0.25) km = (t / 0.25) * 12.0;
      else if (t < 0.5) km = 12.0 + ((t - 0.25) / 0.25) * 38.0;
      else if (t < 0.75) km = 50.0 + ((t - 0.5) / 0.25) * 350.0;
      else km = 400.0;
      altStr = `${altitudePrefix} ${km.toFixed(1).padStart(5, '0')} KM`;
      const mach = t < 0.58 ? (t / 0.5) * 11.2 : 11.2;
      velStr =
        t < 0.62
          ? `${velocityPrefix} MACH ${mach.toFixed(1)}`
          : waypoints[3]?.vel ?? velStr;
    }
    sr.lastAlt = altStr;
    sr.lastVel = velStr;

    if (onTelemetryFrame) {
      const snap = scratch.snapshot;
      snap.progress = t;
      snap.polarity = polarity;
      snap.activeSceneIndex = nearestIdx;
      snap.altitudeText = altStr;
      snap.velocityText = velStr;
      snap.phaseText = nearestWp?.phase ?? '';
      snap.sceneAlphas[0] = a1;
      snap.sceneAlphas[1] = a2;
      snap.sceneAlphas[2] = a3;
      snap.sceneAlphas[3] = a4;
      snap.sceneAlphas[4] = a5;
      snap.scrollVelocity = scrollVel;
      snap.mouseX = sr.mouseCurrent.x;
      snap.mouseY = sr.mouseCurrent.y;
      snap.elapsedSec = elapsedSec;
      onTelemetryFrame(snap);
    }
  });

  return (
    <>
      <Environment frames={1} resolution={256}>
        <Lightformer form="rect" intensity={2.2} color={0xfff5e6} position={[-8, 9, 7]} scale={[10, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.75} color={0x8fa8c2} position={[8, -1, 4]} scale={[8, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.35} color={0xfead55} position={[2, 4, -7]} scale={6} target={[0, 0, 0]} />
      </Environment>
      <hemisphereLight
        ref={(el) => {
          stageRefs.current.hemiLight = el;
        }}
        args={[0xfbfaf7, 0x363e46, 0.62]}
      />
      <directionalLight
        ref={(el) => {
          stageRefs.current.keyLight = el;
        }}
        position={[-12, 14, 10]}
        intensity={2.65}
        color={0xfff5e6}
      />
      <directionalLight
        ref={(el) => {
          stageRefs.current.fillLight = el;
        }}
        position={[10, 2, 4]}
        intensity={0.46}
        color={0x9bb4cc}
      />
      <directionalLight
        ref={(el) => {
          stageRefs.current.rimLight = el;
        }}
        position={[4, 5, -8]}
        intensity={0.55}
        color={0xc8dced}
      />

      <mesh
        ref={(el) => {
          stageRefs.current.skyDome = el;
        }}
        scale={420}
      >
        <icosahedronGeometry args={[1, 4]} />
        <shaderMaterial
          key={SKY_DOME_FRAG.length}
          uniforms={skyUniforms}
          vertexShader={SKY_DOME_VERT}
          fragmentShader={SKY_DOME_FRAG}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <primitive object={world.distantStars} />

      <primitive object={world.launchpadBackdrop.mesh} />
      <primitive object={world.launchComplex.group} />
      <primitive object={world.exhaustSmoke.group} />

      <group
        ref={(el) => {
          stageRefs.current.rocketAnchor = el;
        }}
        position={[0, 2.25, 0]}
      >
        <group
          ref={(el) => {
            stageRefs.current.rocketBank = el;
          }}
          position={[0, 4.2, 0]}
        >
          <primitive object={world.rocket.root} />
        </group>
      </group>

      <primitive object={world.horizonMesh} />
      <primitive object={world.atmoHaloMesh} />
      <primitive object={world.signalBeacon.group} />
      <primitive object={world.volumetricClouds.compositeMesh} />
      <primitive object={world.plumeParticles.points} />
      <primitive object={world.steamParticles.points} />

      <EffectComposer multisampling={4} enableNormalPass={false}>
        <Bloom mipmapBlur luminanceThreshold={1.02} intensity={0.34} radius={0.44} />
        <Vignette eskil={false} offset={0.22} darkness={0.32} blendFunction={BlendFunction.NORMAL} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={reducedMotion ? 0 : 0.038} />
      </EffectComposer>
    </>
  );
}

export function RocketAscentScene({
  waypoints = WAYPOINTS,
  scrollTargetRef,
  audioEngineRef,
  onTelemetryFrame,
  invalidateRef,
  onWebglAvailabilityChange,
  onLoadProgress,
  onStageReady,
  stageReady = false,
  reducedMotionOverride,
  backplateUrl = '/media/launchpad-backplate.webp',
  earthMapUrl = '/media/earth-orbit-surface.webp',
  altitudePrefix = 'ALT:',
  velocityPrefix = 'VEL:',
  canvasAriaLabel,
  className = '',
  fallback = null,
}: RocketAscentSceneProps) {
  const domRefs = useRef<{
    container: HTMLDivElement | null;
    edgeMist: HTMLDivElement | null;
  }>({
    container: null,
    edgeMist: null,
  });
  const callbacksRef = useRef({
    onLoadProgress,
    onStageReady,
    onWebglAvailabilityChange,
  });
  callbacksRef.current.onLoadProgress = onLoadProgress;
  callbacksRef.current.onStageReady = onStageReady;
  callbacksRef.current.onWebglAvailabilityChange = onWebglAvailabilityChange;

  const maxProgressRef = useRef(0);
  const stageReadyFiredRef = useRef(false);
  const [internalStageReady, setInternalStageReady] = useState(false);

  const reportProgress = useCallback((pct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (clamped <= maxProgressRef.current) return;
    maxProgressRef.current = clamped;
    callbacksRef.current.onLoadProgress?.(clamped);
  }, []);

  const fireStageReady = useCallback(() => {
    if (stageReadyFiredRef.current) return;
    stageReadyFiredRef.current = true;
    setInternalStageReady(true);
    callbacksRef.current.onStageReady?.();
  }, []);

  const edgeMistRef = useMemo<React.RefObject<HTMLDivElement | null>>(
    () => ({
      get current() {
        return domRefs.current.edgeMist;
      },
      set current(val: HTMLDivElement | null) {
        domRefs.current.edgeMist = val;
      },
    }),
    [],
  );
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(true);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);

  useEffect(() => {
    let glReady = true;
    try {
      const probe = document.createElement('canvas');
      const glCtx = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!glCtx) glReady = false;
    } catch {
      glReady = false;
    }
    setWebglAvailable(glReady);
    callbacksRef.current.onWebglAvailabilityChange?.(glReady);
    if (!glReady) {
      reportProgress(100);
      fireStageReady();
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    const onVis = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    const el = domRefs.current.container;
    let observer: IntersectionObserver | null = null;
    if (el) {
      observer = new IntersectionObserver(
        ([entry]) => setIsVisible(Boolean(entry?.isIntersecting)),
        { threshold: 0.01 },
      );
      observer.observe(el);
    }

    return () => {
      mq.removeEventListener('change', onMq);
      document.removeEventListener('visibilitychange', onVis);
      observer?.disconnect();
    };
  }, [fireStageReady, reportProgress]);

  const reducedMotion = Boolean(reducedMotionOverride ?? systemReducedMotion);
  const frameloop = isVisible && isTabActive && !reducedMotion ? 'always' : 'demand';
  const isStageReady = Boolean(stageReady || internalStageReady);

  return (
    <div
      ref={(el) => {
        domRefs.current.container = el;
      }}
      className={className}
      role="img"
      aria-label={canvasAriaLabel}
    >
      {webglAvailable ? (
        <>
          <div
            id="webgl-stage"
            className="pointer-events-none"
            data-ready={isStageReady ? 'true' : 'false'}
          >
            <Canvas
              dpr={[1, 1.5]}
              frameloop={frameloop}
              camera={{ fov: 42, near: 0.1, far: 900 }}
              gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
              onCreated={() => reportProgress(25)}
            >
              <AdaptiveDpr pixelated />
              <SpatialAscentStage
                waypoints={waypoints}
                scrollTargetRef={scrollTargetRef}
                audioEngineRef={audioEngineRef}
                onTelemetryFrame={onTelemetryFrame}
                invalidateRef={invalidateRef}
                reportProgress={reportProgress}
                fireStageReady={fireStageReady}
                reducedMotion={reducedMotion}
                backplateUrl={backplateUrl}
                earthMapUrl={earthMapUrl}
                altitudePrefix={altitudePrefix}
                velocityPrefix={velocityPrefix}
                edgeMistRef={edgeMistRef}
              />
            </Canvas>
          </div>
          <div
            ref={(el) => {
              domRefs.current.edgeMist = el;
            }}
            id="scene01-edge-mist"
            className="scene01-edge-mist"
            aria-hidden="true"
          />
        </>
      ) : (
        fallback ?? <div className="h-full w-full bg-background" />
      )}
    </div>
  );
}
