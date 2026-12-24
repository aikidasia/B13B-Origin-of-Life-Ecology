import { COLORS, SIM_CONFIG } from './config';
import type {
  FlowFocus,
  GameScreen,
  LipidEntity,
  MilestoneId,
  MilestoneInfo,
  ProtocellEntity,
  RnaEntity,
  SimEvent,
  SulfurState,
} from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export class HydrothermalSim {
  public screen: GameScreen = 'title';
  public elapsed = 0;
  public score = 0;
  public endlessMode = false;

  // Player controls (valve positions 0..1)
  public alkalineValve = 0.62; // controls alkaline vent pH (8.4 .. 11.4)
  public seawaterValve = 0.55; // controls acidic seawater pH (4.8 .. 7.4)
  public flowFocus: FlowFocus = 'balanced';

  // Effective live chemistry (with gentle natural ocean pressure drift)
  public alkalinePh = 10.2;
  public seawaterPh = 6.0;
  public deltaPh = 4.2;
  public gradientOptimal = true;
  public gradientEfficiency = 1.0;

  // Resources
  public atp: number = SIM_CONFIG.START_ATP;
  public integrity: number = SIM_CONFIG.START_INTEGRITY;
  public hardenTimer = 0;

  // Progress & stats
  public optimalGradientSeconds = 0;
  public rnaSynthesized = 0;
  public rnaProgress = 0;
  public encapsulations = 0;
  public pulsingReached = false;
  public replications = 0;
  public spikesDeflected = 0;

  // Entities inside the porous chimney
  public rnas: RnaEntity[] = [];
  public lipids: LipidEntity[] = [];
  public protocells: ProtocellEntity[] = [];

  // Sulfur spike state machine
  public sulfur: SulfurState = {
    phase: 'idle',
    timer: 0,
    cooldown: SIM_CONFIG.FIRST_SULFUR_DELAY,
    side: 'right',
    deflectedCurrent: false,
  };

  private nextId = 1;
  private lipidSpawnTimer = 0.9;
  private pulseSoundTimer = 0;
  private milestonesDoneSet = new Set<MilestoneId>();
  private events: SimEvent[] = [];

  constructor() {
    this.seedAmbientPreview();
  }

  private seedAmbientPreview(): void {
    this.rnas = [
      { id: this.nextId++, nx: -0.18, ny: 0.42, vx: 0.04, vy: 0.03, maturity: 0.85, age: 1 },
      { id: this.nextId++, nx: 0.2, ny: 0.52, vx: -0.03, vy: 0.02, maturity: 1.0, age: 2 },
    ];
    this.lipids = [
      { id: this.nextId++, nx: -0.22, ny: 0.18, vx: 0.03, vy: 0.12, radius: 1, age: 0 },
      { id: this.nextId++, nx: 0.24, ny: 0.64, vx: -0.02, vy: 0.11, radius: 0.9, age: 1 },
    ];
    this.protocells = [
      {
        id: this.nextId++,
        nx: 0.02,
        ny: 0.78,
        vx: 0.02,
        vy: 0.015,
        energy: 65,
        pulsing: false,
        pulsePhase: 0,
        replicatedCount: 0,
        age: 0,
      },
    ];
  }

  public startNewExperiment(): void {
    this.screen = 'playing';
    this.elapsed = 0;
    this.score = 0;
    this.endlessMode = false;

    this.alkalineValve = 0.62;
    this.seawaterValve = 0.55;
    this.flowFocus = 'balanced';

    this.atp = SIM_CONFIG.START_ATP;
    this.integrity = SIM_CONFIG.START_INTEGRITY;
    this.hardenTimer = 0;

    this.optimalGradientSeconds = 0;
    this.rnaSynthesized = 0;
    this.rnaProgress = 0.35;
    this.encapsulations = 0;
    this.pulsingReached = false;
    this.replications = 0;
    this.spikesDeflected = 0;

    this.milestonesDoneSet.clear();
    this.rnas = [];
    this.lipids = [
      { id: this.nextId++, nx: -0.16, ny: 0.22, vx: 0.02, vy: 0.11, radius: 0.95, age: 0 },
      { id: this.nextId++, nx: 0.18, ny: 0.54, vx: -0.02, vy: 0.1, radius: 1.05, age: 0 },
    ];
    this.protocells = [];

    this.sulfur = {
      phase: 'idle',
      timer: 0,
      cooldown: SIM_CONFIG.FIRST_SULFUR_DELAY,
      side: 'right',
      deflectedCurrent: false,
    };

    this.lipidSpawnTimer = 1.2;
    this.pulseSoundTimer = 0;
    this.recalcChemistry();
    this.emit({ type: 'popup', text: 'VENT ACTIVE · BALANCE ΔpH', color: COLORS.TEAL, nx: 0, ny: 0.25 });
  }

  public continueEndless(): void {
    this.endlessMode = true;
    this.screen = 'playing';
    this.emit({ type: 'popup', text: 'ENDLESS ABIOGENESIS MODE', color: COLORS.GOLD, nx: 0, ny: 0.72 });
  }

  public adjustAlkaline(delta: number): void {
    const next = clamp(Math.round((this.alkalineValve + delta) * 20) / 20, 0.05, 1.0);
    if (next !== this.alkalineValve) {
      this.alkalineValve = next;
      this.recalcChemistry();
      this.emit({ type: 'sfx', sfx: 'sfx_valve' });
    }
  }

  public adjustSeawater(delta: number): void {
    const next = clamp(Math.round((this.seawaterValve + delta) * 20) / 20, 0.05, 1.0);
    if (next !== this.seawaterValve) {
      this.seawaterValve = next;
      this.recalcChemistry();
      this.emit({ type: 'sfx', sfx: 'sfx_valve' });
    }
  }

  public cycleFocus(): void {
    const order: FlowFocus[] = ['rna', 'balanced', 'protocell'];
    const idx = order.indexOf(this.flowFocus);
    this.flowFocus = order[(idx + 1) % order.length];
    this.emit({ type: 'sfx', sfx: 'sfx_valve' });
    const label =
      this.flowFocus === 'rna'
        ? 'FLUX → RNA SYNTHESIS'
        : this.flowFocus === 'protocell'
          ? 'FLUX → PROTOCELL CORE'
          : 'FLUX → BALANCED';
    this.emit({ type: 'popup', text: label, color: COLORS.MAGENTA, nx: 0, ny: 0.56 });
  }

  public setValves(alkaline: number, seawater: number, focus?: FlowFocus): void {
    this.alkalineValve = clamp(alkaline, 0.05, 1.0);
    this.seawaterValve = clamp(seawater, 0.05, 1.0);
    if (focus) this.flowFocus = focus;
    this.recalcChemistry();
  }

  public hardenMembrane(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.hardenTimer > 0.25) return false;
    if (this.atp < SIM_CONFIG.HARDEN_COST) {
      this.emit({ type: 'popup', text: 'NEED 25 ATP!', color: COLORS.DANGER, nx: 0, ny: 0.5 });
      return false;
    }
    this.atp = Math.max(0, this.atp - SIM_CONFIG.HARDEN_COST);
    this.hardenTimer = SIM_CONFIG.HARDEN_DURATION;
    this.emit({ type: 'harden' });
    this.emit({ type: 'sfx', sfx: 'sfx_harden' });
    this.emit({ type: 'popup', text: 'MEMBRANE HARDENED!', color: COLORS.GOLD, nx: 0, ny: 0.52 });
    return true;
  }

  public triggerSulfurNow(): void {
    if (this.screen !== 'playing') return;
    if (this.sulfur.phase === 'idle') {
      this.sulfur.cooldown = 0.05;
    }
  }

  /** Player clicks/taps a floating lipid bubble to guide it toward an RNA strand */
  public interactLipid(id: number): boolean {
    if (this.screen !== 'playing') return false;
    const lipid = this.lipids.find((l) => l.id === id);
    if (!lipid) return false;
    this.emit({ type: 'sfx', sfx: 'sfx_bubble' });

    // If there is a mature RNA strand, snap-encapsulate it!
    const targetRna = this.rnas.find((r) => r.maturity >= 0.75);
    if (targetRna && this.protocells.length < SIM_CONFIG.MAX_PROTOCELLS) {
      this.encapsulate(lipid, targetRna);
      this.atp = clamp(this.atp + 4, 0, SIM_CONFIG.MAX_ATP);
      return true;
    }
    // Otherwise boost upward drift & award tiny ATP spark
    lipid.vy = Math.min(0.26, lipid.vy + 0.09);
    this.atp = clamp(this.atp + 2, 0, SIM_CONFIG.MAX_ATP);
    this.emit({ type: 'popup', text: '+2 ATP', color: COLORS.TEAL, nx: lipid.nx, ny: lipid.ny });
    return true;
  }

  /** Player clicks/taps a protocell — if pulsing, triggers immediate self-replication! */
  public interactProtocell(id: number): boolean {
    if (this.screen !== 'playing') return false;
    const cell = this.protocells.find((p) => p.id === id);
    if (!cell) return false;

    if (cell.pulsing) {
      this.triggerReplication(cell);
      return true;
    }
    // Energize boost on tap
    cell.energy = clamp(cell.energy + 12, 0, SIM_CONFIG.AUTO_REPLICATE_THRESHOLD);
    this.emit({ type: 'sfx', sfx: 'sfx_bubble', });
    this.emit({ type: 'popup', text: 'CORE +12%', color: COLORS.MAGENTA, nx: cell.nx, ny: cell.ny });
    return true;
  }

  public consumeEvents(): SimEvent[] {
    if (this.events.length === 0) return [];
    const copy = this.events;
    this.events = [];
    return copy;
  }

  public getMilestones(): MilestoneInfo[] {
    const m1 = this.milestonesDoneSet.has('gradient');
    const m2 = this.milestonesDoneSet.has('polymerize');
    const m3 = this.milestonesDoneSet.has('encapsulate');
    const m4 = this.milestonesDoneSet.has('pulsing');
    const m5 = this.milestonesDoneSet.has('replicate');
    return [
      {
        id: 'gradient',
        label: 'Proton Gradient',
        done: m1,
        progressText: m1
          ? 'DONE'
          : `${Math.min(SIM_CONFIG.MS_GRADIENT_SECONDS, this.optimalGradientSeconds).toFixed(1)}/${SIM_CONFIG.MS_GRADIENT_SECONDS}s`,
      },
      {
        id: 'polymerize',
        label: 'RNA Chains',
        done: m2,
        progressText: m2 ? 'DONE' : `${Math.min(SIM_CONFIG.MS_RNA_COUNT, this.rnaSynthesized)}/${SIM_CONFIG.MS_RNA_COUNT}`,
      },
      {
        id: 'encapsulate',
        label: 'Lipid Protocells',
        done: m3,
        progressText: m3 ? 'DONE' : `${Math.min(SIM_CONFIG.MS_ENCAPSULATE_COUNT, this.encapsulations)}/${SIM_CONFIG.MS_ENCAPSULATE_COUNT}`,
      },
      {
        id: 'pulsing',
        label: 'Pulsing Core',
        done: m4,
        progressText: m4 ? 'DONE' : this.protocells.length > 0 ? `${Math.round(Math.max(...this.protocells.map((p) => p.energy)))}%` : '0%',
      },
      {
        id: 'replicate',
        label: 'Self-Replication',
        done: m5,
        progressText: m5 ? 'DONE' : `${Math.min(SIM_CONFIG.MS_REPLICATE_COUNT, this.replications)}/${SIM_CONFIG.MS_REPLICATE_COUNT}`,
      },
    ];
  }

  public get milestonesDoneCount(): number {
    return this.milestonesDoneSet.size;
  }

  public step(dt: number): void {
    const safeDt = clamp(dt, 0, 0.1);
    if (this.screen === 'title') {
      this.stepAmbient(safeDt);
      return;
    }
    if (this.screen !== 'playing') return;

    this.elapsed += safeDt;
    if (this.hardenTimer > 0) {
      this.hardenTimer = Math.max(0, this.hardenTimer - safeDt);
    }

    this.recalcChemistry();
    this.stepProtonPumps(safeDt);
    this.stepLipidsAndEncapsulation(safeDt);
    this.stepProtocells(safeDt);
    this.stepSulfur(safeDt);
    this.checkMilestones();
  }

  private stepAmbient(dt: number): void {
    this.elapsed += dt;
    this.recalcChemistry();
    for (const l of this.lipids) {
      l.age += dt;
      l.ny += l.vy * dt * 0.7;
      l.nx += Math.sin(this.elapsed * 1.4 + l.id) * 0.08 * dt;
      if (l.ny > 0.98) {
        l.ny = 0.08;
        l.nx = (Math.sin(this.elapsed * 3.1 + l.id) * 0.35);
      }
    }
    for (const r of this.rnas) {
      r.age += dt;
      r.nx = clamp(r.nx + Math.sin(this.elapsed + r.id) * 0.04 * dt, -0.42, 0.42);
    }
    for (const p of this.protocells) {
      p.age += dt;
      p.pulsePhase += dt * 3.2;
      p.nx = clamp(p.nx + Math.cos(this.elapsed * 0.8 + p.id) * 0.04 * dt, -0.36, 0.36);
    }
  }

  private recalcChemistry(): void {
    // Gentle hydrothermal plume & ocean current drift so valves require periodic tuning
    const ventDrift = Math.sin(this.elapsed * 0.23) * 0.55 + Math.cos(this.elapsed * 0.11) * 0.25;
    const seaDrift = Math.cos(this.elapsed * 0.19) * 0.45;

    this.alkalinePh = clamp(8.3 + this.alkalineValve * 3.1 + ventDrift, 7.6, 11.8);
    // Higher seawater valve brings MORE acidic ancient CO2-rich water (lower pH)
    this.seawaterPh = clamp(7.5 - this.seawaterValve * 2.6 + seaDrift, 4.4, 7.8);
    this.deltaPh = clamp(this.alkalinePh - this.seawaterPh, 0, SIM_CONFIG.MAX_DELTA_PH);

    const inSweetSpot =
      this.deltaPh >= SIM_CONFIG.OPTIMAL_DELTA_MIN &&
      this.deltaPh <= SIM_CONFIG.OPTIMAL_DELTA_MAX;
    this.gradientOptimal = inSweetSpot;

    if (inSweetSpot) {
      this.gradientEfficiency = 1.0;
    } else if (this.deltaPh < SIM_CONFIG.OPTIMAL_DELTA_MIN) {
      this.gradientEfficiency = clamp(this.deltaPh / SIM_CONFIG.OPTIMAL_DELTA_MIN, 0.1, 0.85);
    } else {
      // Over-alkaline / unstable gradient loses efficiency smoothly
      const over = this.deltaPh - SIM_CONFIG.OPTIMAL_DELTA_MAX;
      this.gradientEfficiency = clamp(1.0 - over * 0.45, 0.2, 0.85);
    }
  }

  private stepProtonPumps(dt: number): void {
    if (this.gradientOptimal) {
      this.optimalGradientSeconds += dt;
      this.atp = clamp(this.atp + SIM_CONFIG.ATP_RATE_OPTIMAL * dt, 0, SIM_CONFIG.MAX_ATP);
      this.score += Math.round(dt * 12);
      // Slight natural mineral healing when gradient is optimal & not erupting
      if (this.sulfur.phase !== 'erupting' && this.integrity < 100) {
        this.integrity = clamp(this.integrity + dt * 0.8, 0, 100);
      }
    } else {
      this.atp = clamp(
        this.atp + SIM_CONFIG.ATP_RATE_SUBOPTIMAL * this.gradientEfficiency * dt,
        0,
        SIM_CONFIG.MAX_ATP,
      );
    }

    // RNA Polymerization in Chamber 2 (Mid Pore)
    const rnaMult = this.flowFocus === 'rna' ? 1.55 : this.flowFocus === 'balanced' ? 1.05 : 0.65;
    if (this.rnas.length < SIM_CONFIG.MAX_RNA && this.atp >= 6) {
      this.rnaProgress += SIM_CONFIG.RNA_RATE_BASE * this.gradientEfficiency * rnaMult * dt;
      if (this.rnaProgress >= 1.0) {
        this.rnaProgress -= 1.0;
        const nx = (Math.sin(this.elapsed * 5.7 + this.nextId) * 0.34);
        const ny = 0.34 + (Math.cos(this.elapsed * 3.3 + this.nextId) * 0.08);
        this.rnas.push({
          id: this.nextId++,
          nx,
          ny,
          vx: (Math.sin(this.nextId * 2.1) * 0.06),
          vy: 0.025,
          maturity: 0.4,
          age: 0,
        });
        this.rnaSynthesized += 1;
        this.score += 50;
        this.emit({ type: 'sfx', sfx: 'sfx_rna' });
        this.emit({ type: 'popup', text: 'RNA POLYMERIZED!', color: COLORS.MAGENTA, nx, ny });
      }
    }

    // Update existing RNA strands
    for (const r of this.rnas) {
      r.age += dt;
      r.maturity = clamp(r.maturity + dt * 0.28 * this.gradientEfficiency, 0, 1);
      r.nx += r.vx * dt;
      r.ny += r.vy * dt;
      if (r.nx < -0.38 || r.nx > 0.38) r.vx *= -1;
      if (r.ny > 0.68) r.vy = -Math.abs(r.vy) * 0.5;
      if (r.ny < 0.28) r.vy = Math.abs(r.vy) * 0.6;
    }
  }

  private stepLipidsAndEncapsulation(dt: number): void {
    this.lipidSpawnTimer -= dt;
    if (this.lipidSpawnTimer <= 0 && this.lipids.length < SIM_CONFIG.MAX_LIPIDS) {
      this.lipidSpawnTimer = SIM_CONFIG.LIPID_SPAWN_INTERVAL * (0.85 + (this.nextId % 3) * 0.12);
      const nx = Math.sin(this.elapsed * 4.3 + this.nextId) * 0.36;
      this.lipids.push({
        id: this.nextId++,
        nx,
        ny: 0.08,
        vx: Math.cos(this.nextId * 1.7) * 0.05,
        vy: 0.11 + (this.nextId % 3) * 0.02,
        radius: 0.85 + (this.nextId % 3) * 0.12,
        age: 0,
      });
    }

    const toRemoveLipids = new Set<number>();
    for (const l of this.lipids) {
      l.age += dt;
      l.nx = clamp(l.nx + (l.vx + Math.sin(this.elapsed * 1.9 + l.id) * 0.06) * dt, -0.45, 0.45);
      l.ny += l.vy * dt;

      // Auto-encapsulation when a rising lipid bubble meets a mature RNA strand
      if (this.protocells.length < SIM_CONFIG.MAX_PROTOCELLS) {
        for (const r of this.rnas) {
          if (r.maturity < 0.72) continue;
          const dx = l.nx - r.nx;
          const dy = l.ny - r.ny;
          if (dx * dx + dy * dy < 0.024) {
            this.encapsulate(l, r);
            toRemoveLipids.add(l.id);
            break;
          }
        }
      }

      if (l.ny > 1.04) {
        toRemoveLipids.add(l.id);
      }
    }

    if (toRemoveLipids.size > 0) {
      this.lipids = this.lipids.filter((l) => !toRemoveLipids.has(l.id));
    }
  }

  private encapsulate(lipid: LipidEntity, rna: RnaEntity): void {
    this.rnas = this.rnas.filter((r) => r.id !== rna.id);
    this.lipids = this.lipids.filter((l) => l.id !== lipid.id);

    const cell: ProtocellEntity = {
      id: this.nextId++,
      nx: clamp((lipid.nx + rna.nx) * 0.5, -0.34, 0.34),
      ny: clamp(Math.max(0.58, rna.ny + 0.12), 0.56, 0.86),
      vx: (Math.sin(this.nextId * 2.5) * 0.05),
      vy: 0.02,
      energy: 18,
      pulsing: false,
      pulsePhase: 0,
      replicatedCount: 0,
      age: 0,
    };
    this.protocells.push(cell);
    this.encapsulations += 1;
    this.score += 120;
    this.emit({ type: 'encapsulate', nx: cell.nx, ny: cell.ny });
    this.emit({ type: 'sfx', sfx: 'sfx_encapsulate' });
    this.emit({ type: 'popup', text: 'PROTOCELL ENCAPSULATED!', color: COLORS.TEAL, nx: cell.nx, ny: cell.ny });
  }

  private stepProtocells(dt: number): void {
    const cellMult =
      this.flowFocus === 'protocell' ? 1.6 : this.flowFocus === 'balanced' ? 1.05 : 0.65;
    let anyPulsing = false;
    const readyToAutoReplicate: ProtocellEntity[] = [];

    for (const p of this.protocells) {
      p.age += dt;
      p.nx += p.vx * dt;
      p.ny += p.vy * dt;
      if (p.nx < -0.35 || p.nx > 0.35) p.vx *= -1;
      if (p.ny < 0.58 || p.ny > 0.88) p.vy *= -1;

      const charge = SIM_CONFIG.PROTOCELL_CHARGE_RATE * this.gradientEfficiency * cellMult * dt;
      p.energy = clamp(p.energy + charge, 0, SIM_CONFIG.AUTO_REPLICATE_THRESHOLD);

      const wasPulsing = p.pulsing;
      p.pulsing = p.energy >= SIM_CONFIG.PULSING_THRESHOLD;
      if (p.pulsing) {
        anyPulsing = true;
        p.pulsePhase += dt * 7.5;
        if (!wasPulsing) {
          this.pulsingReached = true;
          this.emit({ type: 'sfx', sfx: 'sfx_pulse' });
          this.emit({ type: 'popup', text: 'CORE PULSING · TAP TO DIVIDE!', color: COLORS.GOLD, nx: p.nx, ny: p.ny });
        }
        if (p.energy >= SIM_CONFIG.AUTO_REPLICATE_THRESHOLD) {
          readyToAutoReplicate.push(p);
        }
      } else {
        p.pulsePhase += dt * 2.0;
      }
    }

    if (anyPulsing) {
      this.pulseSoundTimer -= dt;
      if (this.pulseSoundTimer <= 0) {
        this.pulseSoundTimer = 1.65;
        this.emit({ type: 'sfx', sfx: 'sfx_pulse' });
      }
    }

    for (const cell of readyToAutoReplicate) {
      this.triggerReplication(cell);
    }
  }

  private triggerReplication(cell: ProtocellEntity): void {
    cell.energy = 24;
    cell.pulsing = false;
    cell.replicatedCount += 1;
    this.replications += 1;
    this.score += 300;
    this.atp = clamp(this.atp + 12, 0, SIM_CONFIG.MAX_ATP);

    // Spawn a daughter protocell if below max cap
    if (this.protocells.length < SIM_CONFIG.MAX_PROTOCELLS) {
      this.protocells.push({
        id: this.nextId++,
        nx: clamp(cell.nx + (cell.nx >= 0 ? -0.18 : 0.18), -0.35, 0.35),
        ny: clamp(cell.ny + 0.04, 0.58, 0.88),
        vx: -cell.vx || 0.04,
        vy: -cell.vy || 0.02,
        energy: 22,
        pulsing: false,
        pulsePhase: 0,
        replicatedCount: 0,
        age: 0,
      });
    }

    this.emit({ type: 'replicate_burst', nx: cell.nx, ny: cell.ny });
    this.emit({ type: 'sfx', sfx: 'sfx_replicate' });
    this.emit({ type: 'popup', text: 'SELF-REPLICATION IGNITED!', color: COLORS.GOLD, nx: cell.nx, ny: cell.ny });
  }

  private stepSulfur(dt: number): void {
    if (this.sulfur.phase === 'idle') {
      this.sulfur.cooldown -= dt;
      if (this.sulfur.cooldown <= 0) {
        this.sulfur.phase = 'warning';
        this.sulfur.timer = SIM_CONFIG.SULFUR_WARNING_DURATION;
        this.sulfur.side = this.sulfur.side === 'right' ? 'left' : 'right';
        this.sulfur.deflectedCurrent = false;
        this.emit({ type: 'sfx', sfx: 'sfx_sulfur_warn' });
        this.emit({
          type: 'popup',
          text: '⚠ SULFUR SPIKE INCOMING!',
          color: COLORS.SULFUR,
          nx: this.sulfur.side === 'left' ? -0.52 : 0.52,
          ny: 0.46,
        });
      }
      return;
    }

    this.sulfur.timer -= dt;

    if (this.sulfur.phase === 'warning' && this.sulfur.timer <= 0) {
      this.sulfur.phase = 'erupting';
      this.sulfur.timer = SIM_CONFIG.SULFUR_ERUPT_DURATION;

      if (this.hardenTimer > 0) {
        this.sulfur.deflectedCurrent = true;
        this.spikesDeflected += 1;
        this.score += 180;
        this.atp = clamp(this.atp + 10, 0, SIM_CONFIG.MAX_ATP);
        this.emit({ type: 'sulfur_deflect', nx: 0, ny: 0.48 });
        this.emit({ type: 'sfx', sfx: 'sfx_harden' });
        this.emit({ type: 'popup', text: 'SULFUR DEFLECTED! +10 ATP', color: COLORS.TEAL, nx: 0, ny: 0.56 });
      } else {
        this.integrity = clamp(this.integrity - SIM_CONFIG.SULFUR_DAMAGE, 0, 100);
        // Unhardened protocells lose some charge
        for (const p of this.protocells) {
          p.energy = Math.max(0, p.energy - 22);
          p.pulsing = p.energy >= SIM_CONFIG.PULSING_THRESHOLD;
        }
        this.emit({ type: 'sulfur_hit', nx: 0, ny: 0.48 });
        this.emit({ type: 'sfx', sfx: 'sfx_sulfur_hit' });
        this.emit({
          type: 'popup',
          text: `CORROSION -${SIM_CONFIG.SULFUR_DAMAGE}%`,
          color: COLORS.DANGER,
          nx: 0,
          ny: 0.48,
        });

        if (this.integrity <= 0) {
          this.screen = 'gameover';
        }
      }
      return;
    }

    if (this.sulfur.phase === 'erupting' && this.sulfur.timer <= 0) {
      this.sulfur.phase = 'idle';
      this.sulfur.cooldown =
        SIM_CONFIG.SULFUR_COOLDOWN_MIN +
        ((this.nextId * 1.37) % (SIM_CONFIG.SULFUR_COOLDOWN_MAX - SIM_CONFIG.SULFUR_COOLDOWN_MIN));
    }
  }

  private checkMilestones(): void {
    const unlock = (id: MilestoneId, text: string) => {
      if (this.milestonesDoneSet.has(id)) return;
      this.milestonesDoneSet.add(id);
      this.score += 200;
      this.emit({ type: 'milestone', milestoneId: id });
      this.emit({ type: 'sfx', sfx: 'sfx_milestone' });
      this.emit({ type: 'popup', text: `★ ${text}`, color: COLORS.GOLD, nx: 0, ny: 0.86 });
    };

    if (this.optimalGradientSeconds >= SIM_CONFIG.MS_GRADIENT_SECONDS) {
      unlock('gradient', 'MILESTONE: PROTON GRADIENT!');
    }
    if (this.rnaSynthesized >= SIM_CONFIG.MS_RNA_COUNT) {
      unlock('polymerize', 'MILESTONE: RNA POLYMERIZATION!');
    }
    if (this.encapsulations >= SIM_CONFIG.MS_ENCAPSULATE_COUNT) {
      unlock('encapsulate', 'MILESTONE: LIPID ENCAPSULATION!');
    }
    if (this.pulsingReached) {
      unlock('pulsing', 'MILESTONE: PULSING CORE!');
    }
    if (this.replications >= SIM_CONFIG.MS_REPLICATE_COUNT) {
      unlock('replicate', 'ABIOGENESIS ACHIEVED!');
      if (!this.endlessMode) {
        this.screen = 'victory';
      }
    }
  }

  private emit(ev: SimEvent): void {
    this.events.push(ev);
  }
}
