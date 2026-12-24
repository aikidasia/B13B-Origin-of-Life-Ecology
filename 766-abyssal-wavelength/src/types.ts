export type ScreenState = 'title' | 'playing' | 'paused' | 'gameover' | 'victory';

export type WavelengthMode = 'blue' | 'drift' | 'red';

export type CreatureKind =
  | 'lanternfish'
  | 'hatchetfish'
  | 'viperfish'
  | 'siphonophore'
  | 'squid';

export type PickupKind = 'plankton' | 'bio_gel';

export interface OceanZoneConfig {
  id: string;
  name: string;
  minDepth: number;
  maxDepth: number;
  bgTint: number;
  ambientAlpha: number;
  sunRaysAlpha: number;
  pressureFactor: number;
  scrollSpeed: number;
  descentRate: number;
}

export interface SaveRecord {
  bestDepth: number;
  bestScore: number;
  victories: number;
}

export interface PlayerPublicState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  wavelengthNm: number;
  mode: WavelengthMode;
  lipid: number;
  energy: number;
  flashCooldown: number;
  inSquall: boolean;
}

export interface PublicGameState {
  screen: ScreenState;
  depth: number;
  zone: string;
  score: number;
  scans: number;
  lives: number;
  surgeActive: boolean;
  player: PlayerPublicState;
}

export interface GameHandle {
  state: PublicGameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startRun(): void;
  setWavelength(nm: number): void;
  triggerFlash(): void;
  setDepthForTest?(depth: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
