import EventEmitter from 'eventemitter3';
import type {
  CollapseInfo,
  ControlSettings,
  EcosystemState,
  GaugeBounds,
  GaugeZone,
  SeasonName,
} from './types';

export const TARGET_DAYS = 365;
/** Real seconds per 1 simulated day at 1x speed */
export const SECONDS_PER_DAY_1X = 3.0;

export const GAUGE_BOUNDS: Record<'o2' | 'co2' | 'n2', GaugeBounds> = {
  o2: { safeMin: 40, safeMax: 65, warnMin: 25, warnMax: 80 },
  co2: { safeMin: 32, safeMax: 58, warnMin: 18, warnMax: 74 },
  n2: { safeMin: 35, safeMax: 65, warnMin: 20, warnMax: 80 },
};

export interface SimEvents {
  'state-changed': (state: EcosystemState) => void;
  'equilibrium-restored': (metric: 'o2' | 'co2' | 'n2') => void;
  'leak-spawned': () => void;
  'leak-patched': () => void;
  'grazers-nudged': () => void;
  'warning-entered': (metric: 'o2' | 'co2' | 'n2') => void;
  'game-over': (collapse: CollapseInfo) => void;
  'victory': () => void;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function classifyZone(value: number, bounds: GaugeBounds): GaugeZone {
  if (value >= bounds.safeMin && value <= bounds.safeMax) return 'ok';
  if (value >= bounds.warnMin && value <= bounds.warnMax) return 'warn';
  return 'crit';
}

export function getSeason(day: number): SeasonName {
  const d = ((day - 1) % 365);
  if (d < 91) return 'Spring';
  if (d < 182) return 'Summer';
  if (d < 273) return 'Autumn';
  return 'Winter';
}

export class BiosphereSim extends EventEmitter<SimEvents> {
  public state: EcosystemState;
  private nextLeakDay = 18;
  private leakIdSeq = 1;
  private critTimerDays = 0;
  private hadImbalance = { o2: false, co2: false, n2: false };
  private rngSeed = 1337;

  constructor() {
    super();
    this.state = this.createInitialState('title');
  }

  private rand(): number {
    // Deterministic LCG for reproducible simulations
    this.rngSeed = (this.rngSeed * 1664525 + 1013904223) >>> 0;
    return this.rngSeed / 0xffffffff;
  }

  private createInitialState(screen: EcosystemState['screen']): EcosystemState {
    return {
      screen,
      day: 1,
      dayProgress: 0.22,
      season: 'Spring',
      speed: 1,
      o2: 52,
      co2: 46,
      n2: 50,
      producers: 52,
      algae: 22,
      microbes: 50,
      moisture: 55,
      detritus: 44,
      grazers: 3,
      grazeBoostDays: 0,
      controls: {
        light: 50,
        condensation: 50,
        grazePace: 1.0,
      },
      fracture: null,
      daylight: 0.72,
      plantHealth: 0.92,
      condensationRate: 0.5,
      zones: {
        o2: 'ok',
        co2: 'ok',
        n2: 'ok',
      },
      leaksPatched: 0,
      stabilisations: 0,
      collapse: null,
    };
  }

  public start(): void {
    this.reset('playing');
  }

  public reset(screen: EcosystemState['screen'] = 'playing'): void {
    this.rngSeed = 1337 + Math.floor(Math.random() * 10000);
    this.nextLeakDay = 16 + Math.floor(this.rand() * 8);
    this.critTimerDays = 0;
    this.hadImbalance = { o2: false, co2: false, n2: false };
    this.state = this.createInitialState(screen);
    this.emit('state-changed', this.state);
  }

  public setSpeed(speed: 0 | 1 | 2 | 4): void {
    this.state.speed = speed;
    this.emit('state-changed', this.state);
  }

  public setControl(key: keyof ControlSettings, value: number): void {
    if (key === 'light' || key === 'condensation') {
      this.state.controls[key] = clamp(Math.round(value), 0, 100);
    } else if (key === 'grazePace') {
      this.state.controls.grazePace = clamp(value, 0.4, 1.8);
    }
    this.emit('state-changed', this.state);
  }

