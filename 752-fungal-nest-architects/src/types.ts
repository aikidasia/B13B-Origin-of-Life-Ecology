export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type CasteId = 'cutters' | 'guards' | 'gardeners' | 'trash';

export type ChamberType = 'brood' | 'garden' | 'waste';

export type ToolMode = 'inspect' | 'shaft' | 'garden' | 'waste';

export interface Chamber {
  id: string;
  name: string;
  type: ChamberType;
  x: number;
  y: number;
  rx: number;
  ry: number;
  fungus: number;      // 0..100 (for garden chambers)
  compost: number;     // 0..100 (raw chewed leaves awaiting conversion)
  co2: number;         // 0..100
  waste: number;       // 0..100 (spent compost in gardens, or fill in waste vaults)
  mold: number;        // 0..100 (Escovopsis infection level)
  airflow: number;     // 0..1 computed ventilation strength
  hasShaft: boolean;
  bioGlowTimer: number; // visual flash when gardeners apply antibiotic bacteria
}

export interface Tunnel {
  id: string;
  fromId: string; // chamber id or 'surface'
  toId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface AirShaft {
  id: string;
  chamberId: string;
  x1: number; // chamber top
  y1: number;
  x2: number; // surface turret
  y2: number;
  strength: number;
}

export type AntCargo = 'none' | 'leaf' | 'waste' | 'mold';

export interface AntAgent {
  id: number;
  caste: CasteId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number; // 1 right, -1 left
  cargo: AntCargo;
  targetChamberId: string | null;
  state: 'to_surface' | 'harvesting' | 'to_garden' | 'tending' | 'to_waste' | 'patrol' | 'to_brood';
  stateTimer: number;
  waypoints: Array<{ x: number; y: number }>;
  bioAuraTimer: number;
}

export interface PhoridFly {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  targetX: number;
  targetY: number;
  harassTimer: number;
}

export interface SimEvent {
  type: 'toast' | 'sfx' | 'particles';
  message?: string;
  tone?: 'info' | 'warn' | 'good';
  sfx?: 'dig' | 'snip' | 'chirp' | 'bio' | 'mold' | 'swat' | 'hatch' | 'click' | 'victory' | 'gameover';
  x?: number;
  y?: number;
  color?: number;
  count?: number;
}

export interface ColonySnapshot {
  screen: ScreenState;
  score: number;
  highScore: number;
  elapsedSeconds: number;
  biomass: number;
  totalAnts: number;
  targetAnts: number;
  thrivingGardens: number;
  targetGardens: number;
  avgCo2: number;
  maxMold: number;
  shaftsDug: number;
  moldPurged: number;
  fliesSwatted: number;
  castes: Record<CasteId, number>;
  selectedChamberId: string | null;
  toolMode: ToolMode;
  simSpeed: 1 | 2;
  endlessMode: boolean;
  lossReason: string;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    player: { x: number; y: number };
    ants: number;
    biomass: number;
    avgCo2: number;
    maxMold: number;
    thrivingGardens: number;
    chambers: number;
    shafts: number;
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  allocateCaste(caste: CasteId, delta: number): boolean;
  digAirShaft(chamberId?: string): boolean;
  digChamber(type: 'garden' | 'waste', x: number, y: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
