export type ScreenState = 'title' | 'playing' | 'level_complete' | 'gameover' | 'victory';

export interface Vec2 {
  x: number;
  y: number;
}

export interface BranchDef {
  id: string;
  points: Vec2[];
  thickness: number;
}

export interface LeafAnchorSpec {
  id: string;
  /** Position along midrib from 0 (pivot) to 1 (tip) */
  t: number;
  /** Perpendicular offset in pixels (+ is clockwise normal) */
  offset: number;
  /** Whether this node is a seam edge endpoint */
  isSeamNode?: boolean;
}

export interface LeafDef {
  id: string;
  pivot: Vec2;
  /** Rest angle in degrees (0 = right, 90 = down, -90 = up) */
  restAngleDeg: number;
  length: number;
  width: number;
  /** Angular spring stiffness returning leaf to restAngle */
  stiffness: number;
  /** Max angular deflection in degrees */
  maxDeflectDeg: number;
  /** Fill tint hex */
  colorHex: number;
  anchors: LeafAnchorSpec[];
}

export interface BranchAnchorDef {
  id: string;
  x: number;
  y: number;
}

export interface TargetSeamDef {
  id: string;
  nodeA: string;
  nodeB: string;
  /** Maximum distance (px) at which larvae can weave the silk seam */
  sealDistance: number;
  label?: string;
}

export interface WindEvent {
  /** Period in seconds between gust peaks */
  period: number;
  /** Base horizontal wind acceleration */
  baseForceX: number;
  /** Gust peak horizontal wind acceleration */
  gustForceX: number;
  /** Optional vertical updraft/downdraft component */
  gustForceY: number;
  /** Whether wind alternates left/right */
  alternating: boolean;
}

export interface LevelDef {
  index: number;
  name: string;
  subtitle: string;
  hint: string;
  antBudget: number;
  monsoonSeconds: number;
  /** Duration of monsoon survival proof once all seams are sealed */
  proofSeconds: number;
  /** Max chain reach in pixels */
  maxChainLength: number;
  /** Light pre-monsoon drizzle rate (0 = dry until monsoon) */
  preDrizzle: number;
  wind: WindEvent;
  branches: BranchDef[];
  branchAnchors: BranchAnchorDef[];
  leaves: LeafDef[];
  targetSeams: TargetSeamDef[];
}

export interface SimNode {
  id: string;
  kind: 'branch' | 'leaf';
  leafId?: string;
  t?: number;
  offset?: number;
  isSeamNode: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface SimLeaf {
  def: LeafDef;
  angle: number;
  restAngle: number;
  angularVel: number;
  maxDeflect: number;
  /** Accumulated rainwater weight (0..100) from unsealed gaps */
  waterLoad: number;
  /** Visual flutter phase */
  flutterPhase: number;
}

export interface ChainLinkPoint {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
}

export interface AntChain {
  id: string;
  nodeAId: string;
  nodeBId: string;
  antCount: number;
  /** Target living-muscle contracted length */
  restLength: number;
  /** Original length when built */
  initialLength: number;
  /** Max breaking tension threshold (normalized > 1.0 snaps) */
  tension: number;
  /** Consecutive seconds spent over critical tension */
  overloadTimer: number;
  snapped: boolean;
  /** Verlet chain points (antCount + 1 points) */
  points: ChainLinkPoint[];
  /** Animation phase for mandible/leg wiggle */
  animPhase: number;
}

export interface TargetSeamState {
  def: TargetSeamDef;
  sealed: boolean;
  /** 0..1 animation progress of larva silk weaving */
  weaveProgress: number;
  /** Current distance between nodeA and nodeB */
  currentDistance: number;
  /** True when close enough to weave silk */
  readyToSeal: boolean;
  /** Accumulated rain water pooling in unsealed gap (0..100) */
  waterPool: number;
  /** Locked rest length once silk-sealed */
  lockedLength: number;
}

export interface SaveProgress {
  schemaVersion: number;
  unlockedLevel: number;
  bestScores: Record<number, number>;
  completedLevels: number[];
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  levelIndex: number;
  levelName: string;
  antsRemaining: number;
  antsTotal: number;
  chainsCount: number;
  seamsSealed: number;
  seamsTotal: number;
  seamsReady: number;
  monsoonTimeLeft: number;
  monsoonActive: boolean;
  proofTimeLeft: number;
  maxTension: number;
  windForceX: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel(index: number): void;
  linkNodes(nodeA: string, nodeB: string): boolean;
  weaveReadySeams(): number;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
