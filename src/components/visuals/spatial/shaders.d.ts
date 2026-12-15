import type * as THREE from 'three';

export declare const GLSL_NOISE_COMMON: string;
export declare const SKY_DOME_VERT: string;
export declare const SKY_DOME_FRAG: string;
export declare const DISTANT_STARS_VERT: string;
export declare const DISTANT_STARS_FRAG: string;

export declare function buildDistantStarField(
  threeNs: typeof THREE,
  uniforms: {
    uTime: THREE.IUniform<number>;
    uStarVis: THREE.IUniform<number>;
    uPixelRatio: THREE.IUniform<number>;
  },
  disposables?: Array<{ dispose?: () => void }>,
): THREE.Points;
export declare const CLOUD_FBM_VERT: string;
export declare const CLOUD_FBM_FRAG: string;
export declare const PLUME_VERT: string;
export declare const PLUME_FRAG: string;
export declare const INTERSTAGE_RING_VERT: string;
export declare const INTERSTAGE_RING_FRAG: string;
export declare const HORIZON_VERT: string;
export declare const HORIZON_FRAG: string;
export declare const ATMO_HALO_VERT: string;
export declare const ATMO_HALO_FRAG: string;
export declare const STREAK_PARTICLES_VERT: string;
export declare const STREAK_PARTICLES_FRAG: string;
export declare const PLUME_POINTS_VERT: string;
export declare const PLUME_POINTS_FRAG: string;
export declare const SIGNAL_WAVE_VERT: string;
export declare const SIGNAL_WAVE_FRAG: string;

export declare const POST_VIGNETTE_GRAIN_SHADER: {
  uniforms: Record<string, THREE.IUniform>;
  vertexShader: string;
  fragmentShader: string;
};

export declare function enhanceHullMaterial<T extends THREE.Material>(
  mat: T,
  opts: {
    tag: string;
    rimUniform: THREE.IUniform<THREE.Color>;
    rimSkyUniform?: THREE.IUniform<THREE.Color>;
    rimSkyMix?: number;
    thrustUniform: THREE.IUniform<THREE.Color>;
    thrustAmt: THREE.IUniform<number>;
    rimPow?: number;
    rimGain?: number;
    noGridSeams?: boolean;
  },
): T;
