import {
  ARMOR_SPHERE_COOLDOWN,
  ARMOR_SPHERE_DURATION,
  CELL_SIZE,
  GRID_H,
  GRID_W,
  INITIAL_BIOMASS_NODES,
  NEST_LEVELS,
  NEST_X,
  NEST_Y,
  PREY_CONFIGS,
  STREAMS,
  UPGRADE_COSTS,
  WORLD_H,
  WORLD_W,
} from './config';
import type {
  AcidGlob,
  Ant,
  AntCaste,
  AntMillVortex,
  BiomassNode,
  GameScreen,
  HudSnapshot,
  PheromonePulse,
  Prey,
  PreyType,
  ShockwaveVfx,
  SwarmParams,
  UpgradesState,
} from './types';

export interface SimCallbacks {
  onBridgeLock?: () => void;
  onPreyHit?: () => void;
  onPreyDefeat?: (type: PreyType) => void;
  onAcidFire?: () => void;
  onAntMillWarn?: () => void;
  onUpgrade?: () => void;
  onArmorSphere?: () => void;
  onToast?: (msg: string) => void;
  onScreenChange?: (screen: GameScreen) => void;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function distToSegmentSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.0001) return (px - ax) * (px - ax) + (py - ay) * (py - ay);
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return (px - cx) * (px - cx) + (py - cy) * (py - cy);
}

export class SwarmSimulation {
  public screen: GameScreen = 'title';
  public paused = false;
  public endlessMode = false;

  public params: SwarmParams = {
    evaporationRate: 0.42,
    branchingThreshold: 0.38,
    bridgeRatio: 0.18,
  };

  public upgrades: UpgradesState = {
    nestLevel: 1,
    hyperGait: false,
    longWaveScent: false,
    gyroCompass: false,
  };

  public biomass = 25;
  public totalBiomassCollected = 0;
  public dominance = 0;
  public preyDefeated = 0;
  public elapsedSeconds = 0;

  public ants: Ant[] = [];
  public prey: Prey[] = [];
  public biomassNodes: BiomassNode[] = [];
  public acidGlobs: AcidGlob[] = [];
  public shockwaves: ShockwaveVfx[] = [];
  public pulses: PheromonePulse[] = [];
  public antMill: AntMillVortex | null = null;
  public antMillRisk = 0;

  public armorSphereRemaining = 0;
  public armorSphereCooldown = 0;
  public sphereCenters: Array<{ x: number; y: number; radius: number }> = [];

  // Grids (GRID_W * GRID_H = 180 * 120)
  public readonly exploreGrid = new Float32Array(GRID_W * GRID_H);
  public readonly foodGrid = new Float32Array(GRID_W * GRID_H);
  public readonly waterGrid = new Uint8Array(GRID_W * GRID_H);
  public readonly bridgeGrid = new Uint8Array(GRID_W * GRID_H);

