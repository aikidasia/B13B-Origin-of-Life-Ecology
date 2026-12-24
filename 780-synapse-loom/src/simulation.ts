import { LEVELS, MODALITY_COLORS, MODULE_COLORS } from './levels';
import {
  FeedbackRing,
  LevelDef,
  LoopCluster,
  Modality,
  ModuleKind,
  NodeEntity,
  Particle,
  SignalPulse,
  WireEntity,
} from './types';

export interface SimulationCallbacks {
  onFeedbackLoopFormed?: (count: number) => void;
  onPulseArriveCore?: (stabilized: boolean, amplified: boolean) => void;
  onLevelComplete?: (level: LevelDef) => void;
  onTopologyChanged?: () => void;
}

const ALL_MODALITIES: Modality[] = ['color', 'shape', 'motion'];

export class LoomSimulation {
  level: LevelDef = LEVELS[0];
  nodes: NodeEntity[] = [];
  wires: WireEntity[] = [];
  pulses: SignalPulse[] = [];
  rings: FeedbackRing[] = [];
  particles: Particle[] = [];
  loopClusters: LoopCluster[] = [];

  elapsed = 0;
  levelComplete = false;
  isAttractMode = false;
  score = 0;

  private nextNodeUid = 1;
  private nextWireUid = 1;
  private nextPulseUid = 1;
  private ringEmitTimer = 0;
  private prevLoopCount = 0;
  private callbacks: SimulationCallbacks;

  constructor(callbacks: SimulationCallbacks = {}) {
    this.callbacks = callbacks;
  }

  loadLevel(levelIndex: number): void {
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
    this.level = LEVELS[clamped];
    this.isAttractMode = false;
    this.levelComplete = false;
    this.nodes = [];
    this.wires = [];
    this.pulses = [];
    this.rings = [];
    this.particles = [];
    this.loopClusters = [];
    this.prevLoopCount = 0;
    this.ringEmitTimer = 0;

    for (const preset of this.level.presetNodes) {
      this.nodes.push(this.createNode(preset.id, preset.kind, preset.col, preset.row, !this.level.isSandbox, preset.modality, preset.label));
    }
    this.recomputeFeedbackLoops(false);
    this.callbacks.onTopologyChanged?.();
  }

  loadAttractDemo(): void {
    // Living pre-wired Red Apple feedback network behind the title screen
    this.level = LEVELS[3];
    this.isAttractMode = true;
    this.levelComplete = false;
    this.nodes = [];
    this.wires = [];
    this.pulses = [];
    this.rings = [];
    this.particles = [];
    this.loopClusters = [];
    this.prevLoopCount = 0;

    for (const preset of this.level.presetNodes) {
      this.nodes.push(this.createNode(preset.id, preset.kind, preset.col, preset.row, true, preset.modality, preset.label));
    }
    const mem = this.createNode('demo-mem', 'memory', 4, 3, false);
    const att = this.createNode('demo-att', 'attention', 4, 1, false);
    this.nodes.push(mem, att);

    this.addWireInternal('s-color', 'demo-mem');
    this.addWireInternal('s-shape', 'demo-mem');
    this.addWireInternal('demo-mem', 's-color');
    this.addWireInternal('demo-mem', 's-shape');
    this.addWireInternal('demo-mem', 'demo-att');
    this.addWireInternal('demo-att', 'core-1');

    this.recomputeFeedbackLoops(false);
    // Pre-warm a bit so rings and pulses are visible immediately on frame 1
    for (let i = 0; i < 45; i++) {
      this.step(1 / 30);
    }
  }

  private createNode(
    id: string,
    kind: ModuleKind,
    col: number,
    row: number,
    fixed: boolean,
    modality?: Modality,
    label?: string
  ): NodeEntity {
    return {
      id,
      kind,
      col,
      row,
      fixed,
      modality,
      label,
      inFeedbackLoop: false,
      emitTimer: kind === 'sensory' ? 0.35 + Math.random() * 0.35 : 0,
      pulseGlow: 0,
      recentModalities: { color: 0, shape: 0, motion: 0 },
      recentStabilized: 0,
      recentClarity: 1,
      clarityTimer: 0,
      coherence: 0,
      satisfiedModalities: [],
      satisfiedStabilized: false,
      satisfiedAmplified: false,
    };
  }

