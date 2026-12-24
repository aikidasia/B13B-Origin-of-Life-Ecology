import EventEmitter from 'eventemitter3';
import { BIOMES, BIOME_BY_ID, ERAS, ERA_BY_ID, GUILDS } from '../data/eras';
import {
  BiomeId,
  EnvironmentState,
  EraConfig,
  EraId,
  EraReportEntry,
  GuildId,
  MigrationCorridor,
  SimPhase,
  SpeciesNode,
  WaveSample,
} from '../types';

export interface BiomeRuntimeState {
  id: BiomeId;
  x: number;
  y: number;
  rx: number;
  ry: number;
  hazardLevel: number; // 0..1
}

export class SimulationEngine extends EventEmitter {
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public paused = false;
  public simSpeed = 1;
  public elapsed = 0;

  public currentEraIndex = 0;
  public completedEras = new Set<EraId>();
  public phase: SimPhase = 'stable';
  public phaseTimer = 0;

  public biomes: Record<BiomeId, BiomeRuntimeState>;
  public species: SpeciesNode[] = [];
  public corridors: MigrationCorridor[] = [];
  public waveHistory: WaveSample[] = [];
  public eraReports: EraReportEntry[] = [];

  public env: EnvironmentState = {
    tempC: 18,
    oceanO2: 92,
    canopyLeaves: 95,
    rootsBark: 96,
    sunlight: 100,
    acidRainIntensity: 0,
    ashVeilIntensity: 0,
    glaciationIntensity: 0,
    anoxiaIntensity: 0,
    warmingIntensity: 0,
    impactFlash: 0,
  };

  public biodiversity = 86;
  public survivalRate = 100;
  public peakLineagesInEra = 24;
  public radiationReady = false;
  public radiationTriggeredInEra = false;
  public radiationFlash = 0;
  public totalScore = 0;
  public totalGeneralistSurvivals = 0;
  public totalSpecialistSurvivals = 0;
  public totalGeneralistStart = 0;
  public totalSpecialistStart = 0;

  private nextNodeId = 1;
  private nextCorridorId = 1;
  private sampleAccum = 0;
  private rngSeed = 1337;

  constructor() {
    super();
    this.biomes = this.initBiomeStates('ordovician');
    this.resetEcosystem();
  }

  private rand(): number {
    this.rngSeed = (this.rngSeed * 1664525 + 1013904223) >>> 0;
    return this.rngSeed / 4294967296;
  }

  private initBiomeStates(eraId: EraId): Record<BiomeId, BiomeRuntimeState> {
    const out = {} as Record<BiomeId, BiomeRuntimeState>;
    for (const b of BIOMES) {
      const p = b.positionsByEra[eraId];
      out[b.id] = { id: b.id, x: p.x, y: p.y, rx: p.rx, ry: p.ry, hazardLevel: 0 };
    }
    return out;
  }

  public get currentEra(): EraConfig {
    return ERAS[this.currentEraIndex];
  }

  public resetEcosystem(): void {
    this.rngSeed = 4207;
    this.elapsed = 0;
    this.currentEraIndex = 0;
    this.completedEras.clear();
    this.phase = 'stable';
    this.phaseTimer = 0;
    this.paused = false;
    this.simSpeed = 1;
    this.species = [];
    this.corridors = [];
    this.waveHistory = [];
    this.eraReports = [];
    this.radiationReady = false;
    this.radiationTriggeredInEra = false;
    this.radiationFlash = 0;
    this.totalScore = 0;
    this.totalGeneralistSurvivals = 0;
    this.totalSpecialistSurvivals = 0;
    this.totalGeneralistStart = 0;
    this.totalSpecialistStart = 0;
    this.sampleAccum = 0;

    this.biomes = this.initBiomeStates('ordovician');
    this.resetEnvironment();

    // Seed diverse prehistoric ecosystem
    this.seedInitialEcosystem();
    this.peakLineagesInEra = this.getAliveSpecies().length;
    this.recomputeMetrics();

    // Pre-populate 14 gentle baseline wave samples so the chart looks rich immediately
    for (let i = 0; i < 14; i++) {
      this.pushWaveSample(undefined, undefined, (i - 14) * 0.5);
    }
    this.emit('state-changed');
  }

