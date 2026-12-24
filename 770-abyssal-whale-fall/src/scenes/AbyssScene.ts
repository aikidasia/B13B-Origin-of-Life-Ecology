import Phaser from 'phaser';
import { SEAFLOOR_Y, STAGES, WHALE_X, WHALE_Y, WORLD_HEIGHT, WORLD_WIDTH } from '../config';
import type { EcosystemSim } from '../simulation';
import type { StageId } from '../types';

interface RippleFx {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

interface FloatingLabel {
  textObj: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface SnowParticle {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftPhase: number;
  alpha: number;
}

export class AbyssScene extends Phaser.Scene {
  private sim!: EcosystemSim;
  private onSceneReady?: () => void;

  private bgTile!: Phaser.GameObjects.TileSprite;
  private raysGfx!: Phaser.GameObjects.Graphics;
  private seafloorGfx!: Phaser.GameObjects.Graphics;
  private matsGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private snowGfx!: Phaser.GameObjects.Graphics;
  private whaleSprite!: Phaser.GameObjects.Sprite;
  private whaleGlowSprite!: Phaser.GameObjects.Image;

  private hagfishSprites = new Map<number, Phaser.GameObjects.Image>();
  private sharkSprites = new Map<number, Phaser.GameObjects.Image>();
  private osedaxSprites = new Map<number, Phaser.GameObjects.Image>();
  private tubewormSprites = new Map<number, Phaser.GameObjects.Image>();
  private coralSprites = new Map<number, Phaser.GameObjects.Image>();

  private ripples: RippleFx[] = [];
  private labels: FloatingLabel[] = [];
  private snow: SnowParticle[] = [];

  private elapsed = 0;
  private hudSyncTimer = 0;
  private bloomFlash = 0;
  private currentWaveAlpha = 0;

  // Camera panning state
  private cameraTargetX = WHALE_X;
  private isPointerDown = false;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartCamX = WHALE_X;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;

  private boundResizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private boundSimHandlers: Array<{ event: string; fn: (...args: any[]) => void }> = [];

  constructor() {
    super({ key: 'AbyssScene' });
  }

  init(data: { sim: EcosystemSim; onReady?: () => void }): void {
    this.sim = data.sim;
    this.onSceneReady = data.onReady;
    this.hagfishSprites.clear();
    this.sharkSprites.clear();
    this.osedaxSprites.clear();
    this.tubewormSprites.clear();
    this.coralSprites.clear();
    this.ripples = [];
    this.labels = [];
    this.elapsed = 0;
    this.hudSyncTimer = 0;
    this.bloomFlash = 0;
    this.currentWaveAlpha = 0;
    this.cameraTargetX = WHALE_X;
    this.isPointerDown = false;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartCamX = WHALE_X;
  }