  isCellBlocked(col: number, row: number): boolean {
    if (col < 0 || row < 0 || col >= this.level.cols || row >= this.level.rows) return true;
    return this.level.blockedCells.some((c) => c.col === col && c.row === row);
  }

  getNodeAt(col: number, row: number): NodeEntity | undefined {
    return this.nodes.find((n) => n.col === col && n.row === row);
  }

  getNodeById(id: string): NodeEntity | undefined {
    return this.nodes.find((n) => n.id === id);
  }

  getRemainingCount(kind: 'memory' | 'attention' | 'relay'): number {
    if (this.level.isSandbox) return 99;
    const placed = this.nodes.filter((n) => !n.fixed && n.kind === kind).length;
    return Math.max(0, this.level.inventory[kind] - placed);
  }

  placeNode(kind: ModuleKind, col: number, row: number, modality?: Modality): NodeEntity | null {
    if (this.isCellBlocked(col, row)) return null;
    if (this.getNodeAt(col, row)) return null;

    if (!this.level.isSandbox) {
      if (kind === 'memory' || kind === 'attention' || kind === 'relay') {
        if (this.getRemainingCount(kind) <= 0) return null;
      } else {
        return null;
      }
    }

    const id = `n-${this.nextNodeUid++}`;
    const label =
      kind === 'sensory'
        ? modality === 'shape'
          ? 'Shape'
          : modality === 'motion'
            ? 'Motion'
            : 'Color'
        : kind === 'core'
          ? 'Awareness Core'
          : undefined;
    const node = this.createNode(id, kind, col, row, false, modality, label);
    node.pulseGlow = 1;
    this.nodes.push(node);
    this.recomputeFeedbackLoops(true);
    this.callbacks.onTopologyChanged?.();
    return node;
  }

  removeNode(nodeId: string): boolean {
    const idx = this.nodes.findIndex((n) => n.id === nodeId);
    if (idx === -1) return false;
    if (this.nodes[idx].fixed && !this.level.isSandbox) return false;

    this.nodes.splice(idx, 1);
    const removedWireIds = new Set(
      this.wires.filter((w) => w.fromId === nodeId || w.toId === nodeId).map((w) => w.id)
    );
    this.wires = this.wires.filter((w) => !removedWireIds.has(w.id));
    this.pulses = this.pulses.filter((p) => !removedWireIds.has(p.wireId));

    this.recomputeFeedbackLoops(false);
    this.callbacks.onTopologyChanged?.();
    return true;
  }

  private addWireInternal(fromId: string, toId: string): WireEntity | null {
    if (fromId === toId) return null;
    const from = this.getNodeById(fromId);
    const to = this.getNodeById(toId);
    if (!from || !to) return null;
    // Prevent duplicate directed wire
    if (this.wires.some((w) => w.fromId === fromId && w.toId === toId)) return null;
    // Awareness cores are terminal sinks (unless sandbox allows anything, still cleaner as sink)
    if (from.kind === 'core' && !this.level.isSandbox) return null;

    const wire: WireEntity = {
      id: `w-${this.nextWireUid++}`,
      fromId,
      toId,
      inFeedbackLoop: false,
      cooldown: 0,
      activity: 0.7,
    };
    this.wires.push(wire);
    return wire;
  }

  connectNodes(fromId: string, toId: string): WireEntity | null {
    const wire = this.addWireInternal(fromId, toId);
    if (!wire) return null;
    this.recomputeFeedbackLoops(true);
    this.callbacks.onTopologyChanged?.();
    return wire;
  }

  removeWire(wireId: string): boolean {
    const idx = this.wires.findIndex((w) => w.id === wireId);
    if (idx === -1) return false;
    this.wires.splice(idx, 1);
    this.pulses = this.pulses.filter((p) => p.wireId !== wireId);
    this.recomputeFeedbackLoops(false);
    this.callbacks.onTopologyChanged?.();
    return true;
  }

