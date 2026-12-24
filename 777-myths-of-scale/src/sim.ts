import EventEmitter from 'eventemitter3';
import {
  BASE_COOPERATION_CAP,
  BREAKTHROUGH_MAP,
  BREAKTHROUGHS,
  BUILDING_MAP,
  ERAS,
  SOCIAL_EVENTS,
  TARGET_POPULATION,
  VALLEY_PLOTS,
} from './data';
import {
  BreakthroughId,
  BuildingId,
  PlacedBuilding,
  ScreenState,
  SimulationSnapshot,
  SocialEventDefinition,
} from './types';

export class SettlementSim extends EventEmitter {
  public screen: ScreenState = 'title';
  public population = 38;
  public peakPopulation = 38;
  public cooperationCap = BASE_COOPERATION_CAP;
  public food = 65;
  public cohesion = 80;
  public tokens = 30;
  public foodRate = 0;
  public cohesionRate = 0;
  public tokenRate = 0;
  public popRate = 0;
  public era = 0;
  public frictionActive = false;
  public frictionWarning = false;
  public speed: 0 | 1 | 2 = 1;
  public elapsedSeconds = 0;

  public unlocked = new Set<BreakthroughId>();
  public buildings = new Map<number, PlacedBuilding>();
  public activeEvent: SocialEventDefinition | null = null;

  private eventCooldown = 26;
  private eventCounter = 0;
  private lastWarnedFriction = false;

  constructor() {
    super();
    this.reset('title');
  }

  public reset(initialScreen: ScreenState = 'playing'): void {
    this.screen = initialScreen;
    this.population = 38;
    this.peakPopulation = 38;
    this.cooperationCap = BASE_COOPERATION_CAP;
    this.food = 65;
    this.cohesion = 80;
    this.tokens = 30;
    this.era = 0;
    this.frictionActive = false;
    this.frictionWarning = false;
    this.speed = 1;
    this.elapsedSeconds = 0;
    this.unlocked.clear();
    this.buildings.clear();
    this.activeEvent = null;
    this.eventCooldown = 26;
    this.eventCounter = 0;
    this.lastWarnedFriction = false;

    // Seed initial prehistoric foraging band structures
    this.buildings.set(8, { plotId: 8, type: 'campfire', level: 1 });
    this.buildings.set(14, { plotId: 14, type: 'foraging_camp', level: 1 });

    this.recomputeRates();
    this.emit('reset');
    this.emit('state', this.getSnapshot());
  }

  public startRun(): void {
    this.reset('playing');
  }

  public setSpeed(speed: 0 | 1 | 2): void {
    this.speed = speed;
    this.emit('state', this.getSnapshot());
  }

  public getUpgradeCost(building: PlacedBuilding): { food: number; tokens: number } {
    const def = BUILDING_MAP[building.type];
    const mult = building.level === 1 ? 1.45 : 2.2;
    return {
      food: Math.round(def.foodCost * mult),
      tokens: Math.round(def.tokenCost * mult),
    };
  }

  public canAfford(foodCost: number, tokenCost: number): boolean {
    return this.food >= foodCost && this.tokens >= tokenCost;
  }

  public isBuildingUnlocked(type: BuildingId): boolean {
    const def = BUILDING_MAP[type];
    return !def.requiredBreakthrough || this.unlocked.has(def.requiredBreakthrough);
  }

  public placeBuilding(plotId: number, type: BuildingId): boolean {
    if (this.screen !== 'playing') return false;
    const plot = VALLEY_PLOTS.find((p) => p.id === plotId);
    if (!plot || this.buildings.has(plotId)) return false;
    if (!this.isBuildingUnlocked(type)) return false;

    const def = BUILDING_MAP[type];
    if (!this.canAfford(def.foodCost, def.tokenCost)) return false;

    this.food -= def.foodCost;
    this.tokens -= def.tokenCost;
    const placed: PlacedBuilding = { plotId, type, level: 1 };
    this.buildings.set(plotId, placed);
    this.recomputeRates();

    this.emit('building-placed', placed);
    this.emit('state', this.getSnapshot());
    return true;
  }

