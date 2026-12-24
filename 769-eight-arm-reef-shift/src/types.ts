export type TerrainType = 'sand' | 'brain' | 'staghorn' | 'kelp';

export type ScreenState = 'title' | 'playing' | 'stageclear' | 'gameover' | 'victory';

export interface TerrainPatchDef {
  type: Exclude<TerrainType, 'sand'>;
  x: number;
  y: number;
  radius: number;
  rotation?: number;
}

export interface AnchorRockDef {
  x: number;
  y: number;
  radius: number;
}

export interface TaskDef {
  id: string;
  kind: 'jar' | 'chest';
  x: number;
  y: number;
  duration: number; // seconds to unscrew / pick lock
  label: string;
}

export interface ScorpionfishDef {
  x: number;
  y: number;
  angle: number;
}

export interface EelDef {
  waypoints: Array<{ x: number; y: number }>;
  speed: number;
  visionRange: number;
  visionHalfAngle: number; // radians
}

export interface CurrentZoneDef {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  spawn: { x: number; y: number };
  exit: { x: number; y: number };
  patches: TerrainPatchDef[];
  anchorRocks: AnchorRockDef[];
  tasks: TaskDef[];
  scorpionfish: ScorpionfishDef[];
  eels: EelDef[];
  currents: CurrentZoneDef[];
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  maxLives: number;
  levelIndex: number;
  levelName: string;
  totalLevels: number;
  pearlsCollected: number;
  pearlsTotal: number;
  exitUnlocked: boolean;
  camo: TerrainType;
  underfootTerrain: TerrainType;
  isCamoMatched: boolean;
  stealthDetection: number; // 0..1
  dashCooldown: number;
  inkCooldown: number;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    anchored: boolean;
    activeTasks: number;
  };
  eelsAlerted: number;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setCamo(camo: TerrainType): void;
  triggerDash(): void;
  triggerInk(): void;
  jumpToLevel(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
