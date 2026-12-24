import EventEmitter from 'eventemitter3';
import { SECTOR_CONFIGS, buildSectorNeighbors } from './mapData';
import type {
  DustPlumeState,
  ScreenState,
  SectorState,
  SimEventAlert,
  SimSnapshot,
  ToolId,
} from './types';

export interface SimEvents {
  alert: (alert: SimEventAlert) => void;
  sfx: (key: 'plant' | 'rain' | 'scan' | 'fire' | 'tipping' | 'dust' | 'milestone' | 'click') => void;
  sectorFx: (payload: { sectorId: number; kind: 'plant' | 'rain' | 'fire' | 'dust' }) => void;
  stateChanged: (snapshot: SimSnapshot) => void;
}

const TIPPING_THRESHOLD = 45;
const CORRIDOR_COST = 12;
const SEEDING_COST = 22;
const SATELLITE_COST = 15;
const SEEDING_CD = 2.4;
const SATELLITE_CD = 6.0;
const SATELLITE_DURATION = 14.0;
const SECONDS_PER_YEAR = 18.0; // 18s real time = 1 ecological year

export class BiosphereSimulation extends EventEmitter<SimEvents> {
  public sectors: SectorState[] = [];
  private screen: ScreenState = 'title';
  private paused = false;

  private elapsedYears = 0;
  private lastMilestoneYear = 0;
  private score = 0;
  private lives = 100; // Tipping stability (0..100)
  private energy = 100;
  private readonly maxEnergy = 100;

  private activeTool: ToolId = 'corridor';
  private seedingCooldown = 0;
  private satelliteCooldown = 0;
  private satelliteActiveTimer = 0;
  private satelliteScanWave = 1;

  private fluxBillionTons = 19.2;
  private peakFluxBillionTons = 19.2;
  private moistureRecyclingPct = 82;
  private deforestationPct = 14.0;
  private carbonOutputMt = 120;

  private firesDoused = 0;
  private corridorsPlanted = 0;

  private fireSpawnTimer = 5.5;
  private tippingWarnCooldown = 0;
  private dust: DustPlumeState = {
    active: false,
    progress: 0,
    nextPulseIn: 16.0,
  };

  // Simple deterministic PRNG for reproducible sim(seconds)
  private rngState = 133742;

  constructor() {
    super();
    this.initSectors();
    this.recomputeMetrics(0);
  }

