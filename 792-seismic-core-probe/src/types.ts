export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';

export type LayerId =
  | 'surface'
  | 'crust'
  | 'upper_mantle'
  | 'lower_mantle'
  | 'outer_core'
  | 'inner_core';

export interface LayerDef {
  id: LayerId;
  name: string;
  shortName: string;
  yStart: number;
  yEnd: number;
  depthStartKm: number;
  depthEndKm: number;
  colorTop: number;
  colorBottom: number;
  accentColor: number;
  ambientHeatPerSec: number;
  pWaveSpeed: number;
  sWaveSpeed: number;
  blocksSWaves: boolean;
  refractionIndex: number;
  subtitle: string;
}

export type UpgradeId = 'cooling' | 'pulse' | 'hull' | 'engine';

export interface UpgradeLevels {
  cooling: number;
  pulse: number;
  hull: number;
  engine: number;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  desc: string;
  maxLevel: number;
  costs: number[];
}

export interface ProbeStats {
  maxHull: number;
  maxHeat: number;
  coolingRate: number;
  pulseRange: number;
  pulsePower: number;
  pulseCooldown: number;
  moveSpeed: number;
}

export interface ScanNodeState {
  id: string;
  layerId: LayerId;
  x: number;
  y: number;
  label: string;
  dataValue: number;
  scanned: boolean;
  scanProgress: number; // 0..1
  kind: 'geode' | 'fault' | 'plume' | 'shadow_marker' | 'crystal';
}

export interface DensityAnomalyState {
  id: string;
  x: number;
  y: number;
  radius: number;
  refractionStrength: number;
  discovered: boolean;
  dataValue: number;
}

export interface MagmaPocketState {
  id: string;
  x: number;
  y: number;
  radius: number;
  heatRate: number;
  phase: number;
}

export interface TectonicPlateState {
  id: string;
  y: number;
  x: number;
  minX: number;
  maxX: number;
  width: number;
  height: number;
  speed: number;
  dir: number;
  color: number;
}

export interface RockBarrierState {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  destroyed: boolean;
  radius: number;
}

export interface CoolantPodState {
  id: string;
  x: number;
  y: number;
  collected: boolean;
  respawnTimer: number;
}

export interface SaveData {
  schemaVersion: number;
  bankedData: number;
  maxDepthKm: number;
  upgrades: UpgradeLevels;
  scannedIds: string[];
  discoveredAnomalyIds: string[];
  shadowZoneDiscovered: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  depthKm: number;
  maxDepthKm: number;
  layerId: LayerId;
  layerName: string;
  hull: number;
  maxHull: number;
  heat: number;
  maxHeat: number;
  bankedData: number;
  carriedData: number;
  mapPercent: number;
  scannedCount: number;
  totalScanCount: number;
  reeling: boolean;
  docked: boolean;
  upgradesOpen: boolean;
  upgrades: UpgradeLevels;
  player: { x: number; y: number; vx: number; vy: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewRun(): void;
  triggerPulse(heavy?: boolean): void;
  toggleReel(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
