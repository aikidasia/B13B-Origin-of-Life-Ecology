import type {
  AntChain,
  ChainLinkPoint,
  LevelDef,
  SimLeaf,
  SimNode,
  TargetSeamState,
} from '../types';

export interface SimCallbacks {
  onChainSnapped?: (chain: AntChain) => void;
  onHighTension?: (tension: number) => void;
  onWindGust?: (strength: number) => void;
  onSeamSealed?: (seam: TargetSeamState) => void;
  onMonsoonStart?: () => void;
  onVictory?: () => void;
  onDefeat?: (reason: string) => void;
}

const PIXELS_PER_ANT = 36;

export class TrussSim {
  public level: LevelDef;
  public leaves: Map<string, SimLeaf> = new Map();
  public nodes: Map<string, SimNode> = new Map();
  public chains: AntChain[] = [];
  public seams: TargetSeamState[] = [];

  public elapsed = 0;
  public monsoonTimeLeft = 0;
  public monsoonActive = false;
  public delugeTimeLeft = 22;
  public proofTimeLeft = 0;
  public proofActive = false;
  public windForceX = 0;
  public windForceY = 0;
  public gustIntensity = 0; // 0..1
  public windForecastDir = 1; // +1 right, -1 left
  public antsUsed = 0;
  public maxTension = 0;
  public finished = false;
  public outcome: 'none' | 'victory' | 'defeat' = 'none';
  public defeatReason = '';

  private chainIdSeq = 0;
  private lastGustNotified = false;
  private callbacks: SimCallbacks;

  constructor(level: LevelDef, callbacks: SimCallbacks = {}) {
    this.level = level;
    this.callbacks = callbacks;
    this.reset(level);
  }

  public reset(level: LevelDef): void {
    this.level = level;
    this.leaves.clear();
    this.nodes.clear();
    this.chains = [];
    this.seams = [];
    this.elapsed = 0;
    this.monsoonTimeLeft = level.monsoonSeconds;
    this.monsoonActive = false;
    this.delugeTimeLeft = 24;
    this.proofTimeLeft = level.proofSeconds;
    this.proofActive = false;
    this.windForceX = level.wind.baseForceX;
    this.windForceY = 0;
    this.gustIntensity = 0;
    this.windForecastDir = 1;
    this.antsUsed = 0;
    this.maxTension = 0;
    this.finished = false;
    this.outcome = 'none';
    this.defeatReason = '';
    this.chainIdSeq = 0;
    this.lastGustNotified = false;

    for (const ba of level.branchAnchors) {
      this.nodes.set(ba.id, {
        id: ba.id,
        kind: 'branch',
        isSeamNode: false,
        x: ba.x,
        y: ba.y,
        vx: 0,
        vy: 0,
      });
    }

    for (const ld of level.leaves) {
      const restAngle = (ld.restAngleDeg * Math.PI) / 180;
      const leaf: SimLeaf = {
        def: ld,
        angle: restAngle,
        restAngle,
        angularVel: 0,
        maxDeflect: (ld.maxDeflectDeg * Math.PI) / 180,
        waterLoad: 0,
        flutterPhase: Math.random() * Math.PI * 2,
      };
      this.leaves.set(ld.id, leaf);

      for (const a of ld.anchors) {
        this.nodes.set(a.id, {
          id: a.id,
          kind: 'leaf',
          leafId: ld.id,
          t: a.t,
          offset: a.offset,
          isSeamNode: Boolean(a.isSeamNode),
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
        });
      }
    }

    this.syncLeafNodePositions(0.016);

    for (const ts of level.targetSeams) {
      const nA = this.nodes.get(ts.nodeA);
      const nB = this.nodes.get(ts.nodeB);
      const dist = nA && nB ? Math.hypot(nB.x - nA.x, nB.y - nA.y) : 999;
      this.seams.push({
        def: ts,
        sealed: false,
        weaveProgress: 0,
        currentDistance: dist,
        readyToSeal: dist <= ts.sealDistance,
        waterPool: 0,
        lockedLength: ts.sealDistance,
      });
    }
  }