  private resetEnvironment(): void {
    this.env = {
      tempC: 18,
      oceanO2: 92,
      canopyLeaves: 95,
      rootsBark: 96,
      sunlight: 100,
      acidRainIntensity: 0,
      ashVeilIntensity: 0,
      glaciationIntensity: 0,
      anoxiaIntensity: 0,
      warmingIntensity: 0,
      impactFlash: 0,
    };
  }

  private seedInitialEcosystem(): void {
    // Primary flora in lush canopy & highland refuge & sparse arid
    this.spawnSpecies('flora', 'lush_canopy', 4);
    this.spawnSpecies('flora', 'highland_refuge', 2);
    this.spawnSpecies('flora', 'arid_interior', 1);

    // Marine fauna in shallow seas
    this.spawnSpecies('marine_fauna', 'shallow_seas', 5);

    // Specialized canopy herbivores in lush canopy & arid interior
    this.spawnSpecies('herbivore_spec', 'lush_canopy', 4);
    this.spawnSpecies('herbivore_spec', 'arid_interior', 2);

    // Adaptable generalists spread across landmasses
    this.spawnSpecies('generalist', 'lush_canopy', 2);
    this.spawnSpecies('generalist', 'arid_interior', 2);
    this.spawnSpecies('generalist', 'highland_refuge', 2);

    // Hyper-specialized apex giants in lush canopy & arid interior
    this.spawnSpecies('apex_giant', 'lush_canopy', 2);
    this.spawnSpecies('apex_giant', 'arid_interior', 2);
  }

  public spawnSpecies(
    guild: GuildId,
    biomeId: BiomeId,
    count = 1,
    parentPos?: { x: number; y: number }
  ): SpeciesNode[] {
    const meta = GUILDS[guild];
    const b = this.biomes[biomeId];
    const created: SpeciesNode[] = [];
    for (let i = 0; i < count; i++) {
      const angle = this.rand() * Math.PI * 2;
      const dist = 0.18 + this.rand() * 0.58;
      const x = b.x + Math.cos(angle) * b.rx * dist;
      const y = b.y + Math.sin(angle) * b.ry * dist;
      const node: SpeciesNode = {
        id: this.nextNodeId++,
        guild,
        biome: biomeId,
        x,
        y,
        vx: (this.rand() - 0.5) * 0.015,
        vy: (this.rand() - 0.5) * 0.015,
        population: 82 + this.rand() * 18,
        maxPopulation: 100,
        health: 95 + this.rand() * 5,
        specialization: Math.min(1, Math.max(0.08, meta.specialization + (this.rand() - 0.5) * 0.1)),
        diet: meta.defaultDiet,
        pivotedToRoots: false,
        stressed: false,
        stressReason: '',
        migratingCorridorId: null,
        migrationProgress: 0,
        alive: true,
        spawnAnim: parentPos ? 0 : 1,
        parentX: parentPos?.x,
        parentY: parentPos?.y,
        phaseOffset: this.rand() * Math.PI * 2,
      };
      this.species.push(node);
      created.push(node);
    }
    return created;
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.paused = false;
    this.emit('screen-changed', this.screen);
    this.emit('state-changed');
  }

  public selectEra(eraId: EraId): void {
    const era = ERA_BY_ID[eraId];
    if (!era) return;
    this.currentEraIndex = era.index;
    this.phase = 'stable';
    this.phaseTimer = 0;
    this.radiationReady = false;
    this.radiationTriggeredInEra = false;

    // Ensure ecosystem has enough baseline biodiversity when jumping eras to compare
    if (this.getAliveSpecies().length < 10) {
      this.spawnSpecies('flora', 'lush_canopy', 2);
      this.spawnSpecies('generalist', 'arid_interior', 2);
      this.spawnSpecies('herbivore_spec', 'lush_canopy', 2);
      this.spawnSpecies('marine_fauna', 'shallow_seas', 2);
      this.spawnSpecies('apex_giant', 'lush_canopy', 1);
    }

    this.peakLineagesInEra = Math.max(1, this.getAliveSpecies().length);
    this.pushWaveSample('era', era.shortName);
    this.emit('era-changed', era);
    this.emit('state-changed');
  }

