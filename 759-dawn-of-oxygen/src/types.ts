export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type MicrobeType = 'cyanobacteria' | 'methanogen' | 'iron_oxidizer' | 'aerobe';

export type ToolId =
  | 'cyanobacteria'
  | 'methanogen'
  | 'iron_oxidizer'
  | 'aerobe'
  | 'symbiosis'
  | 'nurture'
  | 'cull';

export type MutationId =
  | 'o2_tolerance'
  | 'symbiotic_membrane'
  | 'cryo_adaptation'
  | 'aerobic_respiration';

export type EventKind = 'tectonic_rift' | 'seabed_thaw';

export interface MicrobeConfig {
  id: MicrobeType;
  name: string;
  shortName: string;
  cost: number;
  role: string;
  color: number;
  hex: string;
  accentHex: string;
  radius: number;
  o2Rate: number;      // O2 units/sec produced (negative = consumed)
  ch4Rate: number;     // CH4 units/sec produced
  feBuffer: number;    // Extra O2 scrubbing via Fe oxidation
  energyRate: number;  // Bio-Energy/sec
  o2Sensitivity: number; // Damage multiplier under high free O2
  requiresMutation?: MutationId;
}

export interface MutationConfig {
  id: MutationId;
  name: string;
  shortName: string;
  cost: number;
  minO2?: number;
  description: string;
}

export interface Colony {
  id: number;
  type: MicrobeType;
  x: number; // Normalized 0..1 world X (mapped to ocean playfield)
  y: number; // Normalized 0..1 world Y
  vx: number;
  vy: number;
  health: number; // 0..100
  maxHealth: number;
  age: number;
  phase: number; // Animation phase
  stressO2: number; // 0..1 visual indicator
  stressCold: number; // 0..1 visual indicator
  warmedByRift: boolean;
  symbioticO2Resist: boolean;
  symbioticColdResist: boolean;
  symbioticEnergyBoost: boolean;
  pulseFlash: number; // 0..1 hit/nurture flash
}

export interface SymbiosisLink {
  id: number;
  aId: number;
  bId: number;
  age: number;
  strength: number; // 0..1
}

export interface WorldEvent {
  id: number;
  kind: EventKind;
  x: number; // Normalized 0..1
  y: number; // Normalized 0..1
  radius: number; // Normalized
  duration: number;
  remaining: number;
  intensity: number;
}

export interface ActiveToast {
  id: number;
  title: string;
  detail: string;
  tone: 'info' | 'warm' | 'cold' | 'good' | 'danger';
  remaining: number;
}

export interface SimStats {
  coloniesPlaced: number;
  coloniesLost: number;
  linksFormed: number;
  riftsSurvived: number;
  thawsTriggered: number;
  peakO2: number;
  lowestTemp: number;
  elapsedSeconds: number;
}

export interface SimSnapshot {
  screen: ScreenState;
  paused: boolean;
  speed: 1 | 2;
  score: number;
  lives: number;
  eraMa: number; // 2450 -> 2100 Ma
  o2: number; // 0..100%
  ironSink: number; // 0..100%
  methane: number; // 0..100%
  temperatureC: number; // -35..+38 C
  freezeLevel: number; // 0..1 (Snowball Earth frost severity)
  aerobicProgress: number; // 0..100% (Win meter)
  energy: number;
  maxEnergy: number;
  energyRate: number;
  colonyCount: number;
  aerobeCount: number;
  linkCount: number;
  unlockedMutations: MutationId[];
  selectedTool: ToolId;
  selectedColonyId: number | null;
  activeToast: ActiveToast | null;
  snowballActive: boolean;
  lossReason: string;
  stats: SimStats;
  player: {
    energy: number;
    colonies: number;
    aerobes: number;
    mutations: number;
  };
}

export const MICROBE_CONFIGS: Record<MicrobeType, MicrobeConfig> = {
  cyanobacteria: {
    id: 'cyanobacteria',
    name: 'Cyanobacteria',
    shortName: 'Cyano',
    cost: 15,
    role: 'Photosynthesizes sunlight to vent O2 & generate Bio-Energy.',
    color: 0x19e6a8,
    hex: '#19e6a8',
    accentHex: '#a7ffeb',
    radius: 20,
    o2Rate: 1.55,
    ch4Rate: 0,
    feBuffer: 0,
    energyRate: 1.55,
    o2Sensitivity: 0.05,
  },
  methanogen: {
    id: 'methanogen',
    name: 'Methanogen',
    shortName: 'Methano',
    cost: 15,
    role: 'Produces CH4 greenhouse gas to keep Earth warm. Vulnerable to high O2.',
    color: 0xd97bff,
    hex: '#d97bff',
    accentHex: '#ffd166',
    radius: 19,
    o2Rate: 0,
    ch4Rate: 2.1,
    feBuffer: 0,
    energyRate: 1.15,
    o2Sensitivity: 1.0,
  },
  iron_oxidizer: {
    id: 'iron_oxidizer',
    name: 'Iron-Oxidizer',
    shortName: 'Fe-Sink',
    cost: 20,
    role: 'Binds free O2 with dissolved Iron, buffering O2 spikes & stabilizing rust.',
    color: 0xff8c42,
    hex: '#ff8c42',
    accentHex: '#ffd399',
    radius: 21,
    o2Rate: -0.9,
    ch4Rate: 0.15,
    feBuffer: 1.1,
    energyRate: 0.9,
    o2Sensitivity: 0.18,
  },
  aerobe: {
    id: 'aerobe',
    name: 'Aerobic Protist',
    shortName: 'Aerobe',
    cost: 25,
    role: 'Harnesses O2 for high energy & drives the Aerobic Biosphere victory.',
    color: 0x38d6ff,
    hex: '#38d6ff',
    accentHex: '#e0faff',
    radius: 22,
    o2Rate: -0.55,
    ch4Rate: 0.25,
    feBuffer: 0,
    energyRate: 2.25,
    o2Sensitivity: 0,
    requiresMutation: 'aerobic_respiration',
  },
};

export const MUTATION_CONFIGS: MutationConfig[] = [
  {
    id: 'o2_tolerance',
    name: 'O2 Tolerance',
    shortName: 'O2 Tol.',
    cost: 40,
    description: 'Anaerobes & Methanogens gain +55% resistance to Oxygen toxicity.',
  },
  {
    id: 'symbiotic_membrane',
    name: 'Symbiotic Membrane',
    shortName: 'Symb.+',
    cost: 45,
    description: '+40% pairing range, 2 links per colony, and +25% paired vigor.',
  },
  {
    id: 'cryo_adaptation',
    name: 'Cryo-Adaptation',
    shortName: 'Cryo',
    cost: 50,
    description: 'Halves Snowball Earth metabolic slowdown and glacial cold damage.',
  },
  {
    id: 'aerobic_respiration',
    name: 'Aerobic Respiration',
    shortName: 'Aerobic',
    cost: 60,
    minO2: 18,
    description: 'Requires 18% O2. Unlocks Aerobic Protists to win the Oxidation Event.',
  },
];

export interface GameHandle {
  state: SimSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
  selectTool(tool: ToolId): void;
  placeColony(type: MicrobeType, nx: number, ny: number): boolean;
  buyMutation(id: MutationId): boolean;
  setSpeed(speed: 1 | 2): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
