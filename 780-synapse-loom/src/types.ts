export type Modality = 'color' | 'shape' | 'motion';

export type ModuleKind = 'sensory' | 'memory' | 'attention' | 'relay' | 'core';

export type ToolId =
  | 'wire'
  | 'memory'
  | 'attention'
  | 'relay'
  | 'sensory_color'
  | 'sensory_shape'
  | 'sensory_motion'
  | 'core'
  | 'erase';

export interface GridCoord {
  col: number;
  row: number;
}

export interface NodeEntity {
  id: string;
  kind: ModuleKind;
  col: number;
  row: number;
  fixed: boolean;
  modality?: Modality;
  label?: string;
  // Runtime neural state
  inFeedbackLoop: boolean;
  emitTimer: number;
  pulseGlow: number;
  recentModalities: Record<Modality, number>; // remaining seconds
  recentStabilized: number; // remaining seconds
  recentClarity: number; // max clarity seen recently
  clarityTimer: number;
  coherence: number; // 0..100 for awareness core
  satisfiedModalities: Modality[];
  satisfiedStabilized: boolean;
  satisfiedAmplified: boolean;
}

export interface WireEntity {
  id: string;
  fromId: string;
  toId: string;
  inFeedbackLoop: boolean;
  cooldown: number;
  activity: number; // 0..1 glow
}

export interface SignalPulse {
  id: number;
  wireId: string;
  progress: number; // 0..1
  speed: number;
  modalities: Modality[];
  stabilized: boolean;
  clarity: number; // 1 = raw, 2+ = amplified
}

export interface FeedbackRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface LoopCluster {
  nodeIds: string[];
  colCenter: number;
  rowCenter: number;
  radiusCells: number;
  phase: number;
  color: string;
}

export interface LevelGoal {
  modalities: Modality[];
  requireStabilized: boolean;
  requireAmplified: boolean;
  targetCoherence: number;
}

export interface PresetNodeDef {
  id: string;
  kind: ModuleKind;
  col: number;
  row: number;
  modality?: Modality;
  label?: string;
}

export interface LevelDef {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  perceptTitle: string;
  perceptInsight: string;
  hint: string;
  isSandbox?: boolean;
  cols: number;
  rows: number;
  blockedCells: GridCoord[];
  presetNodes: PresetNodeDef[];
  inventory: {
    memory: number;
    attention: number;
    relay: number;
  };
  goal: LevelGoal;
}

export interface SaveData {
  schemaVersion: number;
  completedLevels: string[];
  lastLevelIndex: number;
  bestCoherence: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  levelIndex: number;
  levelId: string;
  coherence: number;
  activeLoops: number;
  nodeCount: number;
  wireCount: number;
  levelComplete: boolean;
  completedLevels: string[];
  selectedTool: ToolId;
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  loadLevel(index: number): void;
  placeModuleAt(kind: ModuleKind, col: number, row: number, modality?: Modality): boolean;
  connectNodes(fromId: string, toId: string): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