  public upgradeBuilding(plotId: number): boolean {
    if (this.screen !== 'playing') return false;
    const placed = this.buildings.get(plotId);
    if (!placed || placed.level >= 3) return false;

    const cost = this.getUpgradeCost(placed);
    if (!this.canAfford(cost.food, cost.tokens)) return false;

    this.food -= cost.food;
    this.tokens -= cost.tokens;
    placed.level += 1;
    this.recomputeRates();

    this.emit('building-upgraded', placed);
    this.emit('state', this.getSnapshot());
    return true;
  }

  public removeBuilding(plotId: number): boolean {
    if (this.screen !== 'playing') return false;
    const placed = this.buildings.get(plotId);
    if (!placed) return false;
    // Keep at least one structure so the band isn't empty
    if (this.buildings.size <= 1) return false;

    const def = BUILDING_MAP[placed.type];
    this.food += Math.round(def.foodCost * 0.45);
    this.tokens += Math.round(def.tokenCost * 0.45);
    this.buildings.delete(plotId);
    this.recomputeRates();

    this.emit('building-removed', plotId);
    this.emit('state', this.getSnapshot());
    return true;
  }

  public canUnlockBreakthrough(id: BreakthroughId): {
    ok: boolean;
    reason?: string;
  } {
    if (this.unlocked.has(id)) return { ok: false, reason: 'Unlocked' };
    const def = BREAKTHROUGH_MAP[id];
    if (def.requires && !this.unlocked.has(def.requires)) {
      return { ok: false, reason: `Requires ${BREAKTHROUGH_MAP[def.requires].name}` };
    }
    if (def.minPop && this.population < def.minPop) {
      return { ok: false, reason: `Reach ${def.minPop} residents` };
    }
    if (!this.canAfford(def.foodCost, def.tokenCost)) {
      return { ok: false, reason: 'Need more Food or Tokens' };
    }
    return { ok: true };
  }

  public hasAffordableBreakthrough(): boolean {
    return BREAKTHROUGHS.some((b) => this.canUnlockBreakthrough(b.id).ok);
  }

  public unlockBreakthrough(id: BreakthroughId): boolean {
    if (this.screen !== 'playing') return false;
    const check = this.canUnlockBreakthrough(id);
    if (!check.ok) return false;

    const def = BREAKTHROUGH_MAP[id];
    this.food -= def.foodCost;
    this.tokens -= def.tokenCost;
    this.unlocked.add(id);
    this.cooperationCap = Math.max(this.cooperationCap, def.newCap);
    // Celebratory cohesion surge upon shared cultural breakthrough
    this.cohesion = Math.min(100, this.cohesion + 14);
    this.recomputeRates();

    this.emit('breakthrough-unlocked', def);
    this.emit('state', this.getSnapshot());
    return true;
  }

  public resolveEvent(choiceIndex: number): boolean {
    if (!this.activeEvent) return false;
    const choice = this.activeEvent.choices[choiceIndex];
    if (!choice) return false;

    if (choice.foodDelta) {
      let delta = choice.foodDelta;
      if (delta < 0 && this.unlocked.has('shared_calendars')) {
        delta = Math.round(delta * 0.72);
      }
      this.food = Math.max(0, this.food + delta);
    }
    if (choice.tokenDelta) {
      this.tokens = Math.max(0, this.tokens + choice.tokenDelta);
    }
    if (choice.cohesionDelta) {
      this.cohesion = Math.max(0, Math.min(100, this.cohesion + choice.cohesionDelta));
    }
    if (choice.popDelta) {
      const gained = Math.max(6, Math.round(this.population * choice.popDelta));
      this.population = Math.min(TARGET_POPULATION, this.population + gained);
      this.peakPopulation = Math.max(this.peakPopulation, this.population);
    }

    this.activeEvent = null;
    this.recomputeRates();
    this.checkEndConditions();
    this.emit('event-resolved');
    this.emit('state', this.getSnapshot());
    return true;
  }

