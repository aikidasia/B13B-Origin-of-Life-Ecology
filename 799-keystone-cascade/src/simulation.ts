import { BIOME_LEVELS } from './levels';
import type {
  FoodEdge,
  GridTile,
  SimState,
  SpeciesNode,
} from './types';
import type { SfxName } from './audio';

export const ACTION_COSTS = {
  rewild: 20,
  revive: 30,
  purge: 25,
  bridge: 15,
  douse: 20,
} as const;

export interface SimCallbacks {
  onSfx?: (name: SfxName) => void;
}

export function createSimState(levelIndex: number, screen: SimState['screen'] = 'playing'): SimState {
  const safeIdx = Math.max(0, Math.min(BIOME_LEVELS.length - 1, levelIndex));
  const level = BIOME_LEVELS[safeIdx];

  const tiles: GridTile[][] = [];
  for (let r = 0; r < level.rows; r++) {
    const rowTiles: GridTile[] = [];
    for (let c = 0; c < level.cols; c++) {
      const terrain = level.tileTerrains[r]?.[c] ?? 'meadow';
      rowTiles.push({
        col: c,
        row: r,
        terrain,
        state: 'healthy',
        stateTimer: 0,
        highlightPulse: 0,
      });
    }
    tiles.push(rowTiles);
  }

  for (const frag of level.initialFragmented) {
    if (tiles[frag.row]?.[frag.col]) {
      tiles[frag.row][frag.col].state = 'fragmented';
    }
  }

  const nodes: SpeciesNode[] = level.species.map((tpl, idx) => ({
    ...tpl,
    health: tpl.initialHealth,
    foodSupply: 85,
    starveTimer: 0,
    shieldTimer: 0,
    pulsePhase: idx * 0.9,
    collapsed: false,
    migrating: false,
    visualX: tpl.col,
    visualY: tpl.row,
  }));

  const edges: FoodEdge[] = level.edges.map((e) => ({ ...e }));

  const sim: SimState = {
    levelIndex: safeIdx,
    level,
    tiles,
    nodes,
    edges,
    rp: level.startingRp,
    maxRp: 100,
    elapsed: 0,
    biodiversity: 82,
    score: 0,
    invasivesCleared: 0,
    tilesBridged: 0,
    rewildsUsed: 0,
    migrationsCount: 0,
    wildfireTimer: level.wildfireInterval > 0 ? level.wildfireInterval * 0.65 : 9999,
    invasiveTimer: level.invasiveInterval * 0.8,
    invasiveCounter: 1,
    cascadeWarningCooldown: 0,
    particles: [],
    migrationTrails: [],
    banner: null,
    collapseReason: '',
    screen,
  };

  sim.biodiversity = computeBiodiversity(sim);
  return sim;
}

export function computeBiodiversity(sim: SimState): number {
  let weightedSum = 0;
  let totalWeight = 0;
  for (const n of sim.nodes) {
    if (n.trophic === 'invasive') continue;
    const w = n.isKeystone ? 1.65 : 1.0;
    weightedSum += Math.max(0, n.health) * w;
    totalWeight += 100 * w;
  }
  if (totalWeight <= 0) return 0;
  return Math.round((weightedSum / totalWeight) * 100);
}

export function setBanner(sim: SimState, text: string, tone: 'warn' | 'danger' | 'good', duration = 4.0): void {
  sim.banner = { text, tone, timer: duration };
}

function getTile(sim: SimState, col: number, row: number): GridTile | null {
  return sim.tiles[row]?.[col] ?? null;
}

function isTileOccupied(sim: SimState, col: number, row: number): boolean {
  return sim.nodes.some((n) => n.col === col && n.row === row && !n.collapsed);
}

export function spawnBurst(
  sim: SimState,
  gridCol: number,
  gridRow: number,
  color: string,
  count = 14,
  label?: string,
): void {
  sim.particles.push({
    x: gridCol,
    y: gridRow,
    vx: 0,
    vy: 0,
    life: 0.55,
    maxLife: 0.55,
    size: 1.0,
    color,
    kind: 'ring',
  });

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 0.7 + Math.random() * 1.4;
    sim.particles.push({
      x: gridCol,
      y: gridRow,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
      size: 2.5 + Math.random() * 3,
      color,
      kind: 'spark',
    });
  }

  if (label) {
    sim.particles.push({
      x: gridCol,
      y: gridRow - 0.25,
      vx: 0,
      vy: -0.55,
      life: 1.15,
      maxLife: 1.15,
      size: 14,
      color,
      kind: 'text',
      text: label,
    });
  }
}

