import { CoralSpecies } from './types';

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const MISSION_DURATION_SEC = 120;
export const VICTORY_MIN_HEALTH = 60;
export const DEFEAT_MAX_ALGAE = 95;

export const MAX_ENERGY = 100;
export const STARTING_ENERGY = 65;
export const ENERGY_REGEN_PER_SEC = 6.5;

export const COOL_COST = 22;
export const COOL_DELTA = -0.68;
export const COOL_COOLDOWN = 2.0;

export const PH_COST = 20;
export const PH_DELTA = 0.14;
export const PH_COOLDOWN = 2.2;

export const FISH_COST = 26;
export const MAX_PARROTFISH = 6;
export const FISH_LIFETIME = 36;
export const FISH_COOLDOWN = 1.8;

export const DEBRIS_CLEAR_ENERGY = 18;
export const DEBRIS_CLEAR_SCORE = 55;
export const DEBRIS_BLOCK_RADIUS = 165;
export const MAX_DEBRIS = 4;

export interface PhaseConfig {
  phase: number;
  name: string;
  startElapsed: number;
  targetTemp: number;
  tempDriftRate: number;
  acidificationRate: number;
  algaeGrowthMult: number;
  debrisInterval: number;
  banner: string;
}

export const PHASES: PhaseConfig[] = [
  {
    phase: 1,
    name: 'Thermal Swell',
    startElapsed: 0,
    targetTemp: 1.65,
    tempDriftRate: 0.16,
    acidificationRate: 0.011,
    algaeGrowthMult: 1.0,
    debrisInterval: 17,
    banner: 'Phase 1: Thermal Swell — Keep temperature below +1.2°C!',
  },
  {
    phase: 2,
    name: 'Acidification Surge',
    startElapsed: 40,
    targetTemp: 2.35,
    tempDriftRate: 0.22,
    acidificationRate: 0.018,
    algaeGrowthMult: 1.35,
    debrisInterval: 14,
    banner: 'Phase 2: Acidification Surge — Dose carbonate & clear storm debris!',
  },
  {
    phase: 3,
    name: 'Peak Heatwave',
    startElapsed: 80,
    targetTemp: 3.05,
    tempDriftRate: 0.28,
    acidificationRate: 0.023,
    algaeGrowthMult: 1.65,
    debrisInterval: 12,
    banner: 'Phase 3: Peak Marine Heatwave — Hold the reef symbiosis until calm returns!',
  },
];

export interface CoralPlacement {
  species: CoralSpecies;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

// Organic arrangement across the central rocky reef plateau (world 1280x720)
export const CORAL_PLACEMENTS: CoralPlacement[] = [
  { species: 'branching', x: 425, y: 245, scale: 0.44, rotation: -0.15 },
  { species: 'brain',     x: 635, y: 215, scale: 0.42, rotation: 0.2 },
  { species: 'table',     x: 845, y: 250, scale: 0.46, rotation: 0.12 },
  { species: 'table',     x: 345, y: 385, scale: 0.45, rotation: -0.3 },
  { species: 'branching', x: 545, y: 355, scale: 0.48, rotation: 0.35 },
  { species: 'brain',     x: 745, y: 365, scale: 0.45, rotation: -0.22 },
  { species: 'branching', x: 930, y: 390, scale: 0.43, rotation: 0.45 },
  { species: 'brain',     x: 475, y: 495, scale: 0.43, rotation: 0.1 },
  { species: 'table',     x: 765, y: 500, scale: 0.47, rotation: -0.18 },
];

export const DEBRIS_SLOTS: Array<{ x: number; y: number }> = [
  { x: 455, y: 295 },
  { x: 795, y: 295 },
  { x: 415, y: 445 },
  { x: 855, y: 445 },
  { x: 640, y: 345 },
  { x: 625, y: 480 },
];
