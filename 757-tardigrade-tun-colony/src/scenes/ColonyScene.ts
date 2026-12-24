import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  BASE_MAX_POP,
  getDsupUpgradeCost,
  getHatchCost,
  getMossExpandCost,
  getPhaseDurations,
  getShockResilienceMultiplier,
  getTunTransitionSeconds,
  INITIAL_MOSS,
  INITIAL_MOSS_PATCHES,
  INITIAL_POPULATION,
  INITIAL_WATER,
  MAX_DSUP_LEVEL,
  MAX_MOSS_PATCHES,
  PETRI_RADIUS,
  POP_PER_EXTRA_MOSS,
  REHYDRATE_WATER_COST,
  SHOCK_INFO,
} from '../game/constants';
import type {
  CyclePhase,
  HudSnapshot,
  ScreenState,
  ShockType,
  TardigradeState,
  TardigradeVariant,
} from '../types';
import type { SoundEngine } from '../audio/SoundEngine';

interface MossPatchEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  sprite: Phaser.GameObjects.Image;
  baseScale: number;
  phase: number;
  sporeTimer: number;
  waterTimer: number;
}

interface ResourceEntity {
  id: number;
  kind: 'water' | 'spore';
  x: number;
  y: number;
  value: number;
  life: number;
  maxLife: number;
  sprite: Phaser.GameObjects.Image;
  baseScale: number;
  bobPhase: number;
  claimedBy: number | null;
}

interface TardigradeEntity {
  id: number;
  variant: TardigradeVariant;
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  state: TardigradeState;
  transitionTimer: number;
  transitionDuration: number;
  hp: number;
  maxHp: number;
  hurtFlash: number;
  wanderTarget: { x: number; y: number } | null;
  targetResourceId: number | null;
  shimmerPhase: number;
  sprite: Phaser.GameObjects.Sprite;
  aura: Phaser.GameObjects.Arc;
  hpBg: Phaser.GameObjects.Rectangle;
  hpFill: Phaser.GameObjects.Rectangle;
}

interface FloatingText {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface AnimManifest {
  origin?: [number, number];
  cycleSeconds?: number;
  strideHeights?: number;
}

const SHOCK_ORDER: ShockType[] = ['desiccation', 'freeze', 'uv'];

export class ColonyScene extends Phaser.Scene {
  public readonly eventsBus = new EventEmitter<{
    hud: (snap: HudSnapshot) => void;
    ready: () => void;
    record: (cycles: number, score: number) => void;
  }>();

  private sfx!: SoundEngine;
  private bestCycles = 0;
  private bestScore = 0;

  // Core simulation state
  private screen: ScreenState = 'title';
  private paused = false;
  private water = INITIAL_WATER;
  private moss = INITIAL_MOSS;
  private cycle = 1;
  private score = 0;
  private phase: CyclePhase = 'calm';
  private nextShock: ShockType = 'desiccation';
  private shockIndex = 0;
  private phaseTimeLeft = 14;
  private phaseDuration = 14;
  private dsupLevel = 1;
  private peakPopulation = INITIAL_POPULATION;

  // Entities
  private nextEntityId = 1;
  private mossPatches: MossPatchEntity[] = [];
  private resources: ResourceEntity[] = [];
  private tardigrades: TardigradeEntity[] = [];
  private floatingTexts: FloatingText[] = [];

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private reticleGfx!: Phaser.GameObjects.Graphics;
  private shockOverlayGfx!: Phaser.GameObjects.Graphics;
  private shockWaveGfx!: Phaser.GameObjects.Graphics;
  private worldTime = 0;
  private hudEmitAccum = 0;
  private ambientSpawnTimer = 0;
  private shockWavePhase = 0;
  private hurtSfxCooldown = 0;

  // Animation metadata
  private animMeta: Record<TardigradeVariant, { loaded: boolean; origin: [number, number]; cycleSeconds: number; strideHeights: number }> = {
    coral: { loaded: false, origin: [0.5, 0.5], cycleSeconds: 0.7, strideHeights: 0.9 },
    lavender: { loaded: false, origin: [0.5, 0.5], cycleSeconds: 0.7, strideHeights: 0.9 },
  };

  // Input handlers
  private spaceKey?: Phaser.Input.Keyboard.Key;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private prevGamepadButtons: boolean[] = [false, false, false, false];

  constructor() {
    super({ key: 'ColonyScene' });
  }

  public configure(sound: SoundEngine, bestCycles: number, bestScore: number): void {
    this.sfx = sound;
    this.bestCycles = bestCycles;
    this.bestScore = bestScore;
  }

  public updateBestRecords(bestCycles: number, bestScore: number): void {
    this.bestCycles = Math.max(this.bestCycles, bestCycles);
    this.bestScore = Math.max(this.bestScore, bestScore);
  }

  public preload(): void {
    this.load.image('microscope_slide', 'assets/backgrounds/microscope_slide.png');
    this.load.image('tardigrade_active', 'assets/sprites/tardigrade_active.png');
    this.load.image('tardigrade_lavender', 'assets/sprites/tardigrade_lavender.png');
    this.load.image('tardigrade_tun', 'assets/sprites/tardigrade_tun.png');
    this.load.image('moss_patch', 'assets/sprites/moss_patch.png');
    this.load.image('water_droplet', 'assets/sprites/water_droplet.png');
    this.load.image('moss_spore', 'assets/sprites/moss_spore.png');

    // Load video-generated tardigrade walk packs
    this.load.pack('tardigrade_coral_walk_pack', 'assets/tardigrade_coral_walk/pack.json');
    this.load.pack('tardigrade_lavender_walk_pack', 'assets/tardigrade_lavender_walk/pack.json');
  }