  public nudgeGrazers(): void {
    if (this.state.screen !== 'playing') return;
    // Active grazing burst lasts 2.2 simulated days
    this.state.grazeBoostDays = Math.min(3.5, this.state.grazeBoostDays + 2.2);
    // Immediate small munch response so the player feels tactile feedback
    const trimmed = Math.min(4.5, Math.max(0, this.state.producers - 15) * 0.08 + 1.5);
    this.state.producers = clamp(this.state.producers - trimmed, 5, 100);
    this.state.algae = clamp(this.state.algae - Math.min(6, this.state.algae * 0.22), 2, 100);
    this.state.co2 = clamp(this.state.co2 + 1.6, 0, 100);
    this.state.detritus = clamp(this.state.detritus + 2.4, 0, 100);
    this.emit('grazers-nudged');
    this.emit('state-changed', this.state);
  }

  public patchLeak(): boolean {
    if (!this.state.fracture || this.state.screen !== 'playing') return false;
    this.state.fracture = null;
    this.state.leaksPatched += 1;
    // Schedule next micro-fracture 28–44 days later
    this.nextLeakDay = this.state.day + 28 + Math.floor(this.rand() * 17);
    this.emit('leak-patched');
    this.emit('state-changed', this.state);
    return true;
  }

  public spawnFracture(): void {
    if (this.state.fracture) return;
    // Pick an angle on the left or right glass curve so it is super clear and never overlaps the cork
    const side = this.rand() < 0.5 ? -1 : 1;
    const angle = side * (0.42 + this.rand() * 0.48);
    this.state.fracture = {
      id: this.leakIdSeq++,
      angle,
      severity: 0.75 + this.rand() * 0.25,
      ageDays: 0,
    };
    this.emit('leak-spawned');
    this.emit('state-changed', this.state);
  }

  /** Advance simulation by real seconds (respecting speed multiplier unless ignoreSpeed is true) */
  public step(realSeconds: number, ignoreSpeed = false): void {
    const s = this.state;
    if (s.screen === 'title') {
      // Gentle living animation on title screen without drifting gauges
      s.dayProgress = (s.dayProgress + realSeconds * 0.03) % 1;
      s.daylight = 0.6 + 0.25 * Math.sin(s.dayProgress * Math.PI * 2);
      return;
    }
    if (s.screen !== 'playing') return;

    const mult = ignoreSpeed ? 1 : s.speed;
    if (mult <= 0 || realSeconds <= 0) return;

    const totalSimDays = (realSeconds * mult) / SECONDS_PER_DAY_1X;
    // Substep to keep differential equations rock-solid even at 4x or large sim() calls
    const maxStep = 0.08;
    let remaining = totalSimDays;
    while (remaining > 1e-6 && s.screen === 'playing') {
      const dt = Math.min(remaining, maxStep);
      this.stepSimDays(dt);
      remaining -= dt;
    }

    this.emit('state-changed', s);
  }

