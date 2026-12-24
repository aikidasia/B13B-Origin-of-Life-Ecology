export type EraId = 'ordovician' | 'devonian' | 'permian' | 'triassic' | 'kpg';

export type BiomeId = 'shallow_seas' | 'lush_canopy' | 'arid_interior' | 'highland_refuge';

export type GuildId = 'flora' | 'generalist' | 'herbivore_spec' | 'marine_fauna' | 'apex_giant';

export type DietType = 'photosynthesis' | 'leaves' | 'roots_bark' | 'omnivore' | 'carnivore' | 'marine';

export type HazardType =
  | 'glaciation'
  | 'ocean_anoxia'
  | 'acid_rain'
  | 'ash_veil'
  | 'greenhouse_warming'
  | 'asteroid_impact';

export type SimPhase = 'stable' | 'shock' | 'recovery';

export interface BiomeConfig {
  id: BiomeId;
  name: string;
  shortName: string;
  color: number;
  strokeColor: number;
  isMarine: boolean;
  isRefuge: boolean;
  /** Normalized map center positions [0..1, 0..1] per era to simulate continental drift */
  positionsByEra: Record<EraId, { x: number; y: number; rx: number; ry: number }>;
  /** Polygon contour offsets (normalized unit circle multipliers) */
  shapeOffsets: number[];
}

export interface EraConfig {
  id: EraId;
  index: number;
  name: string;
  shortName: string;
  ma: string;
  shockTitle: string;
  shockSummary: string;
  hazards: HazardType[];
  safeRefuge: BiomeId;
  targetTempDelta: number;
  targetO2: number;
  targetCanopy: number;
  targetSunlight: number;
  shockDurationSec: number;
  accentColor: string;
}

export interface GuildMeta {
  id: GuildId;
  name: string;
  shortName: string;
  spriteKey: string;
  colorHex: string;
  colorNum: number;
  specialization: number; // 0 = pure generalist, 1 = hyper-specialized
  defaultDiet: DietType;
  thermalTolerance: number; // degrees C deviation tolerated without stress
  traitSummary: string;
}

export interface SpeciesNode {
  id: number;
  guild: GuildId;
  biome: BiomeId;
  /** Normalized coordinates [0..1] in map space */
  x: number;
  y: number;
  vx: number;
  vy: number;
  population: number;
  maxPopulation: number;
  health: number; // 0..100
  specialization: number; // 0..1
  diet: DietType;
  pivotedToRoots: boolean;
  stressed: boolean;
  stressReason: string;
  migratingCorridorId: number | null;
  migrationProgress: number; // 0..1
  alive: boolean;
  spawnAnim: number; // 0..1 pop-in for adaptive radiation
  parentX?: number;
  parentY?: number;
  phaseOffset: number;
}

export interface MigrationCorridor {
  id: number;
  fromBiome: BiomeId;
  toBiome: BiomeId;
  points: { x: number; y: number }[];
  ttl: number;
  maxTtl: number;
  migratedCount: number;
}

export interface WaveSample {
  time: number;
  eraId: EraId;
  flora: number;
  generalist: number;
  herbivore_spec: number;
  marine_fauna: number;
  apex_giant: number;
  biodiversity: number;
  marker?: 'shock' | 'radiation' | 'era';
  markerLabel?: string;
}

export interface EraReportEntry {
  eraId: EraId;
  eraName: string;
  ma: string;
  survivalRate: number;
  generalistSurvived: number;
  specialistSurvived: number;
  radiatedCount: number;
}

export interface EnvironmentState {
  tempC: number; // baseline 18C
  oceanO2: number; // 0..100%
  canopyLeaves: number; // 0..100%
  rootsBark: number; // 0..100%
  sunlight: number; // 0..100%
  acidRainIntensity: number; // 0..1
  ashVeilIntensity: number; // 0..1
  glaciationIntensity: number; // 0..1
  anoxiaIntensity: number; // 0..1
  warmingIntensity: number; // 0..1
  impactFlash: number; // 0..1
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    era: EraId;
    phase: SimPhase;
    biodiversity: number;
    survivalRate: number;
    activeLineages: number;
    radiationReady: boolean;
    corridors: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  triggerShock(): void;
  triggerRadiation(): void;
  selectEra(eraId: EraId): void;
  createCorridor(from: BiomeId, to: BiomeId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