  public get antsRemaining(): number {
    return Math.max(0, this.level.antBudget - this.antsUsed);
  }

  public estimateAntCost(nodeAId: string, nodeBId: string): {
    valid: boolean;
    cost: number;
    distance: number;
    reason?: string;
  } {
    if (nodeAId === nodeBId) {
      return { valid: false, cost: 0, distance: 0, reason: 'Same anchor' };
    }
    const nA = this.nodes.get(nodeAId);
    const nB = this.nodes.get(nodeBId);
    if (!nA || !nB) {
      return { valid: false, cost: 0, distance: 0, reason: 'Invalid anchor' };
    }
    if (nA.kind === 'leaf' && nB.kind === 'leaf' && nA.leafId === nB.leafId) {
      return { valid: false, cost: 0, distance: 0, reason: 'Same leaf' };
    }
    const dup = this.chains.some(
      (c) =>
        !c.snapped &&
        ((c.nodeAId === nodeAId && c.nodeBId === nodeBId) ||
          (c.nodeAId === nodeBId && c.nodeBId === nodeAId)),
    );
    if (dup) {
      return { valid: false, cost: 0, distance: 0, reason: 'Already linked' };
    }

    const distance = Math.hypot(nB.x - nA.x, nB.y - nA.y);
    if (distance > this.level.maxChainLength) {
      return { valid: false, cost: 0, distance, reason: 'Too far' };
    }
    const cost = Math.max(3, Math.ceil(distance / PIXELS_PER_ANT));
    if (cost > this.antsRemaining) {
      return { valid: false, cost, distance, reason: 'Not enough ants' };
    }
    return { valid: true, cost, distance };
  }

  public addChain(nodeAId: string, nodeBId: string): AntChain | null {
    const est = this.estimateAntCost(nodeAId, nodeBId);
    if (!est.valid) return null;

    const nA = this.nodes.get(nodeAId)!;
    const nB = this.nodes.get(nodeBId)!;

    // Living weaver ant chains actively contract to pull leaves together;
    // branch-anchored chains act as taut structural braces against wind.
    const bothLeaves = nA.kind === 'leaf' && nB.kind === 'leaf';
    const contractFactor = bothLeaves ? 0.38 : 0.96;
    const restLength = Math.max(42, est.distance * contractFactor);

    const points: ChainLinkPoint[] = [];
    const segs = est.cost;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const px = nA.x + (nB.x - nA.x) * f;
      const sag = Math.sin(f * Math.PI) * Math.min(20, est.distance * 0.08);
      const py = nA.y + (nB.y - nA.y) * f + sag;
      points.push({ x: px, y: py, prevX: px, prevY: py });
    }

    const chain: AntChain = {
      id: `chain_${++this.chainIdSeq}`,
      nodeAId,
      nodeBId,
      antCount: est.cost,
      restLength,
      initialLength: est.distance,
      tension: 0.15,
      overloadTimer: 0,
      snapped: false,
      points,
      animPhase: Math.random() * Math.PI * 2,
    };

