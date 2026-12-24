import type {
  Direction,
  LevelDef,
  LevelToolInventory,
  MutationToolId,
  PipeShape,
  SimPhase,
  SimResult,
  SporePacket,
  TileState,
} from './types';

const BASE_PORTS: Record<PipeShape, Direction[]> = {
  straight: [1, 3],
  corner: [1, 2],
  tee: [1, 2, 3],
  cross: [0, 1, 2, 3],
  none: [],
};

export const DIR_DELTA: Record<Direction, { dx: number; dy: number }> = {
  0: { dx: 0, dy: -1 }, // North
  1: { dx: 1, dy: 0 },  // East
  2: { dx: 0, dy: 1 },  // South
  3: { dx: -1, dy: 0 }, // West
};

export function oppositeDir(dir: Direction): Direction {
  return ((dir + 2) % 4) as Direction;
}

export function getOpenPorts(tile: TileState): Direction[] {
  if (tile.kind === 'empty' || tile.kind === 'guard') return [];
  if (tile.kind === 'gap') {
    return tile.bridged ? [0, 1, 2, 3] : [];
  }
  if (
    tile.kind === 'source' ||
    tile.kind === 'host' ||
    tile.kind === 'backup_host' ||
    tile.kind === 'target'
  ) {
    return tile.fixedPorts ? [...tile.fixedPorts] : [0, 1, 2, 3];
  }
  const base = BASE_PORTS[tile.shape];
  const rot = ((tile.rotation % 4) + 4) % 4;
  return base.map((d) => (((d + rot) % 4) as Direction));
}

export function tilesConnect(a: TileState, b: TileState, dirFromA: Direction): boolean {
  const portsA = getOpenPorts(a);
  const portsB = getOpenPorts(b);
  return portsA.includes(dirFromA) && portsB.includes(oppositeDir(dirFromA));
}

export interface SimCallbacks {
  onHostHijack?: (tile: TileState) => void;
  onGuardAlert?: (tile: TileState) => void;
  onStormWash?: (tile: TileState) => void;
  onStormChange?: (active: boolean) => void;
  onPulseStep?: () => void;
  onWin?: (elapsed: number) => void;
  onFail?: (reason: string) => void;
}

export class LevelSimulation {
  public level: LevelDef;
  public grid: TileState[][] = [];
  public inventory: LevelToolInventory;
  public phase: SimPhase = 'planning';
  public elapsed = 0;
  public stormActive = false;
  public rapidBoost = false;
  public rotations = 0;
  public packets: SporePacket[] = [];
  public failReason = '';
  public failTile: { x: number; y: number } | null = null;
  public connectedCount = 0;
  public reachesTarget = false;
  public requiredHosts = 0;
  public hijackedHosts = 0;

  private nextPacketId = 1;
  private callbacks: SimCallbacks;
  private sourcePos: { x: number; y: number } = { x: 0, y: 0 };
  private lastFailReason = '';
  private lastFailTile: { x: number; y: number } | null = null;

  constructor(level: LevelDef, callbacks: SimCallbacks = {}) {
    this.level = level;
    this.callbacks = callbacks;
    this.inventory = { ...level.tools };
    this.buildGrid();
  }

