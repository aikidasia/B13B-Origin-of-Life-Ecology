import Phaser from 'phaser';
import {
  CELL_SIZE,
  FOLIAGE_DECOR,
  GRID_H,
  GRID_W,
  NEST_X,
  NEST_Y,
  PREY_CONFIGS,
  STREAMS,
  WORLD_H,
  WORLD_W,
} from '../config';
import type { SwarmSimulation } from '../simulation';

export class SwarmScene extends Phaser.Scene {
  private sim!: SwarmSimulation;
  private onReadyCallback?: () => void;

  private floorTile!: Phaser.GameObjects.TileSprite;
  private streamGfx!: Phaser.GameObjects.Graphics;
  private pheromoneCanvasTex!: Phaser.Textures.CanvasTexture;
  private pheromoneImg!: Phaser.GameObjects.Image;
  private pheromoneImgData!: ImageData;

  private nestSprite!: Phaser.GameObjects.Image;
  private entityGfx!: Phaser.GameObjects.Graphics;
  private vfxGfx!: Phaser.GameObjects.Graphics;

  private preySprites = new Map<number, Phaser.GameObjects.Image>();
  private biomassSprites = new Map<number, Phaser.GameObjects.Image>();

  // Camera controls
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
  };
  private dragging = false;
  private dragMoved = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartX = 0;
  private camStartY = 0;
  private minZoom = 0.52;
  private maxZoom = 1.65;
  private targetZoom = 0.78;
  private animTime = 0;

  private onResizeBound = (gameSize: Phaser.Structs.Size) => this.handleResize(gameSize.width, gameSize.height);

  constructor() {
    super({ key: 'SwarmScene' });
  }

  public bindSimulation(sim: SwarmSimulation, onReady?: () => void): void {
    this.sim = sim;
    this.onReadyCallback = onReady;
  }

  preload(): void {
    this.load.image('jungle_floor', 'assets/backgrounds/jungle_floor.png');
    this.load.image('bivouac_nest', 'assets/sprites/bivouac_nest.png');
    this.load.image('prey_beetle', 'assets/sprites/prey_beetle.png');
    this.load.image('prey_arachnid', 'assets/sprites/prey_arachnid.png');
    this.load.image('prey_scorpion', 'assets/sprites/prey_scorpion.png');
    this.load.image('biomass_pod', 'assets/sprites/biomass_pod.png');
    this.load.image('foliage_cluster', 'assets/sprites/foliage_cluster.png');
  }

  create(): void {
    // Reset per-run state cleanly on scene restart
    this.preySprites.clear();
    this.biomassSprites.clear();
    this.dragging = false;
    this.dragMoved = false;
    this.animTime = 0;

    // 1. Seamless rainforest floor TileSprite
    this.floorTile = this.add
      .tileSprite(WORLD_W * 0.5, WORLD_H * 0.5, WORLD_W, WORLD_H, 'jungle_floor')
      .setDepth(0);

    // 2. Rainforest streams & ravines (styled Kurzgesagt cerulean-teal water)
    this.streamGfx = this.add.graphics().setDepth(2);
    this.drawStreams();

    // 3. Dynamic Pheromone Field CanvasTexture (180x120 upscaled smoothly with ADD glow)
    const texKey = 'pheromone_field_tex';
    if (this.textures.exists(texKey)) {
      this.pheromoneCanvasTex = this.textures.get(texKey) as Phaser.Textures.CanvasTexture;
    } else {
      this.pheromoneCanvasTex = this.textures.createCanvas(texKey, GRID_W, GRID_H)!;
    }
    this.pheromoneImgData = this.pheromoneCanvasTex.context.createImageData(GRID_W, GRID_H);
    this.pheromoneImg = this.add
      .image(WORLD_W * 0.5, WORLD_H * 0.5, texKey)
      .setDisplaySize(WORLD_W, WORLD_H)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.92)
      .setDepth(4);

    // 4. Central Living Bivouac Nest
    this.nestSprite = this.add
      .image(NEST_X, NEST_Y, 'bivouac_nest')
      .setOrigin(0.5, 0.5)
      .setDepth(7);

    // 5. Geometric ants, bridges, armor spheres, HP bars & VFX layers
    this.entityGfx = this.add.graphics().setDepth(9);
    this.vfxGfx = this.add.graphics().setDepth(14);

    // 6. Perimeter Kurzgesagt foliage canopy framing
    for (const f of FOLIAGE_DECOR) {
      this.add
        .image(f.x, f.y, 'foliage_cluster')
        .setScale(f.scale)
        .setRotation(f.rot)
        .setAlpha(0.92)
        .setDepth(16);
    }

    // 7. Camera setup
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_W, WORLD_H);
    cam.centerOn(NEST_X, NEST_Y);
    this.handleResize(this.scale.width, this.scale.height);

    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResizeBound);
    });

    // 8. Input bindings (pan, zoom, click/tap pheromone pulse or ant-mill disruption, WASD, Space)
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      };
      this.wasd.space.on('down', () => {
        this.sim?.triggerArmorSphere();
      });
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.dragging = true;
      this.dragMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.camStartX = this.cameras.main.scrollX;
      this.camStartY = this.cameras.main.scrollY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragging || !pointer.isDown) return;
      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      if (Math.hypot(dx, dy) > 8) this.dragMoved = true;
      if (this.dragMoved) {
        const z = this.cameras.main.zoom;
        this.cameras.main.scrollX = this.camStartX - dx / z;
        this.cameras.main.scrollY = this.camStartY - dy / z;
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.dragging && !this.dragMoved && this.sim) {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.sim.pulseAt(worldPt.x, worldPt.y);
      }
      this.dragging = false;
    });

    this.input.on(
      'wheel',
      (_pointer: Phaser.Input.Pointer, _objs: unknown[], _dx: number, deltaY: number) => {
        const step = deltaY > 0 ? -0.09 : 0.09;
        this.targetZoom = Phaser.Math.Clamp(this.targetZoom + step, this.minZoom, this.maxZoom);
      }
    );

    this.onReadyCallback?.();
  }

  public recenterOnNest(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    cam.pan(NEST_X, NEST_Y, 320, 'Sine.easeOut');
  }

  private handleResize(width: number, height: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const fitW = width / WORLD_W;
    const fitH = height / WORLD_H;
    this.minZoom = Math.max(fitW, fitH) * 0.92;
    this.targetZoom = Phaser.Math.Clamp(Math.max(fitW, fitH) * 1.08, this.minZoom, this.maxZoom);
    cam.setZoom(this.targetZoom);
  }

  private drawStreams(): void {
    const g = this.streamGfx;
    g.clear();

    for (const stream of STREAMS) {
      const pts = stream.points;
      // Outer dark bank shadow
      g.lineStyle(stream.width + 22, 0x16110c, 0.78);
      this.strokeSmoothPolyline(g, pts);

      // Warm rocky-mud embankment
      g.lineStyle(stream.width + 12, 0x4b3322, 0.95);
      this.strokeSmoothPolyline(g, pts);

      // Deep turquoise-cerulean stream body
      g.lineStyle(stream.width, 0x0e5d6b, 1);
      this.strokeSmoothPolyline(g, pts);

      // Inner luminous teal current
      g.lineStyle(stream.width * 0.56, 0x1b9aaa, 0.85);
      this.strokeSmoothPolyline(g, pts);

      // Crisp Kurzgesagt center highlight ribbon
      g.lineStyle(stream.width * 0.18, 0x67e8f9, 0.55);
      this.strokeSmoothPolyline(g, pts);
    }
  }

  private strokeSmoothPolyline(
    g: Phaser.GameObjects.Graphics,
    pts: Array<{ x: number; y: number }>
  ): void {
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(pts[i].x, pts[i].y);
    }
    g.strokePath();
  }

  update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.animTime += dt;

    // Advance simulation
    this.sim.step(dt);

    // Smooth camera pan via keyboard + smooth zoom
    const cam = this.cameras.main;
    const panSpeed = 480 / cam.zoom;
    if (this.cursors && this.wasd) {
      if (this.cursors.left.isDown || this.wasd.a.isDown) cam.scrollX -= panSpeed * dt;
      if (this.cursors.right.isDown || this.wasd.d.isDown) cam.scrollX += panSpeed * dt;
      if (this.cursors.up.isDown || this.wasd.w.isDown) cam.scrollY -= panSpeed * dt;
      if (this.cursors.down.isDown || this.wasd.s.isDown) cam.scrollY += panSpeed * dt;
    }
    cam.zoom += (this.targetZoom - cam.zoom) * Math.min(1, dt * 10);

    // Render all dynamic layers
    this.renderPheromoneField();
    this.syncNestAndProps();
    this.syncPreySprites();
    this.renderAntsAndVfx();
  }

  private renderPheromoneField(): void {
    const data = this.pheromoneImgData.data;
    const explore = this.sim.exploreGrid;
    const food = this.sim.foodGrid;
    const len = explore.length;

    for (let i = 0; i < len; i++) {
      const e = explore[i];
      const f = food[i];
      const p = i * 4;
      if (e < 0.01 && f < 0.01) {
        data[p] = 0;
        data[p + 1] = 0;
        data[p + 2] = 0;
        data[p + 3] = 0;
        continue;
      }

      const ec = e > 1 ? 1 : e;
      const fc = f > 1 ? 1 : f;

      // Emerald (#2ef2a0) for exploration + Luminous Amber (#ffb830) for prey/food highways
      const r = Math.min(255, ec * 42 + fc * 255);
      const g = Math.min(255, ec * 242 + fc * 184);
      const b = Math.min(255, ec * 160 + fc * 42);
      const a = Math.min(235, Math.max(ec * 175, fc * 225));

      data[p] = r;
      data[p + 1] = g;
      data[p + 2] = b;
      data[p + 3] = a;
    }

    this.pheromoneCanvasTex.context.putImageData(this.pheromoneImgData, 0, 0);
    this.pheromoneCanvasTex.refresh();
  }

  private syncNestAndProps(): void {
    const nestCfg = this.sim.getNestConfig();
    const pulse = 1 + Math.sin(this.animTime * 2.8) * 0.022;
    this.nestSprite.setScale(nestCfg.visualScale * pulse);

    // Sync biomass pod sprites
    const activeIds = new Set<number>();
    for (const node of this.sim.biomassNodes) {
      if (node.amount <= 0 && node.regrowTimer < -100) continue;
      activeIds.add(node.id);
      let sp = this.biomassSprites.get(node.id);
      if (!sp) {
        sp = this.add.image(node.x, node.y, 'biomass_pod').setDepth(6);
        this.biomassSprites.set(node.id, sp);
      }
      if (node.amount <= 0) {
        sp.setVisible(false);
      } else {
        sp.setVisible(true);
        const ratio = Math.max(0.38, node.amount / node.maxAmount);
        sp.setScale(0.24 * (0.55 + 0.45 * ratio));
      }
    }
    for (const [id, sp] of this.biomassSprites) {
      if (!activeIds.has(id)) {
        sp.destroy();
        this.biomassSprites.delete(id);
      }
    }
  }

  private syncPreySprites(): void {
    const activeIds = new Set<number>();
    for (const p of this.sim.prey) {
      activeIds.add(p.id);
      let sp = this.preySprites.get(p.id);
      const cfg = PREY_CONFIGS[p.type];
      if (!sp) {
        sp = this.add
          .image(p.x, p.y, cfg.texture)
          .setOrigin(0.5, 0.5)
          .setScale(cfg.displayScale)
          .setDepth(11);
        this.preySprites.set(p.id, sp);
      }
      sp.setPosition(p.x, p.y);
      const wiggle = Math.sin(p.wigglePhase) * 0.05;
      sp.setRotation(p.angle + wiggle);

      // Phaser 4 fill-tint damage flash & acid melt tint
      if (p.hitFlash > 0) {
        sp.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      } else if (p.acidMeltTimer > 0) {
        sp.setTint(0xa7ff6e).setTintMode(Phaser.TintModes.MULTIPLY);
      } else {
        sp.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    for (const [id, sp] of this.preySprites) {
      if (!activeIds.has(id)) {
        sp.destroy();
        this.preySprites.delete(id);
      }
    }
  }

  private renderAntsAndVfx(): void {
    const g = this.entityGfx;
    const v = this.vfxGfx;
    g.clear();
    v.clear();

    // 1. Draw Living Bridge underlay links & woven ant-chain connectors
    const bridgeAnts = this.sim.ants.filter((a) => a.state === 'bridging');
    g.lineStyle(5, 0x9c4a1a, 0.85);
    for (let i = 0; i < bridgeAnts.length; i++) {
      const a = bridgeAnts[i];
      for (let j = i + 1; j < bridgeAnts.length; j++) {
        const b = bridgeAnts[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        if (dx * dx + dy * dy <= 38 * 38) {
          g.lineBetween(a.x, a.y, b.x, b.y);
        }
      }
    }
    g.fillStyle(0xc86e28, 0.82);
    for (const ant of bridgeAnts) {
      g.fillCircle(ant.x, ant.y, 9.5);
    }

    // 2. Draw all autonomous Army Ants as crisp Kurzgesagt geometric silhouettes
    for (const ant of this.sim.ants) {
      const cos = Math.cos(ant.angle);
      const sin = Math.sin(ant.angle);

      if (ant.caste === 'major') {
        // Heavy Armor Major: bold armored mahogany-gold geometric soldier
        const bodyLen = 5.4;
        g.fillStyle(0x521d0c, 1);
        g.fillCircle(ant.x - cos * bodyLen, ant.y - sin * bodyLen, 4.4);
        g.fillStyle(0xd96b27, 1);
        g.fillCircle(ant.x, ant.y, 3.6);
        g.fillStyle(0xffb830, 1);
        g.fillCircle(ant.x + cos * bodyLen, ant.y + sin * bodyLen, 3.4);
      } else if (ant.caste === 'spitter') {
        // Acidic Spitter: luminous lime-emerald swollen abdomen
        const bodyLen = 4.6;
        g.fillStyle(0x7dff42, 1);
        g.fillCircle(ant.x - cos * bodyLen, ant.y - sin * bodyLen, 4.2);
        g.fillStyle(0x166b46, 1);
        g.fillCircle(ant.x, ant.y, 2.7);
        g.fillStyle(0x2ef2a0, 1);
        g.fillCircle(ant.x + cos * (bodyLen * 0.9), ant.y + sin * (bodyLen * 0.9), 2.6);
      } else {
        // Worker Ant (crimson-mahogany body, glows copper when bridging, golden nugget when returning)
        const bodyLen = 3.5;
        const bodyColor = ant.state === 'bridging' ? 0xf59e0b : ant.state === 'sphere' ? 0xffcb57 : 0xc2491d;
        g.fillStyle(0x6b2210, 1);
        g.fillCircle(ant.x - cos * bodyLen, ant.y - sin * bodyLen, 2.7);
        g.fillStyle(bodyColor, 1);
        g.fillCircle(ant.x, ant.y, 2.2);
        g.fillStyle(0xff944d, 1);
        g.fillCircle(ant.x + cos * bodyLen, ant.y + sin * bodyLen, 2.0);

        // Glowing golden biomass nugget held in mandibles when returning!
        if (ant.carrying > 0) {
          g.fillStyle(0xffd24c, 1);
          g.fillCircle(ant.x + cos * (bodyLen + 3.2), ant.y + sin * (bodyLen + 3.2), 2.5);
        }
      }
    }

    // 3. Armor Sphere protective hexagonal/geometric domes
    if (this.sim.armorSphereRemaining > 0) {
      const pulse = 0.65 + 0.35 * Math.sin(this.animTime * 9);
      for (const sc of this.sim.sphereCenters) {
        v.lineStyle(3.5, 0xffb830, 0.88 * pulse);
        v.strokeCircle(sc.x, sc.y, 48);
        v.fillStyle(0xffb830, 0.14 * pulse);
        v.fillCircle(sc.x, sc.y, 48);
        v.lineStyle(2, 0x2ef2a0, 0.65);
        v.strokeCircle(sc.x, sc.y, 55);
      }
    }

    // 4. Giant Prey telegraphed heavy-strike rings & in-world HP bars
    for (const p of this.sim.prey) {
      // Telegraphed strike danger ring
      if (p.telegraphTimer > 0) {
        const prog = Math.min(1, p.telegraphTimer / p.telegraphDuration);
        v.fillStyle(0xff3b4e, 0.12 + 0.16 * prog);
        v.fillCircle(p.x, p.y, p.strikeRadius * prog);
        v.lineStyle(3, 0xff4b5c, 0.9);
        v.strokeCircle(p.x, p.y, p.strikeRadius);
        v.lineStyle(2, 0xffb830, 0.85);
        v.strokeCircle(p.x, p.y, p.strikeRadius * prog);
      }

      // Clean Kurzgesagt HP bar above prey
      const barW = p.type === 'scorpion' ? 88 : 62;
      const barH = 7;
      const bx = p.x - barW * 0.5;
      const by = p.y - p.radius - 18;
      const ratio = Math.max(0, p.hp / p.maxHp);
      v.fillStyle(0x0b1f18, 0.88);
      v.fillRoundedRect(bx - 2, by - 2, barW + 4, barH + 4, 4);
      v.fillStyle(p.type === 'scorpion' ? 0xffb830 : 0xff5a5f, 1);
      v.fillRoundedRect(bx, by, barW * ratio, barH, 3);
    }

    // 5. Acid Globs
    for (const glob of this.sim.acidGlobs) {
      v.fillStyle(0x8dff4f, 0.95);
      v.fillCircle(glob.x, glob.y, 4.5);
      v.fillStyle(0xeaffd0, 1);
      v.fillCircle(glob.x, glob.y, 2.0);
    }

    // 6. Shockwaves
    for (const sw of this.sim.shockwaves) {
      v.lineStyle(4, sw.color, sw.alpha);
      v.strokeCircle(sw.x, sw.y, sw.radius);
    }

    // 7. Interactive Pheromone Pulses
    for (const pulse of this.sim.pulses) {
      const t = pulse.age / pulse.duration;
      const color = pulse.kind === 'disrupt' ? 0x2ef2a0 : 0xffb830;
      v.lineStyle(3, color, 1 - t);
      v.strokeCircle(pulse.x, pulse.y, 12 + t * 58);
    }

    // 8. Deadly Ant Mill Vortex Warning Spiral
    if (this.sim.antMill) {
      const m = this.sim.antMill;
      const spin = this.animTime * 3.8;
      v.fillStyle(0xff3b4e, 0.14);
      v.fillCircle(m.x, m.y, m.radius);
      v.lineStyle(3, 0xff4b5c, 0.9);
      v.strokeCircle(m.x, m.y, m.radius);

      // Draw swirling geometric spiral arcs
      v.lineStyle(3.2, 0xffb830, 0.92);
      for (let arm = 0; arm < 3; arm++) {
        const baseA = spin + (arm * Math.PI * 2) / 3;
        v.beginPath();
        for (let s = 0; s <= 14; s++) {
          const frac = s / 14;
          const r = 10 + frac * (m.radius - 10);
          const a = baseA + frac * 2.4;
          const sx = m.x + Math.cos(a) * r;
          const sy = m.y + Math.sin(a) * r;
          if (s === 0) v.moveTo(sx, sy);
          else v.lineTo(sx, sy);
        }
        v.strokePath();
      }
    }
  }
}
