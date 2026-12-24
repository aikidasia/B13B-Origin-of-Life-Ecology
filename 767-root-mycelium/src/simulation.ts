import EventEmitter from 'eventemitter3';
import {
  COLORS,
  FILAMENT_COST,
  HUB_COST,
  INITIAL_ACID_POCKETS,
  INITIAL_FUNGI,
  INITIAL_TREES,
  MAX_FILAMENT_LENGTH,
  MIN_HUB_CLEARANCE,
  SEASON_DURATION_SEC,
  SEASONS,
  SOIL_BOTTOM_Y,
  SOIL_TOP_Y,
  SURFACE_Y,
  VICTORY_SCORE,
  WORLD_WIDTH,
} from './constants';
import type {
  AcidPocket,
  FilamentLink,
  FloatingCallout,
  GameStateSnapshot,
  NetworkNode,
  ParasiticOrchid,
  ResourceKind,
  ResourcePacket,
  ScreenState,
  SeasonEventKind,
  ToolMode,
} from './types';

export interface SimEvents {
  sfx: (name: 'connect' | 'sever' | 'hub' | 'trade' | 'relay' | 'alert' | 'click') => void;
  stateChanged: (snapshot: GameStateSnapshot) => void;
  eventBanner: (text: string, kind: SeasonEventKind) => void;
}

export class ForestNetworkSim extends EventEmitter<SimEvents> {
  public screen: ScreenState = 'title';
  public mode: ToolMode = 'weave';
  public score = 0;
  public bestScore = 0;
  public biomass = 65;
  public canopyHealth = 100;
  public seasonIndex = 0;
  public seasonTimer = 0;
  public activeEvent: SeasonEventKind = 'calm';
  public eventTimer = 0;
  public endless = false;
  public paused = false;

  public nodes: NetworkNode[] = [];
  public links: FilamentLink[] = [];
  public packets: ResourcePacket[] = [];
  public orchids: ParasiticOrchid[] = [];
  public acidPockets: AcidPocket[] = [];
  public callouts: FloatingCallout[] = [];

  public elapsed = 0;
  private idCounter = 1;
  private orchidSpawnTimer = 14;
  private insectAttackTimer = 19;
  private nextEventCooldown = 22;
  private rngState = 133742;

  constructor() {
    super();
    this.resetWorld('title');
  }

  private rand(): number {
    // Deterministic xorshift32 for reproducible sim() stepping
    let x = this.rngState;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.rngState = x >>> 0;
    return this.rngState / 4294967296;
  }

  private nextId(prefix: string): string {
    return `${prefix}_${this.idCounter++}`;
  }

  public resetWorld(targetScreen: ScreenState = 'playing'): void {
    this.screen = targetScreen;
    this.mode = 'weave';
    this.score = 0;
    this.biomass = 65;
    this.canopyHealth = 100;
    this.seasonIndex = 0;
    this.seasonTimer = 0;
    this.activeEvent = 'calm';
    this.eventTimer = 0;
    this.endless = false;
    this.paused = false;
    this.elapsed = 0;
    this.idCounter = 1;
    this.rngState = 133742;
    this.orchidSpawnTimer = 15;
    this.insectAttackTimer = 21;
    this.nextEventCooldown = 24;

    this.nodes = [];
    this.links = [];
    this.packets = [];
    this.orchids = [];
    this.acidPockets = [];
    this.callouts = [];

    for (const p of INITIAL_ACID_POCKETS) {
      this.acidPockets.push({
        id: this.nextId('acid'),
        x: p.x,
        y: p.y,
        rx: p.rx,
        ry: p.ry,
        pulsePhase: this.rand() * Math.PI * 2,
      });
    }

    for (const t of INITIAL_TREES) {
      this.nodes.push({
        id: this.nextId('tree'),
        kind: 'tree',
        x: t.x,
        y: t.y,
        radius: 34,
        health: 86,
        sugar: 60,
        mineral: 55,
        fairness: 0.5,
        emitTimer: 1.2 + this.rand() * 1.4,
        insectTimer: 0,
        warnedTimer: 0,
        pulse: 0.3,
        mushrooms: [],
      });
    }

    for (const f of INITIAL_FUNGI) {
      this.nodes.push({
        id: this.nextId('fungus'),
        kind: 'fungus',
        x: f.x,
        y: f.y,
        radius: 30,
        health: 84,
        sugar: 50,
        mineral: 65,
        fairness: 0.5,
        emitTimer: 1.4 + this.rand() * 1.5,
        insectTimer: 0,
        warnedTimer: 0,
        pulse: 0.2,
        mushrooms: [],
      });
    }

    // Starter central hub and two clean starter trade routes so the subterranean world is alive on frame 1
    const starterHub = this.createHubNode(640, 295);
    this.nodes.push(starterHub);

    const trees = this.nodes.filter((n) => n.kind === 'tree');
    const fungi = this.nodes.filter((n) => n.kind === 'fungus');
    // Connect middle & mid-left trees -> starter hub -> left-mid & right-mid fungi
    this.addLinkRaw(trees[2].id, starterHub.id);
    this.addLinkRaw(trees[1].id, starterHub.id);
    this.addLinkRaw(starterHub.id, fungi[4].id);
    this.addLinkRaw(starterHub.id, fungi[5].id);

    // Seed initial traveling packets for instant visual life
    this.emitPacket(trees[2], 'sugar');
    this.emitPacket(fungi[4], 'mineral');

    this.emit('stateChanged', this.getSnapshot());
  }

