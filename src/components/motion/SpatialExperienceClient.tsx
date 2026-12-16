'use client';

import * as React from 'react';

import type {
  ExperienceConfigContract,
  SpatialExperienceBlockContract,
  SpatialSceneContract,
  TransmissionTriggerSource,
} from '@contracts';
import { TransmitTerminalModal } from '../forms/TransmitTerminalModal';
import { CornerMicroHud, type CornerMicroHudRefs } from '../visuals/CornerMicroHud';
import { SpatialStageLoader } from '../visuals/SpatialStageLoader';
import { HudTransmitIconSvg } from '../visuals/SvgAssets';
import { ProceduralSpatialAudio } from '../visuals/spatial/audio-engine';
import type { SpatialTelemetrySnapshot } from '../visuals/spatial/RocketAscentScene';
import {
  POLARITY_DARK_THRESHOLD_T,
  WAYPOINTS,
  clamp01,
  scrollCurve,
  smoothstep,
  type SpatialWaypoint,
} from '../visuals/spatial/scene-config';

export interface SpatialExperienceClientProps {
  readonly block: SpatialExperienceBlockContract;
  readonly scenes: ReadonlyArray<SpatialSceneContract>;
  readonly experienceConfig: ExperienceConfigContract;
}

const FALLBACK_GRADIENTS = [
  'linear-gradient(155deg, oklch(0.985 0.004 85) 0%, oklch(0.925 0.008 240) 50%, oklch(0.870 0.010 245) 100%)',
  'linear-gradient(175deg, oklch(0.220 0.018 248) 0%, oklch(0.330 0.022 244) 56%, oklch(0.470 0.020 236) 100%)',
  'linear-gradient(180deg, oklch(0.165 0.022 258) 0%, oklch(0.245 0.036 252) 78%, oklch(0.510 0.088 238) 100%)',
  'linear-gradient(160deg, oklch(0.135 0.012 255) 0%, oklch(0.185 0.020 250) 70%, oklch(0.380 0.055 245) 100%)',
  'radial-gradient(circle at 60% 34%, oklch(0.640 0.145 48 / 0.42), oklch(0.640 0.145 48 / 0) 55%), linear-gradient(180deg, oklch(0.075 0.006 250) 0%, oklch(0.145 0.014 245) 100%)',
] as const;

const INITIAL_TRIGGER: TransmissionTriggerSource = 'hud_transmit';
const INITIAL_LOADER_PHASE = 'loading' as 'loading' | 'fading' | 'hidden';

const CTA_RADAR_TICKS = Array.from({ length: 24 }, (_, idx) => {
  const angle = (idx * Math.PI * 2) / 24;
  const innerR = idx % 6 === 0 ? 92 : 96;
  const outerR = 102;
  return {
    key: idx,
    x1: Number((130 + Math.cos(angle) * innerR).toFixed(2)),
    y1: Number((130 + Math.sin(angle) * innerR).toFixed(2)),
    x2: Number((130 + Math.cos(angle) * outerR).toFixed(2)),
    y2: Number((130 + Math.sin(angle) * outerR).toFixed(2)),
    major: idx % 6 === 0,
  };
});

