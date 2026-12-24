export type StageId = 1 | 2 | 3 | 4;

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type NutrientKey = 'flesh' | 'lipids' | 'sulfides';

export type ToolId =
  | 'hagfish'
  | 'deter'
  | 'osedax'
  | 'bloom'
  | 'mat'
  | 'tubeworm'
  | 'coral'
  | 'current';

export type RatingLabel = 'Thriving' | 'Balanced' | 'Sparse';

export interface StageDefinition {
  id: StageId;
  roman: string;
  name: string;
  shortName: string;
  startYear: number;
  endYear: number;
  yearsPerSec: number;
  whaleFrame: number;
  accentColor: string;
  bannerDesc: string;
  tools: ToolId[];
}

export interface ToolDefinition {
  id: ToolId;
  label: string;
  shortDesc: string;
  costType: NutrientKey | 'free';
  costAmount: number;
  cooldownSec: number;
  hotkey: string;
  placement: 'carcass' | 'sediment' | 'shark_or_any' | 'global';
}

export interface HagfishEntity {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  facingRight: boolean;
  disruptedTimer: number;
  phase: number;
}

export interface SharkEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  facingRight: boolean;
  deterred: boolean;
  deterTimer: number;
  phase: number;
}

export interface OsedaxEntity {
  id: number;
  x: number;
  y: number;
  bloomGlow: number;
  phase: number;
}

export interface MatEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  phase: number;
}

export interface TubewormEntity {
  id: number;
  x: number;
  y: number;
  onMat: boolean;
  phase: number;
}

export interface CoralEntity {
  id: number;
  x: number;
  y: number;
  scale: number;
  phase: number;
}

export interface StageReport {
  stageId: StageId;
  name: string;
  rating: RatingLabel;
  score: number;
  detail: string;
}

export interface GameSnapshot {
  screen: ScreenMode;
  year: number;
  stage: StageId;
  speed: number;
  paused: boolean;
  selectedTool: ToolId;
  carbonSequestered: number;
  ecosystemHealth: number;
  score: number;
  lives: number;
  nutrients: {
    flesh: number;
    lipids: number;
    sulfides: number;
  };
  cooldowns: Record<ToolId, number>;
  counts: {
    hagfish: number;
    sharksActive: number;
    sharksDeterred: number;
    osedax: number;
    blooms: number;
    mats: number;
    tubeworms: number;
    corals: number;
  };
  player: {
    cameraX: number;
    selectedTool: ToolId;
  };
  reports: StageReport[];
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setSpeed(speed: 1 | 2 | 4): void;
  selectTool(tool: ToolId): void;
  startGame(): void;
  restartGame(): void;
  triggerActionAt(worldX: number, worldY: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