  clearUserEdits(): void {
    if (this.level.isSandbox) {
      this.loadLevel(this.level.index);
      return;
    }
    this.nodes = this.nodes.filter((n) => n.fixed);
    this.wires = [];
    this.pulses = [];
    this.rings = [];
    this.loopClusters = [];
    this.levelComplete = false;
    this.prevLoopCount = 0;
    for (const n of this.nodes) {
      n.inFeedbackLoop = false;
      n.coherence = 0;
      n.recentModalities = { color: 0, shape: 0, motion: 0 };
      n.recentStabilized = 0;
      n.recentClarity = 1;
      n.clarityTimer = 0;
      n.satisfiedModalities = [];
      n.satisfiedStabilized = false;
      n.satisfiedAmplified = false;
    }
    this.callbacks.onTopologyChanged?.();
  }

  private recomputeFeedbackLoops(triggerSound: boolean): void {
    // Build adjacency
    const adj = new Map<string, string[]>();
    const rev = new Map<string, string[]>();
    for (const n of this.nodes) {
      adj.set(n.id, []);
      rev.set(n.id, []);
      n.inFeedbackLoop = false;
    }
    for (const w of this.wires) {
      w.inFeedbackLoop = false;
      adj.get(w.fromId)?.push(w.toId);
      rev.get(w.toId)?.push(w.fromId);
    }

    const bfs = (start: string, graph: Map<string, string[]>): Set<string> => {
      const visited = new Set<string>();
      const q: string[] = [...(graph.get(start) ?? [])];
      while (q.length > 0) {
        const cur = q.shift()!;
        if (visited.has(cur)) continue;
        visited.add(cur);
        for (const nxt of graph.get(cur) ?? []) {
          if (!visited.has(nxt)) q.push(nxt);
        }
      }
      return visited;
    };

    const memoryNodes = this.nodes.filter((n) => n.kind === 'memory');
    const seenClusterKeys = new Set<string>();
    const clusters: LoopCluster[] = [];

    for (const mem of memoryNodes) {
      const forward = bfs(mem.id, adj);
      if (!forward.has(mem.id)) continue; // mem is not on any directed cycle
      const backward = bfs(mem.id, rev);
      const sccIds: string[] = [];
      for (const id of forward) {
        if (backward.has(id)) sccIds.push(id);
      }
      sccIds.sort();
      const key = sccIds.join('|');
      if (seenClusterKeys.has(key)) continue;
      seenClusterKeys.add(key);

      const sccSet = new Set(sccIds);
      let sumCol = 0;
      let sumRow = 0;
      for (const id of sccIds) {
        const node = this.getNodeById(id);
        if (node) {
          node.inFeedbackLoop = true;
          sumCol += node.col;
          sumRow += node.row;
        }
      }
      for (const w of this.wires) {
        if (sccSet.has(w.fromId) && sccSet.has(w.toId)) {
          w.inFeedbackLoop = true;
        }
      }

      const colCenter = sumCol / sccIds.length;
      const rowCenter = sumRow / sccIds.length;
      let maxDist = 0.85;
      for (const id of sccIds) {
        const node = this.getNodeById(id);
        if (node) {
          const d = Math.hypot(node.col - colCenter, node.row - rowCenter);
          if (d + 0.65 > maxDist) maxDist = d + 0.65;
        }
      }

      clusters.push({
        nodeIds: sccIds,
        colCenter,
        rowCenter,
        radiusCells: maxDist,
        phase: Math.random() * Math.PI * 2,
        color: MODULE_COLORS.memory,
      });
    }

    this.loopClusters = clusters;
    if (triggerSound && clusters.length > this.prevLoopCount) {
      this.callbacks.onFeedbackLoopFormed?.(clusters.length);
    }
    this.prevLoopCount = clusters.length;
  }

  getPrimaryCore(): NodeEntity | undefined {
    return this.nodes.find((n) => n.kind === 'core');
  }

  getActiveCoherence(): number {
    const cores = this.nodes.filter((n) => n.kind === 'core');
    if (cores.length === 0) return 0;
    const sum = cores.reduce((acc, c) => acc + c.coherence, 0);
    return Math.round(sum / cores.length);
  }

  step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.elapsed += clampedDt;