  private nextId = 1;
  private rngState = 133742;
  private hatchTimer = 0;
  private millCheckTimer = 0;
  private bridgeRebuildTimer = 0;
  private endlessSpawnTimer = 0;
  private phase2Spawned = false;
  private bossSpawned = false;
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.buildWaterMask();
    this.reset('title');
  }

  private rand(): number {
    let t = (this.rngState += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  private buildWaterMask(): void {
    this.waterGrid.fill(0);
    for (let gy = 0; gy < GRID_H; gy++) {
      const wy = gy * CELL_SIZE + CELL_SIZE * 0.5;
      for (let gx = 0; gx < GRID_W; gx++) {
        const wx = gx * CELL_SIZE + CELL_SIZE * 0.5;
        for (const stream of STREAMS) {
          const halfW = stream.width * 0.5;
          const halfWSq = halfW * halfW;
          for (let i = 0; i < stream.points.length - 1; i++) {
            const a = stream.points[i];
            const b = stream.points[i + 1];
            if (distToSegmentSq(wx, wy, a.x, a.y, b.x, b.y) <= halfWSq) {
              this.waterGrid[gy * GRID_W + gx] = 1;
              break;
            }
          }
        }
      }
    }
  }

  public reset(initialScreen: GameScreen = 'playing'): void {
    this.rngState = 133742;
    this.nextId = 1;
    this.screen = initialScreen;
    this.paused = false;
    this.endlessMode = false;

    this.params = {
      evaporationRate: 0.42,
      branchingThreshold: 0.38,
      bridgeRatio: 0.18,
    };
    this.upgrades = {
      nestLevel: 1,
      hyperGait: false,
      longWaveScent: false,
      gyroCompass: false,
    };

    this.biomass = 25;
    this.totalBiomassCollected = 0;
    this.dominance = 0;
    this.preyDefeated = 0;
    this.elapsedSeconds = 0;

    this.ants = [];
    this.prey = [];
    this.biomassNodes = [];
    this.acidGlobs = [];
    this.shockwaves = [];
    this.pulses = [];
    this.antMill = null;
    this.antMillRisk = 0;
    this.armorSphereRemaining = 0;
    this.armorSphereCooldown = 0;
    this.sphereCenters = [];

    this.hatchTimer = 0;
    this.millCheckTimer = 0;
    this.bridgeRebuildTimer = 0;
    this.endlessSpawnTimer = 0;
    this.phase2Spawned = false;
    this.bossSpawned = false;

    this.exploreGrid.fill(0);
    this.foodGrid.fill(0);
    this.bridgeGrid.fill(0);

    // Spawn biomass nodes
    for (const def of INITIAL_BIOMASS_NODES) {
      this.biomassNodes.push({
        id: this.nextId++,
        x: def.x,
        y: def.y,
        amount: def.amount,
        maxAmount: def.amount,
        radius: 30,
        regrowTimer: 0,
      });
    }

    // Spawn initial prey (Phase 1: 3 Armored Beetles — 1 in northern clearing, 2 across streams)
    this.spawnPrey('beetle', 910, 230);
    this.spawnPrey('beetle', 310, 470);
    this.spawnPrey('beetle', 1490, 480);

    // Spawn initial swarm of 125 workers + 3 vanguard majors radiating out from Bivouac Nest
    for (let i = 0; i < 125; i++) {
      const ang = (i / 125) * Math.PI * 2 + (this.rand() - 0.5) * 0.2;
      const dist = 36 + this.rand() * 145;
      this.spawnAnt('worker', NEST_X + Math.cos(ang) * dist, NEST_Y + Math.sin(ang) * dist, ang);
    }
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      this.spawnAnt('major', NEST_X + Math.cos(ang) * 58, NEST_Y + Math.sin(ang) * 58, ang);
    }

    // Seed initial glowing emerald pheromone tendrils toward the nearest biomass pods
    for (let i = 0; i < 4; i++) {
      const node = this.biomassNodes[i];
      for (let s = 0; s <= 18; s++) {
        const t = s / 18;
        const px = NEST_X + (node.x - NEST_X) * t;
        const py = NEST_Y + (node.y - NEST_Y) * t;
        this.depositGrid(this.exploreGrid, px, py, 0.55);
      }
    }

    this.callbacks.onScreenChange?.(this.screen);
  }

  public startPlaying(): void {
    if (this.screen === 'title') {
      this.screen = 'playing';
      this.callbacks.onScreenChange?.(this.screen);
    }
  }

  public continueEndless(): void {
    this.endlessMode = true;
    this.screen = 'playing';
    this.callbacks.onToast?.('Endless Mode Active — Apex Predators Incoming!');
    this.spawnPrey('arachnid', 270, 740);
    this.spawnPrey('scorpion', 1520, 620);
    this.callbacks.onScreenChange?.(this.screen);
  }

  public getNestConfig() {
    return NEST_LEVELS[clamp(this.upgrades.nestLevel - 1, 0, NEST_LEVELS.length - 1)];
  }

  public spawnAnt(caste: AntCaste, x: number, y: number, angle?: number): Ant {
    const a = angle ?? this.rand() * Math.PI * 2;
    const maxHp = caste === 'major' ? 88 : caste === 'spitter' ? 32 : 18;
    const ant: Ant = {
      id: this.nextId++,
      x,
      y,
      angle: a,
      caste,
      state: 'forage',
      hp: maxHp,
      maxHp,
      carrying: 0,
      stamina: 1,
      turnAccum: 0,
      attackCooldown: 0,
      bridgeCell: -1,
      sphereAnchorX: NEST_X,
      sphereAnchorY: NEST_Y,
      sphereAngle: a,
      legPhase: this.rand() * Math.PI * 2,
    };
    this.ants.push(ant);
    return ant;
  }

  public spawnPrey(type: PreyType, x: number, y: number): Prey {
    const cfg = PREY_CONFIGS[type];
    const p: Prey = {
      id: this.nextId++,
      type,
      x,
      y,
      homeX: x,
      homeY: y,
      angle: this.rand() * Math.PI * 2,
      hp: cfg.hp,
      maxHp: cfg.hp,
      radius: cfg.radius,
      speed: cfg.speed,
      biomassYield: cfg.biomassYield,
      dominanceValue: cfg.dominanceValue,
      strikeCooldown: cfg.strikeCooldown * (0.6 + this.rand() * 0.4),
      telegraphTimer: 0,
      telegraphDuration: cfg.telegraphDuration,
      strikeRadius: cfg.strikeRadius,
      strikeDamage: cfg.strikeDamage,
      hitFlash: 0,
      acidMeltTimer: 0,
      wigglePhase: this.rand() * Math.PI * 2,
    };
    this.prey.push(p);
    return p;
  }

  public setParams(partial: Partial<SwarmParams>): void {
    if (partial.evaporationRate !== undefined) {
      this.params.evaporationRate = clamp(partial.evaporationRate, 0.05, 1.0);
    }
    if (partial.branchingThreshold !== undefined) {
      this.params.branchingThreshold = clamp(partial.branchingThreshold, 0.05, 1.0);
    }
    if (partial.bridgeRatio !== undefined) {
      this.params.bridgeRatio = clamp(partial.bridgeRatio, 0.0, 0.45);
    }
  }

  public pulseAt(wx: number, wy: number): void {
    if (this.screen !== 'playing') return;

    // If clicking near an active Ant Mill, disrupt it!
    if (this.antMill) {
      const dx = wx - this.antMill.x;
      const dy = wy - this.antMill.y;
      if (dx * dx + dy * dy <= (this.antMill.radius + 75) * (this.antMill.radius + 75)) {
        this.disruptAntMill(this.antMill.x, this.antMill.y);
        return;
      }
    }

    // Otherwise emit a clean attractant pheromone beacon pulse
    this.pulses.push({ x: wx, y: wy, age: 0, duration: 0.9, kind: 'attract' });
    const radiusCells = 5;
    const cgx = Math.floor(wx / CELL_SIZE);
    const cgy = Math.floor(wy / CELL_SIZE);
    for (let dy = -radiusCells; dy <= radiusCells; dy++) {
      for (let dx = -radiusCells; dx <= radiusCells; dx++) {
        const gx = cgx + dx;
        const gy = cgy + dy;
        if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) continue;
        const d = Math.hypot(dx, dy);
        if (d <= radiusCells) {
          const strength = (1 - d / radiusCells) * 0.9;
          const idx = gy * GRID_W + gx;
          this.foodGrid[idx] = Math.min(1.5, this.foodGrid[idx] + strength);
          this.exploreGrid[idx] = Math.min(1.5, this.exploreGrid[idx] + strength * 0.6);
        }
      }
    }
  }

  private disruptAntMill(x: number, y: number): void {
    this.pulses.push({ x, y, age: 0, duration: 1.0, kind: 'disrupt' });
    // Clear stale explore pheromone in the vortex zone and scatter trapped ants
    const cgx = Math.floor(x / CELL_SIZE);
    const cgy = Math.floor(y / CELL_SIZE);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const gx = cgx + dx;
        const gy = cgy + dy;
        if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) continue;
        if (dx * dx + dy * dy <= 81) {
          this.exploreGrid[gy * GRID_W + gx] *= 0.12;
        }
      }
    }
    for (const ant of this.ants) {
      const dx = ant.x - x;
      const dy = ant.y - y;
      if (dx * dx + dy * dy <= 115 * 115) {
        ant.angle = Math.atan2(dy, dx) + (this.rand() - 0.5) * 0.7;
        ant.turnAccum = 0;
        ant.stamina = Math.min(1, ant.stamina + 0.45);
      }
    }
    this.antMill = null;
    this.antMillRisk = Math.max(0, this.antMillRisk - 0.5);
    this.callbacks.onToast?.('Ant Mill Disrupted!');
  }

  public triggerArmorSphere(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.armorSphereCooldown > 0 || this.armorSphereRemaining > 0) return false;

    this.armorSphereRemaining = ARMOR_SPHERE_DURATION;
    this.armorSphereCooldown = ARMOR_SPHERE_COOLDOWN;
    this.sphereCenters = [];

    // Form armor spheres around engaged prey + the Bivouac Nest
    for (const p of this.prey) {
      let nearby = 0;
      for (const ant of this.ants) {
        const dx = ant.x - p.x;
        const dy = ant.y - p.y;
        if (dx * dx + dy * dy < 160 * 160) nearby++;
      }
      if (nearby >= 6) {
        this.sphereCenters.push({ x: p.x, y: p.y, radius: p.radius + 26 });
      }
    }
    // Always include a protective sphere at the Bivouac Nest if no prey spheres formed
    if (this.sphereCenters.length === 0) {
      this.sphereCenters.push({ x: NEST_X, y: NEST_Y, radius: this.getNestConfig().nestRadius + 24 });
    }

    // Rally nearby workers into orbiting armored shell
    for (const ant of this.ants) {
      if (ant.state === 'bridging') continue;
      for (const sc of this.sphereCenters) {
        const dx = ant.x - sc.x;
        const dy = ant.y - sc.y;
        if (dx * dx + dy * dy <= (sc.radius + 95) * (sc.radius + 95)) {
          ant.state = 'sphere';
          ant.sphereAnchorX = sc.x;
          ant.sphereAnchorY = sc.y;
          ant.sphereAngle = Math.atan2(dy, dx);
          break;
        }
      }
    }

    this.callbacks.onArmorSphere?.();
    this.callbacks.onToast?.('Armor Sphere Engaged — 85% Strike Absorption!');
    return true;
  }

  public buyUpgrade(kind: 'nest' | 'speed' | 'scent' | 'gyro' | 'major' | 'spitter'): boolean {
    if (this.screen !== 'playing') return false;

    if (kind === 'nest') {
      const cfg = this.getNestConfig();
      if (cfg.upgradeCost === null || this.biomass < cfg.upgradeCost) return false;
      this.biomass -= cfg.upgradeCost;
      this.upgrades.nestLevel += 1;
      // Burst-hatch 18 celebratory workers!
      for (let i = 0; i < 18; i++) {
        const a = this.rand() * Math.PI * 2;
        this.spawnAnt('worker', NEST_X + Math.cos(a) * 32, NEST_Y + Math.sin(a) * 32, a);
      }
      this.callbacks.onUpgrade?.();
      this.callbacks.onToast?.(`Bivouac Nest Expanded to Level ${this.upgrades.nestLevel}!`);
      return true;
    }

    if (kind === 'speed') {
      if (this.upgrades.hyperGait || this.biomass < UPGRADE_COSTS.speed) return false;
      this.biomass -= UPGRADE_COSTS.speed;
      this.upgrades.hyperGait = true;
      this.callbacks.onUpgrade?.();
      this.callbacks.onToast?.('Hyper-Gait Formula Active: +65% March Speed!');
      return true;
    }

    if (kind === 'scent') {
      if (this.upgrades.longWaveScent || this.biomass < UPGRADE_COSTS.scent) return false;
      this.biomass -= UPGRADE_COSTS.scent;
      this.upgrades.longWaveScent = true;
      this.callbacks.onUpgrade?.();
      this.callbacks.onToast?.('Long-Wave Scent Active: 2× Pheromone Range!');
      return true;
    }

    if (kind === 'gyro') {
      if (this.upgrades.gyroCompass || this.biomass < UPGRADE_COSTS.gyro) return false;
      this.biomass -= UPGRADE_COSTS.gyro;
      this.upgrades.gyroCompass = true;
      if (this.antMill) this.disruptAntMill(this.antMill.x, this.antMill.y);
      this.callbacks.onUpgrade?.();
      this.callbacks.onToast?.('Gyro-Compass Enzyme Active: Ant-Mill Resistant!');
      return true;
    }

    if (kind === 'major') {
      if (this.biomass < UPGRADE_COSTS.major) return false;
      if (this.ants.length >= this.getNestConfig().maxPop) {
        this.callbacks.onToast?.('Nest at Max Capacity — Grow Nest!');
        return false;
      }
      this.biomass -= UPGRADE_COSTS.major;
      // Spawn 3 Heavy Armor Majors per brood purchase!
      for (let i = 0; i < 3; i++) {
        const a = this.rand() * Math.PI * 2;
        this.spawnAnt('major', NEST_X + Math.cos(a) * 38, NEST_Y + Math.sin(a) * 38, a);
      }
      this.callbacks.onUpgrade?.();
      this.callbacks.onToast?.('3 Heavy Armor Majors Hatched!');
      return true;
    }

    if (kind === 'spitter') {
      if (this.biomass < UPGRADE_COSTS.spitter) return false;
      if (this.ants.length >= this.getNestConfig().maxPop) {
        this.callbacks.onToast?.('Nest at Max Capacity — Grow Nest!');
        return false;
      }
      this.biomass -= UPGRADE_COSTS.spitter;
      // Spawn 3 Acidic Spitters per brood purchase!
      for (let i = 0; i < 3; i++) {
        const a = this.rand() * Math.PI * 2;
        this.spawnAnt('spitter', NEST_X + Math.cos(a) * 38, NEST_Y + Math.sin(a) * 38, a);
      }
      this.callbacks.onUpgrade?.();
      this.callbacks.onToast?.('3 Acidic Spitters Hatched!');
      return true;
    }

    return false;
  }

  private depositGrid(grid: Float32Array, wx: number, wy: number, amount: number): void {
    const gx = Math.floor(wx / CELL_SIZE);
    const gy = Math.floor(wy / CELL_SIZE);
    if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) return;
    const idx = gy * GRID_W + gx;
    const next = grid[idx] + amount;
    grid[idx] = next > 1.6 ? 1.6 : next;

    const halo = amount * 0.28;
    if (gx > 0) grid[idx - 1] = Math.min(1.6, grid[idx - 1] + halo);
    if (gx < GRID_W - 1) grid[idx + 1] = Math.min(1.6, grid[idx + 1] + halo);
    if (gy > 0) grid[idx - GRID_W] = Math.min(1.6, grid[idx - GRID_W] + halo);
    if (gy < GRID_H - 1) grid[idx + GRID_W] = Math.min(1.6, grid[idx + GRID_W] + halo);
  }

  private sampleGrid(grid: Float32Array, wx: number, wy: number): number {
    const gx = Math.floor(wx / CELL_SIZE);
    const gy = Math.floor(wy / CELL_SIZE);
    if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) return 0;
    return grid[gy * GRID_W + gx];
  }

  private isWaterAt(wx: number, wy: number): boolean {
    const gx = Math.floor(wx / CELL_SIZE);
    const gy = Math.floor(wy / CELL_SIZE);
    if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) return false;
    return this.waterGrid[gy * GRID_W + gx] === 1;
  }

  private isBridgedAt(wx: number, wy: number): boolean {
    const gx = Math.floor(wx / CELL_SIZE);
    const gy = Math.floor(wy / CELL_SIZE);
    if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) return false;
    return this.bridgeGrid[gy * GRID_W + gx] > 0;
  }

  private rebuildBridgeGrid(): void {
    this.bridgeGrid.fill(0);
    for (const ant of this.ants) {
      if (ant.state !== 'bridging') continue;
      const cgx = Math.floor(ant.x / CELL_SIZE);
      const cgy = Math.floor(ant.y / CELL_SIZE);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const gx = cgx + dx;
          const gy = cgy + dy;
          if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) continue;
          if (dx * dx + dy * dy <= 5) {
            this.bridgeGrid[gy * GRID_W + gx] = 1;
          }
        }
      }
    }
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(dt, 0.05);
    const isPlaying = this.screen === 'playing';
    if (isPlaying) {
      this.elapsedSeconds += clampedDt;
    }

    // 1. Decay pheromone grids
    // Evaporation rate 0.05 -> very slow decay (0.04/s); 1.0 -> rapid decay (1.05/s)
    const exploreDecay = Math.exp(-(0.03 + this.params.evaporationRate * 0.92) * clampedDt);
    const foodDecay = Math.exp(-(0.025 + this.params.evaporationRate * 0.68) * clampedDt);
    for (let i = 0; i < this.exploreGrid.length; i++) {
      const e = this.exploreGrid[i] * exploreDecay;
      this.exploreGrid[i] = e < 0.004 ? 0 : e;
      const f = this.foodGrid[i] * foodDecay;
      this.foodGrid[i] = f < 0.004 ? 0 : f;
    }

    // 2. Armor sphere cooldowns
    if (this.armorSphereCooldown > 0) {
      this.armorSphereCooldown = Math.max(0, this.armorSphereCooldown - clampedDt);
    }
    if (this.armorSphereRemaining > 0) {
      this.armorSphereRemaining = Math.max(0, this.armorSphereRemaining - clampedDt);
      if (this.armorSphereRemaining === 0) {
        this.sphereCenters = [];
        for (const ant of this.ants) {
          if (ant.state === 'sphere') ant.state = 'forage';
        }
      }
    }

    // 3. Passive Bivouac Nest hatching (when playing & below cap)
    const nestCfg = this.getNestConfig();
    if (isPlaying && this.ants.length > 0 && this.ants.length < nestCfg.maxPop) {
      this.hatchTimer += clampedDt;
      if (this.hatchTimer >= nestCfg.hatchInterval) {
        this.hatchTimer -= nestCfg.hatchInterval;
        const a = this.rand() * Math.PI * 2;
        this.spawnAnt('worker', NEST_X + Math.cos(a) * 24, NEST_Y + Math.sin(a) * 24, a);
      }
    }

    // 4. Rebuild bridge grid periodically and trim excess bridge ants if player lowered bridgeRatio
    this.bridgeRebuildTimer += clampedDt;
    if (this.bridgeRebuildTimer >= 0.15) {
      this.bridgeRebuildTimer = 0;
      const workers = this.ants.filter((a) => a.caste === 'worker');
      const maxBridges = Math.floor(workers.length * this.params.bridgeRatio);
      let bridging = 0;
      for (const a of this.ants) {
        if (a.state === 'bridging') {
          bridging++;
          if (bridging > maxBridges) {
            a.state = 'forage';
            a.bridgeCell = -1;
          }
        }
      }
      this.rebuildBridgeGrid();
    }

    // 5. Update Biomass nodes (regrow depleted outer groves slowly)
    for (const node of this.biomassNodes) {
      if (node.amount <= 0) {
        node.regrowTimer += clampedDt;
        if (node.regrowTimer >= 22) {
          node.regrowTimer = 0;
          node.amount = Math.round(node.maxAmount * 0.75);
        }
      } else {
        // Subtle ambient amber scent around rich biomass pods so nearby scouts detect them
        this.depositGrid(this.foodGrid, node.x, node.y, 0.22 * clampedDt);
      }
    }

    // 6. Update Ants
    this.updateAnts(clampedDt, isPlaying);

    // 7. Update Acid Globs
    this.updateAcidGlobs(clampedDt);

    // 8. Update Giant Prey & Combat
    if (isPlaying) {
      this.updatePrey(clampedDt);
      this.updateProgression(clampedDt);
    }

    // 9. Ant Mill Detection & Vortex Drain
    this.millCheckTimer += clampedDt;
    if (this.millCheckTimer >= 0.4) {
      this.millCheckTimer = 0;
      this.evaluateAntMill(isPlaying);
    }
    if (this.antMill) {
      this.antMill.age += clampedDt;
    }

    // 10. Visual pulses & shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.age += clampedDt;
      const t = sw.age / sw.duration;
      if (t >= 1) {
        this.shockwaves.splice(i, 1);
      } else {
        sw.radius = sw.maxRadius * (0.2 + 0.8 * t);
        sw.alpha = 1 - t;
      }
    }
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.age += clampedDt;
      if (p.age >= p.duration) this.pulses.splice(i, 1);
    }

    // 11. Loss condition check
    if (isPlaying && this.ants.length === 0) {
      this.screen = 'gameover';
      this.callbacks.onScreenChange?.('gameover');
    }
  }

  private updateAnts(dt: number, isPlaying: boolean): void {
    const speedMult = this.upgrades.hyperGait ? 1.65 : 1.0;
    const sensorDist = this.upgrades.longWaveScent ? 44 : 24;
    const sensorAngle = 0.56;
    const nestRadius = this.getNestConfig().nestRadius;

    let workerCount = 0;
    let bridgingCount = 0;
    for (const a of this.ants) {
      if (a.caste === 'worker') workerCount++;
      if (a.state === 'bridging') bridgingCount++;
    }
    const maxBridges = Math.floor(workerCount * this.params.bridgeRatio);

    for (let i = this.ants.length - 1; i >= 0; i--) {
      const ant = this.ants[i];
      if (ant.hp <= 0) {
        this.ants.splice(i, 1);
        continue;
      }

      if (ant.attackCooldown > 0) ant.attackCooldown -= dt;
      ant.legPhase += dt * (ant.state === 'bridging' ? 2.5 : 14 * speedMult);

      // State: BRIDGING (living bridge span over stream)
      if (ant.state === 'bridging') {
        ant.stamina = Math.min(1, ant.stamina + dt * 0.1);
        continue;
      }

      // State: ARMOR SPHERE (orbiting defensive cluster)
      if (ant.state === 'sphere') {
        ant.sphereAngle += dt * 4.8;
        const targetX = ant.sphereAnchorX + Math.cos(ant.sphereAngle) * 46;
        const targetY = ant.sphereAnchorY + Math.sin(ant.sphereAngle) * 46;
        ant.x += (targetX - ant.x) * Math.min(1, dt * 8);
        ant.y += (targetY - ant.y) * Math.min(1, dt * 8);
        ant.angle = ant.sphereAngle + Math.PI * 0.5;
        continue;
      }

      // Base movement speed by caste
      let baseSpeed = ant.caste === 'major' ? 76 : ant.caste === 'spitter' ? 84 : 96;
      baseSpeed *= speedMult;

      // Boost speed when sprinting over a Living Bridge!
      const onWater = this.isWaterAt(ant.x, ant.y);
      const onBridge = onWater && this.isBridgedAt(ant.x, ant.y);
      if (onBridge) baseSpeed *= 1.48;

      const prevAngle = ant.angle;

      // State: RETURN (carrying biomass back to Living Bivouac Nest)
      if (ant.state === 'return') {
        const dxNest = NEST_X - ant.x;
        const dyNest = NEST_Y - ant.y;
        const distNest = Math.hypot(dxNest, dyNest);

        if (distNest <= nestRadius * 0.85) {
          this.biomass += ant.carrying;
          this.totalBiomassCollected += ant.carrying;
          ant.carrying = 0;
          ant.state = 'forage';
          ant.angle += Math.PI + (this.rand() - 0.5) * 0.7;
          continue;
        }

        const desired = Math.atan2(dyNest, dxNest);
        // Slightly blend with existing food trail or steer home
        let diff = desired - ant.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ant.angle += clamp(diff, -5.2 * dt, 5.2 * dt) + (this.rand() - 0.5) * 0.6 * dt;

        // Deposit rich amber food-return pheromone!
        this.depositGrid(this.foodGrid, ant.x, ant.y, 1.15 * dt);
      } else {
        // State: FORAGE (decentralized pheromone sensing + prey engagement)
        // 1. Check nearby prey engagement
        let engagedPrey: Prey | null = null;
        let nearestPreyDist = ant.caste === 'spitter' ? 148 : 115;
        if (isPlaying) {
          for (const p of this.prey) {
            const d = Math.hypot(p.x - ant.x, p.y - ant.y);
            if (d < nearestPreyDist) {
              nearestPreyDist = d;
              engagedPrey = p;
            }
          }
        }

        if (engagedPrey) {
          const toPrey = Math.atan2(engagedPrey.y - ant.y, engagedPrey.x - ant.x);
          let diff = toPrey - ant.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          ant.angle += clamp(diff, -7.5 * dt, 7.5 * dt);

          // Deposit urgent amber alarm/prey pheromone to recruit column!
          this.depositGrid(this.foodGrid, ant.x, ant.y, 1.35 * dt);

          if (ant.caste === 'spitter') {
            // Acidic Spitter stops at ranged orbit and fires acid globs
            if (nearestPreyDist <= 122) {
              baseSpeed *= 0.15;
              if (ant.attackCooldown <= 0) {
                ant.attackCooldown = 1.15;
                this.fireAcidGlob(ant, engagedPrey);
              }
            }
          } else if (nearestPreyDist <= engagedPrey.radius + 12) {
            // Melee bite!
            baseSpeed *= 0.25;
            if (ant.attackCooldown <= 0) {
              ant.attackCooldown = 0.55;
              const dmg = ant.caste === 'major' ? 11.5 : 3.4;
              const meltMult = engagedPrey.acidMeltTimer > 0 ? 1.45 : 1.0;
              engagedPrey.hp -= dmg * meltMult;
              engagedPrey.hitFlash = 0.12;
            }
          }
        } else if (this.antMill && isPlaying) {
          // If inside an active Ant Mill vortex, get pulled into its deadly circular orbit!
          const dxM = ant.x - this.antMill.x;
          const dyM = ant.y - this.antMill.y;
          const dM = Math.hypot(dxM, dyM);
          if (dM < this.antMill.radius + 45) {
            const tangent = Math.atan2(dyM, dxM) + Math.PI * 0.52;
            let diff = tangent - ant.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            ant.angle += clamp(diff, -6.5 * dt, 6.5 * dt);

            // Drain stamina inside the spiral of death
            const drain = this.upgrades.gyroCompass ? 0.04 : 0.11;
            ant.stamina -= drain * dt;
            if (ant.stamina <= 0) {
              ant.hp = 0;
            }
            this.depositGrid(this.exploreGrid, ant.x, ant.y, 0.9 * dt);
          } else {
            this.steerByPheromones(ant, dt, sensorDist, sensorAngle);
          }
        } else {
          // Normal decentralized pheromone sensing
          this.steerByPheromones(ant, dt, sensorDist, sensorAngle);
          ant.stamina = Math.min(1, ant.stamina + dt * 0.18);
        }

        // Check biomass node pickup
        if (ant.caste === 'worker') {
          for (const node of this.biomassNodes) {
            if (node.amount <= 0) continue;
            const dx = node.x - ant.x;
            const dy = node.y - ant.y;
            if (dx * dx + dy * dy <= (node.radius + 10) * (node.radius + 10)) {
              const take = Math.min(2, node.amount);
              node.amount -= take;
              ant.carrying = take;
              ant.state = 'return';
              ant.angle += Math.PI;
              break;
            }
          }
        }

        // Deposit emerald exploration trail
        this.depositGrid(this.exploreGrid, ant.x, ant.y, 0.55 * dt);
      }

      // Track angular turn accumulation for Ant Mill detection
      let dAng = ant.angle - prevAngle;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;
      ant.turnAccum = ant.turnAccum * 0.92 + dAng;

      // Advance position + stream / living-bridge handling
      const nx = ant.x + Math.cos(ant.angle) * baseSpeed * dt;
      const ny = ant.y + Math.sin(ant.angle) * baseSpeed * dt;

      // World boundary reflection
      if (nx < 26 || nx > WORLD_W - 26) {
        ant.angle = Math.PI - ant.angle + (this.rand() - 0.5) * 0.4;
      } else if (ny < 26 || ny > WORLD_H - 26) {
        ant.angle = -ant.angle + (this.rand() - 0.5) * 0.4;
      } else if (this.isWaterAt(nx, ny) && !this.isBridgedAt(nx, ny)) {
        // Reached an unbridged stream cell!
        if (ant.caste === 'worker' && ant.state === 'forage' && bridgingCount < maxBridges) {
          // Lock body into Living Bridge!
          ant.x = nx;
          ant.y = ny;
          ant.state = 'bridging';
          ant.bridgeCell = Math.floor(ny / CELL_SIZE) * GRID_W + Math.floor(nx / CELL_SIZE);
          bridgingCount++;
          this.rebuildBridgeGrid();
          this.callbacks.onBridgeLock?.();
        } else {
          // Turn along the bank instead of drowning
          ant.angle += (this.rand() < 0.5 ? 1 : -1) * (1.2 + this.rand() * 0.9);
        }
      } else {
        ant.x = nx;
        ant.y = ny;
      }
    }
  }

  private steerByPheromones(ant: Ant, dt: number, sensorDist: number, sensorAngle: number): void {
    const lx = ant.x + Math.cos(ant.angle - sensorAngle) * sensorDist;
    const ly = ant.y + Math.sin(ant.angle - sensorAngle) * sensorDist;
    const cx = ant.x + Math.cos(ant.angle) * sensorDist;
    const cy = ant.y + Math.sin(ant.angle) * sensorDist;
    const rx = ant.x + Math.cos(ant.angle + sensorAngle) * sensorDist;
    const ry = ant.y + Math.sin(ant.angle + sensorAngle) * sensorDist;

    // Weight amber food trails 3.2× stronger than emerald explore trails
    const sL = this.sampleGrid(this.foodGrid, lx, ly) * 3.2 + this.sampleGrid(this.exploreGrid, lx, ly);
    const sC = this.sampleGrid(this.foodGrid, cx, cy) * 3.2 + this.sampleGrid(this.exploreGrid, cx, cy);
    const sR = this.sampleGrid(this.foodGrid, rx, ry) * 3.2 + this.sampleGrid(this.exploreGrid, rx, ry);

    // Higher branchingThreshold = more scout deviation / exploration
    const jitter = (0.65 + this.params.branchingThreshold * 3.6) * dt;
    const followStrength = (5.2 - this.params.branchingThreshold * 2.1) * dt;

    // Chance to branch off a trail if branchingThreshold is high
    const wantsBranch = this.rand() < this.params.branchingThreshold * 0.14;
    if (!wantsBranch && (sL > 0.02 || sC > 0.02 || sR > 0.02)) {
      if (sC >= sL && sC >= sR) {
        ant.angle += (this.rand() - 0.5) * jitter * 0.5;
      } else if (sL > sR) {
        ant.angle -= followStrength;
      } else {
        ant.angle += followStrength;
      }
    } else {
      ant.angle += (this.rand() - 0.5) * jitter * 2.2;
    }
  }

  private fireAcidGlob(ant: Ant, target: Prey): void {
    const dx = target.x - ant.x;
    const dy = target.y - ant.y;
    const d = Math.max(1, Math.hypot(dx, dy));
    const speed = 260;
    this.acidGlobs.push({
      id: this.nextId++,
      x: ant.x,
      y: ant.y,
      vx: (dx / d) * speed,
      vy: (dy / d) * speed,
      targetX: target.x,
      targetY: target.y,
      life: 0,
      maxLife: Math.min(0.7, d / speed + 0.05),
      damage: 14,
    });
    this.callbacks.onAcidFire?.();
  }

  private updateAcidGlobs(dt: number): void {
    for (let i = this.acidGlobs.length - 1; i >= 0; i--) {
      const g = this.acidGlobs[i];
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.life += dt;

      let hit = false;
      for (const p of this.prey) {
        const dx = p.x - g.x;
        const dy = p.y - g.y;
        if (dx * dx + dy * dy <= (p.radius + 10) * (p.radius + 10)) {
          p.hp -= g.damage;
          p.hitFlash = 0.14;
          p.acidMeltTimer = 3.2; // Melts armor for +45% incoming ant damage!
          this.shockwaves.push({
            x: g.x,
            y: g.y,
            radius: 6,
            maxRadius: 28,
            color: 0x8dff4f,
            alpha: 0.9,
            age: 0,
            duration: 0.25,
          });
          hit = true;
          break;
        }
      }

      if (hit || g.life >= g.maxLife) {
        this.acidGlobs.splice(i, 1);
      }
    }
  }

  private updatePrey(dt: number): void {
    for (let i = this.prey.length - 1; i >= 0; i--) {
      const p = this.prey[i];
      if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
      if (p.acidMeltTimer > 0) p.acidMeltTimer = Math.max(0, p.acidMeltTimer - dt);
      p.wigglePhase += dt * 7;

      // Check defeat!
      if (p.hp <= 0) {
        this.handlePreyDefeat(p);
        this.prey.splice(i, 1);
        continue;
      }

      // Count attacking ants nearby
      let nearbyAnts = 0;
      let avgX = 0;
      let avgY = 0;
      for (const ant of this.ants) {
        const dx = ant.x - p.x;
        const dy = ant.y - p.y;
        if (dx * dx + dy * dy <= (p.strikeRadius + 15) * (p.strikeRadius + 15)) {
          nearbyAnts++;
          avgX += ant.x;
          avgY += ant.y;
        }
      }

      // Telegraphed Heavy Strike state
      if (p.telegraphTimer > 0) {
        p.telegraphTimer += dt;
        if (p.telegraphTimer >= p.telegraphDuration) {
          p.telegraphTimer = 0;
          p.strikeCooldown = PREY_CONFIGS[p.type].strikeCooldown;
          this.executePreyHeavyStrike(p);
        }
        continue;
      }

      if (p.strikeCooldown > 0) p.strikeCooldown -= dt;

      if (nearbyAnts >= 5 && p.strikeCooldown <= 0) {
        p.telegraphTimer = 0.01;
        continue;
      }

      // Patrol around home territory or turn toward nearby swarm
      let targetX = p.homeX + Math.cos(this.elapsedSeconds * 0.45 + p.id) * 70;
      let targetY = p.homeY + Math.sin(this.elapsedSeconds * 0.35 + p.id) * 65;
      if (nearbyAnts > 0) {
        targetX = avgX / nearbyAnts;
        targetY = avgY / nearbyAnts;
      }

      const desired = Math.atan2(targetY - p.y, targetX - p.x);
      let diff = desired - p.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.angle += clamp(diff, -2.2 * dt, 2.2 * dt);

      const nx = p.x + Math.cos(p.angle) * p.speed * dt;
      const ny = p.y + Math.sin(p.angle) * p.speed * dt;
      if (
        nx > 80 &&
        nx < WORLD_W - 80 &&
        ny > 80 &&
        ny < WORLD_H - 80 &&
        !this.isWaterAt(nx, ny) &&
        Math.hypot(nx - NEST_X, ny - NEST_Y) > 150
      ) {
        p.x = nx;
        p.y = ny;
      } else {
        p.angle += 1.4 * dt;
      }
    }
  }

  private executePreyHeavyStrike(p: Prey): void {
    this.callbacks.onPreyHit?.();
    this.shockwaves.push({
      x: p.x,
      y: p.y,
      radius: 14,
      maxRadius: p.strikeRadius,
      color: 0xff5a36,
      alpha: 0.95,
      age: 0,
      duration: 0.42,
    });

    const sphereActive = this.armorSphereRemaining > 0;
    let counterDamage = 0;

    for (const ant of this.ants) {
      const dx = ant.x - p.x;
      const dy = ant.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d <= p.strikeRadius) {
        let dmg = p.strikeDamage;
        if (ant.state === 'sphere' || sphereActive) {
          dmg *= 0.15; // 85% strike absorption!
          counterDamage += 2.2;
        } else if (ant.caste === 'major') {
          dmg *= 0.35;
        }
        ant.hp -= dmg;
        if (ant.state !== 'bridging' && ant.state !== 'sphere' && d > 1) {
          ant.x = clamp(ant.x + (dx / d) * 28, 30, WORLD_W - 30);
          ant.y = clamp(ant.y + (dy / d) * 28, 30, WORLD_H - 30);
        }
      }
    }

    if (counterDamage > 0) {
      p.hp -= Math.min(48, counterDamage);
      p.hitFlash = 0.16;
    }
  }

  private handlePreyDefeat(p: Prey): void {
    this.preyDefeated += 1;
    // Award immediate biomass + leave a rich harvestable carcass biomass pod
    const instantBiomass = Math.round(p.biomassYield * 0.45);
    this.biomass += instantBiomass;
    this.totalBiomassCollected += instantBiomass;

    this.biomassNodes.push({
      id: this.nextId++,
      x: p.x,
      y: p.y,
      amount: Math.round(p.biomassYield * 0.55),
      maxAmount: Math.round(p.biomassYield * 0.55),
      radius: 30,
      regrowTimer: -9999, // carcass doesn't regrow once fully harvested
    });

    // Deposit massive amber celebration trail at defeat site
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        this.depositGrid(this.foodGrid, p.x + dx * CELL_SIZE, p.y + dy * CELL_SIZE, 1.2);
      }
    }

    this.shockwaves.push({
      x: p.x,
      y: p.y,
      radius: 16,
      maxRadius: p.radius * 2.4,
      color: 0xffb830,
      alpha: 1,
      age: 0,
      duration: 0.65,
    });

    this.dominance = Math.min(100, this.dominance + p.dominanceValue);
    this.callbacks.onPreyDefeat?.(p.type);

    const label =
      p.type === 'scorpion'
        ? 'Apex Emperor Scorpion Overwhelmed!'
        : p.type === 'arachnid'
        ? 'Jungle Arachnid Defeated!'
        : 'Armored Beetle Defeated!';
    this.callbacks.onToast?.(`${label} +${instantBiomass} Biomass`);

    if (!this.endlessMode && this.dominance >= 100) {
      this.screen = 'victory';
      this.callbacks.onScreenChange?.('victory');
    }
  }

  private updateProgression(dt: number): void {
    // Phase 2: Jungle Arachnids emerge
    if (!this.phase2Spawned && (this.dominance >= 28 || this.prey.length <= 1)) {
      this.phase2Spawned = true;
      this.spawnPrey('arachnid', 260, 820);
      this.spawnPrey('arachnid', 1530, 810);
      this.callbacks.onToast?.('Jungle Arachnids Emerge Across the Streams!');
    }

    // Phase 3: Apex Emperor Scorpion Boss awakens!
    if (!this.bossSpawned && (this.dominance >= 62 || (this.phase2Spawned && this.prey.length === 0))) {
      this.bossSpawned = true;
      this.spawnPrey('scorpion', 1520, 560);
      this.spawnPrey('beetle', 290, 290);
      this.callbacks.onToast?.('APEX THREAT: Emperor Scorpion Awakens!');
    }

    // Endless mode reinforcements
    if (this.endlessMode) {
      this.endlessSpawnTimer += dt;
      if (this.endlessSpawnTimer >= 16 && this.prey.length < 5) {
        this.endlessSpawnTimer = 0;
        const side = this.rand() < 0.5 ? 270 : 1520;
        const y = 240 + this.rand() * 720;
        const roll = this.rand();
        const type: PreyType = roll < 0.25 ? 'scorpion' : roll < 0.65 ? 'arachnid' : 'beetle';
        this.spawnPrey(type, side, y);
      }
    }
  }

  private evaluateAntMill(isPlaying: boolean): void {
    // Low evaporation + low branching creates runaway Ant Mill risk
    const evapFactor = clamp((0.28 - this.params.evaporationRate) / 0.23, 0, 1);
    const branchFactor = clamp((0.46 - this.params.branchingThreshold) / 0.41, 0, 1);
    const gyroMult = this.upgrades.gyroCompass ? 0.35 : 1.0;

    // Also measure average circular turning of foraging ants
    let loopingAnts = 0;
    let sumX = 0;
    let sumY = 0;
    for (const ant of this.ants) {
      if (ant.state !== 'forage') continue;
      if (Math.abs(ant.turnAccum) > 0.42 && Math.hypot(ant.x - NEST_X, ant.y - NEST_Y) > 120) {
        loopingAnts++;
        sumX += ant.x;
        sumY += ant.y;
      }
    }

    const targetRisk = clamp((evapFactor * 0.68 + branchFactor * 0.38) * gyroMult + (loopingAnts > 25 ? 0.22 : 0), 0, 1);
    this.antMillRisk += (targetRisk - this.antMillRisk) * 0.35;

    if (!isPlaying) {
      this.antMill = null;
      return;
    }

    if (!this.antMill) {
      // Trigger Ant Mill Vortex if risk stays critically high
      if (this.antMillRisk >= 0.68 && this.ants.length >= 25) {
        let vx = 720;
        let vy = 560;
        if (loopingAnts >= 6) {
          vx = clamp(sumX / loopingAnts, 180, WORLD_W - 180);
          vy = clamp(sumY / loopingAnts, 180, WORLD_H - 180);
        } else {
          // Pick a dense foraging ant away from nest
          for (const ant of this.ants) {
            if (ant.state === 'forage' && Math.hypot(ant.x - NEST_X, ant.y - NEST_Y) > 130) {
              vx = ant.x;
              vy = ant.y;
              break;
            }
          }
        }
        this.antMill = {
          x: vx,
          y: vy,
          radius: 76,
          intensity: 1,
          age: 0,
          trappedCount: Math.max(8, loopingAnts),
        };
        this.callbacks.onAntMillWarn?.();
      }
    } else {
      // Dissolve Ant Mill once player tunes evaporation/branching safely
      if (this.antMillRisk < 0.36) {
        this.antMill = null;
        this.callbacks.onToast?.('Pheromone Balance Restored — Ant Mill Dissolved!');
      } else {
        // Count trapped ants
        let trapped = 0;
        for (const ant of this.ants) {
          if (Math.hypot(ant.x - this.antMill.x, ant.y - this.antMill.y) < this.antMill.radius + 45) {
            trapped++;
          }
        }
        this.antMill.trappedCount = trapped;
        if (Math.floor(this.antMill.age) % 4 === 0 && this.antMill.age > 0.5) {
          this.callbacks.onAntMillWarn?.();
        }
      }
    }
  }

  public getHudSnapshot(): HudSnapshot {
    let workers = 0;
    let majors = 0;
    let spitters = 0;
    let bridgingCount = 0;
    for (const a of this.ants) {
      if (a.caste === 'worker') workers++;
      else if (a.caste === 'major') majors++;
      else spitters++;
      if (a.state === 'bridging') bridgingCount++;
    }
    const nestCfg = this.getNestConfig();
    return {
      screen: this.screen,
      population: this.ants.length,
      maxPopulation: nestCfg.maxPop,
      workers,
      majors,
      spitters,
      bridgingCount,
      biomass: this.biomass,
      nestLevel: this.upgrades.nestLevel,
      nestUpgradeCost: nestCfg.upgradeCost,
      dominance: Math.round(this.dominance),
      preyDefeated: this.preyDefeated,
      antMillRisk: this.antMillRisk,
      antMillActive: this.antMill !== null,
      armorSphereActive: this.armorSphereRemaining > 0,
      armorSphereRemaining: this.armorSphereRemaining,
      armorSphereCooldown: this.armorSphereCooldown,
      upgrades: { ...this.upgrades },
      params: { ...this.params },
      endlessMode: this.endlessMode,
      elapsedSeconds: this.elapsedSeconds,
    };
  }
}
