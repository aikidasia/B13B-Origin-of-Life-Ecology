import type {
  FlowParticle,
  GameMode,
  GridEdge,
  GridNode,
  LevelConfig,
  NodeKind,
  SimMetrics,
  SimParams,
  ToolBudget,
  ToolType,
} from './types';
import { LEVELS } from './levels';

const GRID_SIZE = 27; // 27x27 grid clipped to circular petri dish (~540 nodes)
const DISH_CLIP_RADIUS = 0.90;
const MAX_D = 2.4;
const ACTIVE_EDGE_D = 0.075;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

// Deterministic hash for subtle organic node jitter
function hash2(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-8) return Math.hypot(px - x1, py - y1);
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export interface SimCallbacks {
  onColonize?: (node: GridNode) => void;
  onVictory?: (metrics: SimMetrics) => void;
  onTimeUp?: (metrics: SimMetrics) => void;
}

export class PhysarumSimulation {
  public mode: GameMode = 'tokyo';
  public config: LevelConfig = LEVELS.tokyo;
  public nodes: GridNode[] = [];
  public edges: GridEdge[] = [];
  public adj: Array<Array<{ to: number; edgeIdx: number }>> = [];
  public particles: FlowParticle[] = [];

  public params: SimParams = {
    reinforcement: 1.45,
    decay: 0.58,
    speed: 1,
    dormant: false,
  };

  public budget: ToolBudget = { oat: 6, hazard: 10, inhibitor: 6 };
  public metrics: SimMetrics = {
    connectedTargets: 1,
    totalTargets: 10,
    flowScore: 0,
    efficiency: 0,
    activeLength: 0,
    optimalLength: 1,
    elapsedTime: 0,
    timeRemaining: 120,
    victoryHold: 0,
    won: false,
    lost: false,
  };

  public simTime = 0;
  public pulseVisualTime = 0;
  public dormantNutrientHint = false;

