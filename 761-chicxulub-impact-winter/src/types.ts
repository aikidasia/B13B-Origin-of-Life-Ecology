export type ScreenState = 'title' | 'playing' | 'gameover';

export type PhaseId = 'minutes' | 'hours' | 'months' | 'years';

export type PanelTab = 'traits' | 'insights' | 'fossils' | 'fracture';

export type CladeId =
  | 'non_avian_dinos'
  | 'burrowing_mammals'
  | 'avian_theropods'
  | 'marine_reptiles'
  | 'ferns_seed_plants';

export type TraitId =
  | 'small_size'
  | 'burrowing'
  | 'seed_eating'
  | 'avian_flight'
  | 'dormant_spores';

export interface PhaseInfo {
  id: PhaseId;
  kicker: string;
  name: string;
  description: string;
  startT: number;
  endT: number;
}

export interface CladeConfig {
  id: CladeId;
  name: string;
  shortName: string;
  color: string;
  role: string;
  traitAffinities: Partial<Record<TraitId, number>>;
  heatSensitivity: number;
  darknessSensitivity: number;
  sulfateSensitivity: number;
}

export interface CladeState {
  id: CladeId;
  population: number; // 0..100
  extinct: boolean;
}

export interface TraitConfig {
  id: TraitId;
  name: string;
  description: string;
  cost: number;
  mitigates: string;
}

export interface DominoEvent {
  id: string;
  title: string;
  detail: string;
  triggeredAtT: number;
  mitigated: boolean;
  isFracture?: boolean;
}

export interface InsightCard {
  id: string;
  title: string;
  description: string;
  effectText: string;
  cost: number;
  sunlightBonus?: number;
  sulfateReduction?: number;
  cladeBoost?: Partial<Record<CladeId, number>>;
  dominoShield?: string;
}

export interface FossilSite {
  id: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  unlockT: number;
  rewardRp: number;
  clue: string;
  scienceNote: string;
}

export interface DefenseProject {
  id: string;
  name: string;
  description: string;
  cost: number;
  deflectionGain: number; // 0..100
  sulfateCut: number;
}

export interface GlobalMetrics {
  surfaceTempC: number;
  minTempC: number;
  sunlightPct: number;
  sulfateIndex: number; // 0..100
  biodiversityPct: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    timeline: number;
    phase: PhaseId;
    paused: boolean;
    speed: number;
    rp: number;
    deflectionPct: number;
    metrics: GlobalMetrics;
    clades: Record<CladeId, number>;
    activeTraits: TraitId[];
    discoveredFossils: string[];
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
  setTimeline(t: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
