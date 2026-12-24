import type {
  CycleConfig,
  DustSource,
  EcosystemZone,
  UrbanCenter,
  Vec2,
  VolcanoSite,
} from './types';

export interface ContinentPoly {
  name: string;
  labelPos?: Vec2;
  points: Vec2[];
  accent?: 'desert' | 'forest' | 'standard';
}

// Stylized, immediately recognizable planetary vector map in normalized [0..1] x [0..1] coordinates.
// Focused on the Atlantic-Sahara-Amazon-Eurasia-Pacific dust corridors.
export const CONTINENTS: ContinentPoly[] = [
  {
    name: 'NORTH AMERICA',
    labelPos: { x: 0.14, y: 0.25 },
    points: [
      { x: 0.04, y: 0.14 },
      { x: 0.12, y: 0.11 },
      { x: 0.21, y: 0.12 },
      { x: 0.27, y: 0.17 },
      { x: 0.29, y: 0.24 },
      { x: 0.25, y: 0.30 },
      { x: 0.23, y: 0.37 },
      { x: 0.21, y: 0.42 },
      { x: 0.18, y: 0.45 },
      { x: 0.14, y: 0.43 },
      { x: 0.11, y: 0.38 },
      { x: 0.07, y: 0.31 },
      { x: 0.04, y: 0.22 },
    ],
  },
  {
    name: 'GREENLAND',
    points: [
      { x: 0.30, y: 0.08 },
      { x: 0.37, y: 0.07 },
      { x: 0.40, y: 0.13 },
      { x: 0.35, y: 0.18 },
      { x: 0.30, y: 0.15 },
    ],
  },
  {
    name: 'SOUTH AMERICA',
    labelPos: { x: 0.28, y: 0.72 },
    accent: 'forest',
    points: [
      { x: 0.20, y: 0.49 },
      { x: 0.26, y: 0.49 },
      { x: 0.33, y: 0.55 },
      { x: 0.37, y: 0.63 },
      { x: 0.35, y: 0.74 },
      { x: 0.30, y: 0.84 },
      { x: 0.25, y: 0.91 },
      { x: 0.22, y: 0.87 },
      { x: 0.21, y: 0.75 },
      { x: 0.18, y: 0.63 },
      { x: 0.18, y: 0.54 },
    ],
  },
  {
    name: 'EUROPE',
    labelPos: { x: 0.54, y: 0.20 },
    points: [
      { x: 0.46, y: 0.26 },
      { x: 0.48, y: 0.19 },
      { x: 0.53, y: 0.13 },
      { x: 0.60, y: 0.12 },
      { x: 0.64, y: 0.17 },
      { x: 0.63, y: 0.26 },
      { x: 0.58, y: 0.30 },
      { x: 0.52, y: 0.30 },
      { x: 0.46, y: 0.30 },
    ],
  },
  {
    name: 'AFRICA',
    labelPos: { x: 0.55, y: 0.67 },
    accent: 'desert',
    points: [
      { x: 0.45, y: 0.35 },
      { x: 0.52, y: 0.33 },
      { x: 0.60, y: 0.35 },
      { x: 0.65, y: 0.44 },
      { x: 0.67, y: 0.53 },
      { x: 0.63, y: 0.66 },
      { x: 0.59, y: 0.78 },
      { x: 0.54, y: 0.84 },
      { x: 0.50, y: 0.76 },
      { x: 0.49, y: 0.63 },
      { x: 0.45, y: 0.55 },
      { x: 0.43, y: 0.44 },
    ],
  },
  {
    name: 'ASIA',
    labelPos: { x: 0.76, y: 0.24 },
    points: [
      { x: 0.64, y: 0.14 },
      { x: 0.74, y: 0.11 },
      { x: 0.86, y: 0.13 },
      { x: 0.94, y: 0.19 },
      { x: 0.93, y: 0.31 },
      { x: 0.88, y: 0.41 },
      { x: 0.83, y: 0.49 },
      { x: 0.77, y: 0.47 },
      { x: 0.73, y: 0.54 },
      { x: 0.69, y: 0.45 },
      { x: 0.65, y: 0.40 },
      { x: 0.64, y: 0.29 },
    ],
  },
  {
    name: 'JAPAN',
    points: [
      { x: 0.90, y: 0.32 },
      { x: 0.93, y: 0.34 },
      { x: 0.91, y: 0.40 },
      { x: 0.88, y: 0.38 },
    ],
  },
  {
    name: 'AUSTRALIA',
    labelPos: { x: 0.85, y: 0.78 },
    points: [
      { x: 0.79, y: 0.71 },
      { x: 0.87, y: 0.69 },
      { x: 0.92, y: 0.75 },
      { x: 0.90, y: 0.84 },
      { x: 0.83, y: 0.85 },
      { x: 0.78, y: 0.79 },
    ],
  },
];

