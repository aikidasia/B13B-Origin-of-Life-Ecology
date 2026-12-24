import Phaser from 'phaser';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../config';
import type { WatershedSim } from '../sim';
import type { MapNode, PipeEdge, SimSnapshot } from '../types';

interface NodeVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  recycleBadge?: Phaser.GameObjects.Image;
  ringGfx: Phaser.GameObjects.Graphics;
  nameBg: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  badgeText: Phaser.GameObjects.Text;
}

export class MapScene extends Phaser.Scene {
  private sim!: WatershedSim;
  private onSceneReady?: () => void;

  private bgImage!: Phaser.GameObjects.Image;
  private pipeGfx!: Phaser.GameObjects.Graphics;
  private flowGfx!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;
  private nodeVisuals = new Map<string, NodeVisual>();
  private flowPhase = 0;

  private boundResize?: (gameSize: Phaser.Structs.Size) => void;
  private boundToast?: (payload: { x: number; y: number; text: string; color: string }) => void;

  constructor(sim?: WatershedSim, onReady?: () => void) {
    super({ key: 'MapScene' });
    if (sim) this.sim = sim;
    if (onReady) this.onSceneReady = onReady;
  }

  init(data?: { sim?: WatershedSim; onReady?: () => void }): void {
    if (data?.sim) this.sim = data.sim;
    if (data?.onReady) this.onSceneReady = data.onReady;
  }

  preload(): void {
    this.load.image('watershed_map', 'assets/backgrounds/watershed_map.png');
    this.load.image('district_urban', 'assets/sprites/district_urban.png');
    this.load.image('zone_agri', 'assets/sprites/zone_agri.png');
    this.load.image('reservoir', 'assets/sprites/reservoir.png');
    this.load.image('desal_plant', 'assets/sprites/desal_plant.png');
    this.load.image('recycling_plant', 'assets/sprites/recycling_plant.png');
  }

