export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export type ParticleKind = 'phosphorus' | 'iron' | 'mineral' | 'stardust' | 'ash';

export interface Vec2 {
  x: number;
  y: number;
}

export interface DustSource {
  id: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  baseAngle: number;
  activeFromCycle: number;
  emitTimer: number;
  pulse: number;
}

export interface EcosystemZone {
  id: string;
  name: string;
  shortLabel: string;
  kind: 'forest' | 'ocean' | 'cloud';
  x: number;
  y: number;
  radius: number;
  level: number;        // 0..100 current fertility / bloom / hydration
  pulse: number;        // visual pulse 0..1
  activeFromCycle: number;
  waterTemp: number;    // 0..1 for thermal satellite overlay
  bloomCount: number;
}

export interface UrbanCenter {
  id: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  pm25: number;         // 0..100 pollution gauge
  filterLevel: number;  // 1..3
  scrubFlash: number;   // 0..1 visual feedback on scrub
  activeFromCycle: number;
  alertCooldown: number;
}

export interface VolcanoSite {
  id: string;
  name: string;
  x: number;
  y: number;
  activeFromCycle: number;
  state: 'dormant' | 'warning' | 'erupting';
  timer: number;
  eruptDuration: number;
  ashAngle: number;
}

export interface WindNode {
  id: number;
  x: number;
  y: number;
  angle: number;        // radians
  strength: number;     // 0.7..1.4
  radius: number;       // normalized world radius ~0.115
  pulse: number;
}

export interface Particle {
  active: boolean;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  trail: Array<{ x: number; y: number }>;
}

export interface AlgalBloomEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  seed: number;
}

export interface RaincloudEffect {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface StardustMeteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  trail: Array<{ x: number; y: number }>;
}

export interface FloatingCallout {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface PulseRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface CycleConfig {
  cycle: number;
  title: string;
  subtitle: string;
  duration: number;
  dustRate: number;
  volcanoInterval: number;
  stardustInterval: number;
}

export interface SimStats {
  amazonDeliveries: number;
  algalBlooms: number;
  cloudsSeeded: number;
  ashDispersed: number;
  stardustCaptured: number;
  filtersUpgraded: number;
}

export interface HudSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  equilibrium: number;     // 0..100 target win condition
  biosphere: number;       // 0..100
  airQuality: number;      // 0..100
  energy: number;          // 0..100
  maxEnergy: number;
  cycle: number;
  maxCycles: number;
  cycleTitle: string;
  cycleProgress: number;   // 0..1
  nodeCount: number;
  maxNodes: number;
  satelliteView: boolean;
  paused: boolean;
  speed: 1 | 2;
  muted: boolean;
  hintText: string;
  endReason: string;
  stats: SimStats;
  selectedNodeId: number | null;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    equilibrium: number;
    biosphere: number;
    airQuality: number;
    energy: number;
    cycle: number;
    nodeCount: number;
    satelliteView: boolean;
    paused: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  toggleSatellite(): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
