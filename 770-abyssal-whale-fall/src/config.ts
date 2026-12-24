import type { StageDefinition, StageId, ToolDefinition, ToolId } from './types';

export const WORLD_WIDTH = 2200;
export const WORLD_HEIGHT = 900;
export const SEAFLOOR_Y = 690;
export const WHALE_X = 1100;
export const WHALE_Y = SEAFLOOR_Y + 12;
export const WHALE_SPAN_HALF = 285;
export const MAX_YEAR = 50;

export const STAGES: Record<StageId, StageDefinition> = {
  1: {
    id: 1,
    roman: 'I',
    name: 'Mobile Scavengers',
    shortName: 'I. Mobile Scavengers',
    startYear: 0,
    endYear: 2,
    yearsPerSec: 0.085,
    whaleFrame: 0,
    accentColor: '#58e1eb',
    bannerDesc: 'Deploy hagfish to strip soft tissue efficiently. Click patrolling sleeper sharks or pulse sonar to redirect them.',
    tools: ['hagfish', 'deter'],
  },
  2: {
    id: 2,
    roman: 'II',
    name: 'Enrichment Opportunists',
    shortName: 'II. Enrichment Opportunists',
    startYear: 2,
    endYear: 10,
    yearsPerSec: 0.25,
    whaleFrame: 1,
    accentColor: '#f7b955',
    bannerDesc: 'Seed Osedax bone-eating worms along the exposed skeleton, then trigger Osedax Bloom to unlock hidden marrow lipids.',
    tools: ['osedax', 'bloom', 'deter'],
  },
  3: {
    id: 3,
    roman: 'III',
    name: 'Sulfophilic Bacteria Mats',
    shortName: 'III. Sulfophilic Mats',
    startYear: 10,
    endYear: 30,
    yearsPerSec: 0.52,
    whaleFrame: 2,
    accentColor: '#48e5a7',
    bannerDesc: 'Spread glowing bacterial mats across the seafloor sediment to generate hydrogen sulfide and fuel chemosynthetic tubeworms.',
    tools: ['mat', 'tubeworm', 'bloom'],
  },
  4: {
    id: 4,
    roman: 'IV',
    name: 'Bare-Bone Reef',
    shortName: 'IV. Bare-Bone Reef',
    startYear: 30,
    endYear: 50,
    yearsPerSec: 0.56,
    whaleFrame: 3,
    accentColor: '#b497ff',
    bannerDesc: 'Anchor cold-water corals, glass sponges, and crinoids along the weathered skeleton to lock in 50-year carbon sequestration.',
    tools: ['coral', 'current', 'tubeworm'],
  },
};

export const TOOLS: Record<ToolId, ToolDefinition> = {
  hagfish: {
    id: 'hagfish',
    label: 'Deploy Hagfish',
    shortDesc: 'Strips soft tissue into lipids & carbon',
    costType: 'flesh',
    costAmount: 10,
    cooldownSec: 0.25,
    hotkey: '1',
    placement: 'carcass',
  },
  deter: {
    id: 'deter',
    label: 'Sonar Deterrent',
    shortDesc: 'Redirects sleeper sharks away from scavengers',
    costType: 'free',
    costAmount: 0,
    cooldownSec: 2.5,
    hotkey: '2',
    placement: 'shark_or_any',
  },
  osedax: {
    id: 'osedax',
    label: 'Seed Osedax',
    shortDesc: 'Bone-eating worms colonize exposed skeleton',
    costType: 'lipids',
    costAmount: 10,
    cooldownSec: 0.25,
    hotkey: '1',
    placement: 'carcass',
  },
  bloom: {
    id: 'bloom',
    label: 'Osedax Bloom',
    shortDesc: 'Dissolves deep bone minerals for lipid surge',
    costType: 'lipids',
    costAmount: 12,
    cooldownSec: 4.5,
    hotkey: '2',
    placement: 'global',
  },
  mat: {
    id: 'mat',
    label: 'Expand Bacterial Mat',
    shortDesc: 'Spreads microbial mat to produce sulfides',
    costType: 'lipids',
    costAmount: 12,
    cooldownSec: 0.25,
    hotkey: '1',
    placement: 'sediment',
  },
  tubeworm: {
    id: 'tubeworm',
    label: 'Seed Tubeworms',
    shortDesc: 'Chemosynthetic plumes thrive on sulfide mats',
    costType: 'sulfides',
    costAmount: 12,
    cooldownSec: 0.25,
    hotkey: '2',
    placement: 'sediment',
  },
  coral: {
    id: 'coral',
    label: 'Seed Bone Reef',
    shortDesc: 'Corals, sponges & crinoids lock long-term carbon',
    costType: 'sulfides',
    costAmount: 12,
    cooldownSec: 0.25,
    hotkey: '1',
    placement: 'carcass',
  },
  current: {
    id: 'current',
    label: 'Abyssal Current',
    shortDesc: 'Nourishes reef filter-feeders for bonus carbon',
    costType: 'free',
    costAmount: 0,
    cooldownSec: 4.5,
    hotkey: '2',
    placement: 'global',
  },
};

export function getStageForYear(year: number): StageId {
  if (year < 2) return 1;
  if (year < 10) return 2;
  if (year < 30) return 3;
  return 4;
}

/** Maps simulated year [0..50] onto the visual 4-segment timeline percentage [0..100] */
export function yearToTimelinePercent(year: number): number {
  const y = Math.max(0, Math.min(MAX_YEAR, year));
  // Segment widths match CSS: 12%, 22%, 36%, 30%
  if (y <= 2) return (y / 2) * 12;
  if (y <= 10) return 12 + ((y - 2) / 8) * 22;
  if (y <= 30) return 34 + ((y - 10) / 20) * 36;
  return 70 + ((y - 30) / 20) * 30;
}
