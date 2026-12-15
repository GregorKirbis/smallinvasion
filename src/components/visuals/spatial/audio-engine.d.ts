export declare class ProceduralSpatialAudio {
  enabled: boolean;
  reducedMotion: boolean;
  constructor(reducedMotion?: boolean);
  setReducedMotion(reduced: boolean): void;
  getVisualEnergy(): number;
  toggle(): Promise<boolean>;
  updateFlightState(t: number, speed01: number, sceneIdx: number, nowMs?: number): void;
  playStageSeparation(): void;
  playSignalEcho(): void;
  playHudTick(pitch?: number): void;
  playHoverTick(): void;
  playWaypointHarmonic(freqHz: number): void;
  playTransmitConfirm(): void;
  dispose(): void;
}
