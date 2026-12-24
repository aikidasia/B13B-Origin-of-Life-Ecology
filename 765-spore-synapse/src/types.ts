export type Direction = 0 | 1 | 2 | 3; // 0: North, 1: East, 2: South, 3: West

export type PipeShape = 'straight' | 'corner' | 'tee' | 'cross' | 'none';

export type TileKind =
  | 'pipe'
  | 'source'
  | 'host'
  | 'backup_host'
  | 'target'
  | 'guard'
  | 'gap'
  | 'empty';

export type HostSpecies =
  | 'spore_source'
  | 'ant'
  | 'rodent'
  | 'wasp'
  | 'larva_backup'
  | 'canopy_leaf'
  | 'feline';

export type MutationToolId =
  | 'rotate'
  | 'canopy_bridge'
  | 'stealth_toxin'
  | 'storm_mycelium';

export interface TileState {
  x: number;
  y: number;
  kind: TileKind;
  shape: PipeShape;
  rotation: number; // 0..3 (clockwise 90deg steps)
  rotatable: boolean;
  foliage: boolean; // Natural dense foliage cover (shields from guards & rain)
  bridged: boolean; // Player placed Canopy Bridge on a gap
  stealth: boolean; // Player applied Stealth Neurotoxin
  stormProof: boolean; // Player applied Storm-Proof Mycelium
  species?: HostSpecies;
  hostLabel?: string;
  requiredHost?: boolean;
  delaySeconds?: number; // For backup_host
  fixedPorts?: Direction[]; // Optional override for source/host/target
  // Runtime computed visual state
  connected: boolean;
  visited: boolean;
  alertFlash: number; // 0..1 when guard triggers
  washFlash: number; // 0..1 when rain washes spore
  hijackProgress: number; // 0..1 glow animation
  visualRotation: number; // Smoothly interpolated angle in radians
}

export interface StormWindow {
  start: number; // seconds into pulse simulation
  end: number;
}

export interface LevelToolInventory {
  canopy_bridge: number;
  stealth_toxin: number;
  storm_mycelium: number;
}

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  ecologyNote: string;
  objective: string;
  tutorialHint?: string;
  cols: number;
  rows: number;
  timeLimit: number; // Max spore vitality in seconds
  baseSpeed: number; // Tiles per second
  storms: StormWindow[];
  tools: LevelToolInventory;
  rapidSporulationAvailable: boolean;
  rewardMutation?: {
    id: string;
    name: string;
    description: string;
  };
  tiles: Array<{
    x: number;
    y: number;
    kind: TileKind;
    shape?: PipeShape;
    rotation?: number;
    rotatable?: boolean;
    foliage?: boolean;
    species?: HostSpecies;
    hostLabel?: string;
    requiredHost?: boolean;
    delaySeconds?: number;
    fixedPorts?: Direction[];
  }>;
}

export interface SporePacket {
  id: number;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number; // 0..1 between from and to
  delayRemaining: number; // Pause at backup host
  alive: boolean;
  reachedTarget: boolean;
  visitedHosts: Set<string>;
  visitedCells: Set<string>;
  trail: Array<{ x: number; y: number; alpha: number }>;
}

export type SimPhase = 'planning' | 'simulating' | 'won' | 'failed';

export interface SimResult {
  phase: SimPhase;
  elapsed: number;
  stormActive: boolean;
  nextStormIn: number | null;
  hijackedHosts: number;
  requiredHosts: number;
  failReason: string;
  failTile: { x: number; y: number } | null;
}

export interface SaveData {
  schemaVersion: number;
  highestUnlockedLevel: number;
  completedLevels: number[];
  unlockedMutations: string[];
  bestScores: Record<number, number>;
  totalScore: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    level: number;
    levelCount: number;
    phase: SimPhase;
    score: number;
    lives: number;
    rotations: number;
    stormActive: boolean;
    connectedCount: number;
    hijackedHosts: number;
    requiredHosts: number;
    selectedTool: MutationToolId;
    rapidBoost: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectLevel(levelIndex: number): void;
  launchPulse(): void;
  resetLevel(): void;
  rotateTile(x: number, y: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
