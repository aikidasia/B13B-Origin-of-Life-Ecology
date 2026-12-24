import {
  AlertLevel,
  GeyserEvent,
  InterventionId,
  InterventionState,
  ScenarioId,
  ShockwavePulse,
  VolcanoTelemetry,
} from '../types';

export interface SeismoSample {
  raw: number; // combined surface + deep + charge
  filtered: number; // deep harmonic + charge with surface noise attenuated by sensorGain
  surface: number; // shallow geyser tremor
  charge: number; // seismic charge pulse
}

interface ScenarioConfig {
  silicaPct: number;
  gasInflowPct: number;
  sensorGainPct: number;
  chamberTempC: number;
  gasPressurePct: number;
  faultStressPct: number;
  statusNote: string;
}

const SCENARIOS: Record<ScenarioId, ScenarioConfig> = {
  realistic: {
    silicaPct: 68,
    gasInflowPct: 26,
    sensorGainPct: 58,
    chamberTempC: 755,
    gasPressurePct: 28,
    faultStressPct: 16,
    statusNote: 'Chamber is ~85% solid crystal mush. Periodic geysers are normal.',
  },
  gas_crisis: {
    silicaPct: 66,
    gasInflowPct: 76,
    sensorGainPct: 42,
    chamberTempC: 838,
    gasPressurePct: 62,
    faultStressPct: 44,
    statusNote: 'Volatile gas surge detected. Bleed pressure and cool chamber.',
  },
  silica_lockup: {
    silicaPct: 74,
    gasInflowPct: 86,
    sensorGainPct: 32,
    chamberTempC: 882,
    gasPressurePct: 74,
    faultStressPct: 58,
    statusNote: 'High-silica rhyolitic lockup trapping gas! Pin faults & vent now.',
  },
};

export interface SimCallbacks {
  onGeyser?: (ev: GeyserEvent) => void;
  onIntervention?: (id: InterventionId) => void;
  onAlertChange?: (level: AlertLevel) => void;
  onEruptionStart?: () => void;
  onEruptionComplete?: () => void;
}

export class VolcanoSim {
  public telemetry: VolcanoTelemetry;
  public interventions: Record<InterventionId, InterventionState>;
  public activeGeysers: GeyserEvent[] = [];
  public shockwaves: ShockwavePulse[] = [];
  public seismoHistory: SeismoSample[] = [];
  public readonly maxSeismoSamples = 200;

