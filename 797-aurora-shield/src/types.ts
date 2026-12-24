export type GasSpeciesId = 'O_HIGH' | 'O_MID' | 'N2_LOW';

export interface GasSpeciesSpec {
  id: GasSpeciesId;
  shortLabel: string;
  name: string;
  altitudeLabel: string;
  wavelengthNm: string;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  rgb: [number, number, number];
  rgb2: [number, number, number];
  shellRadiusScale: number; // relative to Earth radius
  keyHint: string;
}

export const GAS_SPECIES: Record<GasSpeciesId, GasSpeciesSpec> = {
  O_HIGH: {
    id: 'O_HIGH',
    shortLabel: 'O* HIGH',
    name: 'Excited Oxygen (High)',
    altitudeLabel: '> 200 km',
    wavelengthNm: '630.0 nm',
    primaryColor: '#ff3b6b',
    secondaryColor: '#ff7b54',
    glowColor: 'rgba(255, 59, 107, 0.55)',
    rgb: [255, 59, 107],
    rgb2: [255, 118, 92],
    shellRadiusScale: 1.44,
    keyHint: '1',
  },
  O_MID: {
    id: 'O_MID',
    shortLabel: 'O MID',
    name: 'Oxygen (Mid)',
    altitudeLabel: '100–200 km',
    wavelengthNm: '557.7 nm',
    primaryColor: '#18f2a2',
    secondaryColor: '#2be4ff',
    glowColor: 'rgba(24, 242, 162, 0.55)',
    rgb: [24, 242, 162],
    rgb2: [43, 228, 255],
    shellRadiusScale: 1.28,
    keyHint: '2',
  },
  N2_LOW: {
    id: 'N2_LOW',
    shortLabel: 'N₂ LOW',
    name: 'Nitrogen (Low)',
    altitudeLabel: '< 100 km',
    wavelengthNm: '427.8 nm',
    primaryColor: '#c04dff',
    secondaryColor: '#5c7cff',
    glowColor: 'rgba(192, 77, 255, 0.55)',
    rgb: [192, 77, 255],
    rgb2: [92, 124, 255],
    shellRadiusScale: 1.14,
    keyHint: '3',
  },
};

export const GAS_SPECIES_ORDER: GasSpeciesId[] = ['O_HIGH', 'O_MID', 'N2_LOW'];

export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';
export type GameMode = 'mission' | 'sandbox';

export interface ShiftConfig {
  index: number;
  title: string;
  subtitle: string;
  goalHarmony: number;
  baseStormTarget: number; // 0..100
  solarPressure: number; // incoming external storm intensity
  allowedEvents: Array<'substorm' | 'density_shift' | 'resonance_echo'>;
  eventInterval: number; // seconds
  initialSpecies: GasSpeciesId;
  initialTiltTarget: number; // degrees -45..45
}

export const SHIFTS: ShiftConfig[] = [
  {
    index: 1,
    title: 'SHIFT 01 · QUIET POLAR NIGHT',
    subtitle: 'Align dipole tilt & match Oxygen (100–200 km) emerald glow',
    goalHarmony: 100,
    baseStormTarget: 42,
    solarPressure: 36,
    allowedEvents: ['density_shift'],
    eventInterval: 13,
    initialSpecies: 'O_MID',
    initialTiltTarget: 8,
  },
  {
    index: 2,
    title: 'SHIFT 02 · ATMOSPHERIC DENSITY WAVE',
    subtitle: 'Upper-air resistance warps curtains — shift gas bands to match',
    goalHarmony: 140,
    baseStormTarget: 56,
    solarPressure: 52,
    allowedEvents: ['density_shift', 'substorm'],
    eventInterval: 10.5,
    initialSpecies: 'O_HIGH',
    initialTiltTarget: -14,
  },
  {
    index: 3,
    title: 'SHIFT 03 · GEOMAGNETIC SUBSTORM',
    subtitle: 'Track dancing polar auroral spikes with rapid dipole tilt',
    goalHarmony: 175,
    baseStormTarget: 68,
    solarPressure: 66,
    allowedEvents: ['substorm', 'density_shift'],
    eventInterval: 8.5,
    initialSpecies: 'N2_LOW',
    initialTiltTarget: 18,
  },
  {
    index: 4,
    title: 'SHIFT 04 · RESONANCE ECHOES',
    subtitle: 'Counter-tune delayed field-line energy bounces before impact',
    goalHarmony: 210,
    baseStormTarget: 76,
    solarPressure: 75,
    allowedEvents: ['resonance_echo', 'substorm', 'density_shift'],
    eventInterval: 7.5,
    initialSpecies: 'O_MID',
    initialTiltTarget: -22,
  },
  {
    index: 5,
    title: 'SHIFT 05 · CARRINGTON SUPERSTORM',
    subtitle: 'Deflect extreme solar plasma & weave a multi-band polar symphony',
    goalHarmony: 260,
    baseStormTarget: 86,
    solarPressure: 88,
    allowedEvents: ['substorm', 'density_shift', 'resonance_echo'],
    eventInterval: 6.2,
    initialSpecies: 'O_HIGH',
    initialTiltTarget: 24,
  },
];