  private stepSimDays(dt: number): void {
    const s = this.state;
    const prevZones = { ...s.zones };

    // 1. Advance time & season
    s.dayProgress += dt;
    while (s.dayProgress >= 1) {
      s.dayProgress -= 1;
      s.day += 1;
      s.season = getSeason(s.day);
      if (s.day >= TARGET_DAYS) {
        s.day = TARGET_DAYS;
        s.screen = 'victory';
        this.emit('victory');
        return;
      }
    }

    // Seasonal ambient sun variation: Spring ~1.0, Summer ~1.22, Autumn ~0.92, Winter ~0.76
    const yearPhase = ((s.day + s.dayProgress - 1) / 365) * Math.PI * 2;
    const seasonalSun = 1.0 + 0.22 * Math.sin(yearPhase - 0.35);

    // Diurnal daylight curve (0..1)
    const diurnal = Math.max(0, Math.sin(s.dayProgress * Math.PI * 1.42));
    const lampSetting = s.controls.light / 50; // 0..2, 1.0 at 50%
    const effectiveLight = clamp(
      (0.28 + 0.72 * diurnal) * seasonalSun * (0.35 + 0.78 * lampSetting),
      0.08,
      2.1
    );
    s.daylight = clamp(effectiveLight * 0.68, 0.12, 1.0);

    // 2. Water Cycle (Evaporation vs Condensation)
    const condSetting = s.controls.condensation / 50; // 0..2, 1.0 at 50%
    const evaporation = (0.65 + 0.55 * effectiveLight) * 7.5;
    const condensationReturn = (0.35 + 0.85 * condSetting) * 7.5;
    s.moisture = clamp(s.moisture + (condensationReturn - evaporation) * dt * 0.75, 4, 98);
    s.condensationRate = clamp(0.18 + condSetting * 0.42 + (s.moisture / 100) * 0.25, 0.1, 1.0);

    // Hydration factor peaks between 40..72%
    const hydrationFactor =
      s.moisture < 35
        ? clamp(s.moisture / 35, 0.15, 1)
        : s.moisture > 78
          ? clamp(1 - (s.moisture - 78) / 45, 0.45, 1)
          : 1.0;

    // 3. Producers (Plants + Pond Algae) Photosynthesis
    const co2Factor = clamp(s.co2 / 44, 0.12, 1.55);
    const n2Factor = clamp(s.n2 / 48, 0.15, 1.55);
    const producerMass = (s.producers + s.algae * 0.42) / 60;
    const photosynthesis = 7.4 * effectiveLight * hydrationFactor * co2Factor * n2Factor * producerMass;

    // 4. Herbivore Grazing & Respiration (Snails)
    if (s.grazeBoostDays > 0) {
      s.grazeBoostDays = Math.max(0, s.grazeBoostDays - dt);
    }
    const boostMult = s.grazeBoostDays > 0 ? 1.85 : 1.0;
    const grazeActivity = s.controls.grazePace * boostMult;
    const foodAvail = clamp((s.producers + s.algae * 0.6) / 52, 0.25, 1.6);
    const snailRespiration = 4.4 * grazeActivity * clamp(s.o2 / 48, 0.2, 1.35);
    const grazingEat = 5.4 * grazeActivity * foodAvail;

    // 5. Decomposer Microbes in Soil
    // Microbes slow down if soil is too dry or waterlogged
    const microbeEnv =
      s.moisture < 28
        ? clamp(s.moisture / 28, 0.2, 1)
        : s.moisture > 80
          ? clamp(1 - (s.moisture - 80) / 30, 0.25, 1)
          : 1.0;
    const decompRate = 4.8 * (s.microbes / 50) * microbeEnv * clamp(s.detritus / 42, 0.2, 1.6);

    // 6. Micro-Fracture Gas Leak Event
    if (!s.fracture && s.day >= this.nextLeakDay) {
      this.spawnFracture();
    }
    let leakO2Drain = 0;
    if (s.fracture) {
      s.fracture.ageDays += dt;
      leakO2Drain = 6.8 * s.fracture.severity;
    }

    // 7. Apply Closed-Loop Fluxes
    // O2: +photosynthesis, -snailRespiration, -microbe respiration, -leak
    const dO2 = (photosynthesis * 1.02 - snailRespiration * 0.96 - decompRate * 0.56 - leakO2Drain) * dt;
    // CO2: +snailRespiration, +decompRate, -photosynthesis
    const dCO2 = (snailRespiration * 0.94 + decompRate * 0.64 - photosynthesis * 0.98) * dt;
    // N2 (usable nitrogen): +decompRate, -plant/algae uptake
    const dN2 = (decompRate * 1.12 - photosynthesis * 0.72) * dt;

    // Producer biomass: grows with photosynthesis, trimmed by grazers & natural senescence
    const senescence = (0.018 * s.producers + (1 - hydrationFactor) * 3.8);
    const dProducers = (photosynthesis * 0.86 - grazingEat * 0.78 - senescence) * dt;

    // Algae blooms rapidly when N2 > 62 and light is bright; trimmed by grazing
    const algaeBloomDrive =
      Math.max(0, (s.n2 - 54) / 26) * effectiveLight * 5.2 +
      Math.max(0, (s.moisture - 72) / 25) * 2.4;
    const algaeTrim = grazingEat * 0.55 + 1.1;
    const dAlgae = (algaeBloomDrive - algaeTrim) * dt;

    // Detritus: fed by grazing waste + plant senescence, consumed by decomposers
    const dDetritus = (grazingEat * 0.58 + senescence * 0.85 - decompRate * 0.96) * dt;

    // Microbes adapt gently toward detritus & healthy moisture
    const targetMicrobes = clamp(32 + s.detritus * 0.45 * microbeEnv, 14, 92);
    const dMicrobes = (targetMicrobes - s.microbes) * 0.35 * dt;

    s.o2 = clamp(s.o2 + dO2, 0, 100);
    s.co2 = clamp(s.co2 + dCO2, 0, 100);
    s.n2 = clamp(s.n2 + dN2, 0, 100);
    s.producers = clamp(s.producers + dProducers, 0, 100);
    s.algae = clamp(s.algae + dAlgae, 2, 100);
    s.detritus = clamp(s.detritus + dDetritus, 5, 100);
    s.microbes = clamp(s.microbes + dMicrobes, 8, 100);

    // Visual plant health reflects hydration + non-toxic gas state
    const healthTarget = clamp(
      hydrationFactor *
        (s.co2 < 15 ? 0.45 : 1) *
        (s.n2 < 18 ? 0.55 : 1) *
        (s.producers > 85 ? 0.78 : 1),
      0.15,
      1.0
    );
    s.plantHealth += (healthTarget - s.plantHealth) * Math.min(1, dt * 1.4);

    // Visual snail count adapts slightly to grazePace (2..4)
    s.grazers = s.controls.grazePace > 1.3 ? 4 : s.controls.grazePace < 0.75 ? 2 : 3;

    // 8. Evaluate Zones, Warnings, & Equilibrium Restorations
    const metrics: Array<'o2' | 'co2' | 'n2'> = ['o2', 'co2', 'n2'];
    for (const m of metrics) {
      const nextZone = classifyZone(s[m], GAUGE_BOUNDS[m]);
      s.zones[m] = nextZone;
      if (nextZone === 'warn' || nextZone === 'crit') {
        this.hadImbalance[m] = true;
        if (prevZones[m] !== 'crit' && nextZone === 'crit') {
          this.emit('warning-entered', m);
        }
      } else if (nextZone === 'ok' && this.hadImbalance[m]) {
        this.hadImbalance[m] = false;
        s.stabilisations += 1;
        this.emit('equilibrium-restored', m);
      }
    }

    // 9. Check Collapse Conditions
    const collapse = this.checkCollapse(dt);
    if (collapse) {
      s.collapse = collapse;
      s.screen = 'gameover';
      this.emit('game-over', collapse);
    }
  }

