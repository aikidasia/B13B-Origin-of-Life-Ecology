export type ScreenState = 'title' | 'playing' | 'roundclear' | 'gameover' | 'victory';
export type PlayPhase = 'voting' | 'landing';
export type SiteGrade = 'OPTIMAL' | 'FAIR' | 'POOR';

export interface CavitySite {
  id: number;
  name: string;
  /** Angle relative to Sun azimuth in radians */
  relativeAngle: number;
  /** Normalized radius on radar (0.35 .. 0.86) */
  distanceNorm: number;
  /** Distance in meters (200 .. 800) */
  distanceMeters: number;
  /** Cavity volume in liters (ideal: 36-46L) */
  volumeL: number;
  /** Dryness percentage (ideal: 85-98%) */
  drynessPct: number;
  /** Overall intrinsic quality score 0..100 */
  qualityScore: number;
  grade: SiteGrade;
  /** Has player decoded this cavity on the polar radar? */
  discovered: boolean;
  /** Current decode lock progress 0..1 */
  decodeProgress: number;
  /** Current quorum vote progress 0..100 */
  quorum: number;
  /** Active amplifier boost timer (seconds) */
  boostTimer: number;
  /** Whether rival scouts aggressively promote this suboptimal site */
  isRivalFavored: boolean;
  /** Current world coordinates (updated on layout/sun drift) */
  worldX: number;
  worldY: number;
}

export interface RoundConfig {
  roundNumber: number;
  title: string;
  duskSeconds: number;
  sunDriftSpeed: number; // rad/sec
  stormInterval: number; // seconds between storm fronts
  stormDuration: number; // seconds each storm lasts
  rivalIntensity: number; // multiplier for rival dance persuasion
  windStrength: number; // landing phase crosswind strength
  cavities: Array<{
    name: string;
    relativeAngleDeg: number;
    distanceNorm: number;
    volumeL: number;
    drynessPct: number;
    isRivalFavored: boolean;
  }>;
}

export interface HudSnapshot {
  screen: ScreenState;
  phase: PlayPhase;
  round: number;
  totalRounds: number;
  duskRemaining: number;
  topQuorum: number;
  swarmCohesion: number;
  score: number;
  bestScore: number;
  stormActive: boolean;
  polarizeActive: boolean;
  polarizeCooldown: number;
  splitActive: boolean;
  discoveredCount: number;
  totalCavities: number;
  bannerText: string;
  bannerMode: 'normal' | 'split' | 'storm' | 'landing';
  telemetryText: string;
  winningSiteGrade?: SiteGrade;
  roundBonus?: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    phase: PlayPhase;
    score: number;
    bestScore: number;
    lives: number;
    round: number;
    duskRemaining: number;
    topQuorum: number;
    discoveredCount: number;
    totalCavities: number;
    stormActive: boolean;
    polarizeActive: boolean;
    splitActive: boolean;
    player: { x: number; y: number; angleDeg: number; radiusNorm: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  triggerPolarize(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
