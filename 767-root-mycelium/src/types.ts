export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';
export type ToolMode = 'weave' | 'hub' | 'prune';
export type NodeKind = 'tree' | 'fungus' | 'hub';
export type ResourceKind = 'sugar' | 'mineral' | 'warning';
export type SeasonEventKind = 'calm' | 'rain' | 'outbreak' | 'insect';

export interface NetworkNode {
  id: string;
  kind: NodeKind;
  x: number;
  y: number;
  radius: number;
  /** 0..100 overall vitality/satisfaction */
  health: number;
  /** Stored resources waiting to be dispatched or consumed */
  sugar: number;
  mineral: number;
  /** Running trade balance indicator 0..1 (1 = thriving two-way symbiosis) */
  fairness: number;
  /** Cooldown for emitting next resource packet */
  emitTimer: number;
  /** For trees: active insect attack timer (seconds remaining) */
  insectTimer: number;
  /** Whether this tree received a relayed warning recently */
  warnedTimer: number;
  /** Visual glow pulse 0..1 */
  pulse: number;
  /** Tiny glowing mushrooms sprouted around thriving roots */
  mushrooms: Array<{ offsetX: number; offsetY: number; scale: number; alpha: number }>;
}

export interface FilamentLink {
  id: string;
  aId: string;
  bId: string;
  /** 0..100 structural integrity (acid pockets and orchids damage this) */
  integrity: number;
  /** True if segment intersects an acidic mineral pocket */
  inAcid: boolean;
  /** Speed multiplier (hubs accelerate links) */
  speedMult: number;
  /** Glow intensity driven by active traffic */
  activity: number;
}

export interface ResourcePacket {
  id: string;
  kind: ResourceKind;
  linkId: string;
  fromId: string;
  toId: string;
  /** 0..1 progress from fromId to toId */
  t: number;
  speed: number;
  amount: number;
  /** Optional path hops remaining (node IDs) */
  remainingPath: string[];
  /** For warning relays: origin tree ID */
  originId?: string;
}

export interface ParasiticOrchid {
  id: string;
  x: number;
  y: number;
  radius: number;
  targetLinkId: string | null;
  siphonTimer: number;
  /** 0..1 growth animation */
  growth: number;
  /** Number of taps/prunes left to uproot (1 = instant prune for crisp feel) */
  hp: number;
}

export interface AcidPocket {
  id: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  pulsePhase: number;
}

export interface FloatingCallout {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  bestScore: number;
  biomass: number;
  canopyHealth: number;
  seasonIndex: number;
  seasonName: string;
  activeEvent: SeasonEventKind;
  eventTimer: number;
  mode: ToolMode;
  nodeCount: number;
  linkCount: number;
  orchidCount: number;
  endless: boolean;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  setMode(mode: ToolMode): void;
  spawnOrchidNow(): void;
  triggerEventNow(kind: SeasonEventKind): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
