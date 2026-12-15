import type * as THREE from 'three';

export interface VolumetricCloudUpdateParams {
  readonly gl: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly t: number;
  readonly elapsedSec: number;
  readonly isPortrait: boolean;
  readonly reducedMotion: boolean;
  readonly nozzleWorldPos: THREE.Vector3;
  readonly horizonColor: THREE.Color;
}

export interface VolumetricCloudSystem {
  readonly compositeMesh: THREE.Mesh;
  readonly resize: (width: number, height: number, dpr?: number) => void;
  readonly update: (params: VolumetricCloudUpdateParams) => void;
  readonly refreshShaders: () => boolean;
  readonly dispose: () => void;
}

export declare function createVolumetricCloudSystem(
  threeNs: typeof THREE,
  disposables?: Array<{ dispose?: () => void }>,
  onNoiseReady?: () => void,
): VolumetricCloudSystem;