// Ocean region labels for atmospheric depth
export const OCEAN_LABELS: Array<{ name: string; x: number; y: number }> = [
  { name: 'ATLANTIC OCEAN', x: 0.37, y: 0.30 },
  { name: 'SOUTH ATLANTIC', x: 0.42, y: 0.75 },
  { name: 'INDIAN OCEAN', x: 0.70, y: 0.68 },
  { name: 'PACIFIC', x: 0.95, y: 0.60 },
];

export const CYCLES: CycleConfig[] = [
  {
    cycle: 1,
    title: 'SAHARAN TRADE WINDS',
    subtitle: 'Guide golden phosphorus to the Amazon & iron to the Warm Atlantic',
    duration: 42,
    dustRate: 1.0,
    volcanoInterval: 999,
    stardustInterval: 17,
  },
  {
    cycle: 2,
    title: 'MONSOON & ASH CLASH',
    subtitle: 'Seed rainclouds & deflect or disperse volcanic ash plumes',
    duration: 46,
    dustRate: 1.2,
    volcanoInterval: 17,
    stardustInterval: 14,
  },
  {
    cycle: 3,
    title: 'TRANS-PACIFIC ENGINE',
    subtitle: 'Gobi dust & Pacific Warm Pool active — shield Tokyo & Madrid',
    duration: 48,
    dustRate: 1.4,
    volcanoInterval: 15,
    stardustInterval: 12,
  },
  {
    cycle: 4,
    title: 'PLANETARY EQUILIBRIUM',
    subtitle: 'Sustain global biosphere & clean air to complete the Atlas',
    duration: 50,
    dustRate: 1.55,
    volcanoInterval: 13,
    stardustInterval: 10,
  },
];

export function createInitialDustSources(): DustSource[] {
  return [
    {
      id: 'sahara',
      name: 'SAHARA ENGINE',
      x: 0.53,
      y: 0.45,
      radius: 0.052,
      baseAngle: Math.PI * 0.96, // Blows westward across the Atlantic
      activeFromCycle: 1,
      emitTimer: 0,
      pulse: 0,
    },
    {
      id: 'gobi',
      name: 'GOBI ENGINE',
      x: 0.80,
      y: 0.30,
      radius: 0.044,
      baseAngle: Math.PI * 0.30, // Blows southeast toward Pacific / Tokyo
      activeFromCycle: 3,
      emitTimer: 0,
      pulse: 0,
    },
  ];
}

