import type {
  EscapeParticle,
  GeophysicsMetrics,
  RegimeSeverity,
  SimState,
  StormCell,
  WindStreak,
} from './types';

export const MIN_OMEGA = 0.5;
export const MAX_OMEGA = 4.0;
export const DEFAULT_OMEGA = 1.0;

const EARTH_RADIUS_KM = 6371;
const GEO_ORBIT_RADIUS_1X_KM = 42164; // R_earth + 35,793 km
const BASE_GRAVITY_MS2 = 9.814; // non-rotating equatorial surface gravity
const BASE_CENTRIFUGAL_1X_MS2 = 0.0339; // omega_0^2 * R_eq
const STANDARD_G = 9.80665;

export function clampOmega(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_OMEGA;
  return Math.max(MIN_OMEGA, Math.min(MAX_OMEGA, value));
}

export function computeGeophysics(rawOmega: number): GeophysicsMetrics {
  const omega = clampOmega(rawOmega);

  // Day length: 24h / omega (48h at 0.5x, 24h at 1x, 12h at 2x, 6h at 4x)
  const dayLengthHours = 24 / omega;

  // Equatorial sea-level redistribution relative to 1.0x baseline:
  // Scales with (omega^2 - 1): -25m at 0.5x, 0m at 1x, +100m at 2x, +500m at 4x.
  const equatorialSeaLevelRiseM = (100 * (omega * omega - 1)) / 3;

  // Visual equatorial bulge factor (smoothly exaggerates oblateness for clarity)
  // 0.0 at 0.5x, ~0.06 at 1.0x, ~0.34 at 2.0x, 1.0 at 4.0x
  const visualBulgeFactor = Math.max(0, Math.min(1, (omega * omega - 0.25) / 15.75));

  // Effective equatorial gravity: g_eff = g_0 - omega^2 * a_c1
  const g1x = BASE_GRAVITY_MS2 - BASE_CENTRIFUGAL_1X_MS2;
  const gEff = BASE_GRAVITY_MS2 - omega * omega * BASE_CENTRIFUGAL_1X_MS2;
  const effectiveGravityG = gEff / STANDARD_G;
  const apparentWeightPct = (gEff / g1x) * 100;

  // Geostationary orbit altitude via Kepler's 3rd Law: R_geo = R_1x * omega^(-2/3)
  const geoRadiusKm = GEO_ORBIT_RADIUS_1X_KM * Math.pow(omega, -2 / 3);
  const geoAltitudeKm = Math.max(1200, geoRadiusKm - EARTH_RADIUS_KM);

  // Coriolis intensity & hurricane peak wind speed
  const coriolisIntensity = omega;
  // 115 km/h at 0.5x, 195 km/h at 1.0x, 360 km/h at 2.0x, 640 km/h at 4.0x
  const stormWindKmh = Math.round(95 + 85 * omega + 13 * omega * omega);

  // Diurnal temperature swing (±C): extreme at 0.5x (48h days), mild at rapid spin
  // ±48°C at 0.5x, ±12°C at 1.0x, ±4.5°C at 2.0x, ±2°C at 4.0x
  const tempSwingC = Math.round((12 / Math.pow(omega, 2)) * 10) / 10;

  // Atmospheric stripping at high rotation (> 2.5x)
  const stripFactor = Math.max(0, Math.min(1, (omega - 2.5) / 1.5));
  const polarAtmoPct = Math.round(100 - stripFactor * stripFactor * 72);

  // Gale screen shake ramps sharply above 2.8x
  const shakeNorm = Math.max(0, (omega - 2.6) / 1.4);
  const shakeIntensity = shakeNorm * shakeNorm;

  // Regime classification
  let regimeLabel: string;
  let regimeNote: string;
  let severity: RegimeSeverity;

  if (omega < 0.75) {
    regimeLabel = '48H SLOW-SPIN THERMAL SWING';
    regimeNote = 'Extended daylight bakes continents while long nights freeze oceans; polar seas deepen.';
    severity = 'slow';
  } else if (omega < 1.45) {
    regimeLabel = '1.0× EQUILIBRIUM EARTH';
    regimeNote = '24-hour cycle, stable temperate oceans, and balanced Coriolis storm tracks.';
    severity = 'normal';
  } else if (omega < 2.85) {
    regimeLabel = 'EQUATORIAL BELT-FLOOD & SUPER-STORMS';
    regimeNote = 'Centrifugal bulge floods the equator (+100m+), lowers weight, and supercharges hurricanes.';
    severity = 'elevated';
  } else {
    regimeLabel = '4.0× EXTREME ATMOSPHERIC STRIP';
    regimeNote = 'Polar air thins as centrifugal force flings oceans and atmosphere outward in hyper-gales!';
    severity = 'extreme';
  }

  return {
    omega,
    dayLengthHours,
    equatorialSeaLevelRiseM,
    visualBulgeFactor,
    effectiveGravityG,
    apparentWeightPct,
    geoAltitudeKm,
    stormWindKmh,
    coriolisIntensity,
    tempSwingC,
    polarAtmoPct,
    stripFactor,
    shakeIntensity,
    regimeLabel,
    regimeNote,
    severity,
  };
}

