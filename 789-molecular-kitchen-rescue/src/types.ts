export type ScreenState = 'title' | 'playing' | 'paused' | 'roundclear' | 'gameover' | 'victory';

export type OsmoticState = 'empty' | 'building' | 'balanced' | 'salty' | 'sugary';

export interface RoundConfig {
  round: number;
  title: string;
  subtitle: string;
  timeLimit: number;
  virusesTarget: number;
  virusSlots: number;
  virusSpeed: number;
  orsRecipes: Array<{ salt: number; sugar: number }>;
  powerCuts: Array<{ triggerAtElapsed: number; duration: number }>;
}

export interface GameSnapshot {
  screen: ScreenState;
  score: number;
  highScore: number;
  lives: number;
  round: number;
  totalRounds: number;
  hydration: number;
  timeLeft: number;
  virusesCleared: number;
  virusesTarget: number;
  orsCompleted: number;
  orsTarget: number;
  saltCount: number;
  sugarCount: number;
  targetSalt: number;
  targetSugar: number;
  osmoticState: OsmoticState;
  powerCutActive: boolean;
  muted: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  startGame(): void;
  nextRound(): void;
  pause(): void;
  resume(): void;
  addSalt(): void;
  addSugar(): void;
  rinseBeaker(): void;
  attachSoapAuto(): void;
  triggerPowerCut(durationSec?: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