export function createInitialEcosystems(): EcosystemZone[] {
  return [
    {
      id: 'amazon',
      name: 'Amazon Rainforest',
      shortLabel: 'AMAZON',
      kind: 'forest',
      x: 0.26,
      y: 0.60,
      radius: 0.068,
      level: 58,
      pulse: 0,
      activeFromCycle: 1,
      waterTemp: 0.45,
      bloomCount: 0,
    },
    {
      id: 'atlantic_warm',
      name: 'Warm Atlantic Gyre',
      shortLabel: 'WARM GYRE',
      kind: 'ocean',
      x: 0.39,
      y: 0.50,
      radius: 0.058,
      level: 52,
      pulse: 0,
      activeFromCycle: 1,
      waterTemp: 0.95,
      bloomCount: 0,
    },
    {
      id: 'caribbean_clouds',
      name: 'Trade Cloud Belt',
      shortLabel: 'CLOUD BELT',
      kind: 'cloud',
      x: 0.34,
      y: 0.31,
      radius: 0.054,
      level: 54,
      pulse: 0,
      activeFromCycle: 1,
      waterTemp: 0.62,
      bloomCount: 0,
    },
    {
      id: 'pacific_warm',
      name: 'Indo-Pacific Warm Pool',
      shortLabel: 'WARM POOL',
      kind: 'ocean',
      x: 0.78,
      y: 0.56,
      radius: 0.064,
      level: 60,
      pulse: 0,
      activeFromCycle: 3,
      waterTemp: 0.98,
      bloomCount: 0,
    },
  ];
}

export function createInitialCities(): UrbanCenter[] {
  return [
    {
      id: 'miami',
      name: 'MIAMI',
      x: 0.22,
      y: 0.40,
      radius: 0.036,
      pm25: 10,
      filterLevel: 1,
      scrubFlash: 0,
      activeFromCycle: 1,
      alertCooldown: 0,
    },
    {
      id: 'lagos',
      name: 'LAGOS',
      x: 0.49,
      y: 0.58,
      radius: 0.036,
      pm25: 14,
      filterLevel: 1,
      scrubFlash: 0,
      activeFromCycle: 1,
      alertCooldown: 0,
    },
    {
      id: 'madrid',
      name: 'MADRID',
      x: 0.48,
      y: 0.27,
      radius: 0.036,
      pm25: 8,
      filterLevel: 1,
      scrubFlash: 0,
      activeFromCycle: 2,
      alertCooldown: 0,
    },
    {
      id: 'tokyo',
      name: 'TOKYO',
      x: 0.90,
      y: 0.36,
      radius: 0.036,
      pm25: 8,
      filterLevel: 1,
      scrubFlash: 0,
      activeFromCycle: 3,
      alertCooldown: 0,
    },
  ];
}

export function createInitialVolcanoes(): VolcanoSite[] {
  return [
    {
      id: 'canary',
      name: 'CANARY RIDGE',
      x: 0.43,
      y: 0.39,
      activeFromCycle: 2,
      state: 'dormant',
      timer: 8,
      eruptDuration: 8,
      ashAngle: Math.PI * 0.92,
    },
    {
      id: 'iceland',
      name: 'MID-ATLANTIC RIFT',
      x: 0.41,
      y: 0.19,
      activeFromCycle: 2,
      state: 'dormant',
      timer: 18,
      eruptDuration: 7.5,
      ashAngle: Math.PI * 0.34,
    },
    {
      id: 'ring_of_fire',
      name: 'PACIFIC ARC',
      x: 0.89,
      y: 0.49,
      activeFromCycle: 3,
      state: 'dormant',
      timer: 11,
      eruptDuration: 8,
      ashAngle: -Math.PI * 0.65,
    },
  ];
}

// Baseline global wind vector field (normalized units per second)
export function sampleBaseWind(x: number, y: number): Vec2 {
  // Equatorial Trade Winds (y: 0.32..0.66) blow generally west-southwest across Atlantic
  if (x < 0.66) {
    if (y < 0.32) {
      // Northern Westerlies
      return { x: 0.048, y: 0.012 + Math.sin(x * 9) * 0.01 };
    }
    if (y < 0.68) {
      // Saharan Trade Wind Corridor toward Atlantic & Amazon
      const southBias = x < 0.42 ? 0.024 : 0.014;
      return { x: -0.072, y: southBias + Math.sin(x * 11 + y * 5) * 0.008 };
    }
    // Southern Roaring Forties
    return { x: 0.042, y: -0.008 };
  }
  // Eastern Hemisphere / Asia-Pacific winds (Gobi -> Pacific Warm Pool)
  if (y < 0.45) {
    return { x: 0.044, y: 0.042 };
  }
  return { x: -0.036, y: 0.022 };
}
