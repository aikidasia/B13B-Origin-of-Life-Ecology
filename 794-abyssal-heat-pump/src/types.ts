export type ScreenState = 'title' | 'playing' | 'gameover';
export type GameMode = 'sandbox' | 'challenge';
export type AmocStatus = 'nominal' | 'weakening' | 'collapsed';

export interface SimControls {
  /** Base polar salinity in Practical Salinity Units (31.0 - 37.0 PSU) */
  polarSalinity: number;
  /** Glacial freshwater meltwater inflow in Sverdrups (0.00 - 0.50 Sv) */
  iceMelt: number;
  /** Surface wind multiplier (0.40 - 1.80) */
  surfaceWinds: number;
  /** Time speed multiplier (0 = paused, 1 = normal, 2 = fast) */
  timeSpeed: number;
}

export interface SimState {
  screen: ScreenState;
  mode: GameMode;
  status: AmocStatus;
  /** Real-time AMOC overturning flow in Sverdrups (0 - 24 Sv) */
  amocSv: number;
  /** Effective polar salinity after freshwater dilution & salt-advection feedback */
  effectiveSalinity: number;
  /** Subpolar seawater density in kg/m^3 (~1024.5 - 1028.8) */
  polarDensity: number;
  /** Northern Europe mean temperature in °C (-7.0 to +12.5) */
  europeTempC: number;
  /** ITCZ tropical rain belt mean latitude in degrees (-3.0 to +9.5) */
  itczLatDeg: number;
  /** Sahel rainfall percentage relative to baseline (35% - 115%) */
  sahelRainPct: number;
  /** European storm/rainfall intensity (0 - 1.3) */
  europeRainIntensity: number;
  /** Freeze overlay coverage across Northern Europe (0 - 1) */
  freezeLevel: number;
  /** Pump stability meter (0 - 100) */
  stabilityPct: number;
  /** Active temporary salinity pulse boost (0 - 1) */
  pulseBoost: number;
  /** Pulse cooldown remaining in seconds */
  pulseCooldown: number;
  /** Simulated years elapsed in current run */
  simYears: number;
  /** Challenge mode target years */
  challengeTargetYears: number;
  /** Challenge score */
  score: number;
  /** Number of collapse events triggered */
  collapseCount: number;
  /** Active alert message */
  alertType: 'none' | 'warning' | 'freeze' | 'restored';
  alertMessage: string;
  /** Selected regional telemetry station ID */
  selectedRegionId: string;
}

export interface RegionStation {
  id: string;
  name: string;
  lon: number;
  lat: number;
  coordsLabel: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    mode: GameMode;
    score: number;
    lives: number;
    player: { x: number; y: number };
    amocSv: number;
    europeTempC: number;
    polarDensity: number;
    freezeLevel: number;
    status: AmocStatus;
    simYears: number;
    controls: SimControls;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(mode?: GameMode): void;
  setControls(partial: Partial<SimControls>): void;
  triggerPulse(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
