import EventEmitter from 'eventemitter3';
import {
  ActiveToast,
  Colony,
  EventKind,
  MICROBE_CONFIGS,
  MicrobeType,
  MUTATION_CONFIGS,
  MutationId,
  ScreenState,
  SimSnapshot,
  SimStats,
  SymbiosisLink,
  ToolId,
  WorldEvent,
} from './types';

export interface SimEvents {
  sfx: (name: 'place' | 'cull' | 'mutate' | 'symbiosis' | 'rift' | 'thaw' | 'frost' | 'victory' | 'collapse') => void;
  colonyRemoved: (colony: Colony) => void;
  eventSpawned: (ev: WorldEvent) => void;
  stateChanged: () => void;
}

const BASE_LINK_RANGE = 0.24;
const EXTENDED_LINK_RANGE = 0.34;
const MIN_COLONY_SPACING = 0.052;
const MAX_COLONIES = 32;

export class BiosphereSim extends EventEmitter<SimEvents> {
  screen: ScreenState = 'title';
  paused = false;
  speed: 1 | 2 = 1;

  // Global planetary chemistry
  o2 = 4.0;           // 0..100%
  ironSink = 86.0;    // 0..100%
  methane = 76.0;     // 0..100%
  temperatureC = 21.5; // -35..+38 C
  freezeLevel = 0.0;  // 0..1 Snowball Earth intensity
  aerobicProgress = 0.0; // 0..100% Win tracker
  eraMa = 2450;       // 2450 Ma -> 2100 Ma

  // Player economy & tools
  energy = 60;
  maxEnergy = 200;
  energyRate = 0;
  selectedTool: ToolId = 'cyanobacteria';
  selectedColonyId: number | null = null;
  unlockedMutations = new Set<MutationId>();

  // Entities
  colonies: Colony[] = [];
  links: SymbiosisLink[] = [];
  events: WorldEvent[] = [];
  activeToast: ActiveToast | null = null;
  lossReason = '';

  stats: SimStats = {
    coloniesPlaced: 0,
    coloniesLost: 0,
    linksFormed: 0,
    riftsSurvived: 0,
    thawsTriggered: 0,
    peakO2: 4,
    lowestTemp: 21.5,
    elapsedSeconds: 0,
  };

  private nextId = 1;
  private riftTimer = 14;
  private thawTimer = 24;
  private snowballWarningCooldown = 0;
  private snowballWasActive = false;
  private rngState = 133742;

  constructor() {
    super();
    this.seedInitialBiosphere();
  }

