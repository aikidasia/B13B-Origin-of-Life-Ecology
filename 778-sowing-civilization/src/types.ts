export type ScreenMode = 'title' | 'playing' | 'victory' | 'gameover';

export type SeasonName = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export type BuildingType =
  | 'wheat_plot'
  | 'foraging_grove'
  | 'pottery_kiln'
  | 'irrigation_canal'
  | 'sanitation_well';

export type TerrainAffinity = 'riverbank' | 'central' | 'outskirts';

export interface PlotSlot {
  id: string;
  x: number;
  y: number;
  affinity: TerrainAffinity;
  building: BuildingType | null;
  level: number;
  enrichedSeasons: number;
}

export interface ActiveEvent {
  type: 'flood' | 'drought' | 'outbreak' | 'unrest' | 'dance' | 'era';
  title: string;
  message: string;
  remainingSeasons: number;
}

export interface SimState {
  screen: ScreenMode;
  year: number;
  seasonIndex: number; // 0 Spring, 1 Summer, 2 Autumn, 3 Winter
  season: SeasonName;
  seasonProgress: number; // 0..1
  era: number; // 1..4
  eraName: string;
  score: number;

  grain: number;
  maxGrain: number;
  lastGrainDelta: number;
  population: number;
  laborUsed: number;
  laborCapacity: number;

  sanitation: number; // 0..100
  health: number; // 0..100
  diversity: number; // 0..100
  morale: number; // 0..100
  unrest: number; // 0..100

  strictLaws: boolean;
  harvestDanceSeasons: number;
  harvestDanceCooldown: number;
  droughtActive: boolean;
  floodActive: boolean;
  outbreakActive: boolean;

  plots: PlotSlot[];
  selectedBuild: BuildingType | null;
  selectedPlotId: string | null;
  activeEvent: ActiveEvent | null;
  endReason: string;
  sandboxContinued: boolean;

  speed: 1 | 2;
  paused: boolean;
}

export interface BuildingDef {
  type: BuildingType;
  name: string;
  shortName: string;
  spriteKey: string;
  cost: number;
  upgradeCost: number;
  labor: number;
  description: string;
  affinityBonus?: TerrainAffinity;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    player: {
      population: number;
      grain: number;
      health: number;
      diversity: number;
      morale: number;
      unrest: number;
      era: number;
    };
    sim: SimState;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restart(): void;
  buildOnPlot(plotId: string, type: BuildingType): boolean;
  toggleStrictLaws(): void;
  triggerHarvestDance(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