export function stepSimulation(sim: SimState, rawDt: number, cb: SimCallbacks = {}): void {
  const dt = Math.min(0.1, Math.max(0, rawDt));
  if (dt <= 0) return;

  // Always animate visual interpolation, particles, and trails
  for (const n of sim.nodes) {
    n.pulsePhase += dt * (n.health < 40 && !n.collapsed ? 5.5 : 2.4);
    n.visualX += (n.col - n.visualX) * Math.min(1, dt * 7);
    n.visualY += (n.row - n.visualY) * Math.min(1, dt * 7);
    if (Math.hypot(n.col - n.visualX, n.row - n.visualY) < 0.04) {
      n.migrating = false;
    }
  }

  for (let i = sim.particles.length - 1; i >= 0; i--) {
    const p = sim.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'spark') {
      p.vx *= 0.94;
      p.vy *= 0.94;
    }
    if (p.life <= 0) sim.particles.splice(i, 1);
  }

  for (let i = sim.migrationTrails.length - 1; i >= 0; i--) {
    const tr = sim.migrationTrails[i];
    tr.progress += dt * 0.95;
    if (tr.progress >= 1) sim.migrationTrails.splice(i, 1);
  }

  if (sim.banner) {
    sim.banner.timer -= dt;
    if (sim.banner.timer <= 0) sim.banner = null;
  }

  // On title screen, run gentle ambient motion only (no collapse)
  if (sim.screen !== 'playing') return;

  sim.elapsed += dt;
  sim.rp = Math.min(sim.maxRp, sim.rp + sim.level.rpRegenRate * dt);
  if (sim.cascadeWarningCooldown > 0) sim.cascadeWarningCooldown -= dt;

  // 1. Update Wildfire / Tile Timers
  for (const row of sim.tiles) {
    for (const tile of row) {
      if (tile.highlightPulse > 0) tile.highlightPulse = Math.max(0, tile.highlightPulse - dt * 2);
      if (tile.state === 'wildfire_warn') {
        tile.stateTimer -= dt;
        if (tile.stateTimer <= 0) {
          tile.state = 'wildfire';
          tile.stateTimer = 10.5;
          cb.onSfx?.('wildfire');
          setBanner(sim, 'Wildfire ignited! Species fleeing the burn zone!', 'danger', 4.0);
        }
      } else if (tile.state === 'wildfire') {
        tile.stateTimer -= dt;
        if (Math.random() < dt * 4) {
          sim.particles.push({
            x: tile.col + (Math.random() - 0.5) * 0.55,
            y: tile.row + (Math.random() - 0.5) * 0.45,
            vx: (Math.random() - 0.5) * 0.35,
            vy: -0.6 - Math.random() * 0.5,
            life: 0.65,
            maxLife: 0.65,
            size: 3 + Math.random() * 2.5,
            color: Math.random() > 0.4 ? '#ff7b29' : '#ffd166',
            kind: 'ember',
          });
        }
        if (tile.stateTimer <= 0) {
          tile.state = 'fragmented';
          tile.stateTimer = 0;
          setBanner(sim, 'Wildfire burned out, leaving fragmented habitat.', 'warn', 3.2);
        }
      }
    }
  }

  // Trigger periodic Wildfire patch
  if (sim.level.wildfireInterval > 0) {
    sim.wildfireTimer -= dt;
    if (sim.wildfireTimer <= 0) {
      sim.wildfireTimer = sim.level.wildfireInterval;
      triggerWildfire(sim, cb);
    }
  }

  // Trigger periodic Invasive Incursion
  sim.invasiveTimer -= dt;
  if (sim.invasiveTimer <= 0) {
    sim.invasiveTimer = sim.level.invasiveInterval;
    spawnInvasive(sim, cb);
  }

  // 2. Build node lookup map
  const nodeMap = new Map<string, SpeciesNode>();
  for (const n of sim.nodes) nodeMap.set(n.id, n);

  // Count healthy vs collapsed keystones
  let activeKeystones = 0;
  let totalKeystones = 0;
  for (const n of sim.nodes) {
    if (n.isKeystone) {
      totalKeystones++;
      if (!n.collapsed && n.health >= 25) activeKeystones++;
    }
  }
  const keystoneRatio = totalKeystones > 0 ? activeKeystones / totalKeystones : 1;

  // 3. Evaluate food supply & trophic dynamics for each node
  let newlyStarving = false;
  let newlyCollapsedName: string | null = null;

  for (const n of sim.nodes) {
    if (n.shieldTimer > 0) n.shieldTimer = Math.max(0, n.shieldTimer - dt);

    if (n.trophic === 'invasive') {
      // Invasives slowly strengthen if ignored
      if (!n.collapsed) {
        n.health = Math.min(100, n.health + 1.6 * dt);
        n.foodSupply = 100;
      }
      continue;
    }

    if (n.collapsed) {
      n.foodSupply = 0;
      continue;
    }

    const tile = getTile(sim, n.col, n.row);
    const onWildfire = tile?.state === 'wildfire';
    const onFragmented = tile?.state === 'fragmented';

    // Gather incoming food / mutualism / keystone_control / invasive_drain edges
    const incomingFood: FoodEdge[] = [];
    let mutualismBoost = 0;
    let keystonePenalty = 0;
    let invasiveDrain = 0;

    for (const e of sim.edges) {
      if (e.to !== n.id) continue;
      const src = nodeMap.get(e.from);
      if (!src) continue;

      if (e.type === 'food') {
        incomingFood.push(e);
      } else if (e.type === 'mutualism') {
        if (!src.collapsed) {
          mutualismBoost += (src.health / 100) * e.strength * 2.2;
        }
      } else if (e.type === 'keystone_control') {
        if (src.collapsed || src.health < 35) {
          // Keystone Jenga pull! Missing keystone destabilizes protected species
          keystonePenalty += (1 - src.health / 35) * e.strength * 5.8;
        } else {
          mutualismBoost += (src.health / 100) * e.strength * 1.4;
        }
      } else if (e.type === 'invasive_drain') {
        if (!src.collapsed) {
          invasiveDrain += (0.55 + (src.health / 100) * 0.45) * e.strength * 6.4;
        }
      }
    }

    // Compute foodSupply (0..100)
    let foodSupply = 88;
    if (incomingFood.length > 0) {
      let sum = 0;
      let weight = 0;
      for (const e of incomingFood) {
        const src = nodeMap.get(e.from);
        if (!src) continue;
        const srcTile = getTile(sim, src.col, src.row);
        const corridorFactor =
          (srcTile?.state === 'fragmented' || onFragmented ? 0.72 : 1.0) *
          (srcTile?.state === 'wildfire' || onWildfire ? 0.55 : 1.0);
        const contrib = src.collapsed ? 0 : src.health * corridorFactor;
        sum += contrib * e.strength;
        weight += e.strength;
      }
      foodSupply = weight > 0 ? Math.min(100, (sum / weight) * 1.08) : 85;
    } else if (n.trophic === 'producer') {
      // Base producer relies on tile health + sunlight
      foodSupply = onWildfire ? 18 : onFragmented ? 55 : 92;
    }

    // Invasive drain directly reduces effective food supply (hoarding!)
    foodSupply = Math.max(0, Math.min(100, foodSupply - invasiveDrain * 5.2));
    n.foodSupply = foodSupply;

    // Health delta calculation
    let delta = 0;

    // Natural gentle ambient pressure so player must stay engaged (stronger on higher levels)
    const ambientPressure = 0.55 + sim.levelIndex * 0.28 + (1 - keystoneRatio) * 2.4;
    delta -= ambientPressure;

    if (foodSupply < 38) {
      // Starvation! Dependent predators/herbivores die off rapidly
      const deficit = (38 - foodSupply) / 38;
      delta -= 3.8 + deficit * 7.8;
      n.starveTimer += dt;
      if (n.starveTimer > 1.2 && n.health < 55) {
        newlyStarving = true;
      }
    } else if (foodSupply >= 64) {
      // Healthy surplus allows slow natural recovery
      delta += ((foodSupply - 60) / 40) * 2.3;
      n.starveTimer = Math.max(0, n.starveTimer - dt * 1.5);
    } else {
      n.starveTimer = Math.max(0, n.starveTimer - dt * 0.5);
    }

    delta += mutualismBoost;
    delta -= keystonePenalty;
    delta -= invasiveDrain;

    if (onFragmented) delta -= 1.8;
    if (onWildfire) {
      delta -= 8.5;
      n.starveTimer += dt * 2.2;
    }

    // Shield from recent Rewild cushions negative drain
    if (n.shieldTimer > 0 && delta < 0) {
      delta *= 0.2;
    }

    n.health = Math.max(0, Math.min(100, n.health + delta * dt));

    // Migration Wave check: starving or burning mobile species abandon their tile
    if (n.mobile && !n.collapsed && (onWildfire || (n.starveTimer > 4.2 && n.health < 52))) {
      const migrated = attemptMigration(sim, n, cb);
      if (migrated) {
        n.starveTimer = 0;
      }
    }

    // Species Collapse check
    if (n.health <= 0 && !n.collapsed) {
      n.collapsed = true;
      n.health = 0;
      newlyCollapsedName = n.name;
      spawnBurst(sim, n.col, n.row, '#ff3b6b', 20, `${n.shortName} Collapsed!`);
    }
  }

  if (newlyCollapsedName) {
    cb.onSfx?.('collapse');
    setBanner(sim, `TROPHIC CASCADE: ${newlyCollapsedName} collapsed!`, 'danger', 4.5);
  } else if (newlyStarving && sim.cascadeWarningCooldown <= 0) {
    sim.cascadeWarningCooldown = 6.5;
    cb.onSfx?.('cascade');
    setBanner(sim, 'Cascade Warning: Low food supply starving dependent species!', 'warn', 3.5);
  }

  // 4. Recompute Biodiversity & Score
  sim.biodiversity = computeBiodiversity(sim);
  sim.score = Math.round(
    sim.elapsed * 8 +
      sim.biodiversity * 6 +
      sim.invasivesCleared * 120 +
      sim.tilesBridged * 75,
  );

  // 5. Win / Loss Checks
  if (sim.biodiversity < sim.level.collapseThreshold) {
    sim.screen = 'gameover';
    const collapsedNames = sim.nodes
      .filter((n) => n.trophic !== 'invasive' && n.collapsed)
      .map((n) => n.name);
    sim.collapseReason =
      collapsedNames.length > 0
        ? `Trophic cascade triggered after ${collapsedNames.slice(0, 2).join(' & ')} collapsed, plunging biodiversity below ${sim.level.collapseThreshold}%.`
        : `Biodiversity fell below the ${sim.level.collapseThreshold}% critical threshold.`;
    cb.onSfx?.('defeat');
    return;
  }

  if (sim.elapsed >= sim.level.durationSeconds) {
    sim.screen = 'victory';
    sim.score += sim.biodiversity * 10;
    cb.onSfx?.('victory');
  }
}

