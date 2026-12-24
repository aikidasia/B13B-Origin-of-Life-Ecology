export type SolutionId =
  | 'carcinization'
  | 'torpedo'
  | 'camera_eye'
  | 'echolocation'
  | 'flight';

export type TokenKind = 'pressure' | 'kit';

export type GameScreen = 'title' | 'playing' | 'wave_clear' | 'victory';

export interface ConvergentSolution {
  id: SolutionId;
  name: string;
  shortName: string;
  pressureName: string;
  pressureShort: string;
  kitName: string;
  kitShort: string;
  kitTraits: string;
  colorHex: string;
  colorInt: number;
  lightHex: string;
  darkHex: string;
  fact: string;
}

export interface LineageDef {
  id: string;
  name: string;
  clade: string;
  nicheClue: string;
  solutionId: SolutionId;
  wave: number;
}

export interface WaveDef {
  wave: number;
  title: string;
  subtitle: string;
  gates: 1 | 2;
  beltSpeed: number; // normalized belt progress per second
  unlockedSolutions: SolutionId[];
  lineageIds: string[];
  fact: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestAccuracy: number;
  completedRuns: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  wave: number;
  totalWaves: number;
  settledCount: number;
  totalLineages: number;
  extinctions: number;
  streak: number;
  activeGates: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  start(): void;
  nextWave(): void;
  restart(): void;
  slotToken(gateIndex: number, kind: TokenKind, solutionId: SolutionId): boolean;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
