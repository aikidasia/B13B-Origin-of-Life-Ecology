export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export type AntCaste = 'worker' | 'major' | 'spitter';

export type AntState = 'forage' | 'return' | 'bridging' | 'sphere';

export interface Ant {
  id: number;
  x: number;
  y: number;
  angle: number;
  caste: AntCaste;
  state: AntState;
  hp: number;
  maxHp: number;
  carrying: number; // biomass amount carried
  stamina: number; // 0..1, drained by ant mills
  turnAccum: number; // smoothed signed angular turn for ant mill detection
  attackCooldown: number;
  bridgeCell: number; // grid index if bridging, else -1
  sphereAnchorX: number;
  sphereAnchorY: number;
  sphereAngle: number;
  legPhase: number;
}

export type PreyType = 'beetle' | 'arachnid' | 'scorpion';

export interface Prey {
  id: number;
  type: PreyType;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  angle: number;
  hp: number;
  maxHp: number;
  radius: number;
  speed: number;
  biomassYield: number;
  dominanceValue: number;
  strikeCooldown: number;
  telegraphTimer: number; // > 0 means winding up heavy strike
  telegraphDuration: number;
  strikeRadius: number;
  strikeDamage: number;
  hitFlash: number;
  acidMeltTimer: number;
  wigglePhase: number;
}

export interface BiomassNode {
  id: number;
  x: number;
  y: number;
  amount: number;
  maxAmount: number;
  radius: number;
  regrowTimer: number;
}

export interface AcidGlob {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  life: number;
  maxLife: number;
  damage: number;
}

export interface ShockwaveVfx {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
  age: number;
  duration: number;
}

export interface AntMillVortex {
  x: number;
  y: number;
  radius: number;
  intensity: number; // 0..1
  age: number;
  trappedCount: number;
}

export interface PheromonePulse {
  x: number;
  y: number;
  age: number;
  duration: number;
  kind: 'attract' | 'disrupt';
}

export interface SwarmParams {
  evaporationRate: number;    // 0.05 .. 1.00
  branchingThreshold: number; // 0.05 .. 1.00
  bridgeRatio: number;        // 0.00 .. 0.45
}

export interface UpgradesState {
  nestLevel: number;       // 1 .. 5
  hyperGait: boolean;      // Chemical formula 1: faster marching
  longWaveScent: boolean;  // Chemical formula 2: 2x sensor range
  gyroCompass: boolean;    // Chemical formula 3: ant mill resistance
}

export interface HudSnapshot {
  screen: GameScreen;
  population: number;
  maxPopulation: number;
  workers: number;
  majors: number;
  spitters: number;
  bridgingCount: number;
  biomass: number;
  nestLevel: number;
  nestUpgradeCost: number | null;
  dominance: number; // 0..100
  preyDefeated: number;
  antMillRisk: number; // 0..1
  antMillActive: boolean;
  armorSphereActive: boolean;
  armorSphereRemaining: number;
  armorSphereCooldown: number;
  upgrades: UpgradesState;
  params: SwarmParams;
  endlessMode: boolean;
  elapsedSeconds: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    biomass: number;
    population: number;
    nestLevel: number;
    dominance: number;
    antMillActive: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
  setParams(partial: Partial<SwarmParams>): void;
  triggerArmorSphere(): boolean;
  buyUpgrade(kind: 'nest' | 'speed' | 'scent' | 'gyro' | 'major' | 'spitter'): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
