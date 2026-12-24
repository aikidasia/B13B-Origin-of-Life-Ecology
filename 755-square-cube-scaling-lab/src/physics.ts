import type { DiscoverySpec, OrganismId, OrganismSpec, PhysicsSnapshot } from './types';

export const MIN_SIZE_METERS = 0.001; // 1 mm
export const MAX_SIZE_METERS = 30.0;  // 30 m
export const MIN_LOG_SIZE = Math.log10(MIN_SIZE_METERS); // -3
export const MAX_LOG_SIZE = Math.log10(MAX_SIZE_METERS); // ~1.477121

export const ORGANISMS: OrganismSpec[] = [
  {
    id: 'ant',
    name: 'Ant',
    spriteKey: 'ant',
    naturalSizeMeters: 0.005, // 5 mm
    naturalMassKg: 0.000005,  // 5 mg
    structuralSafety: 4.5,
    accentHex: '#fb7185',
    accentInt: 0xfb7185,
    originY: 0.96,
    note: 'Chitin exoskeleton supports 50x body weight at 5 mm, but crushes instantly at meter scale.',
  },
  {
    id: 'mouse',
    name: 'Mouse',
    spriteKey: 'mouse',
    naturalSizeMeters: 0.08, // 8 cm
    naturalMassKg: 0.025,    // 25 g
    structuralSafety: 2.6,
    accentHex: '#a78bfa',
    accentInt: 0xa78bfa,
    originY: 0.86,
    note: 'High surface-area-to-mass ratio lets mice survive falls from almost any height.',
  },
  {
    id: 'human',
    name: 'Researcher',
    spriteKey: 'human',
    naturalSizeMeters: 1.75, // 1.75 m
    naturalMassKg: 70.0,     // 70 kg
    structuralSafety: 1.45,
    accentHex: '#38bdf8',
    accentInt: 0x38bdf8,
    originY: 0.97,
    note: 'Balanced middle-scale mammal: strong enough to jump, too heavy to survive terminal falls.',
  },
  {
    id: 'elephant',
    name: 'Elephant',
    spriteKey: 'elephant',
    naturalSizeMeters: 6.0, // 6 m length
    naturalMassKg: 5500.0,  // 5.5 tons
    structuralSafety: 1.08,
    accentHex: '#fbbf24',
    accentInt: 0xfbbf24,
    originY: 0.97,
    note: 'Near the upper structural limit for land mammals—pillar legs prevent jumping.',
  },
  {
    id: 'whale',
    name: 'Blue Whale',
    spriteKey: 'whale',
    naturalSizeMeters: 25.0,  // 25 m
    naturalMassKg: 130000.0,  // 130 tons
    structuralSafety: 0.55,   // Relies on ocean buoyancy; collapses on land at 25m!
    accentHex: '#2dd4bf',
    accentInt: 0x2dd4bf,
    originY: 0.92,
    note: 'Only ocean buoyancy supports 130 tons. Shrink it to mouse size and it freezes rapidly!',
  },
];

export const ORGANISM_MAP: Record<OrganismId, OrganismSpec> = ORGANISMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<OrganismId, OrganismSpec>,
);

export const DISCOVERIES: DiscoverySpec[] = [
  {
    id: 'featherweight_fall',
    title: 'Featherweight Fall',
    hint: 'Run a Drop Test while scaled below 1 cm to float down safely.',
    points: 100,
  },
  {
    id: 'bus_sized_ant',
    title: 'Bus-Sized Ant Collapse',
    hint: 'Scale the Ant past 5 m until bone-crush load shatters its exoskeleton.',
    points: 100,
  },
  {
    id: 'mouse_sized_whale',
    title: 'Hypothermic Mini-Whale',
    hint: 'Shrink the Blue Whale below 10 cm and watch heat loss plummet.',
    points: 100,
  },
  {
    id: 'surface_tension_trap',
    title: 'Surface-Tension Water Trap',
    hint: 'Toggle Rainstorm below 1 cm so a towering water droplet traps the organism.',
    points: 100,
  },
  {
    id: 'quantum_tunneling',
    title: 'Microscopic Phase-Through',
    hint: 'Scale to <= 2.5 mm with the Matter Barrier active and phase straight through it.',
    points: 100,
  },
  {
    id: 'colossal_impact',
    title: 'Colossal Terminal Impact',
    hint: 'Drop any organism scaled above 15 m to unleash a supersonic shockwave.',
    points: 100,
  },
];

