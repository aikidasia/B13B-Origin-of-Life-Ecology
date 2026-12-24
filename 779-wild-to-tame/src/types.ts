export type SpeciesId = 'corn' | 'dog' | 'brassica';

export type ScreenState = 'title' | 'playing' | 'gameover';

export interface TraitDef {
  key: string;
  label: string;
  shortLabel: string;
  color: string;
  wildRange: [number, number];
  targetMin: number;
  extremeThreshold: number;
  extremeName: string;
  extremePenaltyText: string;
}

export interface CultivarTarget {
  id: string;
  name: string;
  scientificName: string;
  summary: string;
  check: (traits: [number, number, number]) => boolean;
}

export interface SpeciesConfig {
  id: SpeciesId;
  title: string;
  shortTitle: string;
  wildName: string;
  tameName: string;
  scientificName: string;
  resourceName: string; // e.g. "Soil", "Feed", "Plot"
  tagline: string;
  goalHint: string;
  accentColor: string;
  traits: [TraitDef, TraitDef, TraitDef];
  cultivars: CultivarTarget[];
}

export interface ExtremeMutation {
  traitIndex: number;
  name: string;
  penaltyText: string;
}

export interface Specimen {
  id: string;
  code: string; // e.g. "G1-A"
  generation: number;
  traits: [number, number, number]; // 0..100
  alleles: number[]; // 6 loci, values in [0, 1] representing genetic diversity profile
  tag: 'Wild' | 'Bred' | 'Hybrid' | 'Outcross' | 'Inbred' | 'Extreme' | 'Sterile';
  viability: number; // 0..100
  sterile: boolean;
  culled: boolean;
  selected: boolean;
  feedCost: number; // 1 normally, 2 if over-corrected extreme
  extremes: ExtremeMutation[];
  seed: number; // deterministic visual variation seed
}

export interface GenerationNode {
  generation: number;
  avgTraits: [number, number, number];
  bestTraits: [number, number, number];
  diversity: number;
  culledCount: number;
  selectedCodes: string[];
  hadOutcross: boolean;
  hadExtreme: boolean;
  hadSterility: boolean;
  milestoneId: string | null;
  milestoneName: string | null;
}

export interface SavedProgress {
  schemaVersion: number;
  unlockedMilestones: string[]; // cultivar IDs
  bestScore: number;
  totalGenerationsBred: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  speciesId: SpeciesId;
  generation: number;
  score: number;
  lives: number; // crisis rescues remaining (starts at 2, 0 on collapse)
  diversity: number;
  feedUsed: number;
  feedCapacity: number;
  selectedCount: number;
  viableCount: number;
  sterilityCrisis: boolean;
  milestoneUnlocked: string | null;
  player: {
    species: SpeciesId;
    generation: number;
    diversity: number;
    avgTrait: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectSpecies(id: SpeciesId): void;
  startGame(id?: SpeciesId): void;
  selectParent(index: number): void;
  cullSpecimen(index: number): void;
  breedNextGeneration(): boolean;
  introduceOutcross(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