  public triggerShock(): void {
    if (this.screen !== 'playing') this.startGame();
    if (this.phase === 'shock') return;

    // If we are in recovery and already finished shock, advance to the next era!
    if (this.phase === 'recovery') {
      this.advanceToNextEra();
      return;
    }

    const era = this.currentEra;
    this.phase = 'shock';
    this.phaseTimer = 0;
    this.radiationReady = false;
    this.peakLineagesInEra = Math.max(1, this.getAliveSpecies().length);

    // Record starting counts for generalist vs specialist comparison
    const alive = this.getAliveSpecies();
    this.totalGeneralistStart += alive.filter((s) => s.guild === 'generalist').length;
    this.totalSpecialistStart += alive.filter(
      (s) => s.guild === 'apex_giant' || s.guild === 'herbivore_spec' || s.guild === 'marine_fauna'
    ).length;

    if (era.hazards.includes('asteroid_impact')) {
      this.env.impactFlash = 1.0;
    }

    this.pushWaveSample('shock', era.shortName);
    this.emit('shock-started', era);
    this.emit('state-changed');
  }

  public advanceToNextEra(): void {
    this.recordEraReport();
    this.completedEras.add(this.currentEra.id);

    if (this.currentEraIndex >= ERAS.length - 1) {
      this.screen = 'gameover';
      this.emit('screen-changed', 'gameover');
      this.emit('state-changed');
      return;
    }

    this.currentEraIndex += 1;
    this.phase = 'stable';
    this.phaseTimer = 0;
    this.radiationReady = false;
    this.radiationTriggeredInEra = false;
    this.peakLineagesInEra = Math.max(1, this.getAliveSpecies().length);
    this.pushWaveSample('era', this.currentEra.shortName);
    this.emit('era-changed', this.currentEra);
    this.emit('state-changed');
  }

  private recordEraReport(): void {
    const era = this.currentEra;
    if (this.eraReports.some((r) => r.eraId === era.id)) return;
    const alive = this.getAliveSpecies();
    const genAlive = alive.filter((s) => s.guild === 'generalist').length;
    const specAlive = alive.filter(
      (s) => s.guild === 'apex_giant' || s.guild === 'herbivore_spec' || s.guild === 'marine_fauna'
    ).length;
    this.totalGeneralistSurvivals += genAlive;
    this.totalSpecialistSurvivals += specAlive;

    this.eraReports.push({
      eraId: era.id,
      eraName: era.name,
      ma: era.ma,
      survivalRate: Math.round(this.survivalRate),
      generalistSurvived: genAlive,
      specialistSurvived: specAlive,
      radiatedCount: this.radiationTriggeredInEra ? 1 : 0,
    });
  }

  public triggerAdaptiveRadiation(): boolean {
    if (!this.radiationReady) return false;
    const aliveGeneralists = this.getAliveSpecies().filter((s) => s.guild === 'generalist');
    const sourcePool = aliveGeneralists.length > 0 ? aliveGeneralists : this.getAliveSpecies();
    if (sourcePool.length === 0) return false;

    this.radiationReady = false;
    this.radiationTriggeredInEra = true;
    this.radiationFlash = 1.0;

    // Count empty niches and radiate new specialized lineages from surviving generalists!
    const counts = this.getGuildCounts();
    const targets: { guild: GuildId; biome: BiomeId; desired: number }[] = [
      { guild: 'flora', biome: 'lush_canopy', desired: 6 },
      { guild: 'herbivore_spec', biome: 'lush_canopy', desired: 5 },
      { guild: 'marine_fauna', biome: 'shallow_seas', desired: 4 },
      { guild: 'apex_giant', biome: 'arid_interior', desired: 3 },
      { guild: 'generalist', biome: 'highland_refuge', desired: 5 },
    ];

    let totalSpawned = 0;
    for (const t of targets) {
      const deficit = Math.max(0, t.desired - counts[t.guild]);
      const toSpawn = Math.min(3, Math.max(1, deficit));
      for (let i = 0; i < toSpawn; i++) {
        const parent = sourcePool[(totalSpawned + i) % sourcePool.length];
        this.spawnSpecies(t.guild, t.biome, 1, { x: parent.x, y: parent.y });
        totalSpawned++;
      }
    }

    // Heal survivors as ecosystem blooms
    for (const s of this.species) {
      if (s.alive) {
        s.health = Math.min(100, s.health + 28);
        s.population = Math.min(s.maxPopulation, s.population + 25);
        s.pivotedToRoots = false;
      }
    }

    this.totalScore += Math.round(250 + totalSpawned * 45 + this.biodiversity * 5);
    this.recomputeMetrics();
    this.pushWaveSample('radiation', 'RADIATION');
    this.emit('radiation-burst', { spawned: totalSpawned });
    this.emit('state-changed');
    return true;
  }

