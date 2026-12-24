export type EraId = '300kya' | '200kya' | '120kya' | '70kya' | '45kya' | '30kya';

export type RegionId = 'africa' | 'levant' | 'europe' | 'east_asia' | 'tibet' | 'flores';

export type SpeciesId = 'sapiens' | 'neanderthal' | 'denisovan' | 'erectus' | 'floresiensis';

export type ToolId = 'hand_axe' | 'flake_blade' | 'bone_needle' | 'fire_kit';

export type TraitId = 'cold_adapt' | 'altitude_adapt' | 'island_forage' | 'arid_resilience';

export type ClimateCrisisType =
  | 'aridification'
  | 'green_sahara'
  | 'interglacial'
  | 'volcanic_winter'
  | 'glacial_advance'
  | 'glacial_maximum';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface ToolDef {
  id: ToolId;
  name: string;
  desc: string;
}

export interface TraitDef {
  id: TraitId;
  name: string;
  desc: string;
}

export interface SpeciesDef {
  id: SpeciesId;
  name: string;
  scientificName: string;
  spriteKey: string;
  spritePath: string;
  color: string;
  baseGroupSize: number;
  tools: ToolId[];
  traits: TraitId[];
  summary: string;
  signatureTool: ToolId;
  signatureTrait: TraitId;
  culturalLore: string;
}

export interface HearthSiteDef {
  siteName: string;
  eraNote: string;
  charredBones: string;
  roastedSeeds: string;
  journalEntry: string;
}

export interface RegionDef {
  id: RegionId;
  name: string;
  shortName: string;
  u: number; // Normalized X on atlas_map.png (0..1)
  v: number; // Normalized Y on atlas_map.png (0..1)
  nativeSpecies: SpeciesId;
  hazard?: TraitId;
  hazardLabel?: string;
  description: string;
  hearth: HearthSiteDef;
}

export interface CorridorDef {
  id: string;
  from: RegionId;
  to: RegionId;
  minEraIndex: number;
  curveOffset: number; // Perpendicular curve bend in pixels
  climateNote: string;
}

export interface EraDef {
  index: number;
  id: EraId;
  kyaLabel: string;
  shortTitle: string;
  crisisName: string;
  crisisType: ClimateCrisisType;
  crisisDesc: string;
  affectedRegions: RegionId[];
  vitalityPenalty: number;
  mitigatedBy: TraitId[];
}

export type EncounterChoiceType = 'trade' | 'genetic' | 'cultural';

export interface EncounterState {
  regionId: RegionId;
  otherSpecies: SpeciesId;
  scarcityLevel: string;
  resolved: boolean;
}

export interface RegionState {
  id: RegionId;
  sapiensPresent: boolean;
  nativePresent: boolean;
  allied: boolean;
  encounterResolved: boolean;
  hearthDiscovered: boolean;
}

export interface JournalEntry {
  id: string;
  regionId: RegionId;
  siteName: string;
  eraLabel: string;
  charredBones: string;
  roastedSeeds: string;
  entryText: string;
}

export interface GameState {
  screen: ScreenMode;
  eraIndex: number;
  viewingEraIndex: number;
  actionsLeft: number;
  maxActionsPerEra: number;
  vitality: number;
  maxVitality: number;
  sapiensGroupSize: number;
  score: number;
  lives: number;
  victory: boolean;
  endReason: string;
  tools: ToolId[];
  traits: TraitId[];
  alliances: SpeciesId[];
  regions: Record<RegionId, RegionState>;
  activeCorridors: string[];
  selectedRegionId: RegionId | null;
  tracingFromRegionId: RegionId | null;
  pendingEncounter: EncounterState | null;
  pendingHearthRegionId: RegionId | null;
  journal: JournalEntry[];
  tutorialStep: number; // 0 = show initial guide, 1 = trace done, 2 = dismissed
  player: {
    activeRegion: RegionId;
    hearthsFound: number;
    targetHearths: number;
  };
}

export interface GameHandle {
  state: GameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
  selectRegion(regionId: RegionId | null): void;
  traceCorridor(from: RegionId, to: RegionId): boolean;
  exploreHearth(regionId: RegionId): boolean;
  resolveEncounter(choice: EncounterChoiceType): boolean;
  advanceEra(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
