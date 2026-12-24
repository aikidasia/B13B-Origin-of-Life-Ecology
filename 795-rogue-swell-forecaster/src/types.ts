export type ScreenState = 'title' | 'playing' | 'zone_clear' | 'gameover' | 'victory';

export interface SwellBand {
  /** Base wave amplitude in meters (crest-to-mean) */
  amplitude: number;
  /** Spatial frequency (cycles across tank width) */
  frequency: number;
  /** Propagation angle in radians */
  angle: number;
  /** Phase speed in radians/sec */
  speed: number;
  /** Base phase offset in radians */
  phase: number;
}

export interface CurrentStream {
  /** Normalized Y center of opposing jet stream (0..1) */
  yCenter: number;
  /** Normalized Gaussian half-width of the jet (0..1) */
  bandWidth: number;
  /** Current speed in knots (0..8) */
  speed: number;
  /** Current flow direction in radians (typically PI, opposing eastward swells) */
  angle: number;
}

export interface TuningState {
  /** Swell frequency dial (0.06 .. 0.24 Hz) */
  frequency: number;
  /** Opposing current speed dial (0.0 .. 6.0 knots) */
  currentSpeed: number;
  /** Crossing phase angle dial (0 .. 360 degrees) */
  phaseDeg: number;
}

export interface ShipTemplate {
  id: string;
  name: string;
  /** Departure delay in seconds from zone start */
  departDelay: number;
  /** Start Y (0..1) on west edge */
  startY: number;
  /** Destination Y (0..1) on east edge */
  destY: number;
  /** Normalized forward speed (tank widths per second) */
  speed: number;
  /** Cargo value in dollars */
  cargoValue: number;
  /** Accent color for route line */
  color: string;
}

export interface StormSurgeConfig {
  /** Time in seconds into zone when squall hits */
  triggerTime: number;
  /** Duration of active squall in seconds */
  duration: number;
  /** Delta applied to target frequency (Hz) */
  freqShift: number;
  /** Delta applied to target current speed (kt) */
  currentShift: number;
  /** Delta applied to target phase (deg) */
  phaseShift: number;
  /** Extra wave amplitude multiplier during surge */
  ampBoost: number;
  /** Wind direction angle in radians */
  windAngle: number;
}

export interface ZoneConfig {
  id: number;
  code: string;
  name: string;
  subtitle: string;
  latLabel: string;
  lonLabel: string;
  swells: SwellBand[];
  current: CurrentStream;
  /** True ocean telemetry parameters to align the oscilloscope with */
  targetTuning: TuningState;
  /** Initial player dial settings (slightly offset so player can tune) */
  initialTuning: TuningState;
  /** Rogue wave focusing amplification factor */
  focusGain: number;
  buoys: Array<{ x: number; y: number; label: string }>;
  ships: ShipTemplate[];
  surges: StormSurgeConfig[];
}

export interface Waypoint {
  x: number;
  y: number;
  reached: boolean;
}

export interface CargoShip {
  id: string;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  speed: number;
  departDelay: number;
  departed: boolean;
  arrived: boolean;
  fractured: boolean;
  /** Structural hull stress 0..100; >= 100 triggers hull fracture */
  hullStress: number;
  /** Peak wave height experienced so far (meters) */
  maxWaveEncountered: number;
  /** Current local wave height under keel (meters) */
  currentWaveHeight: number;
  cargoValue: number;
  color: string;
  waypoints: Waypoint[];
  destX: number;
  destY: number;
  wakeTrail: Array<{ x: number; y: number; age: number }>;
  /** Seconds spent in elevated (>18m) waves */
  warningTimer: number;
}

export interface ConvergenceZone {
  x: number;
  y: number;
  /** Peak constructive wave height in meters */
  peakHeight: number;
  /** Radius of danger zone in normalized tank coordinates */
  radius: number;
  /** 0..1 danger severity */
  severity: number;
  /** True when >= 27m rogue threshold */
  isRogue: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  type: 'spark' | 'debris' | 'ring' | 'spray';
}

export interface StormSurgeRuntime {
  active: boolean;
  intensity: number; // 0..1 smooth ramp
  warningBannerTimer: number;
  windAngle: number;
  triggeredIndices: number[];
  freqOffset: number;
  currentOffset: number;
  phaseOffset: number;
  ampBoost: number;
}

export interface ZoneRewardSummary {
  baseCargo: number;
  lowStressBonus: number;
  forecastSyncBonus: number;
  totalEarned: number;
  avgSync: number;
  maxStress: number;
}

export interface SaveData {
  schemaVersion: number;
  highestUnlockedZone: number;
  totalFunding: number;
  bestFunding: number;
  zonesCleared: number;
  muted: boolean;
}

export interface GamePublicState {
  screen: ScreenState;
  score: number;
  lives: number;
  zoneIndex: number;
  zoneName: string;
  rogueProbability: number;
  maxWaveHeight: number;
  forecastSync: number;
  stormSurgeActive: boolean;
  shipsArrived: number;
  shipsTotal: number;
  player: {
    x: number;
    y: number;
    hullStress: number;
  };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startZone(index: number): void;
  setTuning(partial: Partial<TuningState>): void;
  triggerStormSurgeNow(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