  public addMigrationCorridor(
    fromBiome: BiomeId,
    toBiome: BiomeId,
    rawPoints?: { x: number; y: number }[]
  ): MigrationCorridor | null {
    if (fromBiome === toBiome) return null;
    const fromB = this.biomes[fromBiome];
    const toB = this.biomes[toBiome];

    // Replace duplicate corridor between same pair
    this.corridors = this.corridors.filter(
      (c) => !(c.fromBiome === fromBiome && c.toBiome === toBiome)
    );
    if (this.corridors.length >= 4) {
      this.corridors.shift();
    }

    const points =
      rawPoints && rawPoints.length >= 2
        ? rawPoints
        : [
            { x: fromB.x, y: fromB.y },
            {
              x: (fromB.x + toB.x) * 0.5,
              y: (fromB.y + toB.y) * 0.5 - 0.06,
            },
            { x: toB.x, y: toB.y },
          ];

    const corridor: MigrationCorridor = {
      id: this.nextCorridorId++,
      fromBiome,
      toBiome,
      points,
      ttl: 26,
      maxTtl: 26,
      migratedCount: 0,
    };
    this.corridors.push(corridor);

    // Immediately assign vulnerable species in fromBiome onto this corridor
    const candidates = this.species.filter(
      (s) =>
        s.alive &&
        s.biome === fromBiome &&
        s.guild !== 'flora' &&
        s.migratingCorridorId === null
    );
    for (const node of candidates) {
      // Marine fauna only migrate if destination is shallow_seas or refuge shelf
      if (node.guild === 'marine_fauna' && !BIOME_BY_ID[toBiome].isRefuge && toBiome !== 'shallow_seas') {
        continue;
      }
      node.migratingCorridorId = corridor.id;
      node.migrationProgress = 0;
    }

    this.emit('corridor-created', corridor);
    this.emit('state-changed');
    return corridor;
  }

  public clearCorridors(): void {
    for (const s of this.species) {
      s.migratingCorridorId = null;
      s.migrationProgress = 0;
    }
    this.corridors = [];
    this.emit('state-changed');
  }

  public findBiomeAt(nx: number, ny: number): BiomeId | null {
    let best: BiomeId | null = null;
    let bestDist = Infinity;
    for (const b of Object.values(this.biomes)) {
      const dx = (nx - b.x) / (b.rx * 1.15);
      const dy = (ny - b.y) / (b.ry * 1.15);
      const d = dx * dx + dy * dy;
      if (d <= 1.0 && d < bestDist) {
        bestDist = d;
        best = b.id;
      }
    }
    return best;
  }

  public step(dtRaw: number): void {
    if (this.paused) return;
    const dt = Math.min(0.1, dtRaw) * this.simSpeed;
    this.elapsed += dt;

    // Tectonic drift: smoothly interpolate biome positions toward current era
    const era = this.currentEra;
    for (const cfg of BIOMES) {
      const target = cfg.positionsByEra[era.id];
      const runtime = this.biomes[cfg.id];
      const lerpRate = Math.min(1, dt * 1.4);
      runtime.x += (target.x - runtime.x) * lerpRate;
      runtime.y += (target.y - runtime.y) * lerpRate;
      runtime.rx += (target.rx - runtime.rx) * lerpRate;
      runtime.ry += (target.ry - runtime.ry) * lerpRate;
    }

    // Decay transient visual flashes
    this.env.impactFlash = Math.max(0, this.env.impactFlash - dt * 1.3);
    this.radiationFlash = Math.max(0, this.radiationFlash - dt * 1.1);

    // Update phase progression when playing
    if (this.screen === 'playing') {
      this.phaseTimer += dt;
      this.updateEnvironment(dt, era);

      if (this.phase === 'shock' && this.phaseTimer >= era.shockDurationSec) {
        this.phase = 'recovery';
        this.phaseTimer = 0;
        this.radiationReady = true;
        this.totalScore += Math.round(this.survivalRate * 4);
        this.emit('shock-ended', era);
      }
    } else {
      // Gentle living title screen drift
      this.updateEnvironment(dt * 0.4, era);
    }

    // Update corridors
    for (let i = this.corridors.length - 1; i >= 0; i--) {
      this.corridors[i].ttl -= dt;
      if (this.corridors[i].ttl <= 0) {
        const expiredId = this.corridors[i].id;
        for (const s of this.species) {
          if (s.migratingCorridorId === expiredId) {
            s.migratingCorridorId = null;
          }
        }
        this.corridors.splice(i, 1);
      }
    }

    // Update all species nodes
    this.updateSpecies(dt, era);

    // Sample biodiversity wave chart every 0.45s
    this.sampleAccum += dt;
    if (this.sampleAccum >= 0.45) {
      this.sampleAccum -= 0.45;
      this.recomputeMetrics();
      this.pushWaveSample();
      this.emit('state-changed');
    }
  }