  public buildGrid(): void {
    this.grid = [];
    this.requiredHosts = 0;
    this.hijackedHosts = 0;
    this.packets = [];
    this.phase = 'planning';
    this.elapsed = 0;
    this.stormActive = false;
    this.rotations = 0;
    this.failReason = '';
    this.failTile = null;
    this.lastFailReason = '';
    this.lastFailTile = null;

    for (let y = 0; y < this.level.rows; y++) {
      const row: TileState[] = [];
      for (let x = 0; x < this.level.cols; x++) {
        row.push({
          x,
          y,
          kind: 'empty',
          shape: 'none',
          rotation: 0,
          rotatable: false,
          foliage: false,
          bridged: false,
          stealth: false,
          stormProof: false,
          connected: false,
          visited: false,
          alertFlash: 0,
          washFlash: 0,
          hijackProgress: 0,
          visualRotation: 0,
        });
      }
      this.grid.push(row);
    }

    for (const spec of this.level.tiles) {
      if (spec.y < 0 || spec.y >= this.level.rows || spec.x < 0 || spec.x >= this.level.cols) {
        continue;
      }
      const rot = ((spec.rotation ?? 0) % 4 + 4) % 4;
      const tile: TileState = {
        x: spec.x,
        y: spec.y,
        kind: spec.kind,
        shape: spec.shape ?? 'none',
        rotation: rot,
        rotatable: spec.rotatable ?? spec.kind === 'pipe',
        foliage: spec.foliage ?? false,
        bridged: false,
        stealth: false,
        stormProof: false,
        species: spec.species,
        hostLabel: spec.hostLabel,
        requiredHost: spec.requiredHost ?? spec.kind === 'host',
        delaySeconds: spec.delaySeconds,
        fixedPorts: spec.fixedPorts,
        connected: false,
        visited: false,
        alertFlash: 0,
        washFlash: 0,
        hijackProgress: 0,
        visualRotation: (rot * Math.PI) / 2,
      };
      this.grid[spec.y][spec.x] = tile;
      if (tile.kind === 'source') {
        this.sourcePos = { x: tile.x, y: tile.y };
      }
      if (tile.kind === 'host' && tile.requiredHost) {
        this.requiredHosts++;
      }
    }

    this.inventory = { ...this.level.tools };
    this.recomputeLiveFlow();
  }

  public getTile(x: number, y: number): TileState | null {
    if (y < 0 || y >= this.level.rows || x < 0 || x >= this.level.cols) return null;
    return this.grid[y][x];
  }

  public isAdjacentToGuard(x: number, y: number): boolean {
    const dirs: Direction[] = [0, 1, 2, 3];
    for (const d of dirs) {
      const { dx, dy } = DIR_DELTA[d];
      const n = this.getTile(x + dx, y + dy);
      if (n && n.kind === 'guard') return true;
    }
    return false;
  }

  public isTileExposedToGuard(tile: TileState): boolean {
    if (tile.kind !== 'pipe') return false;
    if (tile.foliage || tile.bridged || tile.stealth) return false;
    return this.isAdjacentToGuard(tile.x, tile.y);
  }

  public isTileExposedToStorm(tile: TileState): boolean {
    if (tile.kind !== 'pipe') return false;
    if (tile.foliage || tile.bridged || tile.stormProof) return false;
    return true;
  }

  public rotateTile(x: number, y: number, delta = 1): boolean {
    if (this.phase === 'simulating' || this.phase === 'won') return false;
    if (this.phase === 'failed') {
      this.clearRunState();
    }
    const tile = this.getTile(x, y);
    if (!tile || !tile.rotatable) return false;
    tile.rotation = ((tile.rotation + delta) % 4 + 4) % 4;
    this.rotations++;
    this.recomputeLiveFlow();
    return true;
  }

  public applyTool(tool: MutationToolId, x: number, y: number): boolean {
    if (this.phase === 'simulating' || this.phase === 'won') return false;
    if (this.phase === 'failed') {
      this.clearRunState();
    }
    const tile = this.getTile(x, y);
    if (!tile) return false;

    if (tool === 'rotate') {
      return this.rotateTile(x, y, 1);
    }

    if (tool === 'canopy_bridge') {
      if (tile.kind === 'gap' && !tile.bridged && this.inventory.canopy_bridge > 0) {
        tile.bridged = true;
        this.inventory.canopy_bridge--;
        this.recomputeLiveFlow();
        return true;
      }
      // Allow toggling off to refund charge during planning
      if (tile.kind === 'gap' && tile.bridged) {
        tile.bridged = false;
        this.inventory.canopy_bridge++;
        this.recomputeLiveFlow();
        return true;
      }
      return false;
    }

    if (tool === 'stealth_toxin') {
      if (tile.kind === 'pipe' && !tile.foliage && !tile.stealth && this.inventory.stealth_toxin > 0) {
        tile.stealth = true;
        this.inventory.stealth_toxin--;
        return true;
      }
      if (tile.kind === 'pipe' && tile.stealth) {
        tile.stealth = false;
        this.inventory.stealth_toxin++;
        return true;
      }
      return false;
    }

    if (tool === 'storm_mycelium') {
      if (tile.kind === 'pipe' && !tile.foliage && !tile.stormProof && this.inventory.storm_mycelium > 0) {
        tile.stormProof = true;
        this.inventory.storm_mycelium--;
        return true;
      }
      if (tile.kind === 'pipe' && tile.stormProof) {
        tile.stormProof = false;
        this.inventory.storm_mycelium++;
        return true;
      }
      return false;
    }

    return false;
  }