  public step(dtSeconds: number, ignoreSpeed = false): void {
    if (this.screen !== 'playing' || this.activeEvent) return;
    const mult = ignoreSpeed ? 1 : this.speed;
    if (mult <= 0) return;

    const dt = Math.min(0.25, Math.max(0, dtSeconds)) * mult;
    if (dt <= 0) return;

    this.elapsedSeconds += dt;
    this.recomputeRates();

    // Update resources
    this.food = Math.max(0, this.food + this.foodRate * dt);
    this.tokens = Math.max(0, this.tokens + this.tokenRate * dt);
    this.cohesion = Math.max(0, Math.min(100, this.cohesion + this.cohesionRate * dt));

    // Update population
    this.population = Math.max(10, Math.min(TARGET_POPULATION, this.population + this.popRate * dt));
    this.peakPopulation = Math.max(this.peakPopulation, Math.floor(this.population));

    // Check Era progression
    const nextEra = this.computeEraForPopulation(this.population);
    if (nextEra > this.era) {
      this.era = nextEra;
      this.cohesion = Math.min(100, this.cohesion + 10);
      this.emit('era-changed', ERAS[this.era]);
    }

    // Warn audio cue on crossing into friction
    if (this.frictionActive && !this.lastWarnedFriction) {
      this.lastWarnedFriction = true;
      this.emit('friction-started');
    } else if (!this.frictionActive) {
      this.lastWarnedFriction = false;
    }

    // Periodic Social Events
    this.eventCooldown -= dt;
    if (this.eventCooldown <= 0) {
      this.triggerNextEvent();
      this.eventCooldown = 34;
    }

    this.checkEndConditions();
    this.emit('state', this.getSnapshot());
  }