function triggerWildfire(sim: SimState, cb: SimCallbacks): void {
  const candidates: GridTile[] = [];
  for (const row of sim.tiles) {
    for (const t of row) {
      if (t.state === 'healthy') {
        candidates.push(t);
      }
    }
  }
  if (candidates.length === 0) return;

  // Prefer tiles that have or border a species so it's dramatic & meaningful
  const occupiedCandidates = candidates.filter((t) =>
    sim.nodes.some((n) => !n.collapsed && Math.abs(n.col - t.col) <= 1 && Math.abs(n.row - t.row) <= 1),
  );
  const pool = occupiedCandidates.length > 0 ? occupiedCandidates : candidates;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  pick.state = 'wildfire_warn';
  pick.stateTimer = 2.8;

  // On level 3, occasionally ignite a second adjacent tile
  if (sim.levelIndex >= 2) {
    const adj = getTile(sim, pick.col + 1, pick.row) ?? getTile(sim, pick.col, pick.row + 1);
    if (adj && adj.state === 'healthy') {
      adj.state = 'wildfire_warn';
      adj.stateTimer = 3.2;
    }
  }

  cb.onSfx?.('wildfire');
  setBanner(sim, 'Wildfire Watch: Heat patch forming! Douse with Bridge tool.', 'warn', 3.8);
}

