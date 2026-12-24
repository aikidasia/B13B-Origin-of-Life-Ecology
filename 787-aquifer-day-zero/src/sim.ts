import EventEmitter from 'eventemitter3';
import {
  AQUIFER_MAX,
  AUDIT_COST,
  createInitialNodes,
  createInitialPipes,
  DESAL_BUILD_COSTS,
  DISTRICT_REPAIR_COST,
  GRAYWATER_COSTS,
  GRAYWATER_RECLAIM,
  PIPE_REPAIR_COST,
  RESERVOIR_MAX,
  SECONDS_PER_DAY,
  SOLAR_EXPAND_COST,
  SOLAR_EXPAND_KW,
  STARTING_AQUIFER,
  STARTING_BUDGET,
  STARTING_ENERGY_CAP,
  STARTING_RESERVOIR,
  SWITCH_CROP_COST,
  TARGET_DAYS,
  WEATHER_CONFIG,
} from './config';
import type {
  MapNode,
  PipeEdge,
  ScreenState,
  SeasonName,
  SelectionRef,
  SimSnapshot,
  SimStats,
  WeatherType,
} from './types';

export interface SimEvents {
  state: (snap: SimSnapshot) => void;
  alert: (payload: { text: string; tone: 'good' | 'warn' | 'danger' | '' }) => void;
  toast: (payload: { x: number; y: number; text: string; color: string }) => void;
  sfx: (name: 'click' | 'repair' | 'upgrade' | 'audit' | 'desal' | 'alert' | 'victory' | 'gameover') => void;
}

const SEASONS: SeasonName[] = ['Spring', 'Summer', 'Autumn', 'Winter'];

export class WatershedSim extends EventEmitter<SimEvents> {
  screen: ScreenState = 'title';
  day = 1;
  dayClock = 0;
  endless = false;
  speed: 0 | 1 | 2 = 1;

  weather: WeatherType = 'normal';
  weatherDaysLeft = 10;

  budget = STARTING_BUDGET;
  energyCapacity = STARTING_ENERGY_CAP;

  // Aquifer stored in scaled units (2200 ML effective capacity so 72% = 1584 ML)
  aquiferMax = AQUIFER_MAX * 2.2;
  aquifer = STARTING_AQUIFER * 2.2;

  reservoirMax = RESERVOIR_MAX;
  reservoir = STARTING_RESERVOIR;

  rechargeRate = 15;
  extractionRate = 0;
  netAquiferRate = 0;
  evaporationRate = 5;
  totalLeakLoss = 0;

  nodes: MapNode[] = [];
  pipes: PipeEdge[] = [];
  selection: SelectionRef = null;
  lossReason = '';

  stats: SimStats = {
    leaksRepaired: 0,
    auditsCompleted: 0,
    virtualWaterSavedTotal: 0,
    graywaterReclaimedTotal: 0,
    desalProducedTotal: 0,
    dayZeroEvents: 0,
  };

  private activeRepairWorkers = 0;
  private weatherCycleIdx = 0;
  private lowAquiferWarned = false;

  constructor() {
    super();
    this.reset('title');
  }

  reset(nextScreen: ScreenState = 'playing'): void {
    this.screen = nextScreen;
    this.day = 1;
    this.dayClock = 0;
    this.endless = false;
    this.speed = 1;
    this.weather = 'normal';
    this.weatherDaysLeft = 9;
    this.weatherCycleIdx = 0;
    this.lowAquiferWarned = false;

    this.budget = STARTING_BUDGET;
    this.energyCapacity = STARTING_ENERGY_CAP;
    this.aquiferMax = AQUIFER_MAX * 2.2;
    this.aquifer = STARTING_AQUIFER * 2.2;
    this.reservoirMax = RESERVOIR_MAX;
    this.reservoir = STARTING_RESERVOIR;

    this.nodes = createInitialNodes();
    this.pipes = createInitialPipes();
    this.selection = null;
    this.lossReason = '';
    this.activeRepairWorkers = 0;

    this.stats = {
      leaksRepaired: 0,
      auditsCompleted: 0,
      virtualWaterSavedTotal: 0,
      graywaterReclaimedTotal: 0,
      desalProducedTotal: 0,
      dayZeroEvents: 0,
    };

    this.recomputeFlows(false);
    this.emitState();
  }