    // 1. Decay timers on nodes & emit sensory pulses
    for (const node of this.nodes) {
      node.pulseGlow = Math.max(0, node.pulseGlow - clampedDt * 1.9);
      for (const m of ALL_MODALITIES) {
        node.recentModalities[m] = Math.max(0, node.recentModalities[m] - clampedDt);
      }
      node.recentStabilized = Math.max(0, node.recentStabilized - clampedDt);
      node.clarityTimer = Math.max(0, node.clarityTimer - clampedDt);
      if (node.clarityTimer <= 0) {
        node.recentClarity = 1;
      }

      if (node.kind === 'sensory' && node.modality) {
        node.emitTimer -= clampedDt;
        if (node.emitTimer <= 0) {
          node.emitTimer = 1.08;
          node.pulseGlow = 1;
          const outWires = this.wires.filter((w) => w.fromId === node.id);
          const stabilized = node.inFeedbackLoop || node.recentStabilized > 0;
          for (const w of outWires) {
            this.spawnPulse(w, [node.modality], stabilized, 1);
          }
        }
      }
    }

    // 2. Wire cooldowns & glow decay
    for (const w of this.wires) {
      w.cooldown = Math.max(0, w.cooldown - clampedDt);
      w.activity = Math.max(0, w.activity - clampedDt * 0.9);
    }