  private rand(): number {
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  private initSectors(): void {
    const neighborMap = buildSectorNeighbors(SECTOR_CONFIGS);
    this.sectors = SECTOR_CONFIGS.map((cfg) => ({
      ...cfg,
      neighbors: neighborMap.get(cfg.id) ?? [],
      canopy: cfg.initialCanopy,
      moisture: Math.min(100, cfg.initialCanopy * 0.92 + (1 - cfg.inlandDepth) * 14),
      buffer: cfg.zone === 'central_amazon' ? 12 : 0,
      fire: 0,
      droughtRisk: cfg.zone === 'southern_arc' ? 28 + (cfg.id % 5) * 6 : 8,
      phosphorus: 0,
      rainFxTimer: 0,
      plantFxTimer: 0,
    }));
  }

  public startGame(): void {
    this.rngState = 133742;
    this.initSectors();
    this.screen = 'playing';
    this.paused = false;
    this.elapsedYears = 0;
    this.lastMilestoneYear = 0;
    this.score = 0;
    this.lives = 100;
    this.energy = 100;
    this.activeTool = 'corridor';
    this.seedingCooldown = 0;
    this.satelliteCooldown = 0;
    this.satelliteActiveTimer = 0;
    this.satelliteScanWave = 1;
    this.firesDoused = 0;
    this.corridorsPlanted = 0;
    this.fireSpawnTimer = 4.5;
    this.tippingWarnCooldown = 0;
    this.peakFluxBillionTons = 19.2;
    this.dust = {
      active: false,
      progress: 0,
      nextPulseIn: 15.0,
    };
    this.recomputeMetrics(0);
    this.emit('alert', {
      text: 'MODEL LIVE · SUSTAIN MOISTURE RECYCLING ABOVE 45%',
      kind: 'info',
      duration: 4.5,
    });
    this.emit('stateChanged', this.getSnapshot());
  }

  public setPaused(p: boolean): void {
    if (this.screen !== 'playing') return;
    this.paused = p;
    this.emit('stateChanged', this.getSnapshot());
  }

  public togglePause(): boolean {
    if (this.screen !== 'playing') return false;
    this.paused = !this.paused;
    this.emit('sfx', 'click');
    this.emit('stateChanged', this.getSnapshot());
    return this.paused;
  }

  public selectTool(tool: ToolId): void {
    if (tool === 'satellite' && this.screen === 'playing' && !this.paused) {
      // Pressing 3 or clicking Sat-Track immediately fires a satellite scan if ready!
      this.activeTool = tool;
      if (this.satelliteCooldown <= 0 && this.energy >= SATELLITE_COST) {
        this.triggerSatellite();
      } else {
        this.emit('sfx', 'click');
        this.emit('stateChanged', this.getSnapshot());
      }
      return;
    }
    this.activeTool = tool;
    this.emit('sfx', 'click');
    this.emit('stateChanged', this.getSnapshot());
  }

  public triggerSatellite(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (this.satelliteCooldown > 0 || this.energy < SATELLITE_COST) return false;

    this.energy = Math.max(0, this.energy - SATELLITE_COST);
    this.satelliteCooldown = SATELLITE_CD;
    this.satelliteActiveTimer = SATELLITE_DURATION;
    this.satelliteScanWave = 0;

    // Count high-risk drought hotspots revealed
    const hotspots = this.sectors.filter((s) => s.fire <= 0 && s.droughtRisk >= 45).length;
    this.emit('sfx', 'scan');
    this.emit('alert', {
      text:
        hotspots > 0
          ? `ORBITAL SCAN: ${hotspots} DROUGHT HOTSPOT${hotspots > 1 ? 'S' : ''} DETECTED (+35% TOOL BOOST)`
          : 'ORBITAL SCAN ACTIVE · TELEMETRY LOCKED (+35% TOOL BOOST)',
      kind: 'info',
      duration: 4.0,
    });
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  public applyToolAtSector(sectorId: number, explicitTool?: ToolId): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    const tool = explicitTool ?? this.activeTool;
    const sector = this.sectors[sectorId];
    if (!sector) return false;

    const scanBoost = this.satelliteActiveTimer > 0 && sector.droughtRisk >= 42 ? 1.35 : 1.0;

    if (tool === 'satellite') {
      return this.triggerSatellite();
    }

    if (tool === 'corridor') {
      // Avoid wasting energy on an already maxed-out lush buffered sector
      if (sector.canopy >= 96 && sector.buffer >= 88 && sector.fire <= 0) return false;
      if (this.energy < CORRIDOR_COST) return false;

      this.energy = Math.max(0, this.energy - CORRIDOR_COST);
      sector.buffer = Math.min(100, sector.buffer + 56 * scanBoost);
      sector.canopy = Math.min(100, sector.canopy + 26 * scanBoost);
      sector.moisture = Math.min(100, sector.moisture + 14 * scanBoost);
      sector.droughtRisk = Math.max(0, sector.droughtRisk - 28 * scanBoost);
      if (sector.fire > 0) {
        sector.fire = Math.max(0, sector.fire - 24);
      }
      sector.plantFxTimer = 0.85;
      this.corridorsPlanted += 1;
      this.score += Math.round(25 * scanBoost);

      this.emit('sfx', 'plant');
      this.emit('sectorFx', { sectorId: sector.id, kind: 'plant' });
      this.emit('stateChanged', this.getSnapshot());
      return true;
    }

    if (tool === 'seeding') {
      if (this.seedingCooldown > 0 || this.energy < SEEDING_COST) return false;
      this.energy = Math.max(0, this.energy - SEEDING_COST);
      this.seedingCooldown = SEEDING_CD;

      let dousedAny = false;
      const targets = [sector, ...sector.neighbors.map((id) => this.sectors[id]).filter(Boolean)];
      targets.forEach((s, idx) => {
        const power = idx === 0 ? 1.0 : 0.68;
        const hadFire = s.fire > 5;
        s.fire = Math.max(0, s.fire - 95 * power * scanBoost);
        if (hadFire && s.fire <= 5) {
          s.fire = 0;
          this.firesDoused += 1;
          this.score += Math.round(90 * scanBoost);
          dousedAny = true;
        }
        s.moisture = Math.min(100, s.moisture + 46 * power * scanBoost);
        s.droughtRisk = Math.max(0, s.droughtRisk - 55 * power * scanBoost);
        s.canopy = Math.min(100, s.canopy + 8 * power);
        s.rainFxTimer = idx === 0 ? 2.6 : 1.9;
      });

      this.emit('sfx', 'rain');
      this.emit('sectorFx', { sectorId: sector.id, kind: 'rain' });
      if (dousedAny) {
        this.emit('alert', {
          text: `CLOUD-SEEDING RAINSTORM DOUSED FIRESTORM IN ${sector.name.toUpperCase()}`,
          kind: 'info',
          duration: 3.2,
        });
      }
      this.emit('stateChanged', this.getSnapshot());
      return true;
    }

    return false;
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.1);
    if (clampedDt <= 0) return;

    // Gentle idle animation timers on title screen
    if (this.screen === 'title') {
      this.dust.nextPulseIn -= clampedDt;
      if (this.dust.nextPulseIn <= 0 && !this.dust.active) {
        this.dust.active = true;
        this.dust.progress = 0;
      }
      if (this.dust.active) {
        this.dust.progress += clampedDt * 0.11;
        if (this.dust.progress >= 1) {
          this.dust.active = false;
          this.dust.progress = 0;
          this.dust.nextPulseIn = 14;
        }
      }
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;

    // Cooldowns & timers
    this.seedingCooldown = Math.max(0, this.seedingCooldown - clampedDt);
    this.satelliteCooldown = Math.max(0, this.satelliteCooldown - clampedDt);
    this.satelliteActiveTimer = Math.max(0, this.satelliteActiveTimer - clampedDt);
    if (this.satelliteScanWave < 1) {
      this.satelliteScanWave = Math.min(1, this.satelliteScanWave + clampedDt * 0.62);
    }
    this.tippingWarnCooldown = Math.max(0, this.tippingWarnCooldown - clampedDt);

    // Year & Season progression
    this.elapsedYears += clampedDt / SECONDS_PER_YEAR;
    const monthFrac = (this.elapsedYears % 1) * 12;
    const isDrySeason = monthFrac >= 5 && monthFrac < 10; // Jun-Oct dry season

    // Escalating climate & deforestation wave pressure with decades
    const difficulty = 1 + Math.min(2.2, this.elapsedYears * 0.085);

    // 5-Year & Decade Milestones
    const milestoneStep = Math.floor(this.elapsedYears / 5) * 5;
    if (milestoneStep >= 5 && milestoneStep > this.lastMilestoneYear) {
      this.lastMilestoneYear = milestoneStep;
      const isDecade = milestoneStep % 10 === 0;
      this.score += isDecade ? 600 : 300;
      this.energy = Math.min(this.maxEnergy, this.energy + 30);
      this.emit('sfx', 'milestone');
      this.emit('alert', {
        text: isDecade
          ? `DECADE MILESTONE (${2025 + milestoneStep}) · FLYING RIVERS SUSTAINED (+600 PTS)`
          : `${milestoneStep}-YEAR MILESTONE · CANOPY ENGINE INTACT (+300 PTS)`,
        kind: 'milestone',
        duration: 4.5,
      });
    }

    // Saharan Dust Phosphorus Fertilization Pulses
    if (!this.dust.active) {
      this.dust.nextPulseIn -= clampedDt;
      if (this.dust.nextPulseIn <= 0) {
        this.dust.active = true;
        this.dust.progress = 0;
        this.emit('sfx', 'dust');
        this.emit('alert', {
          text: 'SAHARAN DUST PLUME ARRIVING · PHOSPHORUS FERTILIZATION BOOST',
          kind: 'dust',
          duration: 4.5,
        });
      }
    } else {
      this.dust.progress += clampedDt * 0.115; // ~8.7 seconds sweep
      // Apply phosphorus fertilization as plume sweeps NE -> SW across sectors
      const frontU = 0.92 - this.dust.progress * 0.72;
      for (const s of this.sectors) {
        if (Math.abs(s.u - frontU) < 0.14 && s.fire <= 15) {
          s.phosphorus = Math.min(100, s.phosphorus + clampedDt * 68);
        }
      }
      if (this.dust.progress >= 1) {
        this.dust.active = false;
        this.dust.progress = 0;
        this.dust.nextPulseIn = 22.0 + this.rand() * 5.0;
      }
    }

    // Energy regeneration (boosted by healthy moisture recycling & dust)
    const regenRate = 6.2 + (this.moistureRecyclingPct / 100) * 4.0 + (this.dust.active ? 2.5 : 0);
    this.energy = Math.min(this.maxEnergy, this.energy + regenRate * clampedDt);

    // Update each sector
    let activeFires = 0;
    for (const s of this.sectors) {
      if (s.rainFxTimer > 0) s.rainFxTimer = Math.max(0, s.rainFxTimer - clampedDt);
      if (s.plantFxTimer > 0) s.plantFxTimer = Math.max(0, s.plantFxTimer - clampedDt);
      if (s.phosphorus > 0) s.phosphorus = Math.max(0, s.phosphorus - clampedDt * 6.5);

      // Compute incoming moisture from Atlantic trade winds + upstream neighbors
      const atlanticSupply = Math.max(0, 1 - s.inlandDepth * 1.15) * 95;
      let neighborMoisture = 0;
      let neighborCount = 0;
      for (const nid of s.neighbors) {
        const nb = this.sectors[nid];
        if (!nb) continue;
        // Upstream neighbors (east/northeast) contribute more moisture
        const upstreamWeight = nb.u > s.u - 0.02 ? 1.35 : 0.7;
        neighborMoisture += nb.moisture * (0.45 + 0.55 * (nb.canopy / 100)) * upstreamWeight;
        neighborCount += upstreamWeight;
      }
      const avgNeighborMoisture = neighborCount > 0 ? neighborMoisture / neighborCount : 65;

      // Local evapotranspiration self-pumping + phosphorus boost
      const evapBoost = (s.canopy / 100) * 26 + (s.buffer / 100) * 10 + (s.phosphorus / 100) * 16;
      const dryPenalty = isDrySeason ? 12 * difficulty : 0;
      const firePenalty = (s.fire / 100) * 45;
      const targetMoisture = Math.max(
        5,
        Math.min(100, Math.max(atlanticSupply, avgNeighborMoisture) * 0.76 + evapBoost - dryPenalty - firePenalty)
      );
      s.moisture += (targetMoisture - s.moisture) * Math.min(1, clampedDt * 0.9);

      // Deforestation / clearing pressure (strongest in Southern Arc & unbuffered edges)
      const zonePressure =
        s.zone === 'southern_arc'
          ? 1.65
          : s.zone === 'inland_plains'
          ? 0.95
          : s.zone === 'atlantic_gateway'
          ? 0.65
          : 0.42;
      const bufferShield = 1 - (s.buffer / 100) * 0.82;
      const clearingDrain = zonePressure * difficulty * bufferShield * (isDrySeason ? 1.25 : 0.78);

      // Natural canopy recovery when moisture is rich or phosphorus boosted
      const recovery =
        s.fire <= 0
          ? (s.moisture > 58 ? (s.moisture - 58) * 0.045 : 0) + (s.phosphorus / 100) * 3.8
          : 0;

      // Savannization feedback when moisture drops very low
      const droughtDecay = s.moisture < 38 ? (38 - s.moisture) * 0.085 : 0;

      s.canopy = Math.max(0, Math.min(100, s.canopy + (recovery - clearingDrain - droughtDecay) * clampedDt));

      // Buffer slowly wears down under pressure/fire
      if (s.buffer > 0) {
        s.buffer = Math.max(0, s.buffer - (0.65 + (s.fire > 0 ? 4.5 : 0)) * clampedDt);
      }

      // Drought risk buildup (predictable via Satellite Tracking!)
      if (s.fire <= 0) {
        const riskGain =
          Math.max(0, 58 - s.moisture) * 0.22 * (isDrySeason ? 1.55 : 0.7) * difficulty * bufferShield +
          (s.zone === 'southern_arc' ? 2.4 * difficulty * bufferShield : 0.5);
        const riskCool = s.moisture > 66 ? (s.moisture - 66) * 0.35 : 0;
        s.droughtRisk = Math.max(0, Math.min(100, s.droughtRisk + (riskGain - riskCool) * clampedDt));
      } else {
        activeFires += 1;
        // Mega Firestorm burns canopy & spreads to dry neighbors
        s.canopy = Math.max(0, s.canopy - (6.8 + s.fire * 0.05) * clampedDt);
        s.moisture = Math.max(0, s.moisture - 8.5 * clampedDt);

        // Spread to adjacent unbuffered dry sectors
        for (const nid of s.neighbors) {
          const nb = this.sectors[nid];
          if (!nb || nb.fire > 0) continue;
          const resist = 1 - (nb.buffer / 100) * 0.88;
          if (nb.moisture < 68 && resist > 0.2) {
            nb.droughtRisk = Math.min(100, nb.droughtRisk + (7.5 * resist * (s.fire / 100)) * clampedDt);
          }
        }

        // Fire naturally decays slowly if fuel (canopy) is exhausted or moisture is high
        const extinguishRate = s.canopy < 6 ? 12 : s.moisture > 72 ? 8 : 0.8;
        s.fire = Math.max(0, s.fire - extinguishRate * clampedDt);
      }
    }

    // Mega Firestorm ignition check
    this.fireSpawnTimer -= clampedDt * (isDrySeason ? 1.35 : 0.85) * Math.min(1.8, difficulty);
    const maxConcurrentFires = Math.min(5, 2 + Math.floor(this.elapsedYears / 6));
    if (this.fireSpawnTimer <= 0 && activeFires < maxConcurrentFires) {
      // Pick the highest droughtRisk sector (above threshold) so Satellite Tracking truly predicts it!
      const candidates = this.sectors
        .filter((s) => s.fire <= 0 && s.canopy > 14 && s.droughtRisk >= 48)
        .sort((a, b) => b.droughtRisk - a.droughtRisk);

      if (candidates.length > 0) {
        const target = candidates[0];
        target.fire = 78 + this.rand() * 22;
        target.droughtRisk = 0;
        this.fireSpawnTimer = Math.max(4.5, 9.2 - this.elapsedYears * 0.25);
        this.emit('sfx', 'fire');
        this.emit('sectorFx', { sectorId: target.id, kind: 'fire' });
        this.emit('alert', {
          text: `MEGA FIRESTORM IGNITED IN ${target.name.toUpperCase()} · DEPLOY CLOUD-SEEDING!`,
          kind: 'fire',
          duration: 4.0,
        });
      } else {
        // Build up drought risk slightly on a vulnerable frontier sector so tension stays engaging
        const frontier = this.sectors.filter((s) => s.fire <= 0 && s.zone === 'southern_arc');
        if (frontier.length > 0) {
          const pick = frontier[Math.floor(this.rand() * frontier.length)];
          pick.droughtRisk = Math.min(95, pick.droughtRisk + 24);
        }
        this.fireSpawnTimer = 3.2;
      }
    }

    this.recomputeMetrics(clampedDt);

    // Score ticks up while sustaining flying rivers above threshold
    if (this.moistureRecyclingPct >= TIPPING_THRESHOLD) {
      this.score += clampedDt * (6 + (this.moistureRecyclingPct - TIPPING_THRESHOLD) * 0.32);
      this.lives = Math.min(100, this.lives + clampedDt * 4.5);
    } else {
      // Below the 45% Savanna Tipping Threshold! Engine stalling!
      const deficit = TIPPING_THRESHOLD - this.moistureRecyclingPct;
      this.lives = Math.max(0, this.lives - (5.5 + deficit * 0.45) * clampedDt);
      if (this.tippingWarnCooldown <= 0) {
        this.tippingWarnCooldown = 3.5;
        this.emit('sfx', 'tipping');
        this.emit('alert', {
          text: 'WARNING: BELOW 45% TIPPING THRESHOLD · FLYING RIVERS STALLING!',
          kind: 'fire',
          duration: 3.2,
        });
      }
      if (this.lives <= 0) {
        this.screen = 'gameover';
        this.emit('sfx', 'tipping');
        this.emit('stateChanged', this.getSnapshot());
        return;
      }
    }

    this.emit('stateChanged', this.getSnapshot());
  }

  private recomputeMetrics(_dt: number): void {
    let totalCanopy = 0;
    let totalMoisture = 0;
    let totalFire = 0;
    let totalPhosphorus = 0;
    let totalBuffer = 0;

    for (const s of this.sectors) {
      totalCanopy += s.canopy;
      totalMoisture += s.moisture;
      totalFire += s.fire;
      totalPhosphorus += s.phosphorus;
      totalBuffer += s.buffer;
    }

    const n = this.sectors.length || 1;
    const avgCanopy = totalCanopy / n;
    const avgMoisture = totalMoisture / n;
    const avgPhosphorus = totalPhosphorus / n;
    const avgBuffer = totalBuffer / n;

    // Continental Moisture Recycling % (core metric vs 45% tipping threshold)
    const rawRecycling =
      avgCanopy * 0.52 +
      avgMoisture * 0.42 +
      avgBuffer * 0.08 +
      avgPhosphorus * 0.08 -
      (totalFire / n) * 0.45;
    this.moistureRecyclingPct = Math.max(0, Math.min(100, rawRecycling));

    // Evapotranspiration Flux in Billion Tons / Day (real Amazon ~20 Bt/day)
    this.fluxBillionTons = Math.max(
      0,
      (this.moistureRecyclingPct / 100) * 23.2 + (avgPhosphorus / 100) * 2.4
    );
    if (this.fluxBillionTons > this.peakFluxBillionTons) {
      this.peakFluxBillionTons = this.fluxBillionTons;
    }

    // Deforestation % (inverse of canopy health)
    this.deforestationPct = Math.max(0, Math.min(100, 100 - avgCanopy));

    // Carbon Output (Mt CO2/yr) spikes strongly during active mega firestorms and deforestation
    this.carbonOutputMt = Math.round(
      65 + this.deforestationPct * 4.2 + totalFire * 1.9
    );
  }

  public getSnapshot(): SimSnapshot {
    const monthIndex = Math.floor((this.elapsedYears % 1) * 12);
    const season: 'WET' | 'DRY' = monthIndex >= 5 && monthIndex < 10 ? 'DRY' : 'WET';
    const firestormCount = this.sectors.reduce((acc, s) => acc + (s.fire > 5 ? 1 : 0), 0);

    return {
      screen: this.screen,
      paused: this.paused,
      score: Math.floor(this.score),
      lives: Math.round(this.lives),
      year: 2025 + Math.floor(this.elapsedYears),
      yearsSustained: Number(this.elapsedYears.toFixed(1)),
      monthIndex,
      season,
      fluxBillionTons: Number(this.fluxBillionTons.toFixed(1)),
      peakFluxBillionTons: Number(this.peakFluxBillionTons.toFixed(1)),
      moistureRecyclingPct: Math.round(this.moistureRecyclingPct),
      tippingThresholdPct: TIPPING_THRESHOLD,
      deforestationPct: Number(this.deforestationPct.toFixed(1)),
      carbonOutputMt: this.carbonOutputMt,
      energy: Math.floor(this.energy),
      maxEnergy: this.maxEnergy,
      activeTool: this.activeTool,
      seedingCooldown: Number(this.seedingCooldown.toFixed(2)),
      seedingMaxCooldown: SEEDING_CD,
      satelliteCooldown: Number(this.satelliteCooldown.toFixed(2)),
      satelliteMaxCooldown: SATELLITE_CD,
      satelliteActiveTimer: Number(this.satelliteActiveTimer.toFixed(1)),
      satelliteScanWave: this.satelliteScanWave,
      firestormCount,
      firesDoused: this.firesDoused,
      corridorsPlanted: this.corridorsPlanted,
      dust: { ...this.dust },
      inTippingDanger: this.moistureRecyclingPct < TIPPING_THRESHOLD,
      player: {
        tool: this.activeTool,
        energy: Math.floor(this.energy),
      },
    };
  }
}
