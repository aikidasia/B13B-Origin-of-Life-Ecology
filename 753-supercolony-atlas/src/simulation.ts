import { ATLAS_HEIGHT, ATLAS_WIDTH, getSectorById } from './maps';
import type {
  AtlasNode,
  ClashParticle,
  EvolutionKey,
  EvolutionsState,
  GameScreen,
  RainFront,
  ScentCorridor,
  SectorDef,
  SimEvent,
} from './types';

export const EVOLUTION_COSTS: Record<EvolutionKey, [number, number, number]> = {
  shift: [45, 85, 135],
  mask: [40, 75, 125],
  resilience: [50, 90, 140],
};

export class AtlasSimulation {
  public sector: SectorDef;
  public screen: GameScreen = 'title';
  public nodes: AtlasNode[] = [];
  public corridors: ScentCorridor[] = [];
  public rainFronts: RainFront[] = [];
  public particles: ClashParticle[] = [];

  public food = 130;
  public foodNetRate = 0;
  public coverage = 0;
  public resistance = 0; // 0..100 native biodiversity lockout
  public activeSkirmishes = 0;
  public score = 0;
  public elapsed = 0;
  public starvationTimer = 0;

  public evolutions: EvolutionsState = { shift: 0, mask: 0, resilience: 0 };

  private rainCooldown = 18;
  private paveCooldown = 28;
  private rainIdSeq = 1;
  private skirmishSfxCooldown = 0;
  private events: SimEvent[] = [];

  constructor(sectorId = 'mediterranean') {
    this.sector = getSectorById(sectorId);
    this.loadSector(sectorId, 'title');
  }

  public loadSector(sectorId: string, nextScreen: GameScreen = 'playing'): void {
    this.sector = getSectorById(sectorId);
    this.screen = nextScreen;
    this.food = this.sector.startingFood;
    this.foodNetRate = 0;
    this.coverage = 0;
    this.resistance = 0;
    this.activeSkirmishes = 0;
    this.score = 0;
    this.elapsed = 0;
    this.starvationTimer = 0;
    this.evolutions = { shift: 0, mask: 0, resilience: 0 };
    this.corridors = [];
    this.rainFronts = [];
    this.particles = [];
    this.rainCooldown = Math.max(14, this.sector.rainInterval * 0.65);
    this.paveCooldown = Math.max(22, this.sector.paveInterval * 0.78);
    this.events = [];

    this.nodes = this.sector.nodes.map((def, i) => ({
      ...def,
      colonized: def.kind === 'hub' ? 1 : 0,
      supply: def.kind === 'hub' ? 1 : 0,
      skirmishIntensity: 0,
      paveWarning: 0,
      pulsePhase: i * 0.85,
      captureFlash: 0,
    }));

    this.recomputeSupplyAndCoverage();
  }

  public drainEvents(): SimEvent[] {
    if (this.events.length === 0) return [];
    const out = this.events;
    this.events = [];
    return out;
  }

  public getMaxTrailRange(): number {
    return this.sector.baseTrailRange * (1 + this.evolutions.mask * 0.19);
  }

  public getEvolutionCost(key: EvolutionKey): number | null {
    const lv = this.evolutions[key];
    if (lv >= 3) return null;
    return EVOLUTION_COSTS[key][lv];
  }

  public evolve(key: EvolutionKey): boolean {
    if (this.screen !== 'playing') return false;
    const cost = this.getEvolutionCost(key);
    if (cost === null || this.food < cost) return false;
    this.food -= cost;
    this.evolutions[key] += 1;
    this.score += 120 * this.evolutions[key];
    const labels: Record<EvolutionKey, string> = {
      shift: 'Cuticular Shift',
      mask: 'Pheromone Masking',
      resilience: 'Trail Resilience',
    };
    this.events.push({
      type: 'evolve',
      message: `${labels[key]} Lv.${this.evolutions[key]} evolved`,
      tone: 'info',
    });
    return true;
  }

  public getNode(id: string): AtlasNode | undefined {
    return this.nodes.find((n) => n.id === id);
  }