  private updateEnvironment(dt: number, era: EraConfig): void {
    const isShock = this.phase === 'shock';
    const rate = Math.min(1, dt * (isShock ? 0.65 : 0.45));

    const targetTemp = isShock ? 18 + era.targetTempDelta : 18;
    const targetO2 = isShock ? era.targetO2 : 92;
    const targetCanopy = isShock ? era.targetCanopy : 95;
    const targetSun = isShock ? era.targetSunlight : 100;

    this.env.tempC += (targetTemp - this.env.tempC) * rate;
    this.env.oceanO2 += (targetO2 - this.env.oceanO2) * rate;
    this.env.canopyLeaves += (targetCanopy - this.env.canopyLeaves) * rate;
    this.env.sunlight += (targetSun - this.env.sunlight) * rate;
    // Roots & bark stay far more resilient than canopy leaves!
    const targetRoots = isShock && era.hazards.includes('acid_rain') ? 76 : 96;
    this.env.rootsBark += (targetRoots - this.env.rootsBark) * rate;

    const targetHazard = (h: EraConfig['hazards'][number]) =>
      isShock && era.hazards.includes(h) ? 1 : 0;

    this.env.acidRainIntensity += (targetHazard('acid_rain') - this.env.acidRainIntensity) * rate * 1.4;
    this.env.ashVeilIntensity += (targetHazard('ash_veil') - this.env.ashVeilIntensity) * rate * 1.2;
    this.env.glaciationIntensity += (targetHazard('glaciation') - this.env.glaciationIntensity) * rate * 1.2;
    this.env.anoxiaIntensity += (targetHazard('ocean_anoxia') - this.env.anoxiaIntensity) * rate * 1.2;
    this.env.warmingIntensity += (targetHazard('greenhouse_warming') - this.env.warmingIntensity) * rate * 1.2;

    // Per-biome hazard levels
    for (const b of Object.values(this.biomes)) {
      let h = 0;
      if (isShock) {
        if (b.id === era.safeRefuge) {
          h = 0.14;
        } else if (b.id === 'shallow_seas') {
          h = Math.max(this.env.anoxiaIntensity * 0.95, this.env.glaciationIntensity * 0.85, this.env.ashVeilIntensity * 0.5);
        } else if (b.id === 'lush_canopy') {
          h = Math.max(this.env.acidRainIntensity * 0.95, this.env.ashVeilIntensity * 0.9, this.env.glaciationIntensity * 0.7);
        } else if (b.id === 'arid_interior') {
          h = Math.max(this.env.warmingIntensity * 0.95, this.env.ashVeilIntensity * 0.88, this.env.glaciationIntensity * 0.8);
        } else {
          h = 0.25;
        }
      }
      b.hazardLevel += (h - b.hazardLevel) * Math.min(1, dt * 2.5);
    }
  }

