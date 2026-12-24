export type PillarType = 'water' | 'medicine' | 'education';

export type TrustTier = 'disgruntled' | 'wary' | 'cooperative' | 'allied';

export interface RegionState {
  id: string;
  name: string;
  isPlayer: boolean;
  specialty: string;
  colorHex: string;
  colorInt: number;
  spriteFrame: number;
  angleDeg: number;
  trust: number; // 0..100
  water: number; // 0..3
  medicine: number; // 0..3
  education: number; // 0..3
  investedThisRound: boolean;
  siphonedThisRound: boolean;
  shieldedThisRound: boolean;
}

export interface AscensionMilestone {
  id: string;
  name: string;
  shortName: string;
  reqMultiplier: number;
  bonusMultiplier: number;
  frameIndex: number;
  unlocked: boolean;
  unlockedRound: number | null;
}

export interface RoundEvent {
  type: 'positive' | 'warning' | 'ascend' | 'info';
  headline: string;
  detail: string;
  regionId?: string;
}

export interface RoundSummary {
  round: number;
  coopReturn: number;
  hoardGain: number;
  siphonLoss: number;
  disasterPrevented: boolean;
  disasterRegionId?: string;
  disasterName?: string;
  newlyUnlockedMilestones: AscensionMilestone[];
  events: RoundEvent[];
  netDelta: number;
}

export interface SimulationSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  round: number;
  maxRounds: number;
  budget: number;
  hoardedThisRound: number;
  prosperity: number;
  zeroSumBaseline: number;
  globalMultiplier: number;
  peakMultiplier: number;
  globalTrust: number;
  disastersRecovered: number;
  selectedRegionId: string;
  regions: RegionState[];
  milestones: AscensionMilestone[];
  prosperityHistory: number[];
  baselineHistory: number[];
  lastSummary: RoundSummary | null;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    round: number;
    globalMultiplier: number;
    globalTrust: number;
    budget: number;
    ascensionCount: number;
    player: { x: number; y: number; prosperity: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
  invest(regionId: string, pillar: PillarType): boolean;
  hoard(): boolean;
  commitRound(): RoundSummary | null;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
