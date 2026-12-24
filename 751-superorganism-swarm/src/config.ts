import type { PreyType } from './types';

export const WORLD_W = 1800;
export const WORLD_H = 1200;
export const NEST_X = 900;
export const NEST_Y = 600;

export const CELL_SIZE = 10;
export const GRID_W = WORLD_W / CELL_SIZE; // 180
export const GRID_H = WORLD_H / CELL_SIZE; // 120

export interface StreamDef {
  width: number;
  points: Array<{ x: number; y: number }>;
}

// Two scenic rainforest streams dividing central bivouac clearing from outer prey/biomass territories
export const STREAMS: StreamDef[] = [
  {
    width: 48,
    points: [
      { x: 520, y: -30 },
      { x: 560, y: 240 },
      { x: 495, y: 520 },
      { x: 575, y: 780 },
      { x: 490, y: 1020 },
      { x: 530, y: 1230 },
    ],
  },
  {
    width: 48,
    points: [
      { x: 1270, y: -30 },
      { x: 1235, y: 250 },
      { x: 1315, y: 550 },
      { x: 1225, y: 840 },
      { x: 1300, y: 1060 },
      { x: 1255, y: 1230 },
    ],
  },
];

export interface NestLevelConfig {
  level: number;
  maxPop: number;
  upgradeCost: number | null;
  hatchInterval: number; // seconds per auto-hatched worker
  visualScale: number;
  nestRadius: number;
}

export const NEST_LEVELS: NestLevelConfig[] = [
  { level: 1, maxPop: 180, upgradeCost: 45, hatchInterval: 0.72, visualScale: 0.34, nestRadius: 56 },
  { level: 2, maxPop: 280, upgradeCost: 85, hatchInterval: 0.52, visualScale: 0.40, nestRadius: 66 },
  { level: 3, maxPop: 390, upgradeCost: 135, hatchInterval: 0.38, visualScale: 0.47, nestRadius: 76 },
  { level: 4, maxPop: 520, upgradeCost: 195, hatchInterval: 0.28, visualScale: 0.54, nestRadius: 86 },
  { level: 5, maxPop: 650, upgradeCost: null, hatchInterval: 0.22, visualScale: 0.62, nestRadius: 96 },
];

export const UPGRADE_COSTS = {
  speed: 40,
  scent: 50,
  gyro: 55,
  major: 20,
  spitter: 25,
};

export interface PreyConfig {
  type: PreyType;
  texture: string;
  hp: number;
  radius: number;
  speed: number;
  biomassYield: number;
  dominanceValue: number;
  telegraphDuration: number;
  strikeCooldown: number;
  strikeRadius: number;
  strikeDamage: number;
  displayScale: number;
}

export const PREY_CONFIGS: Record<PreyType, PreyConfig> = {
  beetle: {
    type: 'beetle',
    texture: 'prey_beetle',
    hp: 190,
    radius: 36,
    speed: 28,
    biomassYield: 42,
    dominanceValue: 16,
    telegraphDuration: 1.35,
    strikeCooldown: 5.5,
    strikeRadius: 88,
    strikeDamage: 24,
    displayScale: 0.42,
  },
  arachnid: {
    type: 'arachnid',
    texture: 'prey_arachnid',
    hp: 300,
    radius: 40,
    speed: 42,
    biomassYield: 64,
    dominanceValue: 22,
    telegraphDuration: 1.2,
    strikeCooldown: 4.8,
    strikeRadius: 102,
    strikeDamage: 32,
    displayScale: 0.46,
  },
  scorpion: {
    type: 'scorpion',
    texture: 'prey_scorpion',
    hp: 680,
    radius: 56,
    speed: 32,
    biomassYield: 140,
    dominanceValue: 38,
    telegraphDuration: 1.45,
    strikeCooldown: 4.4,
    strikeRadius: 138,
    strikeDamage: 46,
    displayScale: 0.46,
  },
};

export const INITIAL_BIOMASS_NODES: Array<{ x: number; y: number; amount: number }> = [
  // Inner clearing (accessible right away so colony starts strong)
  { x: 745, y: 410, amount: 42 },
  { x: 1065, y: 780, amount: 42 },
  { x: 960, y: 310, amount: 38 },
  { x: 830, y: 890, amount: 38 },
  // Across west stream
  { x: 280, y: 320, amount: 75 },
  { x: 250, y: 840, amount: 75 },
  { x: 340, y: 580, amount: 65 },
  // Across east stream
  { x: 1520, y: 340, amount: 75 },
  { x: 1540, y: 860, amount: 75 },
  { x: 1465, y: 600, amount: 65 },
];

export const FOLIAGE_DECOR: Array<{ x: number; y: number; scale: number; rot: number }> = [
  { x: 95, y: 100, scale: 0.62, rot: 0.4 },
  { x: 1710, y: 115, scale: 0.68, rot: 1.2 },
  { x: 110, y: 1090, scale: 0.66, rot: 2.1 },
  { x: 1690, y: 1080, scale: 0.64, rot: 0.8 },
  { x: 690, y: 95, scale: 0.52, rot: 1.9 },
  { x: 1100, y: 1110, scale: 0.54, rot: 2.7 },
  { x: 160, y: 610, scale: 0.48, rot: 0.2 },
  { x: 1660, y: 590, scale: 0.50, rot: 1.6 },
  { x: 430, y: 150, scale: 0.42, rot: 2.3 },
  { x: 1380, y: 1030, scale: 0.44, rot: 0.9 },
];

export const ARMOR_SPHERE_DURATION = 5.5;
export const ARMOR_SPHERE_COOLDOWN = 13.0;
