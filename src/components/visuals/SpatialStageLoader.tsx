'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

import type { RocketAscentSceneProps } from './spatial/RocketAscentScene';
import { probeHardwareWebgl } from './webgl-probe';

type GpuProbeState = 'probing' | 'hardware' | 'fallback';

const DynamicRocketAscentScene = dynamic(
  () => import('./spatial/RocketAscentScene').then((mod) => mod.RocketAscentScene),
  {
    ssr: false,
    loading: () => null,
  },
);

export function SpatialStageLoader({
  onWebglAvailabilityChange,
  onLoadProgress,
  onStageReady,
  fallback,
  ...rest
}: RocketAscentSceneProps) {
  const [gpuState, setGpuState] = useState<GpuProbeState>('probing');
  const callbacksRef = useRef({
    onWebglAvailabilityChange,
    onLoadProgress,
    onStageReady,
  });
  callbacksRef.current.onWebglAvailabilityChange = onWebglAvailabilityChange;
  callbacksRef.current.onLoadProgress = onLoadProgress;
  callbacksRef.current.onStageReady = onStageReady;

  useEffect(() => {
    const hasHardwareGpu = probeHardwareWebgl();
    if (hasHardwareGpu) {
      setGpuState('hardware');
      return;
    }

    setGpuState('fallback');
    callbacksRef.current.onWebglAvailabilityChange?.(false);
    callbacksRef.current.onLoadProgress?.(100);
    callbacksRef.current.onStageReady?.();
  }, []);

  if (gpuState === 'probing') {
    return null;
  }

  if (gpuState === 'fallback') {
    return fallback ? <>{fallback}</> : null;
  }

  return (
    <DynamicRocketAscentScene
      {...rest}
      fallback={fallback}
      onWebglAvailabilityChange={onWebglAvailabilityChange}
      onLoadProgress={onLoadProgress}
      onStageReady={onStageReady}
    />
  );
}