function spawnInvasive(sim: SimState, cb: SimCallbacks): void {
  const activeInvasives = sim.nodes.filter((n) => n.trophic === 'invasive' && !n.collapsed).length;
  if (activeInvasives >= 2 + sim.levelIndex) return;

  // Find an empty tile near a living native producer or herbivore
  const openTiles: GridTile[] = [];
  for (const row of sim.tiles) {
    for (const t of row) {
      if (t.state === 'healthy' && !isTileOccupied(sim, t.col, t.row)) {
        openTiles.push(t);
      }
    }
  }
  if (openTiles.length === 0) return;

  const nativeTargets = sim.nodes.filter(
    (n) => !n.collapsed && (n.trophic === 'producer' || n.trophic === 'herbivore' || n.trophic === 'pollinator'),
  );
  if (nativeTargets.length === 0) return;

  // Pick tile closest to a random native target
  const target = nativeTargets[Math.floor(Math.random() * nativeTargets.length)];
  openTiles.sort(
    (a, b) =>
      Math.hypot(a.col - target.col, a.row - target.row) -
      Math.hypot(b.col - target.col, b.row - target.row),
  );
  const spawnTile = openTiles[0];

  const pool = sim.level.invasivePool;
  const tpl = pool[sim.invasiveCounter % pool.length];
  const id = `inv_${++sim.invasiveCounter}`;

  const invNode: SpeciesNode = {
    id,
    name: tpl.name,
    shortName: tpl.shortName,
    trophic: 'invasive',
    isKeystone: false,
    col: spawnTile.col,
    row: spawnTile.row,
    initialHealth: 78,
    health: 78,
    foodSupply: 100,
    starveTimer: 0,
    shieldTimer: 0,
    pulsePhase: 0,
    collapsed: false,
    migrating: false,
    visualX: spawnTile.col,
    visualY: spawnTile.row,
    description: tpl.description,
    mobile: false,
  };

  sim.nodes.push(invNode);

  // Connect invasive drain edges to the 2 nearest living native nodes
  const nearest = [...nativeTargets]
    .sort(
      (a, b) =>
        Math.hypot(a.col - spawnTile.col, a.row - spawnTile.row) -
        Math.hypot(b.col - spawnTile.col, b.row - spawnTile.row),
    )
    .slice(0, 2);

  for (const victim of nearest) {
    sim.edges.push({
      from: id,
      to: victim.id,
      type: 'invasive_drain',
      strength: 0.85,
    });
  }

  spawnBurst(sim, spawnTile.col, spawnTile.row, '#ff3b6b', 14, `${tpl.shortName}!`);
  cb.onSfx?.('cascade');
  setBanner(sim, `Invasive Alert: ${tpl.name} is hoarding native food!`, 'danger', 4.0);
}

