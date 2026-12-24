import type {
  AntAlcove,
  AntWorker,
  BurstFx,
  CarbonPlume,
  CloudSystem,
  FeedbackPop,
  ForestTree,
  GameMode,
  Macrophage,
  MycoLink,
  NutrientPulse,
  PanelRect,
  Pathogen,
  ScaleId,
  ScaleStatus,
  ScreenState,
  SimEvent,
} from '../types';

export const PANEL_W = 800;
export const PANEL_H = 450;
export const PANEL_GAP = 36;
export const PANEL_PAD = 24;
export const WORLD_W = PANEL_PAD * 2 + PANEL_W * 2 + PANEL_GAP; // 1684
export const WORLD_H = PANEL_PAD * 2 + PANEL_H * 2 + PANEL_GAP; // 984

export const PANELS: Record<ScaleId, PanelRect> = {
  cell: {
    id: 'cell',
    x: PANEL_PAD,
    y: PANEL_PAD,
    w: PANEL_W,
    h: PANEL_H,
    label: '1. HOST CELL',
    magnitude: '10⁻⁶ m • MICRON',
    accentHex: 0x38e8ff,
    accentCss: '#38e8ff',
  },
  ant: {
    id: 'ant',
    x: PANEL_PAD + PANEL_W + PANEL_GAP,
    y: PANEL_PAD,
    w: PANEL_W,
    h: PANEL_H,
    label: '2. ANT COLONY',
    magnitude: '10⁻² m • COLONY',
    accentHex: 0xffb84d,
    accentCss: '#ffb84d',
  },
  forest: {
    id: 'forest',
    x: PANEL_PAD,
    y: PANEL_PAD + PANEL_H + PANEL_GAP,
    w: PANEL_W,
    h: PANEL_H,
    label: '3. FOREST WEB',
    magnitude: '10² m • ECOSYSTEM',
    accentHex: 0x34e89e,
    accentCss: '#34e89e',
  },
  earth: {
    id: 'earth',
    x: PANEL_PAD + PANEL_W + PANEL_GAP,
    y: PANEL_PAD + PANEL_H + PANEL_GAP,
    w: PANEL_W,
    h: PANEL_H,
    label: '4. CLIMATE ENGINE',
    magnitude: '10⁷ m • BIOSPHERE',
    accentHex: 0xa77bff,
    accentCss: '#a77bff',
  },
};

