export type RingId = 0 | 1 | 2 | 3;

export type CheckInActionId = 'text' | 'coffee' | 'deep' | 'gather';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface RingConfig {
  id: RingId;
  name: string;
  shortName: string;
  dunbarCapacity: number;
  maxActiveNodes: number;
  radiusRatio: number; // fraction of radar max radius
  color: string;
  glowColor: string;
  orbitSpeed: number; // radians per second
  weeklyDecay: number;
  promoteAt: number | null; // trust needed to move inward
  demoteBelow: number; // trust below which node drifts outward
}

export interface CheckInAction {
  id: CheckInActionId;
  label: string;
  cost: number;
  trustGain: number;
  ringWide: boolean;
  color: string;
  shortcut: string;
}

export interface FriendNode {
  id: number;
  name: string;
  archetype: string;
  ring: RingId;
  visualRadiusRatio: number; // smoothly lerped toward ring.radiusRatio
  angle: number; // current orbital angle in radians
  orbitDir: 1 | -1;
  trust: number; // 0..100
  displayTrust: number; // smoothly lerped for visual arc
  checkedInThisWeek: boolean;
  streak: number; // consecutive weeks nurtured
  bloomCooldown: number; // weeks until can bloom again
  urgentShock: boolean; // true if hit by a rough life event this week
  pulse: number; // transient visual highlight 0..1
  spawnScale: number; // 0..1 entrance animation
}

export interface AmbientDot {
  ring: RingId;
  angle: number;
  radiusJitter: number;
  size: number;
  alpha: number;
}

export interface RippleEffect {
  x: number; // normalized radar coords (-1..1)
  y: number;
  radius: number; // normalized
  maxRadius: number;
  color: string;
  alpha: number;
  lineWidth: number;
  isBloom?: boolean;
}

export interface LinkBeam {
  targetNodeId: number;
  color: string;
  life: number; // 1..0
}

export interface Particle {
  x: number; // normalized radar coords
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface FloatingLabel {
  x: number; // normalized radar coords
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface BannerMessage {
  title: string;
  desc: string;
  tone: 'event' | 'bloom' | 'freeze' | 'info';
  remaining: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  week: number;
  energy: number;
  maxEnergy: number;
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  blooms: number;
  scrollDrift: number; // 0..100
  frozenSeconds: number;
  selectedAction: CheckInActionId;
  hoveredNodeId: number | null;
  focusedNodeId: number | null;
  activeFriends: number;
  averageTrust: number;
  ringCounts: [number, number, number, number];
  gameOverReason: string;
  player: {
    x: number;
    y: number;
    energy: number;
    selectedAction: CheckInActionId;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  selectAction(action: CheckInActionId): void;
  performCheckIn(nodeId: number, action?: CheckInActionId): boolean;
  endWeek(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
