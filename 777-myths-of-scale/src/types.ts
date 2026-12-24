export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type BuildingId =
  | 'campfire'
  | 'foraging_camp'
  | 'granary'
  | 'trade_post'
  | 'scribal_hall'
  | 'civic_plaza';

export type BreakthroughId =
  | 'symbolic_language'
  | 'shared_calendars'
  | 'barter_tokens'
  | 'shared_granary_rules'
  | 'written_tallies'
  | 'civic_laws';

export type TerrainType = 'plain' | 'fertile';

export interface PlotDefinition {
  id: number;
  x: number;
  y: number;
  terrain: TerrainType;
}

export interface BuildingDefinition {
  id: BuildingId;
  name: string;
  spriteKey: string;
  spritePath: string;
  foodCost: number;
  tokenCost: number;
  foodRate: number;
  cohesionRate: number;
  tokenRate: number;
  growthBonus: number;
  fertileFoodMult: number;
  requiredBreakthrough?: BreakthroughId;
  summary: string;
}

export interface BreakthroughDefinition {
  id: BreakthroughId;
  name: string;
  foodCost: number;
  tokenCost: number;
  newCap: number;
  minPop?: number;
  requires?: BreakthroughId;
  summary: string;
  unlocksText: string;
}

export interface PlacedBuilding {
  plotId: number;
  type: BuildingId;
  level: number;
}

export interface EventChoice {
  label: string;
  effectSummary: string;
  foodDelta?: number;
  cohesionDelta?: number;
  tokenDelta?: number;
  popDelta?: number;
}

export interface SocialEventDefinition {
  id: string;
  kicker: string;
  title: string;
  body: string;
  minEra: number;
  choices: EventChoice[];
}

export interface EraDefinition {
  index: number;
  kicker: string;
  name: string;
  minPop: number;
  ambientTint: number;
  citizenTarget: number;
  boatCount: number;
}

export interface SimulationSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  player: {
    population: number;
    cooperationCap: number;
    era: number;
  };
  population: number;
  peakPopulation: number;
  cooperationCap: number;
  food: number;
  cohesion: number;
  tokens: number;
  foodRate: number;
  cohesionRate: number;
  tokenRate: number;
  popRate: number;
  era: number;
  frictionActive: boolean;
  frictionWarning: boolean;
  speed: 0 | 1 | 2;
  elapsedSeconds: number;
  unlockedBreakthroughs: BreakthroughId[];
  buildings: PlacedBuilding[];
  activeEvent: SocialEventDefinition | null;
}

export interface GameHandle {
  state: SimulationSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewRun(): void;
  placeBuilding(plotId: number, type: BuildingId): boolean;
  upgradeBuilding(plotId: number): boolean;
  unlockBreakthrough(id: BreakthroughId): boolean;
  resolveEvent(choiceIndex: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
