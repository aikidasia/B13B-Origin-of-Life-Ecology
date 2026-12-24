export type TrophicLevel = 'producer' | 'pollinator' | 'herbivore' | 'keystone' | 'invasive';

export type ToolMode = 'inspect' | 'rewild' | 'purge' | 'bridge';

export type TileState = 'healthy' | 'fragmented' | 'wildfire_warn' | 'wildfire';

export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export interface GridTile {
  col: number;
  row: number;
  terrain: 'water' | 'reef' | 'forest' | 'meadow' | 'river' | 'canopy' | 'understory';
  state: TileState;
  stateTimer: number;
  highlightPulse: number;
}

export interface SpeciesTemplate {
  id: string;
  name: string;
  shortName: string;
  trophic: TrophicLevel;
  isKeystone: boolean;
  col: number;
  row: number;
  initialHealth: number;
  description: string;
  mobile: boolean;
}

export interface SpeciesNode extends SpeciesTemplate {
  health: number; // 0..100
  foodSupply: number; // 0..100 computed upstream energy
  starveTimer: number;
  shieldTimer: number;
  pulsePhase: number;
  collapsed: boolean;
  migrating: boolean;
  visualX: number; // interpolated grid col
  visualY: number; // interpolated grid row
}

export interface FoodEdge {
  from: string; // food source / provider species id
  to: string; // consumer / beneficiary species id
  type: 'food' | 'mutualism' | 'keystone_control' | 'invasive_drain';
  strength: number; // 0..1
}

export interface BiomeLevelConfig {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  cols: number;
  rows: number;
  durationSeconds: number;
  collapseThreshold: number; // e.g. 35%
  accentColor: string;
  bgTint: string;
  wildfireInterval: number; // 0 = disabled, >0 = seconds between wildfires
  invasiveInterval: number; // seconds between invasive incursions
  startingRp: number;
  rpRegenRate: number;
  tileTerrains: GridTile['terrain'][][];
  initialFragmented: Array<{ col: number; row: number }>;
  species: SpeciesTemplate[];
  edges: FoodEdge[];
  invasivePool: Array<{
    name: string;
    shortName: string;
    description: string;
  }>;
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
  kind: 'spark' | 'ring' | 'ember' | 'text';
  text?: string;
}

export interface MigrationTrail {
  fromCol: number;
  fromRow: number;
  toCol: number;
  toRow: number;
  color: string;
  progress: number; // 0..1
  speciesName: string;
}

export interface EventBanner {
  text: string;
  tone: 'warn' | 'danger' | 'good';
  timer: number;
}

export interface CascadeHighlight {
  rootId: string;
  directUpstream: Set<string>;
  directDownstream: Set<string>;
  indirectDownstream: Set<string>;
  indirectUpstream: Set<string>;
  highlightedEdges: Set<string>; // "from->to"
}

export interface SimState {
  levelIndex: number;
  level: BiomeLevelConfig;
  tiles: GridTile[][];
  nodes: SpeciesNode[];
  edges: FoodEdge[];
  rp: number;
  maxRp: number;
  elapsed: number;
  biodiversity: number;
  score: number;
  invasivesCleared: number;
  tilesBridged: number;
  rewildsUsed: number;
  migrationsCount: number;
  wildfireTimer: number;
  invasiveTimer: number;
  invasiveCounter: number;
  cascadeWarningCooldown: number;
  particles: Particle[];
  migrationTrails: MigrationTrail[];
  banner: EventBanner | null;
  collapseReason: string;
  screen: GameScreen;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  bestScores: Record<string, number>;
  completedLevels: string[];
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    biodiversity: number;
    rp: number;
    elapsed: number;
    levelIndex: number;
    speed: number;
    tool: ToolMode;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