  create(): void {
    this.nodeVisuals.clear();
    this.flowPhase = 0;

    // Map background covering logical 1280x720 world cleanly with generous bleed for all aspect ratios
    this.bgImage = this.add.image(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5, 'watershed_map');
    this.bgImage.setDisplaySize(1640, 860);
    this.bgImage.setDepth(0);

    // Subtle blueprint coordinate frame lines
    const gridGfx = this.add.graphics().setDepth(1);
    gridGfx.lineStyle(1, 0x0b3c5d, 0.08);
    for (let x = 80; x < WORLD_WIDTH; x += 80) {
      gridGfx.lineBetween(x, 0, x, WORLD_HEIGHT);
    }
    for (let y = 80; y < WORLD_HEIGHT; y += 80) {
      gridGfx.lineBetween(0, y, WORLD_WIDTH, y);
    }

    this.pipeGfx = this.add.graphics().setDepth(5);
    this.flowGfx = this.add.graphics().setDepth(6);
    this.weatherGfx = this.add.graphics().setDepth(30);

    // Build node containers
    const snap = this.sim.getSnapshot();
    for (const node of snap.nodes) {
      this.createNodeVisual(node);
    }

    // Background pointer click for selecting pipes or deselecting
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      if (this.sim.screen !== 'playing') return;
      if (currentlyOver.length > 0) return;

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const hitPipe = this.findNearestPipe(worldPt.x, worldPt.y, 26);
      if (hitPipe) {
        this.sim.select({ kind: 'pipe', id: hitPipe.id });
      } else {
        this.sim.select(null);
      }
    });

    this.boundToast = (payload) => this.spawnFloatingToast(payload.x, payload.y, payload.text, payload.color);
    this.sim.on('toast', this.boundToast);

    this.boundResize = (size: Phaser.Structs.Size) => this.applyCameraLayout(size.width, size.height);
    this.scale.on('resize', this.boundResize);
    this.applyCameraLayout(this.scale.width, this.scale.height);

    this.events.once('shutdown', () => {
      if (this.boundResize) this.scale.off('resize', this.boundResize);
      if (this.boundToast) this.sim.off('toast', this.boundToast);
    });

    this.onSceneReady?.();
  }

  private createNodeVisual(node: MapNode): void {
    const container = this.add.container(node.x, node.y).setDepth(12);

    const ringGfx = this.add.graphics();
    container.add(ringGfx);

    const texKey =
      node.kind === 'district'
        ? 'district_urban'
        : node.kind === 'agri'
        ? 'zone_agri'
        : node.kind === 'reservoir'
        ? 'reservoir'
        : 'desal_plant';

    const spriteSize = node.kind === 'district' ? 92 : node.kind === 'reservoir' ? 96 : 86;
    const sprite = this.add.image(0, 0, texKey);
    sprite.setDisplaySize(spriteSize, spriteSize);
    container.add(sprite);

    let recycleBadge: Phaser.GameObjects.Image | undefined;
    if (node.kind === 'district') {
      recycleBadge = this.add.image(34, -26, 'recycling_plant');
      recycleBadge.setDisplaySize(38, 28);
      recycleBadge.setVisible(false);
      container.add(recycleBadge);
    }

    const nameBg = this.add.graphics();
    container.add(nameBg);

    const nameText = this.add
      .text(0, 52, node.name, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#102A3E',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);
    container.add(nameText);

    const pillW = Math.max(82, nameText.width + 16);
    nameBg.fillStyle(0xfbf6ec, 0.92);
    nameBg.lineStyle(1.5, 0x0b3c5d, 0.85);
    nameBg.fillRoundedRect(-pillW * 0.5, 41, pillW, 22, 5);
    nameBg.strokeRoundedRect(-pillW * 0.5, 41, pillW, 22, 5);

    const badgeText = this.add
      .text(0, -52, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        backgroundColor: '#0B3C5D',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0.5);
    container.add(badgeText);

    // Interactive hit area
    const hitZone = this.add
      .zone(0, 0, 108, 108)
      .setInteractive({ useHandCursor: true });
    hitZone.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.select({ kind: 'node', id: node.id });
    });
    container.add(hitZone);

    this.nodeVisuals.set(node.id, {
      container,
      sprite,
      recycleBadge,
      ringGfx,
      nameBg,
      nameText,
      badgeText,
    });
  }

  private applyCameraLayout(viewW: number, viewH: number): void {
    const cam = this.cameras.main;
    if (!cam || viewW <= 0 || viewH <= 0) return;

    // Fit the logical 1280x720 watershed cleanly so all nodes stay visible around HUD margins
    const zoom = Math.min(viewW / WORLD_WIDTH, viewH / WORLD_HEIGHT);
    cam.setZoom(Math.max(0.45, zoom));
    // Shift camera slightly left so the watershed centers nicely between left Aquifer Gauge and right side
    cam.centerOn(WORLD_WIDTH * 0.5 - 24, WORLD_HEIGHT * 0.5 + 8);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.sim.step(dt);

    const speedMult = this.sim.screen === 'playing' ? (this.sim.speed === 0 ? 0.15 : this.sim.speed) : 0.45;
    this.flowPhase = (this.flowPhase + dt * 0.42 * speedMult) % 1;

    const snap = this.sim.getSnapshot();
    this.drawPipes(snap);
    this.updateNodes(snap);
    this.drawWeatherOverlay(snap, _time * 0.001);
  }

  private drawPipes(snap: SimSnapshot): void {
    this.pipeGfx.clear();
    this.flowGfx.clear();

    const nodeMap = new Map(snap.nodes.map((n) => [n.id, n]));
    const selPipeId = snap.selection?.kind === 'pipe' ? snap.selection.id : null;

    for (const p of snap.pipes) {
      const a = nodeMap.get(p.from);
      const b = nodeMap.get(p.to);
      if (!a || !b) continue;

      const isSelected = p.id === selPipeId;
      const isLeaky = p.health < 72;
      const isCritical = p.health < 42;

      // Outer pipe casing
      this.pipeGfx.lineStyle(isSelected ? 12 : 9, isSelected ? 0x5ee1f0 : 0x0b3c5d, isSelected ? 0.95 : 0.78);
      this.pipeGfx.lineBetween(a.x, a.y, b.x, b.y);

      // Inner pipe core color
      const coreColor =
        p.repairingTimer > 0
          ? 0x19a276
          : isCritical
          ? 0xc9302c
          : isLeaky
          ? 0xd97706
          : 0x1e94cf;
      this.pipeGfx.lineStyle(5, coreColor, 0.95);
      this.pipeGfx.lineBetween(a.x, a.y, b.x, b.y);

      // Animated water flow pulses along the pipe
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const count = Math.max(2, Math.floor(dist / 52));
      for (let i = 0; i < count; i++) {
        const t = (i / count + this.flowPhase) % 1;
        const px = a.x + dx * t;
        const py = a.y + dy * t;
        this.flowGfx.fillStyle(isCritical ? 0xffd0cc : 0x9cf3ff, 0.95);
        this.flowGfx.fillCircle(px, py, isSelected ? 3.8 : 2.8);
      }

      // Midpoint leak spray indicator or repair badge
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      if (p.repairingTimer > 0) {
        this.flowGfx.fillStyle(0x138a63, 0.95);
        this.flowGfx.fillCircle(mx, my, 9);
        this.flowGfx.lineStyle(2, 0xffffff, 0.95);
        this.flowGfx.strokeCircle(mx, my, 9);
      } else if (isLeaky) {
        const pulse = 7 + Math.sin(this.flowPhase * Math.PI * 6) * 3.5;
        this.flowGfx.lineStyle(2.2, isCritical ? 0xc9302c : 0xd97706, 0.9);
        this.flowGfx.strokeCircle(mx, my, pulse);
        this.flowGfx.fillStyle(isCritical ? 0xc9302c : 0xd97706, 0.92);
        this.flowGfx.fillCircle(mx, my, 4.5);
      }
    }
  }

  private updateNodes(snap: SimSnapshot): void {
    const selNodeId = snap.selection?.kind === 'node' ? snap.selection.id : null;

    for (const node of snap.nodes) {
      const vis = this.nodeVisuals.get(node.id);
      if (!vis) continue;

      vis.ringGfx.clear();
      const isSelected = node.id === selNodeId;

      if (isSelected) {
        vis.ringGfx.lineStyle(4, 0x5ee1f0, 0.95);
        vis.ringGfx.strokeCircle(0, 0, 56);
        vis.ringGfx.lineStyle(2, 0x0b3c5d, 0.9);
        vis.ringGfx.strokeCircle(0, 0, 60);
      }

      if (node.kind === 'district') {
        if (vis.recycleBadge) {
          vis.recycleBadge.setVisible(node.graywaterLevel > 0);
        }

        // Supply progress ring around district
        const ringColor = node.panicked
          ? 0xc9302c
          : node.supplyRatio < 0.55
          ? 0xd97706
          : 0x24a9e1;
        vis.ringGfx.lineStyle(5, 0x0b3c5d, 0.25);
        vis.ringGfx.strokeCircle(0, 0, 49);
        vis.ringGfx.lineStyle(5, ringColor, 0.95);
        vis.ringGfx.beginPath();
        vis.ringGfx.arc(
          0,
          0,
          49,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * Math.max(0.05, node.supplyRatio),
          false
        );
        vis.ringGfx.strokePath();

        if (node.panicked) {
          vis.badgeText.setText('DAY ZERO!');
          vis.badgeText.setStyle({ backgroundColor: '#C9302C', color: '#FFFFFF' });
          vis.sprite.setTint(0xd8a8a0);
        } else if (node.pipeHealth < 62) {
          vis.badgeText.setText(`LEAK ${Math.round(node.pipeHealth)}%`);
          vis.badgeText.setStyle({ backgroundColor: '#D97706', color: '#FFFFFF' });
          vis.sprite.clearTint();
        } else {
          const gw = node.graywaterLevel > 0 ? ` · GW${node.graywaterLevel}` : '';
          vis.badgeText.setText(`${Math.round(node.supplyRatio * 100)}%${gw}`);
          vis.badgeText.setStyle({ backgroundColor: '#0B3C5D', color: '#EAF7FD' });
          vis.sprite.clearTint();
        }
      } else if (node.kind === 'agri') {
        if (!node.audited) {
          vis.ringGfx.lineStyle(3, 0xd97706, 0.85);
          vis.ringGfx.strokeCircle(0, 0, 48);
          vis.badgeText.setText('? AUDIT');
          vis.badgeText.setStyle({ backgroundColor: '#D97706', color: '#FFFFFF' });
        } else if (!node.efficient) {
          vis.ringGfx.lineStyle(3, 0xc9302c, 0.85);
          vis.ringGfx.strokeCircle(0, 0, 48);
          vis.badgeText.setText(`-${node.hiddenVirtualWater} ML/d`);
          vis.badgeText.setStyle({ backgroundColor: '#C9302C', color: '#FFFFFF' });
        } else {
          vis.ringGfx.lineStyle(3, 0x138a63, 0.9);
          vis.ringGfx.strokeCircle(0, 0, 48);
          vis.badgeText.setText(`ECO -${node.efficientWater} ML`);
          vis.badgeText.setStyle({ backgroundColor: '#138A63', color: '#FFFFFF' });
        }
      } else if (node.kind === 'reservoir') {
        vis.ringGfx.lineStyle(4, 0x24a9e1, 0.8);
        vis.ringGfx.strokeCircle(0, 0, 50);
        vis.badgeText.setText(`RES ${snap.reservoirPct}%`);
        vis.badgeText.setStyle({
          backgroundColor: snap.reservoirPct < 30 ? '#D97706' : '#0B3C5D',
          color: '#FFFFFF',
        });
      } else if (node.kind === 'desal') {
        if (node.desalLevel === 0) {
          vis.sprite.setAlpha(0.55);
          vis.badgeText.setText('BUILD SITE');
          vis.badgeText.setStyle({ backgroundColor: '#4A6375', color: '#FFFFFF' });
        } else if (node.desalActive) {
          vis.sprite.setAlpha(1);
          vis.ringGfx.lineStyle(4, 0x5ee1f0, 0.95);
          vis.ringGfx.strokeCircle(0, 0, 48);
          vis.badgeText.setText(`+${node.desalLevel * node.desalOutputPerLevel} ML ON`);
          vis.badgeText.setStyle({ backgroundColor: '#138A63', color: '#FFFFFF' });
        } else {
          vis.sprite.setAlpha(0.88);
          vis.badgeText.setText(`LV.${node.desalLevel} OFF`);
          vis.badgeText.setStyle({ backgroundColor: '#4A6375', color: '#FFFFFF' });
        }
      }
    }
  }

  private drawWeatherOverlay(snap: SimSnapshot, t: number): void {
    this.weatherGfx.clear();
    if (snap.weather === 'heatwave') {
      const alpha = 0.08 + Math.sin(t * 3.5) * 0.03;
      this.weatherGfx.fillStyle(0xe85d04, alpha);
      this.weatherGfx.fillRect(-200, -100, WORLD_WIDTH + 400, WORLD_HEIGHT + 200);
    } else if (snap.weather === 'dry') {
      this.weatherGfx.fillStyle(0xd97706, 0.05);
      this.weatherGfx.fillRect(-200, -100, WORLD_WIDTH + 400, WORLD_HEIGHT + 200);
    } else if (snap.weather === 'rain') {
      this.weatherGfx.lineStyle(1.5, 0x5ee1f0, 0.35);
      for (let i = 0; i < 36; i++) {
        const rx = ((i * 97 + t * 240) % (WORLD_WIDTH + 120)) - 60;
        const ry = ((i * 61 + t * 420) % (WORLD_HEIGHT + 120)) - 60;
        this.weatherGfx.lineBetween(rx, ry, rx - 8, ry + 18);
      }
    }
  }

  private findNearestPipe(wx: number, wy: number, maxDist: number): PipeEdge | null {
    const snap = this.sim.getSnapshot();
    const nodeMap = new Map(snap.nodes.map((n) => [n.id, n]));
    let best: PipeEdge | null = null;
    let bestD = maxDist;

    for (const p of snap.pipes) {
      const a = nodeMap.get(p.from);
      const b = nodeMap.get(p.to);
      if (!a || !b) continue;
      const d = pointToSegmentDist(wx, wy, a.x, a.y, b.x, b.y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  private spawnFloatingToast(x: number, y: number, text: string, color: string): void {
    const lbl = this.add
      .text(x, y, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        backgroundColor: color,
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(40);

    this.tweens.add({
      targets: lbl,
      y: y - 36,
      alpha: 0,
      duration: 1350,
      ease: 'Cubic.easeOut',
      onComplete: () => lbl.destroy(),
    });
  }
}

function pointToSegmentDist(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0.12, Math.min(0.88, t)); // keep endpoints reserved for node clicks
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