export interface SolarParticle {
  x: number; // normalized world coords: -1.2 (left) to +1.2 (right)
  y: number; // -0.7 to +0.7
  vx: number;
  vy: number;
  size: number;
  energy: number; // 0..1
  state: 'incoming' | 'deflected' | 'funneled' | 'breach';
  funnelPole: 1 | -1; // north or south
  funnelT: number; // 0..1 along polar cusp
  life: number;
  maxLife: number;
  hue: number; // 20..50 amber/gold or crimson
}

export interface ResonanceEcho {
  id: number;
  progress: number; // 0 -> 1 along field lines
  duration: number;
  targetTilt: number; // counter-tune target tilt deg
  targetStrength: number; // counter-tune target strength 0..100
  resolved: boolean;
  success: boolean;
  pole: 1 | -1;
}

export interface SubstormSpike {
  active: boolean;
  timer: number;
  duration: number;
  baseTilt: number;
  amplitude: number;
  frequency: number;
  phase: number;
  currentTilt: number;
  stabilizedProgress: number; // 0..1
}

export interface DensityShiftWave {
  active: boolean;
  timer: number;
  duration: number;
  warpIntensity: number; // 0..1
  targetSpecies: GasSpeciesId;
  wavePhase: number;
}

export interface FloatingCallout {
  id: number;
  text: string;
  color: string;
  x: number; // normalized world coords
  y: number;
  age: number;
  maxAge: number;
}

export interface SimulationState {
  screen: GameScreen;
  mode: GameMode;
  paused: boolean;
  time: number;

  // Player controls
  stormStrength: number; // 0..100
  dipoleTilt: number; // -45..+45 degrees
  species: GasSpeciesId;

  // Dynamic targets
  targetTilt: number; // -45..+45 degrees
  targetStrength: number; // 0..100
  targetSpecies: GasSpeciesId;

  // Metrics
  shieldIntegrity: number; // 0..100
  harmony: number; // 0..goalHarmony for current shift
  harmonyGoal: number;
  score: number;
  bestScore: number;
  resonanceQuality: number; // 0..1 instant alignment quality
  streak: number;
  shiftIndex: number; // 1..5
  shiftBannerTimer: number;
  shiftBannerText: string;

  // Events
  substorm: SubstormSpike;
  densityShift: DensityShiftWave;
  echoes: ResonanceEcho[];
  nextEventTimer: number;

  // Visual feedback
  shieldFlash: number; // 0..1 red/amber impact flash
  auroraSurge: number; // 0..1 harmony burst flash
  deflectedCount: number;
  auroraElectrons: number;
  satellites: Array<{ angle: number; radius: number; speed: number; damaged: number }>;
  particles: SolarParticle[];
  callouts: FloatingCallout[];

  // Oscilloscope waveform history (0..1)
  waveHistoryTarget: number[];
  waveHistoryPlayer: number[];
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    mode: GameMode;
    score: number;
    lives: number;
    shieldIntegrity: number;
    harmony: number;
    shiftIndex: number;
    resonanceQuality: number;
    player: {
      stormStrength: number;
      dipoleTilt: number;
      species: GasSpeciesId;
    };
    targets: {
      stormStrength: number;
      dipoleTilt: number;
      species: GasSpeciesId;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(mode?: GameMode): void;
  restart(): void;
  setControls(params: { stormStrength?: number; dipoleTilt?: number; species?: GasSpeciesId }): void;
  triggerEvent(kind: 'substorm' | 'density_shift' | 'resonance_echo'): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
