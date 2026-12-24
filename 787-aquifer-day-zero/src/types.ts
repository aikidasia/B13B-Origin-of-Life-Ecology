export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type NodeKind = 'district' | 'agri' | 'reservoir' | 'desal';

export type WeatherType = 'normal' | 'dry' | 'heatwave' | 'rain';

export type SeasonName = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export interface MapNode {
  id: string;
  name: string;
  kind: NodeKind;
  x: number;
  y: number;
  // District fields
  population: number;
  maxPopulation: number;
  baseDemand: number; // ML/day
  supplyRatio: number; // 0..1
  pipeHealth: number; // 0..100
  graywaterLevel: number; // 0..3
  dryDays: number;
  panicked: boolean;
  taxPerPop: number;
  // Agri/Goods fields
  audited: boolean;
  efficient: boolean;
  hiddenVirtualWater: number; // ML/day before efficiency switch
  efficientWater: number; // ML/day after efficiency switch
  exportRevenue: number; // $/day before switch
  efficientRevenue: number; // $/day after switch
  cropLabel: string;
  efficientLabel: string;
  // Desalination fields
  desalLevel: number; // 0 (unbuilt), 1, 2
  desalActive: boolean;
  desalOutputPerLevel: number; // ML/day
  desalEnergyPerLevel: number; // kW
}

export interface PipeEdge {
  id: string;
  from: string;
  to: string;
  health: number; // 0..100
  flowRate: number; // ML/day visual
  leakRate: number; // ML/day lost
  repairingTimer: number; // seconds left
}

export type SelectionRef =
  | { kind: 'node'; id: string }
  | { kind: 'pipe'; id: string }
  | null;

export interface SimStats {
  leaksRepaired: number;
  auditsCompleted: number;
  virtualWaterSavedTotal: number;
  graywaterReclaimedTotal: number;
  desalProducedTotal: number;
  dayZeroEvents: number;
}

export interface SimSnapshot {
  screen: ScreenState;
  day: number;
  targetDays: number;
  endless: boolean;
  season: SeasonName;
  weather: WeatherType;
  weatherDaysLeft: number;
  speed: 0 | 1 | 2;
  budget: number;
  workforceTotal: number;
  workforceAvailable: number;
  energyUsed: number;
  energyCapacity: number;
  aquifer: number;
  aquiferMax: number;
  aquiferPct: number;
  rechargeRate: number;
  extractionRate: number;
  netAquiferRate: number;
  reservoir: number;
  reservoirMax: number;
  reservoirPct: number;
  evaporationRate: number;
  totalLeakLoss: number;
  districtsOnline: number;
  districtsTotal: number;
  selection: SelectionRef;
  nodes: MapNode[];
  pipes: PipeEdge[];
  stats: SimStats;
  score: number;
  lossReason: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    day: number;
    budget: number;
    aquiferPct: number;
    reservoirPct: number;
    weather: WeatherType;
    districtsOnline: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
  selectNode(id: string | null): void;
  getSnapshot(): SimSnapshot;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