  preload(): void {
    this.load.image('abyss_bg', 'assets/backgrounds/abyss_bg.png');
    this.load.spritesheet('whale_stages', 'assets/sprites/whale_stages.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('hagfish', 'assets/sprites/hagfish.png');
    this.load.image('sleeper_shark', 'assets/sprites/sleeper_shark.png');
    this.load.image('osedax_cluster', 'assets/sprites/osedax_cluster.png');
    this.load.image('tubeworm_cluster', 'assets/sprites/tubeworm_cluster.png');
    this.load.image('coral_reef_cluster', 'assets/sprites/coral_reef_cluster.png');
  }

  create(): void {
    this.ensureProceduralTextures();

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Seamless horizontally-tiling twilight-abyss background
    this.bgTile = this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, 'abyss_bg').setOrigin(0, 0);
    this.bgTile.setDepth(0);

    // Soft twilight volumetric rays
    this.raysGfx = this.add.graphics().setDepth(2);

    // Seafloor silt mound & bioluminescent sediment enrichment layer
    this.seafloorGfx = this.add.graphics().setDepth(5);

    // Microbial bacterial mats layer (beneath tubeworms & whale rim)
    this.matsGfx = this.add.graphics().setDepth(7);

    // Subtle luminous aura behind the whale carcass
    this.whaleGlowSprite = this.add
      .image(WHALE_X, WHALE_Y - 52, 'soft_glow')
      .setScale(5.6, 2.2)
      .setTint(0x2899b8)
      .setAlpha(0.24)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(8);

    // 40-ton Whale Carcass (frames 0..3 matching Ecological Succession Stages I..IV)
    this.whaleSprite = this.add
      .sprite(WHALE_X, WHALE_Y, 'whale_stages', 0)
      .setOrigin(0.5, 0.9)
      .setScale(1.38)
      .setDepth(10);

    // FX layer for sonar ripples, shark disruption halos, bloom veins, current streams
    this.fxGfx = this.add.graphics().setDepth(26);

    // Gentle abyssal marine snow
    this.snowGfx = this.add.graphics().setDepth(30);
    this.initMarineSnow();

    // Input setup: drag to pan, click/tap to deploy or deter
    this.setupInput();

    // Subscribe to simulation events
    this.bindSimEvents();

    // Responsive layout
    this.updateLayout();
    this.boundResizeHandler = () => this.updateLayout();
    this.scale.on('resize', this.boundResizeHandler);

    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
      }
      for (const h of this.boundSimHandlers) {
        this.sim.off(h.event as any, h.fn as any);
      }
      this.boundSimHandlers = [];
    });

