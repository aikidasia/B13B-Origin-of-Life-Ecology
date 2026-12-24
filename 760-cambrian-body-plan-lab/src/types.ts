export type GameScreen = 'title' | 'lab' | 'playing' | 'milestone' | 'gameover';

export type TraitId = 'eyes' | 'shell' | 'limbs' | 'fins';

export type MutationId = 'metabolicExpansion' | 'inkPotency';

export interface BodyPlanConfig {
  eyes: number;   // 0..3
  shell: number;  // 0..3
  limbs: number;  // 0..3
  fins: number;   // 0..3
}

export interface SaveData {
  schemaVersion: number;
  dnaBank: number;
  unlockedTiers: BodyPlanConfig;
  equipped: BodyPlanConfig;
  mutations: {
    metabolicExpansion: number; // 0..3 (+20 budget each)
    inkPotency: number;         // 0..3 (+radius & duration)
  };
  highScore: number;
  bestTimeSec: number;
  bestEpochIndex: number;
}

export interface TraitDef {
  id: TraitId;
  name: string;
  shortDesc: string;
  tierEnergyCost: [number, number, number, number]; // Tier 0..3
  unlockDnaCost: [number, number, number, number];  // Cost to unlock Tier 0..3
  accentColor: string;
}

export interface MutationDef {
  id: MutationId;
  name: string;
  desc: string;
  maxLevel: number;
  dnaCosts: number[];
}

export interface OrganismStats {
  maxHp: number;
  maxEnergy: number;
  budgetUsed: number;
  budgetMax: number;
  armorReduction: number;     // 0..0.45 passive DR
  tuckDamageReduction: number;// 0.35..0.90 DR when tucked
  moveSpeed: number;          // px/s
  turnRate: number;           // rad/s
  visionZoom: number;         // camera zoom (lower = wider view)
  radarRange: number;         // predator warning indicator radius
  passiveDrainPerSec: number;
  moveDrainPerSec: number;
  inkCost: number;
  inkCooldown: number;
  inkRadius: number;
  inkDuration: number;
  hasShell: boolean;
}

export interface EpochDef {
  index: number;
  name: string;
  shortName: string;
  startTimeSec: number;
  subtitle: string;
  dnaBonus: number;
}

export interface RunSummary {
  victory: boolean;
  epochName: string;
  survivalSec: number;
  dnaEarned: number;
  score: number;
  bestTimeSec: number;
}

export interface HudSnapshot {
  epochName: string;
  epochIndex: number;
  survivalSec: number;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  dnaRun: number;
  score: number;
  inkCooldownRatio: number; // 0 = ready, 1 = just cast
  inkReady: boolean;
  tucked: boolean;
  hasShell: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    hp: number;
    maxHp: number;
    energy: number;
    maxEnergy: number;
    dnaBank: number;
    dnaRun: number;
    epochIndex: number;
    epochName: string;
    survivalSec: number;
    tucked: boolean;
    player: { x: number; y: number; vx: number; vy: number };
    enemiesCount: number;
    equipped: BodyPlanConfig;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  openLab(): void;
  startDive(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