  public canConnect(fromId: string, toId: string): { ok: boolean; reason?: string; cost?: number; skirmish?: boolean } {
    if (fromId === toId) return { ok: false, reason: 'Same node' };
    const a = this.getNode(fromId);
    const b = this.getNode(toId);
    if (!a || !b) return { ok: false, reason: 'Missing node' };
    if (a.kind === 'paved' || b.kind === 'paved') return { ok: false, reason: 'Node paved over' };

    const aActive = a.colonized >= 0.99 || a.kind === 'hub';
    const bActive = b.colonized >= 0.99 || b.kind === 'hub';
    if (!aActive && !bActive) return { ok: false, reason: 'Link from colonized node' };

    const exists = this.corridors.some(
      (c) => (c.fromId === fromId && c.toId === toId) || (c.fromId === toId && c.toId === fromId)
    );
    if (exists) return { ok: false, reason: 'Corridor already active' };

    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    if (dist > this.getMaxTrailRange()) return { ok: false, reason: 'Out of scent range' };

    const cost = Math.max(8, Math.round(dist * 0.065 * (1 - this.evolutions.mask * 0.14)));
    if (this.food < cost) return { ok: false, reason: `Need ${cost} food`, cost };

    const skirmish =
      (b.kind === 'native' && b.colonized < 0.99) ||
      (a.kind === 'native' && a.colonized < 0.99);

    return { ok: true, cost, skirmish };
  }

  public connectNodes(fromId: string, toId: string): boolean {
    if (this.screen !== 'playing') return false;
    const check = this.canConnect(fromId, toId);
    if (!check.ok || check.cost === undefined) return false;

    const a = this.getNode(fromId)!;
    const b = this.getNode(toId)!;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);

    this.food = Math.max(0, this.food - check.cost);
    this.corridors.push({
      id: `${fromId}__${toId}`,
      fromId,
      toId,
      length: dist,
      supply: Math.max(a.supply, b.supply) * 0.85,
      integrity: 1,
      skirmishing: Boolean(check.skirmish),
      skirmishPos: b.kind === 'native' ? 0.72 : 0.28,
      pulseOffset: Math.random() * 10,
      age: 0,
    });

