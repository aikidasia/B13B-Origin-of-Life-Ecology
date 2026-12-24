export type ScaleId = 'cell' | 'ant' | 'forest' | 'earth';
export type ViewMode = 'overview' | ScaleId;
export type GameMode = 'biosphere' | 'petri';
export type ScreenState = 'title' | 'playing' | 'gameover';

export interface PanelRect {
  id: ScaleId;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  magnitude: string;
  accentHex: number;
  accentCss: string;
}

// 1. Host Cell entities (normalized 800x450 local panel coordinates)
export interface Macrophage {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  cooldown: number;
  pulsePhase: number;
}

export interface Pathogen {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  radius: number;
  rotSpeed: number;
  angle: number;
}

// 2. Leafcutter Ant Farm entities
export interface AntAlcove {
  id: number;
  kind: 'leaf' | 'waste';
  x: number;
  y: number;
  amount: number; // 0..100 (for leaf: supply; for waste: toxic buildup)
}

export interface AntWorker {
  id: number;
  x: number;
  y: number;
  role: 'forager' | 'cleaner';
  alcoveId: number;
  carrying: boolean;
  progress: number; // 0..1 along path
  goingOut: boolean;
  speed: number;
  angle: number;
}

// 3. Forest Mycorrhizal Network entities
export interface ForestTree {
  id: number;
  x: number;
  y: number;
  nutrient: number; // 0..100
  isDonor: boolean;
  radius: number;
}

export interface MycoLink {
  from: number;
  to: number;
  strength: number; // 0..1
}

export interface NutrientPulse {
  id: number;
  fromId: number;
  toId: number;
  t: number; // 0..1
  amount: number;
}

// 4. Earth's Climate Engine entities
export interface CloudSystem {
  id: number;
  angle: number; // orbital angle around (400, 225)
  orbitRadius: number;
  speed: number;
  coolingPower: number;
  boostTimer: number;
}

export interface CarbonPlume {
  id: number;
  x: number;
  y: number;
  intensity: number; // 0..1
  age: number;
}

export interface FeedbackPop {
  id: number;
  scale: ScaleId;
  x: number;
  y: number;
  text: string;
  color: string;
  age: number;
  maxAge: number;
}

export interface BurstFx {
  id: number;
  scale: ScaleId;
  x: number;
  y: number;
  color: number;
  age: number;
  maxAge: number;
  maxRadius: number;
}

export interface ScaleStatus {
  health: number;    // 0..100
  stress: number;    // 0..100 (leaks upward to next scale)
  strainIn: number;  // incoming strain from smaller scale
}

export interface SimEvent {
  type:
    | 'deploy'
    | 'pop'
    | 'patch'
    | 'grace_start'
    | 'grace_end'
    | 'collapse'
    | 'synergy';
  scale?: ScaleId;
}

export interface SavedProgress {
  schemaVersion: number;
  bestScore: number;
  bestTimeSec: number;
  petriTried: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    mode: GameMode;
    view: ViewMode;
    score: number;
    lives: number;
    elapsed: number;
    paused: boolean;
    graceActive: boolean;
    graceScale: ScaleId | null;
    graceRemaining: number;
    synergyActive: boolean;
    scales: Record<ScaleId, { health: number; stress: number; strainIn: number }>;
    player: { x: number; y: number; activeView: ViewMode };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setView(view: ViewMode): void;
  startMode(mode: GameMode): void;
  triggerCriticalTest?(scale: ScaleId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
