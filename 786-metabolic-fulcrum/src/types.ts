export type ChannelId = 'basal' | 'movement' | 'stress' | 'repair';

export type ScreenMode = 'title' | 'playing' | 'summary' | 'gameover';

export type UpgradeId = 'mitochondria' | 'cortisolBuffer' | 'activeRecovery';

export interface ChannelMeta {
  id: ChannelId;
  name: string;
  shortName: string;
  color: string;
  glow: string;
  minSafe: number;
  maxSafe: number;
  description: string;
}

export interface SurgeEvent {
  id: string;
  title: string;
  subtitle: string;
  duration: number;
  remaining: number;
  /** Per-second pressure pushing kcal into channels */
  stressPush: number;
  movementPush: number;
  basalDemandDelta: number;
  repairMult: number;
  intakeDelta: number;
  accentColor: string;
  isPositive: boolean;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  tagline: string;
  baseCost: number;
  costStep: number;
  maxLevel: number;
  color: string;
}

export interface DayReport {
  day: number;
  insightEarned: number;
  avgHealth: number;
  avgStress: number;
  weightEnd: number;
  totalBurn: number;
  profileLabel: string;
  fact: string;
}

export interface SimState {
  screen: ScreenMode;
  paused: boolean;
  day: number;
  dayTime: number;
  dayDuration: number;
  score: number;
  highScore: number;
  bestDay: number;
  insight: number;

  // Constrained daily energy budget (~2400 kcal)
  budgetCap: number;
  totalBurn: number;
  channels: Record<ChannelId, number>;

  // Nutrition & physiological outcomes
  nutritionIntake: number; // 1800..3000 kcal
  weight: number;          // target ~70.0 kg
  health: number;          // 0..100 (Longevity & Vitality)
  lives: number;           // integer mirror of health tier (1..3) for playtest compatibility

  // Fulcrum physics (-1 = critical stress/starvation left tilt, +1 = vitality right tilt)
  fulcrumTarget: number;
  fulcrumAngle: number;
  fulcrumVelocity: number;

  // Warning siren state
  warningActive: boolean;
  warningReason: string;
  warningIntensity: number; // 0..1 smooth pulse

  // Active random metabolic surge event
  activeEvent: SurgeEvent | null;
  nextEventIn: number;

  // Energy efficiency upgrades
  upgrades: Record<UpgradeId, number>;

  // Selected channel for keyboard/canvas focus
  selectedChannel: ChannelId;

  // Live educational profile
  profileLabel: string;

  // Day-end summary
  lastReport: DayReport | null;

  // Game over reason
  gameOverReason: string;

  // Accumulators for day report
  dayHealthSum: number;
  dayStressSum: number;
  daySamples: number;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    day: number;
    health: number;
    weight: number;
    warningActive: boolean;
    player: {
      x: number;
      y: number;
      channels: Record<ChannelId, number>;
      nutritionIntake: number;
    };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  adjustChannel(id: ChannelId, delta: number): void;
  setChannel(id: ChannelId, value: number): void;
  setNutrition(kcal: number): void;
  buyUpgrade(id: UpgradeId): boolean;
  nextDay(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
