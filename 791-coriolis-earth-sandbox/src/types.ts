export type ScreenState = 'title' | 'playing' | 'gameover';
export type ViewMode = 'cutaway' | 'globe' | 'interior';
export type RegimeSeverity = 'slow' | 'normal' | 'elevated' | 'extreme';

export interface GeophysicsMetrics {
  /** Rotation rate multiplier relative to normal Earth (0.5 to 4.0). */
  omega: number;
  /** Length of one sidereal/solar day in hours (48h at 0.5x, 24h at 1x, 12h at 2x, 6h at 4x). */
  dayLengthHours: number;
  /** Equatorial sea-level change in meters relative to 1.0x baseline (approx +100m at 2x, +500m at 4x). */
  equatorialSeaLevelRiseM: number;
  /** Total planetary oblateness / visual equatorial bulge factor (0..1 normalized for rendering). */
  visualBulgeFactor: number;
  /** Effective equatorial gravity in g (1g = 9.80665 m/s^2). */
  effectiveGravityG: number;
  /** Apparent weight at the equator as percentage of normal 1.0x weight. */
  apparentWeightPct: number;
  /** Geostationary orbit altitude above Earth's surface in km. */
  geoAltitudeKm: number;
  /** Peak Coriolis hurricane sustained wind speed in km/h. */
  stormWindKmh: number;
  /** Coriolis intensity multiplier relative to 1.0x. */
  coriolisIntensity: number;
  /** Diurnal day/night temperature swing in degrees Celsius (±). */
  tempSwingC: number;
  /** Polar atmosphere retention percentage (100% normal, drops sharply toward 4.0x). */
  polarAtmoPct: number;
  /** Atmospheric strip severity (0..1, kicks in above 2.6x, maxes at 4.0x). */
  stripFactor: number;
  /** Gale screen-shake intensity (0..1). */
  shakeIntensity: number;
  /** Human-readable regime badge label. */
  regimeLabel: string;
  /** Concise physical phenomenon summary. */
  regimeNote: string;
  /** Severity tier for color coding. */
  severity: RegimeSeverity;
}

export interface StormCell {
  /** Base latitude in radians (-1.15 to +1.15, never right on equator). */
  lat: number;
  /** Longitude offset in radians (0..2PI). */
  lon: number;
  /** Base visual radius scale (0.7..1.35). */
  size: number;
  /** Phase offset for spiral rotation. */
  phase: number;
  /** Minimum omega multiplier at which this storm becomes active. */
  minOmega: number;
  /** Hemisphere sign (+1 north CCW, -1 south CW). */
  hemisphere: 1 | -1;
}

export interface EscapeParticle {
  angle: number;
  dist: number;
  speed: number;
  size: number;
  alpha: number;
  polar: boolean;
}

export interface WindStreak {
  lat: number;
  lon: number;
  length: number;
  speed: number;
  alpha: number;
}

export interface SimState {
  screen: ScreenState;
  paused: boolean;
  viewMode: ViewMode;
  /** Current smoothed rotation multiplier (0.5..4.0). */
  omega: number;
  /** Target rotation multiplier set by slider or presets. */
  targetOmega: number;
  /** Accumulated planet spin angle in radians. */
  spinAngle: number;
  /** Accumulated day/night terminator phase in radians. */
  terminatorPhase: number;
  /** Accumulated mantle convection phase. */
  mantlePhase: number;
  /** Simulation elapsed time in seconds. */
  elapsedTime: number;
  /** Live derived geophysics metrics. */
  metrics: GeophysicsMetrics;
  /** Active storm cells. */
  storms: StormCell[];
  /** Atmospheric escape wisps for high-omega stripping. */
  escapeParticles: EscapeParticle[];
  /** High-altitude gale wind streaks. */
  windStreaks: WindStreak[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: { omega: number; viewMode: ViewMode; paused: boolean };
    omega: number;
    targetOmega: number;
    paused: boolean;
    viewMode: ViewMode;
    metrics: GeophysicsMetrics;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setRotation(omega: number): void;
  setViewMode(mode: ViewMode): void;
  start(): void;
  reset(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