    this.recomputeSupplyAndCoverage();
    this.events.push({
      type: 'connect',
      x: (a.x + b.x) * 0.5,
      y: (a.y + b.y) * 0.5,
    });
    return true;
  }

  public severCorridor(corridorId: string): boolean {
    if (this.screen !== 'playing') return false;
    const idx = this.corridors.findIndex((c) => c.id === corridorId);
    if (idx === -1) return false;
    const removed = this.corridors[idx];
    this.corridors.splice(idx, 1);
    const a = this.getNode(removed.fromId);
    const b = this.getNode(removed.toId);
    this.recomputeSupplyAndCoverage();
    this.events.push({
      type: 'disconnect',
      x: a && b ? (a.x + b.x) * 0.5 : ATLAS_WIDTH * 0.5,
      y: a && b ? (a.y + b.y) * 0.5 : ATLAS_HEIGHT * 0.5,
    });
    return true;
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.1);
    // Always animate pulses gently even on title screen for living background
    for (const n of this.nodes) {
      n.pulsePhase += clampedDt * 2.1;
      if (n.captureFlash > 0) n.captureFlash = Math.max(0, n.captureFlash - clampedDt * 1.4);
    }
    for (const c of this.corridors) {
      c.pulseOffset += clampedDt * (1.2 + c.supply * 2.4);
      c.age += clampedDt;
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= clampedDt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    if (this.screen !== 'playing') return;

    this.elapsed += clampedDt;
    if (this.skirmishSfxCooldown > 0) this.skirmishSfxCooldown -= clampedDt;

    this.updateRainFronts(clampedDt);
    this.updateInfrastructurePaving(clampedDt);
    this.recomputeSupplyAndCoverage();
    this.updateEconomyAndColonization(clampedDt);
    this.checkWinLoss(clampedDt);
  }

  private updateRainFronts(dt: number): void {
    this.rainCooldown -= dt;
    if (this.rainCooldown <= 0) {
      const intervalScale = this.sector.endless ? Math.max(0.55, 1 - this.elapsed / 420) : 1;
      this.rainCooldown = this.sector.rainInterval * intervalScale;
      const fromLeft = Math.random() < 0.5;
      const y = 130 + Math.random() * 340;
      const speed = 42 + Math.random() * 18;
      this.rainFronts.push({
        id: this.rainIdSeq++,
        x: fromLeft ? -110 : ATLAS_WIDTH + 110,
        y,
        vx: fromLeft ? speed : -speed,
        vy: (Math.random() - 0.5) * 12,
        radiusX: 135 + Math.random() * 45,
        radiusY: 95 + Math.random() * 35,
        angle: fromLeft ? -0.22 : 0.22,
        life: 0,
        maxLife: 28,
        intensity: 0.85,
      });
      this.events.push({
        type: 'rain_start',
        message: `Seasonal rainfront sweeping from ${fromLeft ? 'west' : 'east'} — trails at risk`,
        tone: 'rain',
      });
    }

    const rainShield = [1.0, 0.52, 0.24, 0.08][this.evolutions.resilience];

    for (let i = this.rainFronts.length - 1; i >= 0; i--) {
      const r = this.rainFronts[i];
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.life += dt;
      if (r.life > r.maxLife || r.x < -260 || r.x > ATLAS_WIDTH + 260) {
        this.rainFronts.splice(i, 1);
      }
    }

    // Apply rain washout to corridors inside rain fronts
    for (let i = this.corridors.length - 1; i >= 0; i--) {
      const c = this.corridors[i];
      const a = this.getNode(c.fromId);
      const b = this.getNode(c.toId);
      if (!a || !b) {
        this.corridors.splice(i, 1);
        continue;
      }
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      let inRain = false;
      for (const r of this.rainFronts) {
        const dx = (mx - r.x) / r.radiusX;
        const dy = (my - r.y) / r.radiusY;
        if (dx * dx + dy * dy <= 1.0) {
          inRain = true;
          break;
        }
      }

      if (inRain) {
        const washRate = 0.24 * rainShield;
        c.integrity = Math.max(0, c.integrity - washRate * dt);
        if (c.integrity <= 0.02) {
          this.corridors.splice(i, 1);
          this.events.push({
            type: 'disconnect',
            x: mx,
            y: my,
            message: 'Rainstorm washed away a scent corridor!',
            tone: 'rain',
          });
        }
      } else {
        // Slowly dry & reinforce intact corridors when supplied
        c.integrity = Math.min(1, c.integrity + (0.08 + c.supply * 0.1) * dt);
      }
    }
  }

  private updateInfrastructurePaving(dt: number): void {
    // Tick down active warnings
    for (const n of this.nodes) {
      if (n.paveWarning > 0 && n.kind !== 'paved') {
        n.paveWarning -= dt;
        if (n.paveWarning <= 0) {
          n.paveWarning = 0;
          n.kind = 'paved';
          n.colonized = 0;
          n.supply = 0;
          n.skirmishIntensity = 0;
          n.yieldFood = 0;
          // Sever all corridors attached to paved node
          this.corridors = this.corridors.filter((c) => c.fromId !== n.id && c.toId !== n.id);
          this.events.push({
            type: 'pave_complete',
            x: n.x,
            y: n.y,
            message: `Urban paving sealed ${n.label} — reroute trails!`,
            tone: 'danger',
          });
        }
      }
    }

    this.paveCooldown -= dt;
    if (this.paveCooldown <= 0) {
      this.paveCooldown = this.sector.paveInterval;
      const candidates = this.nodes.filter(
        (n) => n.paveCandidate && n.kind !== 'paved' && n.kind !== 'hub' && n.paveWarning <= 0
      );
      if (candidates.length > 0) {
        // Prefer a candidate that is currently colonized or near colonized nodes for tactical detour drama
        candidates.sort((a, b) => b.colonized - a.colonized);
        const target = candidates[Math.floor(Math.random() * Math.min(2, candidates.length))];
        target.paveWarning = 10.0;
        this.events.push({
          type: 'pave_warn',
          x: target.x,
          y: target.y,
          message: `Urban paving alert: ${target.label} (10s) — plan detour`,
          tone: 'danger',
        });
      }
    }
  }

  private recomputeSupplyAndCoverage(): void {
    const nodeMap = new Map<string, AtlasNode>();
    for (const n of this.nodes) {
      n.supply = n.kind === 'hub' ? 1 : 0;
      nodeMap.set(n.id, n);
    }

    // Build adjacency list
    const adj = new Map<string, { to: string; corridor: ScentCorridor }[]>();
    for (const c of this.corridors) {
      if (!adj.has(c.fromId)) adj.set(c.fromId, []);
      if (!adj.has(c.toId)) adj.set(c.toId, []);
      adj.get(c.fromId)!.push({ to: c.toId, corridor: c });
      adj.get(c.toId)!.push({ to: c.fromId, corridor: c });
    }

    // Dijkstra-like max-supply propagation from hubs
    const queue: AtlasNode[] = this.nodes.filter((n) => n.kind === 'hub');
    while (queue.length > 0) {
      queue.sort((a, b) => b.supply - a.supply);
      const curr = queue.shift()!;
      const edges = adj.get(curr.id);
      if (!edges) continue;

      const relayBoost = curr.kind === 'nest' && curr.colonized >= 0.99 ? 0.96 : 0.86;
      for (const { to, corridor } of edges) {
        const next = nodeMap.get(to);
        if (!next || next.kind === 'paved') continue;
        const distPenalty = Math.max(0.55, 1 - (corridor.length / 460) * (1 - this.evolutions.mask * 0.14));
        const nextSupply = curr.supply * relayBoost * distPenalty * (0.45 + 0.55 * corridor.integrity);
        if (nextSupply > next.supply + 0.005) {
          next.supply = Math.min(1, nextSupply);
          // Only fully colonized nodes propagate strong supply onward; partially colonized nodes propagate weakly
          if (next.colonized >= 0.99 || next.kind === 'hub') {
            queue.push(next);
          }
        }
      }
    }

    // Update corridor supply strength
    for (const c of this.corridors) {
      const a = nodeMap.get(c.fromId);
      const b = nodeMap.get(c.toId);
      if (!a || !b) continue;
      c.supply = Math.max(a.supply, b.supply) * (0.5 + 0.5 * c.integrity);
    }

    // Compute coverage % across non-paved nodes
    let totalWeight = 0;
    let coveredWeight = 0;
    for (const n of this.nodes) {
      if (n.kind === 'paved') continue;
      totalWeight += n.coverageWeight;
      coveredWeight += n.coverageWeight * n.colonized;
    }
    this.coverage = totalWeight > 0 ? Math.min(100, (coveredWeight / totalWeight) * 100) : 0;
  }

  private updateEconomyAndColonization(dt: number): void {
    const shiftMitigation = [1.0, 0.65, 0.38, 0.18][this.evolutions.shift];
    const upkeepDiscount = 1 - this.evolutions.mask * 0.18;

    let income = 0;
    let upkeep = 0;
    let skirmishDrain = 0;
    let skirmishCount = 0;

    // Count protein bonus for colonization speed
    const proteinNodes = this.nodes.filter((n) => n.kind === 'protein' && n.colonized >= 0.99 && n.supply > 0.15).length;
    const proteinBoost = 1 + proteinNodes * 0.12;

    // Node income & colonization progress
    for (const n of this.nodes) {
      if (n.kind === 'paved') continue;
      n.skirmishIntensity = 0;

      if (n.colonized >= 0.99) {
        if (n.supply > 0.08) {
          income += n.yieldFood * (0.45 + 0.55 * n.supply);
        } else if (n.kind !== 'hub') {
          // Cut off from supply — slowly decays
          n.colonized = Math.max(0.25, n.colonized - 0.045 * dt);
        }
      } else if (n.supply > 0.08) {
        // Colonizing in progress
        const isNative = n.kind === 'native';
        const effectiveDefense = isNative ? n.defenseStrength * shiftMitigation : 0;
        const speed = (0.14 * n.supply * proteinBoost) / (1 + effectiveDefense * 2.2);
        n.colonized = Math.min(1, n.colonized + speed * dt);

        if (isNative) {
          n.skirmishIntensity = Math.min(1, effectiveDefense * 1.15);
          skirmishDrain += (2.4 + n.defenseStrength * 3.8) * shiftMitigation;
          skirmishCount += 1;
        }

        if (n.colonized >= 0.99) {
          n.colonized = 1;
          n.captureFlash = 1;
          this.score += isNative ? 250 : 120;
          this.events.push({
            type: 'capture',
            x: n.x,
            y: n.y,
            message: isNative ? `${n.label} assimilated into supercolony!` : `${n.label} linked to network`,
            tone: 'info',
          });
        }
      }
    }

    // Corridor upkeep & active border skirmish markers
    for (const c of this.corridors) {
      const a = this.getNode(c.fromId);
      const b = this.getNode(c.toId);
      if (!a || !b) continue;

      const hasRelay = (a.kind === 'nest' && a.colonized >= 0.99) || (b.kind === 'nest' && b.colonized >= 0.99);
      const relayFactor = hasRelay ? 0.65 : 1.0;
      upkeep += (c.length / 260) * 0.95 * upkeepDiscount * relayFactor;

      const contested =
        (b.kind === 'native' && b.colonized < 0.99 && b.supply > 0.08) ||
        (a.kind === 'native' && a.colonized < 0.99 && a.supply > 0.08);
      c.skirmishing = contested;

      if (contested) {
        c.skirmishPos = b.kind === 'native' ? 0.74 : 0.26;
        if (Math.random() < dt * 4.5) {
          const px = a.x + (b.x - a.x) * c.skirmishPos + (Math.random() - 0.5) * 14;
          const py = a.y + (b.y - a.y) * c.skirmishPos + (Math.random() - 0.5) * 14;
          this.particles.push({
            x: px,
            y: py,
            life: 0.45,
            maxLife: 0.45,
            color: '#ff5d52',
            radius: 7 + Math.random() * 6,
          });
        }
        if (this.skirmishSfxCooldown <= 0) {
          this.skirmishSfxCooldown = 1.65;
          this.events.push({ type: 'skirmish', x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 });
        }
      }
    }

    this.activeSkirmishes = skirmishCount;
    this.foodNetRate = income - upkeep - skirmishDrain;
    this.food = Math.max(0, Math.min(999, this.food + this.foodNetRate * dt));

    // Native biodiversity resistance rises slowly over time and faster during unmitigated skirmishes
    const baseResistRate = this.sector.endless ? 0.14 : 0.11;
    const skirmishResist = skirmishCount * 0.52 * shiftMitigation;
    const cooling = skirmishCount === 0 && this.coverage > 40 ? 0.05 : 0;
    this.resistance = Math.max(0, Math.min(100, this.resistance + (baseResistRate + skirmishResist - cooling) * dt));

    // Passive score trickle from coverage
    this.score += this.coverage * 0.08 * dt;
  }

  private checkWinLoss(dt: number): void {
    if (this.food <= 0.1) {
      this.starvationTimer += dt;
      if (this.starvationTimer >= 3.5) {
        this.screen = 'gameover';
        this.events.push({
          type: 'gameover',
          message: 'Food reserves collapsed — supercolony fragmented.',
          tone: 'danger',
        });
        return;
      }
    } else {
      this.starvationTimer = Math.max(0, this.starvationTimer - dt * 2);
    }

    if (this.resistance >= 100) {
      this.screen = 'gameover';
      this.events.push({
        type: 'gameover',
        message: 'Native biodiversity defenses sealed the remaining corridors.',
        tone: 'danger',
      });
      return;
    }

    if (!this.sector.endless && this.coverage >= this.sector.targetCoverage) {
      this.screen = 'victory';
      this.score += Math.round(this.food * 3 + (100 - this.resistance) * 6);
      this.events.push({
        type: 'victory',
        message: `Mega-colony unity achieved at ${Math.round(this.coverage)}% coverage!`,
        tone: 'info',
      });
    }
  }
}