  start(): void {
    if (this.screen === 'title') {
      this.screen = 'playing';
      this.speed = 1;
      this.emit('sfx', 'click');
      this.emit('alert', {
        text: 'Welcome, Planner. Audit agricultural zones to uncover hidden virtual water!',
        tone: '',
      });
      this.emitState();
    }
  }

  continueEndless(): void {
    if (this.screen === 'victory') {
      this.endless = true;
      this.screen = 'playing';
      this.speed = 1;
      this.emit('sfx', 'click');
      this.emit('alert', {
        text: 'Endless Mode active — keep the watershed resilient indefinitely.',
        tone: 'good',
      });
      this.emitState();
    }
  }

  setSpeed(next: 0 | 1 | 2): void {
    this.speed = next;
    this.emit('sfx', 'click');
    this.emitState();
  }

  togglePause(): void {
    if (this.screen !== 'playing') return;
    this.speed = this.speed === 0 ? 1 : 0;
    this.emit('sfx', 'click');
    this.emitState();
  }

  select(ref: SelectionRef): void {
    this.selection = ref;
    if (ref) this.emit('sfx', 'click');
    this.emitState();
  }

  getNode(id: string): MapNode | undefined {
    return this.nodes.find((n) => n.id === id);
  }

  getPipe(id: string): PipeEdge | undefined {
    return this.pipes.find((p) => p.id === id);
  }

  getSeason(): SeasonName {
    const idx = Math.floor(((this.day - 1) % 120) / 30);
    return SEASONS[idx] ?? 'Spring';
  }

  getWorkforceTotal(): number {
    let sum = 0;
    for (const n of this.nodes) {
      if (n.kind === 'district') sum += Math.round(n.population);
    }
    return Math.max(0, sum);
  }

  getWorkforceAvailable(): number {
    return Math.max(0, this.getWorkforceTotal() - this.activeRepairWorkers);
  }

  getEnergyUsed(): number {
    let used = 0;
    for (const n of this.nodes) {
      if (n.kind === 'desal' && n.desalActive && n.desalLevel > 0) {
        used += n.desalLevel * n.desalEnergyPerLevel;
      }
    }
    return used;
  }

  getEffectiveEnergyCap(): number {
    const wp = WEATHER_CONFIG[this.weather];
    return Math.round(this.energyCapacity * wp.solarMult);
  }