function attemptMigration(sim: SimState, node: SpeciesNode, cb: SimCallbacks): boolean {
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
  ];

  let bestTile: GridTile | null = null;
  let bestScore = -999;

  for (const [dc, dr] of dirs) {
    const t = getTile(sim, node.col + dc, node.row + dr);
    if (!t || t.state !== 'healthy') continue;
    if (isTileOccupied(sim, t.col, t.row)) continue;

    // Prefer tiles closer to the center / healthy neighbors
    let score = 10 - Math.hypot(dc, dr);
    for (const other of sim.nodes) {
      if (other.trophic === 'invasive' && !other.collapsed) {
        const d = Math.hypot(other.col - t.col, other.row - t.row);
        if (d < 2) score -= 5;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTile = t;
    }
  }

  if (!bestTile) return false;

  const oldCol = node.col;
  const oldRow = node.row;
  node.col = bestTile.col;
  node.row = bestTile.row;
  node.migrating = true;
  sim.migrationsCount++;

  sim.migrationTrails.push({
    fromCol: oldCol,
    fromRow: oldRow,
    toCol: bestTile.col,
    toRow: bestTile.row,
    color: node.isKeystone ? '#c77dff' : '#4cc9f0',
    progress: 0,
    speciesName: node.shortName,
  });

  cb.onSfx?.('migration');
  setBanner(sim, `Migration Wave: ${node.name} relocated to healthier habitat!`, 'warn', 3.4);
  return true;
}