export const SCALE_ORDER: ScaleId[] = ['cell', 'ant', 'forest', 'earth'];

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export class BiosphereSim {
  screen: ScreenState = 'title';
  mode: GameMode = 'biosphere';
  paused = false;
  elapsed = 0;
  score = 0;
  synergyActive = false;
  collapseReason = '';

  // Grace Window state
  graceActive = false;
  graceScale: ScaleId | null = null;
  graceRemaining = 0;
  graceCooldown = 0;

  scales: Record<ScaleId, ScaleStatus> = {
    cell: { health: 92, stress: 8, strainIn: 0 },
    ant: { health: 92, stress: 8, strainIn: 0 },
    forest: { health: 92, stress: 8, strainIn: 0 },
    earth: { health: 92, stress: 8, strainIn: 0 },
  };

  // Scale 1: Host Cell
  macrophages: Macrophage[] = [];
  pathogens: Pathogen[] = [];
  private cellSpawnTimer = 1.4;

  // Scale 2: Ant Colony
  alcoves: AntAlcove[] = [];
  ants: AntWorker[] = [];
  fungusNourishment = 82;
  private antPulseTimer = 0;

  // Scale 3: Forest Mycorrhizal Network
  trees: ForestTree[] = [];
  links: MycoLink[] = [];
  pulses: NutrientPulse[] = [];
  soilConductivity = 0.72;
  private forestShiftTimer = 4.0;

  // Scale 4: Earth Climate Engine
  clouds: CloudSystem[] = [];
  plumes: CarbonPlume[] = [];
  albedo = 62; // 0..100
  tempAnomaly = 0.2; // °C (0 is ideal, >2.5 is severe)
  private plumeSpawnTimer = 2.6;

  // Shared VFX
  pops: FeedbackPop[] = [];
  bursts: BurstFx[] = [];
  pendingEvents: SimEvent[] = [];

  private nextId = 1;
  private rngState = 133742;

  constructor() {
    this.reset('biosphere', 'title');
  }

  private rand(): number {
    // Deterministic LCG for reproducible sim(seconds)
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 0x100000000;
  }

  reset(mode: GameMode, screen: ScreenState = 'playing'): void {
    this.mode = mode;
    this.screen = screen;
    this.paused = false;
    this.elapsed = 0;
    this.score = 0;
    this.synergyActive = false;
    this.collapseReason = '';
    this.graceActive = false;
    this.graceScale = null;
    this.graceRemaining = 0;
    this.graceCooldown = 0;
    this.nextId = 1;
    this.rngState = mode === 'petri' ? 202607 : 133742;

    for (const s of SCALE_ORDER) {
      this.scales[s] = { health: 90, stress: 10, strainIn: 0 };
    }

    // 1. Cell setup
    this.macrophages = [
      { id: this.nextId++, x: 310, y: 195, targetX: 310, targetY: 195, vx: 0, vy: 0, cooldown: 0, pulsePhase: 0 },
      { id: this.nextId++, x: 495, y: 210, targetX: 495, targetY: 210, vx: 0, vy: 0, cooldown: 0, pulsePhase: 2.1 },
      { id: this.nextId++, x: 400, y: 315, targetX: 400, targetY: 315, vx: 0, vy: 0, cooldown: 0, pulsePhase: 4.2 },
    ];
    this.pathogens = [];
    this.cellSpawnTimer = 1.1;
    this.spawnPathogen();
    this.spawnPathogen();

    // 2. Ant Colony setup
    this.alcoves = [
      { id: 0, kind: 'leaf', x: 148, y: 112, amount: 75 },
      { id: 1, kind: 'leaf', x: 652, y: 112, amount: 75 },
      { id: 2, kind: 'waste', x: 148, y: 342, amount: 18 },
      { id: 3, kind: 'waste', x: 652, y: 342, amount: 14 },
    ];
    this.ants = [];
    for (let i = 0; i < 8; i++) {
      const role = i < 5 ? 'forager' : 'cleaner';
      const alcoveId = role === 'forager' ? (i % 2) : (2 + (i % 2));
      this.ants.push({
        id: this.nextId++,
        x: 400,
        y: 225,
        role,
        alcoveId,
        carrying: i % 2 === 0,
        progress: (i * 0.17) % 1,
        goingOut: i % 2 === 1,
        speed: 0.24 + (i % 3) * 0.04,
        angle: 0,
      });
    }
    this.fungusNourishment = 82;
    this.antPulseTimer = 0;

    // 3. Forest setup
    this.trees = [
      { id: 0, x: 155, y: 118, nutrient: 88, isDonor: true, radius: 44 },
      { id: 1, x: 400, y: 92, nutrient: 72, isDonor: false, radius: 42 },
      { id: 2, x: 645, y: 122, nutrient: 90, isDonor: true, radius: 44 },
      { id: 3, x: 170, y: 336, nutrient: 66, isDonor: false, radius: 42 },
      { id: 4, x: 405, y: 356, nutrient: 86, isDonor: true, radius: 44 },
      { id: 5, x: 635, y: 332, nutrient: 64, isDonor: false, radius: 42 },
    ];
    this.links = [
      { from: 0, to: 1, strength: 0.8 },
      { from: 1, to: 2, strength: 0.8 },
      { from: 0, to: 3, strength: 0.75 },
      { from: 2, to: 5, strength: 0.75 },
      { from: 3, to: 4, strength: 0.8 },
      { from: 4, to: 5, strength: 0.8 },
      { from: 1, to: 4, strength: 0.65 },
      { from: 0, to: 4, strength: 0.55 },
      { from: 2, to: 3, strength: 0.55 },
    ];
    this.pulses = [];
    this.soilConductivity = 0.74;
    this.forestShiftTimer = 4.5;

    // 4. Earth setup
    this.clouds = [
      { id: this.nextId++, angle: 0.3, orbitRadius: 124, speed: 0.28, coolingPower: 1, boostTimer: 0 },
      { id: this.nextId++, angle: 1.9, orbitRadius: 138, speed: 0.22, coolingPower: 1, boostTimer: 0 },
      { id: this.nextId++, angle: 3.5, orbitRadius: 118, speed: 0.31, coolingPower: 1, boostTimer: 0 },
      { id: this.nextId++, angle: 5.0, orbitRadius: 142, speed: 0.25, coolingPower: 1, boostTimer: 0 },
    ];
    this.plumes = [];
    this.albedo = 64;
    this.tempAnomaly = 0.25;
    this.plumeSpawnTimer = 2.2;
    this.spawnCarbonPlume();

    this.pops = [];
    this.bursts = [];
    this.pendingEvents = [];
  }

  consumeEvents(): SimEvent[] {
    if (this.pendingEvents.length === 0) return [];
    const out = this.pendingEvents;
    this.pendingEvents = [];
    return out;
  }

  private emit(ev: SimEvent): void {
    this.pendingEvents.push(ev);
  }

  private addPop(scale: ScaleId, x: number, y: number, text: string, color: string): void {
    this.pops.push({
      id: this.nextId++,
      scale,
      x,
      y,
      text,
      color,
      age: 0,
      maxAge: 1.05,
    });
    if (this.pops.length > 24) this.pops.shift();
  }

  private addBurst(scale: ScaleId, x: number, y: number, color: number, maxRadius = 56): void {
    this.bursts.push({
      id: this.nextId++,
      scale,
      x,
      y,
      color,
      age: 0,
      maxAge: 0.45,
      maxRadius,
    });
    if (this.bursts.length > 28) this.bursts.shift();
  }

  private spawnPathogen(): void {
    const angle = this.rand() * Math.PI * 2;
    const rx = 315;
    const ry = 185;
    const x = 400 + Math.cos(angle) * rx;
    const y = 225 + Math.sin(angle) * ry;
    const dx = 400 - x;
    const dy = 225 - y;
    const len = Math.hypot(dx, dy) || 1;
    const speed = (this.mode === 'petri' ? 18 : 26) + Math.min(20, this.elapsed * 0.14);
    this.pathogens.push({
      id: this.nextId++,
      x,
      y,
      vx: (dx / len) * speed,
      vy: (dy / len) * speed,
      hp: 1,
      maxHp: 1,
      radius: 22,
      rotSpeed: (this.rand() > 0.5 ? 1 : -1) * (0.9 + this.rand() * 0.9),
      angle: this.rand() * Math.PI * 2,
    });
  }

  private spawnCarbonPlume(): void {
    const angle = this.rand() * Math.PI * 2;
    const dist = 28 + this.rand() * 88;
    const x = 400 + Math.cos(angle) * dist;
    const y = 225 + Math.sin(angle) * dist;
    this.plumes.push({
      id: this.nextId++,
      x,
      y,
      intensity: 0.55 + this.rand() * 0.35,
      age: 0,
    });
  }

  /** Trigger a deterministic critical state for testing/verification */
  triggerCriticalTest(scale: ScaleId): void {
    if (this.screen !== 'playing' || this.mode !== 'biosphere') return;
    this.scales[scale].health = 18;
    this.scales[scale].stress = 82;
    this.graceCooldown = 0;
  }

  /** Main deterministic fixed-step update */
  step(dt: number): void {
    if (this.paused || this.screen === 'gameover') return;
    const clampedDt = Math.min(dt, 0.05);

    // Update VFX always
    for (let i = this.pops.length - 1; i >= 0; i--) {
      this.pops[i].age += clampedDt;
      this.pops[i].y -= 24 * clampedDt;
      if (this.pops[i].age >= this.pops[i].maxAge) this.pops.splice(i, 1);
    }
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      this.bursts[i].age += clampedDt;
      if (this.bursts[i].age >= this.bursts[i].maxAge) this.bursts.splice(i, 1);
    }

    const isPreview = this.screen === 'title';
    const isPetri = this.mode === 'petri';

    if (!isPreview) {
      this.elapsed += clampedDt;
    }

    // Grace Window countdown: freezes macro-decay on non-critical scales while letting player patch
    if (this.graceActive) {
      this.graceRemaining -= clampedDt;
      // Still let player's macrophages, ants, pulses, clouds move responsively during grace!
      this.updateCell(clampedDt, true, isPreview, isPetri);
      this.updateAnt(clampedDt, true, isPreview, isPetri);
      this.updateForest(clampedDt, true, isPreview, isPetri);
      this.updateEarth(clampedDt, true, isPreview, isPetri);

      if (this.graceScale && this.scales[this.graceScale].health >= 45) {
        // Successfully patched!
        this.graceActive = false;
        const patched = this.graceScale;
        this.graceScale = null;
        this.graceCooldown = 14;
        this.score += 250;
        this.addPop(patched, 400, 180, 'SYSTEM PATCHED +250', '#34e89e');
        this.emit({ type: 'patch', scale: patched });
        this.emit({ type: 'grace_end', scale: patched });
      } else if (this.graceRemaining <= 0) {
        this.graceActive = false;
        const endedScale = this.graceScale;
        this.graceScale = null;
        this.graceCooldown = 18;
        this.emit({ type: 'grace_end', scale: endedScale ?? undefined });
      }
      return;
    }

    if (this.graceCooldown > 0) {
      this.graceCooldown = Math.max(0, this.graceCooldown - clampedDt);
    }

    // Coupled upward strain from smaller scales to larger scales
    const strainMult = isPreview || isPetri ? 0.25 : 1.0;
    this.scales.cell.strainIn = 0;
    this.scales.ant.strainIn = Math.max(0, this.scales.cell.stress - 22) * 0.65 * strainMult;
    this.scales.forest.strainIn = Math.max(0, this.scales.ant.stress - 22) * 0.65 * strainMult;
    this.scales.earth.strainIn = Math.max(0, this.scales.forest.stress - 22) * 0.72 * strainMult;

    this.updateCell(clampedDt, false, isPreview, isPetri);
    this.updateAnt(clampedDt, false, isPreview, isPetri);
    this.updateForest(clampedDt, false, isPreview, isPetri);
    this.updateEarth(clampedDt, false, isPreview, isPetri);

    // Synergy bonus when all 4 scales thrive together
    const prevSynergy = this.synergyActive;
    this.synergyActive = SCALE_ORDER.every((s) => this.scales[s].health >= 74);
    if (this.synergyActive && !prevSynergy && !isPreview) {
      this.emit({ type: 'synergy' });
    }

    if (!isPreview) {
      const avgHealth =
        (this.scales.cell.health +
          this.scales.ant.health +
          this.scales.forest.health +
          this.scales.earth.health) /
        4;
      const mult = this.synergyActive ? 2.0 : 1.0;
      this.score += avgHealth * 0.14 * mult * clampedDt;

      // Gentle cross-scale regeneration when Synergy is active
      if (this.synergyActive) {
        for (const s of SCALE_ORDER) {
          this.scales[s].health = clamp(this.scales[s].health + 0.9 * clampedDt, 0, 100);
        }
      }
    }

    // Petri Dish / Title Preview safety floor: zero-risk!
    if (isPreview || isPetri) {
      for (const s of SCALE_ORDER) {
        if (this.scales[s].health < 40) {
          this.scales[s].health = 40;
        }
      }
      return;
    }

    // Biosphere Mode: check Grace Window trigger or Collapse
    for (const s of SCALE_ORDER) {
      const st = this.scales[s];
      if (st.health <= 22 && st.health > 0 && this.graceCooldown <= 0) {
        this.graceActive = true;
        this.graceScale = s;
        this.graceRemaining = 7.0;
        this.emit({ type: 'grace_start', scale: s });
        return;
      }
      if (st.health <= 0) {
        this.screen = 'gameover';
        this.collapseReason = `${PANELS[s].label} lost homeostasis and triggered a biosphere cascade.`;
        this.emit({ type: 'collapse', scale: s });
        return;
      }
    }
  }

  private updateCell(dt: number, inGrace: boolean, isPreview: boolean, isPetri: boolean): void {
    const difficulty = isPreview ? 0.5 : isPetri ? 0.55 : 1 + Math.min(1.1, this.elapsed / 95);

    if (!inGrace) {
      this.cellSpawnTimer -= dt * difficulty;
      if (this.cellSpawnTimer <= 0 && this.pathogens.length < (isPetri ? 5 : 9)) {
        this.spawnPathogen();
        this.cellSpawnTimer = Math.max(1.25, 3.0 - this.elapsed * 0.012);
      }
    }

    // Move macrophages toward target or nearest pathogen within patrol range
    for (const m of this.macrophages) {
      m.pulsePhase += dt * 3.6;
      if (m.cooldown > 0) m.cooldown -= dt;

      // Auto-assist: if close to target, seek nearby pathogen within 155px
      const distToTarget = Math.hypot(m.targetX - m.x, m.targetY - m.y);
      let goalX = m.targetX;
      let goalY = m.targetY;
      if (distToTarget < 18) {
        let bestP: Pathogen | null = null;
        let bestD = isPreview ? 260 : 155;
        for (const p of this.pathogens) {
          const d = Math.hypot(p.x - m.x, p.y - m.y);
          if (d < bestD) {
            bestD = d;
            bestP = p;
          }
        }
        if (bestP) {
          goalX = bestP.x;
          goalY = bestP.y;
        }
      }

      const dx = goalX - m.x;
      const dy = goalY - m.y;
      const d = Math.hypot(dx, dy);
      const maxSpeed = inGrace ? 275 : 215;
      if (d > 4) {
        const speed = Math.min(maxSpeed, d * 5.2);
        m.vx = (dx / d) * speed;
        m.vy = (dy / d) * speed;
        m.x = clamp(m.x + m.vx * dt, 70, PANEL_W - 70);
        m.y = clamp(m.y + m.vy * dt, 55, PANEL_H - 55);
      } else {
        m.vx *= 0.8;
        m.vy *= 0.8;
      }
    }

    // Move pathogens & check engulfment / nucleus breach
    let nucleusStress = 0;
    for (let i = this.pathogens.length - 1; i >= 0; i--) {
      const p = this.pathogens[i];
      p.angle += p.rotSpeed * dt;
      if (!inGrace) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      // Engulfment check
      let engulfed = false;
      for (const m of this.macrophages) {
        if (Math.hypot(p.x - m.x, p.y - m.y) < 38) {
          engulfed = true;
          break;
        }
      }

      if (engulfed) {
        this.pathogens.splice(i, 1);
        this.scales.cell.health = clamp(this.scales.cell.health + 4.8, 0, 100);
        this.scales.cell.stress = clamp(this.scales.cell.stress - 7.5, 0, 100);
        if (!isPreview) {
          this.score += 35;
          this.addPop('cell', p.x, p.y, '+35 ENGULFED', '#38e8ff');
          this.addBurst('cell', p.x, p.y, 0x38e8ff, 48);
          this.emit({ type: 'pop', scale: 'cell' });
        }
        continue;
      }

      // Nucleus breach check
      const distCenter = Math.hypot(p.x - 400, p.y - 225);
      if (distCenter < 68) {
        nucleusStress += 1;
        if (!inGrace && distCenter < 42) {
          this.pathogens.splice(i, 1);
          if (!isPreview) {
            this.scales.cell.health = clamp(this.scales.cell.health - (isPetri ? 3 : 8.5), 0, 100);
            this.scales.cell.stress = clamp(this.scales.cell.stress + 11, 0, 100);
            this.addBurst('cell', 400, 225, 0xff5678, 66);
          }
        }
      }
    }

    if (!inGrace) {
      const pathogenPressure = this.pathogens.length * 1.15 + nucleusStress * 2.8;
      if (pathogenPressure > 2.2) {
        this.scales.cell.stress = clamp(
          this.scales.cell.stress + (pathogenPressure - 1.8) * (isPetri ? 0.55 : 1.15) * dt,
          0,
          100
        );
        this.scales.cell.health = clamp(
          this.scales.cell.health - (pathogenPressure - 2.0) * (isPetri ? 0.35 : 0.85) * dt,
          0,
          100
        );
      } else {
        this.scales.cell.stress = clamp(this.scales.cell.stress - 2.6 * dt, 0, 100);
        this.scales.cell.health = clamp(this.scales.cell.health + 1.4 * dt, 0, 100);
      }
    }
  }

  private updateAnt(dt: number, inGrace: boolean, isPreview: boolean, isPetri: boolean): void {
    this.antPulseTimer += dt;
    const strain = this.scales.ant.strainIn;

    // Move ant workers along tunnel paths between central fungus garden (400, 225) and alcoves
    for (const a of this.ants) {
      const alc = this.alcoves[a.alcoveId];
      const dir = a.goingOut ? 1 : -1;
      a.progress += dir * a.speed * (inGrace ? 1.4 : 1.0) * dt;
      if (a.progress >= 1) {
        a.progress = 1;
        a.goingOut = false;
        if (alc.kind === 'leaf' && alc.amount > 8) {
          alc.amount = clamp(alc.amount - 5, 0, 100);
          a.carrying = true;
        } else if (alc.kind === 'waste' && alc.amount > 4) {
          alc.amount = clamp(alc.amount - 4.5, 0, 100);
          a.carrying = true;
        }
      } else if (a.progress <= 0) {
        a.progress = 0;
        a.goingOut = true;
        if (a.carrying && alc.kind === 'leaf') {
          this.fungusNourishment = clamp(this.fungusNourishment + 2.4, 0, 100);
        }
        a.carrying = false;
      }

      const t = a.progress;
      const nx = 400 + (alc.x - 400) * t;
      const ny = 225 + (alc.y - 225) * t;
      a.angle = Math.atan2(ny - a.y, nx - a.x) + Math.PI / 2;
      a.x = nx;
      a.y = ny;
    }

    if (inGrace) return;

    const decayScale = isPreview ? 0.35 : isPetri ? 0.5 : 1 + Math.min(0.8, this.elapsed / 120);

    // Leaf alcoves regenerate slowly, waste accumulates faster under Cell toxin strain
    let totalWaste = 0;
    for (const alc of this.alcoves) {
      if (alc.kind === 'leaf') {
        alc.amount = clamp(alc.amount + 2.4 * dt, 0, 100);
      } else {
        alc.amount = clamp(alc.amount + (2.3 + strain * 0.085) * decayScale * dt, 0, 100);
        totalWaste += alc.amount;
      }
    }

    const avgWaste = totalWaste / 2;
    this.fungusNourishment = clamp(
      this.fungusNourishment - (2.4 + avgWaste * 0.045) * decayScale * dt,
      0,
      100
    );

    const targetStress = clamp(avgWaste * 0.72 + (100 - this.fungusNourishment) * 0.42, 0, 100);
    this.scales.ant.stress += (targetStress - this.scales.ant.stress) * Math.min(1, dt * 1.8);

    if (this.fungusNourishment < 45 || avgWaste > 55) {
      const rate = (avgWaste > 55 ? (avgWaste - 50) * 0.07 : 0) + (this.fungusNourishment < 45 ? (45 - this.fungusNourishment) * 0.07 : 0);
      this.scales.ant.health = clamp(this.scales.ant.health - rate * (isPetri ? 0.4 : 1.0) * dt, 0, 100);
    } else {
      this.scales.ant.health = clamp(this.scales.ant.health + 1.5 * dt, 0, 100);
    }
  }

  private updateForest(dt: number, inGrace: boolean, isPreview: boolean, isPetri: boolean): void {
    const strain = this.scales.forest.strainIn;

    // Advance traveling nutrient pulses along mycorrhizal threads
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const pulse = this.pulses[i];
      pulse.t += dt * (inGrace ? 1.85 : 1.35);
      if (pulse.t >= 1) {
        const dest = this.trees[pulse.toId];
        if (dest) {
          dest.nutrient = clamp(dest.nutrient + pulse.amount, 0, 100);
          this.scales.forest.health = clamp(this.scales.forest.health + 3.6, 0, 100);
          this.addBurst('forest', dest.x, dest.y, 0x34e89e, 46);
        }
        this.pulses.splice(i, 1);
      }
    }

    if (inGrace) return;

    const decayScale = isPreview ? 0.35 : isPetri ? 0.5 : 1 + Math.min(0.85, this.elapsed / 120);

    // Periodically rotate which trees are sunlit donors vs shaded receivers
    this.forestShiftTimer -= dt;
    if (this.forestShiftTimer <= 0) {
      this.forestShiftTimer = 7.5;
      const idx = Math.floor(this.rand() * this.trees.length);
      this.trees[idx].isDonor = !this.trees[idx].isDonor;
      // Ensure at least 2 donors exist
      const donorCount = this.trees.filter((t) => t.isDonor).length;
      if (donorCount < 2) {
        this.trees[(idx + 2) % this.trees.length].isDonor = true;
      }
    }

    let minNutr = 100;
    let sumNutr = 0;
    for (const tr of this.trees) {
      if (tr.isDonor) {
        tr.nutrient = clamp(tr.nutrient + 3.2 * dt, 0, 100);
      } else {
        tr.nutrient = clamp(tr.nutrient - (3.1 + strain * 0.095) * decayScale * dt, 0, 100);
      }
      minNutr = Math.min(minNutr, tr.nutrient);
      sumNutr += tr.nutrient;
    }

    // Passive mycorrhizal diffusion along links
    for (const link of this.links) {
      const a = this.trees[link.from];
      const b = this.trees[link.to];
      const diff = (a.nutrient - b.nutrient) * 0.032 * link.strength * this.soilConductivity * dt;
      a.nutrient = clamp(a.nutrient - diff, 0, 100);
      b.nutrient = clamp(b.nutrient + diff, 0, 100);
    }

    const avgNutr = sumNutr / this.trees.length;
    const targetStress = clamp((100 - avgNutr) * 0.85 + Math.max(0, 45 - minNutr) * 0.75, 0, 100);
    this.scales.forest.stress += (targetStress - this.scales.forest.stress) * Math.min(1, dt * 1.8);

    if (minNutr < 38 || avgNutr < 55) {
      const drain = (minNutr < 38 ? (38 - minNutr) * 0.09 : 0) + (avgNutr < 55 ? (55 - avgNutr) * 0.06 : 0);
      this.scales.forest.health = clamp(this.scales.forest.health - drain * (isPetri ? 0.4 : 1.0) * dt, 0, 100);
    } else {
      this.scales.forest.health = clamp(this.scales.forest.health + 1.4 * dt, 0, 100);
    }
  }

  private updateEarth(dt: number, inGrace: boolean, isPreview: boolean, isPetri: boolean): void {
    const strain = this.scales.earth.strainIn;

    // Orbit cloud systems
    let boostedClouds = 0;
    for (const c of this.clouds) {
      c.angle = (c.angle + c.speed * (c.boostTimer > 0 ? 1.55 : 1.0) * dt) % (Math.PI * 2);
      if (c.boostTimer > 0) {
        c.boostTimer = Math.max(0, c.boostTimer - dt);
        boostedClouds++;
      }
    }

    if (inGrace) return;

    const difficulty = isPreview ? 0.4 : isPetri ? 0.5 : 1 + Math.min(1.0, this.elapsed / 110);

    // Spawn CO2 plumes faster when forest carbon sink is stressed
    this.plumeSpawnTimer -= dt * (difficulty + strain * 0.02);
    if (this.plumeSpawnTimer <= 0 && this.plumes.length < (isPetri ? 3 : 6)) {
      this.spawnCarbonPlume();
      this.plumeSpawnTimer = Math.max(2.0, 4.4 - strain * 0.03);
    }

    let plumeHeat = 0;
    for (const pl of this.plumes) {
      pl.age += dt;
      pl.intensity = clamp(pl.intensity + 0.035 * dt, 0.3, 1.35);
      plumeHeat += pl.intensity;
    }

    // Albedo drifts slightly down unless clouds are actively boosted
    const targetAlbedo = clamp(52 + boostedClouds * 12 - this.plumes.length * 4, 22, 92);
    this.albedo += (targetAlbedo - this.albedo) * Math.min(1, dt * 0.65);

    // Temperature anomaly responds to plumeHeat + forest strain - albedo cooling
    const warming = (plumeHeat * 0.11 + strain * 0.0045) * (isPetri ? 0.4 : 1.0);
    const cooling = Math.max(0, (this.albedo - 48) * 0.0065) + boostedClouds * 0.08;
    this.tempAnomaly = clamp(this.tempAnomaly + (warming - cooling) * dt, 0, 3.8);

    const targetStress = clamp(this.tempAnomaly * 32 + this.plumes.length * 8, 0, 100);
    this.scales.earth.stress += (targetStress - this.scales.earth.stress) * Math.min(1, dt * 1.8);

    if (this.tempAnomaly > 1.2 || this.plumes.length >= 4) {
      const drain = Math.max(0, this.tempAnomaly - 1.0) * 2.4 + Math.max(0, this.plumes.length - 3) * 1.2;
      this.scales.earth.health = clamp(this.scales.earth.health - drain * (isPetri ? 0.4 : 1.0) * dt, 0, 100);
    } else {
      this.scales.earth.health = clamp(this.scales.earth.health + 1.5 * dt, 0, 100);
    }
  }

  /** Handle player tap/click inside a panel's local (800x450) coordinates */
  interact(scale: ScaleId, lx: number, ly: number, isDrag = false): void {
    if (this.screen !== 'playing' || this.paused) return;

    if (scale === 'cell') {
      // Rally nearest macrophage to (lx, ly)
      let best = this.macrophages[0];
      let bestD = Infinity;
      for (const m of this.macrophages) {
        const d = Math.hypot(m.x - lx, m.y - ly);
        if (d < bestD) {
          bestD = d;
          best = m;
        }
      }
      if (best) {
        best.targetX = clamp(lx, 75, PANEL_W - 75);
        best.targetY = clamp(ly, 55, PANEL_H - 55);
      }
      if (!isDrag) {
        this.addBurst('cell', lx, ly, 0x38e8ff, 40);
        this.emit({ type: 'deploy', scale: 'cell' });
        // Direct click on a pathogen gives an immediate immune strike boost
        for (let i = this.pathogens.length - 1; i >= 0; i--) {
          const p = this.pathogens[i];
          if (Math.hypot(p.x - lx, p.y - ly) < 42) {
            this.pathogens.splice(i, 1);
            this.scales.cell.health = clamp(this.scales.cell.health + 6.5, 0, 100);
            this.scales.cell.stress = clamp(this.scales.cell.stress - 9, 0, 100);
            this.score += 40;
            this.addPop('cell', p.x, p.y, '+40 NEUTRALIZED', '#38e8ff');
            this.addBurst('cell', p.x, p.y, 0x38e8ff, 56);
            this.emit({ type: 'pop', scale: 'cell' });
            break;
          }
        }
      }
      return;
    }

    if (scale === 'ant') {
      if (isDrag) return;
      // Check alcoves first
      let hitAlcove: AntAlcove | null = null;
      let bestDist = 96;
      for (const alc of this.alcoves) {
        const d = Math.hypot(alc.x - lx, alc.y - ly);
        if (d < bestDist) {
          bestDist = d;
          hitAlcove = alc;
        }
      }

      if (hitAlcove) {
        if (hitAlcove.kind === 'leaf') {
          hitAlcove.amount = clamp(hitAlcove.amount + 22, 0, 100);
          this.fungusNourishment = clamp(this.fungusNourishment + 12, 0, 100);
          this.scales.ant.health = clamp(this.scales.ant.health + 6.5, 0, 100);
          this.score += 30;
          this.addPop('ant', hitAlcove.x, hitAlcove.y - 18, '+30 LEAVES', '#34e89e');
          this.addBurst('ant', hitAlcove.x, hitAlcove.y, 0x34e89e, 54);
          this.emit({ type: 'deploy', scale: 'ant' });
        } else {
          const cleared = Math.min(hitAlcove.amount, 32);
          hitAlcove.amount = clamp(hitAlcove.amount - 32, 0, 100);
          this.scales.ant.stress = clamp(this.scales.ant.stress - 14, 0, 100);
          this.scales.ant.health = clamp(this.scales.ant.health + 8.5, 0, 100);
          this.score += 45;
          this.addPop('ant', hitAlcove.x, hitAlcove.y - 18, cleared > 5 ? '+45 WASTE CLEARED' : 'CLEAN', '#ffb84d');
          this.addBurst('ant', hitAlcove.x, hitAlcove.y, 0xffb84d, 58);
          this.emit({ type: 'pop', scale: 'ant' });
        }
        return;
      }

      // Central fungus garden click
      if (Math.hypot(lx - 400, ly - 225) < 115) {
        this.fungusNourishment = clamp(this.fungusNourishment + 14, 0, 100);
        this.scales.ant.health = clamp(this.scales.ant.health + 7.5, 0, 100);
        this.score += 25;
        this.addPop('ant', 400, 195, '+25 GARDEN TENDED', '#34e89e');
        this.addBurst('ant', 400, 225, 0x34e89e, 64);
        this.emit({ type: 'patch', scale: 'ant' });
      } else {
        // Fallback: gently nurture garden
        this.fungusNourishment = clamp(this.fungusNourishment + 8, 0, 100);
        this.scales.ant.health = clamp(this.scales.ant.health + 4, 0, 100);
        this.addBurst('ant', lx, ly, 0xffb84d, 38);
        this.emit({ type: 'deploy', scale: 'ant' });
      }
      return;
    }

    if (scale === 'forest') {
      if (isDrag) return;
      // Find clicked tree
      let clickedTree: ForestTree | null = null;
      let bestDist = 78;
      for (const tr of this.trees) {
        const d = Math.hypot(tr.x - lx, tr.y - ly);
        if (d < bestDist) {
          bestDist = d;
          clickedTree = tr;
        }
      }

      if (clickedTree) {
        // Find richest donor tree to pulse nutrients from
        let donor = this.trees[0];
        for (const tr of this.trees) {
          if (tr.id !== clickedTree.id && tr.nutrient > donor.nutrient) {
            donor = tr;
          }
        }
        this.pulses.push({
          id: this.nextId++,
          fromId: donor.id,
          toId: clickedTree.id,
          t: 0,
          amount: 24,
        });
        this.scales.forest.health = clamp(this.scales.forest.health + 6.5, 0, 100);
        this.scales.forest.stress = clamp(this.scales.forest.stress - 9, 0, 100);
        this.score += 35;
        this.addPop('forest', clickedTree.x, clickedTree.y - 20, '+35 NUTRIENT PULSE', '#34e89e');
        this.addBurst('forest', clickedTree.x, clickedTree.y, 0x34e89e, 52);
        this.emit({ type: 'deploy', scale: 'forest' });
        return;
      }

      // Clicking the central soil hub sends a network-wide balancing wave to the lowest-nutrient tree
      let lowest = this.trees[0];
      let highest = this.trees[0];
      for (const tr of this.trees) {
        if (tr.nutrient < lowest.nutrient) lowest = tr;
        if (tr.nutrient > highest.nutrient) highest = tr;
      }
      if (lowest.id !== highest.id) {
        this.pulses.push({
          id: this.nextId++,
          fromId: highest.id,
          toId: lowest.id,
          t: 0,
          amount: 20,
        });
      }
      this.soilConductivity = clamp(this.soilConductivity + 0.08, 0.5, 1.3);
      this.scales.forest.health = clamp(this.scales.forest.health + 5.5, 0, 100);
      this.score += 25;
      this.addPop('forest', lx, ly - 12, 'MYCELIAL SURGE', '#38e8ff');
      this.addBurst('forest', lx, ly, 0x38e8ff, 58);
      this.emit({ type: 'patch', scale: 'forest' });
      return;
    }

    if (scale === 'earth') {
      if (isDrag) return;
      // Check Carbon Plumes first
      for (let i = this.plumes.length - 1; i >= 0; i--) {
        const pl = this.plumes[i];
        if (Math.hypot(pl.x - lx, pl.y - ly) < 58) {
          this.plumes.splice(i, 1);
          this.tempAnomaly = clamp(this.tempAnomaly - 0.24, 0, 3.8);
          this.scales.earth.health = clamp(this.scales.earth.health + 8.5, 0, 100);
          this.scales.earth.stress = clamp(this.scales.earth.stress - 12, 0, 100);
          this.score += 50;
          this.addPop('earth', pl.x, pl.y - 16, '+50 CO₂ SCRUBBED', '#38e8ff');
          this.addBurst('earth', pl.x, pl.y, 0x38e8ff, 56);
          this.emit({ type: 'pop', scale: 'earth' });
          return;
        }
      }

      // Check Cloud Systems or boost nearest cloud for Albedo reflection
      let bestCloud = this.clouds[0];
      let bestD = Infinity;
      for (const c of this.clouds) {
        const cx = 400 + Math.cos(c.angle) * c.orbitRadius;
        const cy = 225 + Math.sin(c.angle) * c.orbitRadius;
        const d = Math.hypot(cx - lx, cy - ly);
        if (d < bestD) {
          bestD = d;
          bestCloud = c;
        }
      }
      if (bestCloud) {
        bestCloud.boostTimer = 5.5;
        const cx = 400 + Math.cos(bestCloud.angle) * bestCloud.orbitRadius;
        const cy = 225 + Math.sin(bestCloud.angle) * bestCloud.orbitRadius;
        this.albedo = clamp(this.albedo + 9, 0, 100);
        this.tempAnomaly = clamp(this.tempAnomaly - 0.16, 0, 3.8);
        this.scales.earth.health = clamp(this.scales.earth.health + 6.0, 0, 100);
        this.score += 30;
        this.addPop('earth', cx, cy - 18, '+30 ALBEDO COOLING', '#a77bff');
        this.addBurst('earth', cx, cy, 0xa77bff, 54);
        this.emit({ type: 'deploy', scale: 'earth' });
      }
    }
  }
}