  private updateSpecies(dt: number, era: EraConfig): void {
    const aliveList = this.getAliveSpecies();
    const herbivoreCount = aliveList.filter((s) => s.guild === 'herbivore_spec').length;
    const generalistCount = aliveList.filter((s) => s.guild === 'generalist').length;
    const floraCount = aliveList.filter((s) => s.guild === 'flora').length;

    for (const node of this.species) {
      if (!node.alive) continue;

      if (node.spawnAnim < 1) {
        node.spawnAnim = Math.min(1, node.spawnAnim + dt * 2.2);
      }

      // Check for active corridor migration
      if (node.migratingCorridorId !== null) {
        const cor = this.corridors.find((c) => c.id === node.migratingCorridorId);
        if (!cor) {
          node.migratingCorridorId = null;
        } else {
          node.migrationProgress += dt * (node.guild === 'generalist' ? 0.36 : 0.26);
          const pos = this.sampleCorridor(cor.points, Math.min(1, node.migrationProgress));
          node.x = pos.x;
          node.y = pos.y;
          if (node.migrationProgress >= 1) {
            node.biome = cor.toBiome;
            node.migratingCorridorId = null;
            node.migrationProgress = 0;
            cor.migratedCount += 1;
          }
        }
      } else {
        // Gentle organic wandering inside current biome
        const b = this.biomes[node.biome];
        if (node.guild !== 'flora') {
          node.x += node.vx * dt;
          node.y += node.vy * dt;
          const dx = (node.x - b.x) / (b.rx * 0.72);
          const dy = (node.y - b.y) / (b.ry * 0.72);
          if (dx * dx + dy * dy > 1) {
            node.vx = (b.x - node.x) * 0.35 + (this.rand() - 0.5) * 0.012;
            node.vy = (b.y - node.y) * 0.35 + (this.rand() - 0.5) * 0.012;
          }
        } else {
          // Flora stays anchored relative to drifting biome
          const dx = node.x - b.x;
          const dy = node.y - b.y;
          const distSq = (dx / (b.rx * 0.72)) ** 2 + (dy / (b.ry * 0.72)) ** 2;
          if (distSq > 1.0) {
            node.x = b.x + dx * 0.96;
            node.y = b.y + dy * 0.96;
          }
        }

        // Check if an active corridor starts in this node's biome
        if (node.guild !== 'flora') {
          const available = this.corridors.find((c) => c.fromBiome === node.biome);
          if (available) {
            const canUse =
              node.guild !== 'marine_fauna' ||
              BIOME_BY_ID[available.toBiome].isRefuge ||
              available.toBiome === 'shallow_seas';
            if (canUse) {
              node.migratingCorridorId = available.id;
              node.migrationProgress = 0;
            }
          }
        }
      }

      // Skip mortality on title screen
      if (this.screen !== 'playing') continue;

      // Evaluate stress & foodweb dynamics
      const meta = GUILDS[node.guild];
      const inRefuge = node.biome === era.safeRefuge || BIOME_BY_ID[node.biome].isRefuge;
      const refugeShield = inRefuge ? 0.32 : 1.0;

      let stress = 0;
      let reason = '';
      node.pivotedToRoots = false;

      // 1. Thermal stress (Glaciation, Warming, or Ash Veil freeze)
      const tempDev = Math.abs(this.env.tempC - 18);
      if (tempDev > meta.thermalTolerance * 0.7) {
        const thermalStress = ((tempDev - meta.thermalTolerance * 0.7) / 8) * (0.45 + node.specialization * 1.15);
        stress += thermalStress * refugeShield;
        reason = this.env.tempC < 14 ? 'Freezing' : 'Heat shock';
      }

      // 2. Acid Rain Squall: strips canopy leaves!
      if (this.env.acidRainIntensity > 0.25) {
        if (node.guild === 'herbivore_spec') {
          // Leaf-specialists starve when canopy leaves are stripped unless in refuge
          const leafLoss = (100 - this.env.canopyLeaves) / 100;
          stress += leafLoss * 1.65 * refugeShield;
          reason = 'Leaf starvation';
        } else if (node.guild === 'generalist') {
          // Generalists rapidly pivot diet to resilient roots & bark!
          node.pivotedToRoots = true;
          node.diet = 'roots_bark';
          stress += 0.08 * refugeShield;
          reason = 'Pivoting to roots/bark';
        } else if (node.guild === 'flora') {
          stress += this.env.acidRainIntensity * 0.75 * refugeShield;
          reason = 'Foliage stripped';
        }
      } else if (node.guild === 'generalist') {
        node.diet = 'omnivore';
      }

      // 3. Supervolcano / Impact Ash Veil: blocks sunlight, collapses flora & freezes giants
      if (this.env.ashVeilIntensity > 0.25) {
        if (node.guild === 'flora') {
          stress += this.env.ashVeilIntensity * 1.15 * refugeShield;
          reason = 'Sunlight blocked';
        } else if (node.guild === 'apex_giant' || node.guild === 'herbivore_spec') {
          stress += this.env.ashVeilIntensity * 1.45 * refugeShield;
          reason = 'Ash winter freeze';
        } else if (node.guild === 'generalist') {
          node.pivotedToRoots = true;
          stress += this.env.ashVeilIntensity * 0.2 * refugeShield;
          reason = 'Burrowing refuge';
        }
      }

      // 4. Ocean Anoxia: chokes specialized marine fauna
      if (node.guild === 'marine_fauna' && this.env.oceanO2 < 60) {
        const o2Stress = ((60 - this.env.oceanO2) / 40) * 1.75 * refugeShield;
        stress += o2Stress;
        reason = 'Ocean anoxia';
      }

      // 5. Foodweb Trophic Coupling: Apex Giants collapse first when prey fractures!
      if (node.guild === 'apex_giant') {
        const preyRatio = (herbivoreCount + generalistCount * 0.35) / 5;
        if (preyRatio < 0.75) {
          stress += (0.75 - preyRatio) * 1.85;
          reason = 'Prey web collapse';
        }
        if (this.phase === 'shock') {
          // Hyper-specialization penalty during any shock
          stress += 0.55 * refugeShield;
        }
      }

      // Herbivores also feel flora loss
      if (node.guild === 'herbivore_spec' && floraCount < 3) {
        stress += 0.65 * refugeShield;
        reason = 'Flora scarcity';
      }

      node.stressed = stress > 0.35;
      node.stressReason = node.stressed ? reason : node.pivotedToRoots ? 'Roots/Bark pivot' : 'Stable';

      if (stress > 0.15) {
        const dmg = stress * 10.5 * dt;
        node.health = Math.max(0, node.health - dmg);
        node.population = Math.max(0, node.population - dmg * 0.9);
      } else {
        // Recovery in calm periods or refuge
        node.health = Math.min(100, node.health + 9 * dt);
        node.population = Math.min(node.maxPopulation, node.population + 7 * dt);
      }

      if (node.health <= 0.5 || node.population <= 0.5) {
        node.alive = false;
        node.health = 0;
        node.population = 0;
        this.emit('species-extinct', node);
      }
    }

    // Check total extinction failover: if all extinct, show summary
    if (this.screen === 'playing' && this.getAliveSpecies().length === 0) {
      this.recordEraReport();
      this.screen = 'gameover';
      this.emit('screen-changed', 'gameover');
      this.emit('state-changed');
    }
  }

