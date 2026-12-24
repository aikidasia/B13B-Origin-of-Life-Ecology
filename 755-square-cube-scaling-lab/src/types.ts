export type OrganismId = 'ant' | 'mouse' | 'human' | 'elephant' | 'whale';

export type DiscoveryId =
  | 'featherweight_fall'
  | 'bus_sized_ant'
  | 'mouse_sized_whale'
  | 'surface_tension_trap'
  | 'quantum_tunneling'
  | 'colossal_impact';

export interface OrganismSpec {
  id: OrganismId;
  name: string;
  spriteKey: string;
  /** Natural length/height in meters */
  naturalSizeMeters: number;
  /** Natural mass in kg */
  naturalMassKg: number;
  /** Relative bone/exoskeleton strength safety factor at natural size */
  structuralSafety: number;
  /** Accent hex color for UI and laser indicators */
  accentHex: string;
  accentInt: number;
  /** Vertical origin anchor (0..1) so feet/belly rest cleanly on chamber floor */
  originY: number;
  /** Short biophysics note */
  note: string;
}

export interface PhysicsSnapshot {
  organismId: OrganismId;
  sizeMeters: number;
  logSize: number;
  /** Length scale factor relative to natural size */
  L: number;
  /** Surface area / bone cross-section / air drag factor */
  L2: number;
  /** Volume / mass / metabolic heat production factor */
  L3: number;
  massKg: number;
  /** Terminal fall velocity in m/s */
  terminalVelocityMs: number;
  /** 0..1 normalized danger ratio for terminal velocity */
  terminalVelocityRatio: number;
  /** Structural stress ratio: < 0.7 safe, 0.7..1.0 strain, > 1.0 collapse */
  boneLoadRatio: number;
  boneState: 'solid' | 'strain' | 'collapse';
  /** Thermal balance in [-1, 1]: <-0.45 hypothermia, >0.45 overheating */
  thermalBalance: number;
  thermalState: 'hypothermia' | 'optimal' | 'overheat';
  /** True when organism is small enough (< 1 cm) for raindrops to form towering surface-tension traps */
  surfaceTensionHazard: boolean;
  /** True when organism is at extreme lower limit (<= 2.5 mm) enabling quantum phase-through */
  quantumPhaseActive: boolean;
}

export interface DiscoverySpec {
  id: DiscoveryId;
  title: string;
  hint: string;
  points: number;
}

export interface SavedLabData {
  discoveries: DiscoveryId[];
  bestScore: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    organism: OrganismId;
    sizeMeters: number;
    rainActive: boolean;
    barrierActive: boolean;
    trappedInWater: boolean;
    dropping: boolean;
    discoveries: DiscoveryId[];
    player: { x: number; y: number; vx: number; vy: number };
    physics: PhysicsSnapshot;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectOrganism(id: OrganismId): void;
  setScaleMeters(meters: number): void;
  triggerDrop(): void;
  toggleRain(force?: boolean): void;
  toggleBarrier(force?: boolean): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
