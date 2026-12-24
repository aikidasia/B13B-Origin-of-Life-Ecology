import { EventConfig, EventType, SaveRecord, ScienceInsight, ToolConfig, ToolId } from './types';

export const TOOLS: Record<ToolId, ToolConfig> = {
  canopy: {
    id: 'canopy',
    label: 'Canopy',
    hotkey: '1',
    icon: '🍃',
    baseCost: 12,
    costStep: 7,
    maxLevel: 10,
    tooltip: 'Grow lush leaves to absorb more atmospheric CO₂ → builds 95% of wood mass & Bio-Energy.',
  },
  roots: {
    id: 'roots',
    label: 'Roots',
    hotkey: '2',
    icon: '🌱',
    baseCost: 12,
    costStep: 7,
    maxLevel: 10,
    tooltip: 'Expand deep roots to draw groundwater, anchor topsoil against floods, and feed microbes sugars.',
    countersEvent: 'monsoon',
  },
  worms: {
    id: 'worms',
    label: 'Worms',
    hotkey: '3',
    icon: '🪱',
    baseCost: 14,
    costStep: 6,
    maxLevel: 10,
    tooltip: 'Release earthworms to aerate compacted dust, drain monsoon water, and turn leaves into humus.',
    countersEvent: 'monsoon',
  },
  microbes: {
    id: 'microbes',
    label: 'Microbes',
    hotkey: '4',
    icon: '🍄',
    baseCost: 15,
    costStep: 7,
    maxLevel: 10,
    tooltip: 'Inoculate mycorrhizal fungi & compost to lock in dark soil carbon and heal Microbial Blight.',
    countersEvent: 'blight',
  },
  mulch: {
    id: 'mulch',
    label: 'Mulch',
    hotkey: '5',
    icon: '💧',
    baseCost: 10,
    costStep: 5,
    maxLevel: 10,
    tooltip: 'Spread hydrating leaf mulch to lock in moisture during Carbon Droughts & cushion heavy rain.',
    countersEvent: 'drought',
  },
};

export const TOOL_ORDER: ToolId[] = ['canopy', 'roots', 'worms', 'microbes', 'mulch'];

export const EVENTS: Record<EventType, EventConfig> = {
  drought: {
    type: 'drought',
    name: 'Carbon Drought',
    icon: '☀️',
    warningHint: 'Dry winds rising! Spread Water/Mulch & deepen Roots to keep stomata open.',
    activeHint: 'Moisture falling & stomata closing! Use Water/Mulch + Roots to sustain CO₂ intake.',
    durationSec: 17,
    recommendedTools: ['mulch', 'roots'],
  },
  blight: {
    type: 'blight',
    name: 'Microbial Blight',
    icon: '🦠',
    warningHint: 'Fungal blight spores detected! Boost Microbes & Root sugars to protect soil life.',
    activeHint: 'Soil microbes declining! Inoculate Microbes & grow Roots to restore the carbon web.',
    durationSec: 17,
    recommendedTools: ['microbes', 'roots'],
  },
  monsoon: {
    type: 'monsoon',
    name: 'Monsoon Flood',
    icon: '🌧️',
    warningHint: 'Heavy rainstorm incoming! Expand Roots, Earthworms & Mulch to prevent topsoil erosion.',
    activeHint: 'Torrential rain! Strong Roots & Worm tunnels drain water safely into the aquifer.',
    durationSec: 18,
    recommendedTools: ['roots', 'worms', 'mulch'],
  },
};

export const SCIENCE_INSIGHTS: ScienceInsight[] = [
  {
    id: 'air_and_water',
    title: 'Why No Crater?',
    body: '95% of wood mass is sculpted from atmospheric CO₂ and water—not dirt!',
  },
  {
    id: 'worm_sponge',
    title: 'Living Sponge',
    body: 'Earthworm burrows aerate compacted dust so rain soaks in instead of washing topsoil away.',
  },
  {
    id: 'root_exudates',
    title: 'Underground Sugar Trade',
    body: 'Roots pump up to 30% of captured carbon sugars into the soil to feed mycorrhizal microbes.',
  },
  {
    id: 'dark_humus',
    title: 'Carbon Turns Soil Dark',
    body: 'Microbes bind organic matter into stable humus, turning pale dust into dark, fertile loam.',
  },
  {
    id: 'monsoon_shield',
    title: 'Root Armor',
    body: 'Interwoven roots and leaf mulch cushion raindrops and hold topsoil firmly during monsoons.',
  },
];

export const DEFAULT_SAVE: SaveRecord = {
  schemaVersion: 1,
  bestSoilHealthPct: 0,
  maxWoodMassKg: 0,
  fastestWinSec: null,
  restorationsCompleted: 0,
};

export const GRID_COLS = 24;
export const GRID_ROWS = 10;
