import type * as THREE from 'three';

export interface LaunchpadBackdropOptions {
  textureUrl?: string;
  maxAnisotropy?: number;
  onReady?: () => void;
  onError?: () => void;
}

export interface LaunchpadBackdropAssembly {
  mesh: THREE.Mesh;
  uniforms: {
    uMap: THREE.IUniform<THREE.Texture | null>;
    uTexReady: THREE.IUniform<number>;
    uAltitudeFade: THREE.IUniform<number>;
    uLiftT: THREE.IUniform<number>;
    uIsPortrait: THREE.IUniform<number>;
    uSkyShadow: THREE.IUniform<THREE.Color>;
    uSkyMid: THREE.IUniform<THREE.Color>;
    uSkyHigh: THREE.IUniform<THREE.Color>;
  };
  resize: (aspect: number, fovDeg: number, isPortrait: boolean) => void;
  update: (
    t: number,
    isPortrait: boolean,
    skyShadow: THREE.Color,
    skyMid: THREE.Color,
    skyHigh: THREE.Color,
    aspect?: number,
    fovDeg?: number,
  ) => void;
  dispose: () => void;
}

export declare function buildLaunchpadBackdrop(
  threeNs: typeof THREE,
  options?: LaunchpadBackdropOptions,
  disposables?: Array<{ dispose?: () => void }>,
): LaunchpadBackdropAssembly;
