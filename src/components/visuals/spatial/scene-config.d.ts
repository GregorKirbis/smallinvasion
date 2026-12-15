import type * as THREE from 'three';

export interface SpatialWaypoint {
  readonly id: 'SCENE-01' | 'SCENE-02' | 'SCENE-03' | 'SCENE-04' | 'SCENE-05';
  readonly order: 1 | 2 | 3 | 4 | 5;
  readonly sceneCode: '01' | '02' | '03' | '04' | '05';
  readonly anchor: string;
  readonly t: number;
  readonly phaseName: string;
  readonly phase: string;
  readonly altitudeDisplay: string;
  readonly alt: string;
  readonly velocityDisplay: string;
  readonly vel: string;
  readonly disciplineTag: string;
  readonly headingLevel: 'h1' | 'h2';
  readonly headline: string;
  readonly subline: string;
  readonly ctaLabel: string | null;
  readonly ctaKicker: string | null;
  readonly ariaLabel: string;
  readonly railX: number;
  readonly railY: number;
  readonly freq: number;
}

export declare const CLIENT_BRAND: {
  readonly name: string;
  readonly tagline: string;
  readonly establishedYear: number;
  readonly architectureMode: string;
  readonly direction: string;
  readonly directionName: string;
  readonly crewDesignation: string;
};

export declare const WAYPOINTS: readonly SpatialWaypoint[];
export declare const CURVE_CONTROL_POINTS: readonly (readonly [number, number, number])[];
export declare const OKLCH_STOPS: readonly {
  readonly t: number;
  readonly sh: readonly [number, number, number];
  readonly md: readonly [number, number, number];
  readonly hi: readonly [number, number, number];
  readonly amber: number;
  readonly starVis: number;
}[];
export declare const HUD_DICTIONARY: Record<string, string>;
export declare const TRANSMIT_DICTIONARY: Record<string, unknown>;
export declare const BRAND_LINEAR_COLORS: {
  readonly charcoalInk: readonly [number, number, number];
  readonly warmGraphite: readonly [number, number, number];
  readonly ceramicWhite: readonly [number, number, number];
  readonly signalOrange: readonly [number, number, number];
  readonly orangeHot: readonly [number, number, number];
  readonly amberMid: readonly [number, number, number];
  readonly amberPeak: readonly [number, number, number];
  readonly horizonSurfaceDark: readonly [number, number, number];
  readonly horizonAtmosMid: readonly [number, number, number];
  readonly horizonAtmosLimb: readonly [number, number, number];
};

export declare const STAGE_SEPARATION_T: number;
export declare const POLARITY_DARK_THRESHOLD_T: number;

export declare function clamp01(v: number): number;
export declare function smoothstep(edge0: number, edge1: number, x: number): number;
export declare function scrollCurve(p: number, start: number, dist: number): number;
export declare function createFlightCurve(threeNs: typeof THREE): THREE.CatmullRomCurve3;
export declare function oklchToLinear(L: number, C: number, H: number, outColor: THREE.Color): void;
export declare function sampleOklchStops(t: number, key: 'sh' | 'md' | 'hi', outColor: THREE.Color): number;
export declare function sampleStarVisibility(t: number): number;
export declare function sampleRailOffsets(t: number, outOffset: { x: number; y: number }): { x: number; y: number };
export declare function sampleVerticalAscent(t: number, outPos: THREE.Vector3): THREE.Vector3;
export interface VerticalCameraTarget {
  rocketPos: THREE.Vector3;
  camPos: THREE.Vector3;
  shakeX: number;
  shakeY: number;
  s1: number;
  s2: number;
  s3: number;
  s4: number;
  s5: number;
}
export declare function computeVerticalCameraTarget(
  t: number,
  isPortrait: boolean,
  elapsedSec: number,
  reducedMotion: boolean,
  railOffset: { x: number; y: number },
  outTarget: VerticalCameraTarget,
): VerticalCameraTarget;
export declare function computeRocketAttitude(
  t: number,
  tangentX: number,
  mouseX: number,
  s5: number,
  outAttitude: { liftoffBlend: number; pitchTilt: number; bankRad: number; yawTurn: number },
): { liftoffBlend: number; pitchTilt: number; bankRad: number; yawTurn: number };