    this.chains.push(chain);
    this.antsUsed += est.cost;
    return chain;
  }

  public removeChain(chainId: string): boolean {
    const idx = this.chains.findIndex((c) => c.id === chainId);
    if (idx === -1) return false;
    const chain = this.chains[idx];
    if (!chain.snapped) {
      this.antsUsed = Math.max(0, this.antsUsed - chain.antCount);
    }
    this.chains.splice(idx, 1);
    return true;
  }

  public undoLastChain(): boolean {
    for (let i = this.chains.length - 1; i >= 0; i--) {
      if (!this.chains[i].snapped) {
        return this.removeChain(this.chains[i].id);
      }
    }
    return false;
  }

  public clearAllChains(): void {
    this.chains = [];
    this.antsUsed = 0;
  }

  public weaveSeam(seamId: string): boolean {
    const seam = this.seams.find((s) => s.def.id === seamId);
    if (!seam || seam.sealed || !seam.readyToSeal) return false;

    seam.sealed = true;
    seam.weaveProgress = 0.02;
    seam.waterPool = 0;
    seam.lockedLength = Math.max(36, Math.min(seam.currentDistance, seam.def.sealDistance * 0.92));
    this.callbacks.onSeamSealed?.(seam);

    // Check if all seams are now sealed -> start monsoon proof test!
    if (this.seams.every((s) => s.sealed) && !this.proofActive) {
      this.proofActive = true;
      this.proofTimeLeft = this.level.proofSeconds;
      if (!this.monsoonActive) {
        this.monsoonActive = true;
        this.callbacks.onMonsoonStart?.();
      }
    }
    return true;
  }

  public weaveAllReadySeams(): number {
    let count = 0;
    for (const s of this.seams) {
      if (!s.sealed && s.readyToSeal) {
        if (this.weaveSeam(s.def.id)) count++;
      }
    }
    return count;
  }

  public triggerMonsoonEarly(): void {
    if (!this.monsoonActive) {
      this.monsoonActive = true;
      this.monsoonTimeLeft = 0;
      this.callbacks.onMonsoonStart?.();
    }
  }

  public step(dt: number): void {
    if (this.finished) return;
    const clampedDt = Math.min(dt, 0.05);
    this.elapsed += clampedDt;

    // 1. Update monsoon & wind timers
    if (!this.monsoonActive) {
      this.monsoonTimeLeft = Math.max(0, this.monsoonTimeLeft - clampedDt);
      if (this.monsoonTimeLeft <= 0) {
        this.monsoonActive = true;
        this.callbacks.onMonsoonStart?.();
      }
    } else if (this.proofActive) {
      this.proofTimeLeft = Math.max(0, this.proofTimeLeft - clampedDt);
      if (this.proofTimeLeft <= 0) {
        this.finished = true;
        this.outcome = 'victory';
        this.callbacks.onVictory?.();
        return;
      }
    } else {
      // Monsoon raging while seams are unsealed!
      this.delugeTimeLeft = Math.max(0, this.delugeTimeLeft - clampedDt);
      if (this.delugeTimeLeft <= 0) {
        this.finished = true;
        this.outcome = 'defeat';
        this.defeatReason = 'The monsoon flooded the unsealed canopy!';
        this.callbacks.onDefeat?.(this.defeatReason);
        return;
      }
    }

    // 2. Wind gust profile (smooth periodic swells + stronger during monsoon)
    const w = this.level.wind;
    const cycle = (this.elapsed % w.period) / w.period;
    const cycleIndex = Math.floor(this.elapsed / w.period);
    const dir = w.alternating && cycleIndex % 2 === 1 ? -1 : 1;
    this.windForecastDir = dir;

    // Bell-shaped gust pulse peaking around cycle = 0.65
    const gustPhase = Math.max(0, Math.sin(Math.max(0, (cycle - 0.35) / 0.55) * Math.PI));
    const monsoonMult = this.monsoonActive ? 1.38 : 1.0;
    this.gustIntensity = gustPhase * (this.monsoonActive ? 1.0 : 0.85);
    this.windForceX = (w.baseForceX + w.gustForceX * gustPhase * gustPhase) * dir * monsoonMult;
    this.windForceY = w.gustForceY * gustPhase * monsoonMult;

    if (gustPhase > 0.72 && !this.lastGustNotified) {
      this.lastGustNotified = true;
      this.callbacks.onWindGust?.(this.windForceX);
    } else if (gustPhase < 0.3) {
      this.lastGustNotified = false;
    }

    // 3. Raindrop water-weight accumulation in unsealed gaps
    const rainRate = this.monsoonActive ? 1.0 : this.level.preDrizzle;
    for (const leaf of this.leaves.values()) {
      leaf.waterLoad = Math.max(0, leaf.waterLoad - clampedDt * 5.5);
    }
    if (rainRate > 0) {
      for (const seam of this.seams) {
        if (!seam.sealed) {
          seam.waterPool = Math.min(100, seam.waterPool + clampedDt * 18 * rainRate);
          const nA = this.nodes.get(seam.def.nodeA);
          const nB = this.nodes.get(seam.def.nodeB);
          if (nA?.leafId) {
            const lf = this.leaves.get(nA.leafId);
            if (lf) lf.waterLoad = Math.min(100, lf.waterLoad + clampedDt * 20 * rainRate);
          }
          if (nB?.leafId) {
            const lf = this.leaves.get(nB.leafId);
            if (lf) lf.waterLoad = Math.min(100, lf.waterLoad + clampedDt * 20 * rainRate);
          }
        } else {
          seam.waterPool = Math.max(0, seam.waterPool - clampedDt * 40);
          if (seam.weaveProgress < 1) {
            seam.weaveProgress = Math.min(1, seam.weaveProgress + clampedDt * 1.8);
          }
        }
      }
    } else {
      for (const seam of this.seams) {
        if (seam.sealed && seam.weaveProgress < 1) {
          seam.weaveProgress = Math.min(1, seam.weaveProgress + clampedDt * 1.8);
        }
      }
    }

    // 4. Sub-stepped rigid-leaf hinge + ant-chain spring-truss solver
    const subSteps = 4;
    const subDt = clampedDt / subSteps;
    let peakTension = 0;

    for (let s = 0; s < subSteps; s++) {
      // Reset leaf angular torques
      const torques = new Map<string, number>();
      for (const id of this.leaves.keys()) {
        torques.set(id, 0);
      }

      // Leaf spring return + wind push + raindrop water weight
      for (const [id, leaf] of this.leaves) {
        const diff = leaf.restAngle - leaf.angle;
        let torque = diff * leaf.def.stiffness * 18.0;

        // Wind acts on leaf sail area (stronger perpendicular to midrib)
        const cosA = Math.cos(leaf.angle);
        const sinA = Math.sin(leaf.angle);
        const midX = cosA * leaf.def.length * 0.55;
        const midY = sinA * leaf.def.length * 0.55;
        const windCross = midX * (this.windForceY * 0.35) - midY * (this.windForceX * 0.42);
        torque += windCross * 0.00055;

        // Rainwater weight pulls leaf downward (+Y)
        const waterForceY = leaf.waterLoad * 1.45;
        torque += (midX * waterForceY) * 0.00048;

        // Subtle organic canopy flutter
        leaf.flutterPhase += subDt * (2.6 + this.gustIntensity * 4.0);
        torque += Math.sin(leaf.flutterPhase) * (0.18 + this.gustIntensity * 0.55);

        torques.set(id, (torques.get(id) ?? 0) + torque);
      }

      // Active Ant Chain tensile pulling forces
      for (const chain of this.chains) {
        if (chain.snapped) continue;
        const nA = this.nodes.get(chain.nodeAId);
        const nB = this.nodes.get(chain.nodeBId);
        if (!nA || !nB) continue;

        const dx = nB.x - nA.x;
        const dy = nB.y - nA.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const ux = dx / dist;
        const uy = dy / dist;

        // Living muscle tension: pulls when stretched beyond restLength
        const stretch = Math.max(0, dist - chain.restLength);
        const bothLeaves = nA.kind === 'leaf' && nB.kind === 'leaf';
        const springK = bothLeaves ? 92.0 : 52.0;
        const forceMag = (stretch / Math.max(55, chain.initialLength)) * springK;

        // Apply torque to connected leaves
        if (nA.kind === 'leaf' && nA.leafId) {
          const lf = this.leaves.get(nA.leafId)!;
          const rx = nA.x - lf.def.pivot.x;
          const ry = nA.y - lf.def.pivot.y;
          const tq = (rx * (uy * forceMag) - ry * (ux * forceMag)) * 0.0165;
          torques.set(nA.leafId, (torques.get(nA.leafId) ?? 0) + tq);
        }
        if (nB.kind === 'leaf' && nB.leafId) {
          const lf = this.leaves.get(nB.leafId)!;
          const rx = nB.x - lf.def.pivot.x;
          const ry = nB.y - lf.def.pivot.y;
          const tq = (rx * (-uy * forceMag) - ry * (-ux * forceMag)) * 0.0165;
          torques.set(nB.leafId, (torques.get(nB.leafId) ?? 0) + tq);
        }

        // Compute normalized tensile stress (0..1.25)
        // Stress rises with excessive elongation + lateral wind buffeting when unbraced
        const stretchRatio = stretch / Math.max(70, chain.initialLength * 0.72);
        const windStrain =
          (Math.abs(this.windForceX) / 145) *
          (chain.initialLength / 260) *
          (this.getBranchSupportFactor(chain) ? 0.55 : 1.0);
        const rawTension = Math.min(1.35, stretchRatio * 0.62 + windStrain * 0.52);
        chain.tension += (rawTension - chain.tension) * Math.min(1, subDt * 9);
        if (chain.tension > peakTension) peakTension = chain.tension;
      }

      // Sealed silk seams rigidly hold their locked leaf edges together!
      for (const seam of this.seams) {
        if (!seam.sealed) continue;
        const nA = this.nodes.get(seam.def.nodeA);
        const nB = this.nodes.get(seam.def.nodeB);
        if (!nA || !nB) continue;

        const dx = nB.x - nA.x;
        const dy = nB.y - nA.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const err = dist - seam.lockedLength;
        const ux = dx / dist;
        const uy = dy / dist;
        const seamForce = err * 0.75;

        if (nA.kind === 'leaf' && nA.leafId) {
          const lf = this.leaves.get(nA.leafId)!;
          const rx = nA.x - lf.def.pivot.x;
          const ry = nA.y - lf.def.pivot.y;
          const tq = (rx * (uy * seamForce) - ry * (ux * seamForce)) * 0.011;
          torques.set(nA.leafId, (torques.get(nA.leafId) ?? 0) + tq);
        }
        if (nB.kind === 'leaf' && nB.leafId) {
          const lf = this.leaves.get(nB.leafId)!;
          const rx = nB.x - lf.def.pivot.x;
          const ry = nB.y - lf.def.pivot.y;
          const tq = (rx * (-uy * seamForce) - ry * (-ux * seamForce)) * 0.011;
          torques.set(nB.leafId, (torques.get(nB.leafId) ?? 0) + tq);
        }
      }

      // Integrate leaf angular velocities & clamp deflection
      for (const [id, leaf] of this.leaves) {
        const tq = torques.get(id) ?? 0;
        leaf.angularVel += tq * subDt;
        leaf.angularVel *= Math.pow(0.06, subDt); // smooth organic damping
        leaf.angle += leaf.angularVel * subDt;

        const minA = leaf.restAngle - leaf.maxDeflect;
        const maxA = leaf.restAngle + leaf.maxDeflect;
        if (leaf.angle < minA) {
          leaf.angle = minA;
          if (leaf.angularVel < 0) leaf.angularVel *= -0.15;
        } else if (leaf.angle > maxA) {
          leaf.angle = maxA;
          if (leaf.angularVel > 0) leaf.angularVel *= -0.15;
        }
      }

      this.syncLeafNodePositions(subDt);
    }

    this.maxTension = peakTension;
    if (peakTension > 0.78) {
      this.callbacks.onHighTension?.(peakTension);
    }

    // 5. Check overload snapping + update Verlet ant chain sag/sway
    for (const chain of this.chains) {
      if (chain.snapped) continue;

      if (chain.tension > 1.02) {
        chain.overloadTimer += clampedDt;
        if (chain.overloadTimer > 1.05) {
          chain.snapped = true;
          this.callbacks.onChainSnapped?.(chain);
          continue;
        }
      } else {
        chain.overloadTimer = Math.max(0, chain.overloadTimer - clampedDt * 1.4);
      }

      chain.animPhase += clampedDt * (4.5 + chain.tension * 9);
      this.updateChainVerlet(chain, clampedDt);
    }

    // 6. Update target seam distances & seal readiness
    for (const seam of this.seams) {
      const nA = this.nodes.get(seam.def.nodeA);
      const nB = this.nodes.get(seam.def.nodeB);
      if (nA && nB) {
        seam.currentDistance = Math.hypot(nB.x - nA.x, nB.y - nA.y);
        seam.readyToSeal = !seam.sealed && seam.currentDistance <= seam.def.sealDistance;
      }
    }
  }

  private getBranchSupportFactor(chain: AntChain): boolean {
    const nA = this.nodes.get(chain.nodeAId);
    const nB = this.nodes.get(chain.nodeBId);
    if (!nA || !nB) return false;
    if (nA.kind === 'branch' || nB.kind === 'branch') return true;
    // Check if either leaf has at least one branch-anchored chain (triangulated bracing!)
    const leafIds = new Set<string>();
    if (nA.leafId) leafIds.add(nA.leafId);
    if (nB.leafId) leafIds.add(nB.leafId);
    for (const other of this.chains) {
      if (other.snapped || other.id === chain.id) continue;
      const oA = this.nodes.get(other.nodeAId);
      const oB = this.nodes.get(other.nodeBId);
      if (!oA || !oB) continue;
      if (
        (oA.kind === 'branch' && oB.leafId && leafIds.has(oB.leafId)) ||
        (oB.kind === 'branch' && oA.leafId && leafIds.has(oA.leafId))
      ) {
        return true;
      }
    }
    return false;
  }

  private syncLeafNodePositions(dt: number): void {
    for (const node of this.nodes.values()) {
      if (node.kind !== 'leaf' || !node.leafId) continue;
      const leaf = this.leaves.get(node.leafId);
      if (!leaf) continue;
      const cosA = Math.cos(leaf.angle);
      const sinA = Math.sin(leaf.angle);
      const along = (node.t ?? 0) * leaf.def.length;
      const perp = node.offset ?? 0;
      const nx = leaf.def.pivot.x + cosA * along - sinA * perp;
      const ny = leaf.def.pivot.y + sinA * along + cosA * perp;
      if (dt > 0) {
        node.vx = (nx - node.x) / dt;
        node.vy = (ny - node.y) / dt;
      }
      node.x = nx;
      node.y = ny;
    }
  }

  private updateChainVerlet(chain: AntChain, dt: number): void {
    const nA = this.nodes.get(chain.nodeAId);
    const nB = this.nodes.get(chain.nodeBId);
    if (!nA || !nB) return;

    const pts = chain.points;
    const count = pts.length;
    if (count < 2) return;

    // Pin endpoints
    pts[0].x = nA.x;
    pts[0].y = nA.y;
    pts[count - 1].x = nB.x;
    pts[count - 1].y = nB.y;

    const gravity = 280;
    const windX = this.windForceX * 3.2;
    const windY = this.windForceY * 1.4;
    const damping = 0.92;
    const dt2 = dt * dt;

    for (let i = 1; i < count - 1; i++) {
      const p = pts[i];
      const vx = (p.x - p.prevX) * damping;
      const vy = (p.y - p.prevY) * damping;
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += vx + windX * dt2;
      p.y += vy + (gravity + windY) * dt2;
    }

    // Distance constraints (taut when stretched, slight elastic catenary sag when slack)
    const distAB = Math.hypot(nB.x - nA.x, nB.y - nA.y);
    const targetTotalLen = Math.max(distAB * 1.01, chain.restLength * 1.03);
    const segLen = targetTotalLen / (count - 1);

    for (let iter = 0; iter < 5; iter++) {
      pts[0].x = nA.x;
      pts[0].y = nA.y;
      pts[count - 1].x = nB.x;
      pts[count - 1].y = nB.y;

      for (let i = 0; i < count - 1; i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const diff = (d - segLen) / d;
        const w1 = i === 0 ? 0 : 0.5;
        const w2 = i + 1 === count - 1 ? 0 : 0.5;
        const wSum = w1 + w2 || 1;
        p1.x += dx * diff * (w1 / wSum);
        p1.y += dy * diff * (w1 / wSum);
        p2.x -= dx * diff * (w2 / wSum);
        p2.y -= dy * diff * (w2 / wSum);
      }
    }
  }
}
