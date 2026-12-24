export type RegionId = 'highland' | 'archipelago' | 'valley' | 'steppe';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type EraPhase = 'evolution' | 'reconstruction' | 'era_complete';

export interface RegionInfo {
  id: RegionId;
  name: string;
  dialect: string;
  barrier: string;
  /** Normalized position [0..1] on atlas_map.png */
  nx: number;
  ny: number;
  color: number;
  hexColor: string;
}

export interface SoundShiftRule {
  id: string;
  regionId: RegionId;
  label: string;        // e.g. "a → o"
  title: string;        // e.g. "Highland Backing"
  description: string;  // e.g. "Low vowel 'a' rounds to 'o'"
  from: string;
  to: string;
}

export interface TradeBorrowing {
  wordIndex: number;
  fromRegion: RegionId;
  toRegion: RegionId;
  routeType: 'sea' | 'pass';
  note: string;
}

export interface ProtoWord {
  id: string;
  root: string;         // e.g. "pater" (displayed with *)
  meaning: string;      // e.g. "father"
  candidates: string[]; // 4 candidate roots (without leading *)
  hint: string;
}

export interface EraConfig {
  id: number;
  roman: string;
  name: string;
  subtitle: string;
  words: ProtoWord[];
  rules: SoundShiftRule[];
  borrowings: TradeBorrowing[];
}

export interface ReconstructionResult {
  eraId: number;
  wordId: string;
  root: string;
  meaning: string;
  loanwordRegion: RegionId | null;
  donorRegion: RegionId | null;
  cognateRegions: RegionId[];
  attainedWords: Record<RegionId, string>;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  eraIndex: number;
  phase: EraPhase;
  wordIndex: number;
  solvedCount: number;
  totalRoots: number;
  appliedRuleIds: string[];
  tradeApplied: boolean;
  flaggedRegion: RegionId | null;
  selectedCandidate: string | null;
  mistakes: number;
  attempts: number;
  player: {
    x: number;
    y: number;
    selectedRegion: RegionId | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  applyNextShift(): void;
  beginReconstruction(): void;
  selectRegion(regionId: RegionId): void;
  submitReconstruction(candidate: string): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