function createInitialStorms(): StormCell[] {
  return [
    { lat: 0.42, lon: 0.55, size: 1.05, phase: 0.2, minOmega: 0.5, hemisphere: 1 },
    { lat: -0.38, lon: 1.85, size: 0.95, phase: 1.7, minOmega: 0.5, hemisphere: -1 },
    { lat: 0.28, lon: 3.1, size: 1.15, phase: 2.9, minOmega: 0.85, hemisphere: 1 },
    { lat: -0.52, lon: 4.4, size: 0.9, phase: 0.8, minOmega: 1.15, hemisphere: -1 },
    { lat: 0.58, lon: 5.2, size: 0.88, phase: 4.1, minOmega: 1.55, hemisphere: 1 },
    { lat: -0.24, lon: 0.1, size: 1.2, phase: 3.4, minOmega: 1.8, hemisphere: -1 },
    { lat: 0.22, lon: 2.35, size: 1.25, phase: 5.0, minOmega: 2.4, hemisphere: 1 },
    { lat: -0.32, lon: 3.75, size: 1.18, phase: 1.1, minOmega: 2.9, hemisphere: -1 },
    { lat: 0.48, lon: 1.25, size: 1.1, phase: 2.2, minOmega: 3.3, hemisphere: 1 },
  ];
}

function createInitialEscapeParticles(): EscapeParticle[] {
  const list: EscapeParticle[] = [];
  for (let i = 0; i < 42; i++) {
    const polar = i % 3 === 0;
    const baseAngle = polar
      ? (i % 2 === 0 ? -Math.PI / 2 : Math.PI / 2) + ((i * 0.37) % 0.7) - 0.35
      : (i % 2 === 0 ? 0 : Math.PI) + ((i * 0.29) % 0.9) - 0.45;
    list.push({
      angle: baseAngle,
      dist: 1.02 + ((i * 0.13) % 0.55),
      speed: 0.22 + ((i * 0.07) % 0.32),
      size: 1.4 + ((i * 0.41) % 2.2),
      alpha: 0.35 + ((i * 0.19) % 0.5),
      polar,
    });
  }
  return list;
}

function createInitialWindStreaks(): WindStreak[] {
  const streaks: WindStreak[] = [];
  for (let i = 0; i < 24; i++) {
    const band = ((i / 24) * 2 - 1) * 0.85;
    streaks.push({
      lat: band,
      lon: (i * 1.6180339) % (Math.PI * 2),
      length: 0.22 + ((i * 0.13) % 0.35),
      speed: 0.65 + ((i * 0.11) % 0.6),
      alpha: 0.25 + ((i * 0.17) % 0.45),
    });
  }
  return streaks;
}

export function createInitialSimState(): SimState {
  return {
    screen: 'title',
    paused: false,
    viewMode: 'cutaway',
    omega: DEFAULT_OMEGA,
    targetOmega: DEFAULT_OMEGA,
    spinAngle: 0.4,
    terminatorPhase: 0.75,
    mantlePhase: 0,
    elapsedTime: 0,
    metrics: computeGeophysics(DEFAULT_OMEGA),
    storms: createInitialStorms(),
    escapeParticles: createInitialEscapeParticles(),
    windStreaks: createInitialWindStreaks(),
  };
}

export function stepSimulation(state: SimState, dtSeconds: number): void {
  const dt = Math.max(0, Math.min(0.1, dtSeconds));
  if (dt <= 0) return;

  // Smoothly interpolate omega toward targetOmega even when paused so slider feels instant & fluid
  const diff = state.targetOmega - state.omega;
  if (Math.abs(diff) > 0.0005) {
    const rate = Math.min(1, dt * 8.5);
    state.omega = clampOmega(state.omega + diff * rate);
  } else {
    state.omega = state.targetOmega;
  }

  state.metrics = computeGeophysics(state.omega);

  if (state.paused) return;

  state.elapsedTime += dt;

  // Planet rotation speed (visual radians/sec: ~0.42 rad/s at 1.0x)
  const angularVel = 0.42 * state.omega;
  state.spinAngle = (state.spinAngle + angularVel * dt) % (Math.PI * 2);

  // Day/night terminator sweep advances with spin
  state.terminatorPhase = (state.terminatorPhase + angularVel * 0.65 * dt) % (Math.PI * 2);

  // Mantle convection subtle churn
  state.mantlePhase = (state.mantlePhase + dt * (0.28 + 0.12 * state.omega)) % (Math.PI * 2);

  // Spin storm spirals faster as Coriolis intensity increases
  const stormSpinRate = 1.6 * Math.pow(state.omega, 1.35);
  for (let i = 0; i < state.storms.length; i++) {
    const s = state.storms[i];
    s.phase = (s.phase + stormSpinRate * dt * s.hemisphere) % (Math.PI * 2);
    // Slight zonal drift relative to crust
    s.lon = (s.lon + dt * 0.08 * state.omega) % (Math.PI * 2);
  }

  // Update wind streaks
  const windVel = 0.35 * Math.pow(state.omega, 1.25);
  for (let i = 0; i < state.windStreaks.length; i++) {
    const w = state.windStreaks[i];
    w.lon = (w.lon + w.speed * windVel * dt) % (Math.PI * 2);
  }

  // Update atmospheric escape particles when stripFactor > 0
  if (state.metrics.stripFactor > 0.01) {
    const boost = 0.4 + state.metrics.stripFactor * 1.4;
    for (let i = 0; i < state.escapeParticles.length; i++) {
      const p = state.escapeParticles[i];
      p.dist += p.speed * boost * dt;
      p.angle += (p.polar ? 0.12 : 0.45) * dt * (p.angle > 0 ? 1 : -1);
      if (p.dist > 1.72) {
        p.dist = 1.02 + ((i * 0.07) % 0.14);
      }
    }
  }
}
