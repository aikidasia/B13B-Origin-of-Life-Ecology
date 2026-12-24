import { LayerDef, ProbeStats, UpgradeDef, UpgradeLevels } from '../types';

export const WORLD_WIDTH = 1400;
export const WORLD_HEIGHT = 4720;
export const SURFACE_Y = 175;
export const CORE_CENTER_Y = 4560;
export const EARTH_RADIUS_KM = 6371;

export const LAYERS: LayerDef[] = [
  {
    id: 'surface',
    name: 'SURFACE STATION',
    shortName: 'Surface',
    yStart: 0,
    yEnd: SURFACE_Y,
    depthStartKm: 0,
    depthEndKm: 0,
    colorTop: 0x050c1d,
    colorBottom: 0x0b1f40,
    accentColor: 0x38d0ff,
    ambientHeatPerSec: -28,
    pWaveSpeed: 420,
    sWaveSpeed: 260,
    blocksSWaves: false,
    refractionIndex: 1.0,
    subtitle: 'Borehole Station Alpha — Repair, Bank Data & Upgrade',
  },
  {
    id: 'crust',
    name: 'CONTINENTAL CRUST',
    shortName: 'Crust',
    yStart: SURFACE_Y,
    yEnd: 940,
    depthStartKm: 0,
    depthEndKm: 400,
    colorTop: 0x0d2852,
    colorBottom: 0x16447a,
    accentColor: 0x45d4ff,
    ambientHeatPerSec: 1.2,
    pWaveSpeed: 440,
    sWaveSpeed: 265,
    blocksSWaves: false,
    refractionIndex: 1.05,
    subtitle: 'Cool Sapphire Strata · Active Fault Plates',
  },
  {
    id: 'upper_mantle',
    name: 'UPPER MANTLE',
    shortName: 'Upper Mantle',
    yStart: 940,
    yEnd: 1880,
    depthStartKm: 400,
    depthEndKm: 1800,
    colorTop: 0x261d4a,
    colorBottom: 0x6b281c,
    accentColor: 0xff8c38,
    ambientHeatPerSec: 3.4,
    pWaveSpeed: 510,
    sWaveSpeed: 300,
    blocksSWaves: false,
    refractionIndex: 1.22,
    subtitle: 'Convection Currents · Rising Magma Pockets',
  },
  {
    id: 'lower_mantle',
    name: 'LOWER MANTLE',
    shortName: 'Lower Mantle',
    yStart: 1880,
    yEnd: 2880,
    depthStartKm: 1800,
    depthEndKm: 2900,
    colorTop: 0x7a2114,
    colorBottom: 0xc23c0e,
    accentColor: 0xff5a1f,
    ambientHeatPerSec: 6.2,
    pWaveSpeed: 590,
    sWaveSpeed: 335,
    blocksSWaves: false,
    refractionIndex: 1.4,
    subtitle: 'High-Pressure Perovskite · Core-Mantle Boundary Ahead',
  },
  {
    id: 'outer_core',
    name: 'LIQUID OUTER CORE',
    shortName: 'Outer Core',
    yStart: 2880,
    yEnd: 3920,
    depthStartKm: 2900,
    depthEndKm: 5150,
    colorTop: 0xd96b08,
    colorBottom: 0xffb319,
    accentColor: 0xffd447,
    ambientHeatPerSec: 9.5,
    pWaveSpeed: 360,
    sWaveSpeed: 0,
    blocksSWaves: true,
    refractionIndex: 1.75,
    subtitle: 'Molten Iron-Nickel · S-Wave Shadow Zone!',
  },
  {
    id: 'inner_core',
    name: 'SOLID INNER CORE',
    shortName: 'Inner Core',
    yStart: 3920,
    yEnd: WORLD_HEIGHT,
    depthStartKm: 5150,
    depthEndKm: EARTH_RADIUS_KM,
    colorTop: 0xffcf4d,
    colorBottom: 0xfff8df,
    accentColor: 0xffffff,
    ambientHeatPerSec: 13.0,
    pWaveSpeed: 640,
    sWaveSpeed: 290,
    blocksSWaves: false,
    refractionIndex: 1.3,
    subtitle: 'White-Hot Crystalline Iron Core · 6,371 km',
  },
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'cooling',
    name: 'Cryo-Cooling Loop',
    desc: 'Increases thermal capacity and slows deep-Earth heat buildup.',
    maxLevel: 4,
    costs: [60, 140, 260, 420],
  },
  {
    id: 'pulse',
    name: 'Seismic Resonator',
    desc: 'Expands P/S-wave scan range and shatters thicker blocking rock.',
    maxLevel: 4,
    costs: [70, 150, 270, 440],
  },
  {
    id: 'hull',
    name: 'Diamond-Titanium Hull',
    desc: 'Reinforces hull integrity against tectonic impacts and overheat.',
    maxLevel: 4,
    costs: [65, 145, 250, 410],
  },
  {
    id: 'engine',
    name: 'Ion Thruster Array',
    desc: 'Boosts dive speed and lateral evasion around magma pockets.',
    maxLevel: 4,
    costs: [55, 130, 230, 380],
  },
];

export function getLayerAtY(y: number): LayerDef {
  for (let i = LAYERS.length - 1; i >= 0; i--) {
    if (y >= LAYERS[i].yStart) return LAYERS[i];
  }
  return LAYERS[0];
}

export function getDepthKmAtY(y: number): number {
  if (y <= SURFACE_Y) return 0;
  const layer = getLayerAtY(y);
  if (layer.id === 'surface') return 0;
  const spanY = Math.max(1, layer.yEnd - layer.yStart);
  const t = Math.max(0, Math.min(1, (y - layer.yStart) / spanY));
  return Math.round(layer.depthStartKm + t * (layer.depthEndKm - layer.depthStartKm));
}

export function getShaftBoundsAtY(y: number): { left: number; right: number } {
  // Subtle cutaway Earth funnel: wide in crust/mantle, slightly curving inward toward the inner core
  const progress = Math.max(0, Math.min(1, (y - SURFACE_Y) / (WORLD_HEIGHT - SURFACE_Y)));
  const halfWidth = 590 - progress * 170;
  const center = WORLD_WIDTH * 0.5;
  return {
    left: center - halfWidth,
    right: center + halfWidth,
  };
}

export function computeProbeStats(levels: UpgradeLevels): ProbeStats {
  return {
    maxHull: 100 + levels.hull * 35,
    maxHeat: 100 + levels.cooling * 30,
    coolingRate: 1 + levels.cooling * 0.24,
    pulseRange: 250 + levels.pulse * 65,
    pulsePower: 1 + levels.pulse * 0.65,
    pulseCooldown: Math.max(0.45, 0.85 - levels.pulse * 0.1),
    moveSpeed: 295 + levels.engine * 48,
  };
}
