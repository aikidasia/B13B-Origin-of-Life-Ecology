import {
  CoolantPodState,
  DensityAnomalyState,
  MagmaPocketState,
  RockBarrierState,
  ScanNodeState,
  TectonicPlateState,
} from '../types';
import { WORLD_WIDTH } from '../config/layers';

export interface WorldLayout {
  scanNodes: ScanNodeState[];
  anomalies: DensityAnomalyState[];
  magmaPockets: MagmaPocketState[];
  tectonicPlates: TectonicPlateState[];
  rockBarriers: RockBarrierState[];
  coolantPods: CoolantPodState[];
}

const CX = WORLD_WIDTH * 0.5; // 700

export function createWorldLayout(): WorldLayout {
  const scanNodes: ScanNodeState[] = [
    // CRUST (y: 175..940) — 5 nodes
    { id: 'c1', layerId: 'crust', x: CX - 140, y: 340, label: 'Granite Fracture', dataValue: 35, scanned: false, scanProgress: 0, kind: 'fault' },
    { id: 'c2', layerId: 'crust', x: CX + 210, y: 460, label: 'Basalt Sill', dataValue: 40, scanned: false, scanProgress: 0, kind: 'geode' },
    { id: 'c3', layerId: 'crust', x: CX - 260, y: 610, label: 'Kola Thermal Vein', dataValue: 45, scanned: false, scanProgress: 0, kind: 'fault' },
    { id: 'c4', layerId: 'crust', x: CX + 70, y: 740, label: 'Moho Discontinuity', dataValue: 55, scanned: false, scanProgress: 0, kind: 'geode' },
    { id: 'c5', layerId: 'crust', x: CX + 290, y: 865, label: 'Subduction Seam', dataValue: 55, scanned: false, scanProgress: 0, kind: 'fault' },

    // UPPER MANTLE (y: 940..1880) — 5 nodes
    { id: 'um1', layerId: 'upper_mantle', x: CX - 220, y: 1090, label: 'Olivine Deposit', dataValue: 65, scanned: false, scanProgress: 0, kind: 'geode' },
    { id: 'um2', layerId: 'upper_mantle', x: CX + 240, y: 1240, label: 'Asthenosphere Shear', dataValue: 70, scanned: false, scanProgress: 0, kind: 'fault' },
    { id: 'um3', layerId: 'upper_mantle', x: CX - 40, y: 1420, label: 'Mantle Plume Root', dataValue: 75, scanned: false, scanProgress: 0, kind: 'plume' },
    { id: 'um4', layerId: 'upper_mantle', x: CX - 300, y: 1610, label: 'Spinel Transition', dataValue: 80, scanned: false, scanProgress: 0, kind: 'geode' },
    { id: 'um5', layerId: 'upper_mantle', x: CX + 210, y: 1785, label: '660 km Boundary', dataValue: 85, scanned: false, scanProgress: 0, kind: 'fault' },

    // LOWER MANTLE (y: 1880..2880) — 5 nodes
    { id: 'lm1', layerId: 'lower_mantle', x: CX - 190, y: 2040, label: 'Bridgmanite Lens', dataValue: 95, scanned: false, scanProgress: 0, kind: 'geode' },
    { id: 'lm2', layerId: 'lower_mantle', x: CX + 260, y: 2210, label: 'Deep Slab Graveyard', dataValue: 100, scanned: false, scanProgress: 0, kind: 'fault' },
    { id: 'lm3', layerId: 'lower_mantle', x: CX - 270, y: 2420, label: 'Superplume Conduit', dataValue: 110, scanned: false, scanProgress: 0, kind: 'plume' },
    { id: 'lm4', layerId: 'lower_mantle', x: CX + 40, y: 2640, label: "D'' Boundary Layer", dataValue: 120, scanned: false, scanProgress: 0, kind: 'geode' },
    { id: 'lm5', layerId: 'lower_mantle', x: CX - 110, y: 2810, label: 'Gutenberg Horizon', dataValue: 130, scanned: false, scanProgress: 0, kind: 'shadow_marker' },

    // LIQUID OUTER CORE (y: 2880..3920) — 5 nodes
    { id: 'oc1', layerId: 'outer_core', x: CX + 170, y: 3040, label: 'S-Wave Shadow Rim', dataValue: 140, scanned: false, scanProgress: 0, kind: 'shadow_marker' },
    { id: 'oc2', layerId: 'outer_core', x: CX - 210, y: 3230, label: 'Geodynamo Vortex', dataValue: 150, scanned: false, scanProgress: 0, kind: 'plume' },
    { id: 'oc3', layerId: 'outer_core', x: CX + 45, y: 3440, label: 'Molten Iron Eddy', dataValue: 160, scanned: false, scanProgress: 0, kind: 'shadow_marker' },
    { id: 'oc4', layerId: 'outer_core', x: CX - 170, y: 3660, label: 'Magnetic Flux Column', dataValue: 170, scanned: false, scanProgress: 0, kind: 'plume' },
    { id: 'oc5', layerId: 'outer_core', x: CX + 190, y: 3845, label: 'Lehmann Boundary', dataValue: 185, scanned: false, scanProgress: 0, kind: 'shadow_marker' },

    // SOLID INNER CORE (y: 3920..4640) — 5 nodes
    { id: 'ic1', layerId: 'inner_core', x: CX - 150, y: 4070, label: 'Iron-Nickel Dendrite', dataValue: 200, scanned: false, scanProgress: 0, kind: 'crystal' },
    { id: 'ic2', layerId: 'inner_core', x: CX + 165, y: 4185, label: 'Anisotropic Lattice', dataValue: 215, scanned: false, scanProgress: 0, kind: 'crystal' },
    { id: 'ic3', layerId: 'inner_core', x: CX - 190, y: 4330, label: 'Super-Rotation Axis', dataValue: 230, scanned: false, scanProgress: 0, kind: 'crystal' },
    { id: 'ic4', layerId: 'inner_core', x: CX + 145, y: 4430, label: 'Hexagonal Core Matrix', dataValue: 245, scanned: false, scanProgress: 0, kind: 'crystal' },
    { id: 'ic5', layerId: 'inner_core', x: CX, y: 4545, label: 'Planetary Center (6,371 km)', dataValue: 350, scanned: false, scanProgress: 0, kind: 'crystal' },
  ];

  const anomalies: DensityAnomalyState[] = [
    { id: 'a1', x: CX + 165, y: 560, radius: 66, refractionStrength: 0.48, discovered: false, dataValue: 45 },
    { id: 'a2', x: CX - 110, y: 1290, radius: 74, refractionStrength: 0.62, discovered: false, dataValue: 75 },
    { id: 'a3', x: CX + 135, y: 1680, radius: 78, refractionStrength: 0.68, discovered: false, dataValue: 90 },
    { id: 'a4', x: CX - 75, y: 2310, radius: 86, refractionStrength: 0.78, discovered: false, dataValue: 115 },
    { id: 'a5', x: CX + 140, y: 2710, radius: 84, refractionStrength: 0.85, discovered: false, dataValue: 130 },
    { id: 'a6', x: CX - 65, y: 3340, radius: 88, refractionStrength: 0.92, discovered: false, dataValue: 155 },
    { id: 'a7', x: CX + 65, y: 4265, radius: 80, refractionStrength: 0.88, discovered: false, dataValue: 195 },
  ];

  const magmaPockets: MagmaPocketState[] = [
    { id: 'm1', x: CX - 260, y: 800, radius: 68, heatRate: 18, phase: 0.4 },
    { id: 'm2', x: CX + 170, y: 1120, radius: 78, heatRate: 24, phase: 1.2 },
    { id: 'm3', x: CX - 200, y: 1490, radius: 84, heatRate: 28, phase: 2.1 },
    { id: 'm4', x: CX + 280, y: 1620, radius: 76, heatRate: 28, phase: 3.0 },
    { id: 'm5', x: CX + 90, y: 2070, radius: 92, heatRate: 34, phase: 0.8 },
    { id: 'm6', x: CX - 220, y: 2530, radius: 94, heatRate: 36, phase: 1.9 },
    { id: 'm7', x: CX + 240, y: 2740, radius: 86, heatRate: 38, phase: 2.6 },
    { id: 'm8', x: CX - 130, y: 3110, radius: 95, heatRate: 42, phase: 0.2 },
    { id: 'm9', x: CX + 205, y: 3530, radius: 98, heatRate: 44, phase: 1.5 },
    { id: 'm10', x: CX - 190, y: 3780, radius: 90, heatRate: 45, phase: 2.8 },
    { id: 'm11', x: CX + 40, y: 4120, radius: 86, heatRate: 48, phase: 0.9 },
    { id: 'm12', x: CX - 80, y: 4390, radius: 82, heatRate: 50, phase: 2.2 },
  ];

  const tectonicPlates: TectonicPlateState[] = [
    { id: 'tp1', y: 410, x: CX - 160, minX: CX - 420, maxX: CX + 240, width: 240, height: 32, speed: 68, dir: 1, color: 0x1c558e },
    { id: 'tp2', y: 690, x: CX + 180, minX: CX - 280, maxX: CX + 420, width: 250, height: 34, speed: 82, dir: -1, color: 0x225c99 },
    { id: 'tp3', y: 1185, x: CX - 100, minX: CX - 410, maxX: CX + 220, width: 260, height: 36, speed: 95, dir: 1, color: 0x6e3124 },
    { id: 'tp4', y: 1550, x: CX + 120, minX: CX - 260, maxX: CX + 410, width: 270, height: 36, speed: 108, dir: -1, color: 0x823320 },
    { id: 'tp5', y: 2150, x: CX - 80, minX: CX - 380, maxX: CX + 220, width: 280, height: 38, speed: 122, dir: 1, color: 0xa63814 },
    { id: 'tp6', y: 2590, x: CX + 110, minX: CX - 240, maxX: CX + 370, width: 270, height: 38, speed: 132, dir: -1, color: 0xc44812 },
  ];

  const rockBarriers: RockBarrierState[] = [
    { id: 'rb1', x: CX, y: 515, hp: 1.5, maxHp: 1.5, destroyed: false, radius: 52 },
    { id: 'rb2', x: CX - 140, y: 890, hp: 1.8, maxHp: 1.8, destroyed: false, radius: 54 },
    { id: 'rb3', x: CX + 150, y: 920, hp: 1.8, maxHp: 1.8, destroyed: false, radius: 54 },
    { id: 'rb4', x: CX + 40, y: 1360, hp: 2.2, maxHp: 2.2, destroyed: false, radius: 56 },
    { id: 'rb5', x: CX - 180, y: 1840, hp: 2.6, maxHp: 2.6, destroyed: false, radius: 58 },
    { id: 'rb6', x: CX + 140, y: 1860, hp: 2.6, maxHp: 2.6, destroyed: false, radius: 58 },
    { id: 'rb7', x: CX - 40, y: 2370, hp: 3.0, maxHp: 3.0, destroyed: false, radius: 60 },
    { id: 'rb8', x: CX + 160, y: 2845, hp: 3.2, maxHp: 3.2, destroyed: false, radius: 60 },
    { id: 'rb9', x: CX - 145, y: 2845, hp: 3.2, maxHp: 3.2, destroyed: false, radius: 60 },
  ];

  const coolantPods: CoolantPodState[] = [
    { id: 'cp1', x: CX + 270, y: 360, collected: false, respawnTimer: 0 },
    { id: 'cp2', x: CX - 300, y: 760, collected: false, respawnTimer: 0 },
    { id: 'cp3', x: CX + 10, y: 1030, collected: false, respawnTimer: 0 },
    { id: 'cp4', x: CX - 280, y: 1390, collected: false, respawnTimer: 0 },
    { id: 'cp5', x: CX + 290, y: 1740, collected: false, respawnTimer: 0 },
    { id: 'cp6', x: CX - 260, y: 2010, collected: false, respawnTimer: 0 },
    { id: 'cp7', x: CX + 230, y: 2440, collected: false, respawnTimer: 0 },
    { id: 'cp8', x: CX - 15, y: 2770, collected: false, respawnTimer: 0 },
    { id: 'cp9', x: CX - 240, y: 3060, collected: false, respawnTimer: 0 },
    { id: 'cp10', x: CX + 235, y: 3320, collected: false, respawnTimer: 0 },
    { id: 'cp11', x: CX - 30, y: 3620, collected: false, respawnTimer: 0 },
    { id: 'cp12', x: CX + 180, y: 3980, collected: false, respawnTimer: 0 },
    { id: 'cp13', x: CX - 165, y: 4230, collected: false, respawnTimer: 0 },
    { id: 'cp14', x: CX + 115, y: 4475, collected: false, respawnTimer: 0 },
  ];

  return {
    scanNodes,
    anomalies,
    magmaPockets,
    tectonicPlates,
    rockBarriers,
    coolantPods,
  };
}