  private sampleCorridor(points: { x: number; y: number }[], t: number): { x: number; y: number } {
    if (points.length === 1) return points[0];
    const scaled = t * (points.length - 1);
    const idx = Math.min(points.length - 2, Math.floor(scaled));
    const localT = scaled - idx;
    const a = points[idx];
    const b = points[idx + 1];
    return {
      x: a.x + (b.x - a.x) * localT,
      y: a.y + (b.y - a.y) * localT,
    };
  }

  public getAliveSpecies(): SpeciesNode[] {
    return this.species.filter((s) => s.alive);
  }

  public getGuildCounts(): Record<GuildId, number> {
    const counts: Record<GuildId, number> = {
      flora: 0,
      generalist: 0,
      herbivore_spec: 0,
      marine_fauna: 0,
      apex_giant: 0,
    };
    for (const s of this.species) {
      if (s.alive) counts[s.guild]++;
    }
    return counts;
  }

  public recomputeMetrics(): void {
    const alive = this.getAliveSpecies();
    const counts = this.getGuildCounts();
    const total = alive.length;

    // Shannon-like guild richness + population health -> 0..100 Biodiversity Index
    const occupiedGuilds = Object.values(counts).filter((c) => c > 0).length;
    const avgHealth =
      total > 0 ? alive.reduce((acc, s) => acc + s.health, 0) / total : 0;
    const abundanceScore = Math.min(1, total / 22);
    const richnessScore = occupiedGuilds / 5;
    this.biodiversity = Math.round(
      Math.min(100, (richnessScore * 45 + abundanceScore * 35 + (avgHealth / 100) * 20))
    );

    this.survivalRate = Math.round(
      Math.min(100, (total / Math.max(1, this.peakLineagesInEra)) * 100)
    );
  }

  private pushWaveSample(
    marker?: 'shock' | 'radiation' | 'era',
    markerLabel?: string,
    overrideTime?: number
  ): void {
    const counts = this.getGuildCounts();
    this.waveHistory.push({
      time: overrideTime ?? this.elapsed,
      eraId: this.currentEra.id,
      flora: counts.flora,
      generalist: counts.generalist,
      herbivore_spec: counts.herbivore_spec,
      marine_fauna: counts.marine_fauna,
      apex_giant: counts.apex_giant,
      biodiversity: this.biodiversity,
      marker,
      markerLabel,
    });
    if (this.waveHistory.length > 96) {
      this.waveHistory.shift();
    }
  }
}
