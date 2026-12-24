export type ScreenState = 'title' | 'playing' | 'gameover';

export type ShockType = 'desiccation' | 'freeze' | 'uv';

export type CyclePhase = 'calm' | 'warning' | 'shock' | 'recovery';

export type TardigradeState = 'active' | 'entering_tun' | 'tun' | 'rehydrating';

export type TardigradeVariant = 'coral' | 'lavender';

export interface HudSnapshot {
  screen: ScreenState;
  water: number;
  moss: number;
  population: number;
  activeCount: number;
  tunCount: number;
  maxPopulation: number;
  cycle: number;
  score: number;
  phase: CyclePhase;
  nextShock: ShockType;
  phaseTimeLeft: number;
  phaseDuration: number;
  dsupLevel: number;
  mossCount: number;
  peakPopulation: number;
  bestCycles: number;
  bestScore: number;
  allTunned: boolean;
  costs: {
    hatch: { water: number; moss: number; canAfford: boolean; atCap: boolean };
    moss: { water: number; moss: number; canAfford: boolean; atCap: boolean };
    dsup: { water: number; moss: number; canAfford: boolean; atMax: boolean };
  };
}

export interface SavedRecords {
  schemaVersion: number;
  bestCycles: number;
  bestScore: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    cycle: number;
    water: number;
    moss: number;
    phase: CyclePhase;
    nextShock: ShockType;
    dsupLevel: number;
    mossCount: number;
    player: {
      activeCount: number;
      tunCount: number;
      total: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  toggleAllTun(): void;
  startGame(): void;
  restartGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
