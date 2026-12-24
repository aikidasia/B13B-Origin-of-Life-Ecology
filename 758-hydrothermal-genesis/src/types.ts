export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export type FlowFocus = 'rna' | 'balanced' | 'protocell';

export type MilestoneId =
  | 'gradient'
  | 'polymerize'
  | 'encapsulate'
  | 'pulsing'
  | 'replicate';

export interface MilestoneInfo {
  id: MilestoneId;
  label: string;
  done: boolean;
  progressText: string;
}

export interface RnaEntity {
  id: number;
  /** Normalized position relative to chimney chamber (-1..1 X, 0..1 Y from bottom to top) */
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  maturity: number; // 0..1
  age: number;
}

export interface LipidEntity {
  id: number;
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
}

export interface ProtocellEntity {
  id: number;
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  energy: number; // 0..100, pulsing starts at >= 80, auto-replicates at 100 or click >= 80
  pulsing: boolean;
  pulsePhase: number;
  replicatedCount: number;
  age: number;
}

export type SulfurPhase = 'idle' | 'warning' | 'erupting';

export interface SulfurState {
  phase: SulfurPhase;
  timer: number;
  cooldown: number;
  side: 'left' | 'right';
  deflectedCurrent: boolean;
}

export interface SimEvent {
  type:
    | 'popup'
    | 'sfx'
    | 'milestone'
    | 'replicate_burst'
    | 'sulfur_hit'
    | 'sulfur_deflect'
    | 'harden'
    | 'encapsulate';
  text?: string;
  color?: string;
  nx?: number;
  ny?: number;
  sfx?: string;
  milestoneId?: MilestoneId;
}

export interface GameHandleState {
  screen: GameScreen;
  score: number;
  lives: number;
  atp: number;
  deltaPh: number;
  integrity: number;
  replications: number;
  milestonesDone: number;
  hardened: boolean;
  sulfurPhase: SulfurPhase;
  endlessMode: boolean;
  player: {
    alkalineValve: number;
    seawaterValve: number;
    flowFocus: FlowFocus;
  };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  setValves(alkaline: number, seawater: number, focus?: FlowFocus): void;
  hardenMembrane(): boolean;
  triggerSulfurNow(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
