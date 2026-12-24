export type ScreenState = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

export type CoralSpecies = 'branching' | 'brain' | 'table';

export interface CoralState {
  id: number;
  species: CoralSpecies;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  symbiosis: number; // 0 (chalk-white bleached) .. 100 (vibrant zooxanthellae)
  health: number; // 0 (dead/collapsed) .. 100 (thriving)
  macroalgae: number; // 0 .. 100 smothering coverage
  stress: number; // 0 .. 1 instantaneous ROS stress
  blocked: boolean; // true when inside storm debris current dead zone
  recoveredRecently: boolean;
}

export interface DebrisState {
  id: number;
  x: number;
  y: number;
  radius: number;
  rotation: number;
  age: number;
}

export interface ParrotfishState {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  targetCoralId: number | null;
  lifetime: number;
  maxLifetime: number;
  grazeCooldown: number;
  swimPhase: number;
}

export interface ReefHudSnapshot {
  screen: ScreenState;
  reefHealth: number;
  avgSymbiosis: number;
  tempAnomaly: number;
  oceanPh: number;
  avgMacroalgae: number;
  fulcrumTilt: number; // -1 (stress collapse) .. +1 (thriving symbiosis)
  energy: number;
  maxEnergy: number;
  phase: number;
  totalPhases: number;
  timeRemaining: number;
  score: number;
  highScore: number;
  parrotfishCount: number;
  maxParrotfish: number;
  debrisCount: number;
  debrisCleared: number;
  coolCooldown: number;
  phCooldown: number;
  fishCooldown: number;
  endReason: string;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    reefHealth: number;
    tempAnomaly: number;
    oceanPh: number;
    macroalgae: number;
    energy: number;
    phase: number;
    timeRemaining: number;
    parrotfishCount: number;
    debrisCount: number;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  useCool(): boolean;
  useCarbonate(): boolean;
  deployParrotfish(): boolean;
  clearFirstDebris(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
