import type * as THREE from 'three';

export interface VolumetricCloudNoiseBundle {
  shapeTex3D: THREE.Data3DTexture;
  detailTex3D: THREE.Data3DTexture;
  readonly isReady: boolean;
  readonly readyPromise: Promise<VolumetricCloudNoiseBundle>;
  readonly dispose: () => void;
}

export interface VolumetricCloudNoiseOptions {
  readonly onReady?: (bundle: VolumetricCloudNoiseBundle) => void;
}

export declare function createVolumetricCloudNoiseTextures(
  threeNs: typeof THREE,
  options?: VolumetricCloudNoiseOptions | ((bundle: VolumetricCloudNoiseBundle) => void),
): VolumetricCloudNoiseBundle;