  private sourceCycleIdx = 0;
  private stepAccum = 0;
  private metricTimer = 0;
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.loadLevel('tokyo');
  }

  public loadLevel(mode: GameMode): void {
    this.mode = mode;
    this.config = LEVELS[mode];
    this.params.reinforcement = this.config.defaultReinforcement;
    this.params.decay = this.config.defaultDecay;
    this.params.dormant = false;
    this.budget = { ...this.config.budget };
    this.simTime = 0;
    this.stepAccum = 0;
    this.metricTimer = 0;
    this.sourceCycleIdx = 0;
    this.dormantNutrientHint = false;

    this.buildGrid();
    this.applyLevelPlacements();
    this.recomputeChemicalField();
    this.seedInitialColony();
    this.initParticles();

    const optLen = this.computeOptimalTargetLength();
    this.metrics = {
      connectedTargets: this.countSeedTargets(),
      totalTargets: this.countTotalTargets(),
      flowScore: 0,
      efficiency: 0,
      activeLength: 0,
      optimalLength: optLen,
      elapsedTime: 0,
      timeRemaining: this.config.timeLimit,
      victoryHold: 0,
      won: false,
      lost: false,
    };
    this.updateMetrics(0);
  }

  private buildGrid(): void {
    this.nodes = [];
    this.edges = [];
    this.adj = [];

    const step = (DISH_CLIP_RADIUS * 2) / (GRID_SIZE - 1);
    const idMap: number[][] = Array.from({ length: GRID_SIZE }, () =>
      new Array(GRID_SIZE).fill(-1),
    );

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const baseX = -DISH_CLIP_RADIUS + c * step;
        const baseY = -DISH_CLIP_RADIUS + r * step;
        const dist = Math.hypot(baseX, baseY);
        if (dist > DISH_CLIP_RADIUS + 0.01) continue;

        // Slight organic jitter so veins look biological rather than rigid
        const jitterScale = dist < DISH_CLIP_RADIUS - step ? step * 0.22 : step * 0.06;
        const jx = (hash2(c, r) - 0.5) * 2 * jitterScale;
        const jy = (hash2(r + 31, c + 17) - 0.5) * 2 * jitterScale;

        const id = this.nodes.length;
        idMap[r][c] = id;
        this.nodes.push({
          id,
          col: c,
          row: r,
          x: baseX + jx,
          y: baseY + jy,
          kind: 'empty',
          fixed: false,
          isTarget: false,
          isSeed: false,
          cityName: '',
          colonized: false,
          presence: 0,
          chem: 0,
          pressure: 0,
          pulsePhase: hash2(c * 3, r * 5) * Math.PI * 2,
        });
        this.adj.push([]);
      }
    }

    // 8-connected organic mesh
    const dirs = [
      [1, 0],
      [0, 1],
      [1, 1],
      [1, -1],
    ];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const a = idMap[r][c];
        if (a === -1) continue;
        for (const [dc, dr] of dirs) {
          const nc = c + dc;
          const nr = r + dr;
          if (nc < 0 || nc >= GRID_SIZE || nr < 0 || nr >= GRID_SIZE) continue;
          const b = idMap[nr][nc];
          if (b === -1) continue;
          const na = this.nodes[a];
          const nb = this.nodes[b];
          const baseLen = Math.hypot(nb.x - na.x, nb.y - na.y);
          const edgeIdx = this.edges.length;
          this.edges.push({
            id: edgeIdx,
            a,
            b,
            baseLen,
            D: 0,
            Q: 0,
            dir: 1,
            chemAvg: 0,
          });
          this.adj[a].push({ to: b, edgeIdx });
          this.adj[b].push({ to: a, edgeIdx });
        }
      }
    }
  }

  private applyLevelPlacements(): void {
    // 1. Apply hazard barrier lines first
    if (this.config.hazardLines) {
      for (const line of this.config.hazardLines) {
        const rad = line.radius ?? 0.07;
        for (const node of this.nodes) {
          if (distToSegment(node.x, node.y, line.x1, line.y1, line.x2, line.y2) <= rad) {
            node.kind = 'hazard';
            node.fixed = true;
          }
        }
      }
    }

    // 2. Apply preset oat cities & inhibitors (overriding any hazard if overlapping)
    for (const p of this.config.placements) {
      const nearest = this.findNearestNode(p.x, p.y, 0.2);
      if (!nearest) continue;
      nearest.kind = p.kind;
      nearest.fixed = true;
      nearest.isTarget = Boolean(p.isTarget);
      nearest.isSeed = Boolean(p.isSeed);
      nearest.cityName = p.cityName ?? '';
      // Clear immediate neighbors of fixed oat flakes if they were hazard walls
      if (p.kind === 'oat') {
        for (const nb of this.adj[nearest.id]) {
          const nn = this.nodes[nb.to];
          if (nn.kind === 'hazard' && Math.hypot(nn.x - nearest.x, nn.y - nearest.y) < 0.08) {
            nn.kind = 'empty';
            nn.fixed = false;
          }
        }
      }
    }
  }

  private seedInitialColony(): void {
    let hasSeed = false;
    for (const node of this.nodes) {
      if (node.isSeed) {
        hasSeed = true;
        node.colonized = true;
        node.presence = 1.0;
        for (const nb of this.adj[node.id]) {
          const target = this.nodes[nb.to];
          if (target.kind !== 'hazard') {
            this.edges[nb.edgeIdx].D = 0.55;
            target.presence = Math.max(target.presence, 0.55);
          }
        }
      }
    }
    if (!hasSeed && this.nodes.length > 0) {
      const center = this.findNearestNode(0, 0, 0.3);
      if (center) {
        center.kind = 'oat';
        center.isSeed = true;
        center.colonized = true;
        center.presence = 1.0;
      }
    }
  }

  private initParticles(): void {
    this.particles = [];
    const count = 90;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        edgeIdx: -1,
        t: Math.random(),
        speed: 0.6 + Math.random() * 0.9,
        size: 1.5 + Math.random() * 1.6,
      });
    }
  }

  public findNearestNode(nx: number, ny: number, maxDist = 0.11): GridNode | null {
    let best: GridNode | null = null;
    let bestD = maxDist;
    for (const node of this.nodes) {
      const d = Math.hypot(node.x - nx, node.y - ny);
      if (d < bestD) {
        bestD = d;
        best = node;
      }
    }
    return best;
  }

  public applyToolAt(nx: number, ny: number, tool: ToolType): { changed: boolean; kind?: NodeKind } {
    const node = this.findNearestNode(nx, ny, 0.11);
    if (!node) return { changed: false };
    if (node.fixed) return { changed: false };

    if (tool === 'erase') {
      if (node.kind === 'empty') return { changed: false };
      const prev = node.kind;
      // Refund budget if finite
      if (prev === 'oat' && this.budget.oat >= 0) this.budget.oat++;
      if (prev === 'hazard' && this.budget.hazard >= 0) this.budget.hazard++;
      if (prev === 'inhibitor' && this.budget.inhibitor >= 0) this.budget.inhibitor++;
      node.kind = 'empty';
      node.colonized = false;
      node.cityName = '';
      if (prev === 'inhibitor') this.recomputeChemicalField();
      return { changed: true, kind: 'empty' };
    }

    if (node.kind === tool) return { changed: false };

    // Check budget for placement
    if (tool === 'oat' && this.budget.oat === 0) return { changed: false };
    if (tool === 'hazard' && this.budget.hazard === 0) return { changed: false };
    if (tool === 'inhibitor' && this.budget.inhibitor === 0) return { changed: false };

    // Refund previous non-empty kind if replacing
    const prev = node.kind;
    if (prev === 'oat' && this.budget.oat >= 0) this.budget.oat++;
    if (prev === 'hazard' && this.budget.hazard >= 0) this.budget.hazard++;
    if (prev === 'inhibitor' && this.budget.inhibitor >= 0) this.budget.inhibitor++;

    // Deduct new kind
    if (tool === 'oat' && this.budget.oat > 0) this.budget.oat--;
    if (tool === 'hazard' && this.budget.hazard > 0) this.budget.hazard--;
    if (tool === 'inhibitor' && this.budget.inhibitor > 0) this.budget.inhibitor--;

    node.kind = tool;
    node.colonized = false;

    if (tool === 'hazard') {
      node.presence = 0;
      for (const nb of this.adj[node.id]) {
        this.edges[nb.edgeIdx].D = 0;
        this.edges[nb.edgeIdx].Q = 0;
      }
    } else if (tool === 'oat') {
      // If slime mold is already present here, colonize immediately!
      if (node.presence > 0.35) {
        node.colonized = true;
      }
      // If dormant, flag that fresh nutrients were dropped
      if (this.params.dormant) {
        this.dormantNutrientHint = true;
      }
      // Also stimulate nearby presence slightly to draw exploration toward fresh nutrients
      for (const nb of this.adj[node.id]) {
        const other = this.nodes[nb.to];
        if (other.presence > 0.3) {
          this.edges[nb.edgeIdx].D = Math.max(this.edges[nb.edgeIdx].D, 0.32);
        }
      }
    }

    if (tool === 'inhibitor' || prev === 'inhibitor') {
      this.recomputeChemicalField();
    }

    return { changed: true, kind: tool };
  }

  public recomputeChemicalField(): void {
    const inhibitors: GridNode[] = [];
    for (const n of this.nodes) {
      n.chem = 0;
      if (n.kind === 'inhibitor') inhibitors.push(n);
    }

    const chemRadius = 0.30;
    for (const n of this.nodes) {
      let c = 0;
      for (const inh of inhibitors) {
        const d = Math.hypot(n.x - inh.x, n.y - inh.y);
        if (d < chemRadius) {
          const norm = 1 - d / chemRadius;
          c += norm * norm;
        }
      }
      n.chem = clamp(c, 0, 1.2);
    }

    for (const e of this.edges) {
      e.chemAvg = 0.5 * (this.nodes[e.a].chem + this.nodes[e.b].chem);
    }
  }

  public setDormant(dormant: boolean): void {
    this.params.dormant = dormant;
    if (!dormant) {
      this.dormantNutrientHint = false;
    }
  }

  public update(realDt: number): void {
    const dt = clamp(realDt, 0, 0.1);
    this.pulseVisualTime += dt * (this.params.dormant ? 0.35 : 1.0);

    if (this.params.dormant || this.metrics.won || this.metrics.lost) {
      return;
    }

    const scaledDt = dt * this.params.speed;
    this.simTime += scaledDt;
    this.metrics.elapsedTime += scaledDt;

    if (this.config.timeLimit > 0) {
      this.metrics.timeRemaining = Math.max(0, this.config.timeLimit - this.metrics.elapsedTime);
      if (this.metrics.timeRemaining <= 0 && !this.metrics.won) {
        this.metrics.lost = true;
        this.callbacks.onTimeUp?.(this.metrics);
        return;
      }
    }

    // Fixed-step Physarum solver for deterministic stability
    const fixedStep = 0.05;
    this.stepAccum += scaledDt;
    let steps = 0;
    while (this.stepAccum >= fixedStep && steps < 6) {
      this.stepPhysarum(fixedStep);
      this.stepAccum -= fixedStep;
      steps++;
    }

    this.updateParticles(scaledDt);

    this.metricTimer += scaledDt;
    if (this.metricTimer >= 0.2) {
      this.updateMetrics(this.metricTimer);
      this.metricTimer = 0;
    }
  }

  private stepPhysarum(dt: number): void {
    const nodes = this.nodes;
    const edges = this.edges;
    const nCount = nodes.length;

    // 1. Protoplasmic Exploration Front (expands everywhere first!)
    const nextPresence = new Float32Array(nCount);
    for (let i = 0; i < nCount; i++) {
      nextPresence[i] = nodes[i].presence;
    }

    const allTargetsColonized = this.areAllTargetsColonized();
    // Explore briskly until all targets are found; gently explore near fresh oats afterward
    const expandRate = allTargetsColonized ? 0.45 : 2.35;

    for (let i = 0; i < nCount; i++) {
      const ni = nodes[i];
      if (ni.kind === 'hazard' || ni.presence < 0.22) continue;

      const neighbors = this.adj[i];
      for (let k = 0; k < neighbors.length; k++) {
        const { to, edgeIdx } = neighbors[k];
        const nj = nodes[to];
        if (nj.kind === 'hazard') continue;

        const e = edges[edgeIdx];
        // Bitter inhibitors strongly slow expansion and repel the front
        const chemDeter = 1 / (1 + 4.5 * nj.chem);
        // Slightly faster attraction into oat flakes
        const oatBoost = nj.kind === 'oat' ? 1.8 : 1.0;

        if (nj.presence < ni.presence) {
          const gain = expandRate * chemDeter * oatBoost * dt * (ni.presence - nj.presence + 0.25);
          const updated = clamp(nj.presence + gain, 0, 1);
          if (updated > nextPresence[to]) {
            nextPresence[to] = updated;
          }
          // Seed new exploratory veins as the yellow protoplasmic fan advances
          if (nj.presence < 0.65 && e.D < 0.30 && nj.chem < 0.55) {
            e.D = Math.min(0.32, e.D + 0.9 * chemDeter * dt);
          }
        }
      }
    }

    for (let i = 0; i < nCount; i++) {
      const ni = nodes[i];
      ni.presence = nextPresence[i];
      if (ni.kind === 'oat' && !ni.colonized && ni.presence >= 0.42) {
        ni.colonized = true;
        ni.presence = 1.0;
        // Boost immediate edges around newly colonized oat flake
        for (const nb of this.adj[i]) {
          if (nodes[nb.to].kind !== 'hazard') {
            edges[nb.edgeIdx].D = Math.max(edges[nb.edgeIdx].D, 0.45);
          }
        }
        this.callbacks.onColonize?.(ni);
      }
    }

    // 2. Collect colonized oat flakes for Kirchhoff nutrient transport
    const colonizedOats: number[] = [];
    for (let i = 0; i < nCount; i++) {
      if (nodes[i].kind === 'oat' && nodes[i].colonized) {
        colonizedOats.push(i);
      }
    }

    if (colonizedOats.length < 2) {
      // Pure exploration phase: gentle decay only on bitter zones
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        if (e.chemAvg > 0.15 && e.D > 0) {
          e.D = Math.max(0, e.D - dt * this.params.decay * e.chemAvg * 1.4);
        }
      }
      return;
    }

    // 3. Kirchhoff Pressure Solver (Tero et al. 2010)
    // Cycle source among colonized oat flakes so every city pair exchanges nutrients
    const sourceNode = colonizedOats[this.sourceCycleIdx % colonizedOats.length];
    this.sourceCycleIdx++;

    const I0 = 1.15 + 0.15 * colonizedOats.length;
    const sinkShare = -I0 / (colonizedOats.length - 1);
    const injection = new Float32Array(nCount);
    for (let k = 0; k < colonizedOats.length; k++) {
      const idx = colonizedOats[k];
      injection[idx] = idx === sourceNode ? I0 : sinkShare;
    }

    // Precompute effective edge conductances C_ij = D_ij / L_eff
    const cond = new Float32Array(edges.length);
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (e.D <= 1e-4) {
        cond[i] = 0;
      } else {
        const lEff = e.baseLen * (1 + 5.5 * e.chemAvg);
        cond[i] = e.D / lEff;
      }
    }

    // Anchor one sink node pressure to 0 for numerical reference
    const refNode = colonizedOats[0] === sourceNode ? colonizedOats[1] : colonizedOats[0];
    nodes[refNode].pressure = 0;

    // 22 SOR Gauss-Seidel iterations (warm-started)
    const omega = 1.32;
    for (let iter = 0; iter < 22; iter++) {
      for (let i = 0; i < nCount; i++) {
        if (i === refNode || nodes[i].kind === 'hazard') continue;
        const neighbors = this.adj[i];
        let sumC = 0;
        let sumCP = 0;
        for (let k = 0; k < neighbors.length; k++) {
          const nb = neighbors[k];
          const c = cond[nb.edgeIdx];
          if (c > 0) {
            sumC += c;
            sumCP += c * nodes[nb.to].pressure;
          }
        }
        if (sumC > 1e-6) {
          const targetP = (sumCP + injection[i]) / sumC;
          nodes[i].pressure = nodes[i].pressure + omega * (targetP - nodes[i].pressure);
        } else {
          nodes[i].pressure *= 0.85;
        }
      }
    }

    // 4. Flux Calculation & Tube Reinforcement / Dead-End Pruning
    const alpha = this.params.reinforcement;
    const mu = this.params.decay;
    const gamma = 1.45;
    const fluxGain = 4.6;

    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const c = cond[i];
      if (c <= 0) {
        e.Q = 0;
        continue;
      }
      const dp = nodes[e.a].pressure - nodes[e.b].pressure;
      const flux = c * Math.abs(dp);
      e.Q = flux;
      e.dir = dp >= 0 ? 1 : -1;

      const qScaled = flux * fluxGain;
      const qPow = Math.pow(qScaled, gamma);
      const reinforce = alpha * (qPow / (1 + qPow));

      // Bitter inhibitors accelerate local pruning, forcing clean detours
      const localDecay = mu * (1 + 2.8 * e.chemAvg);

      // While still searching for unreached targets, soften pruning slightly so exploration isn't choked
      const exploreGrace = allTargetsColonized ? 1.0 : 0.42;

      e.D += dt * (reinforce - localDecay * exploreGrace * e.D);

      if (e.D < 0.016) {
        e.D = 0;
        e.Q = 0;
      } else if (e.D > MAX_D) {
        e.D = MAX_D;
      }
    }

    // Retract node presence gently where all incident edges have pruned away
    for (let i = 0; i < nCount; i++) {
      const ni = nodes[i];
      if (ni.kind === 'oat' && ni.colonized) continue;
      let maxD = 0;
      for (const nb of this.adj[i]) {
        if (edges[nb.edgeIdx].D > maxD) maxD = edges[nb.edgeIdx].D;
      }
      if (maxD < 0.03) {
        ni.presence = Math.max(0, ni.presence - dt * 0.6);
      }
    }
  }

  private updateParticles(dt: number): void {
    // Build list of high-flow edges for cytoplasmic shuttle streaming
    const activeEdges: number[] = [];
    for (let i = 0; i < this.edges.length; i++) {
      if (this.edges[i].D >= 0.14 && this.edges[i].Q >= 0.02) {
        activeEdges.push(i);
      }
    }

    if (activeEdges.length === 0) {
      for (const p of this.particles) p.edgeIdx = -1;
      return;
    }

    for (const p of this.particles) {
      if (p.edgeIdx < 0 || this.edges[p.edgeIdx].D < 0.12) {
        p.edgeIdx = activeEdges[Math.floor(Math.random() * activeEdges.length)];
        p.t = Math.random();
      }
      const e = this.edges[p.edgeIdx];
      const flowSpeed = clamp(0.45 + e.Q * 3.5, 0.45, 2.8);
      p.t += dt * p.speed * flowSpeed * e.dir;
      if (p.t > 1 || p.t < 0) {
        // Hop to a connected active edge at the destination node if available
        const arrivedNode = p.t > 1 ? e.b : e.a;
        const candidates = this.adj[arrivedNode].filter(
          (nb) => nb.edgeIdx !== p.edgeIdx && this.edges[nb.edgeIdx].D >= 0.14,
        );
        if (candidates.length > 0) {
          const pick = candidates[Math.floor(Math.random() * candidates.length)];
          p.edgeIdx = pick.edgeIdx;
          p.t = this.edges[pick.edgeIdx].a === arrivedNode ? 0.02 : 0.98;
        } else {
          p.edgeIdx = activeEdges[Math.floor(Math.random() * activeEdges.length)];
          p.t = Math.random();
        }
      }
    }
  }

  private countTotalTargets(): number {
    let total = 0;
    for (const n of this.nodes) if (n.isTarget) total++;
    return total;
  }

  private countSeedTargets(): number {
    let count = 0;
    for (const n of this.nodes) if (n.isTarget && n.isSeed) count++;
    return count;
  }

  private areAllTargetsColonized(): boolean {
    for (const n of this.nodes) {
      if (n.isTarget && !n.colonized) return false;
    }
    return true;
  }

  /**
   * Computes an obstacle-aware MST length across all target oat-flake cities
   * so efficiency compares the slime mold's network against an optimal rail layout.
   */
  private computeOptimalTargetLength(): number {
    const targets: number[] = [];
    for (const n of this.nodes) {
      if (n.isTarget) targets.push(n.id);
    }
    if (targets.length < 2) return 1.0;

    // Pairwise shortest-path distances avoiding fixed hazards (Dijkstra)
    const k = targets.length;
    const distMat: number[][] = Array.from({ length: k }, () => new Array(k).fill(Infinity));

    for (let s = 0; s < k; s++) {
      const startId = targets[s];
      const dist = new Float32Array(this.nodes.length).fill(Infinity);
      const visited = new Uint8Array(this.nodes.length);
      dist[startId] = 0;

      for (let step = 0; step < this.nodes.length; step++) {
        let u = -1;
        let best = Infinity;
        for (let i = 0; i < this.nodes.length; i++) {
          if (!visited[i] && dist[i] < best) {
            best = dist[i];
            u = i;
          }
        }
        if (u === -1 || best === Infinity) break;
        visited[u] = 1;
        for (const nb of this.adj[u]) {
          if (this.nodes[nb.to].kind === 'hazard') continue;
          const nd = best + this.edges[nb.edgeIdx].baseLen;
          if (nd < dist[nb.to]) dist[nb.to] = nd;
        }
      }

      for (let t = 0; t < k; t++) {
        distMat[s][t] = dist[targets[t]];
      }
    }

    // Prim's MST
    const inMst = new Uint8Array(k);
    const minEdge = new Float32Array(k).fill(Infinity);
    minEdge[0] = 0;
    let total = 0;
    for (let iter = 0; iter < k; iter++) {
      let u = -1;
      let best = Infinity;
      for (let i = 0; i < k; i++) {
        if (!inMst[i] && minEdge[i] < best) {
          best = minEdge[i];
          u = i;
        }
      }
      if (u === -1 || best === Infinity) break;
      inMst[u] = 1;
      total += best;
      for (let v = 0; v < k; v++) {
        if (!inMst[v] && distMat[u][v] < minEdge[v]) {
          minEdge[v] = distMat[u][v];
        }
      }
    }
    return Math.max(0.5, total);
  }

  private updateMetrics(dt: number): void {
    // BFS from seed node(s) over active veins (D >= ACTIVE_EDGE_D)
    const visited = new Uint8Array(this.nodes.length);
    const queue: number[] = [];
    for (const n of this.nodes) {
      if (n.isSeed) {
        visited[n.id] = 1;
        queue.push(n.id);
      }
    }

    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      for (const nb of this.adj[u]) {
        if (!visited[nb.to] && this.edges[nb.edgeIdx].D >= ACTIVE_EDGE_D) {
          visited[nb.to] = 1;
          queue.push(nb.to);
        }
      }
    }

    let connectedTargets = 0;
    let totalTargets = 0;
    for (const n of this.nodes) {
      if (n.isTarget) {
        totalTargets++;
        if (visited[n.id]) connectedTargets++;
      }
    }

    // Measure total active tube length and average highway strength
    let activeLen = 0;
    let strongCount = 0;
    let dSum = 0;
    for (const e of this.edges) {
      if (e.D >= ACTIVE_EDGE_D) {
        activeLen += e.baseLen;
        dSum += e.D;
        if (e.D >= 0.45) strongCount++;
      }
    }

    const optLen = this.metrics.optimalLength;
    // Ideal slime-mold network has length ~1.1x - 1.35x MST (includes slight fault-tolerant loops)
    const lengthRatio = activeLen > 0.01 ? activeLen / (optLen * 1.18) : 99;
    // Efficiency rises sharply as dead-end sprawl prunes down toward the optimal backbone
    const rawEff =
      activeLen < optLen * 0.45
        ? 0
        : clamp(100 / Math.max(1, Math.pow(lengthRatio, 0.72)), 0, 100);

    const connFrac = totalTargets > 0 ? connectedTargets / totalTargets : 1;
    const avgStrength = strongCount > 0 ? clamp((dSum / Math.max(1, strongCount)) / 1.15, 0, 1) : 0;

    // Combined Transit Flow Score (0..100)
    const flowScore = Math.round(
      clamp(connFrac * 48 + rawEff * 0.40 * connFrac + avgStrength * 12 * connFrac, 0, 100),
    );

    this.metrics.connectedTargets = connectedTargets;
    this.metrics.totalTargets = totalTargets;
    this.metrics.activeLength = activeLen;
    this.metrics.efficiency = Math.round(rawEff);
    this.metrics.flowScore = flowScore;

    // Check Victory in challenge modes
    if (this.config.targetScore > 0 && !this.metrics.won && !this.metrics.lost) {
      if (connectedTargets === totalTargets && flowScore >= this.config.targetScore) {
        this.metrics.victoryHold += dt;
        if (this.metrics.victoryHold >= 1.0) {
          this.metrics.won = true;
          this.callbacks.onVictory?.(this.metrics);
        }
      } else {
        this.metrics.victoryHold = Math.max(0, this.metrics.victoryHold - dt * 0.5);
      }
    }
  }
}
