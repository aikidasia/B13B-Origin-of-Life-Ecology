import Phaser from 'phaser';
import {
  CANOPY_POSITIONS,
  ColonySimulation,
  ENTRANCE_X,
  SURFACE_Y,
  WORLD_H,
  WORLD_W,
} from '../simulation';
import type { NestAudio } from '../audio';
import type { NestUi } from '../ui';
import type { AntAgent, Chamber, PhoridFly } from '../types';

interface ChamberVisual {
  fungusSprite?: Phaser.GameObjects.Image;
  moldSprite?: Phaser.GameObjects.Image;
  glowCircle?: Phaser.GameObjects.Arc;
  labelText: Phaser.GameObjects.Text;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface AirMote {
  shaftId: string;
  t: number;
  speed: number;
  offsetX: number;
}

export class NestScene extends Phaser.Scene {
  public sim!: ColonySimulation;
  public audio!: NestAudio;
  public ui!: NestUi;

  private soilTile!: Phaser.GameObjects.TileSprite;
  private skyGraphics!: Phaser.GameObjects.Graphics;
  private archGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private previewGraphics!: Phaser.GameObjects.Graphics;

  private queenSprite!: Phaser.GameObjects.Image;
  private canopySprites: Phaser.GameObjects.Image[] = [];
  private chamberVisuals = new Map<string, ChamberVisual>();
  private antSprites = new Map<number, Phaser.GameObjects.Image>();
  private flySprites = new Map<number, Phaser.GameObjects.Image>();

  private burstParticles: BurstParticle[] = [];
  private airMotes: AirMote[] = [];

  private isDraggingPan = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartScrollX = 0;
  private camStartScrollY = 0;
  private pointerMovedDist = 0;
  private hoverWorldX = WORLD_W / 2;
  private hoverWorldY = WORLD_H / 2;
  private isPointerOverCanvas = false;

