export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type ToolId = 'canopy' | 'roots' | 'worms' | 'microbes' | 'mulch';

export type EventType = 'drought' | 'blight' | 'monsoon';

export interface ToolConfig {
  id: ToolId;
  label: string;
  hotkey: string;
  icon: string;
  baseCost: number;
  costStep: number;
  maxLevel: number;
  tooltip: string;
  countersEvent?: EventType;
}

export interface EventConfig {
  type: EventType;
  name: string;
  icon: string;
  warningHint: string;
  activeHint: string;
  durationSec: number;
  recommendedTools: ToolId[];
}

export interface ActiveEvent {
  type: EventType;
  phase: 'warning' | 'active';
  remainingSec: number;
  totalSec: number;
}

export interface SoilCell {
  col: number;
  row: number;
  carbon: number;    // 0..1
  aeration: number;  // 0..1
  moisture: number;  // 0..1
  microbes: number;  // 0..1
  stratum: 'topsoil' | 'subsoil' | 'bedrock';
}

export interface BranchSegment {
  id: number;
  parentId: number | null;
  x1: number; // normalized relative to trunk base (in tree units)
  y1: number;
  x2: number;
  y2: number;
  depth: number;
  thicknessFactor: number;
  unlockStage: number; // 0..10
  hasLeafCluster: boolean;
  swayPhase: number;
}

export interface RootSegment {
  id: number;
  parentId: number | null;
  x1: number; // normalized -1..1 horizontally, 0..1 downward into soil
  y1: number;
  x2: number;
  y2: number;
  depth: number;
  thicknessFactor: number;
  unlockStage: number; // 0..10
  exudatePhase: number;
}

export interface WormAgent {
  id: number;
  nx: number;       // 0.08..0.92 of soil width
  ny: number;       // 0.08..0.52 of soil depth
  vx: number;
  vy: number;
  facing: 1 | -1;
  wigglePhase: number;
  turnTimer: number;
}

export interface FloatingCallout {
  id: number;
  nx: number;
  ny: number;
  text: string;
  color: string;
  age: number;
  lifetime: number;
}

export interface ScienceInsight {
  id: string;
  title: string;
  body: string;
}

export interface EcosystemSnapshot {
  screen: ScreenState;
  sandboxMode: boolean;
  elapsedSec: number;
  bioEnergy: number;
  woodMassKg: number;
  soilCarbonPct: number;
  topsoilDepthCm: number;
  soilHealthPct: number;
  peakSoilHealthPct: number;
  treeVitalityPct: number;
  moisturePct: number;
  aerationPct: number;
  microbePct: number;
  canopyLevel: number;
  rootLevel: number;
  wormCount: number;
  microbeLevel: number;
  mulchLevel: number;
  co2IntakeRate: number;
  erosionRate: number;
  activeEvent: ActiveEvent | null;
  gameoverReason: string;
  score: number;
  lives: number;
  player: {
    woodMassKg: number;
    soilHealthPct: number;
    bioEnergy: number;
  };
}

export interface SaveRecord {
  schemaVersion: number;
  bestSoilHealthPct: number;
  maxWoodMassKg: number;
  fastestWinSec: number | null;
  restorationsCompleted: number;
}

export interface GameHandle {
  state: EcosystemSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  applyTool(tool: ToolId): boolean;
  triggerEvent(type: EventType): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
