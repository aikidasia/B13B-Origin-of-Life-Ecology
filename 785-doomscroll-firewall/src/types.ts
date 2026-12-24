export type GameScreen = 'title' | 'playing' | 'upgrade' | 'gameover';

export type AlertCategory = 'curiosity' | 'outrage';

export type UpgradeId =
  | 'deep_focus_booster'
  | 'curiosity_beacon'
  | 'smart_filter_autoblocker';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  shortName: string;
  tag: string;
  description: string;
}

export interface CardTemplate {
  category: AlertCategory;
  title: string;
  source: string;
  /** Optional disguised calm headline used for Algorithm Mutation traps */
  disguiseTitle?: string;
  disguiseSource?: string;
}

export interface UpgradeLevels {
  deep_focus_booster: number;
  curiosity_beacon: number;
  smart_filter_autoblocker: number;
}

export interface RunStats {
  score: number;
  highScore: number;
  bestRound: number;
  round: number;
  timeRemaining: number;
  focus: number;
  maxFocus: number;
  combo: number;
  maxCombo: number;
  shieldCharge: number; // 0..100
  trapsBlocked: number;
  curiosityAccepted: number;
  trapsMissed: number;
  wrongBlocks: number;
  surgeActive: boolean;
  mutationActive: boolean;
  upgrades: UpgradeLevels;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    focus: number;
    round: number;
    combo: number;
    timeRemaining: number;
    shieldCharge: number;
    activeCards: number;
    surgeActive: boolean;
    mutationActive: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  acceptLead(): boolean;
  blockLead(): boolean;
  triggerShield(): boolean;
  chooseUpgrade(id: UpgradeId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