  private uiSyncAccum = 0;
  private animTime = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'NestScene' });
  }

  public init(data?: { sim?: ColonySimulation; audio?: NestAudio; ui?: NestUi }): void {
    if (data?.sim) this.sim = data.sim;
    if (data?.audio) this.audio = data.audio;
    if (data?.ui) this.ui = data.ui;
  }

  public preload(): void {
    this.load.image('soil_tile', 'assets/backgrounds/soil_tile.png');
    this.load.image('ant_worker', 'assets/sprites/ant_worker.png');
    this.load.image('ant_queen', 'assets/sprites/ant_queen.png');
    this.load.image('fungus_garden', 'assets/sprites/fungus_garden.png');
    this.load.image('mold_patch', 'assets/sprites/mold_patch.png');
    this.load.image('phorid_fly', 'assets/sprites/phorid_fly.png');
    this.load.image('leaf_canopy', 'assets/sprites/leaf_canopy.png');
  }

  public create(): void {
    // Reset per-run containers cleanly on restart
    this.chamberVisuals.clear();
    this.antSprites.clear();
    this.flySprites.clear();
    this.canopySprites = [];
    this.burstParticles = [];
    this.airMotes = [];
    this.isDraggingPan = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.camStartScrollX = 0;
    this.camStartScrollY = 0;
    this.pointerMovedDist = 0;
    this.hoverWorldX = WORLD_W / 2;
    this.hoverWorldY = WORLD_H / 2;
    this.isPointerOverCanvas = false;
    this.uiSyncAccum = 0;
    this.animTime = 0;

    // World camera bounds
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setBackgroundColor('#f4e2c7');

    // 1. Sky & Surface backdrop graphics
    this.skyGraphics = this.add.graphics().setDepth(0);
    this.drawSkyAndStrataBackdrop();

    // 2. Seamless soil TileSprite below surface
    this.soilTile = this.add
      .tileSprite(0, SURFACE_Y, WORLD_W, WORLD_H - SURFACE_Y, 'soil_tile')
      .setOrigin(0, 0)
      .setDepth(1)
      .setAlpha(0.92);

    // Subtle geological strata shading over soil
    const strataOverlay = this.add.graphics().setDepth(2);
    // Upper terracotta loam
    strataOverlay.fillStyle(0xd67c52, 0.14);
    strataOverlay.fillRect(0, SURFACE_Y, WORLD_W, 130);
    // Mid ochre clay (ideal for fungus gardens)
    strataOverlay.fillStyle(0x9c5a37, 0.16);
    strataOverlay.fillRect(0, SURFACE_Y + 130, WORLD_W, 290);
    // Deep sienna umber (ideal for waste vaults)
    strataOverlay.fillStyle(0x3a2118, 0.34);
    strataOverlay.fillRect(0, SURFACE_Y + 420, WORLD_W, WORLD_H - SURFACE_Y - 420);

    // Subtle dashed soil zone dividers
    strataOverlay.lineStyle(2, 0xf7e3c3, 0.16);
    strataOverlay.lineBetween(40, 610, WORLD_W - 40, 610);

    // 3. Surface lush grass strip & botanical canopies
    const surfaceGraphics = this.add.graphics().setDepth(3);
    surfaceGraphics.fillStyle(0x7ab478, 1);
    surfaceGraphics.fillRect(0, SURFACE_Y - 10, WORLD_W, 18);
    surfaceGraphics.fillStyle(0x98ce8c, 1);
    surfaceGraphics.fillRect(0, SURFACE_Y - 12, WORLD_W, 7);

    // Entrance mound
    surfaceGraphics.fillStyle(0xc5744c, 1);
    surfaceGraphics.fillEllipse(ENTRANCE_X, SURFACE_Y + 2, 120, 44);
    surfaceGraphics.fillStyle(0xdf9467, 1);
    surfaceGraphics.fillEllipse(ENTRANCE_X, SURFACE_Y - 4, 88, 26);

    for (const cx of CANOPY_POSITIONS) {
      const plant = this.add
        .image(cx, SURFACE_Y - 4, 'leaf_canopy')
        .setOrigin(0.5, 0.96)
        .setScale(0.36)
        .setDepth(4);
      this.canopySprites.push(plant);
    }

    // 4. Architecture layer (tunnels, air shafts, pastel geometric chambers)
    this.archGraphics = this.add.graphics().setDepth(5);

    // 5. Queen sprite in Brood chamber
    const brood = this.sim.chambers.find((c) => c.type === 'brood');
    this.queenSprite = this.add
      .image(brood?.x ?? ENTRANCE_X, (brood?.y ?? 348) + 8, 'ant_queen')
      .setOrigin(0.5, 0.65)
      .setScale(0.22)
      .setDepth(12);

    // 6. FX layer (airflow streams, cargo badges, antibiotic sparkles, micro-meters)
    this.fxGraphics = this.add.graphics().setDepth(22);

    // 7. Interactive Dig preview blueprint
    this.previewGraphics = this.add.graphics().setDepth(25);

    // Initial sync of chamber sprites & airflow motes
    this.syncChamberVisuals();
    this.syncAirMotes();

    // Responsive camera framing
    this.fitCameraToViewport(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.fitCameraToViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Input handlers (pan, zoom, click-to-inspect or dig)
    this.bindInput();

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });
  }

  private drawSkyAndStrataBackdrop(): void {
    const g = this.skyGraphics;
    g.clear();
    // Warm sunlit sky bands
    g.fillStyle(0xf9ebd4, 1);
    g.fillRect(0, 0, WORLD_W, SURFACE_Y);
    g.fillStyle(0xfbe0be, 0.7);
    g.fillRect(0, 95, WORLD_W, SURFACE_Y - 95);

    // Soft pastel sun disc
    g.fillStyle(0xfff5dc, 0.85);
    g.fillCircle(190, 74, 48);
    g.fillStyle(0xfffaf0, 0.45);
    g.fillCircle(190, 74, 74);

    // Soft distant hills
    g.fillStyle(0xcce0b8, 0.65);
    g.fillEllipse(340, SURFACE_Y + 6, 460, 90);
    g.fillEllipse(1060, SURFACE_Y + 10, 520, 105);
    g.fillStyle(0xb1cf9c, 0.72);
    g.fillEllipse(720, SURFACE_Y + 8, 420, 72);
  }

  private fitCameraToViewport(vw: number, vh: number): void {
    if (!this.cameras?.main || vw <= 0 || vh <= 0) return;
    const cam = this.cameras.main;
    const zoomX = vw / WORLD_W;
    const zoomY = vh / WORLD_H;
    // Frame the cross-section comfortably while always covering full viewport width
    const baseZoom = Math.max(zoomX, Math.min(zoomX, zoomY) * 1.04);
    const clampedZoom = Phaser.Math.Clamp(baseZoom, 0.48, 1.35);
    cam.setZoom(clampedZoom);
    cam.centerOn(WORLD_W / 2, WORLD_H / 2 + 12);
  }

  private bindInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      this.isPointerOverCanvas = true;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.hoverWorldX = worldPt.x;
      this.hoverWorldY = worldPt.y;

      this.isDraggingPan = true;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.camStartScrollX = this.cameras.main.scrollX;
      this.camStartScrollY = this.cameras.main.scrollY;
      this.pointerMovedDist = 0;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.isPointerOverCanvas = true;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.hoverWorldX = worldPt.x;
      this.hoverWorldY = worldPt.y;

      if (this.isDraggingPan && pointer.isDown) {
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        this.pointerMovedDist = Math.max(this.pointerMovedDist, Math.hypot(dx, dy));
        if (this.pointerMovedDist > 8) {
          const z = this.cameras.main.zoom;
          this.cameras.main.scrollX = this.camStartScrollX - dx / z;
          this.cameras.main.scrollY = this.camStartScrollY - dy / z;
        }
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const wasTap = this.pointerMovedDist <= 10;
      this.isDraggingPan = false;
      if (!wasTap || this.sim.screen !== 'playing') return;

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.handleWorldTap(worldPt.x, worldPt.y);
    });

    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gos: unknown, _dx: number, dy: number) => {
      const cam = this.cameras.main;
      const nextZoom = Phaser.Math.Clamp(cam.zoom - dy * 0.0008, 0.52, 1.55);
      cam.setZoom(nextZoom);
    });
  }

  private handleWorldTap(wx: number, wy: number): void {
    const tool = this.sim.toolMode;
    if (tool === 'inspect') {
      const chamber = this.sim.findChamberAt(wx, wy, 20);
      this.sim.selectedChamberId = chamber ? chamber.id : null;
      if (chamber) {
        this.audio.playSfx('click');
      }
      this.ui.sync(this.sim, this.audio.isMuted());
      return;
    }

    if (tool === 'shaft') {
      const ok = this.sim.digAirShaftAt(wx, wy);
      if (ok) {
        this.syncAirMotes();
        this.sim.toolMode = 'inspect';
      }
      this.ui.sync(this.sim, this.audio.isMuted());
      return;
    }

    if (tool === 'garden' || tool === 'waste') {
      const ok = this.sim.digChamber(tool, wx, wy);
      if (ok) {
        this.syncChamberVisuals();
        this.sim.toolMode = 'inspect';
      }
      this.ui.sync(this.sim, this.audio.isMuted());
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.animTime += dt;

    this.sim.step(dt);
    this.processSimEvents();

    this.syncChamberVisuals();
    this.syncAirMotes();
    this.syncAntSprites();
    this.syncFlySprites();

    // Gentle botanical & queen idle motion
    for (let i = 0; i < this.canopySprites.length; i++) {
      this.canopySprites[i].rotation = Math.sin(this.animTime * 1.4 + i * 1.3) * 0.035;
    }
    if (this.queenSprite) {
      const pulse = 1 + Math.sin(this.animTime * 2.2) * 0.025;
      this.queenSprite.setScale(0.22 * pulse, 0.22 / pulse);
    }

    this.renderArchitecture();
    this.renderFxAndParticles(dt);
    this.renderDigPreview();

    this.uiSyncAccum += dt;
    if (this.uiSyncAccum >= 0.1) {
      this.uiSyncAccum = 0;
      this.ui.sync(this.sim, this.audio.isMuted());
    }
  }

  private processSimEvents(): void {
    const events = this.sim.drainEvents();
    for (const ev of events) {
      if (ev.type === 'sfx' && ev.sfx) {
        this.audio.playSfx(ev.sfx);
      } else if (ev.type === 'toast' && ev.message) {
        this.ui.showToast(ev.message, ev.tone ?? 'info');
      } else if (ev.type === 'particles' && ev.x !== undefined && ev.y !== undefined) {
        const count = ev.count ?? 10;
        const color = ev.color ?? 0x6ef3d6;
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 28 + Math.random() * 68;
          this.burstParticles.push({
            x: ev.x,
            y: ev.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 20,
            life: 0.45 + Math.random() * 0.4,
            maxLife: 0.85,
            color,
            size: 2.5 + Math.random() * 3.5,
          });
        }
      }
    }
  }

  private syncChamberVisuals(): void {
    const activeIds = new Set(this.sim.chambers.map((c) => c.id));
    for (const [id, vis] of this.chamberVisuals.entries()) {
      if (!activeIds.has(id)) {
        vis.fungusSprite?.destroy();
        vis.moldSprite?.destroy();
        vis.glowCircle?.destroy();
        vis.labelText.destroy();
        this.chamberVisuals.delete(id);
      }
    }

    for (const c of this.sim.chambers) {
      let vis = this.chamberVisuals.get(c.id);
      if (!vis) {
        const labelText = this.add
          .text(c.x, c.y - c.ry - 14, c.name, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '13px',
            color: '#fdf6e9',
            stroke: '#2a1a14',
            strokeThickness: 3,
          })
          .setOrigin(0.5, 1)
          .setDepth(20);

        vis = { labelText };

        if (c.type === 'garden') {
          vis.glowCircle = this.add
            .circle(c.x, c.y + 4, c.rx * 0.85, 0x52f5d3, 0.16)
            .setDepth(8);
          vis.fungusSprite = this.add
            .image(c.x, c.y + c.ry * 0.68, 'fungus_garden')
            .setOrigin(0.5, 0.94)
            .setDepth(10);
          vis.moldSprite = this.add
            .image(c.x + 14, c.y + c.ry * 0.56, 'mold_patch')
            .setOrigin(0.5, 0.85)
            .setDepth(11)
            .setVisible(false);
        }

        this.chamberVisuals.set(c.id, vis);
      }

      if (c.type === 'garden' && vis.fungusSprite && vis.moldSprite && vis.glowCircle) {
        const healthNorm = Phaser.Math.Clamp(c.fungus / 100, 0, 1);
        const pulse = 1 + Math.sin(this.animTime * 2.6 + c.x * 0.01) * 0.03;
        vis.fungusSprite.setVisible(healthNorm > 0.02);
        vis.fungusSprite.setScale((0.14 + healthNorm * 0.25) * pulse);
        vis.fungusSprite.setAlpha(0.55 + healthNorm * 0.45);

        const glowAlpha = (0.06 + healthNorm * 0.22) * (0.9 + Math.sin(this.animTime * 2.6) * 0.12);
        vis.glowCircle.setFillStyle(c.bioGlowTimer > 0 ? 0xaaf7ff : 0x52f5d3, glowAlpha);
        vis.glowCircle.setScale((0.6 + healthNorm * 0.55) * pulse);

        const moldNorm = Phaser.Math.Clamp(c.mold / 100, 0, 1);
        vis.moldSprite.setVisible(moldNorm > 0.025);
        vis.moldSprite.setScale(0.11 + moldNorm * 0.34);
        vis.moldSprite.setAlpha(0.7 + moldNorm * 0.3);
      }
    }
  }

  private syncAirMotes(): void {
    const shaftIds = new Set(this.sim.shafts.map((s) => s.id));
    this.airMotes = this.airMotes.filter((m) => shaftIds.has(m.shaftId));

    for (const s of this.sim.shafts) {
      const existing = this.airMotes.filter((m) => m.shaftId === s.id).length;
      for (let i = existing; i < 6; i++) {
        this.airMotes.push({
          shaftId: s.id,
          t: Math.random(),
          speed: 0.32 + Math.random() * 0.24,
          offsetX: (Math.random() - 0.5) * 10,
        });
      }
    }
  }

  private syncAntSprites(): void {
    const activeIds = new Set(this.sim.ants.map((a) => a.id));
    for (const [id, sp] of this.antSprites.entries()) {
      if (!activeIds.has(id)) {
        sp.destroy();
        this.antSprites.delete(id);
      }
    }

    for (const ant of this.sim.ants) {
      let sp = this.antSprites.get(ant.id);
      if (!sp) {
        sp = this.add
          .image(ant.x, ant.y, 'ant_worker')
          .setOrigin(0.5, 0.75)
          .setDepth(15);
        this.antSprites.set(ant.id, sp);
      }
      this.updateAntSpriteVisual(sp, ant);
    }
  }

  private updateAntSpriteVisual(sp: Phaser.GameObjects.Image, ant: AntAgent): void {
    const bob = Math.sin(this.animTime * 14 + ant.id) * 1.2;
    sp.setPosition(ant.x, ant.y + bob);
    sp.setFlipX(ant.facing < 0);

    // Subtle caste scale & tint distinction while keeping terracotta identity
    const scale = ant.caste === 'guards' ? 0.105 : ant.caste === 'cutters' ? 0.12 : 0.11;
    sp.setScale(scale);

    if (ant.caste === 'gardeners' && ant.bioAuraTimer > 0) {
      sp.setTint(0xb6fff3);
    } else if (ant.caste === 'guards') {
      sp.setTint(0xffdf9e);
    } else if (ant.caste === 'trash') {
      sp.setTint(0xd8b4a0);
    } else {
      sp.clearTint();
    }
  }

  private syncFlySprites(): void {
    const activeIds = new Set(this.sim.flies.map((f) => f.id));
    for (const [id, sp] of this.flySprites.entries()) {
      if (!activeIds.has(id)) {
        sp.destroy();
        this.flySprites.delete(id);
      }
    }

    for (const fly of this.sim.flies) {
      let sp = this.flySprites.get(fly.id);
      if (!sp) {
        sp = this.add
          .image(fly.x, fly.y, 'phorid_fly')
          .setOrigin(0.5, 0.5)
          .setScale(0.14)
          .setDepth(18);
        this.flySprites.set(fly.id, sp);
      }
      this.updateFlyVisual(sp, fly);
    }
  }

  private updateFlyVisual(sp: Phaser.GameObjects.Image, fly: PhoridFly): void {
    sp.setPosition(fly.x, fly.y);
    sp.setFlipX(fly.vx < 0);
    sp.setRotation(Math.sin(this.animTime * 36 + fly.id) * 0.08);
  }

  private renderArchitecture(): void {
    const g = this.archGraphics;
    g.clear();

    // 1. Tunnels (warm terracotta outer rim + soft cream interior)
    for (const t of this.sim.tunnels) {
      g.lineStyle(26, 0x7b4730, 0.95);
      g.lineBetween(t.x1, t.y1, t.x2, t.y2);
      g.lineStyle(18, 0xe8cfb0, 0.95);
      g.lineBetween(t.x1, t.y1, t.x2, t.y2);
    }

    // 2. Convection Air Shafts (cool sky-mint ventilation chimneys)
    for (const s of this.sim.shafts) {
      g.lineStyle(22, 0x6c4230, 0.95);
      g.lineBetween(s.x1, s.y1, s.x2, s.y2);
      g.lineStyle(14, 0xcbeae5, 0.92);
      g.lineBetween(s.x1, s.y1, s.x2, s.y2);

      // Surface ventilation chimney turret
      g.fillStyle(0xc5744c, 1);
      g.fillRoundedRect(s.x2 - 16, SURFACE_Y - 18, 32, 22, 6);
      g.fillStyle(0xaef2e8, 0.9);
      g.fillRoundedRect(s.x2 - 9, SURFACE_Y - 20, 18, 8, 3);
    }

    // 3. Pastel Geometric Chambers
    for (const c of this.sim.chambers) {
      const isSelected = this.sim.selectedChamberId === c.id;
      const borderColor = isSelected ? 0x6ef3d6 : 0x7a462f;
      const borderWidth = isSelected ? 6 : 5;

      // Pastel interior fill by chamber type
      let fill = 0xf4e3c8;
      if (c.type === 'brood') fill = 0xf8e6c2;
      else if (c.type === 'garden') fill = 0xdcece2;
      else if (c.type === 'waste') fill = 0xd8c3b8;

      // Outer geometric rounded chamber
      g.fillStyle(borderColor, 1);
      g.fillRoundedRect(c.x - c.rx - borderWidth, c.y - c.ry - borderWidth, (c.rx + borderWidth) * 2, (c.ry + borderWidth) * 2, 34);
      g.fillStyle(fill, 0.96);
      g.fillRoundedRect(c.x - c.rx, c.y - c.ry, c.rx * 2, c.ry * 2, 30);

      // Subtle warm floor ledge inside chamber
      g.fillStyle(0x8e593e, 0.25);
      g.fillRoundedRect(c.x - c.rx + 12, c.y + c.ry - 16, (c.rx - 12) * 2, 12, 6);

      // High CO2 hazy warm tint inside chamber
      if (c.co2 > 48) {
        const haze = Phaser.Math.Clamp((c.co2 - 48) / 52, 0, 1) * 0.34;
        g.fillStyle(0xd96b43, haze);
        g.fillRoundedRect(c.x - c.rx, c.y - c.ry, c.rx * 2, c.ry * 2, 30);
      }

      // Brood chamber larvae pods
      if (c.type === 'brood') {
        g.fillStyle(0xfff8e6, 0.92);
        for (let i = 0; i < 6; i++) {
          const lx = c.x - 44 + i * 16;
          const ly = c.y + c.ry - 18 + (i % 2) * 4;
          g.fillEllipse(lx, ly, 12, 7);
        }
      }

      // Waste vault fill pile
      if (c.type === 'waste' && c.waste > 3) {
        const pileH = 8 + (c.waste / 100) * (c.ry * 0.9);
        g.fillStyle(0x7c5a4a, 0.85);
        g.fillEllipse(c.x, c.y + c.ry - 10, c.rx * 1.45, pileH);
        g.fillStyle(0x9b5a8e, 0.38);
        g.fillEllipse(c.x + 12, c.y + c.ry - 12, c.rx * 0.75, pileH * 0.55);
      }
    }
  }

  private renderFxAndParticles(dt: number): void {
    const g = this.fxGraphics;
    g.clear();

    // 1. Rising convection airflow motes in Air Shafts
    for (const m of this.airMotes) {
      const s = this.sim.shafts.find((sh) => sh.id === m.shaftId);
      if (!s) continue;
      m.t = (m.t + m.speed * dt) % 1;
      const x = Phaser.Math.Linear(s.x1, s.x2, m.t) + Math.sin(this.animTime * 4 + m.t * 8) * 3 + m.offsetX * 0.3;
      const y = Phaser.Math.Linear(s.y1, s.y2 - 26, m.t);
      const alpha = Math.sin(m.t * Math.PI) * 0.8;
      g.fillStyle(0x88fff0, alpha);
      g.fillCircle(x, y, 3.2);
      g.lineStyle(2, 0xd4fff8, alpha * 0.65);
      g.lineBetween(x, y, x, y + 12);
    }

    // 2. Ant cargo badges & antibiotic bio-glow
    for (const ant of this.sim.ants) {
      if (ant.cargo === 'leaf') {
        g.fillStyle(0x69b86c, 1);
        g.fillEllipse(ant.x + ant.facing * 7, ant.y - 10, 12, 7);
      } else if (ant.cargo === 'waste') {
        g.fillStyle(0x7e5a44, 1);
        g.fillCircle(ant.x + ant.facing * 6, ant.y - 8, 4.5);
      } else if (ant.cargo === 'mold') {
        g.fillStyle(0xd95ce0, 1);
        g.fillCircle(ant.x + ant.facing * 6, ant.y - 8, 5);
      }

      if (ant.caste === 'gardeners' && ant.bioAuraTimer > 0) {
        g.fillStyle(0x9cf8ff, 0.35);
        g.fillCircle(ant.x, ant.y - 4, 11);
      }
    }

    // 3. In-world micro-meters under each chamber
    for (const c of this.sim.chambers) {
      const barW = 84;
      const barX = c.x - barW / 2;
      const barY = c.y + c.ry + 8;

      if (c.type === 'garden') {
        // Fungus bar (mint)
        g.fillStyle(0x231611, 0.78);
        g.fillRoundedRect(barX - 2, barY - 2, barW + 4, 15, 5);
        g.fillStyle(0x6ef3d6, 0.95);
        g.fillRoundedRect(barX, barY, barW * Phaser.Math.Clamp(c.fungus / 100, 0, 1), 5, 2);
        // CO2 bar (ochre/coral)
        const co2Color = c.co2 >= 65 ? 0xf26464 : c.co2 >= 45 ? 0xefb85c : 0x8bc48a;
        g.fillStyle(co2Color, 0.95);
        g.fillRoundedRect(barX, barY + 6, barW * Phaser.Math.Clamp(c.co2 / 100, 0, 1), 5, 2);
      } else if (c.type === 'waste') {
        g.fillStyle(0x231611, 0.78);
        g.fillRoundedRect(barX - 2, barY - 2, barW + 4, 9, 4);
        g.fillStyle(0xd6976c, 0.95);
        g.fillRoundedRect(barX, barY, barW * Phaser.Math.Clamp(c.waste / 100, 0, 1), 5, 2);
      }
    }

    // 4. Burst particles
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const p = this.burstParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.burstParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 90 * dt;
      const alpha = Phaser.Math.Clamp(p.life / p.maxLife, 0, 1);
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.size * alpha);
    }
  }

  private renderDigPreview(): void {
    const g = this.previewGraphics;
    g.clear();
    if (this.sim.screen !== 'playing' || !this.isPointerOverCanvas) return;

    const tool = this.sim.toolMode;
    if (tool === 'inspect') return;

    const x = this.hoverWorldX;
    const y = this.hoverWorldY;

    if (tool === 'garden' || tool === 'waste') {
      const check = this.sim.canDigChamber(tool, x, y);
      const color = check.ok ? 0x6ef3d6 : 0xf26464;
      const rx = tool === 'garden' ? 88 : 90;
      const ry = tool === 'garden' ? 58 : 52;
      g.lineStyle(3, color, 0.9);
      g.strokeRoundedRect(x - rx, y - ry, rx * 2, ry * 2, 30);
      g.fillStyle(color, 0.16);
      g.fillRoundedRect(x - rx, y - ry, rx * 2, ry * 2, 30);
    } else if (tool === 'shaft') {
      const chamber =
        this.sim.findChamberAt(x, y, 26) ??
        [...this.sim.chambers].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      if (!chamber) return;
      const canAfford = this.sim.biomass >= 12;
      const color = canAfford ? 0x6ef3d6 : 0xf26464;
      g.lineStyle(12, color, 0.38);
      g.lineBetween(chamber.x, chamber.y - chamber.ry * 0.75, Math.max(90, Math.min(WORLD_W - 90, x)), SURFACE_Y);
      g.lineStyle(3, color, 0.95);
      g.strokeCircle(chamber.x, chamber.y, 18);
    }
  }
}
