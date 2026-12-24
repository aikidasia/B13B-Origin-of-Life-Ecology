export type GameScreen = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

export type NodeKind = 'hub' | 'sugar' | 'protein' | 'nest' | 'native' | 'paved';

export type NativeDefenseType = 'none' | 'territorial' | 'venom' | 'ambush';

export type EvolutionKey = 'shift' | 'mask' | 'resilience';

export interface Vec2 {
  x: number;
  y: number;
}

export interface LandmassDef {
  id: string;
  name: string;
  biome: 'coastal' | 'scrub' | 'forest' | 'valley' | 'steppe' | 'urban';
  points: Vec2[]; // Normalized 0..1000 x 0..600 atlas coordinates
  fill: string;
  stroke: string;
  labelPos: Vec2;
}

export interface NodeDef {
  id: string;
  label: string;
  x: number;
  y: number;
  kind: NodeKind;
  yieldFood: number;
  coverageWeight: number;
  defense: NativeDefenseType;
  defenseStrength: number; // 0..1
  paveCandidate?: boolean;
}

export interface SectorDef {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  targetCoverage: number; // 0..100
  startingFood: number;
  baseTrailRange: number;
  rainInterval: number;
  paveInterval: number;
  endless?: boolean;
  landmasses: LandmassDef[];
  nodes: NodeDef[];
}

export interface AtlasNode extends NodeDef {
  colonized: number; // 0..1 (1 = fully part of supercolony)
  supply: number; // 0..1 supply strength from hub
  skirmishIntensity: number; // 0..1 active skirmish level
  paveWarning: number; // 0 = safe, >0 = countdown seconds until paved
  pulsePhase: number;
  captureFlash: number; // 0..1 visual flash when captured
}

export interface ScentCorridor {
  id: string;
  fromId: string;
  toId: string;
  length: number;
  supply: number; // 0..1 flow strength
  integrity: number; // 0..1 (washes down in rainstorms)
  skirmishing: boolean;
  skirmishPos: number; // 0..1 along corridor
  pulseOffset: number;
  age: number;
}

export interface RainFront {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radiusX: number;
  radiusY: number;
  angle: number;
  life: number;
  maxLife: number;
  intensity: number; // 0..1
}

export interface ClashParticle {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
  radius: number;
}

export interface EvolutionsState {
  shift: number; // 0..3 Cuticular Shift
  mask: number; // 0..3 Pheromone Masking
  resilience: number; // 0..3 Trail Resilience
}

export interface SaveProgress {
  schemaVersion: number;
  clearedSectors: string[];
  bestScores: Record<string, number>;
  selectedSectorId: string;
}

export interface SimEvent {
  type:
    | 'connect'
    | 'disconnect'
    | 'capture'
    | 'skirmish'
    | 'rain_start'
    | 'pave_warn'
    | 'pave_complete'
    | 'evolve'
    | 'victory'
    | 'gameover'
    | 'alert';
  message?: string;
  tone?: 'info' | 'danger' | 'rain';
  x?: number;
  y?: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    modeScreen: GameScreen;
    sectorId: string;
    score: number;
    lives: number;
    food: number;
    coverage: number;
    targetCoverage: number;
    skirmishes: number;
    resistance: number;
    corridors: number;
    evolutions: EvolutionsState;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startSector(sectorId?: string): void;
  connectNodes(fromId: string, toId: string): boolean;
  evolve(key: EvolutionKey): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
