export type Direction = 0 | 1 | 2 | 3; // 0=N, 1=E, 2=S, 3=W

export type TileKind =
  | 'EMPTY'
  | 'WALL'
  | 'WINDOW_PORT'
  | 'EVAPORATOR'
  | 'COMPRESSOR'
  | 'SINK_INDOOR'
  | 'SINK_OUTDOOR'
  | 'PIPE_STRAIGHT'
  | 'PIPE_ELBOW'
  | 'PIPE_TEE'
  | 'PIPE_CROSS'
  | 'FRAGILE';

export type FluxType = 'NONE' | 'COOL' | 'HOT';

export type ToolMode = 'ROTATE' | 'SHIELD' | 'WELD';

export type ThermoMode = 'SEALED_FRIDGE' | 'AC_MODE' | 'HEAT_PUMP';

export interface TileBlueprint {
  col: number;
  row: number;
  kind: TileKind;
  rotation?: number; // 0..3 clockwise 90deg steps
  label?: string;
  inPorts?: Direction[];
  outPorts?: Direction[];
  weakened?: boolean;
  hasCoolant?: boolean;
}

export interface LevelConfig {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  mode: ThermoMode;
  cols: number;
  rows: number;
  /** Column index of exterior wall dividing indoor & outdoor, or -1 if sealed room */
  wallCol: number;
  /** Which side of wallCol is outdoor ('RIGHT' | 'LEFT' | 'NONE') */
  outdoorSide: 'RIGHT' | 'LEFT' | 'NONE';
  qCool: number;   // Joules/sec removed at evaporator
  work: number;    // Joules/sec electrical compressor input
  qHot: number;    // Joules/sec exhausted at condenser (qCool + work)
  startTemp: number;
  targetTemp: number;
  outdoorTemp: number;
  shieldsAvailable: number;
  startCoolant: number;
  hint: string;
  findingTitle: string;
  findingText: string;
  tiles: TileBlueprint[];
}

export interface TileRuntime {
  col: number;
  row: number;
  kind: TileKind;
  rotation: number;
  label: string;
  inPorts: Direction[];
  outPorts: Direction[];
  rotatable: boolean;
  weakened: boolean;
  leaking: boolean;
  leakTimer: number;
  welded: boolean;
  hasCoolant: boolean;
  hasShield: boolean;
  integrity: number; // 0..100 for FRAGILE
  dangerActive: boolean;
  flux: FluxType;
  flowDirs: Direction[]; // outgoing active flux directions for arrow drawing
  inFlowDirs: Direction[]; // incoming active flux directions
}

export interface SimState {
  screen: 'title' | 'playing' | 'level_complete' | 'gameover' | 'victory';
  levelIndex: number;
  levelId: number;
  score: number;
  lives: number;
  roomTemp: number;
  targetTemp: number;
  qCoolActive: number;
  workActive: number;
  qHotActive: number;
  netIndoorHeat: number;
  stabilizePct: number;
  circuitConnected: boolean;
  activeLeaks: number;
  coolantCount: number;
  shieldsLeft: number;
  tool: ToolMode;
  player: { x: number; y: number; tool: ToolMode };
}

export interface GameHandle {
  state: SimState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  loadLevel(index: number): void;
  selectTool(tool: ToolMode): void;
  clickTile(col: number, row: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