  step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.speed === 0) return;

    const scaledDt = Math.min(dtSeconds, 0.25) * this.speed;

    // Advance active pipe repair timers
    let busy = 0;
    let pipeChanged = false;
    for (const p of this.pipes) {
      if (p.repairingTimer > 0) {
        p.repairingTimer = Math.max(0, p.repairingTimer - scaledDt);
        if (p.repairingTimer === 0) {
          p.health = 100;
          this.stats.leaksRepaired += 1;
          pipeChanged = true;
          const a = this.getNode(p.from);
          const b = this.getNode(p.to);
          if (a && b) {
            this.emit('toast', {
              x: (a.x + b.x) * 0.5,
              y: (a.y + b.y) * 0.5,
              text: 'Main Sealed!',
              color: '#138A63',
            });
          }
        } else {
          busy += 2;
        }
      }
    }
    this.activeRepairWorkers = busy;

    this.dayClock += scaledDt;
    let ticked = false;
    while (this.dayClock >= SECONDS_PER_DAY) {
      this.dayClock -= SECONDS_PER_DAY;
      this.advanceOneDay();
      ticked = true;
      if (this.screen !== 'playing') break;
    }

    if (ticked || pipeChanged) {
      this.recomputeFlows(false);
      this.emitState();
    }
  }

  private advanceOneDay(): void {
    this.day += 1;

    // Weather transitions
    this.weatherDaysLeft -= 1;
    if (this.weatherDaysLeft <= 0) {
      this.rollNextWeather();
    }

    const wp = WEATHER_CONFIG[this.weather];

    // Enforce solar energy cap if rain lowered solar output
    const effCap = this.getEffectiveEnergyCap();
    while (this.getEnergyUsed() > effCap) {
      const activeDesal = this.nodes.find((n) => n.kind === 'desal' && n.desalActive);
      if (!activeDesal) break;
      activeDesal.desalActive = false;
      this.emit('alert', {
        text: `${activeDesal.name} paused — solar output dipped below ${activeDesal.desalLevel * activeDesal.desalEnergyPerLevel} kW.`,
        tone: 'warn',
      });
    }

    // 1. Degrade pipes & district mains (accelerated by heatwaves and adjacent Day Zero panic)
    const panickedIds = new Set(
      this.nodes.filter((n) => n.kind === 'district' && n.panicked).map((n) => n.id)
    );

    for (const p of this.pipes) {
      if (p.repairingTimer > 0) continue;
      let wear = 0.75 * wp.pipeWearMult;
      if (panickedIds.has(p.from) || panickedIds.has(p.to)) {
        wear += 3.2; // Abandoned pipes crack and accelerate nearby leaks!
      }
      p.health = Math.max(8, p.health - wear);
    }

    for (const n of this.nodes) {
      if (n.kind !== 'district') continue;
      let wear = 0.55 * wp.pipeWearMult;
      if (n.panicked) wear += 2.2;
      // Adjacent panicked district cascade
      const hasPanickedNeighbor = this.pipes.some(
        (p) =>
          (p.from === n.id && panickedIds.has(p.to)) ||
          (p.to === n.id && panickedIds.has(p.from))
      );
      if (hasPanickedNeighbor) wear += 1.4;
      n.pipeHealth = Math.max(10, n.pipeHealth - wear);
    }

    // 2. Compute water budgets and apply daily aquifer/reservoir changes
    this.recomputeFlows(true);

    // 3. District supply, Day Zero panic cascade, & tax revenue
    let dailyRevenue = 0;
    for (const n of this.nodes) {
      if (n.kind === 'district') {
        if (n.supplyRatio <= 0.12) {
          n.dryDays += 1;
          if (!n.panicked && n.dryDays >= 3) {
            n.panicked = true;
            this.stats.dayZeroEvents += 1;
            this.emit('sfx', 'alert');
            this.emit('alert', {
              text: `DAY ZERO in ${n.name}! Citizens are fleeing and abandoned mains are cracking!`,
              tone: 'danger',
            });
            this.emit('toast', {
              x: n.x,
              y: n.y - 24,
              text: 'DAY ZERO PANIC!',
              color: '#C9302C',
            });
          }
        } else if (n.supplyRatio >= 0.65) {
          n.dryDays = Math.max(0, n.dryDays - 1);
          if (n.panicked && n.dryDays === 0 && n.pipeHealth >= 60) {
            n.panicked = false;
            this.emit('alert', {
              text: `${n.name} stabilized! Water pressure restored and citizens are returning.`,
              tone: 'good',
            });
          }
        }

        if (n.panicked) {
          n.population = Math.max(1, n.population - 0.18);
          dailyRevenue += Math.round(n.population * n.taxPerPop * 0.18);
        } else {
          // Gentle recovery when well-supplied
          if (n.supplyRatio >= 0.85 && n.population < n.maxPopulation) {
            n.population = Math.min(n.maxPopulation, n.population + 0.08);
          }
          dailyRevenue += Math.round(n.population * n.taxPerPop * (0.25 + 0.25 * n.supplyRatio));
        }
      } else if (n.kind === 'agri') {
        dailyRevenue += Math.round((n.efficient ? n.efficientRevenue : n.exportRevenue) * 0.45);
      }
    }

    // Operating cost for active desal plants
    let desalUpkeep = 0;
    for (const n of this.nodes) {
      if (n.kind === 'desal' && n.desalActive && n.desalLevel > 0) {
        desalUpkeep += n.desalLevel * 12;
      }
    }

    this.budget = Math.max(0, this.budget + dailyRevenue - desalUpkeep);

    // 4. Low aquifer warning
    const aqPct = (this.aquifer / this.aquiferMax) * 100;
    if (aqPct <= 25 && !this.lowAquiferWarned) {
      this.lowAquiferWarned = true;
      this.emit('sfx', 'alert');
      this.emit('alert', {
        text: 'CRITICAL: Underground aquifer below 25%! Cut virtual water or activate desalination!',
        tone: 'danger',
      });
    } else if (aqPct > 35) {
      this.lowAquiferWarned = false;
    }

    // 5. Check Loss / Victory conditions
    const districts = this.nodes.filter((n) => n.kind === 'district');
    const onlineCount = districts.filter((n) => !n.panicked).length;

    if (this.aquifer <= 0) {
      this.aquifer = 0;
      this.screen = 'gameover';
      this.lossReason = 'The ancient underground aquifer was completely depleted. Regional Day Zero has arrived.';
      this.emit('sfx', 'gameover');
      return;
    }

    if (onlineCount === 0) {
      this.screen = 'gameover';
      this.lossReason = 'All four urban districts collapsed into Day Zero abandonment.';
      this.emit('sfx', 'gameover');
      return;
    }

    if (!this.endless && this.day >= TARGET_DAYS) {
      this.screen = 'victory';
      this.emit('sfx', 'victory');
    }
  }

  private rollNextWeather(): void {
    // Deterministic-feeling dramatic hydrological cycle across seasons
    const season = this.getSeason();
    const pattern: WeatherType[] =
      season === 'Summer'
        ? ['dry', 'heatwave', 'normal', 'heatwave']
        : season === 'Winter'
        ? ['normal', 'rain', 'dry', 'normal']
        : ['dry', 'normal', 'heatwave', 'rain'];

    this.weather = pattern[this.weatherCycleIdx % pattern.length] ?? 'normal';
    this.weatherCycleIdx += 1;

    this.weatherDaysLeft =
      this.weather === 'heatwave' ? 6 : this.weather === 'rain' ? 6 : this.weather === 'dry' ? 8 : 9;

    const wp = WEATHER_CONFIG[this.weather];
    if (this.weather === 'heatwave' || this.weather === 'dry') {
      this.emit('sfx', 'alert');
    } else if (this.weather === 'rain') {
      this.emit('sfx', 'upgrade');
    }
    this.emit('alert', {
      text: `${wp.label}: ${wp.summary}`,
      tone: wp.bannerClass,
    });
  }

  private recomputeFlows(applyDailyDelta: boolean): void {
    const wp = WEATHER_CONFIG[this.weather];

    // Calculate pipe leak losses
    let leakTotal = 0;
    for (const p of this.pipes) {
      const damage = Math.max(0, 100 - p.health);
      p.leakRate = damage > 12 ? Number(((damage - 12) * 0.095).toFixed(1)) : 0;
      leakTotal += p.leakRate;
    }

    // Calculate urban net demand + graywater savings
    let urbanDemandTotal = 0;
    let graywaterSavedToday = 0;
    for (const n of this.nodes) {
      if (n.kind !== 'district') continue;
      const popFactor = Math.max(0.35, n.population / n.maxPopulation);
      const gross = n.baseDemand * popFactor * wp.demandMult;
      const reclaimFrac = GRAYWATER_RECLAIM[n.graywaterLevel] ?? 0;
      const saved = gross * reclaimFrac;
      graywaterSavedToday += saved;
      const localLeak = n.pipeHealth < 85 ? (85 - n.pipeHealth) * 0.09 : 0;
      leakTotal += localLeak;
      urbanDemandTotal += Math.max(1, gross - saved);
    }

    // Calculate agricultural/goods virtual water demand
    let agriDemandTotal = 0;
    let virtualSavedToday = 0;
    for (const n of this.nodes) {
      if (n.kind !== 'agri') continue;
      const draw = (n.efficient ? n.efficientWater : n.hiddenVirtualWater) * (0.85 + 0.15 * wp.demandMult);
      agriDemandTotal += draw;
      if (n.efficient) {
        virtualSavedToday += n.hiddenVirtualWater - n.efficientWater;
      }
    }

    // Solar Desalination supply
    let desalSupply = 0;
    for (const n of this.nodes) {
      if (n.kind === 'desal' && n.desalActive && n.desalLevel > 0) {
        desalSupply += n.desalLevel * n.desalOutputPerLevel;
      }
    }

    const totalNeed = urbanDemandTotal + agriDemandTotal + leakTotal;

    // Surface reservoir supplies up to 35% of remaining need while water is available
    const needAfterDesal = Math.max(0, totalNeed - desalSupply);
    const maxResDraw = Math.min(this.reservoir, Math.min(34, needAfterDesal * 0.42));
    const aquiferDraw = Math.max(0, needAfterDesal - maxResDraw);

    this.rechargeRate = wp.rechargeRate;
    this.extractionRate = Math.round(aquiferDraw);
    this.netAquiferRate = Math.round(this.rechargeRate - aquiferDraw);
    this.evaporationRate = wp.evapRate;
    this.totalLeakLoss = Number(leakTotal.toFixed(1));

    // Update visual flow rates on pipes
    for (const p of this.pipes) {
      p.flowRate = Math.max(2, Math.round(12 * (p.health / 100)));
    }

    // Compute per-district supply ratio based on regional water availability & local pipe health
    const regionalRatio =
      this.aquifer > 18 ? 1 : Math.max(0, (desalSupply + maxResDraw + this.aquifer) / Math.max(1, totalNeed));

    for (const n of this.nodes) {
      if (n.kind !== 'district') continue;
      const connPipes = this.pipes.filter((p) => p.from === n.id || p.to === n.id);
      const avgConnHealth =
        connPipes.length > 0
          ? connPipes.reduce((acc, p) => acc + p.health, 0) / connPipes.length
          : 100;
      const pipeEfficiency = Math.min(1, ((n.pipeHealth * 0.65 + avgConnHealth * 0.35) - 18) / 55);
      n.supplyRatio = Math.max(0, Math.min(1, regionalRatio * Math.max(0, pipeEfficiency)));
    }

    if (applyDailyDelta) {
      // Update surface reservoir
      this.reservoir = Math.max(
        0,
        Math.min(this.reservoirMax, this.reservoir + wp.reservoirInflow - wp.evapRate - maxResDraw)
      );

      // Update underground aquifer
      this.aquifer = Math.max(
        0,
        Math.min(this.aquiferMax, this.aquifer + this.rechargeRate - aquiferDraw)
      );

      this.stats.virtualWaterSavedTotal += Math.round(virtualSavedToday);
      this.stats.graywaterReclaimedTotal += Math.round(graywaterSavedToday);
      this.stats.desalProducedTotal += Math.round(desalSupply);
    }
  }

  // --- Player Actions ---

  repairPipe(pipeId: string): boolean {
    const p = this.getPipe(pipeId);
    if (!p || p.health >= 98 || p.repairingTimer > 0) return false;
    if (this.budget < PIPE_REPAIR_COST || this.getWorkforceAvailable() < 2) return false;

    this.budget -= PIPE_REPAIR_COST;
    p.repairingTimer = 2.0;
    this.activeRepairWorkers += 2;
    this.emit('sfx', 'repair');
    const a = this.getNode(p.from);
    const b = this.getNode(p.to);
    if (a && b) {
      this.emit('toast', {
        x: (a.x + b.x) * 0.5,
        y: (a.y + b.y) * 0.5,
        text: 'Crew Dispatched',
        color: '#1679AB',
      });
    }
    this.recomputeFlows(false);
    this.emitState();
    return true;
  }

  repairDistrictMains(nodeId: string): boolean {
    const n = this.getNode(nodeId);
    if (!n || n.kind !== 'district' || n.pipeHealth >= 98) return false;
    if (this.budget < DISTRICT_REPAIR_COST || this.getWorkforceAvailable() < 1) return false;

    this.budget -= DISTRICT_REPAIR_COST;
    n.pipeHealth = 100;
    this.stats.leaksRepaired += 1;
    this.emit('sfx', 'repair');
    this.emit('toast', { x: n.x, y: n.y - 26, text: 'Mains Repaired!', color: '#138A63' });
    this.recomputeFlows(false);
    this.emitState();
    return true;
  }

  upgradeGraywater(nodeId: string): boolean {
    const n = this.getNode(nodeId);
    if (!n || n.kind !== 'district' || n.graywaterLevel >= 3) return false;
    const cost = GRAYWATER_COSTS[n.graywaterLevel + 1] ?? 9999;
    if (this.budget < cost) return false;

    this.budget -= cost;
    n.graywaterLevel += 1;
    const pct = Math.round((GRAYWATER_RECLAIM[n.graywaterLevel] ?? 0) * 100);
    this.emit('sfx', 'upgrade');
    this.emit('toast', {
      x: n.x,
      y: n.y - 28,
      text: `Graywater Lv.${n.graywaterLevel} (${pct}%)`,
      color: '#1679AB',
    });
    this.recomputeFlows(false);
    this.emitState();
    return true;
  }

  auditAgriZone(nodeId: string): boolean {
    const n = this.getNode(nodeId);
    if (!n || n.kind !== 'agri' || n.audited) return false;
    if (this.budget < AUDIT_COST || this.getWorkforceAvailable() < 1) return false;

    this.budget -= AUDIT_COST;
    n.audited = true;
    this.stats.auditsCompleted += 1;
    this.emit('sfx', 'audit');
    this.emit('alert', {
      text: `AUDIT REVEAL: ${n.name} (${n.cropLabel}) drains ${n.hiddenVirtualWater} ML/d of hidden virtual water!`,
      tone: 'warn',
    });
    this.emit('toast', {
      x: n.x,
      y: n.y - 28,
      text: `Revealed: ${n.hiddenVirtualWater} ML/d!`,
      color: '#D97706',
    });
    this.recomputeFlows(false);
    this.emitState();
    return true;
  }

  switchAgriEfficient(nodeId: string): boolean {
    const n = this.getNode(nodeId);
    if (!n || n.kind !== 'agri' || !n.audited || n.efficient) return false;
    if (this.budget < SWITCH_CROP_COST) return false;

    this.budget -= SWITCH_CROP_COST;
    n.efficient = true;
    const saved = n.hiddenVirtualWater - n.efficientWater;
    this.emit('sfx', 'upgrade');
    this.emit('alert', {
      text: `${n.name} converted to ${n.efficientLabel} — saving ${saved} ML/day!`,
      tone: 'good',
    });
    this.emit('toast', {
      x: n.x,
      y: n.y - 28,
      text: `-${saved} ML/d Saved!`,
      color: '#138A63',
    });
    this.recomputeFlows(false);
    this.emitState();
    return true;
  }

  buildOrUpgradeDesal(nodeId: string): boolean {
    const n = this.getNode(nodeId);
    if (!n || n.kind !== 'desal' || n.desalLevel >= 2) return false;
    const cost = DESAL_BUILD_COSTS[n.desalLevel + 1] ?? 9999;
    if (this.budget < cost) return false;

    this.budget -= cost;
    n.desalLevel += 1;
    // Auto-activate if energy budget allows
    const addedKw = n.desalEnergyPerLevel;
    if (!n.desalActive && this.getEnergyUsed() + n.desalLevel * addedKw <= this.getEffectiveEnergyCap()) {
      n.desalActive = true;
    } else if (n.desalActive && this.getEnergyUsed() > this.getEffectiveEnergyCap()) {
      n.desalActive = false;
    }

    this.emit('sfx', 'desal');
    this.emit('toast', {
      x: n.x,
      y: n.y - 28,
      text: `Desalination Lv.${n.desalLevel}`,
      color: '#1679AB',
    });
    this.recomputeFlows(false);
    this.emitState();
    return true;
  }

  toggleDesal(nodeId: string): boolean {
    const n = this.getNode(nodeId);
    if (!n || n.kind !== 'desal' || n.desalLevel === 0) return false;
    if (!n.desalActive) {
      const needed = n.desalLevel * n.desalEnergyPerLevel;
      if (this.getEnergyUsed() + needed > this.getEffectiveEnergyCap()) {
        this.emit('sfx', 'alert');
        this.emit('alert', {
          text: `Insufficient Solar Energy! Need ${needed} kW free (expand Solar Grid or pause another unit).`,
          tone: 'warn',
        });
        return false;
      }
      n.desalActive = true;
    } else {
      n.desalActive = false;
    }
    this.emit('sfx', 'desal');
    this.recomputeFlows(false);
    this.emitState();
    return true;
  }

  expandSolarGrid(): boolean {
    if (this.budget < SOLAR_EXPAND_COST) return false;
    this.budget -= SOLAR_EXPAND_COST;
    this.energyCapacity += SOLAR_EXPAND_KW;
    this.emit('sfx', 'upgrade');
    this.emit('alert', {
      text: `Regional Solar Grid expanded by +${SOLAR_EXPAND_KW} kW (now ${this.energyCapacity} kW base).`,
      tone: 'good',
    });
    this.recomputeFlows(false);
    this.emitState();
    return true;
  }

  getSnapshot(): SimSnapshot {
    const districts = this.nodes.filter((n) => n.kind === 'district');
    const districtsOnline = districts.filter((n) => !n.panicked).length;
    const aquiferPct = Number(((this.aquifer / this.aquiferMax) * 100).toFixed(1));
    const reservoirPct = Math.round((this.reservoir / this.reservoirMax) * 100);
    const score =
      this.day * 10 +
      Math.round(aquiferPct * 12) +
      this.stats.auditsCompleted * 150 +
      this.stats.leaksRepaired * 40 +
      districtsOnline * 100;

    return {
      screen: this.screen,
      day: this.day,
      targetDays: TARGET_DAYS,
      endless: this.endless,
      season: this.getSeason(),
      weather: this.weather,
      weatherDaysLeft: this.weatherDaysLeft,
      speed: this.speed,
      budget: Math.round(this.budget),
      workforceTotal: this.getWorkforceTotal(),
      workforceAvailable: this.getWorkforceAvailable(),
      energyUsed: this.getEnergyUsed(),
      energyCapacity: this.getEffectiveEnergyCap(),
      aquifer: Math.round(this.aquifer),
      aquiferMax: Math.round(this.aquiferMax),
      aquiferPct,
      rechargeRate: this.rechargeRate,
      extractionRate: this.extractionRate,
      netAquiferRate: this.netAquiferRate,
      reservoir: Math.round(this.reservoir),
      reservoirMax: this.reservoirMax,
      reservoirPct,
      evaporationRate: this.evaporationRate,
      totalLeakLoss: this.totalLeakLoss,
      districtsOnline,
      districtsTotal: districts.length,
      selection: this.selection,
      nodes: this.nodes,
      pipes: this.pipes,
      stats: { ...this.stats },
      score,
      lossReason: this.lossReason,
    };
  }

  private emitState(): void {
    this.emit('state', this.getSnapshot());
  }
}