  private simTime = 0;
  private nextGeyserIn = 4.0;
  private seismoSampleAccum = 0;
  private prevAlert: AlertLevel = 'calm';
  private rngState = 1337;
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.interventions = this.createInterventions();
    this.telemetry = this.createInitialTelemetry('realistic');
    this.seedSeismoHistory();
  }

  private createInterventions(): Record<InterventionId, InterventionState> {
    return {
      cold_water: {
        id: 'cold_water',
        label: 'Inject Cold Water',
        shortLabel: 'Cold Water',
        hotkey: '1',
        cooldown: 0,
        maxCooldown: 6.5,
        activeTimer: 0,
        description: 'Pumps cold water deep into crust to lower chamber temp & increase solid mush.',
      },
      bleed_gas: {
        id: 'bleed_gas',
        label: 'Bleed Gas Valves',
        shortLabel: 'Bleed Gas',
        hotkey: '2',
        cooldown: 0,
        maxCooldown: 5.5,
        activeTimer: 0,
        description: 'Safely vents trapped volatile gas pressure through deep relief manifolds.',
      },
      heat_sinks: {
        id: 'heat_sinks',
        label: 'Divert Heat Sinks',
        shortLabel: 'Heat Sinks',
        hotkey: '3',
        cooldown: 0,
        maxCooldown: 6.0,
        activeTimer: 0,
        description: 'Channels superheated water into underground sinks to calm geysers & crust heat.',
      },
      dampeners: {
        id: 'dampeners',
        label: 'Hydraulic Dampeners',
        shortLabel: 'Dampeners',
        hotkey: '4',
        cooldown: 0,
        maxCooldown: 7.5,
        activeTimer: 0,
        description: 'Clamps unstable caldera fault lines to arrest seismic slip and harmonic tremors.',
      },
      seismic_charge: {
        id: 'seismic_charge',
        label: 'Seismic Charge',
        shortLabel: 'Seismic Charge',
        hotkey: '5',
        cooldown: 0,
        maxCooldown: 8.5,
        activeTimer: 0,
        description: 'Drops an explosive pulse down the shaft to map magma chamber crystal-mush cavities.',
      },
    };
  }

  private createInitialTelemetry(scenario: ScenarioId): VolcanoTelemetry {
    const cfg = SCENARIOS[scenario];
    const t: VolcanoTelemetry = {
      silicaPct: cfg.silicaPct,
      gasInflowPct: cfg.gasInflowPct,
      sensorGainPct: cfg.sensorGainPct,
      chamberTempC: cfg.chamberTempC,
      crystalMushPct: 85,
      viscosityLog: 6.8,
      gasPressurePct: cfg.gasPressurePct,
      gasPressureMPa: 120,
      faultStressPct: cfg.faultStressPct,
      eruptionRiskPct: 12,
      surfaceNoise: 0.08,
      deepHarmonic: 0.05,
      chargeEcho: 0,
      cavityScanTimer: 0,
      projectedVEI: 4,
      projectedCoolingC: 0.8,
      ashVolumeKm3: 12,
      alertLevel: 'calm',
      seismicDiagnosis: 'CALM CRYSTAL MUSH',
      statusNote: cfg.statusNote,
      scenario,
      daysElapsed: 0,
      score: 0,
      eruptionTimer: 0,
      eruptionTriggered: false,
      interventionsUsed: 0,
    };
    this.recomputeDerived(t);
    return t;
  }

  public reset(scenario: ScenarioId = this.telemetry.scenario): void {
    this.simTime = 0;
    this.nextGeyserIn = 3.2;
    this.seismoSampleAccum = 0;
    this.rngState = 1337 + (scenario === 'gas_crisis' ? 101 : scenario === 'silica_lockup' ? 202 : 0);
    this.activeGeysers = [];
    this.shockwaves = [];
    this.interventions = this.createInterventions();
    this.telemetry = this.createInitialTelemetry(scenario);
    this.prevAlert = this.telemetry.alertLevel;
    this.seedSeismoHistory();
  }

  private seedSeismoHistory(): void {
    this.seismoHistory = [];
    for (let i = 0; i < this.maxSeismoSamples; i++) {
      const wobble = Math.sin(i * 0.25) * 0.03;
      this.seismoHistory.push({ raw: wobble, filtered: wobble * 0.5, surface: 0, charge: 0 });
    }
  }

  private rand(): number {
    // Deterministic LCG for reproducible simulation
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  public setParameter(param: 'silicaPct' | 'gasInflowPct' | 'sensorGainPct', value: number): void {
    const t = this.telemetry;
    if (param === 'silicaPct') {
      t.silicaPct = clamp(value, 45, 75);
    } else if (param === 'gasInflowPct') {
      t.gasInflowPct = clamp(value, 10, 100);
    } else if (param === 'sensorGainPct') {
      t.sensorGainPct = clamp(value, 0, 100);
    }
    this.recomputeDerived(t);
  }

  public triggerIntervention(id: InterventionId): boolean {
    const item = this.interventions[id];
    const t = this.telemetry;
    if (!item || item.cooldown > 0 || t.eruptionTriggered) return false;

    item.cooldown = item.maxCooldown;
    t.interventionsUsed += 1;

    switch (id) {
      case 'cold_water':
        item.activeTimer = 2.8;
        t.chamberTempC = clamp(t.chamberTempC - 26, 705, 980);
        // Trade-off: flashing cold water into hot rock adds brief minor hydrothermal steam
        t.gasPressurePct = clamp(t.gasPressurePct + 2.5, 0, 100);
        t.surfaceNoise = clamp(t.surfaceNoise + 0.25, 0, 1);
        t.score += 40;
        t.statusNote = 'Cold water injected deep into crust: chamber cooling, crystal mush rising.';
        break;

      case 'bleed_gas':
        item.activeTimer = 2.4;
        t.gasPressurePct = clamp(t.gasPressurePct - 18, 0, 100);
        t.eruptionRiskPct = clamp(t.eruptionRiskPct - 8, 0, 100);
        t.score += 45;
        t.statusNote = 'Relief valves open: excess dissolved gas safely vented from upper chamber.';
        break;

      case 'heat_sinks':
        item.activeTimer = 3.2;
        t.chamberTempC = clamp(t.chamberTempC - 12, 705, 980);
        t.faultStressPct = clamp(t.faultStressPct - 8, 0, 100);
        t.surfaceNoise *= 0.25;
        // Calm active geysers
        for (const g of this.activeGeysers) {
          g.intensity *= 0.35;
        }
        t.score += 40;
        t.statusNote = 'Superheated water diverted into underground heat sinks: geysers stabilized.';
        break;

      case 'dampeners':
        item.activeTimer = 4.0;
        t.faultStressPct = clamp(t.faultStressPct - 26, 0, 100);
        t.eruptionRiskPct = clamp(t.eruptionRiskPct - 10, 0, 100);
        t.score += 50;
        t.statusNote = 'Hydraulic dampeners locked onto caldera faults: slip risk suppressed.';
        break;

      case 'seismic_charge':
        item.activeTimer = 2.0;
        t.chargeEcho = 1.0;
        t.cavityScanTimer = 10.0;
        t.score += 65;
        this.shockwaves.push({
          xNorm: 0.5,
          yNorm: 0.56,
          radius: 0.01,
          maxRadius: 0.48,
          alpha: 1.0,
          color: 0x38f2ff,
        });
        t.statusNote = `Seismic charge reflection mapped: ${Math.round(t.crystalMushPct)}% solid crystal mush cavity structure.`;
        break;
    }

    this.recomputeDerived(t);
    this.callbacks.onIntervention?.(id);
    return true;
  }

  public step(dt: number, isPlaying: boolean): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.simTime += safeDt;
    const t = this.telemetry;

    // Update cooldowns & active timers
    for (const key of Object.keys(this.interventions) as InterventionId[]) {
      const item = this.interventions[key];
      if (item.cooldown > 0) item.cooldown = Math.max(0, item.cooldown - safeDt);
      if (item.activeTimer > 0) item.activeTimer = Math.max(0, item.activeTimer - safeDt);
    }

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.radius += safeDt * 0.42;
      s.alpha = Math.max(0, 1 - s.radius / s.maxRadius);
      if (s.radius >= s.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    // Decay charge echo & cavity scan timer
    if (t.chargeEcho > 0) t.chargeEcho = Math.max(0, t.chargeEcho - safeDt * 1.15);
    if (t.cavityScanTimer > 0) t.cavityScanTimer = Math.max(0, t.cavityScanTimer - safeDt);

    // Periodic calm hydrothermal geysers (happen on title screen too for live feel!)
    this.nextGeyserIn -= safeDt;
    if (this.nextGeyserIn <= 0 && !t.eruptionTriggered) {
      const geyserSpots = [0.33, 0.44, 0.58, 0.67];
      const spot = geyserSpots[Math.floor(this.rand() * geyserSpots.length)];
      const heatFactor = clamp((t.chamberTempC - 720) / 220, 0.25, 1.0);
      const ev: GeyserEvent = {
        xNorm: spot,
        intensity: 0.45 + heatFactor * 0.45,
        timer: 0,
        duration: 2.6 + this.rand() * 1.4,
      };
      this.activeGeysers.push(ev);
      this.callbacks.onGeyser?.(ev);
      this.nextGeyserIn = 5.0 + this.rand() * 5.0 - heatFactor * 1.6;
    }

    // Update active geysers and surface noise
    let geyserNoise = 0;
    for (let i = this.activeGeysers.length - 1; i >= 0; i--) {
      const g = this.activeGeysers[i];
      g.timer += safeDt;
      const p = g.timer / g.duration;
      if (p >= 1) {
        this.activeGeysers.splice(i, 1);
      } else {
        const env = Math.sin(Math.PI * p);
        geyserNoise = Math.max(geyserNoise, env * g.intensity * 0.72);
      }
    }
    t.surfaceNoise = clamp(t.surfaceNoise * Math.exp(-safeDt * 2.5) + geyserNoise * safeDt * 4.2, 0.03, 1.0);

    // If eruption is already triggered, advance eruption sequence
    if (t.eruptionTriggered) {
      const prevTimer = t.eruptionTimer;
      t.eruptionTimer += safeDt;
      t.deepHarmonic = 1.0;
      t.alertLevel = 'erupting';
      t.seismicDiagnosis = 'CALDERA BREACH — ERUPTION';
      this.sampleSeismograph(safeDt);
      if (prevTimer < 3.1 && t.eruptionTimer >= 3.1) {
        this.callbacks.onEruptionComplete?.();
      }
      return;
    }

    // Core geophysical evolution only runs actively while playing
    if (isPlaying) {
      t.daysElapsed += safeDt * 1.25;

      // Normalized viscosity factor: 0 (basaltic runny) to 1 (rhyolitic thick)
      const silicaNorm = (t.silicaPct - 45) / 30;
      const gasNorm = t.gasInflowPct / 100;

      // Temperature drifts toward a geothermal equilibrium driven by gas/mantle plume input
      const targetTemp = 748 + gasNorm * 142 + silicaNorm * 24;
      const tempRate = this.interventions.cold_water.activeTimer > 0 ? -9.5 : (targetTemp - t.chamberTempC) * 0.045;
      t.chamberTempC = clamp(t.chamberTempC + tempRate * safeDt, 705, 980);

      // Gas pressure balance: inflow traps strongly when silica/viscosity is high; escapes freely when runny
      const trappingCoeff = 0.25 + silicaNorm * 0.95; // high silica traps gas bubbles!
      const naturalVent = (1.15 - silicaNorm * 0.88) * (t.gasPressurePct / 100) * 8.2;
      const activeBleed = this.interventions.bleed_gas.activeTimer > 0 ? 7.5 : 0;
      const gasDelta = gasNorm * trappingCoeff * 7.4 - naturalVent - activeBleed;
      t.gasPressurePct = clamp(t.gasPressurePct + gasDelta * safeDt, 4, 100);

      // Recompute derived crystal mush & viscosity
      this.recomputeDerived(t);

      // Fault stress builds when high gas pressure presses against a mobile chamber (>35% melt)
      const meltFrac = (100 - t.crystalMushPct) / 100;
      const pressurePush = Math.max(0, t.gasPressurePct - 48) * 0.16 * (0.45 + meltFrac * 0.9);
      const naturalRelax = (1 - meltFrac * 0.4) * 1.9;
      const dampenerHold = this.interventions.dampeners.activeTimer > 0 ? 11.5 : 0;
      const heatSinkRelief = this.interventions.heat_sinks.activeTimer > 0 ? 2.8 : 0;
      t.faultStressPct = clamp(
        t.faultStressPct + (pressurePush - naturalRelax - dampenerHold - heatSinkRelief) * safeDt,
        4,
        100
      );

      // Deep harmonic tremor (true eruption precursor)
      const harmonicTarget = clamp(
        (Math.max(0, t.gasPressurePct - 35) / 65) * 0.55 +
          (Math.max(0, t.faultStressPct - 30) / 70) * 0.35 +
          Math.max(0, meltFrac - 0.25) * 0.35,
        0.02,
        1.0
      );
      t.deepHarmonic += (harmonicTarget - t.deepHarmonic) * Math.min(1, safeDt * 2.5);

      // Eruption Risk calculation:
      // Real science: even high silica won't erupt if chamber is mostly solid crystal mush (>75% solid) & low pressure!
      const mobilityFactor = clamp((78 - t.crystalMushPct) / 48, 0.08, 1.0);
      const riskTarget = clamp(
        (t.gasPressurePct * 0.52 + t.faultStressPct * 0.38 + silicaNorm * 22) * (0.35 + mobilityFactor * 0.78),
        0,
        100
      );
      const riskSpeed = riskTarget > t.eruptionRiskPct ? 0.28 : 0.42;
      t.eruptionRiskPct = clamp(t.eruptionRiskPct + (riskTarget - t.eruptionRiskPct) * riskSpeed * safeDt * 3.0, 0, 100);

      // Score accumulation: reward keeping chamber stable + tuning seismic filter well
      const filterQuality = 1 - Math.abs(t.sensorGainPct - 62) / 62;
      if (t.eruptionRiskPct < 75) {
        t.score += (6 + filterQuality * 6) * safeDt;
      }

      // Check eruption trigger condition
      if (t.eruptionRiskPct >= 97.5 && t.gasPressurePct >= 82 && t.faultStressPct >= 70) {
        t.eruptionTriggered = true;
        t.eruptionTimer = 0;
        t.alertLevel = 'erupting';
        t.seismicDiagnosis = 'CALDERA BREACH — ERUPTION';
        t.statusNote = 'CRITICAL CONTAINMENT FAILURE: Pyroclastic conduit breached caldera surface!';
        this.shockwaves.push({
          xNorm: 0.5,
          yNorm: 0.38,
          radius: 0.02,
          maxRadius: 0.85,
          alpha: 1.0,
          color: 0xff4b2b,
        });
        this.callbacks.onEruptionStart?.();
      }
    }

    this.recomputeDerived(t);
    this.updateAlertState();
    this.sampleSeismograph(safeDt);
  }

  private recomputeDerived(t: VolcanoTelemetry): void {
    const silicaNorm = (t.silicaPct - 45) / 30; // 0..1

    // Crystal mush % solid: at 740°C -> ~90% solid; at 920°C -> ~30% solid
    const meltFrac = clamp((t.chamberTempC - 720) / 235, 0.06, 0.82);
    t.crystalMushPct = clamp((1 - meltFrac) * 100, 18, 94);

    // Viscosity log10(Pa*s): basaltic ~2.6, andesitic ~5.0, rhyolitic ~7.8..8.4
    const tempReduction = clamp((t.chamberTempC - 750) / 220, 0, 1) * 0.7;
    t.viscosityLog = clamp(2.6 + silicaNorm * 5.6 - tempReduction, 2.2, 8.5);

    // Gas pressure in MPa
    t.gasPressureMPa = Math.round(45 + t.gasPressurePct * 3.75);

    // Stratospheric Ash Cooling Model (projected if eruption happens at current parameters)
    // High silica + high trapped gas + low crystal mush (more liquid melt) -> explosive VEI 7-8 ash plume!
    const explosivity = clamp(
      silicaNorm * 0.48 + (t.gasPressurePct / 100) * 0.34 + meltFrac * 0.32,
      0.08,
      1.0
    );
    t.projectedVEI = Math.round(clamp(2 + explosivity * 6, 2, 8));
    t.ashVolumeKm3 = Math.round(Math.pow(10, explosivity * 3.05) * 10) / 10;
    t.projectedCoolingC = Math.round((0.15 + Math.pow(explosivity, 1.85) * 7.6) * 10) / 10;
  }

  private updateAlertState(): void {
    const t = this.telemetry;
    if (t.eruptionTriggered) {
      t.alertLevel = 'erupting';
      return;
    }

    let next: AlertLevel = 'calm';
    if (t.eruptionRiskPct >= 74 || t.gasPressurePct >= 82 || t.faultStressPct >= 76) {
      next = 'critical';
      t.seismicDiagnosis = 'DEEP HARMONIC PRECURSOR';
    } else if (t.eruptionRiskPct >= 46 || t.deepHarmonic >= 0.42) {
      next = 'elevated';
      t.seismicDiagnosis = 'ELEVATED DEEP TREMOR';
    } else if (t.surfaceNoise >= 0.34) {
      next = 'geyser';
      t.seismicDiagnosis =
        t.sensorGainPct >= 48 ? 'HARMLESS GEYSER NOISE' : 'NOISY SURFACE SIGNAL';
    } else {
      next = 'calm';
      t.seismicDiagnosis = 'CALM CRYSTAL MUSH';
    }

    t.alertLevel = next;
    if (next !== this.prevAlert) {
      this.prevAlert = next;
      this.callbacks.onAlertChange?.(next);
    }
  }

  private sampleSeismograph(dt: number): void {
    this.seismoSampleAccum += dt;
    const step = 1 / 30; // 30 Hz scrolling trace
    const t = this.telemetry;

    while (this.seismoSampleAccum >= step) {
      this.seismoSampleAccum -= step;
      const time = this.simTime;

      // Surface geyser noise: jagged high-frequency chatter
      const surfaceWave =
        (Math.sin(time * 41) * 0.5 + Math.sin(time * 67 + 1.3) * 0.35 + (this.rand() - 0.5) * 0.6) *
        t.surfaceNoise;

      // Deep harmonic tremor: rhythmic low-frequency resonant oscillation (distinctive volcanology signature!)
      const harmonicWave =
        (Math.sin(time * 13.5) * 0.72 + Math.sin(time * 27.0) * 0.28) * t.deepHarmonic;

      // Seismic charge reflection: crisp damped sonar burst
      const chargeWave = Math.sin(time * 54) * t.chargeEcho * 0.95;

      // Sensor Gain / Filter:
      // Low gain (0-35%): passes lots of surface noise, obscures deep signal
      // High gain (55-100%): attenuates shallow geyser noise and boosts deep harmonic clarity
      const filterAtten = clamp(1 - (t.sensorGainPct / 100) * 0.88, 0.1, 1.0);
      const deepBoost = 0.7 + (t.sensorGainPct / 100) * 0.65;

      const raw = clamp(surfaceWave * 0.85 + harmonicWave * 0.75 + chargeWave, -1, 1);
      const filtered = clamp(
        surfaceWave * filterAtten * 0.55 + harmonicWave * deepBoost + chargeWave,
        -1,
        1
      );

      this.seismoHistory.push({
        raw,
        filtered,
        surface: clamp(surfaceWave, -1, 1),
        charge: clamp(chargeWave, -1, 1),
      });
      if (this.seismoHistory.length > this.maxSeismoSamples) {
        this.seismoHistory.shift();
      }
    }
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
