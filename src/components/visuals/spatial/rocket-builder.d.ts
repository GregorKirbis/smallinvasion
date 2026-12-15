import type * as THREE from 'three';
import type { TextureBundle } from './pbr-textures';

export interface ArchitecturalRocketAssembly {
  root: THREE.Group;
  coreStage: THREE.Group;
  leftBooster: THREE.Group;
  rightBooster: THREE.Group;
  corePlume: THREE.Mesh;
  leftBoosterPlume: THREE.Mesh;
  rightBoosterPlume: THREE.Mesh;
  nozzleMarker: THREE.Object3D;
  rcsUniforms: {
    uTime: THREE.IUniform<number>;
    uThrust: THREE.IUniform<number>;
    uVacuumSpread: THREE.IUniform<number>;
    uCoreHot: THREE.IUniform<THREE.Color>;
    uMidOrange: THREE.IUniform<THREE.Color>;
  };
}

export interface LaunchComplexAssembly {
  group: THREE.Group;
  clampPivots: THREE.Group[];
  umbilicalArms: Array<{ arm: THREE.Group; baseRot: number }>;
  trenchVentL: THREE.Object3D;
  trenchVentR: THREE.Object3D;
  moundUniforms?: {
    uIsPortrait: THREE.IUniform<number>;
    uSkyHigh: THREE.IUniform<THREE.Color>;
  };
  contactUniforms?: {
    uTime: THREE.IUniform<number>;
    uIgnition: THREE.IUniform<number>;
    uFade: THREE.IUniform<number>;
    uColorBlue: THREE.IUniform<THREE.Color>;
    uColorOrange: THREE.IUniform<THREE.Color>;
  };
}

export interface SignalTransmitterAssembly {
  group: THREE.Group;
  rings: THREE.Mesh[];
  waveUniforms: {
    uTime: THREE.IUniform<number>;
    uOpacity: THREE.IUniform<number>;
    uColorCore: THREE.IUniform<THREE.Color>;
    uColorHot: THREE.IUniform<THREE.Color>;
  };
}

export declare function buildArchitecturalRocket(
  threeNs: typeof THREE,
  sharedUniforms: Record<string, THREE.IUniform>,
  pbr: TextureBundle,
  disposables: Array<{ dispose?: () => void }>,
): ArchitecturalRocketAssembly;

export declare function buildLaunchComplex(
  threeNs: typeof THREE,
  pbr: TextureBundle,
  disposables: Array<{ dispose?: () => void }>,
): LaunchComplexAssembly;

export declare function buildSignalTransmitter(
  threeNs: typeof THREE,
  sharedUniforms: Record<string, THREE.IUniform>,
  pbr: TextureBundle,
  disposables: Array<{ dispose?: () => void }>,
): SignalTransmitterAssembly;

export declare class PlumeRingParticles {
  readonly points: THREE.Points;
  readonly mat: THREE.ShaderMaterial;
  constructor(threeNs: typeof THREE, maxCount?: number, mode?: 'additive' | 'premultiplied');
  step(
    rawDt: number,
    originPos: THREE.Vector3,
    thrustLevel: number,
    reachScale?: number,
    lateralSpread?: number,
  ): void;
  dispose(): void;
}
