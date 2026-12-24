export type GameMode = 'tokyo' | 'maze' | 'sandbox';
export type ToolType = 'oat' | 'hazard' | 'inhibitor' | 'erase';
export type NodeKind = 'empty' | 'oat' | 'hazard' | 'inhibitor';
export type ScreenState = 'title' | 'playing' | 'gameover';

export interface SimParams {
  reinforcement: number; // Flow reinforcement alpha (0.4 - 2.6)
  decay: number;         // Pruning / decay rate mu (0.15 - 1.35)
  speed: number;         // Simulation speed multiplier (1 or 2)
  dormant: boolean;      // Spore dormancy pause state
}

export interface ToolBudget {
  oat: number;
  hazard: number;
  inhibitor: number;
}

export interface GridNode {
  id: number;
  col: number;
  row: number;
  x: number;           // Normalized petri-dish coords [-1, 1]
  y: number;
  kind: NodeKind;
  fixed: boolean;      // Preset level node (cannot be erased)
  isTarget: boolean;   // Designated city required for victory
  isSeed: boolean;     // Starting slime mold colony
  cityName: string;
  colonized: boolean;
  presence: number;    // 0..1 protoplasmic biomass coverage
  chem: number;        // 0..1 bitter inhibitor concentration
  pressure: number;    // Hydrostatic pressure for Kirchhoff flow
  pulsePhase: number;
}

export interface GridEdge {
  id: number;
  a: number;
  b: number;
  baseLen: number;
  D: number;           // Tube conductivity / thickness
  Q: number;           // Instantaneous flux
  dir: number;         // +1 (a->b) or -1 (b->a)
  chemAvg: number;     // Cached average bitter concentration
}

export interface FlowParticle {
  edgeIdx: number;
  t: number;           // 0..1 along edge
  speed: number;
  size: number;
}

export interface PresetPlacement {
  x: number;           // Normalized [-1, 1]
  y: number;
  kind: NodeKind;
  cityName?: string;
  isTarget?: boolean;
  isSeed?: boolean;
}

export interface LevelConfig {
  mode: GameMode;
  title: string;
  subtitle: string;
  targetScore: number;
  timeLimit: number;   // 0 = unlimited (sandbox)
  budget: ToolBudget;  // -1 = unlimited
  defaultReinforcement: number;
  defaultDecay: number;
  placements: PresetPlacement[];
  hazardLines?: Array<{ x1: number; y1: number; x2: number; y2: number; radius?: number }>;
}

export interface SimMetrics {
  connectedTargets: number;
  totalTargets: number;
  flowScore: number;
  efficiency: number;  // 0..100
  activeLength: number;
  optimalLength: number;
  elapsedTime: number;
  timeRemaining: number;
  victoryHold: number; // Seconds spent meeting victory condition
  won: boolean;
  lost: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    mode: GameMode;
    score: number;
    lives: number;
    connectedTargets: number;
    totalTargets: number;
    dormant: boolean;
    tool: ToolType;
    timeRemaining: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setMode(mode: GameMode): void;
  setTool(tool: ToolType): void;
  toggleDormancy(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