  private checkCollapse(dt: number): CollapseInfo | null {
    const s = this.state;
    if (s.o2 <= 8) {
      return {
        title: 'Oxygen Crash (Hypoxia)',
        reason: 'O₂ fell to lethal levels.',
        detail:
          'Without enough oxygen, the snails and aerobic soil microbes suffocated. Patch glass leaks quickly and raise the sunlamp to boost photosynthesis.',
      };
    }
    if (s.o2 >= 94) {
      return {
        title: 'Hyperoxic Burnout',
        reason: 'O₂ built up to extreme levels.',
        detail:
          'Unchecked photosynthesis flooded the sealed dome with oxygen while starving carbon. Lower the sunlamp and nudge grazers to restore balance.',
      };
    }
    if (s.co2 >= 88) {
      return {
        title: 'Toxic CO₂ Spike',
        reason: 'CO₂ climbed to suffocating acidity.',
        detail:
          'Respiration outpaced photosynthesis, turning the sealed air acidic. Increase sunlamp light and calm grazing so plants can draw down CO₂.',
      };
    }
    if (s.co2 <= 6) {
      return {
        title: 'Carbon Starvation',
        reason: 'CO₂ was completely depleted.',
        detail:
          'Overgrown plants consumed every trace of carbon dioxide, halting photosynthesis. Nudge snail grazers and dim the sunlamp when CO₂ dips.',
      };
    }
    if (s.n2 <= 7) {
      return {
        title: 'Nitrogen Famine',
        reason: 'Usable nitrogen ran dry.',
        detail:
          'Plants depleted soil nutrients faster than microbes could recycle waste. Keep moisture balanced and nudge grazers to feed the soil loop.',
      };
    }
    if (s.n2 >= 92) {
      return {
        title: 'Nitrogen / Algae Toxicity',
        reason: 'Excess nitrogen triggered a toxic bloom.',
        detail:
          'Runaway nutrients fueled a choking pond algae bloom that poisoned the dome. Nudge grazers to clear algae and moderate condensation.',
      };
    }
    if (s.producers <= 6) {
      return {
        title: 'Flora Extinction',
        reason: 'All plants withered inside the dome.',
        detail:
          'Without producers to capture sunlight, the closed biosphere could no longer renew oxygen. Keep moisture steady and avoid over-grazing.',
      };
    }

    // Track prolonged simultaneous critical state as secondary safety
    const critCount =
      (s.zones.o2 === 'crit' ? 1 : 0) +
      (s.zones.co2 === 'crit' ? 1 : 0) +
      (s.zones.n2 === 'crit' ? 1 : 0);
    if (critCount >= 2) {
      this.critTimerDays += dt;
      if (this.critTimerDays >= 6.5) {
        return {
          title: 'Cascading Loop Collapse',
          reason: 'Multiple gas & nutrient loops failed together.',
          detail:
            'In a sealed biosphere, one runaway imbalance quickly cascades into the others. Watch the ring gauges and adjust light, condensation, and grazing early.',
        };
      }
    } else {
      this.critTimerDays = Math.max(0, this.critTimerDays - dt * 0.5);
    }

    return null;
  }
}
