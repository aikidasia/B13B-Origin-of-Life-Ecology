export type ScreenState = 'title' | 'playing' | 'gameover';

export type HorizonStageIndex = 0 | 1 | 2 | 3;

export type LensTone = 'curiosity' | 'kindness';

export interface HorizonLens {
  index: HorizonStageIndex;
  shortLabel: string;
  fullLabel: string;
  zoomValue: number; // 0 to 1
}

export interface ReframeChoice {
  id: string;
  tone: LensTone;
  label: string;
  reframedMemory: string;
  calmBonus: number;
}

export interface DilemmaScenario {
  id: string;
  category: string;
  title: string;
  /** Four narrative stages corresponding to Today, 1 Year, 10 Years, 100 Years */
  thoughts: [string, string, string, string];
  /** Minimum zoom [0..1] required to unlock narrative reframing */
  targetZoomMin: number;
  /** Ideal resonant zoom [0..1] shown on the clarity ring & slider */
  resonantZoom: number;
  /** Choices unlocked once the player zooms out to the resonant horizon */
  reframes: [ReframeChoice, ReframeChoice];
}

export interface StarlightPrompt {
  id: string;
  question: string;
  insight: string;
}

export interface ResolvedRecord {
  dilemmaId: string;
  category: string;
  title: string;
  tone: LensTone;
  reframedMemory: string;
}

export interface StarParticle {
  x: number; // normalized [0..1]
  y: number; // normalized [0..1]
  size: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  depth: number; // 0.2..1.0 for parallax zoom
  hue: 'cool' | 'warm' | 'gold';
}

export interface TurbulenceMote {
  id: number;
  angle: number;
  radiusNorm: number; // relative to base ring scale
  angularVel: number;
  jitterPhase: number;
  size: number;
  calmness: number; // 0 = anxious rose/dark, 1 = serene golden firefly
  driftX: number;
  driftY: number;
}

export interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
  calmsTurbulence: boolean;
}

export interface ActiveStarlightDrift {
  id: number;
  prompt: StarlightPrompt;
  x: number; // canvas CSS px
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  pulsePhase: number;
  collected: boolean;
  collectAnim: number; // 0..1 after collected
}

export interface SparkleBurst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface LifetimeSave {
  schemaVersion: number;
  sessionsCompleted: number;
  bestSerenityScore: number;
  totalReflections: number;
  totalStarlightCaught: number;
}

export interface GameRuntimeState {
  screen: ScreenState;
  score: number;
  lives: number;
  clarity: number; // 0..100
  zoom: number; // 0..1 (0 = Today's Embarrassment, 1 = 100-Year Cosmic Horizon)
  targetZoom: number;
  fulcrumAngle: number; // radians, negative = heavy anxious left, positive = serene right
  dilemmaIndex: number;
  totalDilemmas: number;
  resolvedCount: number;
  starlightCaught: number;
  inResonantZone: boolean;
  dilemmaResolvedAwaitingNext: boolean;
  player: {
    x: number;
    y: number;
    zoom: number;
    stage: HorizonStageIndex;
  };
}

export interface GameHandle {
  state: GameRuntimeState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setZoom(value: number): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