  public create(): void {
    // Read animation manifests if loaded
    this.parseAnimManifest('coral', 'tardigrade_coral_walk');
    this.parseAnimManifest('lavender', 'tardigrade_lavender_walk');

    // Soft glowing particle dot texture
    if (!this.textures.exists('soft_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 14);
      g.generateTexture('soft_dot', 32, 32);
      g.destroy();
    }

    // Background image centered at world (0,0)
    this.bgImage = this.add.image(0, 0, 'microscope_slide').setDepth(-20);

    // Subtle geometric petri-dish rings
    this.reticleGfx = this.add.graphics().setDepth(-15);
    this.drawPetriReticle();

    // Shock atmosphere overlays (in world space, covering dish cleanly)
    this.shockOverlayGfx = this.add.graphics().setDepth(40);
    this.shockWaveGfx = this.add.graphics().setDepth(42);

    // Camera centered on (0,0)
    this.cameras.main.centerOn(0, 0);

    // Keyboard binding
    if (this.input.keyboard) {
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.spaceKey.on('down', () => {
        if (this.screen === 'playing') {
          this.toggleAllTun();
        }
      });
    }

    // Responsive layout
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.updateLayout(this.scale.width, this.scale.height);

    // Clean teardown on shutdown
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      if (this.spaceKey) {
        this.spaceKey.removeAllListeners();
        this.spaceKey = undefined;
      }
    });

    // Spawn live animated preview colony immediately behind Title Overlay
    this.resetWorldEntities();
    this.screen = 'title';
    this.emitHudSnapshot();
    this.eventsBus.emit('ready');
  }

  private parseAnimManifest(variant: TardigradeVariant, key: string): void {
    const json = this.cache.json.get(`${key}__anims`) as AnimManifest | undefined;
    if (this.anims.exists(key)) {
      this.animMeta[variant] = {
        loaded: true,
        origin: json?.origin ?? [0.5, 0.5],
        cycleSeconds: json?.cycleSeconds ?? 0.7,
        strideHeights: json?.strideHeights ?? 0.9,
      };
    }
  }