  private rand(): number {
    // Mulberry32 deterministic PRNG
    this.rngState = (this.rngState + 0x6d2b79f5) | 0;
    let t = Math.imul(this.rngState ^ (this.rngState >>> 15), 1 | this.rngState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  reset(startPlaying = false): void {
    this.screen = startPlaying ? 'playing' : 'title';
    this.paused = false;
    this.speed = 1;
    this.o2 = 4.0;
    this.ironSink = 86.0;
    this.methane = 76.0;
    this.temperatureC = 21.5;
    this.freezeLevel = 0.0;
    this.aerobicProgress = 0.0;
    this.eraMa = 2450;
    this.energy = 60;
    this.energyRate = 0;
    this.selectedTool = 'cyanobacteria';
    this.selectedColonyId = null;
    this.unlockedMutations.clear();
    this.colonies = [];
    this.links = [];
    this.events = [];
    this.activeToast = null;
    this.lossReason = '';
    this.nextId = 1;
    this.riftTimer = 13;
    this.thawTimer = 22;
    this.snowballWarningCooldown = 0;
    this.snowballWasActive = false;
    this.rngState = 133742;
    this.stats = {
      coloniesPlaced: 0,
      coloniesLost: 0,
      linksFormed: 0,
      riftsSurvived: 0,
      thawsTriggered: 0,
      peakO2: 4,
      lowestTemp: 21.5,
      elapsedSeconds: 0,
    };
    this.seedInitialBiosphere();
    if (startPlaying) {
      this.pushToast(
        'Great Oxidation Begins',
        'Balance O2, Iron sinks & Methane. Evolve Aerobic Respiration to thrive!',
        'info',
        6.5
      );
    }
    this.emit('stateChanged');
  }

  private seedInitialBiosphere(): void {
    // Seed a lively Precambrian ecosystem right away so title screen & start look alive
    const c1 = this.spawnColonyInternal('cyanobacteria', 0.34, 0.44);
    const c2 = this.spawnColonyInternal('cyanobacteria', 0.56, 0.36);
    const m1 = this.spawnColonyInternal('methanogen', 0.44, 0.58);
    const m2 = this.spawnColonyInternal('methanogen', 0.65, 0.54);
    const f1 = this.spawnColonyInternal('iron_oxidizer', 0.48, 0.45);
    // Start with one example symbiosis link so players immediately see how pairing looks
    this.links.push({
      id: this.nextId++,
      aId: m1.id,
      bId: f1.id,
      age: 0,
      strength: 1,
    });
    // Suppress unused variable warnings
    void c1;
    void c2;
    void m2;
  }

  private spawnColonyInternal(type: MicrobeType, x: number, y: number): Colony {
    const angle = this.rand() * Math.PI * 2;
    const speed = 0.004 + this.rand() * 0.005;
    const col: Colony = {
      id: this.nextId++,
      type,
      x: Math.max(0.08, Math.min(0.92, x)),
      y: Math.max(0.14, Math.min(0.84, y)),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      health: 100,
      maxHealth: 100,
      age: 0,
      phase: this.rand() * Math.PI * 2,
      stressO2: 0,
      stressCold: 0,
      warmedByRift: false,
      symbioticO2Resist: false,
      symbioticColdResist: false,
      symbioticEnergyBoost: false,
      pulseFlash: 1,
    };
    this.colonies.push(col);
    return col;
  }

  getLinkRange(): number {
    return this.unlockedMutations.has('symbiotic_membrane')
      ? EXTENDED_LINK_RANGE
      : BASE_LINK_RANGE;
  }

  getMaxLinksPerColony(): number {
    return this.unlockedMutations.has('symbiotic_membrane') ? 2 : 1;
  }

  getLinksForColony(colonyId: number): SymbiosisLink[] {
    return this.links.filter((l) => l.aId === colonyId || l.bId === colonyId);
  }

  canPlaceColony(type: MicrobeType, nx: number, ny: number): { ok: boolean; reason?: string } {
    if (this.screen !== 'playing') return { ok: false, reason: 'Not in active game' };
    const cfg = MICROBE_CONFIGS[type];
    if (cfg.requiresMutation && !this.unlockedMutations.has(cfg.requiresMutation)) {
      return { ok: false, reason: 'Requires Aerobic Respiration mutation' };
    }
    if (this.energy < cfg.cost) {
      return { ok: false, reason: `Needs ${cfg.cost} Bio-Energy` };
    }
    if (this.colonies.length >= MAX_COLONIES) {
      return { ok: false, reason: 'Ocean colony capacity reached' };
    }
    if (nx < 0.06 || nx > 0.94 || ny < 0.12 || ny > 0.86) {
      return { ok: false, reason: 'Outside habitable ocean basin' };
    }
    for (const c of this.colonies) {
      const dx = c.x - nx;
      const dy = c.y - ny;
      if (Math.hypot(dx, dy) < MIN_COLONY_SPACING) {
        return { ok: false, reason: 'Too close to another colony' };
      }
    }
    return { ok: true };
  }

  placeColony(type: MicrobeType, nx: number, ny: number): boolean {
    const check = this.canPlaceColony(type, nx, ny);
    if (!check.ok) {
      if (check.reason) {
        this.pushToast('Cannot Place Colony', check.reason, 'danger', 2.4);
      }
      return false;
    }
    const cfg = MICROBE_CONFIGS[type];
    this.energy -= cfg.cost;
    const col = this.spawnColonyInternal(type, nx, ny);
    this.selectedColonyId = col.id;
    this.stats.coloniesPlaced += 1;
    this.emit('sfx', 'place');
    this.emit('stateChanged');
    return true;
  }

  cullColony(colonyId: number): boolean {
    if (this.screen !== 'playing') return false;
    const idx = this.colonies.findIndex((c) => c.id === colonyId);
    if (idx === -1) return false;
    const col = this.colonies[idx];
    const refund = Math.round(MICROBE_CONFIGS[col.type].cost * 0.5);
    this.energy = Math.min(this.maxEnergy, this.energy + refund);
    this.colonies.splice(idx, 1);
    this.links = this.links.filter((l) => l.aId !== colonyId && l.bId !== colonyId);
    if (this.selectedColonyId === colonyId) {
      this.selectedColonyId = null;
    }
    this.emit('colonyRemoved', col);
    this.emit('sfx', 'cull');
    this.emit('stateChanged');
    return true;
  }

  nurtureColony(colonyId: number): boolean {
    if (this.screen !== 'playing') return false;
    const col = this.colonies.find((c) => c.id === colonyId);
    if (!col) return false;
    const cost = 8;
    if (this.energy < cost) {
      this.pushToast('Low Bio-Energy', `Nurturing requires ${cost} Energy.`, 'danger', 2.2);
      return false;
    }
    this.energy -= cost;
    col.health = Math.min(col.maxHealth, col.health + 38);
    col.pulseFlash = 1.0;
    this.emit('sfx', 'place');
    this.emit('stateChanged');
    return true;
  }

  createSymbiosis(aId: number, bId: number): boolean {
    if (this.screen !== 'playing') return false;
    if (aId === bId) return false;
    const a = this.colonies.find((c) => c.id === aId);
    const b = this.colonies.find((c) => c.id === bId);
    if (!a || !b) return false;

    // Prevent duplicate link
    if (this.links.some((l) => (l.aId === aId && l.bId === bId) || (l.aId === bId && l.bId === aId))) {
      this.pushToast('Already Paired', 'These two colonies already share a symbiotic bond.', 'info', 2.2);
      return false;
    }

    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (dist > this.getLinkRange()) {
      this.pushToast('Out of Range', 'Move closer or evolve Symbiotic Membrane for wider range.', 'danger', 2.5);
      return false;
    }

    const maxLinks = this.getMaxLinksPerColony();
    if (this.getLinksForColony(aId).length >= maxLinks || this.getLinksForColony(bId).length >= maxLinks) {
      this.pushToast('Link Limit Reached', 'Evolve Symbiotic Membrane to hold 2 links per colony.', 'danger', 2.5);
      return false;
    }

    const cost = 10;
    if (this.energy < cost) {
      this.pushToast('Low Bio-Energy', `Symbiotic Pairing requires ${cost} Energy.`, 'danger', 2.2);
      return false;
    }

    this.energy -= cost;
    this.links.push({
      id: this.nextId++,
      aId,
      bId,
      age: 0,
      strength: 1,
    });
    a.pulseFlash = 1;
    b.pulseFlash = 1;
    this.stats.linksFormed += 1;
    this.emit('sfx', 'symbiosis');
    this.pushToast(
      'Symbiosis Formed',
      `${MICROBE_CONFIGS[a.type].shortName} + ${MICROBE_CONFIGS[b.type].shortName} now share chemical resistances.`,
      'good',
      3.4
    );
    this.emit('stateChanged');
    return true;
  }

  buyMutation(id: MutationId): boolean {
    if (this.screen !== 'playing') return false;
    if (this.unlockedMutations.has(id)) return false;
    const cfg = MUTATION_CONFIGS.find((m) => m.id === id);
    if (!cfg) return false;
    if (cfg.minO2 !== undefined && this.o2 < cfg.minO2) {
      this.pushToast('Mutation Locked', `Requires at least ${cfg.minO2}% Dissolved O2.`, 'danger', 2.6);
      return false;
    }
    if (this.energy < cfg.cost) {
      this.pushToast('Low Bio-Energy', `${cfg.name} costs ${cfg.cost} Energy.`, 'danger', 2.4);
      return false;
    }

    this.energy -= cfg.cost;
    this.unlockedMutations.add(id);
    // Boost all living colonies slightly on evolutionary breakthrough
    for (const c of this.colonies) {
      c.health = Math.min(c.maxHealth, c.health + 12);
      c.pulseFlash = 1;
    }
    if (id === 'aerobic_respiration') {
      this.selectedTool = 'aerobe';
    }
    this.emit('sfx', 'mutate');
    this.pushToast(`Mutation: ${cfg.name}`, cfg.description, 'good', 4.8);
    this.emit('stateChanged');
    return true;
  }

  findColonyAt(nx: number, ny: number, hitRadius = 0.042): Colony | null {
    let best: Colony | null = null;
    let bestDist = hitRadius;
    for (const c of this.colonies) {
      const d = Math.hypot(c.x - nx, c.y - ny);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  pushToast(
    title: string,
    detail: string,
    tone: ActiveToast['tone'],
    duration = 4.0
  ): void {
    this.activeToast = {
      id: this.nextId++,
      title,
      detail,
      tone,
      remaining: duration,
    };
  }

  spawnEvent(kind: EventKind): WorldEvent {
    const x = 0.16 + this.rand() * 0.68;
    const y = 0.22 + this.rand() * 0.56;
    const ev: WorldEvent = {
      id: this.nextId++,
      kind,
      x,
      y,
      radius: kind === 'tectonic_rift' ? 0.2 : 0.16,
      duration: kind === 'tectonic_rift' ? 22 : 12,
      remaining: kind === 'tectonic_rift' ? 22 : 12,
      intensity: 1,
    };
    this.events.push(ev);
    if (kind === 'tectonic_rift') {
      this.stats.riftsSurvived += 1;
      this.emit('sfx', 'rift');
      this.pushToast(
        'Tectonic Rift Opened',
        'Fresh dissolved Iron & geothermal heat pour into the deep ocean.',
        'warm',
        4.6
      );
    } else {
      this.stats.thawsTriggered += 1;
      this.methane = Math.min(100, this.methane + 16);
      this.emit('sfx', 'thaw');
      this.pushToast(
        'Ancient Seabed Thaw',
        'Subsea clathrates erupt, releasing a sudden Methane greenhouse spike!',
        'warm',
        4.6
      );
    }
    this.emit('eventSpawned', ev);
    return ev;
  }

  step(rawDt: number): void {
    // Title screen still gently animates colony drift & phase
    if (this.screen === 'title') {
      const dt = Math.min(rawDt, 0.05);
      for (const c of this.colonies) {
        c.phase += dt * 1.9;
        c.x += c.vx * dt * 0.5;
        c.y += c.vy * dt * 0.5;
        if (c.x < 0.12 || c.x > 0.88) c.vx *= -1;
        if (c.y < 0.2 || c.y > 0.8) c.vy *= -1;
      }
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;

    const dt = Math.min(rawDt, 0.05) * this.speed;
    this.stats.elapsedSeconds += dt;
    this.eraMa = Math.max(2100, 2450 - this.stats.elapsedSeconds * 1.4);

    if (this.activeToast) {
      this.activeToast.remaining -= rawDt;
      if (this.activeToast.remaining <= 0) {
        this.activeToast = null;
      }
    }
    if (this.snowballWarningCooldown > 0) {
      this.snowballWarningCooldown -= dt;
    }

    // 1. Update dynamic geological events
    this.riftTimer -= dt;
    if (this.riftTimer <= 0) {
      this.spawnEvent('tectonic_rift');
      this.riftTimer = 26 + this.rand() * 14;
    }

    this.thawTimer -= dt;
    if (this.thawTimer <= 0) {
      // Seabed thaws trigger readily when warm or occasionally as thermal relief
      if (this.temperatureC > 10 || (this.temperatureC < -2 && this.rand() < 0.6)) {
        this.spawnEvent('seabed_thaw');
      }
      this.thawTimer = 24 + this.rand() * 16;
    }

    let riftIronGain = 0;
    let riftGlobalHeat = 0;
    let thawMethaneGain = 0;

    for (let i = this.events.length - 1; i >= 0; i--) {
      const ev = this.events[i];
      ev.remaining -= dt;
      const fadeIn = Math.min(1, (ev.duration - ev.remaining) / 1.5);
      const fadeOut = Math.min(1, ev.remaining / 2.0);
      ev.intensity = Math.max(0, Math.min(fadeIn, fadeOut));
      if (ev.kind === 'tectonic_rift') {
        riftIronGain += 2.35 * ev.intensity;
        riftGlobalHeat += 2.4 * ev.intensity;
      } else {
        thawMethaneGain += 1.9 * ev.intensity;
      }
      if (ev.remaining <= 0) {
        this.events.splice(i, 1);
      }
    }

    // 2. Refresh symbiotic resistance flags on colonies
    const colonyById = new Map<number, Colony>();
    for (const c of this.colonies) {
      colonyById.set(c.id, c);
      c.symbioticO2Resist = false;
      c.symbioticColdResist = false;
      c.symbioticEnergyBoost = false;
      c.warmedByRift = false;
    }

    const maxRange = this.getLinkRange() * 1.25;
    for (let i = this.links.length - 1; i >= 0; i--) {
      const link = this.links[i];
      const a = colonyById.get(link.aId);
      const b = colonyById.get(link.bId);
      if (!a || !b || Math.hypot(a.x - b.x, a.y - b.y) > maxRange) {
        this.links.splice(i, 1);
        continue;
      }
      link.age += dt;
      // Share resistances across strains
      if (a.type === 'cyanobacteria' || a.type === 'iron_oxidizer' || a.type === 'aerobe') {
        b.symbioticO2Resist = true;
      }
      if (b.type === 'cyanobacteria' || b.type === 'iron_oxidizer' || b.type === 'aerobe') {
        a.symbioticO2Resist = true;
      }
      if (a.type === 'methanogen' || a.type === 'iron_oxidizer') {
        b.symbioticColdResist = true;
      }
      if (b.type === 'methanogen' || b.type === 'iron_oxidizer') {
        a.symbioticColdResist = true;
      }
      if (a.type !== b.type) {
        a.symbioticEnergyBoost = true;
        b.symbioticEnergyBoost = true;
      }
    }

    // 3. Aggregate colony chemistry & energy
    const hasO2Tol = this.unlockedMutations.has('o2_tolerance');
    const hasSymbPlus = this.unlockedMutations.has('symbiotic_membrane');
    const hasCryo = this.unlockedMutations.has('cryo_adaptation');
    const hasAerobic = this.unlockedMutations.has('aerobic_respiration');

    const coldSlowdown = 1 - this.freezeLevel * (hasCryo ? 0.24 : 0.52);

    let grossO2Prod = 0;
    let o2BioConsumption = 0;
    let ch4Prod = 0;
    let feBioBuffer = 0;
    let totalEnergyRate = 0.85; // Small baseline geothermal/solar trickle
    let aerobeCount = 0;

    for (const c of this.colonies) {
      const cfg = MICROBE_CONFIGS[c.type];
      const vigor = Math.max(0.25, c.health / c.maxHealth);

      // Check rift warmth
      for (const ev of this.events) {
        if (ev.kind === 'tectonic_rift' && Math.hypot(c.x - ev.x, c.y - ev.y) <= ev.radius * 1.15) {
          c.warmedByRift = true;
          break;
        }
      }

      const localActivity = vigor * (c.warmedByRift ? 1.12 : coldSlowdown);
      const symbMult = c.symbioticEnergyBoost ? (hasSymbPlus ? 1.32 : 1.16) : 1.0;

      if (cfg.o2Rate > 0) grossO2Prod += cfg.o2Rate * localActivity;
      else if (cfg.o2Rate < 0) o2BioConsumption += -cfg.o2Rate * localActivity;

      ch4Prod += cfg.ch4Rate * localActivity;
      feBioBuffer += cfg.feBuffer * localActivity;

      let eRate = cfg.energyRate * localActivity * symbMult;
      if (c.type === 'aerobe') {
        aerobeCount += 1;
        // Aerobes thrive on abundant O2
        eRate *= 0.6 + Math.min(1.4, this.o2 / 45);
      } else if (hasAerobic && c.symbioticEnergyBoost && this.o2 > 22) {
        eRate *= 1.2;
      }
      totalEnergyRate += eRate;
    }

    // 4. Chemical reactions: Iron Sink + O2 + Methane Greenhouse
    // Dissolved Iron absorbs vented O2 until the iron sink saturates/depletes!
    const ironCaptureRatio = (this.ironSink / 100) * 0.72 + Math.min(0.22, feBioBuffer * 0.06);
    const o2AbsorbedByIron = grossO2Prod * Math.min(0.92, ironCaptureRatio);
    const freeO2Net = grossO2Prod - o2AbsorbedByIron - o2BioConsumption;

    // Iron depletes as it rusts with O2, replenished by Tectonic Rifts and Iron-Oxidizer cycling
    const ironRustDraw = o2AbsorbedByIron * 0.58;
    this.ironSink = Math.max(0, Math.min(100, this.ironSink + (riftIronGain + feBioBuffer * 0.35 - ironRustDraw) * dt));

    // Free O2 reacts with Methane: CH4 + 2 O2 -> CO2 + 2 H2O (collapsing greenhouse!)
    const methaneOxidation = (this.o2 / 100) * (this.methane / 100) * 11.5;
    const o2Decay = this.o2 * 0.012;
    this.o2 = Math.max(0, Math.min(100, this.o2 + (freeO2Net - methaneOxidation * 0.24 - o2Decay) * dt));

    // Methane balance
    const naturalCh4Decay = 0.75 + (this.methane / 100) * 0.85;
    this.methane = Math.max(0, Math.min(100, this.methane + (ch4Prod + thawMethaneGain - methaneOxidation - naturalCh4Decay) * dt));

    // Global Temperature driven by Methane Greenhouse + Rift heat + minor O2 albedo feedback
    const targetTemp = -26 + (this.methane / 100) * 58 + riftGlobalHeat - (this.freezeLevel * 6.5);
    this.temperatureC += (targetTemp - this.temperatureC) * Math.min(1, dt * 0.42);
    this.temperatureC = Math.max(-35, Math.min(38, this.temperatureC));

    // Snowball Earth freeze progression (creeps in when Temp < 0 C, thaws when Temp > 1 C)
    if (this.temperatureC < 0) {
      const freezeRate = Math.min(0.14, (-this.temperatureC / 24) * 0.085);
      this.freezeLevel = Math.min(1, this.freezeLevel + freezeRate * dt);
      if (!this.snowballWasActive && this.freezeLevel > 0.14) {
        this.snowballWasActive = true;
        if (this.snowballWarningCooldown <= 0) {
          this.snowballWarningCooldown = 18;
          this.emit('sfx', 'frost');
          this.pushToast(
            'Snowball Earth Advancing',
            'Methane collapsed! Add Methanogens, pair colonies, or evolve Cryo-Adaptation.',
            'cold',
            5.2
          );
        }
      }
    } else {
      const thawRate = 0.055 + (this.temperatureC / 22) * 0.08;
      this.freezeLevel = Math.max(0, this.freezeLevel - thawRate * dt);
      if (this.freezeLevel < 0.06) {
        this.snowballWasActive = false;
      }
    }

    // Track stats
    this.stats.peakO2 = Math.max(this.stats.peakO2, this.o2);
    this.stats.lowestTemp = Math.min(this.stats.lowestTemp, this.temperatureC);

    // Update Bio-Energy
    this.energyRate = totalEnergyRate;
    this.energy = Math.min(this.maxEnergy, this.energy + totalEnergyRate * dt);

    // 5. Update colonies: drift, O2 toxicity, cold stress, regeneration
    for (let i = this.colonies.length - 1; i >= 0; i--) {
      const c = this.colonies[i];
      const cfg = MICROBE_CONFIGS[c.type];
      c.age += dt;
      c.phase += dt * (2.4 * coldSlowdown);
      if (c.pulseFlash > 0) c.pulseFlash = Math.max(0, c.pulseFlash - dt * 2.2);

      // Gentle ocean current drift + soft repulsion so colonies stay legible
      let fx = 0;
      let fy = 0;
      for (const other of this.colonies) {
        if (other.id === c.id) continue;
        const dx = c.x - other.x;
        const dy = c.y - other.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.001 && dist < 0.075) {
          const push = (0.075 - dist) * 0.14;
          fx += (dx / dist) * push;
          fy += (dy / dist) * push;
        }
      }
      // Gentle spring along symbiosis links so pairs stay in friendly neighborhood
      for (const l of this.links) {
        if (l.aId === c.id || l.bId === c.id) {
          const partner = colonyById.get(l.aId === c.id ? l.bId : l.aId);
          if (partner) {
            const dx = partner.x - c.x;
            const dy = partner.y - c.y;
            const dist = Math.hypot(dx, dy);
            const ideal = this.getLinkRange() * 0.72;
            if (dist > ideal) {
              fx += (dx / dist) * (dist - ideal) * 0.09;
              fy += (dy / dist) * (dist - ideal) * 0.09;
            }
          }
        }
      }

      c.vx = (c.vx + fx * dt) * 0.992;
      c.vy = (c.vy + fy * dt) * 0.992;
      const spd = Math.hypot(c.vx, c.vy);
      if (spd > 0.012) {
        c.vx = (c.vx / spd) * 0.012;
        c.vy = (c.vy / spd) * 0.012;
      }

      c.x += c.vx * dt * coldSlowdown;
      c.y += c.vy * dt * coldSlowdown;

      if (c.x < 0.08) {
        c.x = 0.08;
        c.vx = Math.abs(c.vx);
      } else if (c.x > 0.92) {
        c.x = 0.92;
        c.vx = -Math.abs(c.vx);
      }
      if (c.y < 0.15) {
        c.y = 0.15;
        c.vy = Math.abs(c.vy);
      } else if (c.y > 0.84) {
        c.y = 0.84;
        c.vy = -Math.abs(c.vy);
      }

      // Oxygen toxicity on unprotected anaerobes
      let o2Damage = 0;
      if (cfg.o2Sensitivity > 0 && this.o2 > 22) {
        let resist = 1.0;
        if (hasO2Tol) resist *= 0.45;
        if (c.symbioticO2Resist) resist *= 0.45;
        o2Damage = ((this.o2 - 22) / 26) * 5.2 * cfg.o2Sensitivity * resist;
      }
      // Aerobes starve if O2 is nearly zero
      if (c.type === 'aerobe' && this.o2 < 12) {
        o2Damage += (12 - this.o2) * 0.35;
      }
      c.stressO2 = Math.min(1, o2Damage / 5.5);

      // Glacial cold damage during deep Snowball Earth
      let coldDamage = 0;
      if (this.freezeLevel > 0.25 && !c.warmedByRift) {
        let coldResist = 1.0;
        if (hasCryo) coldResist *= 0.48;
        if (c.symbioticColdResist) coldResist *= 0.52;
        if (c.type === 'aerobe') coldResist *= 0.72;
        coldDamage = (this.freezeLevel - 0.25) * 6.4 * coldResist;
      }
      c.stressCold = Math.min(1, coldDamage / 4.0);

      // Natural recovery when conditions are healthy
      let regen = 0;
      if (o2Damage < 0.8 && coldDamage < 0.8) {
        regen = 1.9 + (c.symbioticEnergyBoost && hasSymbPlus ? 0.9 : 0) + (c.warmedByRift ? 0.8 : 0);
      }

      c.health += (regen - o2Damage - coldDamage) * dt;
      if (c.health > c.maxHealth) c.health = c.maxHealth;

      if (c.health <= 0) {
        this.colonies.splice(i, 1);
        this.links = this.links.filter((l) => l.aId !== c.id && l.bId !== c.id);
        if (this.selectedColonyId === c.id) this.selectedColonyId = null;
        this.stats.coloniesLost += 1;
        this.emit('colonyRemoved', c);
      }
    }

    // 6. Aerobic Biosphere Victory Progress
    const aerobicThriving =
      hasAerobic &&
      aerobeCount >= 3 &&
      this.o2 >= 38 &&
      this.temperatureC >= 0 &&
      this.freezeLevel < 0.35;

    if (aerobicThriving) {
      const rate = 2.6 + Math.min(3.5, (aerobeCount - 2) * 0.85) + (this.o2 >= 48 ? 1.1 : 0);
      this.aerobicProgress = Math.min(100, this.aerobicProgress + rate * dt);
    } else if (this.aerobicProgress > 0 && (aerobeCount === 0 || this.freezeLevel > 0.65)) {
      this.aerobicProgress = Math.max(0, this.aerobicProgress - 1.2 * dt);
    }

    // 7. Win / Loss Checks
    if (this.aerobicProgress >= 100) {
      this.screen = 'victory';
      this.emit('sfx', 'victory');
      this.emit('stateChanged');
      return;
    }

    if (this.colonies.length === 0) {
      this.screen = 'gameover';
      this.lossReason =
        this.freezeLevel > 0.55
          ? 'Permanent Snowball Earth froze the Precambrian ocean solid.'
          : 'Unchecked Oxygen toxicity wiped out the anaerobic biosphere.';
      this.emit('sfx', 'collapse');
      this.emit('stateChanged');
      return;
    }
  }

  getSnapshot(): SimSnapshot {
    const aerobeCount = this.colonies.filter((c) => c.type === 'aerobe').length;
    const score = Math.round(
      this.aerobicProgress * 10 +
        this.colonies.length * 25 +
        this.unlockedMutations.size * 120 +
        this.links.length * 40
    );
    return {
      screen: this.screen,
      paused: this.paused,
      speed: this.speed,
      score,
      lives: this.colonies.length,
      eraMa: Math.round(this.eraMa),
      o2: Math.round(this.o2 * 10) / 10,
      ironSink: Math.round(this.ironSink * 10) / 10,
      methane: Math.round(this.methane * 10) / 10,
      temperatureC: Math.round(this.temperatureC * 10) / 10,
      freezeLevel: Math.round(this.freezeLevel * 1000) / 1000,
      aerobicProgress: Math.round(this.aerobicProgress * 10) / 10,
      energy: Math.floor(this.energy),
      maxEnergy: this.maxEnergy,
      energyRate: Math.round(this.energyRate * 10) / 10,
      colonyCount: this.colonies.length,
      aerobeCount,
      linkCount: this.links.length,
      unlockedMutations: Array.from(this.unlockedMutations),
      selectedTool: this.selectedTool,
      selectedColonyId: this.selectedColonyId,
      activeToast: this.activeToast ? { ...this.activeToast } : null,
      snowballActive: this.freezeLevel > 0.14,
      lossReason: this.lossReason,
      stats: { ...this.stats },
      player: {
        energy: Math.floor(this.energy),
        colonies: this.colonies.length,
        aerobes: aerobeCount,
        mutations: this.unlockedMutations.size,
      },
    };
  }
}