// --- Player Actions ---

export function applyRewild(sim: SimState, nodeId: string, cb: SimCallbacks = {}): boolean {
  const node = sim.nodes.find((n) => n.id === nodeId);
  if (!node || node.trophic === 'invasive') return false;

  const cost = node.collapsed ? ACTION_COSTS.revive : ACTION_COSTS.rewild;
  if (sim.rp < cost) {
    cb.onSfx?.('error');
    setBanner(sim, `Need ${cost} RP to ${node.collapsed ? 'revive' : 'rewild'} ${node.shortName}.`, 'warn', 2.2);
    return false;
  }

  sim.rp -= cost;
  sim.rewildsUsed++;
  if (node.collapsed) {
    node.collapsed = false;
    node.health = 58;
    node.shieldTimer = 5.0;
    spawnBurst(sim, node.col, node.row, '#2ee6a6', 20, `Revived!`);
    setBanner(sim, `Rewilded ${node.name} back into the food web!`, 'good', 3.0);
  } else {
    const boost = node.isKeystone ? 46 : 38;
    node.health = Math.min(100, node.health + boost);
    node.shieldTimer = 4.5;
    node.starveTimer = 0;
    spawnBurst(sim, node.col, node.row, node.isKeystone ? '#ffd166' : '#2ee6a6', 16, `+${boost}%`);
  }

  sim.biodiversity = computeBiodiversity(sim);
  cb.onSfx?.('rewild');
  return true;
}

export function applyPurgeInvasive(sim: SimState, nodeId: string, cb: SimCallbacks = {}): boolean {
  const idx = sim.nodes.findIndex((n) => n.id === nodeId);
  if (idx < 0) return false;
  const node = sim.nodes[idx];
  if (node.trophic !== 'invasive') return false;

  if (sim.rp < ACTION_COSTS.purge) {
    cb.onSfx?.('error');
    setBanner(sim, `Need ${ACTION_COSTS.purge} RP to purge ${node.shortName}.`, 'warn', 2.2);
    return false;
  }

  sim.rp -= ACTION_COSTS.purge;
  sim.invasivesCleared++;
  spawnBurst(sim, node.col, node.row, '#ff3b6b', 22, `Purged!`);

  // Remove invasive node & its drain edges
  sim.nodes.splice(idx, 1);
  sim.edges = sim.edges.filter((e) => e.from !== nodeId && e.to !== nodeId);

  // Small relief boost to RP and biodiversity
  sim.rp = Math.min(sim.maxRp, sim.rp + 6);
  setBanner(sim, `Cleared ${node.name}! Native food sources stabilized.`, 'good', 3.0);
  cb.onSfx?.('purge');
  return true;
}

export function applyBridgeTile(sim: SimState, col: number, row: number, cb: SimCallbacks = {}): boolean {
  const tile = getTile(sim, col, row);
  if (!tile || tile.state === 'healthy') return false;

  const isFire = tile.state === 'wildfire' || tile.state === 'wildfire_warn';
  const cost = isFire ? ACTION_COSTS.douse : ACTION_COSTS.bridge;
  if (sim.rp < cost) {
    cb.onSfx?.('error');
    setBanner(sim, `Need ${cost} RP to ${isFire ? 'douse wildfire' : 'bridge corridor'}.`, 'warn', 2.2);
    return false;
  }

  sim.rp -= cost;
  sim.tilesBridged++;
  tile.state = 'healthy';
  tile.stateTimer = 0;
  tile.highlightPulse = 1.0;

  spawnBurst(sim, col, row, '#4cc9f0', 18, isFire ? 'Doused!' : 'Bridged!');

  // Heal adjacent native species slightly for restored habitat corridor
  for (const n of sim.nodes) {
    if (n.trophic !== 'invasive' && !n.collapsed) {
      if (Math.hypot(n.col - col, n.row - row) <= 1.5) {
        n.health = Math.min(100, n.health + 8);
      }
    }
  }

  setBanner(sim, isFire ? 'Wildfire doused and habitat restored!' : 'Habitat corridor bridged!', 'good', 2.8);
  cb.onSfx?.('bridge');
  return true;
}
