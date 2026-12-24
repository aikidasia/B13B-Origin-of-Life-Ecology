export const DIR_N = 1;
export const DIR_E = 2;
export const DIR_S = 4;
export const DIR_W = 8;

export const GRID_COLS = 9;
export const GRID_ROWS = 7;

export type CellKind =
  | 'empty'
  | 'wire'
  | 'storm'
  | 'ground'
  | 'observatory'
  | 'car'
  | 'airplane'
  | 'rod';

export type ToolMode = 'wire' | 'rod' | 'vent' | 'erase';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface GridCoord {
  col: number;
  row: number;
}

export interface GridCell {
  col: number;
  row: number;
  kind: CellKind;
  /** Bitmask of DIR_N | DIR_E | DIR_S | DIR_W for wire connections */
  mask: number;
  /** Storm updraft charge 0..100 */
  charge: number;
  /** Storm charge buildup per second */
  chargeRate: number;
  /** Wire thermal/voltage overload 0..120 */
  overload: number;
  /** Cooldown before this storm cell can be vented again */
  ventCooldown: number;
  /** Remaining interception charges on a lightning rod */
  rodCharges: number;
  /** True if storm cell currently has a valid path to ground/rod */
  hasGroundedPath: boolean;
  /** True if wire is currently part of an active grounded storm path */
  energized: boolean;
  /** True if car/airplane is currently shielded by an adjacent energized Faraday path */
  faradayShielded: boolean;
  /** Visual glow timer (seconds) */
  flashTimer: number;
  /** Visual damage tint timer (seconds) */
  damageTimer: number;
}

export interface SimEvent {
  type:
    | 'discharge'
    | 'faraday'
    | 'surge'
    | 'lockout'
    | 'intercept'
    | 'damage'
    | 'waveClear'
    | 'gameover'
    | 'vent'
    | 'place'
    | 'rotate'
    | 'rod'
    | 'erase';
  col?: number;
  row?: number;
  path?: GridCoord[];
  target?: GridCoord;
  value?: number;
  label?: string;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  wave: number;
  waveDischarges: number;
  waveTarget: number;
  score: number;
  integrity: number;
  surgeMeter: number;
  lockoutTimer: number;
  rodsAvailable: number;
  selectedTool: ToolMode;
  groundedCount: number;
  faradayCount: number;
  readyDischarges: number;
  lives: number;
  player: { col: number; row: number };
}

export interface PersistedRecords {
  highScore: number;
  bestWave: number;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  selectTool(tool: ToolMode): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
