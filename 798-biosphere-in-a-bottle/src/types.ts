export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';
export type GaugeZone = 'ok' | 'warn' | 'crit';
export type SeasonName = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export interface GaugeBounds {
  safeMin: number;
  safeMax: number;
  warnMin: number;
  warnMax: number;
}

export interface MicroFracture {
  id: number;
  /** Normalized angle along the upper/side glass dome arc (-0.95 to 0.95 radians from top) */
  angle: number;
  /** Severity 0..1 */
  severity: number;
  ageDays: number;
}

export interface ControlSettings {
  /** Sunlamp intensity 0..100 (50 = balanced) */
  light: number;
  /** Internal cooling/condensation 0..100 (50 = balanced) */
  condensation: number;
  /** Baseline herbivore grazing pace multiplier (0.6 calm, 1.0 balanced, 1.55 active) */
  grazePace: number;
}

export interface CollapseInfo {
  title: string;
  reason: string;
  detail: string;
}

export interface EcosystemState {
  screen: ScreenState;
  day: number;
  dayProgress: number; // 0..1 within current day
  season: SeasonName;
  speed: 0 | 1 | 2 | 4;

  // Core sealed loop gases/nutrients (0..100)
  o2: number;
  co2: number;
  n2: number;

  // Internal living stocks (0..100)
  producers: number; // Plants biomass
  algae: number;     // Pond algae bloom density
  microbes: number;  // Decomposer bacteria in soil
  moisture: number;  // Internal humidity / soil hydration
  detritus: number;  // Organic matter waiting for microbes
  grazers: number;   // Active snail count (visual 2..5)

  // Active graze boost timer (in simulated days)
  grazeBoostDays: number;

  // Controls
  controls: ControlSettings;

  // Active micro-fracture leak (null when sealed tight)
  fracture: MicroFracture | null;

  // Derived lighting & health
  daylight: number;     // 0..1 current illumination inside dome
  plantHealth: number;  // 0..1 lushness vs wilting
  condensationRate: number; // 0..1 droplet spawn intensity

  // Gauge zones
  zones: {
    o2: GaugeZone;
    co2: GaugeZone;
    n2: GaugeZone;
  };

  // Run stats
  leaksPatched: number;
  stabilisations: number;
  collapse: CollapseInfo | null;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    day: number;
    o2: number;
    co2: number;
    n2: number;
    producers: number;
    algae: number;
    microbes: number;
    moisture: number;
    speed: number;
    hasLeak: boolean;
    leaksPatched: number;
    stabilisations: number;
    player: {
      light: number;
      condensation: number;
      grazePace: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
  setControl(key: keyof ControlSettings, value: number): void;
  nudgeGrazers(): void;
  patchLeak(): boolean;
  spawnTestLeak(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