  private createHubNode(x: number, y: number): NetworkNode {
    return {
      id: this.nextId('hub'),
      kind: 'hub',
      x,
      y,
      radius: 28,
      health: 100,
      sugar: 50,
      mineral: 50,
      fairness: 1,
      emitTimer: 99,
      insectTimer: 0,
      warnedTimer: 0,
      pulse: 0.8,
      mushrooms: [],
    };
  }

  public getSeasonLabel(): string {
    const name = SEASONS[this.seasonIndex % SEASONS.length];
    const year = Math.floor(this.seasonIndex / SEASONS.length) + 1;
    return `${name} ${year}`;
  }

  public getSnapshot(): GameStateSnapshot {
    const trees = this.nodes.filter((n) => n.kind === 'tree');
    const livingTrees = trees.filter((t) => t.health > 10).length;
    return {
      screen: this.screen,
      score: Math.floor(this.score),
      bestScore: Math.floor(this.bestScore),
      biomass: Math.floor(this.biomass),
      canopyHealth: Math.round(this.canopyHealth),
      seasonIndex: this.seasonIndex,
      seasonName: this.getSeasonLabel(),
      activeEvent: this.activeEvent,
      eventTimer: Math.max(0, Math.ceil(this.eventTimer)),
      mode: this.mode,
      nodeCount: this.nodes.length,
      linkCount: this.links.length,
      orchidCount: this.orchids.length,
      endless: this.endless,
      lives: livingTrees,
      player: { x: 640, y: 295 },
    };
  }

  public getNode(id: string): NetworkNode | undefined {
    return this.nodes.find((n) => n.id === id);
  }

  public getLink(id: string): FilamentLink | undefined {
    return this.links.find((l) => l.id === id);
  }

  public setMode(mode: ToolMode): void {
    this.mode = mode;
    this.emit('sfx', 'click');
    this.emit('stateChanged', this.getSnapshot());
  }

  public canConnect(aId: string, bId: string): { ok: boolean; reason?: string; inAcid?: boolean } {
    if (aId === bId) return { ok: false, reason: 'Same node' };
    const a = this.getNode(aId);
    const b = this.getNode(bId);
    if (!a || !b) return { ok: false, reason: 'Invalid node' };
    const exists = this.links.some(
      (l) => (l.aId === aId && l.bId === bId) || (l.aId === bId && l.bId === aId)
    );
    if (exists) return { ok: false, reason: 'Already linked' };
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (dist > MAX_FILAMENT_LENGTH) return { ok: false, reason: 'Too far — build a Hub!' };
    if (this.biomass < FILAMENT_COST) return { ok: false, reason: 'Need 4 Biomass' };
    const inAcid = this.segmentHitsAcid(a.x, a.y, b.x, b.y);
    return { ok: true, inAcid };
  }