    // 3. Advance signal pulses
    const arrived: SignalPulse[] = [];
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.progress += p.speed * clampedDt;
      if (p.progress >= 1) {
        arrived.push(p);
        this.pulses.splice(i, 1);
      }
    }

    for (const pulse of arrived) {
      const wire = this.wires.find((w) => w.id === pulse.wireId);
      if (!wire) continue;
      const target = this.getNodeById(wire.toId);
      if (!target) continue;
      this.handlePulseArrival(target, pulse);
    }

    // 4. Update Awareness Cores coherence
    for (const core of this.nodes) {
      if (core.kind !== 'core') continue;
      const goal = this.level.goal;
      const activeMods = ALL_MODALITIES.filter((m) => core.recentModalities[m] > 0);
      core.satisfiedModalities = activeMods;
      core.satisfiedStabilized = core.recentStabilized > 0;
      core.satisfiedAmplified = core.recentClarity >= 2;

      const matchedMods = goal.modalities.filter((m) => activeMods.includes(m)).length;
      const modRatio = goal.modalities.length > 0 ? matchedMods / goal.modalities.length : 1;

      const stabOk = !goal.requireStabilized || core.satisfiedStabilized;
      const ampOk = !goal.requireAmplified || core.satisfiedAmplified;

      let targetCoherence = 0;
      if (modRatio > 0) {
        if (stabOk && ampOk && matchedMods === goal.modalities.length) {
          targetCoherence = 100;
        } else {
          // Partial progress shows up clearly so player sees immediate feedback
          const bonusStab = goal.requireStabilized ? (stabOk ? 0.2 : 0) : 0;
          const bonusAmp = goal.requireAmplified ? (ampOk ? 0.2 : 0) : 0;
          const modWeight = 1 - (goal.requireStabilized ? 0.2 : 0) - (goal.requireAmplified ? 0.2 : 0);
          targetCoherence = Math.min(78, Math.round((modRatio * modWeight + bonusStab + bonusAmp) * 100));
        }
      }

      if (core.coherence < targetCoherence) {
        core.coherence = Math.min(targetCoherence, core.coherence + clampedDt * 34);
      } else if (core.coherence > targetCoherence) {
        core.coherence = Math.max(targetCoherence, core.coherence - clampedDt * 18);
      }

      if (
        !this.isAttractMode &&
        !this.level.isSandbox &&
        !this.levelComplete &&
        core.coherence >= goal.targetCoherence
      ) {
        this.levelComplete = true;
        this.score += 100 * (this.level.index + 1);
        this.callbacks.onLevelComplete?.(this.level);
      }
    }

    // 5. Emit ambient neural-feedback rings around active feedback loops
    this.ringEmitTimer -= clampedDt;
    if (this.ringEmitTimer <= 0) {
      this.ringEmitTimer = 1.15;
      for (const cluster of this.loopClusters) {
        this.rings.push({
          x: cluster.colCenter,
          y: cluster.rowCenter,
          radius: Math.max(0.4, cluster.radiusCells * 0.55),
          maxRadius: cluster.radiusCells + 1.15,
          alpha: 0.72,
          color: MODULE_COLORS.memory,
          lineWidth: 2.2,
        });
      }
      for (const core of this.nodes) {
        if (core.kind === 'core' && core.coherence > 35) {
          this.rings.push({
            x: core.col,
            y: core.row,
            radius: 0.45,
            maxRadius: 1.5 + (core.coherence / 100) * 1.1,
            alpha: 0.55 + (core.coherence / 100) * 0.3,
            color: core.coherence >= 99 ? '#5ef2c2' : '#ffd97d',
            lineWidth: 2.4,
          });
        }
      }
    }

    // 6. Animate rings & particles (in grid coordinates for rings, grid coordinates for particles)
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += clampedDt * 0.95;
      const t = r.radius / Math.max(0.1, r.maxRadius);
      r.alpha = Math.max(0, (1 - t) * 0.75);
      if (r.radius >= r.maxRadius || r.alpha <= 0.01) {
        this.rings.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * clampedDt;
      pt.y += pt.vy * clampedDt;
      pt.life -= clampedDt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  private handlePulseArrival(target: NodeEntity, pulse: SignalPulse): void {
    target.pulseGlow = 1;

    // Record incoming modalities
    const holdWindow = target.kind === 'memory' ? 3.2 : target.kind === 'core' ? 3.2 : 2.3;
    for (const m of pulse.modalities) {
      target.recentModalities[m] = Math.max(target.recentModalities[m], holdWindow);
    }

    const isStab = pulse.stabilized || target.inFeedbackLoop;
    if (isStab) {
      target.recentStabilized = Math.max(target.recentStabilized, 3.2);
    }

    const incomingClarity = target.kind === 'attention' ? Math.min(3, pulse.clarity + 1) : pulse.clarity;
    if (incomingClarity >= target.recentClarity) {
      target.recentClarity = incomingClarity;
      target.clarityTimer = 2.8;
    }

    // Spawn subtle arrival sparkles (in grid coordinates)
    const sparkleColor =
      target.kind === 'attention'
        ? MODULE_COLORS.attention
        : target.kind === 'memory'
          ? MODULE_COLORS.memory
          : pulse.modalities.length === 1
            ? MODALITY_COLORS[pulse.modalities[0]]
            : '#e8dcff';
    this.spawnParticles(target.col, target.row, sparkleColor, target.kind === 'core' ? 6 : 3);

    if (target.kind === 'core') {
      if (!this.isAttractMode) {
        this.callbacks.onPulseArriveCore?.(isStab, incomingClarity >= 2);
      }
      return;
    }

    if (target.kind === 'sensory') {
      // Top-down predictive feedback stabilizes this sensory emitter
      if (pulse.stabilized || target.inFeedbackLoop) {
        target.recentStabilized = 3.6;
      }
      return;
    }

    // Forward merged signal along outgoing wires
    const combinedModalities = ALL_MODALITIES.filter((m) => target.recentModalities[m] > 0);
    if (combinedModalities.length === 0) return;

    const outStabilized = target.inFeedbackLoop || target.recentStabilized > 0;
    const outClarity =
      target.kind === 'attention'
        ? Math.min(3, Math.max(2, target.recentClarity))
        : target.recentClarity;

    const outWires = this.wires.filter((w) => w.fromId === target.id);
    for (const w of outWires) {
      if (w.cooldown > 0) continue;
      w.cooldown = w.inFeedbackLoop ? 0.82 : 0.48;
      this.spawnPulse(w, combinedModalities, outStabilized, outClarity);
    }
  }

  private spawnPulse(
    wire: WireEntity,
    modalities: Modality[],
    stabilized: boolean,
    clarity: number
  ): void {
    if (this.pulses.length > 140) return;
    wire.activity = 1;
    this.pulses.push({
      id: this.nextPulseUid++,
      wireId: wire.id,
      progress: 0,
      speed: clarity >= 2 ? 1.18 : 0.92,
      modalities: [...modalities],
      stabilized,
      clarity,
    });
  }

  spawnParticles(col: number, row: number, color: string, count: number): void {
    if (this.particles.length > 180) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.35 + Math.random() * 0.95;
      this.particles.push({
        x: col,
        y: row,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 2.2 + Math.random() * 2.5,
        color,
      });
    }
  }
}