  private drawPetriReticle(): void {
    const g = this.reticleGfx;
    g.clear();

    // Outer petri rim
    g.lineStyle(3, 0x7ba1a6, 0.35);
    g.strokeCircle(0, 0, PETRI_RADIUS + 10);

    g.lineStyle(1.5, 0x8fb5ba, 0.25);
    g.strokeCircle(0, 0, PETRI_RADIUS - 6);
    g.strokeCircle(0, 0, PETRI_RADIUS * 0.62);
    g.strokeCircle(0, 0, PETRI_RADIUS * 0.28);

    // Compass reticle ticks
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const len = i % 3 === 0 ? 14 : 7;
      const r1 = PETRI_RADIUS + 10;
      const r2 = r1 + len;
      g.lineStyle(i % 3 === 0 ? 2 : 1, 0x7ba1a6, 0.28);
      g.beginPath();
      g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      g.strokePath();
    }
  }

  private updateLayout(width: number, height: number): void {
    if (!this.cameras?.main || width <= 0 || height <= 0) return;

    // Reserve safe vertical space for top HUD + shock banner and bottom action bar
    const isShort = height < 480;
    const verticalReserve = isShort ? 128 : 196;
    const usableH = Math.max(220, height - verticalReserve);
    const usableW = Math.max(260, width - 32);

    const dishDiameter = (PETRI_RADIUS + 8) * 2;
    const zoom = Math.min(usableW / dishDiameter, usableH / dishDiameter) * 1.14;
    const clampedZoom = Phaser.Math.Clamp(zoom, 0.44, 1.48);

    this.cameras.main.setZoom(clampedZoom);
    // Slightly offset camera Y so petri dish sits centered between top banner and bottom bar
    const yOffset = isShort ? -4 : -14;
    this.cameras.main.centerOn(0, yOffset);

    // Scale background image to always cover full visible viewport
    if (this.bgImage && this.bgImage.width > 0) {
      const viewW = width / clampedZoom;
      const viewH = height / clampedZoom;
      const bgScale = Math.max(viewW / this.bgImage.width, viewH / this.bgImage.height) * 1.06;
      this.bgImage.setScale(bgScale);
      this.bgImage.setPosition(0, yOffset);
    }
  }

  // ---- Public Game Controls ----

  public startNewGame(): void {
    this.sfx?.unlockAndStartBgm();
    this.sfx?.playUiClick();
    this.resetWorldEntities();
    this.screen = 'playing';
    this.paused = false;
    this.emitHudSnapshot();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public getMaxPopulation(): number {
    const extraMoss = Math.max(0, this.mossPatches.length - INITIAL_MOSS_PATCHES);
    return BASE_MAX_POP + extraMoss * POP_PER_EXTRA_MOSS;
  }

  public getGameState() {
    let activeCount = 0;
    let tunCount = 0;
    for (const t of this.tardigrades) {
      if (t.state === 'tun' || t.state === 'entering_tun') tunCount++;
      else activeCount++;
    }
    return {
      screen: this.screen,
      score: Math.floor(this.score),
      lives: this.tardigrades.length,
      cycle: this.cycle,
      water: Math.floor(this.water),
      moss: Math.floor(this.moss),
      phase: this.phase,
      nextShock: this.nextShock,
      dsupLevel: this.dsupLevel,
      mossCount: this.mossPatches.length,
      player: {
        activeCount,
        tunCount,
        total: this.tardigrades.length,
      },
    };
  }

  public toggleAllTun(): void {
    if (this.screen !== 'playing' || this.tardigrades.length === 0) return;
    this.sfx?.unlockAndStartBgm();

    const anyActive = this.tardigrades.some(
      (t) => t.state === 'active' || t.state === 'rehydrating',
    );
    if (anyActive) {
      let count = 0;
      for (const t of this.tardigrades) {
        if (t.state === 'active' || t.state === 'rehydrating') {
          this.beginEnterTun(t);
          count++;
        }
      }
      if (count > 0) this.sfx?.playTunGlass();
    } else {
      let woke = 0;
      let lackedWater = false;
      for (const t of this.tardigrades) {
        if (t.state === 'tun' || t.state === 'entering_tun') {
          if (this.tryBeginRehydrate(t)) {
            woke++;
          } else {
            lackedWater = true;
          }
        }
      }
      if (woke > 0) {
        this.sfx?.playRehydrateSplash();
      } else if (lackedWater) {
        this.spawnFloatingText(0, -30, 'Need Water to Rehydrate!', '#d9781e');
        this.sfx?.playUiClick();
      }
    }
    this.emitHudSnapshot();
  }

  public hatchTardigrade(): void {
    if (this.screen !== 'playing') return;
    this.sfx?.unlockAndStartBgm();
    const maxPop = this.getMaxPopulation();
    if (this.tardigrades.length >= maxPop) return;

    const cost = getHatchCost(this.tardigrades.length);
    if (this.water < cost.water || this.moss < cost.moss) return;

    this.water -= cost.water;
    this.moss -= cost.moss;
    this.score += 35;

    const patch = this.mossPatches[Math.floor(Math.random() * this.mossPatches.length)];
    const angle = Math.random() * Math.PI * 2;
    const sx = (patch ? patch.x : 0) + Math.cos(angle) * 35;
    const sy = (patch ? patch.y : 0) + Math.sin(angle) * 35;

    const variant: TardigradeVariant = this.tardigrades.length % 2 === 0 ? 'coral' : 'lavender';
    const bear = this.spawnTardigrade(sx, sy, variant);
    if (this.phase === 'shock') {
      // Spawned safely into tun if hatched during a shock
      this.beginEnterTun(bear);
    }

    this.peakPopulation = Math.max(this.peakPopulation, this.tardigrades.length);
    this.spawnBurst(sx, sy, 0xf4a494, 12);
    this.spawnFloatingText(sx, sy - 26, 'New Water Bear!', '#e57a67');
    this.sfx?.playCraft('hatch');
    this.emitHudSnapshot();
  }

  public expandMoss(): void {
    if (this.screen !== 'playing') return;
    this.sfx?.unlockAndStartBgm();
    if (this.mossPatches.length >= MAX_MOSS_PATCHES) return;

    const cost = getMossExpandCost(this.mossPatches.length);
    if (this.water < cost.water || this.moss < cost.moss) return;

    this.water -= cost.water;
    this.moss -= cost.moss;
    this.score += 50;

    const pos = this.findMossPlacement();
    const patch = this.spawnMossPatch(pos.x, pos.y);
    // Immediately bloom a spore & droplet
    this.spawnResourceNear(patch.x, patch.y, 'spore');
    this.spawnResourceNear(patch.x, patch.y, 'water');

    this.spawnBurst(patch.x, patch.y, 0x6fd188, 16);
    this.spawnFloatingText(patch.x, patch.y - 34, '+Moss Habitat (+2 Cap)', '#3e9458');
    this.sfx?.playCraft('moss');
    this.emitHudSnapshot();
  }

  public upgradeDsup(): void {
    if (this.screen !== 'playing') return;
    this.sfx?.unlockAndStartBgm();
    if (this.dsupLevel >= MAX_DSUP_LEVEL) return;

    const cost = getDsupUpgradeCost(this.dsupLevel);
    if (this.water < cost.water || this.moss < cost.moss) return;

    this.water -= cost.water;
    this.moss -= cost.moss;
    this.dsupLevel += 1;
    this.score += 65;

    for (const t of this.tardigrades) {
      this.spawnBurst(t.x, t.y, 0x9bdcf5, 8);
    }
    this.spawnFloatingText(0, -40, `DSUP Glass Lv.${this.dsupLevel}!`, '#6f73c7');
    this.sfx?.playCraft('dsup');
    this.emitHudSnapshot();
  }

  // ---- World Reset & Spawning ----

  private resetWorldEntities(): void {
    for (const m of this.mossPatches) m.sprite.destroy();
    for (const r of this.resources) r.sprite.destroy();
    for (const t of this.tardigrades) {
      t.sprite.destroy();
      t.aura.destroy();
      t.hpBg.destroy();
      t.hpFill.destroy();
    }
    for (const f of this.floatingTexts) f.text.destroy();

    this.mossPatches = [];
    this.resources = [];
    this.tardigrades = [];
    this.floatingTexts = [];

    this.water = INITIAL_WATER;
    this.moss = INITIAL_MOSS;
    this.cycle = 1;
    this.score = 0;
    this.dsupLevel = 1;
    this.peakPopulation = INITIAL_POPULATION;

    this.shockIndex = 0;
    this.nextShock = SHOCK_ORDER[0];
    this.phase = 'calm';
    const durs = getPhaseDurations(1);
    this.phaseDuration = durs.calm;
    this.phaseTimeLeft = durs.calm;
    this.ambientSpawnTimer = 0;
    this.shockOverlayGfx?.clear();
    this.shockWaveGfx?.clear();

    // Place initial 3 moss patches in a balanced triangle
    const baseAngles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
    for (let i = 0; i < INITIAL_MOSS_PATCHES; i++) {
      const a = baseAngles[i] + 0.18;
      const r = 135;
      this.spawnMossPatch(Math.cos(a) * r, Math.sin(a) * r);
    }

    // Initial water droplets & spores
    for (const p of this.mossPatches) {
      this.spawnResourceNear(p.x, p.y, 'water');
      this.spawnResourceNear(p.x, p.y, 'spore');
    }
    this.spawnResourceAt(0, 0, 'water');

    // Spawn 3 adorable tardigrades (coral & lavender mix)
    const variants: TardigradeVariant[] = ['coral', 'lavender', 'coral'];
    for (let i = 0; i < INITIAL_POPULATION; i++) {
      const a = (i / INITIAL_POPULATION) * Math.PI * 2 + 0.4;
      this.spawnTardigrade(Math.cos(a) * 65, Math.sin(a) * 65, variants[i % variants.length]);
    }
  }

  private findMossPlacement(): { x: number; y: number } {
    let best = { x: 0, y: 0 };
    let bestDist = -1;
    for (let attempt = 0; attempt < 28; attempt++) {
      const a = Math.random() * Math.PI * 2;
      const r = 70 + Math.random() * (PETRI_RADIUS - 140);
      const cx = Math.cos(a) * r;
      const cy = Math.sin(a) * r;
      let minD = 9999;
      for (const m of this.mossPatches) {
        minD = Math.min(minD, Phaser.Math.Distance.Between(cx, cy, m.x, m.y));
      }
      if (minD > bestDist) {
        bestDist = minD;
        best = { x: cx, y: cy };
      }
    }
    return best;
  }

  private spawnMossPatch(x: number, y: number): MossPatchEntity {
    const baseScale = 0.25 + Math.random() * 0.04;
    const sprite = this.add.image(x, y, 'moss_patch').setDepth(-5).setScale(0.02);
    sprite.setRotation(Math.random() * Math.PI * 2);

    this.tweens.add({
      targets: sprite,
      scale: baseScale,
      duration: 420,
      ease: 'Back.easeOut',
    });

    const entity: MossPatchEntity = {
      id: this.nextEntityId++,
      x,
      y,
      radius: 56,
      sprite,
      baseScale,
      phase: Math.random() * Math.PI * 2,
      sporeTimer: 2.2 + Math.random() * 2.5,
      waterTimer: 2.8 + Math.random() * 2.5,
    };
    this.mossPatches.push(entity);
    return entity;
  }

  private spawnResourceNear(cx: number, cy: number, kind: 'water' | 'spore'): void {
    const a = Math.random() * Math.PI * 2;
    const dist = 34 + Math.random() * 54;
    let rx = cx + Math.cos(a) * dist;
    let ry = cy + Math.sin(a) * dist;
    const len = Math.hypot(rx, ry);
    if (len > PETRI_RADIUS - 36) {
      rx = (rx / len) * (PETRI_RADIUS - 36);
      ry = (ry / len) * (PETRI_RADIUS - 36);
    }
    this.spawnResourceAt(rx, ry, kind);
  }

  private spawnResourceAt(x: number, y: number, kind: 'water' | 'spore'): void {
    const maxOfKind = kind === 'water' ? 14 : 14;
    const current = this.resources.filter((r) => r.kind === kind).length;
    if (current >= maxOfKind) return;

    const tex = kind === 'water' ? 'water_droplet' : 'moss_spore';
    const baseScale = kind === 'water' ? 0.135 : 0.135;
    const sprite = this.add.image(x, y, tex).setDepth(2).setScale(0.01);

    this.tweens.add({
      targets: sprite,
      scale: baseScale,
      duration: 280,
      ease: 'Back.easeOut',
    });

    const entity: ResourceEntity = {
      id: this.nextEntityId++,
      kind,
      x,
      y,
      value: kind === 'water' ? 8 : 7,
      life: 0,
      maxLife: 28 + Math.random() * 10,
      sprite,
      baseScale,
      bobPhase: Math.random() * Math.PI * 2,
      claimedBy: null,
    };
    this.resources.push(entity);
  }

  private spawnTardigrade(x: number, y: number, variant: TardigradeVariant): TardigradeEntity {
    const animKey = variant === 'coral' ? 'tardigrade_coral_walk' : 'tardigrade_lavender_walk';
    const meta = this.animMeta[variant];
    const fallbackTex = variant === 'coral' ? 'tardigrade_active' : 'tardigrade_lavender';

    const aura = this.add.circle(x, y, 30, 0x9ee8f7, 0).setDepth(9);
    aura.setStrokeStyle(2.5, 0x8de0f5, 0);

    const sprite = meta.loaded
      ? this.add.sprite(x, y, `${animKey}__f000`).setDepth(10)
      : this.add.sprite(x, y, fallbackTex).setDepth(10);

    if (meta.loaded) {
      sprite.setOrigin(meta.origin[0], meta.origin[1]);
      sprite.setScale(1);
      sprite.play(animKey);
    } else {
      sprite.setOrigin(0.5, 0.5);
      sprite.setScale(0.32);
    }

    // Generous clickable hit area
    sprite.setInteractive({ useHandCursor: true });

    const hpBg = this.add.rectangle(x, y - 34, 38, 5, 0x2c3a40, 0.55).setDepth(20).setVisible(false);
    const hpFill = this.add.rectangle(x - 18, y - 34, 36, 3, 0x62d184, 1).setOrigin(0, 0.5).setDepth(21).setVisible(false);

    const entity: TardigradeEntity = {
      id: this.nextEntityId++,
      variant,
      x,
      y,
      vx: 0,
      vy: 0,
      heading: Math.random() * Math.PI * 2,
      state: 'active',
      transitionTimer: 0,
      transitionDuration: getTunTransitionSeconds(this.dsupLevel),
      hp: 100,
      maxHp: 100,
      hurtFlash: 0,
      wanderTarget: null,
      targetResourceId: null,
      shimmerPhase: Math.random() * Math.PI * 2,
      sprite,
      aura,
      hpBg,
      hpFill,
    };

    sprite.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.sfx?.unlockAndStartBgm();
      this.toggleSingleTardigrade(entity);
    });

    this.tardigrades.push(entity);
    return entity;
  }

  private toggleSingleTardigrade(t: TardigradeEntity): void {
    if (t.state === 'active' || t.state === 'rehydrating') {
      this.beginEnterTun(t);
      this.sfx?.playTunGlass();
    } else {
      if (this.tryBeginRehydrate(t)) {
        this.sfx?.playRehydrateSplash();
      } else {
        this.spawnFloatingText(t.x, t.y - 28, 'Need Water!', '#d9781e');
        this.sfx?.playUiClick();
      }
    }
    this.emitHudSnapshot();
  }

  private beginEnterTun(t: TardigradeEntity): void {
    t.state = 'entering_tun';
    t.transitionDuration = getTunTransitionSeconds(this.dsupLevel);
    t.transitionTimer = t.transitionDuration;
    t.targetResourceId = null;
    this.spawnBurst(t.x, t.y, 0x9ce3f7, 7);
  }

  private tryBeginRehydrate(t: TardigradeEntity): boolean {
    // Allow free rehydration during recovery or if water >= cost; block only when completely dry outside recovery
    const hasWater = this.water >= REHYDRATE_WATER_COST || this.phase === 'recovery';
    if (!hasWater) return false;
    if (this.water >= REHYDRATE_WATER_COST) {
      this.water = Math.max(0, this.water - REHYDRATE_WATER_COST);
    }
    t.state = 'rehydrating';
    t.transitionDuration = getTunTransitionSeconds(this.dsupLevel) * 0.85;
    t.transitionTimer = t.transitionDuration;
    this.spawnBurst(t.x, t.y, 0x62d9e8, 8);
    return true;
  }

  private switchSpriteToTun(t: TardigradeEntity): void {
    t.sprite.stop();
    t.sprite.setTexture('tardigrade_tun');
    t.sprite.setOrigin(0.5, 0.5);
    t.sprite.setScale(0.24);
    t.sprite.setRotation(0);
    t.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
  }

  private switchSpriteToActive(t: TardigradeEntity): void {
    const animKey = t.variant === 'coral' ? 'tardigrade_coral_walk' : 'tardigrade_lavender_walk';
    const meta = this.animMeta[t.variant];
    if (meta.loaded) {
      t.sprite.setTexture(`${animKey}__f000`);
      t.sprite.setOrigin(meta.origin[0], meta.origin[1]);
      t.sprite.setScale(1);
      t.sprite.play(animKey);
    } else {
      t.sprite.setTexture(t.variant === 'coral' ? 'tardigrade_active' : 'tardigrade_lavender');
      t.sprite.setOrigin(0.5, 0.5);
      t.sprite.setScale(0.32);
    }
    t.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
  }

  // ---- Main Simulation Step ----

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.pollGamepad();
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
    this.emitHudSnapshot();
  }

  private stepSimulation(dt: number): void {
    this.worldTime += dt;

    // Gentle moss breathing & resource spawning
    this.updateMossPatches(dt);
    this.updateResources(dt);
    this.updateTardigrades(dt);
    this.updateFloatingTexts(dt);

    if (this.screen === 'playing') {
      this.updateCycle(dt);
      this.sfx?.updateMood(this.phase, this.nextShock, dt);
      this.drawShockAtmosphere(dt);

      // Gentle passive score gain while alive
      this.score += dt * (1.2 + this.tardigrades.length * 0.35);

      if (this.hurtSfxCooldown > 0) this.hurtSfxCooldown -= dt;

      // Check defeat
      if (this.tardigrades.length === 0) {
        this.triggerGameOver();
      }
    } else {
      this.shockOverlayGfx.clear();
      this.shockWaveGfx.clear();
    }

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.1) {
      this.hudEmitAccum = 0;
      this.emitHudSnapshot();
    }
  }

  private updateCycle(dt: number): void {
    this.phaseTimeLeft -= dt;

    // During recovery, condensation gently replenishes water & blooms resources
    if (this.phase === 'recovery') {
      this.water = Math.min(999, this.water + dt * (1.6 + this.mossPatches.length * 0.25));
      this.ambientSpawnTimer += dt;
      if (this.ambientSpawnTimer >= 0.7) {
        this.ambientSpawnTimer = 0;
        const p = this.mossPatches[Math.floor(Math.random() * this.mossPatches.length)];
        if (p) {
          this.spawnResourceNear(p.x, p.y, Math.random() < 0.62 ? 'water' : 'spore');
        }
      }
    }

    if (this.phaseTimeLeft <= 0) {
      const durs = getPhaseDurations(this.cycle);
      if (this.phase === 'calm') {
        this.phase = 'warning';
        this.phaseDuration = durs.warning;
        this.phaseTimeLeft = durs.warning;
        this.sfx?.playWarningPulse(this.nextShock, 0);
      } else if (this.phase === 'warning') {
        this.phase = 'shock';
        this.phaseDuration = durs.shock;
        this.phaseTimeLeft = durs.shock;
        this.shockWavePhase = 0;
        this.sfx?.playShockStart(this.nextShock);
      } else if (this.phase === 'shock') {
        this.phase = 'recovery';
        this.phaseDuration = durs.recovery;
        this.phaseTimeLeft = durs.recovery;
        this.ambientSpawnTimer = 0;
        // Survived a full shock!
        this.cycle += 1;
        this.score += 100 + this.tardigrades.length * 25;
        this.eventsBus.emit('record', this.cycle - 1, Math.floor(this.score));
        this.sfx?.playRecoveryChime();

        // Splash fresh droplets onto the slide immediately
        for (const p of this.mossPatches) {
          this.spawnResourceNear(p.x, p.y, 'water');
          if (Math.random() < 0.7) this.spawnResourceNear(p.x, p.y, 'spore');
        }
        this.spawnFloatingText(0, -55, `Cycle ${this.cycle - 1} Survived!`, '#3bb6c4');
      } else {
        // Recovery -> next Calm
        this.phase = 'calm';
        const nextDurs = getPhaseDurations(this.cycle);
        this.phaseDuration = nextDurs.calm;
        this.phaseTimeLeft = nextDurs.calm;
        this.shockIndex = (this.shockIndex + 1) % SHOCK_ORDER.length;
        this.nextShock = SHOCK_ORDER[this.shockIndex];
      }
      this.emitHudSnapshot();
    }
  }

  private updateMossPatches(dt: number): void {
    const isDesiccation = this.screen === 'playing' && this.phase === 'shock' && this.nextShock === 'desiccation';
    const isFreeze = this.screen === 'playing' && this.phase === 'shock' && this.nextShock === 'freeze';
    const spawnMult = isDesiccation || isFreeze ? 0.18 : this.phase === 'recovery' ? 1.8 : 1.0;

    for (const p of this.mossPatches) {
      p.phase += dt * 1.4;
      const pulse = 1 + Math.sin(p.phase) * 0.025;
      p.sprite.setScale(p.baseScale * pulse);

      p.sporeTimer -= dt * spawnMult;
      if (p.sporeTimer <= 0) {
        p.sporeTimer = 4.6 + Math.random() * 2.8;
        this.spawnResourceNear(p.x, p.y, 'spore');
      }

      p.waterTimer -= dt * (isDesiccation ? 0 : spawnMult);
      if (p.waterTimer <= 0) {
        p.waterTimer = 4.4 + Math.random() * 2.8;
        this.spawnResourceNear(p.x, p.y, 'water');
      }
    }
  }

  private updateResources(dt: number): void {
    const isDesiccation = this.screen === 'playing' && this.phase === 'shock' && this.nextShock === 'desiccation';
    // More moss patches improve water retention during desiccation!
    const retentionBonus = Math.max(0.45, 1.0 - (this.mossPatches.length - INITIAL_MOSS_PATCHES) * 0.09);

    for (let i = this.resources.length - 1; i >= 0; i--) {
      const r = this.resources[i];
      r.life += dt;
      r.bobPhase += dt * 3.0;

      if (isDesiccation && r.kind === 'water') {
        // Evaporate exposed droplets rapidly
        r.life += dt * 5.2 * retentionBonus;
        const remainRatio = Math.max(0.2, 1 - r.life / r.maxLife);
        r.sprite.setScale(r.baseScale * remainRatio);
        if (Math.random() < dt * 2.2) {
          this.spawnBurst(r.x, r.y, 0xfff3d4, 2);
        }
      } else {
        const shimmer = 1 + Math.sin(r.bobPhase) * 0.06;
        r.sprite.setScale(r.baseScale * shimmer);
      }

      if (r.life >= r.maxLife) {
        r.sprite.destroy();
        this.resources.splice(i, 1);
      }
    }
  }

  private updateTardigrades(dt: number): void {
    const isShock = this.screen === 'playing' && this.phase === 'shock';
    const shockScale = 1 + (this.cycle - 1) * 0.14;
    const resilience = getShockResilienceMultiplier(this.dsupLevel);

    for (let i = this.tardigrades.length - 1; i >= 0; i--) {
      const t = this.tardigrades[i];
      t.shimmerPhase += dt * 4.2;

      if (t.hurtFlash > 0) {
        t.hurtFlash -= dt;
        if (t.hurtFlash <= 0) {
          t.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }

      // State machine
      if (t.state === 'entering_tun') {
        t.transitionTimer -= dt;
        const progress = 1 - Math.max(0, t.transitionTimer / Math.max(0.05, t.transitionDuration));
        t.aura.setPosition(t.x, t.y);
        t.aura.setFillStyle(0x9ce3f7, 0.25 * progress);
        t.aura.setStrokeStyle(2.5, 0x70c7e8, 0.85);
        t.aura.setRadius(34 - progress * 8);

        if (isShock) {
          this.applyShockDamage(t, dt * 8 * shockScale * resilience);
        }

        if (t.transitionTimer <= 0) {
          t.state = 'tun';
          this.switchSpriteToTun(t);
        }
      } else if (t.state === 'tun') {
        // Invulnerable glassy DSUP capsule!
        const glow = 0.22 + Math.sin(t.shimmerPhase) * 0.12;
        t.aura.setPosition(t.x, t.y);
        t.aura.setFillStyle(0xb5ecfa, glow);
        t.aura.setStrokeStyle(2.2, 0xe8fbff, 0.78);
        t.aura.setRadius(27 + Math.sin(t.shimmerPhase * 1.4) * 1.6);
        t.sprite.setPosition(t.x, t.y);
      } else if (t.state === 'rehydrating') {
        t.transitionTimer -= dt;
        const progress = 1 - Math.max(0, t.transitionTimer / Math.max(0.05, t.transitionDuration));
        t.aura.setPosition(t.x, t.y);
        t.aura.setFillStyle(0x62d9e8, 0.28 * (1 - progress));
        t.aura.setStrokeStyle(2, 0x62d9e8, 0.7 * (1 - progress));
        t.aura.setRadius(24 + progress * 14);

        if (isShock) {
          this.applyShockDamage(t, dt * 10 * shockScale * resilience);
        }

        if (t.transitionTimer <= 0) {
          t.state = 'active';
          t.aura.setFillStyle(0x9ee8f7, 0);
          t.aura.setStrokeStyle(0, 0x8de0f5, 0);
          this.switchSpriteToActive(t);
        }
      } else {
        // ACTIVE: forage water & moss, heal gently when hydrated, vulnerable to shocks
        t.aura.setFillStyle(0x9ee8f7, 0);
        t.aura.setStrokeStyle(0, 0x8de0f5, 0);

        if (this.screen === 'playing') {
          // Gentle metabolic consumption
          this.water = Math.max(0, this.water - dt * 0.22);
          this.moss = Math.max(0, this.moss - dt * 0.14);

          if (isShock) {
            const baseDmg =
              this.nextShock === 'uv'
                ? 24
                : this.nextShock === 'desiccation'
                  ? 19
                  : 17;
            if (this.nextShock === 'desiccation') {
              this.water = Math.max(0, this.water - dt * 1.4);
            }
            this.applyShockDamage(t, dt * baseDmg * shockScale * resilience);
          } else if (this.water > 5 && this.moss > 5 && t.hp < t.maxHp) {
            t.hp = Math.min(t.maxHp, t.hp + dt * 5.5);
          }
        }

        this.steerActiveTardigrade(t, dt, isShock && this.nextShock === 'freeze');
      }

      // Health bar (only show if damaged)
      const showHp = t.hp < t.maxHp - 1;
      t.hpBg.setVisible(showHp).setPosition(t.x, t.y - 34);
      t.hpFill
        .setVisible(showHp)
        .setPosition(t.x - 18, t.y - 34)
        .setDisplaySize(Math.max(1, 36 * (t.hp / t.maxHp)), 3);
      t.hpFill.setFillStyle(t.hp > 50 ? 0x62d184 : t.hp > 25 ? 0xeab347 : 0xe56353);

      // Remove if perished
      if (t.hp <= 0) {
        this.spawnBurst(t.x, t.y, 0xe8b8c4, 14);
        this.spawnFloatingText(t.x, t.y - 20, 'Perished!', '#d4504c');
        t.sprite.destroy();
        t.aura.destroy();
        t.hpBg.destroy();
        t.hpFill.destroy();
        this.tardigrades.splice(i, 1);
      }
    }
  }

  private applyShockDamage(t: TardigradeEntity, dmg: number): void {
    t.hp = Math.max(0, t.hp - dmg);
    if (t.hurtFlash <= 0) {
      t.hurtFlash = 0.22;
      const tint = SHOCK_INFO[this.nextShock].tint;
      t.sprite.setTint(tint).setTintMode(Phaser.TintModes.FILL);
      if (this.hurtSfxCooldown <= 0) {
        this.hurtSfxCooldown = 0.42;
        this.sfx?.playHurt();
      }
    }
  }

  private steerActiveTardigrade(t: TardigradeEntity, dt: number, slowedByFreeze: boolean): void {
    // Pick nearest resource or wander
    let targetRes = this.resources.find((r) => r.id === t.targetResourceId);
    if (!targetRes) {
      t.targetResourceId = null;
      const preferWater = this.water <= this.moss;
      let bestScore = Infinity;
      for (const r of this.resources) {
        if (r.claimedBy !== null && r.claimedBy !== t.id) continue;
        const d = Phaser.Math.Distance.Between(t.x, t.y, r.x, r.y);
        const weight = (preferWater && r.kind === 'water') || (!preferWater && r.kind === 'spore') ? 0.72 : 1.0;
        const s = d * weight;
        if (s < bestScore) {
          bestScore = s;
          targetRes = r;
        }
      }
      if (targetRes) {
        targetRes.claimedBy = t.id;
        t.targetResourceId = targetRes.id;
      }
    }

    let tx = t.x;
    let ty = t.y;
    if (targetRes) {
      tx = targetRes.x;
      ty = targetRes.y;
    } else {
      if (!t.wanderTarget || Phaser.Math.Distance.Between(t.x, t.y, t.wanderTarget.x, t.wanderTarget.y) < 22) {
        const a = Math.random() * Math.PI * 2;
        const rad = 40 + Math.random() * (PETRI_RADIUS - 85);
        t.wanderTarget = { x: Math.cos(a) * rad, y: Math.sin(a) * rad };
      }
      tx = t.wanderTarget.x;
      ty = t.wanderTarget.y;
    }

    const dx = tx - t.x;
    const dy = ty - t.y;
    const dist = Math.hypot(dx, dy);

    const maxSpeed = slowedByFreeze ? 32 : 76;
    if (dist > 4) {
      const desiredHeading = Math.atan2(dy, dx);
      const diff = Phaser.Math.Angle.Wrap(desiredHeading - t.heading);
      t.heading += Phaser.Math.Clamp(diff, -5.5 * dt, 5.5 * dt);

      const speed = Math.min(maxSpeed, dist * 3.5);
      t.vx = Math.cos(t.heading) * speed;
      t.vy = Math.sin(t.heading) * speed;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
    }

    // Soft separation from other tardigrades
    for (const other of this.tardigrades) {
      if (other.id === t.id) continue;
      const ox = t.x - other.x;
      const oy = t.y - other.y;
      const od = Math.hypot(ox, oy);
      if (od > 0.01 && od < 42) {
        const push = (42 - od) * 1.4 * dt;
        t.x += (ox / od) * push;
        t.y += (oy / od) * push;
      }
    }

    // Clamp inside petri dish
    const rLen = Math.hypot(t.x, t.y);
    if (rLen > PETRI_RADIUS - 28) {
      t.x = (t.x / rLen) * (PETRI_RADIUS - 28);
      t.y = (t.y / rLen) * (PETRI_RADIUS - 28);
    }

    t.sprite.setPosition(t.x, t.y);
    t.sprite.setRotation(t.heading);

    // Sync walk animation speed
    const meta = this.animMeta[t.variant];
    if (meta.loaded && t.sprite.anims) {
      const speed = Math.hypot(t.vx, t.vy);
      const rate = Phaser.Math.Clamp((speed * meta.cycleSeconds) / (meta.strideHeights * 55), 0.65, 1.8);
      t.sprite.anims.timeScale = slowedByFreeze ? 0.5 : rate;
    }

    // Collect target resource if close enough
    if (targetRes && Phaser.Math.Distance.Between(t.x, t.y, targetRes.x, targetRes.y) < 30) {
      const idx = this.resources.findIndex((r) => r.id === targetRes!.id);
      if (idx !== -1) {
        if (this.screen === 'playing') {
          if (targetRes.kind === 'water') {
            this.water = Math.min(999, this.water + targetRes.value);
            this.score += 5;
            this.spawnFloatingText(targetRes.x, targetRes.y - 14, `+${targetRes.value}`, '#2fa8b8');
            this.spawnBurst(targetRes.x, targetRes.y, 0x70e1f5, 8);
            this.sfx?.playForagePop(true);
          } else {
            this.moss = Math.min(999, this.moss + targetRes.value);
            this.score += 5;
            this.spawnFloatingText(targetRes.x, targetRes.y - 14, `+${targetRes.value}`, '#47a362');
            this.spawnBurst(targetRes.x, targetRes.y, 0xc3e675, 8);
            this.sfx?.playForagePop(false);
          }
        }
        targetRes.sprite.destroy();
        this.resources.splice(idx, 1);
      }
      t.targetResourceId = null;
    }
  }

  private drawShockAtmosphere(dt: number): void {
    const ov = this.shockOverlayGfx;
    const wv = this.shockWaveGfx;
    ov.clear();
    wv.clear();

    if (this.phase === 'calm') return;

    this.shockWavePhase += dt;

    if (this.phase === 'warning') {
      const pulse = 0.08 + Math.abs(Math.sin(this.worldTime * 4.5)) * 0.1;
      const color = SHOCK_INFO[this.nextShock].tint;
      ov.lineStyle(10, color, pulse * 2.2);
      ov.strokeCircle(0, 0, PETRI_RADIUS + 8);
      return;
    }

    if (this.phase === 'recovery') {
      const ringR = ((this.worldTime * 90) % PETRI_RADIUS);
      const alpha = Math.max(0, 0.24 * (1 - ringR / PETRI_RADIUS));
      wv.lineStyle(4, 0x62d9e8, alpha);
      wv.strokeCircle(0, 0, ringR);
      return;
    }

    // ACTIVE SHOCK VFX
    if (this.nextShock === 'desiccation') {
      const a = 0.16 + Math.sin(this.worldTime * 5) * 0.04;
      ov.fillStyle(0xffa93b, a);
      ov.fillCircle(0, 0, PETRI_RADIUS + 14);
      // Rising heat shimmer arcs
      for (let i = 0; i < 3; i++) {
        const y = -PETRI_RADIUS + (((this.shockWavePhase * 110 + i * 240) % (PETRI_RADIUS * 2)));
        wv.lineStyle(4, 0xffe29c, 0.35);
        wv.beginPath();
        for (let x = -260; x <= 260; x += 26) {
          const wy = y + Math.sin(x * 0.03 + this.worldTime * 8) * 8;
          if (x === -260) wv.moveTo(x, wy);
          else wv.lineTo(x, wy);
        }
        wv.strokePath();
      }
    } else if (this.nextShock === 'freeze') {
      const a = 0.16 + Math.sin(this.worldTime * 3.5) * 0.03;
      ov.fillStyle(0x6bdbf5, a);
      ov.fillCircle(0, 0, PETRI_RADIUS + 14);
      // Creeping frost crystal spikes around rim
      wv.lineStyle(3, 0xd8f8ff, 0.55);
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + Math.sin(this.worldTime) * 0.03;
        const inner = PETRI_RADIUS - 36 - (i % 2) * 26;
        wv.beginPath();
        wv.moveTo(Math.cos(ang) * (PETRI_RADIUS + 10), Math.sin(ang) * (PETRI_RADIUS + 10));
        wv.lineTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        wv.strokePath();
      }
    } else {
      // Solar UV Blast
      const a = 0.15 + Math.abs(Math.sin(this.worldTime * 7)) * 0.12;
      ov.fillStyle(0xd94be8, a);
      ov.fillCircle(0, 0, PETRI_RADIUS + 14);
      // Expanding UV pulse rings
      for (let i = 0; i < 2; i++) {
        const r = ((this.shockWavePhase * 220 + i * 185) % (PETRI_RADIUS + 20));
        const alpha = Math.max(0, 0.55 * (1 - r / (PETRI_RADIUS + 20)));
        wv.lineStyle(6, 0xf6b5ff, alpha);
        wv.strokeCircle(0, 0, r);
      }
    }
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    const emitter = this.add.particles(x, y, 'soft_dot', {
      speed: { min: 25, max: 95 },
      scale: { start: 0.34, end: 0 },
      alpha: { start: 0.9, end: 0 },
      lifespan: 420,
      tint: color,
      emitting: false,
    });
    emitter.setDepth(30);
    emitter.explode(count);
    this.time.delayedCall(480, () => emitter.destroy());
  }

  private spawnFloatingText(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color,
        stroke: '#fcfaf2',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(50);

    this.floatingTexts.push({
      text,
      vy: -34,
      life: 0,
      maxLife: 1.05,
    });
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.life += dt;
      f.text.y += f.vy * dt;
      f.text.setAlpha(Math.max(0, 1 - f.life / f.maxLife));
      if (f.life >= f.maxLife) {
        f.text.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    const survived = Math.max(0, this.cycle - 1);
    this.bestCycles = Math.max(this.bestCycles, survived);
    this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
    this.eventsBus.emit('record', this.bestCycles, this.bestScore);
    this.emitHudSnapshot();
  }

  private pollGamepad(): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = [
      Boolean(pad.buttons[0]?.pressed),
      Boolean(pad.buttons[1]?.pressed),
      Boolean(pad.buttons[2]?.pressed),
      Boolean(pad.buttons[3]?.pressed),
    ];

    if (pressed[0] && !this.prevGamepadButtons[0]) this.toggleAllTun();
    if (pressed[1] && !this.prevGamepadButtons[1]) this.hatchTardigrade();
    if (pressed[2] && !this.prevGamepadButtons[2]) this.expandMoss();
    if (pressed[3] && !this.prevGamepadButtons[3]) this.upgradeDsup();

    this.prevGamepadButtons = pressed;
  }

  private emitHudSnapshot(): void {
    let activeCount = 0;
    let tunCount = 0;
    for (const t of this.tardigrades) {
      if (t.state === 'tun' || t.state === 'entering_tun') tunCount++;
      else activeCount++;
    }

    const maxPop = this.getMaxPopulation();
    const hatchCost = getHatchCost(this.tardigrades.length);
    const mossCost = getMossExpandCost(this.mossPatches.length);
    const dsupCost = getDsupUpgradeCost(this.dsupLevel);

    this.eventsBus.emit('hud', {
      screen: this.screen,
      water: this.water,
      moss: this.moss,
      population: this.tardigrades.length,
      activeCount,
      tunCount,
      maxPopulation: maxPop,
      cycle: this.cycle,
      score: this.score,
      phase: this.phase,
      nextShock: this.nextShock,
      phaseTimeLeft: this.phaseTimeLeft,
      phaseDuration: this.phaseDuration,
      dsupLevel: this.dsupLevel,
      mossCount: this.mossPatches.length,
      peakPopulation: this.peakPopulation,
      bestCycles: this.bestCycles,
      bestScore: this.bestScore,
      allTunned: activeCount === 0 && tunCount > 0,
      costs: {
        hatch: {
          ...hatchCost,
          canAfford: this.water >= hatchCost.water && this.moss >= hatchCost.moss,
          atCap: this.tardigrades.length >= maxPop,
        },
        moss: {
          ...mossCost,
          canAfford: this.water >= mossCost.water && this.moss >= mossCost.moss,
          atCap: this.mossPatches.length >= MAX_MOSS_PATCHES,
        },
        dsup: {
          ...dsupCost,
          canAfford: this.water >= dsupCost.water && this.moss >= dsupCost.moss,
          atMax: this.dsupLevel >= MAX_DSUP_LEVEL,
        },
      },
    });
  }
}
