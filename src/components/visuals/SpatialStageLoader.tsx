'use client';

import dynamic from 'next/dynamic';

import type { RocketAscentSceneProps } from './spatial/RocketAscentScene';

const DynamicRocketAscentScene = dynamic(
  () => import('./spatial/RocketAscentScene').then((mod) => mod.RocketAscentScene),
  {
    ssr: false,
    loading: () => null,
  },
);

export function SpatialStageLoader({
  onLoadProgress,
  onStageReady,
  ...rest
}: RocketAscentSceneProps) {
  return (
    <DynamicRocketAscentScene
      {...rest}
      onLoadProgress={onLoadProgress}
      onStageReady={onStageReady}
    />
  );
}
