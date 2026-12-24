export type PropulsionType = 'scallop' | 'whip' | 'corkscrew';

export type FluidZoneId = 'water' | 'glycerol' | 'honey';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface FluidZoneDef {
  id: FluidZoneId;
  name: string;
  reynolds: number;
  reLabel: string;
  dragCoeff: number;
  inertiaFactor: number;
  streamSpeed: number;
  streamDensity: number;
  bgColor: number;
  tintHex: string;
  lineColor: number;
  accentColor: number;
}

export interface ZoneBand {
  xStart: number;
  xEnd: number;
  zone: FluidZoneDef;
}

export interface DebrisParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  spin: number;
  sides: number;
  vertices: { x: number; y: number }[];
  alive: boolean;
  dissolve: number; // 0 = solid, >0 fading out after chemical reaction
}

export interface TargetCluster {
  id: number;
  x: number;
  y: number;
  radius: number;
  blastRadius: number;
  phase: number;
  collected: boolean;
  nodes: { ox: number; oy: number; r: number }[];
}

export interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

export interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

export interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface SwimmerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  propulsion: PropulsionType;
  phase: number;
  thrusting: boolean;
  thrustDirX: number;
  thrustDirY: number;
  integrity: number; // 0..100
  invulnTimer: number;
  scallopLockTimer: number;
  swapRipple: number; // 0..1 visual pulse on engine swap
  trail: { x: number; y: number; alpha: number; color: number }[];
}

export interface HudSnapshot {
  screen: GameScreen;
  score: number;
  stage: number;
  stageName: string;
  clustersCollected: number;
  clustersTotal: number;
  catalystsTotal: number;
  integrity: number;
  propulsion: PropulsionType;
  zoneId: FluidZoneId;
  zoneName: string;
  zoneTintHex: string;
  reLabel: string;
  speedMicrons: number;
  speedRatio: number;
  physicsNote: string;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    stage: number;
    propulsion: PropulsionType;
    zone: FluidZoneId;
    reynolds: number;
    clustersRemaining: number;
    debrisCount: number;
    player: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      integrity: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setPropulsion(type: PropulsionType): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
