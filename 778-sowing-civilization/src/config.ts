import type { BuildingDef, BuildingType, PlotSlot, SeasonName } from './types';

export const WORLD_WIDTH = 2048;
export const WORLD_HEIGHT = 1024;
export const SEASON_DURATION_SEC = 10;

export const SEASONS: SeasonName[] = ['Spring', 'Summer', 'Autumn', 'Winter'];

export const ERA_NAMES: Record<number, string> = {
  1: 'Era I: Early Foraging',
  2: 'Era II: First Granaries',
  3: 'Era III: Village Growth',
  4: 'Era IV: Science & Art',
};

export const BUILDINGS: Record<BuildingType, BuildingDef> = {
  wheat_plot: {
    type: 'wheat_plot',
    name: 'Wheat & Rice Plot',
    shortName: 'Wheat Plot',
    spriteKey: 'wheat_plot',
    cost: 20,
    upgradeCost: 30,
    labor: 4,
    description: 'High calories (+18/szn), narrows diet & adds labor',
    affinityBonus: 'riverbank',
  },
  foraging_grove: {
    type: 'foraging_grove',
    name: 'Foraging Grove',
    shortName: 'Forage Grove',
    spriteKey: 'foraging_grove',
    cost: 15,
    upgradeCost: 24,
    labor: 3,
    description: '+8 Grain/szn, +16 Diet Diversity, eases stress',
    affinityBonus: 'outskirts',
  },
  pottery_kiln: {
    type: 'pottery_kiln',
    name: 'Pottery Kiln',
    shortName: 'Pottery Kiln',
    spriteKey: 'pottery_kiln',
    cost: 30,
    upgradeCost: 42,
    labor: 3,
    description: '+120 Storage, cuts grain spoilage, +6 Diet',
    affinityBonus: 'central',
  },
  irrigation_canal: {
    type: 'irrigation_canal',
    name: 'Irrigation Canal',
    shortName: 'Canal',
    spriteKey: 'irrigation_canal',
    cost: 35,
    upgradeCost: 48,
    labor: 3,
    description: 'Shields 2 farms from Drought & boosts yields +20%',
    affinityBonus: 'riverbank',
  },
  sanitation_well: {
    type: 'sanitation_well',
    name: 'Sanitation Well',
    shortName: 'Clean Well',
    spriteKey: 'sanitation_well',
    cost: 28,
    upgradeCost: 40,
    labor: 2,
    description: '+24 Sanitation to stop crowd-borne disease',
    affinityBonus: 'central',
  },
};

export const HEARTH_POS = { x: 1024, y: 385 };
export const MONUMENT_POS = { x: 1024, y: 195 };

export const HUT_SLOTS: Array<{ x: number; y: number; popThreshold: number }> = [
  { x: 890, y: 418, popThreshold: 10 },
  { x: 1158, y: 418, popThreshold: 18 },
  { x: 950, y: 472, popThreshold: 28 },
  { x: 1098, y: 472, popThreshold: 38 },
  { x: 810, y: 365, popThreshold: 50 },
  { x: 1245, y: 365, popThreshold: 60 },
];

export function createInitialPlots(): PlotSlot[] {
  return [
    // Riverbank fertile plots (north of the winding river)
    { id: 'P1', x: 385, y: 422, affinity: 'riverbank', building: null, level: 1, enrichedSeasons: 0 },
    { id: 'P2', x: 635, y: 515, affinity: 'riverbank', building: 'wheat_plot', level: 1, enrichedSeasons: 0 },
    { id: 'P3', x: 905, y: 580, affinity: 'riverbank', building: null, level: 1, enrichedSeasons: 0 },
    { id: 'P4', x: 1205, y: 585, affinity: 'riverbank', building: null, level: 1, enrichedSeasons: 0 },
    { id: 'P5', x: 1485, y: 622, affinity: 'riverbank', building: null, level: 1, enrichedSeasons: 0 },

    // Central plain plots
    { id: 'P6', x: 660, y: 345, affinity: 'central', building: null, level: 1, enrichedSeasons: 0 },
    { id: 'P7', x: 840, y: 270, affinity: 'central', building: null, level: 1, enrichedSeasons: 0 },
    { id: 'P8', x: 1210, y: 270, affinity: 'central', building: null, level: 1, enrichedSeasons: 0 },
    { id: 'P9', x: 1385, y: 360, affinity: 'central', building: null, level: 1, enrichedSeasons: 0 },
    { id: 'P10', x: 720, y: 432, affinity: 'central', building: null, level: 1, enrichedSeasons: 0 },

    // Outskirts lush foraging groves
    { id: 'P11', x: 375, y: 282, affinity: 'outskirts', building: 'foraging_grove', level: 1, enrichedSeasons: 0 },
    { id: 'P12', x: 1645, y: 315, affinity: 'outskirts', building: null, level: 1, enrichedSeasons: 0 },
    { id: 'P13', x: 1685, y: 495, affinity: 'outskirts', building: null, level: 1, enrichedSeasons: 0 },
  ];
}
