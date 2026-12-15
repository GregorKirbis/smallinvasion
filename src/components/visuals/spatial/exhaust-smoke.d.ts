import type * as THREE from 'three';

export interface ExhaustSmokeAssembly {
  group: THREE.Group;
  sharedUniforms: Record<string, THREE.IUniform>;
  update: (
    t: number,
    elapsedSec: number,
    cameraPos: THREE.Vector3,
    isPortrait: boolean,
    isReducedMotion: boolean,
  ) => void;
  dispose: () => void;
}

export declare function buildExhaustSmokeSystem(
  threeNs: typeof THREE,
  disposables?: Array<{ dispose?: () => void }>,
): ExhaustSmokeAssembly;