  public connectNodes(aId: string, bId: string): boolean {
    if (this.screen !== 'playing') return false;
    const check = this.canConnect(aId, bId);
    if (!check.ok) {
      const a = this.getNode(aId);
      const b = this.getNode(bId);
      if (a && b && check.reason && check.reason !== 'Same node') {
        this.addCallout((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, check.reason, '#ffb4a2');
      }
      return false;
    }
    this.biomass -= FILAMENT_COST;
    const link = this.addLinkRaw(aId, bId);
    const a = this.getNode(aId)!;
    const b = this.getNode(bId)!;
    if (link.inAcid) {
      this.addCallout((a.x + b.x) * 0.5, (a.y + b.y) * 0.5 - 10, 'Acid Hazard!', '#c6f64c');
      this.emit('sfx', 'alert');
    } else {
      this.emit('sfx', 'connect');
    }
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  private addLinkRaw(aId: string, bId: string): FilamentLink {
    const a = this.getNode(aId)!;
    const b = this.getNode(bId)!;
    const hasHub = a.kind === 'hub' || b.kind === 'hub';
    const link: FilamentLink = {
      id: this.nextId('link'),
      aId,
      bId,
      integrity: 100,
      inAcid: this.segmentHitsAcid(a.x, a.y, b.x, b.y),
      speedMult: hasHub ? 1.65 : 1.0,
      activity: 0.7,
    };
    this.links.push(link);
    return link;
  }

  public pruneLink(linkId: string): boolean {
    const idx = this.links.findIndex((l) => l.id === linkId);
    if (idx === -1) return false;
    const link = this.links[idx];
    const a = this.getNode(link.aId);
    const b = this.getNode(link.bId);
    this.links.splice(idx, 1);
    this.packets = this.packets.filter((p) => p.linkId !== linkId);
    for (const o of this.orchids) {
      if (o.targetLinkId === linkId) {
        o.targetLinkId = null;
      }
    }
    this.biomass = Math.min(999, this.biomass + 2);
    if (a && b) {
      this.addCallout((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, 'Pruned +2', '#ffd166');
    }
    this.emit('sfx', 'sever');
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  public canPlaceHub(x: number, y: number): { ok: boolean; reason?: string } {
    if (this.biomass < HUB_COST) return { ok: false, reason: `Need ${HUB_COST} Biomass` };
    if (x < 70 || x > WORLD_WIDTH - 70 || y < SOIL_TOP_Y + 46 || y > SOIL_BOTTOM_Y - 26) {
      return { ok: false, reason: 'Place inside soil' };
    }
    for (const acid of this.acidPockets) {
      const dx = (x - acid.x) / (acid.rx + 22);
      const dy = (y - acid.y) / (acid.ry + 22);
      if (dx * dx + dy * dy <= 1) {
        return { ok: false, reason: 'Too close to Acid!' };
      }
    }
    for (const node of this.nodes) {
      if (Math.hypot(x - node.x, y - node.y) < MIN_HUB_CLEARANCE) {
        return { ok: false, reason: 'Too close to node' };
      }
    }
    return { ok: true };
  }

  public placeHub(x: number, y: number): NetworkNode | null {
    if (this.screen !== 'playing') return null;
    const check = this.canPlaceHub(x, y);
    if (!check.ok) {
      if (check.reason) this.addCallout(x, y - 12, check.reason, '#ffb4a2');
      return null;
    }
    this.biomass -= HUB_COST;
    const hub = this.createHubNode(x, y);
    this.nodes.push(hub);
    this.addCallout(x, y - 24, 'Mycelial Hub!', '#ffe28a');
    this.emit('sfx', 'hub');
    // Return to weave mode automatically for smooth flow
    this.mode = 'weave';
    this.emit('stateChanged', this.getSnapshot());
    return hub;
  }

  public pruneOrchid(orchidId: string): boolean {
    const idx = this.orchids.findIndex((o) => o.id === orchidId);
    if (idx === -1) return false;
    const orchid = this.orchids[idx];
    this.orchids.splice(idx, 1);
    this.score += 22;
    this.biomass = Math.min(999, this.biomass + 14);
    this.bestScore = Math.max(this.bestScore, this.score);
    this.addCallout(orchid.x, orchid.y - 18, '+22 Orchid Pruned!', '#f8b7ff');
    this.emit('sfx', 'sever');
    this.checkVictory();
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  public findNodeAt(x: number, y: number, extraRadius = 12): NetworkNode | null {
    let best: NetworkNode | null = null;
    let bestDist = Infinity;
    for (const node of this.nodes) {
      const d = Math.hypot(x - node.x, y - node.y);
      if (d <= node.radius + extraRadius && d < bestDist) {
        best = node;
        bestDist = d;
      }
    }
    return best;
  }

  public findOrchidAt(x: number, y: number, extraRadius = 14): ParasiticOrchid | null {
    for (const o of this.orchids) {
      if (Math.hypot(x - o.x, y - o.y) <= o.radius + extraRadius) {
        return o;
      }
    }
    return null;
  }

  public findLinkAt(x: number, y: number, threshold = 16): FilamentLink | null {
    let best: FilamentLink | null = null;
    let bestDist = threshold;
    for (const link of this.links) {
      const a = this.getNode(link.aId);
      const b = this.getNode(link.bId);
      if (!a || !b) continue;
      const d = this.pointToSegmentDist(x, y, a.x, a.y, b.x, b.y);
      if (d < bestDist) {
        bestDist = d;
        best = link;
      }
    }
    return best;
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(dt, 0.1);
    this.elapsed += clampedDt;

    // Update acid pocket animation phases
    for (const acid of this.acidPockets) {
      acid.pulsePhase += clampedDt * 2.2;
    }

    // Update floating callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life -= clampedDt;
      c.y -= 26 * clampedDt;
      if (c.life <= 0) this.callouts.splice(i, 1);
    }

    // On title/end screens, run ambient packet motion only so backdrop stays alive
    if (this.screen !== 'playing') {
      this.stepAmbientTitle(clampedDt);
      return;
    }

    // 1. Season & Periodic Events
    this.seasonTimer += clampedDt;
    if (this.seasonTimer >= SEASON_DURATION_SEC) {
      this.seasonTimer -= SEASON_DURATION_SEC;
      this.seasonIndex++;
      this.biomass = Math.min(999, this.biomass + 12);
      this.addCallout(WORLD_WIDTH * 0.5, SURFACE_Y + 34, `${this.getSeasonLabel()} Begins (+12 Biomass)`, '#ffe8a3');
      this.emit('stateChanged', this.getSnapshot());
    }

    if (this.activeEvent !== 'calm') {
      this.eventTimer -= clampedDt;
      if (this.eventTimer <= 0) {
        this.activeEvent = 'calm';
        this.eventTimer = 0;
        this.nextEventCooldown = 18 + this.rand() * 10;
        this.emit('eventBanner', '', 'calm');
      }
    } else {
      this.nextEventCooldown -= clampedDt;
      if (this.nextEventCooldown <= 0) {
        const pick = this.rand() < 0.5 ? 'rain' : 'outbreak';
        this.triggerEvent(pick);
      }
    }

    // 2. Spawn Parasitic Orchids
    const orchidRate = this.activeEvent === 'outbreak' ? 1.9 : 1.0;
    this.orchidSpawnTimer -= clampedDt * orchidRate;
    const maxOrchids = this.activeEvent === 'outbreak' ? 4 : 2;
    if (this.orchidSpawnTimer <= 0 && this.orchids.length < maxOrchids && this.links.length > 0) {
      this.spawnOrchid();
      this.orchidSpawnTimer = this.activeEvent === 'outbreak' ? 7.5 : 17 + this.rand() * 8;
    }

    // 3. Trigger Insect-Attack Warnings on Canopy Trees
    this.insectAttackTimer -= clampedDt;
    if (this.insectAttackTimer <= 0) {
      this.triggerInsectAttack();
      this.insectAttackTimer = 22 + this.rand() * 10;
    }

    // 4. Update Nodes (production, starvation, symbiosis, glowing fungi sprouts)
    let treeHealthSum = 0;
    let treeCount = 0;
    for (const node of this.nodes) {
      node.pulse = Math.max(0, node.pulse - clampedDt * 1.1);
      if (node.warnedTimer > 0) node.warnedTimer = Math.max(0, node.warnedTimer - clampedDt);

      const connected = this.links.some((l) => l.aId === node.id || l.bId === node.id);

      if (node.kind === 'tree') {
        treeCount++;
        // Insect attack drains tree health unless defended/warned
        if (node.insectTimer > 0) {
          node.insectTimer = Math.max(0, node.insectTimer - clampedDt);
          const dmg = node.warnedTimer > 0 ? 0.6 : 2.1;
          node.health = Math.max(0, node.health - dmg * clampedDt);
        }
        // Passive mineral consumption
        const drain = connected ? 1.05 : 1.75;
        node.mineral = Math.max(0, node.mineral - drain * clampedDt);
        if (node.mineral < 18) {
          node.health = Math.max(0, node.health - 2.2 * clampedDt);
        } else if (node.mineral > 45) {
          node.health = Math.min(100, node.health + 1.3 * clampedDt);
        }
        node.sugar = Math.min(100, node.sugar + 6.5 * clampedDt);

        node.emitTimer -= clampedDt;
        if (node.emitTimer <= 0 && connected && node.sugar >= 16) {
          if (this.emitPacket(node, 'sugar')) {
            node.sugar -= 14;
            node.pulse = 0.85;
          }
          node.emitTimer = 2.6 + this.rand() * 0.8;
        }
        treeHealthSum += node.health;
      } else if (node.kind === 'fungus') {
        const drain = connected ? 0.95 : 1.45;
        node.sugar = Math.max(0, node.sugar - drain * clampedDt);
        if (node.sugar < 18) {
          node.health = Math.max(0, node.health - 1.8 * clampedDt);
        } else if (node.sugar > 45) {
          node.health = Math.min(100, node.health + 1.5 * clampedDt);
        }
        const mineralProd = this.activeEvent === 'rain' ? 4.2 : 6.8;
        node.mineral = Math.min(100, node.mineral + mineralProd * clampedDt);

        node.emitTimer -= clampedDt;
        if (node.emitTimer <= 0 && connected && node.mineral >= 16) {
          if (this.emitPacket(node, 'mineral')) {
            node.mineral -= 14;
            node.pulse = 0.85;
          }
          node.emitTimer = 2.7 + this.rand() * 0.9;
        }
      }

      // Sprout tiny glowing fungi on thriving connected nodes
      if (node.kind !== 'hub') {
        const thriving = connected && node.health >= 70 && node.fairness >= 0.45;
        if (thriving && node.mushrooms.length < 3 && this.rand() < clampedDt * 0.7) {
          const angle = (node.mushrooms.length / 3) * Math.PI * 2 + this.rand() * 0.8;
          const dist = node.radius + 8 + this.rand() * 10;
          node.mushrooms.push({
            offsetX: Math.cos(angle) * dist,
            offsetY: Math.sin(angle) * dist * 0.65 + (node.kind === 'tree' ? 12 : 0),
            scale: 0.14 + this.rand() * 0.05,
            alpha: 0.1,
          });
        }
        for (const m of node.mushrooms) {
          m.alpha = thriving
            ? Math.min(1, m.alpha + clampedDt * 1.4)
            : Math.max(0.15, m.alpha - clampedDt * 0.6);
        }
      }
    }

    this.canopyHealth = treeCount > 0 ? treeHealthSum / treeCount : 0;

    // 5. Update Links (acid decay & visual activity)
    for (let i = this.links.length - 1; i >= 0; i--) {
      const link = this.links[i];
      link.activity = Math.max(0.18, link.activity - clampedDt * 0.55);
      if (link.inAcid) {
        link.integrity -= 13.5 * clampedDt;
        if (link.integrity <= 0) {
          const a = this.getNode(link.aId);
          const b = this.getNode(link.bId);
          if (a && b) {
            this.addCallout((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, 'Acid Dissolved Filament!', '#c6f64c');
          }
          this.links.splice(i, 1);
          this.packets = this.packets.filter((p) => p.linkId !== link.id);
          this.emit('sfx', 'sever');
        }
      } else {
        link.integrity = Math.min(100, link.integrity + 3.5 * clampedDt);
      }
    }

    // 6. Update Parasitic Orchids
    for (const o of this.orchids) {
      o.growth = Math.min(1, o.growth + clampedDt * 1.6);
      if (!o.targetLinkId || !this.getLink(o.targetLinkId)) {
        o.targetLinkId = this.findNearestLinkId(o.x, o.y, 175);
      }
      if (o.targetLinkId) {
        const link = this.getLink(o.targetLinkId);
        if (link) {
          link.integrity = Math.max(12, link.integrity - 4.5 * clampedDt);
          o.siphonTimer += clampedDt;
          if (o.siphonTimer >= 3.2) {
            o.siphonTimer = 0;
            this.biomass = Math.max(0, this.biomass - 3);
            this.addCallout(o.x, o.y - 20, '-3 Siphoned!', '#f8b7ff');
          }
        }
      }
    }

    // 7. Update Resource Packets
    const rainSpeedMult = this.activeEvent === 'rain' ? 0.68 : 1.0;
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const p = this.packets[i];
      const link = this.getLink(p.linkId);
      const from = this.getNode(p.fromId);
      const to = this.getNode(p.toId);
      if (!link || !from || !to) {
        this.packets.splice(i, 1);
        continue;
      }
      const dist = Math.max(40, Math.hypot(to.x - from.x, to.y - from.y));
      const acidSlow = link.inAcid ? 0.65 : 1.0;
      const stepT = ((p.speed * link.speedMult * rainSpeedMult * acidSlow) / dist) * clampedDt;
      p.t += stepT;
      link.activity = Math.min(1, link.activity + clampedDt * 1.4);

      // Check if an orchid intercepts passing sugar/mineral packets near midpoint
      if (p.kind !== 'warning' && p.t > 0.42 && p.t < 0.58) {
        const latchedOrchid = this.orchids.find((o) => o.targetLinkId === link.id);
        if (latchedOrchid && this.rand() < clampedDt * 2.4) {
          this.addCallout(latchedOrchid.x, latchedOrchid.y - 16, 'Packet Stolen!', '#e056fd');
          this.packets.splice(i, 1);
          continue;
        }
      }

      if (p.t >= 1) {
        this.onPacketArrived(p, to);
        this.packets.splice(i, 1);
      }
    }

    // 8. Check Win / Loss
    if (this.canopyHealth <= 0) {
      this.screen = 'gameover';
      this.bestScore = Math.max(this.bestScore, this.score);
      this.emit('sfx', 'alert');
      this.emit('stateChanged', this.getSnapshot());
      return;
    }

    this.checkVictory();
    this.emit('stateChanged', this.getSnapshot());
  }

  private stepAmbientTitle(dt: number): void {
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const p = this.packets[i];
      const from = this.getNode(p.fromId);
      const to = this.getNode(p.toId);
      if (!from || !to) {
        this.packets.splice(i, 1);
        continue;
      }
      const dist = Math.max(40, Math.hypot(to.x - from.x, to.y - from.y));
      p.t += (p.speed / dist) * dt;
      if (p.t >= 1) {
        this.packets.splice(i, 1);
      }
    }
    if (this.packets.length < 4 && this.links.length > 0) {
      const trees = this.nodes.filter((n) => n.kind === 'tree');
      const fungi = this.nodes.filter((n) => n.kind === 'fungus');
      if (this.rand() < 0.5 && trees[2]) this.emitPacket(trees[2], 'sugar');
      else if (fungi[4]) this.emitPacket(fungi[4], 'mineral');
    }
  }

  private checkVictory(): void {
    if (!this.endless && this.screen === 'playing' && this.score >= VICTORY_SCORE) {
      this.screen = 'victory';
      this.bestScore = Math.max(this.bestScore, this.score);
      this.emit('sfx', 'relay');
      this.emit('stateChanged', this.getSnapshot());
    }
  }

  private onPacketArrived(p: ResourcePacket, node: NetworkNode): void {
    // If more hops remain, forward packet!
    if (p.remainingPath.length > 0) {
      const nextNodeId = p.remainingPath.shift()!;
      const nextLink = this.links.find(
        (l) =>
          (l.aId === node.id && l.bId === nextNodeId) ||
          (l.bId === node.id && l.aId === nextNodeId)
      );
      if (nextLink) {
        node.pulse = Math.min(1, node.pulse + 0.5);
        this.packets.push({
          id: this.nextId('pkt'),
          kind: p.kind,
          linkId: nextLink.id,
          fromId: node.id,
          toId: nextNodeId,
          t: 0,
          speed: p.speed,
          amount: p.amount,
          remainingPath: p.remainingPath,
          originId: p.originId,
        });
        return;
      }
    }

    // Reached destination node
    if (p.kind === 'sugar' && node.kind === 'fungus') {
      node.sugar = Math.min(100, node.sugar + p.amount);
      node.health = Math.min(100, node.health + 5);
      node.fairness = Math.min(1, node.fairness + 0.14);
      node.pulse = 1;
      const bonus = node.fairness > 0.7 ? 18 : 12;
      this.score += bonus;
      this.biomass = Math.min(999, this.biomass + 5);
      this.bestScore = Math.max(this.bestScore, this.score);
      this.emit('sfx', 'trade');
    } else if (p.kind === 'mineral' && node.kind === 'tree') {
      const rainMult = this.activeEvent === 'rain' ? 0.65 : 1.0;
      node.mineral = Math.min(100, node.mineral + p.amount * rainMult);
      node.health = Math.min(100, node.health + 5.5 * rainMult);
      node.fairness = Math.min(1, node.fairness + 0.14);
      node.pulse = 1;
      const bonus = node.fairness > 0.7 ? 20 : 14;
      this.score += bonus;
      this.biomass = Math.min(999, this.biomass + 6);
      this.bestScore = Math.max(this.bestScore, this.score);
      this.emit('sfx', 'trade');
    } else if (p.kind === 'warning' && node.kind === 'tree' && node.id !== p.originId) {
      node.warnedTimer = 15;
      node.health = Math.min(100, node.health + 6);
      node.pulse = 1;
      this.score += 35;
      this.biomass = Math.min(999, this.biomass + 10);
      this.bestScore = Math.max(this.bestScore, this.score);
      this.addCallout(node.x, node.y - 24, '+35 Warning Relayed!', '#ffd166');
      this.emit('sfx', 'relay');
    }
  }

  private emitPacket(source: NetworkNode, kind: ResourceKind): boolean {
    const targetKind = kind === 'sugar' ? 'fungus' : 'tree';
    const candidates = this.nodes.filter((n) => n.kind === targetKind && n.id !== source.id);
    // Prioritize neediest target
    candidates.sort((a, b) => {
      const needA = kind === 'sugar' ? a.sugar : a.mineral;
      const needB = kind === 'sugar' ? b.sugar : b.mineral;
      return needA - needB;
    });

    for (const target of candidates) {
      const path = this.findShortestPath(source.id, target.id);
      if (path && path.length >= 2) {
        const firstHop = path[1];
        const link = this.links.find(
          (l) =>
            (l.aId === source.id && l.bId === firstHop) ||
            (l.bId === source.id && l.aId === firstHop)
        );
        if (!link) continue;
        this.packets.push({
          id: this.nextId('pkt'),
          kind,
          linkId: link.id,
          fromId: source.id,
          toId: firstHop,
          t: 0,
          speed: kind === 'warning' ? 210 : 138,
          amount: 22,
          remainingPath: path.slice(2),
          originId: source.id,
        });
        return true;
      }
    }
    return false;
  }

  private findShortestPath(startId: string, goalId: string): string[] | null {
    // Dijkstra weighted by distance / speedMult, penalizing acid links
    const dist = new Map<string, number>();
    const prev = new Map<string, string>();
    const visited = new Set<string>();
    dist.set(startId, 0);

    while (true) {
      let current: string | null = null;
      let best = Infinity;
      for (const [id, d] of dist.entries()) {
        if (!visited.has(id) && d < best) {
          best = d;
          current = id;
        }
      }
      if (!current) break;
      if (current === goalId) {
        const path: string[] = [];
        let cur: string | undefined = goalId;
        while (cur) {
          path.unshift(cur);
          cur = prev.get(cur);
        }
        return path;
      }
      visited.add(current);
      const curNode = this.getNode(current);
      if (!curNode) continue;

      for (const link of this.links) {
        const neighborId = link.aId === current ? link.bId : link.bId === current ? link.aId : null;
        if (!neighborId || visited.has(neighborId)) continue;
        const nb = this.getNode(neighborId);
        if (!nb) continue;
        const segLen = Math.hypot(nb.x - curNode.x, nb.y - curNode.y);
        const weight = (segLen / link.speedMult) * (link.inAcid ? 2.4 : 1.0);
        const alt = best + weight;
        if (alt < (dist.get(neighborId) ?? Infinity)) {
          dist.set(neighborId, alt);
          prev.set(neighborId, current);
        }
      }
    }
    return null;
  }

  public triggerEvent(kind: SeasonEventKind): void {
    this.activeEvent = kind;
    if (kind === 'rain') {
      this.eventTimer = 16;
      this.emit(
        'eventBanner',
        'Heavy Rain — Minerals diluted & signals slowed across the network!',
        'rain'
      );
      this.emit('sfx', 'alert');
    } else if (kind === 'outbreak') {
      this.eventTimer = 15;
      this.emit(
        'eventBanner',
        'Spore Outbreak — Parasitic Orchids spreading fast! Tap them to prune!',
        'outbreak'
      );
      this.spawnOrchid();
      this.emit('sfx', 'alert');
    } else if (kind === 'insect') {
      this.eventTimer = 10;
      this.triggerInsectAttack();
    } else {
      this.eventTimer = 0;
      this.emit('eventBanner', '', 'calm');
    }
    this.emit('stateChanged', this.getSnapshot());
  }

  public spawnOrchid(): ParasiticOrchid | null {
    if (this.links.length === 0) return null;
    const link = this.links[Math.floor(this.rand() * this.links.length)];
    const a = this.getNode(link.aId);
    const b = this.getNode(link.bId);
    if (!a || !b) return null;
    const midX = (a.x + b.x) * 0.5;
    const midY = (a.y + b.y) * 0.5;
    const angle = this.rand() * Math.PI * 2;
    const offset = 54 + this.rand() * 28;
    const x = Math.max(95, Math.min(WORLD_WIDTH - 95, midX + Math.cos(angle) * offset));
    const y = Math.max(SOIL_TOP_Y + 60, Math.min(SOIL_BOTTOM_Y - 35, midY + Math.sin(angle) * offset));

    const orchid: ParasiticOrchid = {
      id: this.nextId('orchid'),
      x,
      y,
      radius: 28,
      targetLinkId: link.id,
      siphonTimer: 0,
      growth: 0.1,
      hp: 1,
    };
    this.orchids.push(orchid);
    this.addCallout(x, y - 24, 'Parasitic Orchid!', '#f8b7ff');
    this.emit('sfx', 'alert');
    this.emit('stateChanged', this.getSnapshot());
    return orchid;
  }

  private triggerInsectAttack(): void {
    const trees = this.nodes.filter((n) => n.kind === 'tree');
    if (trees.length === 0) return;
    const victim = trees[Math.floor(this.rand() * trees.length)];
    victim.insectTimer = 11;
    victim.pulse = 1;
    this.addCallout(victim.x, victim.y - 28, 'Insect Attack! Relaying...', '#ffd166');
    this.emit(
      'eventBanner',
      'Insect Alert! Connected trees are relaying chemical defense warnings.',
      'insect'
    );
    if (this.activeEvent === 'calm') {
      this.activeEvent = 'insect';
      this.eventTimer = 9;
    }
    this.emit('sfx', 'relay');

    // Relay warning pulses to every other connected tree
    for (const other of trees) {
      if (other.id === victim.id) continue;
      const path = this.findShortestPath(victim.id, other.id);
      if (path && path.length >= 2) {
        const firstHop = path[1];
        const link = this.links.find(
          (l) =>
            (l.aId === victim.id && l.bId === firstHop) ||
            (l.bId === victim.id && l.aId === firstHop)
        );
        if (!link) continue;
        this.packets.push({
          id: this.nextId('warn'),
          kind: 'warning',
          linkId: link.id,
          fromId: victim.id,
          toId: firstHop,
          t: 0,
          speed: 225,
          amount: 1,
          remainingPath: path.slice(2),
          originId: victim.id,
        });
      }
    }
  }

  private findNearestLinkId(x: number, y: number, maxDist: number): string | null {
    let bestId: string | null = null;
    let bestDist = maxDist;
    for (const link of this.links) {
      const a = this.getNode(link.aId);
      const b = this.getNode(link.bId);
      if (!a || !b) continue;
      const d = this.pointToSegmentDist(x, y, a.x, a.y, b.x, b.y);
      if (d < bestDist) {
        bestDist = d;
        bestId = link.id;
      }
    }
    return bestId;
  }

  public segmentHitsAcid(x1: number, y1: number, x2: number, y2: number): boolean {
    for (const acid of this.acidPockets) {
      // Sample 10 points along segment against ellipse
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        const dx = (px - acid.x) / acid.rx;
        const dy = (py - acid.y) / acid.ry;
        if (dx * dx + dy * dy <= 0.92) return true;
      }
    }
    return false;
  }

  private pointToSegmentDist(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  public addCallout(x: number, y: number, text: string, color = '#fff3d6'): void {
    this.callouts.push({
      id: this.nextId('msg'),
      x,
      y,
      text,
      color,
      life: 1.55,
      maxLife: 1.55,
    });
  }
}

export { COLORS };