    this.onSceneReady?.();
  }

  private ensureProceduralTextures(): void {
    if (!this.textures.exists('soft_glow')) {
      const tex = this.textures.createCanvas('soft_glow', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.35, 'rgba(255,255,255,0.42)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        tex.refresh();
      }
    }
  }

  private initMarineSnow(): void {
    this.snow = [];
    for (let i = 0; i < 110; i++) {
      this.snow.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * (SEAFLOOR_Y + 80),
        r: 0.9 + Math.random() * 1.9,
        speedY: 7 + Math.random() * 14,
        driftPhase: Math.random() * Math.PI * 2,
        alpha: 0.18 + Math.random() * 0.42,
      });
    }
  }

  private updateLayout(): void {
    const w = Math.max(320, this.scale.width);
    const h = Math.max(240, this.scale.height);
    const cam = this.cameras.main;
    cam.setViewport(0, 0, w, h);

    // Zoom so the vertical world (~780px of water + seafloor) fits comfortably on desktop, editor pane, and phones
    const zoomY = h / 780;
    const zoomX = w / 1500;
    const zoom = Phaser.Math.Clamp(Math.max(zoomY, zoomX * 0.85), 0.52, 1.35);
    cam.setZoom(zoom);

    const viewW = w / zoom;
    const minScrollX = 0;
    const maxScrollX = Math.max(0, WORLD_WIDTH - viewW);
    const desiredScrollX = Phaser.Math.Clamp(this.cameraTargetX - viewW * 0.5, minScrollX, maxScrollX);
    const viewH = h / zoom;
    const desiredScrollY = Phaser.Math.Clamp(SEAFLOOR_Y + 210 - viewH, 0, Math.max(0, WORLD_HEIGHT - viewH));
    cam.setScroll(desiredScrollX, desiredScrollY);
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing') return;
      this.isPointerDown = true;
      this.isDragging = false;
      this.dragStartX = pointer.x;
      this.dragStartCamX = this.cameraTargetX;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPointerDown || !pointer.isDown) return;
      const dx = pointer.x - this.dragStartX;
      if (Math.abs(dx) > 10) {
        this.isDragging = true;
      }
      if (this.isDragging) {
        const zoom = this.cameras.main.zoom || 1;
        this.cameraTargetX = Phaser.Math.Clamp(
          this.dragStartCamX - dx / zoom,
          360,
          WORLD_WIDTH - 360
        );
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPointerDown) return;
      const wasDragging = this.isDragging;
      this.isPointerDown = false;
      this.isDragging = false;
      if (!wasDragging && this.sim.screen === 'playing') {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.sim.triggerActionAt(worldPt.x, worldPt.y);
      }
    });

    this.input.on('wheel', (_pointer: any, _objs: any, deltaX: number, deltaY: number) => {
      if (this.sim.screen !== 'playing') return;
      const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
      this.cameraTargetX = Phaser.Math.Clamp(this.cameraTargetX + delta * 0.65, 360, WORLD_WIDTH - 360);
    });
  }

  private bindSimEvents(): void {
    const onStageChange = (stageId: StageId) => {
      const def = STAGES[stageId];
      if (this.whaleSprite) {
        this.whaleSprite.setFrame(def.whaleFrame);
        this.tweens.add({
          targets: this.whaleGlowSprite,
          alpha: { from: 0.72, to: 0.24 },
          duration: 1200,
          ease: 'Sine.easeOut',
        });
      }
      const colorMap: Record<StageId, number> = {
        1: 0x58e1eb,
        2: 0xf7b955,
        3: 0x48e5a7,
        4: 0xb497ff,
      };
      this.whaleGlowSprite?.setTint(colorMap[stageId]);
      this.ripples.push({
        x: WHALE_X,
        y: WHALE_Y - 60,
        radius: 30,
        maxRadius: 340,
        color: colorMap[stageId],
        alpha: 0.75,
      });
    };

    const onRipple = (ev: { x: number; y: number; color: number; maxRadius: number }) => {
      this.ripples.push({
        x: ev.x,
        y: ev.y,
        radius: 12,
        maxRadius: ev.maxRadius,
        color: ev.color,
        alpha: 0.85,
      });
    };

    const onFeedback = (ev: { x: number; y: number; text: string; color: string }) => {
      const txt = this.add
        .text(ev.x, ev.y, ev.text, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '18px',
          color: ev.color,
          stroke: '#040b18',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(35);
      this.labels.push({ textObj: txt, vy: -34, life: 1.45, maxLife: 1.45 });
    };

    const onBloomPulse = () => {
      this.bloomFlash = 1.0;
    };

    const onCurrentWave = () => {
      this.currentWaveAlpha = 1.0;
    };

    this.sim.on('stage-change', onStageChange);
    this.sim.on('ripple', onRipple);
    this.sim.on('feedback', onFeedback);
    this.sim.on('bloom-pulse', onBloomPulse);
    this.sim.on('current-wave', onCurrentWave);

    this.boundSimHandlers.push(
      { event: 'stage-change', fn: onStageChange },
      { event: 'ripple', fn: onRipple },
      { event: 'feedback', fn: onFeedback },
      { event: 'bloom-pulse', fn: onBloomPulse },
      { event: 'current-wave', fn: onCurrentWave }
    );
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.elapsed += dt;

    // Step ecological simulation
    this.sim.step(dt);

    // Keyboard & hardware gamepad horizontal panning
    this.handleCameraPan(dt);

    // Sync whale frame in case sim(seconds) jumped stages
    const expectedFrame = STAGES[this.sim.stage].whaleFrame;
    if (this.whaleSprite.frame.name !== String(expectedFrame)) {
      this.whaleSprite.setFrame(expectedFrame);
    }

    // Sync all organism sprites
    this.syncSprites(dt);

    // Redraw dynamic twilight layers
    this.drawTwilightRays();
    this.drawSeafloorAndMats();
    this.drawFxAndRipples(dt);
    this.drawMarineSnow(dt);
    this.updateLabels(dt);

    // Periodically push fresh HUD telemetry (~12 Hz)
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.085) {
      this.hudSyncTimer = 0;
      this.sim.emit('state', this.sim.getSnapshot());
    }
  }

  private handleCameraPan(dt: number): void {
    let panDir = 0;
    if (this.cursors?.left.isDown || this.keyA?.isDown) panDir -= 1;
    if (this.cursors?.right.isDown || this.keyD?.isDown) panDir += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (pad && Math.abs(pad.axes[0] || 0) > 0.2) {
          panDir += pad.axes[0];
        }
      }
    }

    if (Math.abs(panDir) > 0.01) {
      this.cameraTargetX = Phaser.Math.Clamp(this.cameraTargetX + panDir * 420 * dt, 360, WORLD_WIDTH - 360);
    }

    const cam = this.cameras.main;
    const viewW = cam.width / cam.zoom;
    const maxScrollX = Math.max(0, WORLD_WIDTH - viewW);
    const targetScroll = Phaser.Math.Clamp(this.cameraTargetX - viewW * 0.5, 0, maxScrollX);
    cam.scrollX = Phaser.Math.Linear(cam.scrollX, targetScroll, Math.min(1, dt * 8));
    this.sim.cameraX = cam.scrollX + viewW * 0.5;
  }

  private syncSprites(dt: number): void {
    // 1. Hagfish
    const activeHagIds = new Set<number>();
    for (const h of this.sim.hagfish) {
      activeHagIds.add(h.id);
      let sp = this.hagfishSprites.get(h.id);
      if (!sp) {
        sp = this.add.image(h.x, h.y, 'hagfish').setScale(0.24).setDepth(18);
        this.hagfishSprites.set(h.id, sp);
      }
      sp.setPosition(h.x, h.y + Math.sin(h.phase) * 3.5);
      sp.setFlipX(!h.facingRight);
      sp.setRotation(Math.sin(h.phase * 1.1) * 0.08);
      if (h.disruptedTimer > 0) {
        sp.setTint(0xf7b955);
      } else {
        sp.clearTint();
      }
    }
    for (const [id, sp] of this.hagfishSprites) {
      if (!activeHagIds.has(id)) {
        sp.destroy();
        this.hagfishSprites.delete(id);
      }
    }

    // 2. Sleeper Sharks
    const activeSharkIds = new Set<number>();
    for (const s of this.sim.sharks) {
      activeSharkIds.add(s.id);
      let sp = this.sharkSprites.get(s.id);
      if (!sp) {
        sp = this.add.image(s.x, s.y, 'sleeper_shark').setScale(0.62).setDepth(21);
        this.sharkSprites.set(s.id, sp);
      }
      sp.setPosition(s.x, s.y);
      sp.setFlipX(!s.facingRight);
      sp.setRotation(Math.sin(s.phase) * 0.035);
      sp.setAlpha(s.deterred ? 0.65 : 0.96);
    }
    for (const [id, sp] of this.sharkSprites) {
      if (!activeSharkIds.has(id)) {
        sp.destroy();
        this.sharkSprites.delete(id);
      }
    }

    // 3. Osedax Worm Clusters
    const activeOsedaxIds = new Set<number>();
    for (const o of this.sim.osedax) {
      activeOsedaxIds.add(o.id);
      let sp = this.osedaxSprites.get(o.id);
      if (!sp) {
        sp = this.add.image(o.x, o.y, 'osedax_cluster').setOrigin(0.5, 0.85).setScale(0.32).setDepth(14);
        this.osedaxSprites.set(o.id, sp);
      }
      const pulse = 1 + o.bloomGlow * 0.16;
      sp.setPosition(o.x, o.y);
      sp.setScale(0.32 * pulse);
      sp.setRotation(Math.sin(o.phase) * 0.07);
    }
    for (const [id, sp] of this.osedaxSprites) {
      if (!activeOsedaxIds.has(id)) {
        sp.destroy();
        this.osedaxSprites.delete(id);
      }
    }

    // 4. Tubeworm Clusters
    const activeTubeIds = new Set<number>();
    for (const t of this.sim.tubeworms) {
      activeTubeIds.add(t.id);
      let sp = this.tubewormSprites.get(t.id);
      if (!sp) {
        sp = this.add.image(t.x, t.y, 'tubeworm_cluster').setOrigin(0.5, 0.92).setScale(0.38).setDepth(15);
        this.tubewormSprites.set(t.id, sp);
      }
      sp.setPosition(t.x, t.y);
      sp.setScale(t.onMat ? 0.41 : 0.34);
      sp.setRotation(Math.sin(t.phase) * 0.045);
    }
    for (const [id, sp] of this.tubewormSprites) {
      if (!activeTubeIds.has(id)) {
        sp.destroy();
        this.tubewormSprites.delete(id);
      }
    }

    // 5. Cold-Water Reef Corals / Sponges / Crinoids
    const activeCoralIds = new Set<number>();
    for (const c of this.sim.corals) {
      activeCoralIds.add(c.id);
      let sp = this.coralSprites.get(c.id);
      if (!sp) {
        sp = this.add.image(c.x, c.y, 'coral_reef_cluster').setOrigin(0.5, 0.9).setScale(0.38 * c.scale).setDepth(16);
        this.coralSprites.set(c.id, sp);
      }
      sp.setPosition(c.x, c.y);
      sp.setRotation(Math.sin(c.phase) * 0.035);
    }
    for (const [id, sp] of this.coralSprites) {
      if (!activeCoralIds.has(id)) {
        sp.destroy();
        this.coralSprites.delete(id);
      }
    }

    if (this.bloomFlash > 0) this.bloomFlash = Math.max(0, this.bloomFlash - dt * 1.4);
    if (this.currentWaveAlpha > 0) this.currentWaveAlpha = Math.max(0, this.currentWaveAlpha - dt * 0.65);
  }

  private drawTwilightRays(): void {
    this.raysGfx.clear();
    for (let i = 0; i < 6; i++) {
      const baseX = 280 + i * 330 + Math.sin(this.elapsed * 0.25 + i * 1.3) * 45;
      const topW = 90 + (i % 2) * 40;
      const botW = 240 + (i % 3) * 50;
      const alpha = 0.035 + 0.018 * Math.sin(this.elapsed * 0.4 + i);
      this.raysGfx.fillStyle(0x58e1eb, alpha);
      this.raysGfx.beginPath();
      this.raysGfx.moveTo(baseX - topW * 0.5, 0);
      this.raysGfx.lineTo(baseX + topW * 0.5, 0);
      this.raysGfx.lineTo(baseX + botW * 0.5 + 80, SEAFLOOR_Y + 40);
      this.raysGfx.lineTo(baseX - botW * 0.5 + 80, SEAFLOOR_Y + 40);
      this.raysGfx.closePath();
      this.raysGfx.fillPath();
    }
  }

  private drawSeafloorAndMats(): void {
    this.seafloorGfx.clear();
    // Subtle dark abyssal silt contour along the seafloor
    this.seafloorGfx.fillStyle(0x09162b, 0.92);
    this.seafloorGfx.beginPath();
    this.seafloorGfx.moveTo(0, WORLD_HEIGHT);
    this.seafloorGfx.lineTo(0, SEAFLOOR_Y + 6);
    for (let x = 0; x <= WORLD_WIDTH; x += 80) {
      const mound = Math.exp(-Math.pow((x - WHALE_X) / 420, 2)) * 16;
      const wave = Math.sin(x * 0.008) * 6;
      this.seafloorGfx.lineTo(x, SEAFLOOR_Y + wave - mound);
    }
    this.seafloorGfx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    this.seafloorGfx.closePath();
    this.seafloorGfx.fillPath();

    // Soft bioluminescent sediment enrichment halo around whale
    const enrichAlpha = Math.min(0.26, 0.06 + this.sim.carbonSequestered * 0.006);
    this.seafloorGfx.fillStyle(0x28c7b7, enrichAlpha);
    this.seafloorGfx.fillEllipse(WHALE_X, SEAFLOOR_Y + 12, 740, 56);

    // Draw expanding sulfophilic bacterial mats
    this.matsGfx.clear();
    for (const m of this.sim.mats) {
      const pulse = 1 + Math.sin(m.phase) * 0.06;
      const rx = m.radius * pulse;
      const ry = Math.max(18, m.radius * 0.24 * pulse);
      // Outer soft emerald glow
      this.matsGfx.fillStyle(0x27d89f, 0.16);
      this.matsGfx.fillEllipse(m.x, m.y, rx * 2.25, ry * 2.3);
      // Core glowing microbial mat
      this.matsGfx.fillStyle(0x48e5a7, 0.34);
      this.matsGfx.fillEllipse(m.x, m.y, rx * 1.65, ry * 1.45);
      // Inner bioluminescent cyan filament highlight
      this.matsGfx.fillStyle(0x88fff0, 0.45);
      this.matsGfx.fillEllipse(m.x, m.y - 2, rx * 0.9, ry * 0.6);
    }
  }

  private drawFxAndRipples(dt: number): void {
    this.fxGfx.clear();

    // Sleeper shark disruption warning ring
    for (const s of this.sim.sharks) {
      if (!s.deterred) {
        const pulse = 0.22 + 0.12 * Math.sin(this.elapsed * 5);
        this.fxGfx.lineStyle(2, 0xf7b955, pulse);
        this.fxGfx.strokeCircle(s.x, s.y, 130);
        this.fxGfx.lineStyle(1.5, 0xf27979, pulse * 0.7);
        this.fxGfx.strokeCircle(s.x, s.y, 175);
      }
    }

    // Osedax Bloom radiant mineral veins
    if (this.bloomFlash > 0.01) {
      for (const o of this.sim.osedax) {
        this.fxGfx.fillStyle(0x48e5a7, this.bloomFlash * 0.38);
        this.fxGfx.fillCircle(o.x, o.y, 44 * (1.2 - this.bloomFlash * 0.3));
      }
    }

    // Abyssal current luminous flow ribbons
    if (this.currentWaveAlpha > 0.01) {
      this.fxGfx.lineStyle(3, 0xb497ff, this.currentWaveAlpha * 0.45);
      for (let i = 0; i < 5; i++) {
        const y = SEAFLOOR_Y - 190 + i * 42;
        this.fxGfx.beginPath();
        for (let x = 220; x <= WORLD_WIDTH - 220; x += 60) {
          const wy = y + Math.sin(x * 0.012 - this.elapsed * 5 + i) * 14;
          if (x === 220) this.fxGfx.moveTo(x, wy);
          else this.fxGfx.lineTo(x, wy);
        }
        this.fxGfx.strokePath();
      }
    }

    // Expanding sonar / deploy ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.5) + 40 * dt;
      r.alpha -= dt * 0.9;
      if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
      } else {
        this.fxGfx.lineStyle(2.5, r.color, r.alpha);
        this.fxGfx.strokeCircle(r.x, r.y, r.radius);
      }
    }
  }

  private drawMarineSnow(dt: number): void {
    this.snowGfx.clear();
    for (const p of this.snow) {
      p.y += p.speedY * dt;
      p.x += Math.sin(this.elapsed * 0.6 + p.driftPhase) * 6 * dt;
      if (p.y > SEAFLOOR_Y + 60) {
        p.y = -10;
        p.x = Math.random() * WORLD_WIDTH;
      }
      this.snowGfx.fillStyle(0xc8ecff, p.alpha);
      this.snowGfx.fillCircle(p.x, p.y, p.r);
    }
  }

  private updateLabels(dt: number): void {
    for (let i = this.labels.length - 1; i >= 0; i--) {
      const l = this.labels[i];
      l.life -= dt;
      l.textObj.y += l.vy * dt;
      l.textObj.setAlpha(Math.max(0, l.life / l.maxLife));
      if (l.life <= 0) {
        l.textObj.destroy();
        this.labels.splice(i, 1);
      }
    }
  }
}
