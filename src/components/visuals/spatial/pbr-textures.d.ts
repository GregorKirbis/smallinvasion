import type * as THREE from 'three';

export interface PbrMapSet {
  map: THREE.Texture;
  normalMap?: THREE.Texture;
  bumpMap?: THREE.Texture;
  roughnessMap: THREE.Texture;
  metalnessMap?: THREE.Texture;
}

export interface RacewayPbrSet extends PbrMapSet {
  refreshFont: () => void;
}

export interface NozzlePbrMapSet extends PbrMapSet {
  emissiveMap: THREE.Texture;
}

export interface MissionEmblemPbrSet extends PbrMapSet {
  refreshFont: () => void;
}

export interface TextureBundle {
  carbon: PbrMapSet;
  raceway: RacewayPbrSet;
  aftSkirt: PbrMapSet;
  ceramic: PbrMapSet;
  fairing: PbrMapSet;
  booster: RacewayPbrSet;
  boosterCone: PbrMapSet;
  titanium: PbrMapSet;
  nozzle: NozzlePbrMapSet;
  concrete: PbrMapSet;
  missionPatch: MissionEmblemPbrSet;
  readonly isReady: boolean;
  readonly readyPromise: Promise<TextureBundle | null>;
  readonly applyToObject: (root: THREE.Object3D | null | undefined) => void;
  dispose: () => void;
}

export interface TextureBundleOptions {
  readonly maxAnisotropy?: number;
  readonly async?: boolean;
  readonly onReady?: (bundle: TextureBundle) => void;
}

export declare function createMatteCarbonPBR(threeNs: typeof THREE, size?: number, maxAnisotropy?: number): PbrMapSet;
export declare function createCoreRacewayPBR(threeNs: typeof THREE, size?: number, maxAnisotropy?: number): RacewayPbrSet;
export declare function createAftSkirtPBR(threeNs: typeof THREE, size?: number, maxAnisotropy?: number): PbrMapSet;
export declare function createCeramicTilePBR(threeNs: typeof THREE, size?: number, maxAnisotropy?: number): PbrMapSet;
export declare function createFairingCompositePBR(threeNs: typeof THREE, size?: number, maxAnisotropy?: number): PbrMapSet;
export declare function createBoosterPBR(
  threeNs: typeof THREE,
  size?: number,
  serialText?: string,
  maxAnisotropy?: number,
): RacewayPbrSet;
export declare function createBoosterConePBR(threeNs: typeof THREE, size?: number, maxAnisotropy?: number): PbrMapSet;
export declare function createBrushedTitaniumPBR(threeNs: typeof THREE, size?: number, maxAnisotropy?: number): PbrMapSet;
export declare function createNozzleAlloyPBR(threeNs: typeof THREE, size?: number, maxAnisotropy?: number): NozzlePbrMapSet;
export declare function createLaunchpadConcretePBR(threeNs: typeof THREE, size?: number, maxAnisotropy?: number): PbrMapSet;
export declare function createMissionEmblemPBR(threeNs: typeof THREE, size?: number, maxAnisotropy?: number): MissionEmblemPbrSet;
export declare function createTextureBundle(
  threeNs: typeof THREE,
  options?: number | TextureBundleOptions,
): TextureBundle;
