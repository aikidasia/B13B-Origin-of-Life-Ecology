import Phaser from 'phaser';
import {
  COLORS,
  MAX_FILAMENT_LENGTH,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';
import type { ForestNetworkSim } from '../simulation';
import type { FilamentLink, NetworkNode, ParasiticOrchid } from '../types';

interface NodeVisual {
  sprite: Phaser.GameObjects.Image;
  mushrooms: Phaser.GameObjects.Image[];
}

interface OrchidVisual {
  sprite: Phaser.GameObjects.Image;
}

interface AcidVisual {
  sprite: Phaser.GameObjects.Image;
}

export class NetworkScene extends Phaser.Scene {
  private sim!: ForestNetworkSim;
  private onFirstGesture!: () => void;

  private bg!: Phaser.GameObjects.Image;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private packetGraphics!: Phaser.GameObjects.Graphics;
  private overlayGraphics!: Phaser.GameObjects.Graphics;

  private nodeVisuals = new Map<string, NodeVisual>();
  private orchidVisuals = new Map<string, OrchidVisual>();
  private acidVisuals = new Map<string, AcidVisual>();
  private calloutTexts = new Map<string, Phaser.GameObjects.Text>();

  private selectedNodeId: string | null = null;
  private draggingFromId: string | null = null;
  private pointerWorld = { x: WORLD_WIDTH * 0.5, y: WORLD_HEIGHT * 0.5 };
  private pointerActive = false;

  private rainDrops: Array<{ x: number; y: number; len: number; speed: number }> = [];
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super('NetworkScene');
  }

  public init(data: { sim: ForestNetworkSim; onFirstGesture: () => void }): void {
    this.sim = data.sim;
    this.onFirstGesture = data.onFirstGesture;
    this.selectedNodeId = null;
    this.draggingFromId = null;
    this.nodeVisuals.clear();
    this.orchidVisuals.clear();
    this.acidVisuals.clear();
    this.calloutTexts.clear();
  }

  public preload(): void {
    this.load.image('bg_soil', 'assets/backgrounds/soil_cutaway.png');
    this.load.image('canopy_tree', 'assets/sprites/canopy_tree.png');
    this.load.image('fungal_node', 'assets/sprites/fungal_node.png');
    this.load.image('mycelial_hub', 'assets/sprites/mycelial_hub.png');
    this.load.image('parasitic_orchid', 'assets/sprites/parasitic_orchid.png');
    this.load.image('acid_pocket', 'assets/sprites/acid_pocket.png');
    this.load.image('glow_mushroom', 'assets/sprites/glow_mushroom.png');
  }

  public create(): void {
    // Background cutaway soil with slight bleed so resize covers viewport smoothly
    this.bg = this.add.image(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5, 'bg_soil');
    this.bg.setDisplaySize(WORLD_WIDTH * 1.18, WORLD_HEIGHT * 1.18);
    this.bg.setDepth(0);

    this.fxGraphics = this.add.graphics().setDepth(10);
    this.packetGraphics = this.add.graphics().setDepth(25);
    this.overlayGraphics = this.add.graphics().setDepth(32);

    // Seed rain droplets for Heavy Rain seasonal event
    this.rainDrops = [];
    for (let i = 0; i < 65; i++) {
      this.rainDrops.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * WORLD_HEIGHT,
        len: 16 + Math.random() * 18,
        speed: 360 + Math.random() * 220,
      });
    }

    // Prevent right-click context menu on canvas so right-click prunes filaments cleanly
    this.input.mouse?.disableContextMenu();

    this.setupInput();
    this.applyCameraLayout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyCameraLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.nodeVisuals.clear();
      this.orchidVisuals.clear();
      this.acidVisuals.clear();
      this.calloutTexts.clear();
    });
  }

  private applyCameraLayout(viewW: number, viewH: number): void {
    if (!this.cameras || !this.cameras.main) return;
    const cam = this.cameras.main;
    const zoomX = viewW / WORLD_WIDTH;
    const zoomY = viewH / WORLD_HEIGHT;
    const zoom = Math.min(zoomX, zoomY);
    cam.setZoom(Math.max(0.25, zoom));
    cam.centerOn(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5);

    // Stretch background smoothly to cover any extra letterbox area
    const coverW = Math.max(WORLD_WIDTH, viewW / Math.max(0.25, zoom)) + 40;
    const coverH = Math.max(WORLD_HEIGHT, viewH / Math.max(0.25, zoom)) + 40;
    this.bg.setDisplaySize(coverW, coverH);
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.onFirstGesture();
      if (this.sim.screen !== 'playing') return;

      const wx = pointer.worldX;
      const wy = pointer.worldY;
      this.pointerWorld = { x: wx, y: wy };
      this.pointerActive = true;

      // Right-click always prunes orchid or filament immediately
      if (pointer.rightButtonDown()) {
        const orchid = this.sim.findOrchidAt(wx, wy, 18);
        if (orchid) {
          this.sim.pruneOrchid(orchid.id);
          return;
        }
        const link = this.sim.findLinkAt(wx, wy, 18);
        if (link) {
          this.sim.pruneLink(link.id);
          return;
        }
        this.selectedNodeId = null;
        this.draggingFromId = null;
        return;
      }

      // Tapping an orchid in ANY mode prunes it immediately for crisp, responsive feel
      const hitOrchid = this.sim.findOrchidAt(wx, wy, 18);
      if (hitOrchid) {
        this.sim.pruneOrchid(hitOrchid.id);
        this.selectedNodeId = null;
        this.draggingFromId = null;
        return;
      }

      if (this.sim.mode === 'prune') {
        const link = this.sim.findLinkAt(wx, wy, 20);
        if (link) {
          this.sim.pruneLink(link.id);
        }
        return;
      }

      if (this.sim.mode === 'hub') {
        this.sim.placeHub(wx, wy);
        return;
      }

      // Weave mode: supports BOTH drag-to-connect AND tap-node-then-tap-target
      const node = this.sim.findNodeAt(wx, wy, 16);
      if (node) {
        if (this.selectedNodeId && this.selectedNodeId !== node.id) {
          this.sim.connectNodes(this.selectedNodeId, node.id);
          this.selectedNodeId = null;
          this.draggingFromId = null;
        } else {
          this.selectedNodeId = node.id;
          this.draggingFromId = node.id;
        }
      } else {
        this.selectedNodeId = null;
        this.draggingFromId = null;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerWorld = { x: pointer.worldX, y: pointer.worldY };
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      this.pointerActive = false;
      if (this.sim.screen !== 'playing') return;
      if (!this.draggingFromId) return;

      const wx = pointer.worldX;
      const wy = pointer.worldY;
      const target = this.sim.findNodeAt(wx, wy, 18);
      if (target && target.id !== this.draggingFromId) {
        this.sim.connectNodes(this.draggingFromId, target.id);
        this.selectedNodeId = null;
      }
      this.draggingFromId = null;
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-ONE', () => this.sim.setMode('weave'));
    this.input.keyboard?.on('keydown-TWO', () => this.sim.setMode('hub'));
    this.input.keyboard?.on('keydown-THREE', () => this.sim.setMode('prune'));
    this.input.keyboard?.on('keydown-ESC', () => {
      this.selectedNodeId = null;
      this.draggingFromId = null;
    });
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.1);
    this.sim.step(dt);

    this.syncSprites(dt);
    this.renderNetworkGraphics(dt);
    this.syncCallouts();
  }

  private syncSprites(dt: number): void {
    // 1. Acid Pockets
    const activeAcidIds = new Set(this.sim.acidPockets.map((a) => a.id));
    for (const [id, vis] of this.acidVisuals.entries()) {
      if (!activeAcidIds.has(id)) {
        vis.sprite.destroy();
        this.acidVisuals.delete(id);
      }
    }
    for (const acid of this.sim.acidPockets) {
      let vis = this.acidVisuals.get(acid.id);
      if (!vis) {
        const sprite = this.add.image(acid.x, acid.y, 'acid_pocket');
        sprite.setDepth(5);
        sprite.setDisplaySize(acid.rx * 2.55, acid.ry * 2.35);
        sprite.setAlpha(0.92);
        vis = { sprite };
        this.acidVisuals.set(acid.id, vis);
      }
      const pulse = 1 + Math.sin(acid.pulsePhase) * 0.03;
      vis.sprite.setDisplaySize(acid.rx * 2.55 * pulse, acid.ry * 2.35 * pulse);
    }

    // 2. Network Nodes (Trees, Fungi, Hubs)
    const activeNodeIds = new Set(this.sim.nodes.map((n) => n.id));
    for (const [id, vis] of this.nodeVisuals.entries()) {
      if (!activeNodeIds.has(id)) {
        vis.sprite.destroy();
        for (const m of vis.mushrooms) m.destroy();
        this.nodeVisuals.delete(id);
      }
    }

    for (const node of this.sim.nodes) {
      let vis = this.nodeVisuals.get(node.id);
      if (!vis) {
        let sprite: Phaser.GameObjects.Image;
        if (node.kind === 'tree') {
          sprite = this.add.image(node.x, node.y + 12, 'canopy_tree');
          // Anchor at root flare so crown sits above forest floor & roots dip into topsoil
          sprite.setOrigin(0.5, 0.88);
          sprite.setScale(0.52);
          sprite.setDepth(16);
        } else if (node.kind === 'fungus') {
          sprite = this.add.image(node.x, node.y, 'fungal_node');
          sprite.setScale(0.32);
          sprite.setDepth(15);
        } else {
          sprite = this.add.image(node.x, node.y, 'mycelial_hub');
          sprite.setScale(0.32);
          sprite.setDepth(17);
        }
        vis = { sprite, mushrooms: [] };
        this.nodeVisuals.set(node.id, vis);
      }

      // Subtle breathing & pulse scale
      const breath = 1 + Math.sin(this.sim.elapsed * 2.2 + node.x * 0.02) * 0.022 + node.pulse * 0.08;
      if (node.kind === 'tree') {
        vis.sprite.setScale(0.52 * breath);
        // Tint slightly warm-amber when under insect attack, dimmed if starving
        if (node.insectTimer > 0) {
          vis.sprite.setTint(0xffcf88);
        } else if (node.health < 35) {
          vis.sprite.setTint(0xa89278);
        } else {
          vis.sprite.clearTint();
        }
      } else if (node.kind === 'fungus') {
        vis.sprite.setScale(0.32 * breath);
        if (node.health < 35) vis.sprite.setTint(0x889999);
        else vis.sprite.clearTint();
      } else {
        vis.sprite.setScale(0.32 * breath);
        vis.sprite.rotation += dt * 0.22;
      }

      // Sync tiny glowing mushrooms sprouting around thriving nodes
      while (vis.mushrooms.length < node.mushrooms.length) {
        const mData = node.mushrooms[vis.mushrooms.length];
        const mImg = this.add.image(node.x + mData.offsetX, node.y + mData.offsetY, 'glow_mushroom');
        mImg.setDepth(18);
        mImg.setScale(mData.scale);
        vis.mushrooms.push(mImg);
      }
      for (let i = 0; i < node.mushrooms.length; i++) {
        const mData = node.mushrooms[i];
        const mImg = vis.mushrooms[i];
        const bob = Math.sin(this.sim.elapsed * 3.1 + i * 1.9 + node.x) * 1.5;
        mImg.setPosition(node.x + mData.offsetX, node.y + mData.offsetY + bob);
        mImg.setAlpha(mData.alpha);
      }
    }

    // 3. Parasitic Orchids
    const activeOrchidIds = new Set(this.sim.orchids.map((o) => o.id));
    for (const [id, vis] of this.orchidVisuals.entries()) {
      if (!activeOrchidIds.has(id)) {
        vis.sprite.destroy();
        this.orchidVisuals.delete(id);
      }
    }
    for (const orchid of this.sim.orchids) {
      let vis = this.orchidVisuals.get(orchid.id);
      if (!vis) {
        const sprite = this.add.image(orchid.x, orchid.y, 'parasitic_orchid');
        sprite.setDepth(21);
        vis = { sprite };
        this.orchidVisuals.set(orchid.id, vis);
      }
      const sway = Math.sin(this.sim.elapsed * 4.2 + orchid.x) * 0.08;
      vis.sprite.setRotation(sway);
      vis.sprite.setScale(0.3 * orchid.growth);
    }
  }

  private getLinkControlPoint(link: FilamentLink, a: NetworkNode, b: NetworkNode): { cx: number; cy: number } {
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    // Deterministic gentle organic curve offset
    const hash = (link.id.charCodeAt(link.id.length - 1) % 5) - 2;
    const bend = hash * 12 + Math.sin(this.sim.elapsed * 1.5 + mx * 0.01) * 4;
    return {
      cx: mx + (-dy / len) * bend,
      cy: my + (dx / len) * bend,
    };
  }

  private evalQuadBezier(
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    t: number
  ): { x: number; y: number } {
    const u = 1 - t;
    return {
      x: u * u * x0 + 2 * u * t * cx + t * t * x1,
      y: u * u * y0 + 2 * u * t * cy + t * t * y1,
    };
  }

  private renderNetworkGraphics(dt: number): void {
    this.fxGraphics.clear();
    this.packetGraphics.clear();
    this.overlayGraphics.clear();

    // 1. Render glowing filaments
    for (const link of this.sim.links) {
      const a = this.sim.getNode(link.aId);
      const b = this.sim.getNode(link.bId);
      if (!a || !b) continue;

      const { cx, cy } = this.getLinkControlPoint(link, a, b);
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(a.x, a.y),
        new Phaser.Math.Vector2(cx, cy),
        new Phaser.Math.Vector2(b.x, b.y)
      );

      const isHubLink = link.speedMult > 1.2;
      const baseColor = link.inAcid ? COLORS.acid : isHubLink ? COLORS.goldBright : COLORS.gold;
      const glowAlpha = link.inAcid
        ? 0.25 + Math.sin(this.sim.elapsed * 10) * 0.12
        : 0.18 + link.activity * 0.25;

      // Outer luminous aura
      this.fxGraphics.lineStyle(isHubLink ? 12 : 9, baseColor, glowAlpha);
      curve.draw(this.fxGraphics, 20);

      // Core glowing thread
      const coreAlpha = Math.max(0.35, link.integrity / 100);
      this.fxGraphics.lineStyle(isHubLink ? 3.8 : 2.8, link.inAcid ? 0xd9ff66 : 0xfff3c4, coreAlpha);
      curve.draw(this.fxGraphics, 20);
    }

    // 2. Render parasitic orchid siphoning tendrils & danger rings
    for (const orchid of this.sim.orchids) {
      const pulse = 0.55 + Math.sin(this.sim.elapsed * 6 + orchid.x) * 0.3;
      this.fxGraphics.lineStyle(2.5, COLORS.orchid, pulse);
      this.fxGraphics.strokeCircle(orchid.x, orchid.y, orchid.radius + 6);

      if (orchid.targetLinkId) {
        const link = this.sim.getLink(orchid.targetLinkId);
        if (link) {
          const a = this.sim.getNode(link.aId);
          const b = this.sim.getNode(link.bId);
          if (a && b) {
            const { cx, cy } = this.getLinkControlPoint(link, a, b);
            const mid = this.evalQuadBezier(a.x, a.y, cx, cy, b.x, b.y, 0.5);
            this.fxGraphics.lineStyle(6, COLORS.orchid, 0.25);
            this.fxGraphics.lineBetween(orchid.x, orchid.y, mid.x, mid.y);
            this.fxGraphics.lineStyle(2.5, 0xff9ef7, 0.9);
            this.fxGraphics.lineBetween(orchid.x, orchid.y, mid.x, mid.y);
            this.fxGraphics.fillStyle(COLORS.orchid, 0.85);
            this.fxGraphics.fillCircle(mid.x, mid.y, 5);
          }
        }
      }
    }

    // 3. Render node halos, health rings, and insect/defense status rings
    for (const node of this.sim.nodes) {
      const isSelected = this.selectedNodeId === node.id;

      // Thriving root bioluminescent glow
      if (node.kind !== 'hub' && node.fairness > 0.45 && node.health > 65) {
        const auraColor = node.kind === 'tree' ? COLORS.gold : COLORS.cyan;
        this.fxGraphics.fillStyle(auraColor, 0.14 + node.pulse * 0.16);
        this.fxGraphics.fillCircle(node.x, node.y, node.radius + 12);
      }

      if (node.kind === 'hub') {
        this.fxGraphics.lineStyle(2, COLORS.goldBright, 0.45 + node.pulse * 0.3);
        this.fxGraphics.strokeCircle(node.x, node.y, node.radius + 7);
      }

      // Selected ring
      if (isSelected) {
        this.overlayGraphics.lineStyle(3, 0xfff4c2, 0.95);
        this.overlayGraphics.strokeCircle(node.x, node.y, node.radius + 10);
        // Max filament reach guide
        this.overlayGraphics.lineStyle(1.5, COLORS.gold, 0.22);
        this.overlayGraphics.strokeCircle(node.x, node.y, MAX_FILAMENT_LENGTH);
      }

      // Compact health arc & resource need indicator for trees and fungi
      if (node.kind === 'tree' || node.kind === 'fungus') {
        const ringR = node.radius + 3;
        const pct = Math.max(0, Math.min(1, node.health / 100));
        const ringColor =
          pct > 0.6 ? COLORS.emerald : pct > 0.3 ? COLORS.gold : COLORS.danger;

        // Track
        this.overlayGraphics.lineStyle(4, 0x160d07, 0.72);
        this.overlayGraphics.strokeCircle(node.x, node.y, ringR);

        // Fill arc
        this.overlayGraphics.lineStyle(3.5, ringColor, 0.95);
        this.overlayGraphics.beginPath();
        this.overlayGraphics.arc(
          node.x,
          node.y,
          ringR,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * pct,
          false
        );
        this.overlayGraphics.strokePath();

        // Low-resource urgent pulse dot
        const lowNeed = node.kind === 'tree' ? node.mineral < 26 : node.sugar < 26;
        if (lowNeed) {
          const blink = 0.5 + 0.5 * Math.sin(this.sim.elapsed * 7);
          const needColor = node.kind === 'tree' ? COLORS.cyan : COLORS.gold;
          this.overlayGraphics.fillStyle(needColor, 0.45 + blink * 0.55);
          this.overlayGraphics.fillCircle(node.x, node.y - ringR - 7, 5);
        }

        // Insect attack warning ring vs defended emerald-gold shield
        if (node.insectTimer > 0) {
          const pulse = 1 + Math.sin(this.sim.elapsed * 10) * 0.12;
          this.overlayGraphics.lineStyle(3, COLORS.warning, 0.95);
          this.overlayGraphics.strokeCircle(node.x, node.y - 34, 24 * pulse);
        } else if (node.warnedTimer > 0) {
          this.overlayGraphics.lineStyle(2.5, COLORS.emerald, 0.75);
          this.overlayGraphics.strokeCircle(node.x, node.y - 34, 26);
        }
      }
    }

    // 4. Render traveling resource packets
    for (const p of this.sim.packets) {
      const link = this.sim.getLink(p.linkId);
      const from = this.sim.getNode(p.fromId);
      const to = this.sim.getNode(p.toId);
      if (!link || !from || !to) continue;

      const a = this.sim.getNode(link.aId)!;
      const b = this.sim.getNode(link.bId)!;
      const { cx, cy } = this.getLinkControlPoint(link, a, b);
      const tCurve = p.fromId === link.aId ? p.t : 1 - p.t;
      const pos = this.evalQuadBezier(a.x, a.y, cx, cy, b.x, b.y, tCurve);

      if (p.kind === 'sugar') {
        this.packetGraphics.fillStyle(COLORS.gold, 0.34);
        this.packetGraphics.fillCircle(pos.x, pos.y, 11);
        this.packetGraphics.fillStyle(COLORS.goldBright, 0.98);
        this.packetGraphics.fillCircle(pos.x, pos.y, 5.5);
      } else if (p.kind === 'mineral') {
        this.packetGraphics.fillStyle(COLORS.cyan, 0.34);
        this.packetGraphics.fillCircle(pos.x, pos.y, 11);
        this.packetGraphics.fillStyle(COLORS.cyanBright, 0.98);
        this.packetGraphics.fillCircle(pos.x, pos.y, 5.5);
      } else {
        // Chemical insect-attack warning wave
        const wave = 9 + Math.sin(this.sim.elapsed * 14) * 3;
        this.packetGraphics.lineStyle(3, COLORS.warning, 0.95);
        this.packetGraphics.strokeCircle(pos.x, pos.y, wave);
        this.packetGraphics.fillStyle(0xfff1a8, 1);
        this.packetGraphics.fillCircle(pos.x, pos.y, 5);
      }
    }

    // 5. Render interactive previews (drag weave line or hub placement preview)
    if (this.sim.screen === 'playing') {
      if (this.sim.mode === 'weave' && this.selectedNodeId) {
        const src = this.sim.getNode(this.selectedNodeId);
        if (src && (this.pointerActive || this.draggingFromId)) {
          const dist = Math.hypot(this.pointerWorld.x - src.x, this.pointerWorld.y - src.y);
          const inRange = dist <= MAX_FILAMENT_LENGTH;
          const hitsAcid = this.sim.segmentHitsAcid(src.x, src.y, this.pointerWorld.x, this.pointerWorld.y);
          const previewColor = !inRange ? COLORS.danger : hitsAcid ? COLORS.acid : COLORS.goldBright;
          this.overlayGraphics.lineStyle(3.5, previewColor, 0.85);
          this.overlayGraphics.lineBetween(src.x, src.y, this.pointerWorld.x, this.pointerWorld.y);
          this.overlayGraphics.fillStyle(previewColor, 0.9);
          this.overlayGraphics.fillCircle(this.pointerWorld.x, this.pointerWorld.y, 6);
        }
      } else if (this.sim.mode === 'hub') {
        const check = this.sim.canPlaceHub(this.pointerWorld.x, this.pointerWorld.y);
        const color = check.ok ? COLORS.goldBright : COLORS.danger;
        this.overlayGraphics.lineStyle(2.5, color, 0.85);
        this.overlayGraphics.strokeCircle(this.pointerWorld.x, this.pointerWorld.y, 28);
        this.overlayGraphics.fillStyle(color, 0.16);
        this.overlayGraphics.fillCircle(this.pointerWorld.x, this.pointerWorld.y, 28);
      }
    }

    // 6. Heavy Rain seasonal atmospheric streaks
    if (this.sim.activeEvent === 'rain') {
      this.overlayGraphics.lineStyle(1.8, 0xa8e6f0, 0.35);
      for (const drop of this.rainDrops) {
        drop.y += drop.speed * dt;
        drop.x -= drop.speed * 0.22 * dt;
        if (drop.y > WORLD_HEIGHT + 20) {
          drop.y = -20;
          drop.x = Math.random() * (WORLD_WIDTH + 160);
        }
        this.overlayGraphics.lineBetween(drop.x, drop.y, drop.x - drop.len * 0.22, drop.y + drop.len);
      }
    }
  }

  private syncCallouts(): void {
    const activeIds = new Set(this.sim.callouts.map((c) => c.id));
    for (const [id, txt] of this.calloutTexts.entries()) {
      if (!activeIds.has(id)) {
        txt.destroy();
        this.calloutTexts.delete(id);
      }
    }
    for (const c of this.sim.callouts) {
      let txt = this.calloutTexts.get(c.id);
      if (!txt) {
        txt = this.add.text(c.x, c.y, c.text, {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: c.color,
          stroke: '#160d07',
          strokeThickness: 4,
        });
        txt.setOrigin(0.5, 0.5);
        txt.setDepth(40);
        this.calloutTexts.set(c.id, txt);
      }
      txt.setPosition(c.x, c.y);
      txt.setAlpha(Math.min(1, (c.life / c.maxLife) * 1.4));
    }
  }
}