export function SpatialExperienceClient({
  block,
  scenes,
  experienceConfig,
}: SpatialExperienceClientProps) {
  const scrollTargetRef = React.useRef(0);
  const runtimeRefs = React.useRef<{
    audioEngine: ProceduralSpatialAudio | null;
    invalidateCanvas: (() => void) | null;
    webglAvailable: boolean;
    fallbackBackdrop: HTMLDivElement | null;
    fallbackBackplateLayer: HTMLDivElement | null;
    fallbackEdgeMist: HTMLDivElement | null;
    scenes: (HTMLElement | null)[];
    scene5Cta: HTMLButtonElement | null;
    reducedMotion: boolean;
    modalOpen: boolean;
    currentSceneIdx: number;
    hasScrolled: boolean;
    lastPolarity: 'light' | 'dark';
    lastStageScene: number;
    lastAlt: string;
    lastVel: string;
    mouseTarget: { x: number; y: number };
    mascot: {
      blinkVal: number;
      blinkPhase: number;
      nextBlinkAtMs: number;
      gForceSpring: number;
    };
  }>({
    audioEngine: null,
    invalidateCanvas: null,
    webglAvailable: true,
    fallbackBackdrop: null,
    fallbackBackplateLayer: null,
    fallbackEdgeMist: null,
    scenes: [],
    scene5Cta: null,
    reducedMotion: false,
    modalOpen: false,
    currentSceneIdx: 0,
    hasScrolled: false,
    lastPolarity: 'light',
    lastStageScene: -1,
    lastAlt: '',
    lastVel: '',
    mouseTarget: { x: 0, y: 0 },
    mascot: {
      blinkVal: 0,
      blinkPhase: 0,
      nextBlinkAtMs: 2600,
      gForceSpring: 0,
    },
  });

  const audioEngineRef = React.useMemo<React.MutableRefObject<ProceduralSpatialAudio | null>>(
    () => ({
      get current() {
        return runtimeRefs.current.audioEngine;
      },
      set current(val: ProceduralSpatialAudio | null) {
        runtimeRefs.current.audioEngine = val;
      },
    }),
    [],
  );

  const invalidateCanvasRef = React.useMemo<React.MutableRefObject<(() => void) | null>>(
    () => ({
      get current() {
        return runtimeRefs.current.invalidateCanvas;
      },
      set current(val: (() => void) | null) {
        runtimeRefs.current.invalidateCanvas = val;
      },
    }),
    [],
  );

  const hudRefs = React.useMemo<CornerMicroHudRefs>(
    () => ({
      hudShellRef: { current: null },
      soundBtnRef: { current: null },
      soundLabelRef: { current: null },
      soundWaveBarsRef: { current: [] },
      phaseNodesRef: { current: [] },
      railButtonsRef: { current: [] },
      mascotSvgRef: { current: null },
      calibrationRef: { current: null },
      calPctRef: { current: null },
      altRef: { current: null },
      velRef: { current: null },
      phaseReadoutRef: { current: null },
      phaseNumRef: { current: null },
      phaseNameRef: { current: null },
    }),
    [],
  );

  const [isAudioActive, setIsAudioActive] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [webglUnavailable, setWebglUnavailable] = React.useState(false);
  const [transmitOpen, setTransmitOpen] = React.useState(false);
  const [transmitSource, setTransmitSource] = React.useState(INITIAL_TRIGGER);
  const stageReadyDoneRef = React.useRef(false);
  const safetyTimerRef = React.useRef(null as number | null);
  const [loadPct, setLoadPct] = React.useState(0);
  const [loaderPhase, setLoaderPhase] = React.useState(INITIAL_LOADER_PHASE);

  const handleLoadProgress = React.useCallback((pct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    setLoadPct((prev) => (clamped > prev ? clamped : prev));
  }, []);

  const triggerStageReady = React.useCallback(() => {
    if (stageReadyDoneRef.current) return;
    stageReadyDoneRef.current = true;
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    setLoadPct(100);
    if (runtimeRefs.current.reducedMotion) {
      setLoaderPhase('hidden');
      return;
    }
    setLoaderPhase('fading');
  }, []);

  const handleLoaderTransitionEnd = React.useCallback(
    (event: React.TransitionEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget && event.propertyName === 'opacity') {
        setLoaderPhase('hidden');
      }
    },
    [],
  );

  const spatialWaypoints = React.useMemo<ReadonlyArray<SpatialWaypoint>>(() => {
    const sep = experienceConfig.hud.bottomRight.phaseCounterSeparator;
    const altPrefix = experienceConfig.hud.bottomLeft.altitudePrefix;
    const velPrefix = experienceConfig.hud.bottomLeft.velocityPrefix;

    return WAYPOINTS.map((wp, index) => {
      const cmsScene = scenes[index];
      if (!cmsScene) return wp;
      return {
        ...wp,
        phaseName: cmsScene.phaseName,
        phase: `${cmsScene.sceneCode} ${sep} ${cmsScene.phaseName}`,
        altitudeDisplay: cmsScene.altitudeDisplay,
        alt: `${altPrefix} ${cmsScene.altitudeDisplay}`,
        velocityDisplay: cmsScene.velocityDisplay,
        vel: `${velPrefix} ${cmsScene.velocityDisplay}`,
        disciplineTag: cmsScene.disciplineTag,
        headingLevel: cmsScene.headingLevel,
        headline: cmsScene.headline,
        subline: cmsScene.subline,
        ctaLabel: cmsScene.ctaLabel ?? null,
        ctaKicker: cmsScene.ctaKicker ?? null,
        ariaLabel: cmsScene.ariaLabel,
      };
    });
  }, [experienceConfig.hud, scenes]);

  const spatialWaypointsRef = React.useRef(spatialWaypoints);
  spatialWaypointsRef.current = spatialWaypoints;

  const updateMascotRig = React.useCallback(
    (elapsedSec: number, nowMs: number, scrollVel: number, mouseX: number, mouseY: number) => {
      const mascotSvg = hudRefs.mascotSvgRef.current;
      if (!mascotSvg) return;

      if (runtimeRefs.current.reducedMotion) {
        mascotSvg.style.setProperty('--mascot-eye-x', '0px');
        mascotSvg.style.setProperty('--mascot-eye-y', '0px');
        mascotSvg.style.setProperty('--mascot-blink', '0');
        mascotSvg.style.setProperty('--mascot-crown-rot', '0deg');
        mascotSvg.style.setProperty('--mascot-crown-skew', '0deg');
        mascotSvg.style.setProperty('--mascot-tendril-l-rot', '0deg');
        mascotSvg.style.setProperty('--mascot-tendril-r-rot', '0deg');
        mascotSvg.style.setProperty('--mascot-g-ty', '0px');
        mascotSvg.style.setProperty('--mascot-g-sy', '1');
        return;
      }

      const eyeX = mouseX * 1.95;
      const eyeY = -mouseY * 1.65;
      mascotSvg.style.setProperty('--mascot-eye-x', `${eyeX.toFixed(2)}px`);
      mascotSvg.style.setProperty('--mascot-eye-y', `${eyeY.toFixed(2)}px`);

      const state = runtimeRefs.current.mascot;
      if (state.blinkPhase === 0 && nowMs >= state.nextBlinkAtMs) {
        state.blinkPhase = 1;
      }
      if (state.blinkPhase === 1) {
        state.blinkVal = Math.min(1, state.blinkVal + 0.22);
        if (state.blinkVal >= 1) state.blinkPhase = 2;
      } else if (state.blinkPhase === 2) {
        state.blinkVal = Math.max(0, state.blinkVal - 0.18);
        if (state.blinkVal <= 0) {
          state.blinkPhase = 0;
          state.nextBlinkAtMs = nowMs + 3400 + ((nowMs * 13) % 1500);
        }
      }
      mascotSvg.style.setProperty('--mascot-blink', state.blinkVal.toFixed(3));

      const crownRot = Math.sin(elapsedSec * 2.1) * 3.8 + mouseX * 2.4;
      const crownSkew = Math.cos(elapsedSec * 1.7) * 2.1;
      const tendrilL = Math.sin(elapsedSec * 2.4 + 0.6) * 4.8;
      const tendrilR = Math.cos(elapsedSec * 2.25 + 1.1) * 4.8;
      mascotSvg.style.setProperty('--mascot-crown-rot', `${crownRot.toFixed(2)}deg`);
      mascotSvg.style.setProperty('--mascot-crown-skew', `${crownSkew.toFixed(2)}deg`);
      mascotSvg.style.setProperty('--mascot-tendril-l-rot', `${tendrilL.toFixed(2)}deg`);
      mascotSvg.style.setProperty('--mascot-tendril-r-rot', `${tendrilR.toFixed(2)}deg`);

      const targetG = Math.min(1.0, scrollVel * 1.65);
      state.gForceSpring += (targetG - state.gForceSpring) * 0.14;
      const gTy = Math.sin(elapsedSec * 2.6) * -1.4 - state.gForceSpring * 2.2;
      const gSy = 1.0 + state.gForceSpring * 0.045 + Math.sin(elapsedSec * 2.6) * 0.015;
      mascotSvg.style.setProperty('--mascot-g-ty', `${gTy.toFixed(2)}px`);
      mascotSvg.style.setProperty('--mascot-g-sy', gSy.toFixed(3));
    },
    [hudRefs],
  );

  const updateSoundWaveBars = React.useCallback(
    (elapsedSec: number) => {
      const engine = runtimeRefs.current.audioEngine;
      const bars = hudRefs.soundWaveBarsRef.current;
      if (!engine?.enabled || runtimeRefs.current.reducedMotion) {
        for (let i = 0; i < bars.length; i++) {
          const bar = bars[i];
          if (bar && bar.style.transform) {
            bar.style.transform = '';
          }
        }
        return;
      }

      const energy = engine.getVisualEnergy();
      for (let i = 0; i < bars.length; i++) {
        const bar = bars[i];
        if (!bar) continue;
        const amp =
          0.45 +
          0.55 * energy * (0.65 + 0.35 * Math.sin(elapsedSec * (5.2 + i * 1.35) + i * 0.9));
        bar.style.transform = `scaleY(${amp.toFixed(3)})`;
      }
    },
    [hudRefs],
  );

  const syncDomFromSnapshot = React.useCallback(
    (snap: SpatialTelemetrySnapshot) => {
      const rt = runtimeRefs.current;
      const t = snap.progress;
      const hudShell = hudRefs.hudShellRef.current;
      if (hudShell) {
        if (!rt.hasScrolled && t > 0.012) {
          rt.hasScrolled = true;
          hudShell.setAttribute('data-scrolled', 'true');
        } else if (rt.hasScrolled && t <= 0.006) {
          rt.hasScrolled = false;
          hudShell.setAttribute('data-scrolled', 'false');
        }
      }

      if (snap.polarity !== rt.lastPolarity) {
        rt.lastPolarity = snap.polarity;
        document.documentElement.setAttribute('data-polarity', snap.polarity);
        document.body.setAttribute('data-polarity', snap.polarity);
      }

      for (let i = 0; i < 5; i++) {
        const el = rt.scenes[i];
        if (!el) continue;
        const a = snap.sceneAlphas[i] ?? 0;
        el.style.opacity = a.toFixed(3);
        const yOff = i === 0 ? -((1 - a) * 18) : (1 - a) * 18;
        el.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0)`;
        el.setAttribute('aria-hidden', a < 0.05 ? 'true' : 'false');
      }

      const a5 = snap.sceneAlphas[4] ?? 0;
      const ctaEl = rt.scene5Cta;
      if (ctaEl) {
        const isInteractive = a5 > 0.55;
        ctaEl.style.pointerEvents = isInteractive ? 'auto' : 'none';
        ctaEl.tabIndex = isInteractive ? 0 : -1;
      }

      const nearestIdx = snap.activeSceneIndex;
      const wps = spatialWaypointsRef.current;
      const activeWp = wps[nearestIdx];

      if (nearestIdx !== rt.lastStageScene) {
        rt.lastStageScene = nearestIdx;
        rt.currentSceneIdx = nearestIdx;

        if (activeWp) {
          if (hudRefs.phaseNumRef.current) {
            hudRefs.phaseNumRef.current.textContent = activeWp.sceneCode;
          }
          if (hudRefs.phaseNameRef.current) {
            hudRefs.phaseNameRef.current.textContent = activeWp.phaseName;
          }
          hudRefs.phaseReadoutRef.current?.setAttribute('aria-label', activeWp.phase);
        }

        const railButtons = hudRefs.railButtonsRef.current;
        for (let idx = 0; idx < railButtons.length; idx++) {
          const btn = railButtons[idx];
          if (!btn) continue;
          if (idx === nearestIdx) {
            btn.setAttribute('aria-current', 'step');
          } else {
            btn.removeAttribute('aria-current');
          }
        }

        const phaseNodes = hudRefs.phaseNodesRef.current;
        for (let idx = 0; idx < phaseNodes.length; idx++) {
          const node = phaseNodes[idx];
          if (node) {
            node.setAttribute('data-active', idx === nearestIdx ? 'true' : 'false');
          }
        }
      }

      if (snap.altitudeText !== rt.lastAlt) {
        rt.lastAlt = snap.altitudeText;
        if (hudRefs.altRef.current) hudRefs.altRef.current.textContent = snap.altitudeText;
      }
      if (snap.velocityText !== rt.lastVel) {
        rt.lastVel = snap.velocityText;
        if (hudRefs.velRef.current) hudRefs.velRef.current.textContent = snap.velocityText;
      }

      updateMascotRig(
        snap.elapsedSec,
        performance.now(),
        snap.scrollVelocity,
        snap.mouseX,
        snap.mouseY,
      );
      updateSoundWaveBars(snap.elapsedSec);
    },
    [hudRefs, updateMascotRig, updateSoundWaveBars],
  );

  const applyFallbackProgress = React.useCallback(
    (rawT: number) => {
      const t = clamp01(rawT);
      const rt = runtimeRefs.current;
      const wps = spatialWaypointsRef.current;
      let nearestIdx = 0;
      let minDist = 9;
      for (let i = 0; i < wps.length; i++) {
        const wp = wps[i];
        if (!wp) continue;
        const d = Math.abs(t - wp.t);
        if (d < minDist) {
          minDist = d;
          nearestIdx = i;
        }
      }
      const nearestWp = wps[nearestIdx];
      const s1 = 1.0 - smoothstep(0.06, 0.16, t);
      const s2 = scrollCurve(t, 0.14, 0.22);
      const s3 = scrollCurve(t, 0.39, 0.22);
      const s4 = scrollCurve(t, 0.64, 0.22);
      const s5 = smoothstep(0.86, 0.96, t);

      if (rt.fallbackEdgeMist) {
        rt.fallbackEdgeMist.style.opacity = String(s1);
        rt.fallbackEdgeMist.style.display = s1 > 0.005 ? 'block' : 'none';
      }
      if (rt.fallbackBackplateLayer) {
        rt.fallbackBackplateLayer.style.opacity = s1.toFixed(3);
        rt.fallbackBackplateLayer.style.display = s1 > 0.005 ? 'block' : 'none';
      }
      if (rt.fallbackBackdrop) {
        const gradIdx = t < 0.16 ? 0 : t < 0.4 ? 1 : t < 0.65 ? 2 : t < 0.85 ? 3 : 4;
        rt.fallbackBackdrop.style.background = FALLBACK_GRADIENTS[gradIdx];
      }

      syncDomFromSnapshot({
        progress: t,
        polarity: t >= POLARITY_DARK_THRESHOLD_T ? 'dark' : 'light',
        activeSceneIndex: nearestIdx,
        altitudeText: nearestWp?.alt ?? '',
        velocityText: nearestWp?.vel ?? '',
        phaseText: nearestWp?.phase ?? '',
        sceneAlphas: [s1, s2, s3, s4, s5],
        scrollVelocity: 0,
        mouseX: rt.mouseTarget.x,
        mouseY: rt.mouseTarget.y,
        elapsedSec: 0,
      });
    },
    [syncDomFromSnapshot],
  );

  const jumpToWaypoint = React.useCallback(
    (idx: number) => {
      const rt = runtimeRefs.current;
      const wps = spatialWaypointsRef.current;
      const clamped = Math.max(0, Math.min(wps.length - 1, idx));
      const targetWp = wps[clamped];
      if (!targetWp) return;

      scrollTargetRef.current = targetWp.t;
      rt.audioEngine?.playHudTick(1.0 + clamped * 0.04);

      if (!rt.webglAvailable || !rt.invalidateCanvas) {
        applyFallbackProgress(scrollTargetRef.current);
        return;
      }
      if (rt.reducedMotion) {
        rt.invalidateCanvas();
      }
    },
    [applyFallbackProgress],
  );

  const handleWebglAvailabilityChange = React.useCallback(
    (available: boolean) => {
      runtimeRefs.current.webglAvailable = available;
      setWebglUnavailable(!available);
      if (!available) {
        applyFallbackProgress(scrollTargetRef.current);
        triggerStageReady();
      }
    },
    [applyFallbackProgress, triggerStageReady],
  );

  const handleToggleAudio = React.useCallback(async () => {
    const engine = runtimeRefs.current.audioEngine;
    if (!engine) return;
    const active = await engine.toggle();
    setIsAudioActive(active);
    if (!active) {
      const bars = hudRefs.soundWaveBarsRef.current;
      for (let i = 0; i < bars.length; i++) {
        const bar = bars[i];
        if (bar) bar.style.transform = '';
      }
    }
  }, [hudRefs]);

  const openTransmitModal = React.useCallback((source: TransmissionTriggerSource) => {
    runtimeRefs.current.modalOpen = true;
    setTransmitSource(source);
    setTransmitOpen(true);
    runtimeRefs.current.audioEngine?.playHudTick(1.1);
  }, []);

  const handleTransmitOpenChange = React.useCallback((nextOpen: boolean) => {
    runtimeRefs.current.modalOpen = nextOpen;
    setTransmitOpen(nextOpen);
    if (!nextOpen) {
      runtimeRefs.current.audioEngine?.playHudTick(0.92);
      if (window.location.hash === '#transmit') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }
  }, []);

  React.useEffect(() => {
    const rt = runtimeRefs.current;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncReduced = (matches: boolean) => {
      rt.reducedMotion = matches;
      setReducedMotion(matches);
      document.documentElement.setAttribute('data-reduced-motion', matches ? 'true' : 'false');
      rt.audioEngine?.setReducedMotion(matches);
      if (matches) {
        setLoaderPhase((prev) => (prev === 'fading' ? 'hidden' : prev));
        rt.invalidateCanvas?.();
      }
    };

    const audio = new ProceduralSpatialAudio(mq.matches);
    rt.audioEngine = audio;
    syncReduced(mq.matches);

    const onMqChange = (event: MediaQueryListEvent) => syncReduced(event.matches);
    mq.addEventListener('change', onMqChange);

    if (window.location.hash === '#transmit') {
      openTransmitModal('hud_transmit');
    }

    let calPct = 0;
    let calHideTimer: ReturnType<typeof setTimeout> | null = null;
    let calTimer: ReturnType<typeof setInterval> | null = null;

    const completeCalibration = () => {
      if (hudRefs.calibrationRef.current) hudRefs.calibrationRef.current.style.display = 'none';
      if (hudRefs.altRef.current) hudRefs.altRef.current.style.display = 'inline';
    };

    if (mq.matches) {
      if (hudRefs.calPctRef.current) {
        hudRefs.calPctRef.current.textContent = `${String(100).padStart(3, '0')}%`;
      }
      completeCalibration();
    } else {
      calTimer = setInterval(() => {
        calPct = Math.min(100, calPct + 25);
        if (hudRefs.calPctRef.current) {
          hudRefs.calPctRef.current.textContent = `${String(calPct).padStart(3, '0')}%`;
        }
        if (calPct >= 100 && calTimer) {
          clearInterval(calTimer);
          calTimer = null;
          calHideTimer = setTimeout(completeCalibration, 220);
        }
      }, 65);
    }

    const onWheel = (event: WheelEvent) => {
      if (rt.modalOpen) return;
      const norm =
        event.deltaMode === 1
          ? event.deltaY * 32
          : event.deltaMode === 2
            ? event.deltaY * 600
            : event.deltaY;
      scrollTargetRef.current = clamp01(scrollTargetRef.current + norm * 0.00048);
      if (!rt.webglAvailable || !rt.invalidateCanvas) {
        applyFallbackProgress(scrollTargetRef.current);
      } else if (rt.reducedMotion) {
        rt.invalidateCanvas();
      }
    };

    let touchStartY = 0;
    const onTouchStart = (event: TouchEvent) => {
      if (rt.modalOpen || !event.touches.length) return;
      touchStartY = event.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (rt.modalOpen || !event.touches.length) return;
      const clientY = event.touches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - clientY;
      touchStartY = clientY;
      scrollTargetRef.current = clamp01(scrollTargetRef.current + dy * 0.00145);
      if (!rt.webglAvailable || !rt.invalidateCanvas) {
        applyFallbackProgress(scrollTargetRef.current);
      } else if (rt.reducedMotion) {
        rt.invalidateCanvas();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (rt.reducedMotion || rt.modalOpen) return;
      rt.mouseTarget.x = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      rt.mouseTarget.y = -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (rt.modalOpen) return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        event.preventDefault();
        jumpToWaypoint(Math.min(spatialWaypointsRef.current.length - 1, rt.currentSceneIdx + 1));
      } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        event.preventDefault();
        jumpToWaypoint(Math.max(0, rt.currentSceneIdx - 1));
      } else if (event.key === 'Home') {
        event.preventDefault();
        jumpToWaypoint(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        jumpToWaypoint(spatialWaypointsRef.current.length - 1);
      }
    };

    const onExternalTransmit = (event: Event) => {
      const detail = (event as CustomEvent<TransmissionTriggerSource | undefined>).detail;
      openTransmitModal(detail ?? 'scene_05');
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('si:open-transmit', onExternalTransmit);

    return () => {
      mq.removeEventListener('change', onMqChange);
      if (calTimer) clearInterval(calTimer);
      if (calHideTimer) clearTimeout(calHideTimer);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('si:open-transmit', onExternalTransmit);
      document.documentElement.setAttribute('data-polarity', 'light');
      document.body.removeAttribute('data-polarity');
      audio.dispose();
      rt.audioEngine = null;
    };
  }, [applyFallbackProgress, hudRefs, jumpToWaypoint, openTransmitModal]);

  React.useEffect(() => {
    if (stageReadyDoneRef.current) return;
    safetyTimerRef.current = window.setTimeout(() => {
      triggerStageReady();
    }, 3200);
    return () => {
      if (safetyTimerRef.current !== null) {
        window.clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = null;
      }
    };
  }, [triggerStageReady]);

  React.useEffect(() => {
    if (!webglUnavailable) return;
    applyFallbackProgress(scrollTargetRef.current);
  }, [applyFallbackProgress, webglUnavailable]);

  React.useEffect(() => {
    if (loaderPhase !== 'fading') return;
    if (runtimeRefs.current.reducedMotion) {
      setLoaderPhase('hidden');
      return;
    }
    const hideTimer = window.setTimeout(() => {
      setLoaderPhase('hidden');
    }, 360);
    return () => {
      window.clearTimeout(hideTimer);
    };
  }, [loaderPhase]);

  const phaseSep = experienceConfig.hud.bottomRight.phaseCounterSeparator;
  const bootStatusText =
    loadPct >= 100
      ? experienceConfig.preloader.readyLabel
      : experienceConfig.preloader.statusLabel;
  const formattedLoadPct = `${String(loadPct).padStart(2, '0')}%`;

  return (
    <div data-webgl-fallback={webglUnavailable ? 'true' : undefined}>
      <a href="#semantic-mirror" className="skip-link">
        {experienceConfig.accessibility.skipToMirrorLabel}
      </a>

      <div
        ref={(el) => {
          runtimeRefs.current.fallbackBackdrop = el;
        }}
        id="fallback-backdrop"
        aria-hidden="true"
      >
        {webglUnavailable && block.backplateMedia?.url ? (
          <div
            ref={(el) => {
              runtimeRefs.current.fallbackBackplateLayer = el;
            }}
            className="fallback-backplate-layer"
            aria-hidden="true"
          >
            <img
              src={block.backplateMedia.url}
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              decoding="async"
              width={block.backplateMedia.width}
              height={block.backplateMedia.height}
              className="fallback-backplate-img"
            />
            <div className="fallback-backplate-atmosphere" aria-hidden="true" />
          </div>
        ) : null}
      </div>
      {webglUnavailable ? (
        <div
          ref={(el) => {
            runtimeRefs.current.fallbackEdgeMist = el;
          }}
          id="scene01-edge-mist"
          className="scene01-edge-mist"
          aria-hidden="true"
        />
      ) : null}

      <SpatialStageLoader
        waypoints={spatialWaypoints}
        scrollTargetRef={scrollTargetRef}
        audioEngineRef={audioEngineRef}
        onTelemetryFrame={syncDomFromSnapshot}
        invalidateRef={invalidateCanvasRef}
        onWebglAvailabilityChange={handleWebglAvailabilityChange}
        onLoadProgress={handleLoadProgress}
        onStageReady={triggerStageReady}
        stageReady={loaderPhase !== 'loading'}
        reducedMotionOverride={reducedMotion}
        backplateUrl={block.backplateMedia.url}
        earthMapUrl={block.earthMapMedia.url}
        altitudePrefix={experienceConfig.hud.bottomLeft.altitudePrefix}
        velocityPrefix={experienceConfig.hud.bottomLeft.velocityPrefix}
        canvasAriaLabel={block.canvasAriaLabel}
        className="fixed inset-0 z-0 h-dvh w-screen pointer-events-none"
        fallback={<div className="h-full w-full bg-transparent" aria-hidden="true" />}
      />

      <div id="hud-edge-scrim" aria-hidden="true" />

      <div id="spatial-scenes-layer">
        {scenes.map((scene, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === scenes.length - 1;
          const sceneClass = isFirst
            ? 'spatial-scene'
            : 'spatial-scene spatial-scene--dark';
          const HeadingTag = scene.headingLevel === 'h1' ? 'h1' : 'h2';

          return (
            <section
              key={scene.id}
              ref={(el) => {
                runtimeRefs.current.scenes[idx] = el;
              }}
              id={`scene-${scene.sceneCode}`}
              className={sceneClass}
              aria-label={scene.ariaLabel}
              aria-hidden={isFirst ? undefined : true}
            >
              <div className="scene-copy-block">
                <p className="scene-eyebrow">{scene.disciplineTag}</p>
                <HeadingTag className="scene-title">{scene.headline}</HeadingTag>
                <p className="scene-subline">{scene.subline}</p>

                {isLast && scene.ctaLabel ? (
                  <div className="scene-cta-wrap">
                    <div className="scene-cta-beacon-anchor">
                      <span className="scene-cta-signal-beacon" aria-hidden="true">
                        <svg
                          viewBox="0 0 260 260"
                          className="scene-cta-signal-beacon-svg"
                          fill="none"
                          aria-hidden="true"
                        >
                          <g className="cta-beacon-radar" stroke="currentColor">
                            <circle
                              cx="130"
                              cy="130"
                              r="102"
                              strokeWidth="1"
                              strokeOpacity="0.18"
                              strokeDasharray="4 6"
                            />
                            <circle
                              cx="130"
                              cy="130"
                              r="76"
                              strokeWidth="1"
                              strokeOpacity="0.22"
                            />
                            {CTA_RADAR_TICKS.map((tick) => (
                              <line
                                key={tick.key}
                                x1={tick.x1}
                                y1={tick.y1}
                                x2={tick.x2}
                                y2={tick.y2}
                                strokeWidth={tick.major ? '1.25' : '0.9'}
                                strokeOpacity={tick.major ? '0.26' : '0.16'}
                              />
                            ))}
                          </g>
                          <circle
                            className="cta-pulse-ring cta-pulse-ring--1"
                            cx="130"
                            cy="130"
                            r="46"
                            stroke="currentColor"
                            strokeWidth="1.2"
                          />
                          <circle
                            className="cta-pulse-ring cta-pulse-ring--2"
                            cx="130"
                            cy="130"
                            r="46"
                            stroke="currentColor"
                            strokeWidth="1.2"
                          />
                          <circle
                            className="cta-pulse-ring cta-pulse-ring--3"
                            cx="130"
                            cy="130"
                            r="46"
                            stroke="currentColor"
                            strokeWidth="1.2"
                          />
                        </svg>
                      </span>
                      <button
                        ref={(el) => {
                          runtimeRefs.current.scene5Cta = el;
                        }}
                        type="button"
                        id="scene-05-cta"
                        className="btn-tactical-primary"
                        tabIndex={-1}
                        onClick={() => openTransmitModal('scene_05')}
                      >
                        <HudTransmitIconSvg
                          label={experienceConfig.svgLabels.transmitIcon}
                          className="hud-icon-svg"
                          decorative
                        />
                        <span>{scene.ctaLabel}</span>
                      </button>
                    </div>
                    {scene.ctaKicker ? (
                      <p className="scene-cta-kicker">{scene.ctaKicker}</p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>

      <CornerMicroHud
        experienceConfig={experienceConfig}
        scenes={scenes}
        isAudioActive={isAudioActive}
        refs={hudRefs}
        onReturnHome={() => jumpToWaypoint(0)}
        onJumpToScene={jumpToWaypoint}
        onToggleAudio={() => void handleToggleAudio()}
        onOpenTransmit={() => openTransmitModal('hud_transmit')}
      />

      <div
        id="stage-loader"
        data-ready={loaderPhase !== 'loading' ? 'true' : 'false'}
        data-hidden={loaderPhase === 'hidden' ? 'true' : 'false'}
        role={loaderPhase === 'hidden' ? undefined : 'status'}
        aria-live={loaderPhase === 'hidden' ? undefined : 'polite'}
        aria-hidden={loaderPhase === 'hidden' ? true : undefined}
        aria-label={loaderPhase === 'hidden' ? undefined : experienceConfig.preloader.ariaLabel}
        onTransitionEnd={handleLoaderTransitionEnd}
      >
        <div className="stage-loader-inner">
          <svg
            className="stage-loader-reticle"
            viewBox="0 0 36 36"
            width={36}
            height={36}
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="0.5"
              y="0.5"
              width="35"
              height="35"
              stroke="var(--border-strong)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M18 1V8M18 28V35M1 18H8M28 18H35"
              stroke="var(--border-strong)"
              strokeWidth="1"
              strokeOpacity="0.65"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="18" cy="18" r="2" fill="var(--brand-signal-orange)" />
          </svg>
          <div className="stage-loader-track" aria-hidden="true">
            <div
              className="stage-loader-fill"
              style={{ transform: `scaleX(${loadPct / 100})` }}
            />
          </div>
          <p className="stage-loader-telemetry">
            {`${bootStatusText} ${phaseSep} ${formattedLoadPct}`}
          </p>
        </div>
      </div>

      <TransmitTerminalModal
        open={transmitOpen}
        onOpenChange={handleTransmitOpenChange}
        sourceTrigger={transmitSource}
        copy={experienceConfig.transmitTerminal}
        contactEmail={experienceConfig.publicContactEmail}
        reticleLabel={experienceConfig.svgLabels.reticle}
        onTransmissionSuccess={() => runtimeRefs.current.audioEngine?.playTransmitConfirm()}
      />
    </div>
  );
}