export function clampSizeMeters(meters: number): number {
  return Math.min(MAX_SIZE_METERS, Math.max(MIN_SIZE_METERS, meters));
}

export function computePhysics(organism: OrganismSpec, rawSizeMeters: number): PhysicsSnapshot {
  const sizeMeters = clampSizeMeters(rawSizeMeters);
  const logSize = Math.log10(sizeMeters);

  const L = sizeMeters / organism.naturalSizeMeters;
  const L2 = L * L;
  const L3 = L * L * L;
  const massKg = organism.naturalMassKg * L3;

  // Terminal velocity scales with sqrt(size) because weight ~ L^3 and drag ~ L^2
  const terminalVelocityMs = 38.0 * Math.sqrt(sizeMeters);
  const terminalVelocityRatio = Math.min(1, terminalVelocityMs / 180);

  // Structural bone/exoskeleton load scales directly with L (mass/area ~ L^3 / L^2 = L)
  // Adjusted so species near land limits strain faster when scaled up
  const boneLoadRatio = L / organism.structuralSafety;
  let boneState: PhysicsSnapshot['boneState'] = 'solid';
  if (boneLoadRatio >= 1.0) {
    boneState = 'collapse';
  } else if (boneLoadRatio >= 0.72) {
    boneState = 'strain';
  }

  // Thermal balance: heat production (L^3) vs surface dissipation (L^2) => scales with log10(L)
  // Positive = overheating, Negative = hypothermia
  const logL = Math.log10(Math.max(1e-6, L));
  const thermalBalance = Math.max(-1, Math.min(1, logL * 0.58));
  let thermalState: PhysicsSnapshot['thermalState'] = 'optimal';
  if (thermalBalance <= -0.45) {
    thermalState = 'hypothermia';
  } else if (thermalBalance >= 0.45) {
    thermalState = 'overheat';
  }

  const surfaceTensionHazard = sizeMeters < 0.01; // < 1 cm
  const quantumPhaseActive = sizeMeters <= 0.0025; // <= 2.5 mm

  return {
    organismId: organism.id,
    sizeMeters,
    logSize,
    L,
    L2,
    L3,
    massKg,
    terminalVelocityMs,
    terminalVelocityRatio,
    boneLoadRatio,
    boneState,
    thermalBalance,
    thermalState,
    surfaceTensionHazard,
    quantumPhaseActive,
  };
}

export function formatSize(meters: number): string {
  if (meters < 0.01) {
    return `${(meters * 1000).toFixed(1)} mm`;
  }
  if (meters < 1.0) {
    return `${(meters * 100).toFixed(1)} cm`;
  }
  return `${meters.toFixed(2)} m`;
}

export function formatMultiplier(val: number): string {
  if (val >= 1e9) return `${(val / 1e9).toFixed(1)}B×`;
  if (val >= 1e6) return `${(val / 1e6).toFixed(1)}M×`;
  if (val >= 1e3) return `${(val / 1e3).toFixed(1)}k×`;
  if (val >= 10) return `${val.toFixed(0)}×`;
  if (val >= 0.1) return `${val.toFixed(2)}×`;
  if (val >= 0.001) return `${val.toFixed(3)}×`;
  return `${val.toExponential(1)}×`;
}

export function formatMass(kg: number): string {
  if (kg >= 1e6) return `${(kg / 1e6).toFixed(2)} kt`;
  if (kg >= 1e3) return `${(kg / 1e3).toFixed(1)} t`;
  if (kg >= 1) return `${kg.toFixed(1)} kg`;
  if (kg >= 1e-3) return `${(kg * 1e3).toFixed(1)} g`;
  if (kg >= 1e-6) return `${(kg * 1e6).toFixed(1)} mg`;
  return `${(kg * 1e9).toFixed(1)} µg`;
}