  public sim(seconds: number): void {
    const stepSize = 0.1;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001 && this.screen === 'playing' && !this.activeEvent) {
      const chunk = Math.min(stepSize, remaining);
      this.step(chunk, true);
      remaining -= chunk;
    }
  }

  private triggerNextEvent(): void {
    const eligible = SOCIAL_EVENTS.filter((e) => e.minEra <= this.era);
    if (eligible.length === 0) return;
    const ev = eligible[this.eventCounter % eligible.length];
    this.eventCounter += 1;
    this.activeEvent = ev;
    this.emit('event-triggered', ev);
  }

  private computeEraForPopulation(pop: number): number {
    let idx = 0;
    for (const e of ERAS) {
      if (pop >= e.minPop) idx = e.index;
    }
    return idx;
  }

  private recomputeRates(): void {
    let foodProd = 1.6; // Baseline valley foraging
    let tokenProd = 0.5;
    let cohesionProd = 0.4;
    let growthMult = 1.0;

    for (const placed of this.buildings.values()) {
      const def = BUILDING_MAP[placed.type];
      const plot = VALLEY_PLOTS.find((p) => p.id === placed.plotId);
      const lvlMult = 1 + (placed.level - 1) * 0.65;
      const fertileMult = plot?.terrain === 'fertile' ? def.fertileFoodMult : 1;

      foodProd += def.foodRate * lvlMult * fertileMult;
      tokenProd += def.tokenRate * lvlMult;
      cohesionProd += def.cohesionRate * lvlMult;
      growthMult += def.growthBonus * lvlMult;
    }

    // Breakthrough passive modifiers
    if (this.unlocked.has('symbolic_language')) cohesionProd += 1.0;
    if (this.unlocked.has('shared_calendars')) foodProd *= 1.35;
    if (this.unlocked.has('barter_tokens')) tokenProd *= 1.35;
    if (this.unlocked.has('shared_granary_rules')) cohesionProd += 1.2;
    if (this.unlocked.has('written_tallies')) tokenProd *= 1.45;
    if (this.unlocked.has('civic_laws')) growthMult *= 1.75;

    // Gentle logarithmic food consumption so scaling to 50k feels rewarding
    const logPop = Math.log10(Math.max(10, this.population));
    let foodUpkeep = 1.2 + Math.pow(logPop, 1.85) * 1.45;
    if (this.unlocked.has('shared_granary_rules')) {
      foodUpkeep *= 0.7;
    }

    this.foodRate = foodProd - foodUpkeep;
    this.tokenRate = tokenProd;

    // Cooperation cap friction
    const capRatio = this.population / this.cooperationCap;
    this.frictionWarning = capRatio >= 0.85 && this.cooperationCap < TARGET_POPULATION;
    this.frictionActive = this.population >= this.cooperationCap && this.cooperationCap < TARGET_POPULATION;

    let cohesionDrain = 0.55 + Math.max(0, logPop - 1.3) * 0.75;
    if (this.food <= 0.1) {
      cohesionDrain += 4.2; // Famine strain
    }
    if (this.frictionActive) {
      // Rapid fracture drain when exceeding cooperation cap
      const excess = Math.max(0, this.population - this.cooperationCap);
      cohesionDrain += 4.5 + Math.min(4.0, (excess / Math.max(20, this.cooperationCap)) * 12);
    }

    this.cohesionRate = cohesionProd - cohesionDrain;

    // Population growth
    if (this.food > 0.5 && this.cohesion >= 25) {
      if (this.population < this.cooperationCap) {
        const baseGrowth = Math.max(2.2, this.population * 0.068);
        const cohesionFactor = Math.max(0.4, this.cohesion / 72);
        this.popRate = baseGrowth * growthMult * cohesionFactor;
      } else if (this.cooperationCap < TARGET_POPULATION) {
        // Creeps slightly past cap to intensify friction
        this.popRate = Math.max(0.4, this.cooperationCap * 0.008);
      } else {
        this.popRate = 0;
      }
    } else if (this.food <= 0.5 || this.cohesion < 15) {
      this.popRate = -Math.max(1.5, this.population * 0.02);
    } else {
      this.popRate = 0;
    }
  }

  private checkEndConditions(): void {
    if (this.screen !== 'playing') return;
    if (this.population >= TARGET_POPULATION) {
      this.population = TARGET_POPULATION;
      this.peakPopulation = TARGET_POPULATION;
      this.screen = 'victory';
      this.emit('end', 'victory');
    } else if (this.cohesion <= 0) {
      this.cohesion = 0;
      this.screen = 'gameover';
      this.emit('end', 'gameover');
    }
  }

  public getSnapshot(): SimulationSnapshot {
    const pop = Math.floor(this.population);
    return {
      screen: this.screen,
      score: pop,
      lives: Math.ceil(this.cohesion),
      player: {
        population: pop,
        cooperationCap: this.cooperationCap,
        era: this.era,
      },
      population: pop,
      peakPopulation: this.peakPopulation,
      cooperationCap: this.cooperationCap,
      food: Math.floor(this.food),
      cohesion: Math.round(this.cohesion),
      tokens: Math.floor(this.tokens),
      foodRate: Number(this.foodRate.toFixed(1)),
      cohesionRate: Number(this.cohesionRate.toFixed(1)),
      tokenRate: Number(this.tokenRate.toFixed(1)),
      popRate: Number(this.popRate.toFixed(1)),
      era: this.era,
      frictionActive: this.frictionActive,
      frictionWarning: this.frictionWarning,
      speed: this.speed,
      elapsedSeconds: Number(this.elapsedSeconds.toFixed(1)),
      unlockedBreakthroughs: Array.from(this.unlocked),
      buildings: Array.from(this.buildings.values()),
      activeEvent: this.activeEvent,
    };
  }
}