  public clearRunState(): void {
    this.phase = 'planning';
    this.elapsed = 0;
    if (this.stormActive) {
      this.stormActive = false;
      this.callbacks.onStormChange?.(false);
    }
    this.packets = [];
    this.hijackedHosts = 0;
    this.failReason = '';
    this.failTile = null;
    this.lastFailReason = '';
    this.lastFailTile = null;
    for (const row of this.grid) {
      for (const tile of row) {
        tile.visited = false;
        tile.alertFlash = 0;
        tile.washFlash = 0;
        tile.hijackProgress = 0;
      }
    }
    this.recomputeLiveFlow();
  }

  public recomputeLiveFlow(): void {
    for (const row of this.grid) {
      for (const tile of row) {
        tile.connected = false;
      }
    }
    const start = this.getTile(this.sourcePos.x, this.sourcePos.y);
    if (!start) return;

    const queue: TileState[] = [start];
    start.connected = true;
    let count = 1;
    let reachesTarget = false;

    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur.kind === 'target') {
        reachesTarget = true;
      }
      const dirs: Direction[] = [0, 1, 2, 3];
      for (const dir of dirs) {
        const { dx, dy } = DIR_DELTA[dir];
        const next = this.getTile(cur.x + dx, cur.y + dy);
        if (!next || next.connected) continue;
        if (tilesConnect(cur, next, dir)) {
          next.connected = true;
          count++;
          queue.push(next);
        }
      }
    }

    this.connectedCount = count;
    this.reachesTarget = reachesTarget;
  }

  public launchPulse(): boolean {
    if (this.phase === 'simulating') return false;
    this.clearRunState();

    const start = this.getTile(this.sourcePos.x, this.sourcePos.y);
    if (!start) return false;
    start.visited = true;

    const neighbors = this.getConnectedNeighbors(start);
    if (neighbors.length === 0) {
      this.phase = 'failed';
      this.failReason = 'Spore Source is disconnected! Rotate adjacent pipes to link the circuit.';
      this.failTile = { x: start.x, y: start.y };
      this.callbacks.onFail?.(this.failReason);
      return false;
    }

    this.phase = 'simulating';
    this.elapsed = 0;
    const startKey = `${start.x},${start.y}`;

    for (const next of neighbors) {
      this.packets.push({
        id: this.nextPacketId++,
        x: start.x,
        y: start.y,
        fromX: start.x,
        fromY: start.y,
        toX: next.x,
        toY: next.y,
        progress: 0,
        delayRemaining: 0,
        alive: true,
        reachedTarget: false,
        visitedHosts: new Set<string>(),
        visitedCells: new Set<string>([startKey]),
        trail: [],
      });
    }

    return true;
  }

  private getConnectedNeighbors(tile: TileState): TileState[] {
    const out: TileState[] = [];
    const dirs: Direction[] = [0, 1, 2, 3];
    for (const dir of dirs) {
      const { dx, dy } = DIR_DELTA[dir];
      const next = this.getTile(tile.x + dx, tile.y + dy);
      if (next && tilesConnect(tile, next, dir)) {
        out.push(next);
      }
    }
    return out;
  }

  public step(dt: number): SimResult {
    // Smoothly interpolate visual rotations and flashes even while planning
    for (const row of this.grid) {
      for (const tile of row) {
        const targetAngle = (tile.rotation * Math.PI) / 2;
        let diff = targetAngle - tile.visualRotation;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        tile.visualRotation += diff * Math.min(1, dt * 16);

        if (tile.alertFlash > 0) tile.alertFlash = Math.max(0, tile.alertFlash - dt * 1.4);
        if (tile.washFlash > 0) tile.washFlash = Math.max(0, tile.washFlash - dt * 1.4);
        if (tile.visited && tile.hijackProgress < 1) {
          tile.hijackProgress = Math.min(1, tile.hijackProgress + dt * 2.5);
        }
      }
    }

    if (this.phase !== 'simulating') {
      return this.getResult();
    }

    this.elapsed += dt;

    // Check rainstorm windows
    const nowStorm = this.level.storms.some(
      (w) => this.elapsed >= w.start && this.elapsed <= w.end,
    );
    if (nowStorm !== this.stormActive) {
      this.stormActive = nowStorm;
      this.callbacks.onStormChange?.(nowStorm);
    }

    const speed = this.level.baseSpeed * (this.rapidBoost ? 1.4 : 1.0);
    const newlySpawned: SporePacket[] = [];

    for (const pkt of this.packets) {
      if (!pkt.alive) continue;

      // Update trail
      pkt.trail.push({ x: pkt.x, y: pkt.y, alpha: 0.9 });
      if (pkt.trail.length > 14) pkt.trail.shift();
      for (const pt of pkt.trail) {
        pt.alpha = Math.max(0, pt.alpha - dt * 2.4);
      }

      // Check hazard on current tile
      const activeTileX = pkt.progress < 0.5 ? pkt.fromX : pkt.toX;
      const activeTileY = pkt.progress < 0.5 ? pkt.fromY : pkt.toY;
      const activeTile = this.getTile(activeTileX, activeTileY);

      if (activeTile) {
        if (this.isTileExposedToGuard(activeTile)) {
          pkt.alive = false;
          activeTile.alertFlash = 1;
          this.flashAdjacentGuards(activeTile.x, activeTile.y);
          this.lastFailReason =
            'Colony Guard detected infected host! Route through Foliage or apply Stealth Neurotoxin.';
          this.lastFailTile = { x: activeTile.x, y: activeTile.y };
          this.callbacks.onGuardAlert?.(activeTile);
          continue;
        }

        if (this.stormActive && this.isTileExposedToStorm(activeTile)) {
          pkt.alive = false;
          activeTile.washFlash = 1;
          this.lastFailReason =
            'Rainstorm washed away exposed spores! Use Foliage, Canopy Bridges, or Storm-Proof Mycelium.';
          this.lastFailTile = { x: activeTile.x, y: activeTile.y };
          this.callbacks.onStormWash?.(activeTile);
          continue;
        }
      }

      // Handle backup host routing delay
      if (pkt.delayRemaining > 0) {
        pkt.delayRemaining = Math.max(0, pkt.delayRemaining - dt);
        continue;
      }

      pkt.progress += speed * dt;

      if (pkt.progress >= 1) {
        pkt.x = pkt.toX;
        pkt.y = pkt.toY;
        pkt.progress = 0;

        const arrived = this.getTile(pkt.toX, pkt.toY);
        if (!arrived) {
          pkt.alive = false;
          continue;
        }

        arrived.visited = true;
        const arrivedKey = `${arrived.x},${arrived.y}`;
        pkt.visitedCells.add(arrivedKey);

        // Check guard/storm immediately upon entering arrived tile
        if (this.isTileExposedToGuard(arrived)) {
          pkt.alive = false;
          arrived.alertFlash = 1;
          this.flashAdjacentGuards(arrived.x, arrived.y);
          this.lastFailReason =
            'Colony Guard detected infected host! Route through Foliage or apply Stealth Neurotoxin.';
          this.lastFailTile = { x: arrived.x, y: arrived.y };
          this.callbacks.onGuardAlert?.(arrived);
          continue;
        }

        if (this.stormActive && this.isTileExposedToStorm(arrived)) {
          pkt.alive = false;
          arrived.washFlash = 1;
          this.lastFailReason =
            'Rainstorm washed away exposed spores! Use Foliage, Canopy Bridges, or Storm-Proof Mycelium.';
          this.lastFailTile = { x: arrived.x, y: arrived.y };
          this.callbacks.onStormWash?.(arrived);
          continue;
        }

        if (arrived.kind === 'host' && arrived.requiredHost) {
          if (!pkt.visitedHosts.has(arrivedKey)) {
            pkt.visitedHosts.add(arrivedKey);
            this.hijackedHosts = Math.max(this.hijackedHosts, pkt.visitedHosts.size);
            this.callbacks.onHostHijack?.(arrived);
          }
        } else if (arrived.kind === 'backup_host') {
          pkt.delayRemaining = arrived.delaySeconds ?? 2.5;
          this.callbacks.onHostHijack?.(arrived);
        } else if (arrived.kind === 'target') {
          if (pkt.visitedHosts.size >= this.requiredHosts) {
            pkt.reachedTarget = true;
            pkt.alive = false;
            this.phase = 'won';
            if (this.stormActive) {
              this.stormActive = false;
              this.callbacks.onStormChange?.(false);
            }
            this.callbacks.onWin?.(this.elapsed);
            return this.getResult();
          } else {
            pkt.alive = false;
            this.lastFailReason = `Reached ${arrived.hostLabel ?? 'Final Host'} before hijacking all required intermediate hosts (${pkt.visitedHosts.size}/${this.requiredHosts})!`;
            this.lastFailTile = { x: arrived.x, y: arrived.y };
            continue;
          }
        } else {
          this.callbacks.onPulseStep?.();
        }

        // Continue to unvisited connected neighbors
        const nextTiles = this.getConnectedNeighbors(arrived).filter(
          (n) => !pkt.visitedCells.has(`${n.x},${n.y}`),
        );

        if (nextTiles.length === 0) {
          pkt.alive = false;
          if (!this.lastFailReason) {
            this.lastFailReason = 'Spore pathway dead-ended! Complete the route to the Final Host.';
            this.lastFailTile = { x: arrived.x, y: arrived.y };
          }
        } else {
          // Reuse current packet for first branch, clone for additional branches
          const first = nextTiles[0];
          pkt.fromX = arrived.x;
          pkt.fromY = arrived.y;
          pkt.toX = first.x;
          pkt.toY = first.y;

          for (let i = 1; i < nextTiles.length; i++) {
            const branch = nextTiles[i];
            newlySpawned.push({
              id: this.nextPacketId++,
              x: arrived.x,
              y: arrived.y,
              fromX: arrived.x,
              fromY: arrived.y,
              toX: branch.x,
              toY: branch.y,
              progress: 0,
              delayRemaining: pkt.delayRemaining,
              alive: true,
              reachedTarget: false,
              visitedHosts: new Set(pkt.visitedHosts),
              visitedCells: new Set(pkt.visitedCells),
              trail: [],
            });
          }
        }
      } else {
        pkt.x = pkt.fromX + (pkt.toX - pkt.fromX) * pkt.progress;
        pkt.y = pkt.fromY + (pkt.toY - pkt.fromY) * pkt.progress;
      }
    }

    if (newlySpawned.length > 0) {
      this.packets.push(...newlySpawned);
    }

    // Time limit check
    if (this.elapsed >= this.level.timeLimit) {
      this.phase = 'failed';
      this.failReason = 'Spore vitality expired before completing the life cycle!';
      this.failTile = null;
      if (this.stormActive) {
        this.stormActive = false;
        this.callbacks.onStormChange?.(false);
      }
      this.callbacks.onFail?.(this.failReason);
      return this.getResult();
    }

    // All packets dead check
    const anyAlive = this.packets.some((p) => p.alive);
    if (!anyAlive) {
      this.phase = 'failed';
      this.failReason =
        this.lastFailReason || 'Spore pulse dissipated before reaching the Final Host.';
      this.failTile = this.lastFailTile;
      if (this.stormActive) {
        this.stormActive = false;
        this.callbacks.onStormChange?.(false);
      }
      this.callbacks.onFail?.(this.failReason);
    }

    return this.getResult();
  }

  private flashAdjacentGuards(x: number, y: number): void {
    const dirs: Direction[] = [0, 1, 2, 3];
    for (const d of dirs) {
      const { dx, dy } = DIR_DELTA[d];
      const n = this.getTile(x + dx, y + dy);
      if (n && n.kind === 'guard') {
        n.alertFlash = 1;
      }
    }
  }

  public getNextStormIn(): number | null {
    if (this.level.storms.length === 0) return null;
    if (this.stormActive) return 0;
    for (const w of this.level.storms) {
      if (w.start > this.elapsed) {
        return Math.max(0, w.start - this.elapsed);
      }
    }
    return null;
  }

  public getResult(): SimResult {
    return {
      phase: this.phase,
      elapsed: this.elapsed,
      stormActive: this.stormActive,
      nextStormIn: this.getNextStormIn(),
      hijackedHosts: this.hijackedHosts,
      requiredHosts: this.requiredHosts,
      failReason: this.failReason,
      failTile: this.failTile,
    };
  }
}
