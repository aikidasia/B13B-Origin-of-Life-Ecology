import { EventEmitter } from 'eventemitter3';
import { EVENTS, GRID_COLS, GRID_ROWS, SCIENCE_INSIGHTS, TOOLS } from './config';
import {
  ActiveEvent,
  BranchSegment,
  EcosystemSnapshot,
  EventType,
  FloatingCallout,
  RootSegment,
  ScienceInsight,
  ScreenState,
  SoilCell,
  ToolId,
  WormAgent,
} from './types';

export interface SimEvents {
  toolApplied: (tool: ToolId, newLevel: number) => void;
  eventWarning: (type: EventType) => void;
  eventStarted: (type: EventType) => void;
  eventEnded: (type: EventType) => void;
  insightUnlocked: (insight: ScienceInsight) => void;
  milestone: (label: string) => void;
  victory: (snapshot: EcosystemSnapshot) => void;
  gameover: (snapshot: EcosystemSnapshot) => void;
  co2Tap: (nx: number, ny: number) => void;
  soilTap: (nx: number, ny: number) => void;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class EcosystemSimulation extends EventEmitter<SimEvents> {
  public screen: ScreenState = 'title';
  public sandboxMode = false;
  public paused = false;

  public elapsedSec = 0;
  public bioEnergy = 36;
  public woodMassKg = 14;
  public soilCarbonPct = 0.65; // starts degraded ~0.6%, thriving >= 6.0%
  public topsoilDepthCm = 11.0; // starts thin 11cm, thriving >= 36cm, loss <= 0
  public soilHealthPct = 12;
  public peakSoilHealthPct = 12;
  public treeVitalityPct = 78;

  public moisturePct = 42;
  public aerationPct = 20;
  public microbePct = 18;

  public canopyLevel = 1;
  public rootLevel = 1;
  public wormCount = 1;
  public microbeLevel = 1;
  public mulchLevel = 0;

  public co2IntakeRate = 0;
  public erosionRate = 0;
  public gameoverReason = '';

  public activeEvent: ActiveEvent | null = null;
  private nextEventCooldown = 20;
  private eventCycleIndex = 0;
  private readonly eventOrder: EventType[] = ['drought', 'monsoon', 'blight'];

  public soilGrid: SoilCell[] = [];
  public branches: BranchSegment[] = [];
  public roots: RootSegment[] = [];
  public worms: WormAgent[] = [];
  public callouts: FloatingCallout[] = [];

  private nextCalloutId = 1;
  private nextWormId = 1;
  private unlockedInsights = new Set<string>();
  private unlockedMilestones = new Set<number>();

  constructor() {
    super();
    this.buildSkeletons();
    this.reset('title');
  }

  public reset(targetScreen: ScreenState = 'playing'): void {
    this.screen = targetScreen;
    this.sandboxMode = false;
    this.paused = false;
    this.elapsedSec = 0;

    this.bioEnergy = 36;
    this.woodMassKg = 14;
    this.soilCarbonPct = 0.65;
    this.topsoilDepthCm = 11.0;
    this.treeVitalityPct = 82;
    this.moisturePct = 45;
    this.aerationPct = 22;
    this.microbePct = 18;

    this.canopyLevel = 1;
    this.rootLevel = 1;
    this.wormCount = 1;
    this.microbeLevel = 1;
    this.mulchLevel = 0;

    this.co2IntakeRate = 1.6;
    this.erosionRate = 0;
    this.gameoverReason = '';
    this.activeEvent = null;
    this.nextEventCooldown = 22;
    this.eventCycleIndex = 0;

    this.callouts = [];
    this.unlockedInsights.clear();
    this.unlockedMilestones.clear();

    this.initSoilGrid();
    this.worms = [];
    this.spawnWorm();
    this.recomputeSoilHealth();
    this.peakSoilHealthPct = this.soilHealthPct;
  }

  public startNewRun(): void {
    this.reset('playing');
    this.unlockInsight('air_and_water');
  }

  public enterSandbox(): void {
    if (this.screen === 'victory') {
      this.sandboxMode = true;
      this.screen = 'playing';
      this.addCallout(0.5, 0.38, 'Sandbox Mode Active!', '#34d399');
    }
  }

  private initSoilGrid(): void {
    this.soilGrid = [];
    const rand = seededRand(7751);
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const stratum: SoilCell['stratum'] =
          row < 3 ? 'topsoil' : row < 8 ? 'subsoil' : 'bedrock';
        const distFromCenter = Math.abs((col + 0.5) / GRID_COLS - 0.5);
        const centerBoost = Math.max(0, 1 - distFromCenter * 3.2) * 0.14;
        this.soilGrid.push({
          col,
          row,
          carbon: clamp((stratum === 'topsoil' ? 0.12 : 0.04) + centerBoost + rand() * 0.04, 0, 1),
          aeration: clamp((stratum === 'topsoil' ? 0.16 : 0.07) + centerBoost * 0.8 + rand() * 0.04, 0, 1),
          moisture: clamp((stratum === 'bedrock' ? 0.72 : 0.34) + rand() * 0.06, 0, 1),
          microbes: clamp((stratum === 'topsoil' ? 0.14 : 0.05) + centerBoost + rand() * 0.03, 0, 1),
          stratum,
        });
      }
    }
  }

  private buildSkeletons(): void {
    const rand = seededRand(2026);
    this.branches = [];
    let bId = 1;

    // Trunk base segments (vertical upward in tree space: y=0 is ground, negative y is up)
    const trunk1: BranchSegment = {
      id: bId++,
      parentId: null,
      x1: 0,
      y1: 0,
      x2: 0,
      y2: -0.34,
      depth: 0,
      thicknessFactor: 1.0,
      unlockStage: 0,
      hasLeafCluster: false,
      swayPhase: 0,
    };
    const trunk2: BranchSegment = {
      id: bId++,
      parentId: trunk1.id,
      x1: 0,
      y1: -0.34,
      x2: 0.01,
      y2: -0.64,
      depth: 0,
      thicknessFactor: 0.78,
      unlockStage: 0,
      hasLeafCluster: true,
      swayPhase: 0.5,
    };
    this.branches.push(trunk1, trunk2);

    const growBranch = (
      parentId: number,
      x: number,
      y: number,
      angle: number,
      len: number,
      depth: number,
      stage: number
    ) => {
      if (depth > 3) return;
      const x2 = x + Math.cos(angle) * len;
      const y2 = y + Math.sin(angle) * len;
      const seg: BranchSegment = {
        id: bId++,
        parentId,
        x1: x,
        y1: y,
        x2,
        y2,
        depth,
        thicknessFactor: Math.pow(0.65, depth),
        unlockStage: stage,
        hasLeafCluster: depth >= 2 || stage <= 2,
        swayPhase: rand() * Math.PI * 2,
      };
      this.branches.push(seg);

      if (depth < 3) {
        const spread = 0.42 + rand() * 0.2;
        const childLen = len * (0.72 + rand() * 0.12);
        growBranch(seg.id, x2, y2, angle - spread, childLen, depth + 1, Math.min(10, stage + 1));
        growBranch(seg.id, x2, y2, angle + spread, childLen, depth + 1, Math.min(10, stage + 2));
      }
    };

    // Main primary boughs radiating from upper trunk
    growBranch(trunk2.id, 0, -0.58, -Math.PI / 2 - 0.65, 0.34, 1, 1);
    growBranch(trunk2.id, 0, -0.58, -Math.PI / 2 + 0.62, 0.34, 1, 1);
    growBranch(trunk2.id, 0.01, -0.64, -Math.PI / 2 - 0.15, 0.36, 1, 2);
    growBranch(trunk2.id, 0.01, -0.64, -Math.PI / 2 + 0.22, 0.35, 1, 2);
    growBranch(trunk1.id, -0.01, -0.44, -Math.PI / 2 - 0.92, 0.30, 1, 3);
    growBranch(trunk1.id, 0.01, -0.46, -Math.PI / 2 + 0.90, 0.30, 1, 3);
    growBranch(trunk2.id, 0, -0.62, -Math.PI / 2 - 0.42, 0.38, 1, 5);
    growBranch(trunk2.id, 0, -0.62, -Math.PI / 2 + 0.45, 0.38, 1, 5);

    // Underground root skeleton (y=0 is ground surface, positive y is deeper into soil)
    this.roots = [];
    let rId = 1;
    const growRoot = (
      parentId: number | null,
      x: number,
      y: number,
      angle: number,
      len: number,
      depth: number,
      stage: number
    ) => {
      if (depth > 3) return;
      const x2 = clamp(x + Math.cos(angle) * len, -0.88, 0.88);
      const y2 = clamp(y + Math.sin(angle) * len, 0.05, 0.88);
      const seg: RootSegment = {
        id: rId++,
        parentId,
        x1: x,
        y1: y,
        x2,
        y2,
        depth,
        thicknessFactor: Math.pow(0.66, depth),
        unlockStage: stage,
        exudatePhase: rand() * Math.PI * 2,
      };
      this.roots.push(seg);
      if (depth < 3) {
        const spread = 0.38 + rand() * 0.22;
        const childLen = len * (0.76 + rand() * 0.12);
        growRoot(seg.id, x2, y2, angle - spread, childLen, depth + 1, Math.min(10, stage + 1));
        growRoot(seg.id, x2, y2, angle + spread, childLen, depth + 1, Math.min(10, stage + 2));
      }
    };

    // Taproot + lateral feeder roots
    growRoot(null, 0, 0.01, Math.PI / 2 + 0.04, 0.22, 0, 0);
    growRoot(null, -0.02, 0.02, Math.PI / 2 + 0.72, 0.24, 0, 0);
    growRoot(null, 0.02, 0.02, Math.PI / 2 - 0.72, 0.24, 0, 0);
    growRoot(null, -0.03, 0.03, Math.PI / 2 + 1.08, 0.28, 0, 2);
    growRoot(null, 0.03, 0.03, Math.PI / 2 - 1.08, 0.28, 0, 2);
    growRoot(null, 0, 0.04, Math.PI / 2 - 0.28, 0.26, 0, 4);
    growRoot(null, 0, 0.04, Math.PI / 2 + 0.30, 0.26, 0, 4);
  }

  public getToolLevel(tool: ToolId): number {
    switch (tool) {
      case 'canopy': return this.canopyLevel;
      case 'roots': return this.rootLevel;
      case 'worms': return this.wormCount;
      case 'microbes': return this.microbeLevel;
      case 'mulch': return this.mulchLevel;
    }
  }

  public getToolCost(tool: ToolId): number {
    const cfg = TOOLS[tool];
    const lvl = this.getToolLevel(tool);
    return Math.round(cfg.baseCost + lvl * cfg.costStep);
  }

  public canAfford(tool: ToolId): boolean {
    const cfg = TOOLS[tool];
    const lvl = this.getToolLevel(tool);
    if (lvl >= cfg.maxLevel && tool !== 'mulch' && tool !== 'microbes') {
      return false;
    }
    return this.bioEnergy >= this.getToolCost(tool);
  }

  public applyTool(tool: ToolId): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    const cfg = TOOLS[tool];
    const lvl = this.getToolLevel(tool);
    const isRepeatableConsumable = tool === 'mulch' || tool === 'microbes';
    if (lvl >= cfg.maxLevel && !isRepeatableConsumable) return false;

    const cost = this.getToolCost(tool);
    if (this.bioEnergy < cost) return false;

    this.bioEnergy -= cost;

    switch (tool) {
      case 'canopy':
        this.canopyLevel = Math.min(cfg.maxLevel, this.canopyLevel + 1);
        this.woodMassKg += 14 + this.canopyLevel * 4;
        this.treeVitalityPct = clamp(this.treeVitalityPct + 6, 0, 100);
        this.addCallout(0.5, 0.26, `+Canopy Lv.${this.canopyLevel} (More CO₂!)`, '#34d399');
        break;

      case 'roots':
        this.rootLevel = Math.min(cfg.maxLevel, this.rootLevel + 1);
        this.aerationPct = clamp(this.aerationPct + 6, 0, 100);
        this.moisturePct = clamp(this.moisturePct + 5, 0, 100);
        this.enrichSoilRegion(0.5, 0.35, 0.28, 0.08, 0.14, 0.08, 0.10);
        this.addCallout(0.5, 0.62, `+Roots Lv.${this.rootLevel} (Deep Anchor)`, '#f59e0b');
        if (this.rootLevel >= 2) this.unlockInsight('root_exudates');
        break;

      case 'worms':
        this.wormCount = Math.min(cfg.maxLevel, this.wormCount + 1);
        this.spawnWorm();
        this.aerationPct = clamp(this.aerationPct + 9, 0, 100);
        this.topsoilDepthCm = clamp(this.topsoilDepthCm + 1.8, 0, 52);
        this.enrichSoilRegion(0.5, 0.22, 0.35, 0.08, 0.18, 0.04, 0.08);
        this.addCallout(0.45, 0.56, `+Earthworm! (Aerating Soil)`, '#fb923c');
        if (this.wormCount >= 2) this.unlockInsight('worm_sponge');
        break;

      case 'microbes':
        this.microbeLevel = Math.min(cfg.maxLevel, this.microbeLevel + 1);
        this.microbePct = clamp(this.microbePct + 18, 0, 100);
        this.soilCarbonPct = clamp(this.soilCarbonPct + 0.32, 0, 9.5);
        this.enrichSoilRegion(0.5, 0.32, 0.38, 0.14, 0.05, 0.04, 0.22);
        this.addCallout(0.54, 0.66, `+Mycorrhizal Microbes!`, '#fbbf24');
        if (this.microbeLevel >= 2) this.unlockInsight('dark_humus');
        break;

      case 'mulch':
        this.mulchLevel = Math.min(cfg.maxLevel, this.mulchLevel + 1);
        this.moisturePct = clamp(this.moisturePct + 22, 0, 100);
        this.topsoilDepthCm = clamp(this.topsoilDepthCm + 1.4, 0, 52);
        this.treeVitalityPct = clamp(this.treeVitalityPct + 5, 0, 100);
        this.enrichSoilRegion(0.5, 0.10, 0.45, 0.10, 0.06, 0.22, 0.08);
        this.addCallout(0.5, 0.47, `+Water & Leaf Mulch!`, '#38bdf8');
        if (this.mulchLevel >= 2) this.unlockInsight('monsoon_shield');
        break;
    }

    this.recomputeSoilHealth();
    this.emit('toolApplied', tool, this.getToolLevel(tool));
    return true;
  }

  public tapSky(nx: number, ny: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const gain = 2.4 + this.canopyLevel * 0.45;
    this.bioEnergy += gain;
    this.woodMassKg += 1.6 + this.canopyLevel * 0.35;
    this.addCallout(nx, ny, `+${gain.toFixed(0)}☀️ CO₂`, '#38bdf8');
    this.emit('co2Tap', nx, ny);
  }

  public tapSoil(nx: number, nySoil: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const gain = 1.8 + this.wormCount * 0.25;
    this.bioEnergy += gain;
    this.aerationPct = clamp(this.aerationPct + 1.4, 0, 100);
    this.microbePct = clamp(this.microbePct + 1.2, 0, 100);
    this.enrichSoilRegion(nx, nySoil, 0.14, 0.05, 0.09, 0.04, 0.07);
    this.addCallout(nx, 0.48 + nySoil * 0.46, `+Aerate`, '#fbbf24');
    this.emit('soilTap', nx, nySoil);
  }

  public triggerEvent(type: EventType): void {
    if (this.screen !== 'playing') return;
    const cfg = EVENTS[type];
    this.activeEvent = {
      type,
      phase: 'warning',
      remainingSec: 4.5,
      totalSec: 4.5,
    };
    this.nextEventCooldown = 28 + cfg.durationSec;
    this.emit('eventWarning', type);
  }

  private spawnWorm(): void {
    const id = this.nextWormId++;
    const facing: 1 | -1 = id % 2 === 0 ? 1 : -1;
    this.worms.push({
      id,
      nx: 0.22 + ((id * 0.17) % 0.56),
      ny: 0.12 + ((id * 0.09) % 0.34),
      vx: facing * (0.025 + (id % 3) * 0.008),
      vy: (id % 2 === 0 ? 1 : -1) * 0.006,
      facing,
      wigglePhase: id * 1.3,
      turnTimer: 3 + (id % 4),
    });
  }

  private enrichSoilRegion(
    cx: number,
    cy: number,
    radius: number,
    dCarbon: number,
    dAeration: number,
    dMoisture: number,
    dMicrobes: number
  ): void {
    for (const cell of this.soilGrid) {
      if (cell.stratum === 'bedrock') continue;
      const x = (cell.col + 0.5) / GRID_COLS;
      const y = (cell.row + 0.5) / GRID_ROWS;
      const dist = Math.hypot(x - cx, y - cy);
      if (dist < radius) {
        const falloff = 1 - dist / radius;
        cell.carbon = clamp(cell.carbon + dCarbon * falloff, 0, 1);
        cell.aeration = clamp(cell.aeration + dAeration * falloff, 0, 1);
        cell.moisture = clamp(cell.moisture + dMoisture * falloff, 0, 1);
        cell.microbes = clamp(cell.microbes + dMicrobes * falloff, 0, 1);
      }
    }
  }

  private addCallout(nx: number, ny: number, text: string, color: string): void {
    this.callouts.push({
      id: this.nextCalloutId++,
      nx: clamp(nx, 0.12, 0.88),
      ny: clamp(ny, 0.14, 0.88),
      text,
      color,
      age: 0,
      lifetime: 1.5,
    });
    if (this.callouts.length > 18) {
      this.callouts.shift();
    }
  }

  private unlockInsight(id: string): void {
    if (this.unlockedInsights.has(id)) return;
    const found = SCIENCE_INSIGHTS.find((s) => s.id === id);
    if (found) {
      this.unlockedInsights.add(id);
      this.emit('insightUnlocked', found);
    }
  }

  public step(dt: number): void {
    if (dt <= 0) return;
    // Update callouts even on title/end screens
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.age += dt;
      c.ny -= dt * 0.04;
      if (c.age >= c.lifetime) {
        this.callouts.splice(i, 1);
      }
    }

    // Gently animate worms on title screen too
    this.stepWorms(dt, this.screen === 'playing' && !this.paused);

    if (this.screen !== 'playing' || this.paused) return;

    this.elapsedSec += dt;

    // 1. Dynamic Events Lifecycle
    this.stepEvents(dt);

    const evType = this.activeEvent?.phase === 'active' ? this.activeEvent.type : null;

    // 2. Water & Moisture Balance
    const rootWaterPull = 1.4 + this.rootLevel * 0.95;
    const mulchRetention = 1 - Math.min(0.65, this.mulchLevel * 0.085);
    const canopyTranspiration = 0.8 + this.canopyLevel * 0.35;
    let moistureDelta = (rootWaterPull - canopyTranspiration * mulchRetention) * 0.7;

    if (evType === 'drought') {
      moistureDelta -= 5.8 * mulchRetention;
    } else if (evType === 'monsoon') {
      moistureDelta += 8.5;
    } else {
      // Gentle natural equilibrium toward 55-75%
      moistureDelta += (58 - this.moisturePct) * 0.03;
    }
    this.moisturePct = clamp(this.moisturePct + moistureDelta * dt, 5, 100);

    // 3. Earthworm Aeration & Humus Decomposition
    const wormAerationGain = this.wormCount * 0.72 + this.rootLevel * 0.28;
    const compactionDrag = evType === 'monsoon' ? 1.8 : 0.45;
    this.aerationPct = clamp(
      this.aerationPct + (wormAerationGain - compactionDrag) * dt * 0.65,
      5,
      100
    );

    // 4. Atmospheric CO2 Intake -> 95% of Wood Mass!
    const moistureFactor = clamp(this.moisturePct / 45, 0.25, 1.15);
    const droughtStomata = evType === 'drought' ? 0.52 + Math.min(0.32, this.mulchLevel * 0.05) : 1.0;
    this.co2IntakeRate =
      (1.5 + this.canopyLevel * 1.45) * moistureFactor * droughtStomata * (0.65 + 0.35 * (this.soilHealthPct / 100));

    // Wood mass builds from CO2 + Water
    const woodGrowth = this.co2IntakeRate * 1.15;
    this.woodMassKg += woodGrowth * dt;

    // Bio-Energy income from photosynthesis + microbial nutrient cycling
    const energyIncome =
      1.6 +
      this.co2IntakeRate * 0.85 +
      (this.microbePct / 100) * 1.6 +
      this.wormCount * 0.22;
    this.bioEnergy += energyIncome * dt;

    // 5. Microbial & Mycorrhizal Network (fed by Root Exudates + Worms)
    const rootExudates = this.rootLevel * 0.55 + this.co2IntakeRate * 0.14;
    const microbeGrowth =
      (rootExudates + this.microbeLevel * 0.48 + this.wormCount * 0.24) *
      clamp(this.moisturePct / 40, 0.3, 1.1);
    let microbeDelta = microbeGrowth * 0.55 - 0.55;
    if (evType === 'blight') {
      microbeDelta -= 5.6 - Math.min(2.6, this.microbeLevel * 0.3);
    }
    this.microbePct = clamp(this.microbePct + microbeDelta * dt, 2, 100);

    // 6. Soil Carbon Sequestration & Topsoil Retention / Monsoon Erosion
    const carbonBuild =
      ((this.microbePct / 100) * 0.085 + (this.wormCount * 0.012) + (this.rootLevel * 0.008)) *
      clamp(this.aerationPct / 45, 0.35, 1.15);

    let erosion = 0;
    if (evType === 'monsoon') {
      // Strong roots, earthworm sponge aeration, and mulch protect topsoil!
      const protection = clamp(
        this.rootLevel * 0.095 + (this.aerationPct / 100) * 0.42 + this.mulchLevel * 0.085,
        0.05,
        0.96
      );
      erosion = (1 - protection) * 2.1; // cm/sec max if completely unprotected
    } else if (this.aerationPct < 14 && this.rootLevel < 2) {
      erosion = 0.08;
    }
    this.erosionRate = erosion;

    const topsoilBuild =
      (this.wormCount * 0.12 + (this.microbePct / 100) * 0.22 + this.mulchLevel * 0.05) *
      clamp(this.moisturePct / 45, 0.4, 1.1);
    this.topsoilDepthCm = clamp(this.topsoilDepthCm + (topsoilBuild - erosion) * dt, 0, 52);

    const carbonLoss = erosion * 0.16 + (evType === 'blight' ? 0.025 : 0);
    this.soilCarbonPct = clamp(this.soilCarbonPct + (carbonBuild - carbonLoss) * dt, 0.2, 9.5);

    // 7. Tree Vitality
    let vitalityDelta = 0.8;
    if (this.moisturePct < 18) vitalityDelta -= 2.8;
    if (this.topsoilDepthCm < 4) vitalityDelta -= 3.2;
    if (evType === 'blight' && this.microbePct < 15) vitalityDelta -= 2.0;
    if (evType === 'drought' && this.moisturePct < 24) vitalityDelta -= 2.2;
    this.treeVitalityPct = clamp(this.treeVitalityPct + vitalityDelta * dt, 0, 100);

    // 8. Slowly sync soil grid visuals with ecosystem state
    this.stepSoilGrid(dt);

    // 9. Recompute Overall Living Soil Health (%)
    this.recomputeSoilHealth();
    if (this.soilHealthPct > this.peakSoilHealthPct) {
      this.peakSoilHealthPct = this.soilHealthPct;
    }

    // Milestone celebrations at 25%, 50%, 75%
    for (const m of [25, 50, 75]) {
      if (this.soilHealthPct >= m && !this.unlockedMilestones.has(m)) {
        this.unlockedMilestones.add(m);
        this.emit('milestone', `${m}% Living Soil!`);
        this.addCallout(0.5, 0.34, `Milestone: ${m}% Living Soil!`, '#fbbf24');
      }
    }

    // 10. Win / Loss Checks
    if (!this.sandboxMode && this.soilHealthPct >= 100 && this.woodMassKg >= 420) {
      this.screen = 'victory';
      this.activeEvent = null;
      this.emit('victory', this.getSnapshot());
    } else if (this.topsoilDepthCm <= 0.1 || this.treeVitalityPct <= 0.1) {
      this.screen = 'gameover';
      this.activeEvent = null;
      this.gameoverReason =
        this.topsoilDepthCm <= 0.1
          ? 'Heavy runoff washed away the unprotected topsoil. Expand roots, earthworms, and mulch to anchor the earth!'
          : 'Tree vitality dropped to zero during prolonged stress. Balance water, mulch, and soil microbes to keep the woodland thriving!';
      this.emit('gameover', this.getSnapshot());
    }
  }

  private stepEvents(dt: number): void {
    if (this.activeEvent) {
      this.activeEvent.remainingSec -= dt;
      if (this.activeEvent.remainingSec <= 0) {
        if (this.activeEvent.phase === 'warning') {
          const cfg = EVENTS[this.activeEvent.type];
          this.activeEvent = {
            type: this.activeEvent.type,
            phase: 'active',
            remainingSec: cfg.durationSec,
            totalSec: cfg.durationSec,
          };
          this.emit('eventStarted', this.activeEvent.type);
        } else {
          const endedType = this.activeEvent.type;
          this.activeEvent = null;
          this.nextEventCooldown = 22;
          this.addCallout(0.5, 0.30, `${EVENTS[endedType].name} Survived! +12☀️`, '#34d399');
          this.bioEnergy += 12;
          this.emit('eventEnded', endedType);
        }
      }
    } else if (this.elapsedSec > 16) {
      this.nextEventCooldown -= dt;
      if (this.nextEventCooldown <= 0) {
        const nextType = this.eventOrder[this.eventCycleIndex % this.eventOrder.length];
        this.eventCycleIndex++;
        this.triggerEvent(nextType);
      }
    }
  }

  private stepWorms(dt: number, enrich: boolean): void {
    for (const w of this.worms) {
      w.wigglePhase += dt * 7.5;
      w.turnTimer -= dt;
      if (w.turnTimer <= 0) {
        w.turnTimer = 2.6 + ((w.id * 1.37) % 3.2);
        w.vy = (Math.sin(w.wigglePhase * 0.7) * 0.014);
        if (Math.cos(w.wigglePhase) > 0.35) {
          w.vx = -w.vx;
          w.facing = w.vx >= 0 ? 1 : -1;
        }
      }

      w.nx += w.vx * dt;
      w.ny += w.vy * dt;

      if (w.nx < 0.08) {
        w.nx = 0.08;
        w.vx = Math.abs(w.vx);
        w.facing = 1;
      } else if (w.nx > 0.92) {
        w.nx = 0.92;
        w.vx = -Math.abs(w.vx);
        w.facing = -1;
      }

      if (w.ny < 0.08) {
        w.ny = 0.08;
        w.vy = Math.abs(w.vy) + 0.004;
      } else if (w.ny > 0.56) {
        w.ny = 0.56;
        w.vy = -Math.abs(w.vy) - 0.004;
      }

      if (enrich) {
        const col = clamp(Math.floor(w.nx * GRID_COLS), 0, GRID_COLS - 1);
        const row = clamp(Math.floor(w.ny * GRID_ROWS), 0, GRID_ROWS - 3);
        const cell = this.soilGrid[row * GRID_COLS + col];
        if (cell) {
          cell.aeration = clamp(cell.aeration + dt * 0.24, 0, 1);
          cell.carbon = clamp(cell.carbon + dt * 0.14, 0, 1);
          cell.microbes = clamp(cell.microbes + dt * 0.12, 0, 1);
        }
      }
    }
  }

  private stepSoilGrid(dt: number): void {
    const targetCarbon = clamp(this.soilCarbonPct / 6.2, 0.08, 1);
    const targetAeration = clamp(this.aerationPct / 100, 0.08, 1);
    const targetMoisture = clamp(this.moisturePct / 100, 0.08, 1);
    const targetMicrobes = clamp(this.microbePct / 100, 0.06, 1);

    const rate = dt * 0.35;
    for (const cell of this.soilGrid) {
      if (cell.stratum === 'bedrock') continue;
      const depthWeight = cell.stratum === 'topsoil' ? 1.0 : 0.62;
      cell.carbon += (targetCarbon * depthWeight - cell.carbon) * rate;
      cell.aeration += (targetAeration * depthWeight - cell.aeration) * rate;
      cell.moisture += (targetMoisture - cell.moisture) * rate;
      cell.microbes += (targetMicrobes * depthWeight - cell.microbes) * rate;
    }
  }

  private recomputeSoilHealth(): void {
    const carbonScore = clamp((this.soilCarbonPct / 5.8) * 100, 0, 100);
    const topsoilScore = clamp((this.topsoilDepthCm / 34) * 100, 0, 100);
    const woodScore = clamp((this.woodMassKg / 450) * 100, 0, 100);
    const raw =
      carbonScore * 0.28 +
      this.aerationPct * 0.20 +
      this.microbePct * 0.20 +
      topsoilScore * 0.16 +
      woodScore * 0.16;
    this.soilHealthPct = clamp(Math.round(raw * 10) / 10, 0, 100);
  }

  public getSnapshot(): EcosystemSnapshot {
    return {
      screen: this.screen,
      sandboxMode: this.sandboxMode,
      elapsedSec: Math.round(this.elapsedSec * 10) / 10,
      bioEnergy: Math.floor(this.bioEnergy),
      woodMassKg: Math.round(this.woodMassKg),
      soilCarbonPct: Math.round(this.soilCarbonPct * 10) / 10,
      topsoilDepthCm: Math.round(this.topsoilDepthCm * 10) / 10,
      soilHealthPct: Math.round(this.soilHealthPct),
      peakSoilHealthPct: Math.round(this.peakSoilHealthPct),
      treeVitalityPct: Math.round(this.treeVitalityPct),
      moisturePct: Math.round(this.moisturePct),
      aerationPct: Math.round(this.aerationPct),
      microbePct: Math.round(this.microbePct),
      canopyLevel: this.canopyLevel,
      rootLevel: this.rootLevel,
      wormCount: this.wormCount,
      microbeLevel: this.microbeLevel,
      mulchLevel: this.mulchLevel,
      co2IntakeRate: Math.round(this.co2IntakeRate * 10) / 10,
      erosionRate: Math.round(this.erosionRate * 100) / 100,
      activeEvent: this.activeEvent ? { ...this.activeEvent } : null,
      gameoverReason: this.gameoverReason,
      score: Math.round(this.woodMassKg + this.soilHealthPct * 10),
      lives: this.treeVitalityPct > 0 ? 1 : 0,
      player: {
        woodMassKg: Math.round(this.woodMassKg),
        soilHealthPct: Math.round(this.soilHealthPct),
        bioEnergy: Math.floor(this.bioEnergy),
      },
    };
  }
}
