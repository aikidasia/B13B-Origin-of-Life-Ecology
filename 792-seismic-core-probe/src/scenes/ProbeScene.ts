import Phaser from 'phaser';
import { registerAutoSave } from '@pillowfort/web-kit/platform';
import {
  computeProbeStats,
  CORE_CENTER_Y,
  getDepthKmAtY,
  getLayerAtY,
  getShaftBoundsAtY,
  LAYERS,
  SURFACE_Y,
  UPGRADES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../config/layers';
import { GameAudio } from '../systems/audio';
import { SeismicWaveSystem } from '../systems/seismicWaves';
import { clearSurveySave, DEFAULT_SAVE, loadSurveySave, persistSurveySave } from '../systems/storage';
import { createWorldLayout, WorldLayout } from '../systems/worldData';
import {
  GameStateSnapshot,
  LayerId,
  SaveData,
  ScreenState,
  UpgradeId,
  UpgradeLevels,
} from '../types';
import { HudController } from '../ui/hud';

interface FloatingText {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface ShardParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: number;
  life: number;
  maxLife: number;
}

export class ProbeScene extends Phaser.Scene {
  private audio!: GameAudio;
  private hud!: HudController;
  private waves = new SeismicWaveSystem();
  private layout!: WorldLayout;

  // Game state
  private screen: ScreenState = 'title';
  private paused = false;
  private upgradesOpen = false;
  private victoryShown = false;

  private probeX = WORLD_WIDTH * 0.5;
  private probeY = SURFACE_Y + 35;
  private probeVx = 0;
  private probeVy = 0;
  private probeAngle = 0;

  private hull = 100;
  private heat = 0;
  private bankedData = 0;
  private carriedData = 0;
  private maxDepthKm = 0;
  private upgrades: UpgradeLevels = { cooling: 0, pulse: 0, hull: 0, engine: 0 };
  private shadowZoneDiscovered = false;

  private reeling = false;
  private docked = true;
  private wasDocked = true;
  private lastLayerId: LayerId = 'surface';
  private pulseCooldown = 0;
  private damageInvuln = 0;
  private heatWarnTimer = 0;
  private simTime = 0;

  // Input state
  private keys!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
    u: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
  };
  private chargingPulse = false;
  private chargeTime = 0;
  private pointerDragActive = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragVecX = 0;
  private dragVecY = 0;
  private pointerDownTime = 0;

  // Display objects
  private bgGraphics!: Phaser.GameObjects.Graphics;
  private dynamicGraphics!: Phaser.GameObjects.Graphics;
  private waveGraphics!: Phaser.GameObjects.Graphics;
  private minimapGraphics!: Phaser.GameObjects.Graphics;
  private probeSprite!: Phaser.GameObjects.Image;
  private surfaceRigSprite!: Phaser.GameObjects.Image;
  private barrierSprites = new Map<string, Phaser.GameObjects.Sprite>();
  private anomalySprites = new Map<string, Phaser.GameObjects.Image>();
  private coolantSprites = new Map<string, Phaser.GameObjects.Image>();
  private floatingTexts: FloatingText[] = [];
  private shards: ShardParticle[] = [];
  private layerLabels: Phaser.GameObjects.Text[] = [];

  private unsubscribeAutoSave: (() => void) | null = null;
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ProbeScene' });
  }

  init(data?: { audio?: GameAudio; hud?: HudController }): void {
    if (data?.audio) this.audio = data.audio;
    if (data?.hud) this.hud = data.hud;
    this.paused = false;
    this.upgradesOpen = false;
    this.chargingPulse = false;
    this.chargeTime = 0;
    this.pointerDragActive = false;
    this.dragVecX = 0;
    this.dragVecY = 0;
    this.floatingTexts = [];
    this.shards = [];
    this.layerLabels = [];
    this.barrierSprites.clear();
    this.anomalySprites.clear();
    this.coolantSprites.clear();
    this.waves.clear();
  }

  preload(): void {
    if (!this.textures.exists('probe')) {
      this.load.image('probe', 'assets/sprites/probe.png');
    }
    if (!this.textures.exists('coolant_pod')) {
      this.load.image('coolant_pod', 'assets/sprites/coolant_pod.png');
    }
    if (!this.textures.exists('surface_rig')) {
      this.load.image('surface_rig', 'assets/sprites/surface_rig.png');
    }
    if (!this.textures.exists('anomaly_core')) {
      this.load.image('anomaly_core', 'assets/sprites/anomaly_core.png');
    }
    if (!this.textures.exists('rock_barrier')) {
      this.load.spritesheet('rock_barrier', 'assets/sprites/rock_barrier_2x1.png', {
        frameWidth: 512,
        frameHeight: 512,
      });
    }
  }

  create(): void {
    this.layout = createWorldLayout();

    // Setup world bounds & camera
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBackgroundColor('#050c1d');

    // Static cutaway Earth backdrop graphics
    this.bgGraphics = this.add.graphics().setDepth(0);
    this.drawCutawayEarthBackdrop();

    // Surface station rig
    this.surfaceRigSprite = this.add
      .image(WORLD_WIDTH * 0.5, SURFACE_Y - 76, 'surface_rig')
      .setScale(0.72)
      .setDepth(4);

    // Dynamic hazards / tectonic plates / magma / scan nodes / particles
    this.dynamicGraphics = this.add.graphics().setDepth(5);

    // Sprites for density anomalies
    for (const anom of this.layout.anomalies) {
      const sp = this.add
        .image(anom.x, anom.y, 'anomaly_core')
        .setScale((anom.radius * 1.45) / 256)
        .setAlpha(0.28)
        .setDepth(6);
      this.anomalySprites.set(anom.id, sp);
    }

    // Sprites for fractureable rock barriers
    for (const rb of this.layout.rockBarriers) {
      const sp = this.add
        .sprite(rb.x, rb.y, 'rock_barrier', 0)
        .setScale((rb.radius * 2.5) / 512)
        .setDepth(7);
      this.barrierSprites.set(rb.id, sp);
    }

    // Sprites for coolant pods
    for (const pod of this.layout.coolantPods) {
      const sp = this.add
        .image(pod.x, pod.y, 'coolant_pod')
        .setScale(0.24)
        .setDepth(7);
      this.coolantSprites.set(pod.id, sp);
    }

    // Seismic probe player sprite
    this.probeSprite = this.add
      .image(this.probeX, this.probeY, 'probe')
      .setScale(0.32)
      .setDepth(10);

    // Seismic wave vector renderer (P-waves, S-waves, shadow zones)
    this.waveGraphics = this.add.graphics().setDepth(12);

    // Right-edge cutaway mini-depth radar fixed to screen
    this.minimapGraphics = this.add.graphics().setScrollFactor(0).setDepth(20);

    // Camera follow
    this.cameras.main.startFollow(this.probeSprite, true, 0.12, 0.12);

    // Keyboard bindings
    const kb = this.input.keyboard!;
    this.keys = {
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      r: kb.addKey(Phaser.Input.Keyboard.KeyCodes.R),
      u: kb.addKey(Phaser.Input.Keyboard.KeyCodes.U),
      m: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M),
    };

    kb.on('keydown-SPACE', () => {
      if (this.screen === 'playing' && !this.upgradesOpen) {
        this.startPulseCharge();
      }
    });
    kb.on('keyup-SPACE', () => {
      if (this.chargingPulse) {
        this.releasePulseCharge();
      }
    });
    kb.on('keydown-R', () => {
      if (this.screen === 'playing' && !this.upgradesOpen) {
        this.toggleReel();
      }
    });
    kb.on('keydown-U', () => {
      if (this.screen === 'playing' && this.docked) {
        this.setUpgradesOpen(!this.upgradesOpen);
      }
    });
    kb.on('keydown-M', () => {
      const muted = this.audio.toggleMute();
      this.hud.setMutedLabel(muted);
    });

    // Pointer drag steering & tap-to-pulse on canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.upgradesOpen) return;
      this.audio.unlockAndStartBgm();
      this.pointerDragActive = true;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.dragVecX = 0;
      this.dragVecY = 0;
      this.pointerDownTime = this.simTime;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDragActive || !pointer.isDown) return;
      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        const clamped = Math.min(1, dist / 75);
        this.dragVecX = (dx / dist) * clamped;
        this.dragVecY = (dy / dist) * clamped;
      } else {
        this.dragVecX = 0;
        this.dragVecY = 0;
      }
    });

    this.input.on('pointerup', () => {
      if (!this.pointerDragActive) return;
      const moved = Math.hypot(this.dragVecX, this.dragVecY) > 0.18;
      const held = this.simTime - this.pointerDownTime;
      this.pointerDragActive = false;
      this.dragVecX = 0;
      this.dragVecY = 0;
      if (!moved && this.screen === 'playing' && !this.upgradesOpen) {
        this.fireSeismicPulse(held >= 0.35);
      }
    });

    // Responsive camera zoom on resize
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => this.applyViewportLayout(gameSize.width, gameSize.height);
    this.scale.on('resize', this.onResizeBound);
    this.applyViewportLayout(this.scale.width, this.scale.height);

    // Hydrate saved progress asynchronously
    void this.hydrateSave();

    // Periodic & tab-close autosave
    this.unsubscribeAutoSave = registerAutoSave(() => this.buildSaveData(), {
      intervalMs: 10000,
      key: 'seismic_core_probe_save_v1',
    });

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    this.hud.sync(this.getSnapshot());
  }

  private applyViewportLayout(width: number, height: number): void {
    const cam = this.cameras?.main;
    if (!cam) return;
    // Keep a generous cutaway view across desktop (1280x720), editor pane (820px), and phone (844x390 / 390x844)
    const minDim = Math.min(width, height);
    let zoom = 1.0;
    if (minDim < 440) {
      zoom = 0.68;
    } else if (width < 900) {
      zoom = 0.84;
    }
    cam.setZoom(zoom);
  }

  private async hydrateSave(): Promise<void> {
    const saved = await loadSurveySave();
    this.bankedData = saved.bankedData;
    this.maxDepthKm = saved.maxDepthKm;
    this.upgrades = { ...saved.upgrades };
    this.shadowZoneDiscovered = saved.shadowZoneDiscovered;

    const scannedSet = new Set(saved.scannedIds);
    for (const n of this.layout.scanNodes) {
      if (scannedSet.has(n.id)) {
        n.scanned = true;
        n.scanProgress = 1;
      }
    }
    const anomSet = new Set(saved.discoveredAnomalyIds);
    for (const a of this.layout.anomalies) {
      if (anomSet.has(a.id)) {
        a.discovered = true;
        const sp = this.anomalySprites.get(a.id);
        if (sp) sp.setAlpha(0.95);
      }
    }

    const stats = computeProbeStats(this.upgrades);
    this.hull = stats.maxHull;
    this.heat = 0;
    this.hud.sync(this.getSnapshot());
  }

  private buildSaveData(): SaveData {
    return {
      schemaVersion: 1,
      bankedData: this.bankedData,
      maxDepthKm: this.maxDepthKm,
      upgrades: { ...this.upgrades },
      scannedIds: this.layout.scanNodes.filter((n) => n.scanned).map((n) => n.id),
      discoveredAnomalyIds: this.layout.anomalies.filter((a) => a.discovered).map((a) => a.id),
      shadowZoneDiscovered: this.shadowZoneDiscovered,
    };
  }

  // --- Public API for HUD & window.game ---

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.screen = 'playing';
    this.upgradesOpen = false;
    this.reeling = false;
    this.hud.showToast('SEISMIC PROBE DEPLOYED — PRESS SPACE TO SCAN', '#7be8ff', 2800);
    // Fire an initial welcoming sonar ping at the surface
    this.fireSeismicPulse(false);
    this.hud.sync(this.getSnapshot());
  }

  public redeployAtSurface(): void {
    this.audio.unlockAndStartBgm();
    const stats = computeProbeStats(this.upgrades);
    this.hull = stats.maxHull;
    this.heat = 0;
    this.carriedData = 0;
    this.probeX = WORLD_WIDTH * 0.5;
    this.probeY = SURFACE_Y + 35;
    this.probeVx = 0;
    this.probeVy = 0;
    this.reeling = false;
    this.docked = true;
    this.wasDocked = true;
    this.screen = 'playing';
    this.upgradesOpen = false;
    this.hud.showToast('PROBE REDEPLOYED AT SURFACE STATION', '#7be8ff', 2200);
    this.hud.sync(this.getSnapshot());
  }

  public async startNewSurvey(): Promise<void> {
    this.audio.unlockAndStartBgm();
    await clearSurveySave();
    this.bankedData = DEFAULT_SAVE.bankedData;
    this.carriedData = 0;
    this.maxDepthKm = 0;
    this.upgrades = { ...DEFAULT_SAVE.upgrades };
    this.shadowZoneDiscovered = false;
    this.victoryShown = false;

    for (const n of this.layout.scanNodes) {
      n.scanned = false;
      n.scanProgress = 0;
    }
    for (const a of this.layout.anomalies) {
      a.discovered = false;
      const sp = this.anomalySprites.get(a.id);
      if (sp) sp.setAlpha(0.28);
    }
    for (const rb of this.layout.rockBarriers) {
      rb.hp = rb.maxHp;
      rb.destroyed = false;
      const sp = this.barrierSprites.get(rb.id);
      if (sp) {
        sp.setVisible(true);
        sp.setFrame(0);
      }
    }
    for (const pod of this.layout.coolantPods) {
      pod.collected = false;
      pod.respawnTimer = 0;
      const sp = this.coolantSprites.get(pod.id);
      if (sp) sp.setVisible(true);
    }

    this.redeployAtSurface();
  }

  public keepExploring(): void {
    this.screen = 'playing';
    this.hud.sync(this.getSnapshot());
  }

  public toggleReel(): void {
    if (this.screen !== 'playing' || this.upgradesOpen) return;
    if (this.docked) {
      this.setUpgradesOpen(true);
      return;
    }
    this.reeling = !this.reeling;
    if (this.reeling) {
      this.audio.playDock();
      this.hud.showToast('TETHER WINCH ENGAGED — ASCENDING TO SURFACE', '#63f5ff', 1800);
    }
    this.hud.sync(this.getSnapshot());
  }

  public setUpgradesOpen(open: boolean): void {
    if (this.screen !== 'playing') return;
    this.upgradesOpen = open;
    if (open) {
      this.probeVx = 0;
      this.probeVy = 0;
      this.chargingPulse = false;
      this.chargeTime = 0;
    }
    this.hud.sync(this.getSnapshot());
  }

  public buyUpgrade(id: UpgradeId): void {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return;
    const lvl = this.upgrades[id];
    if (lvl >= def.maxLevel) return;
    const cost = def.costs[lvl];
    if (this.bankedData < cost) return;

    this.bankedData -= cost;
    this.upgrades[id] = lvl + 1;
    const stats = computeProbeStats(this.upgrades);
    this.hull = stats.maxHull;
    this.audio.playUpgrade();
    this.hud.showToast(`${def.name.toUpperCase()} UPGRADED TO LVL ${lvl + 1}`, '#ffd447', 2000);
    void persistSurveySave(this.buildSaveData());
    this.hud.sync(this.getSnapshot());
  }

  public startPulseCharge(): void {
    if (this.screen !== 'playing' || this.upgradesOpen) return;
    this.audio.unlockAndStartBgm();
    this.chargingPulse = true;
    this.chargeTime = 0;
  }

  public releasePulseCharge(): void {
    if (!this.chargingPulse) return;
    const heavy = this.chargeTime >= 0.32;
    this.chargingPulse = false;
    this.chargeTime = 0;
    this.fireSeismicPulse(heavy);
  }

  public fireSeismicPulse(heavy: boolean): void {
    if (this.screen !== 'playing' || this.upgradesOpen) return;
    if (this.pulseCooldown > 0) return;

    const stats = computeProbeStats(this.upgrades);
    this.pulseCooldown = heavy ? stats.pulseCooldown * 1.25 : stats.pulseCooldown;
    this.waves.emitPulse(this.probeX, this.probeY, stats.pulseRange, heavy);
    this.audio.playPulse(heavy);

    if (heavy) {
      this.cameras.main.shake(170, 0.008);
      // Heavy pulse adds a tiny burst of thermal load
      this.heat = Math.min(stats.maxHeat, this.heat + 4.5);
    }

    // Immediate rock-shatter & scan check inside shockwave radius
    const shatterRange = heavy ? stats.pulseRange * 0.72 : stats.pulseRange * 0.42;
    for (const rb of this.layout.rockBarriers) {
      if (rb.destroyed) continue;
      const d = Math.hypot(rb.x - this.probeX, rb.y - this.probeY);
      if (d <= shatterRange + rb.radius) {
        const dmg = heavy ? stats.pulsePower * 1.45 : stats.pulsePower * 0.5;
        rb.hp -= dmg;
        const sp = this.barrierSprites.get(rb.id);
        if (rb.hp <= 0) {
          rb.destroyed = true;
          if (sp) sp.setVisible(false);
          this.audio.playShatter();
          this.cameras.main.shake(210, 0.011);
          this.spawnShards(rb.x, rb.y, 16, 0xff8c2e);
          this.spawnFloatingText(rb.x, rb.y - 16, 'ROCK SHATTERED!', '#ffbd4a');
        } else {
          if (sp) sp.setFrame(1);
          this.audio.playDamage();
          this.spawnShards(rb.x, rb.y, 7, 0xff9d2e);
          if (!heavy) {
            this.spawnFloatingText(rb.x, rb.y - 18, 'HOLD SPACE TO SHATTER', '#ffd447');
          }
        }
      }
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
    this.renderDynamicWorld();
    this.hud.sync(this.getSnapshot());
  }

  public getSnapshot(): GameStateSnapshot {
    const stats = computeProbeStats(this.upgrades);
    const layer = getLayerAtY(this.probeY);
    const depthKm = getDepthKmAtY(this.probeY);
    const scannedCount = this.layout.scanNodes.filter((n) => n.scanned).length;
    const totalScanCount = this.layout.scanNodes.length;
    const mapPercent = Math.round((scannedCount / Math.max(1, totalScanCount)) * 100);

    return {
      screen: this.screen,
      score: this.bankedData + this.carriedData,
      lives: Math.max(0, Math.ceil(this.hull / 34)),
      depthKm,
      maxDepthKm: this.maxDepthKm,
      layerId: layer.id,
      layerName: layer.name,
      hull: Math.round(this.hull),
      maxHull: stats.maxHull,
      heat: Math.round(this.heat),
      maxHeat: stats.maxHeat,
      bankedData: this.bankedData,
      carriedData: this.carriedData,
      mapPercent,
      scannedCount,
      totalScanCount,
      reeling: this.reeling,
      docked: this.docked,
      upgradesOpen: this.upgradesOpen,
      upgrades: { ...this.upgrades },
      player: {
        x: Math.round(this.probeX),
        y: Math.round(this.probeY),
        vx: Math.round(this.probeVx),
        vy: Math.round(this.probeVy),
      },
    };
  }

  // --- Main Frame Loop ---

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
    this.renderDynamicWorld();
    this.hud.sync(this.getSnapshot());
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    // Gentle live-world idle animation while on Title screen
    if (this.screen === 'title') {
      this.probeX = WORLD_WIDTH * 0.5 + Math.sin(this.simTime * 0.9) * 55;
      this.probeY = SURFACE_Y + 75 + Math.sin(this.simTime * 1.4) * 14;
      this.probeSprite.setPosition(this.probeX, this.probeY);
      this.probeSprite.setRotation(Math.sin(this.simTime * 0.9) * 0.08);
      if (Math.floor(this.simTime * 0.55) !== Math.floor((this.simTime - dt) * 0.55)) {
        this.waves.emitPulse(this.probeX, this.probeY, 260, false);
      }
      this.waves.update(dt, this.layout.anomalies, {
        onAnomalyRefract: () => {},
        onShadowZone: () => {},
      });
      this.updateTectonicPlates(dt);
      return;
    }

    if (this.screen !== 'playing' || this.upgradesOpen) {
      this.updateTectonicPlates(dt);
      return;
    }

    const stats = computeProbeStats(this.upgrades);
    if (this.pulseCooldown > 0) this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
    if (this.damageInvuln > 0) this.damageInvuln = Math.max(0, this.damageInvuln - dt);
    if (this.heatWarnTimer > 0) this.heatWarnTimer = Math.max(0, this.heatWarnTimer - dt);

    if (this.chargingPulse) {
      this.chargeTime += dt;
      if (this.chargeTime >= 0.85) {
        // Auto-discharge at full charge
        this.releasePulseCharge();
      }
    }

    // 1. Gather movement input (Keyboard + Touch Drag + Hardware Gamepad)
    let ix = 0;
    let iy = 0;
    if (this.keys.left.isDown || this.keys.a.isDown) ix -= 1;
    if (this.keys.right.isDown || this.keys.d.isDown) ix += 1;
    if (this.keys.up.isDown || this.keys.w.isDown) iy -= 1;
    if (this.keys.down.isDown || this.keys.s.isDown) iy += 1;

    if (this.pointerDragActive) {
      ix += this.dragVecX;
      iy += this.dragVecY;
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0] || 0) > 0.18) ix += pad.axes[0];
      if (Math.abs(pad.axes[1] || 0) > 0.18) iy += pad.axes[1];
      if (pad.buttons[0]?.pressed && this.pulseCooldown <= 0) {
        this.fireSeismicPulse(Boolean(pad.buttons[2]?.pressed));
      }
      if (pad.buttons[3]?.pressed && !this.reeling && !this.docked) {
        this.toggleReel();
      }
    }

    // Cancel reel if player actively pushes down
    if (this.reeling && iy > 0.35) {
      this.reeling = false;
    }

    if (this.reeling) {
      const dx = WORLD_WIDTH * 0.5 - this.probeX;
      const dy = SURFACE_Y + 25 - this.probeY;
      const dist = Math.hypot(dx, dy);
      if (dist < 28) {
        this.reeling = false;
        this.probeVx = 0;
        this.probeVy = 0;
      } else {
        const reelSpeed = Math.max(520, stats.moveSpeed * 1.75);
        this.probeVx = (dx / dist) * reelSpeed;
        this.probeVy = (dy / dist) * reelSpeed;
      }
    } else {
      const mag = Math.hypot(ix, iy);
      if (mag > 1) {
        ix /= mag;
        iy /= mag;
      }
      const accel = 1150;
      this.probeVx += (ix * stats.moveSpeed - this.probeVx) * Math.min(1, accel * dt / stats.moveSpeed);
      this.probeVy += (iy * stats.moveSpeed - this.probeVy) * Math.min(1, accel * dt / stats.moveSpeed);
    }

    // Integrate position
    this.probeX += this.probeVx * dt;
    this.probeY += this.probeVy * dt;

    // Clamp to cutaway Earth shaft bounds
    this.probeY = Math.max(SURFACE_Y + 18, Math.min(CORE_CENTER_Y, this.probeY));
    const bounds = getShaftBoundsAtY(this.probeY);
    this.probeX = Math.max(bounds.left + 32, Math.min(bounds.right - 32, this.probeX));

    // Visual probe tilt
    const targetAngle = Phaser.Math.Clamp(-this.probeVx * 0.0009, -0.35, 0.35);
    this.probeAngle += (targetAngle - this.probeAngle) * Math.min(1, dt * 10);
    this.probeSprite.setPosition(this.probeX, this.probeY);
    this.probeSprite.setRotation(this.probeAngle);

    // 2. Depth & Layer Tracking
    const depthKm = getDepthKmAtY(this.probeY);
    if (depthKm > this.maxDepthKm) this.maxDepthKm = depthKm;

    const layer = getLayerAtY(this.probeY);
    if (layer.id !== this.lastLayerId) {
      this.lastLayerId = layer.id;
      if (layer.id !== 'surface') {
        const toastColor =
          layer.id === 'outer_core'
            ? '#ffd447'
            : layer.id === 'inner_core'
              ? '#ffffff'
              : '#7be8ff';
        this.hud.showToast(`ENTERING ${layer.name} — ${layer.subtitle}`, toastColor, 3200);
      }
    }

    // 3. Surface Station Docking (Repair + Vent Heat + Bank Data)
    this.docked = this.probeY <= SURFACE_Y + 62 && Math.abs(this.probeX - WORLD_WIDTH * 0.5) < 165;
    if (this.docked) {
      this.hull = Math.min(stats.maxHull, this.hull + 95 * dt);
      this.heat = Math.max(0, this.heat - 75 * dt);
      if (!this.wasDocked) {
        this.audio.playDock();
        if (this.carriedData > 0) {
          const banked = this.carriedData;
          this.bankedData += banked;
          this.carriedData = 0;
          this.spawnFloatingText(this.probeX, this.probeY - 36, `BANKED +${banked} DATA`, '#ffd447');
          this.hud.showToast(`DOCKED: +${banked} DATA BANKED · HULL REPAIRED · PRESS U FOR UPGRADES`, '#ffd447', 3200);
          void persistSurveySave(this.buildSaveData());
        } else {
          this.hud.showToast('SURFACE STATION DOCKED — HULL & COOLANT RESTORED', '#7be8ff', 2000);
        }
      }
    }
    this.wasDocked = this.docked;

    // 4. Thermal & Magma Pocket Simulation
    let heatDelta = layer.ambientHeatPerSec / stats.coolingRate;
    if (this.reeling) {
      // Emergency winch vents heat gently while ascending
      heatDelta = Math.min(heatDelta, -8);
    }

    for (const mp of this.layout.magmaPockets) {
      const d = Math.hypot(this.probeX - mp.x, this.probeY - mp.y);
      if (d < mp.radius + 46) {
        const proximity = 1 - Math.max(0, (d - mp.radius * 0.4) / (mp.radius * 0.6 + 46));
        heatDelta += (mp.heatRate * proximity) / stats.coolingRate;
      }
    }

    this.heat = Phaser.Math.Clamp(this.heat + heatDelta * dt, 0, stats.maxHeat);

    const heatRatio = this.heat / stats.maxHeat;
    if (heatRatio >= 0.82 && !this.docked && this.heatWarnTimer <= 0) {
      this.audio.playHeatWarn();
      this.heatWarnTimer = 1.3;
    }

    if (this.heat >= stats.maxHeat - 0.5 && !this.docked) {
      // Overheating damages hull
      this.hull -= 14 * dt;
      if (this.damageInvuln <= 0) {
        this.audio.playDamage();
        this.cameras.main.shake(100, 0.005);
        this.damageInvuln = 0.65;
      }
    }

    // Probe overheat visual tint
    if (heatRatio > 0.72) {
      this.probeSprite.setTint(heatRatio > 0.9 ? 0xff4433 : 0xffaa44);
    } else {
      this.probeSprite.clearTint();
    }

    // 5. Moving Tectonic Plates & Collision
    this.updateTectonicPlates(dt);
    if (!this.reeling) {
      for (const tp of this.layout.tectonicPlates) {
        const halfW = tp.width * 0.5 + 22;
        const halfH = tp.height * 0.5 + 24;
        if (Math.abs(this.probeX - tp.x) < halfW && Math.abs(this.probeY - tp.y) < halfH) {
          // Push probe out vertically or horizontally
          if (this.probeY < tp.y) {
            this.probeY = tp.y - halfH;
            this.probeVy = -180;
          } else {
            this.probeY = tp.y + halfH;
            this.probeVy = 180;
          }
          this.applyHullDamage(16, 'TECTONIC IMPACT!');
        }
      }

      // Rock barrier solid collision
      for (const rb of this.layout.rockBarriers) {
        if (rb.destroyed) continue;
        const dx = this.probeX - rb.x;
        const dy = this.probeY - rb.y;
        const dist = Math.hypot(dx, dy);
        const minDist = rb.radius + 24;
        if (dist < minDist && dist > 0.01) {
          const nx = dx / dist;
          const ny = dy / dist;
          this.probeX = rb.x + nx * minDist;
          this.probeY = rb.y + ny * minDist;
          this.probeVx = nx * 130;
          this.probeVy = ny * 130;
        }
      }
    }

    // 6. Coolant Pod Pickups & Respawn
    for (const pod of this.layout.coolantPods) {
      const sp = this.coolantSprites.get(pod.id);
      if (pod.collected) {
        pod.respawnTimer -= dt;
        if (pod.respawnTimer <= 0) {
          pod.collected = false;
          if (sp) sp.setVisible(true);
        }
      } else {
        if (sp) {
          sp.y = pod.y + Math.sin(this.simTime * 2.8 + pod.x) * 6;
        }
        const d = Math.hypot(this.probeX - pod.x, this.probeY - pod.y);
        if (d < 46) {
          pod.collected = true;
          pod.respawnTimer = 38;
          if (sp) sp.setVisible(false);
          const ventAmount = stats.maxHeat * 0.44;
          this.heat = Math.max(0, this.heat - ventAmount);
          this.hull = Math.min(stats.maxHull, this.hull + stats.maxHull * 0.12);
          this.audio.playCoolant();
          this.spawnShards(pod.x, pod.y, 12, 0x63f5ff);
          this.spawnFloatingText(pod.x, pod.y - 18, 'COOLANT -44% HEAT', '#63f5ff');
        }
      }
    }

    // 7. Update Seismic Waves & Check Geological Scan Hits
    this.waves.update(dt, this.layout.anomalies, {
      onAnomalyRefract: (anom) => {
        this.audio.playRefract();
        const sp = this.anomalySprites.get(anom.id);
        if (sp) sp.setAlpha(0.95);
        if (!anom.discovered) {
          anom.discovered = true;
          this.carriedData += anom.dataValue;
          this.spawnFloatingText(anom.x, anom.y - 26, `DENSITY ANOMALY +${anom.dataValue}`, '#c56bff');
          this.hud.showToast('P-WAVE REFRACTION DETECTED — DENSITY ANOMALY MAPPED!', '#c56bff', 2500);
          void persistSurveySave(this.buildSaveData());
        }
      },
      onShadowZone: (sx, sy) => {
        this.audio.playShadowZone();
        this.spawnFloatingText(sx, sy - 16, 'S-WAVE SHADOW ZONE!', '#e59dff');
        if (!this.shadowZoneDiscovered) {
          this.shadowZoneDiscovered = true;
          this.carriedData += 125;
          this.hud.showToast('LIQUID OUTER CORE CONFIRMED — S-WAVES BLOCKED (+125 DATA)', '#e59dff', 3800);
          void persistSurveySave(this.buildSaveData());
        }
      },
    });

    // Check if active P-wave or S-wave fronts intersect unmapped Scan Nodes
    for (const pulse of this.waves.pulses) {
      for (const node of this.layout.scanNodes) {
        if (node.scanned || pulse.hitScanIds.has(node.id)) continue;
        // Sample every 2nd P-ray for fast intersection
        for (let i = 0; i < pulse.pRays.length; i += 2) {
          const ray = pulse.pRays[i];
          if (!ray.alive) continue;
          if (Math.hypot(ray.x - node.x, ray.y - node.y) < 42) {
            pulse.hitScanIds.add(node.id);
            node.scanProgress = Math.min(1, node.scanProgress + (pulse.heavy ? 1.0 : 0.6));
            if (node.scanProgress >= 1) {
              node.scanned = true;
              this.carriedData += node.dataValue;
              this.audio.playScanComplete();
              this.spawnShards(node.x, node.y, 10, 0x63f5ff);
              this.spawnFloatingText(node.x, node.y - 22, `${node.label.toUpperCase()} +${node.dataValue}`, '#7be8ff');
              void persistSurveySave(this.buildSaveData());
              this.checkVictory();
            } else {
              this.audio.playRefract();
              this.spawnFloatingText(node.x, node.y - 18, 'SCANNING 60% — PULSE AGAIN', '#9beeff');
            }
            break;
          }
        }
      }
    }

    // 8. Update Floating Texts & Shards
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.text.y += ft.vy * dt;
      ft.text.setAlpha(Math.max(0, ft.life / ft.maxLife));
      if (ft.life <= 0) {
        ft.text.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }

    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      if (s.life <= 0) {
        this.shards.splice(i, 1);
      }
    }

    // 9. Hull Breach Check
    if (this.hull <= 0) {
      this.hull = 0;
      this.screen = 'gameover';
      this.reeling = false;
      this.chargingPulse = false;
      this.audio.playShatter();
      this.cameras.main.shake(320, 0.015);
      this.hud.sync(this.getSnapshot());
    }
  }

  private updateTectonicPlates(dt: number): void {
    for (const tp of this.layout.tectonicPlates) {
      tp.x += tp.dir * tp.speed * dt;
      if (tp.x >= tp.maxX) {
        tp.x = tp.maxX;
        tp.dir = -1;
      } else if (tp.x <= tp.minX) {
        tp.x = tp.minX;
        tp.dir = 1;
      }
    }
  }

  private applyHullDamage(amount: number, msg: string): void {
    if (this.damageInvuln > 0) return;
    this.hull = Math.max(0, this.hull - amount);
    this.damageInvuln = 0.65;
    this.audio.playDamage();
    this.cameras.main.shake(150, 0.009);
    this.spawnFloatingText(this.probeX, this.probeY - 28, msg, '#ff5545');
  }

  private checkVictory(): void {
    if (this.victoryShown) return;
    const allScanned = this.layout.scanNodes.every((n) => n.scanned);
    if (allScanned) {
      this.victoryShown = true;
      this.bankedData += this.carriedData;
      this.carriedData = 0;
      void persistSurveySave(this.buildSaveData());
      this.audio.playDock();
      this.screen = 'victory';
      this.hud.sync(this.getSnapshot());
    }
  }

  private spawnFloatingText(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#040a16',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(18);
    this.floatingTexts.push({ text, vy: -34, life: 1.5, maxLife: 1.5 });
  }

  private spawnShards(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 170;
      this.shards.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3 + Math.random() * 5,
        color,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
      });
    }
  }

  // --- Vector Cutaway Earth Rendering ---

  private drawCutawayEarthBackdrop(): void {
    const g = this.bgGraphics;
    g.clear();

    // 1. Layer gradient bands
    for (const layer of LAYERS) {
      const h = layer.yEnd - layer.yStart;
      g.fillGradientStyle(layer.colorTop, layer.colorTop, layer.colorBottom, layer.colorBottom, 1);
      g.fillRect(0, layer.yStart, WORLD_WIDTH, h);
    }

    // 2. Subtle starry sky above surface
    g.fillStyle(0xbbeeff, 0.55);
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197) % WORLD_WIDTH);
      const sy = ((i * 73) % (SURFACE_Y - 30));
      g.fillCircle(sx, sy, (i % 3 === 0) ? 1.8 : 1.1);
    }

    // 3. Curved geological stratification contour lines across the cutaway
    for (let y = SURFACE_Y + 60; y < WORLD_HEIGHT; y += 95) {
      const layer = getLayerAtY(y);
      g.lineStyle(1.5, layer.accentColor, layer.id === 'inner_core' ? 0.32 : 0.14);
      g.beginPath();
      for (let x = 0; x <= WORLD_WIDTH; x += 70) {
        const curve = Math.pow((x - WORLD_WIDTH * 0.5) / 700, 2) * 34;
        if (x === 0) g.moveTo(x, y + curve);
        else g.lineTo(x, y + curve);
      }
      g.strokePath();
    }

    // 4. Inner core crystalline hexagonal lattice glow at bottom
    g.lineStyle(2, 0xffffff, 0.38);
    const cx = WORLD_WIDTH * 0.5;
    for (let r = 90; r <= 480; r += 85) {
      g.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const px = cx + Math.cos(a) * r;
        const py = CORE_CENTER_Y + Math.sin(a) * r * 0.72;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    }
    // Blinding white-hot center glow
    g.fillStyle(0xffffff, 0.5);
    g.fillCircle(cx, CORE_CENTER_Y, 125);
    g.fillStyle(0xfff5b8, 0.25);
    g.fillCircle(cx, CORE_CENTER_Y, 230);

    // 5. Cutaway Shaft Outer Rock Walls (bold dark vector framing left & right)
    g.fillStyle(0x040915, 0.88);
    // Left cutaway wall
    g.beginPath();
    g.moveTo(0, SURFACE_Y);
    for (let y = SURFACE_Y; y <= WORLD_HEIGHT; y += 80) {
      const b = getShaftBoundsAtY(y);
      g.lineTo(b.left, y);
    }
    g.lineTo(0, WORLD_HEIGHT);
    g.closePath();
    g.fillPath();

    // Right cutaway wall
    g.beginPath();
    g.moveTo(WORLD_WIDTH, SURFACE_Y);
    for (let y = SURFACE_Y; y <= WORLD_HEIGHT; y += 80) {
      const b = getShaftBoundsAtY(y);
      g.lineTo(b.right, y);
    }
    g.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    g.closePath();
    g.fillPath();

    // Glowing vector border along left & right cutaway edges
    for (let y = SURFACE_Y; y < WORLD_HEIGHT; y += 80) {
      const b0 = getShaftBoundsAtY(y);
      const b1 = getShaftBoundsAtY(Math.min(WORLD_HEIGHT, y + 80));
      const layer = getLayerAtY(y);
      g.lineStyle(3, layer.accentColor, 0.65);
      g.beginPath();
      g.moveTo(b0.left, y);
      g.lineTo(b1.left, Math.min(WORLD_HEIGHT, y + 80));
      g.strokePath();
      g.beginPath();
      g.moveTo(b0.right, y);
      g.lineTo(b1.right, Math.min(WORLD_HEIGHT, y + 80));
      g.strokePath();
    }

    // 6. Bold Layer Boundary Horizon Lines & Diegetic Depth Labels
    for (const layer of LAYERS) {
      if (layer.id === 'surface') continue;
      const b = getShaftBoundsAtY(layer.yStart);
      g.lineStyle(3, layer.accentColor, 0.78);
      g.beginPath();
      g.moveTo(b.left, layer.yStart);
      g.lineTo(b.right, layer.yStart);
      g.strokePath();

      const labelStr = layer.blocksSWaves
        ? `━━ ${layer.name} · ${layer.depthStartKm.toLocaleString()} KM · LIQUID PHASE (BLOCKS S-WAVES) ━━`
        : `━━ ${layer.name} · ${layer.depthStartKm.toLocaleString()} KM ━━`;

      const labelY = layer.id === 'crust' ? layer.yStart + 58 : layer.yStart + 18;
      const txt = this.add
        .text(WORLD_WIDTH * 0.5, labelY, labelStr, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '13px',
          fontStyle: 'bold',
          color: layer.id === 'inner_core' ? '#1c1104' : '#eaf7ff',
          backgroundColor: layer.id === 'inner_core' ? 'rgba(255,248,220,0.72)' : 'rgba(6,14,28,0.62)',
          padding: { x: 10, y: 3 },
        })
        .setOrigin(0.5)
        .setDepth(3);
      this.layerLabels.push(txt);
    }
  }

  private renderDynamicWorld(): void {
    const g = this.dynamicGraphics;
    g.clear();

    // 1. Surface Station docking bay glow & tether cable
    g.lineStyle(2, 0x38d0ff, 0.55);
    g.strokeRoundedRect(WORLD_WIDTH * 0.5 - 95, SURFACE_Y - 12, 190, 56, 10);
    if (this.reeling || this.probeY < SURFACE_Y + 260) {
      g.lineStyle(this.reeling ? 3.5 : 1.8, 0x63f5ff, this.reeling ? 0.9 : 0.4);
      g.beginPath();
      g.moveTo(WORLD_WIDTH * 0.5, SURFACE_Y + 4);
      g.lineTo(this.probeX, this.probeY - 22);
      g.strokePath();
    }

    // 2. Superheated Magma Pockets
    for (const mp of this.layout.magmaPockets) {
      const pulse = 1 + Math.sin(this.simTime * 3.1 + mp.phase) * 0.08;
      const r = mp.radius * pulse;
      // Outer thermal danger aura
      g.fillStyle(0xff4400, 0.16);
      g.fillCircle(mp.x, mp.y, r + 38);
      g.lineStyle(2, 0xff6b1a, 0.45);
      g.strokeCircle(mp.x, mp.y, r + 34);
      // Molten core
      g.fillStyle(0xff3800, 0.52);
      g.fillCircle(mp.x, mp.y, r);
      g.fillStyle(0xffaa22, 0.75);
      g.fillCircle(mp.x, mp.y, r * 0.58);
      g.fillStyle(0xfff0a0, 0.65);
      g.fillCircle(mp.x + Math.sin(this.simTime * 2 + mp.phase) * 8, mp.y - 6, r * 0.24);
    }

    // 3. Density Anomaly Lensing Rings
    for (const anom of this.layout.anomalies) {
      const pulse = 1 + Math.sin(this.simTime * 2.4 + anom.x) * 0.06;
      g.lineStyle(2, 0xc56bff, anom.discovered ? 0.75 : 0.28);
      g.strokeCircle(anom.x, anom.y, anom.radius * pulse);
      if (anom.discovered) {
        g.lineStyle(1.4, 0x63f5ff, 0.42);
        g.strokeCircle(anom.x, anom.y, anom.radius * 1.24);
      }
    }

    // 4. Moving Tectonic Plates
    for (const tp of this.layout.tectonicPlates) {
      // Subtle fault rail
      g.lineStyle(2, 0xffffff, 0.12);
      g.beginPath();
      g.moveTo(tp.minX - tp.width * 0.45, tp.y);
      g.lineTo(tp.maxX + tp.width * 0.45, tp.y);
      g.strokePath();

      // Solid slab
      const rx = tp.x - tp.width * 0.5;
      const ry = tp.y - tp.height * 0.5;
      g.fillStyle(tp.color, 0.96);
      g.fillRoundedRect(rx, ry, tp.width, tp.height, 6);
      g.lineStyle(2.5, 0x050c1d, 0.95);
      g.strokeRoundedRect(rx, ry, tp.width, tp.height, 6);
      // Glowing top highlight & direction chevron
      g.lineStyle(2, 0xffc864, 0.72);
      g.beginPath();
      g.moveTo(rx + 10, ry + 5);
      g.lineTo(rx + tp.width - 10, ry + 5);
      g.strokePath();

      // Movement chevron
      const cx = tp.x;
      const dir = tp.dir;
      g.lineStyle(2.5, 0xffffff, 0.75);
      g.beginPath();
      g.moveTo(cx - dir * 8, tp.y - 6);
      g.lineTo(cx + dir * 6, tp.y);
      g.lineTo(cx - dir * 8, tp.y + 6);
      g.strokePath();
    }

    // 5. Geological Scan Nodes (25 across the 5 layers)
    for (const node of this.layout.scanNodes) {
      const pulse = 1 + Math.sin(this.simTime * 3.8 + node.y * 0.02) * 0.14;
      if (node.scanned) {
        g.fillStyle(0x4bf5b8, 0.22);
        g.fillCircle(node.x, node.y, 24);
        g.lineStyle(2.2, 0x4bf5b8, 0.9);
        g.strokeCircle(node.x, node.y, 14);
        g.fillStyle(0xffffff, 0.95);
        g.fillCircle(node.x, node.y, 4.5);
      } else {
        const ringColor = node.kind === 'shadow_marker' ? 0xe59dff : node.kind === 'crystal' ? 0xffffff : 0x4be8ff;
        g.lineStyle(2.2, ringColor, 0.78);
        g.strokeCircle(node.x, node.y, 16 * pulse);
        g.lineStyle(1.4, ringColor, 0.35);
        g.strokeCircle(node.x, node.y, 26 * pulse);
        // Progress arc if partially scanned
        if (node.scanProgress > 0) {
          g.lineStyle(3.5, 0xffd447, 0.95);
          g.beginPath();
          g.arc(node.x, node.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * node.scanProgress);
          g.strokePath();
        }
        g.fillStyle(ringColor, 0.85);
        g.fillCircle(node.x, node.y, 5);
      }
    }

    // 6. Probe Thruster Plume & Charge Ring
    const speed = Math.hypot(this.probeVx, this.probeVy);
    if (speed > 30 || this.screen === 'title') {
      const flameLen = 14 + Math.min(24, speed * 0.06) + Math.sin(this.simTime * 38) * 4;
      g.fillStyle(0x38e2ff, 0.75);
      g.fillTriangle(
        this.probeX - 9,
        this.probeY - 34,
        this.probeX + 9,
        this.probeY - 34,
        this.probeX,
        this.probeY - 34 - flameLen
      );
    }

    if (this.chargingPulse) {
      const pct = Math.min(1, this.chargeTime / 0.32);
      const col = pct >= 1 ? 0xffd447 : 0x38e2ff;
      g.lineStyle(3.5, col, 0.95);
      g.beginPath();
      g.arc(this.probeX, this.probeY, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      g.strokePath();
    }

    // 7. Shatter & Coolant Shards
    for (const s of this.shards) {
      g.fillStyle(s.color, Math.max(0, s.life / s.maxLife));
      g.fillRect(s.x - s.size * 0.5, s.y - s.size * 0.5, s.size, s.size);
    }

    // 8. Render Seismic P-waves, S-waves & Shadow Zones
    this.waveGraphics.clear();
    this.waves.render(this.waveGraphics);

    // 9. Render Right-Edge Cutaway Mini-Profile
    this.renderMiniProfile();
  }

  private renderMiniProfile(): void {
    const mg = this.minimapGraphics;
    mg.clear();
    if (this.screen !== 'playing') return;

    const vw = this.scale.width;
    const vh = this.scale.height;
    const barW = 16;
    const barH = Math.min(260, vh - 160);
    if (barH < 80) return;

    const x = vw - barW - 16;
    const y = (vh - barH) * 0.5 + 14;

    // Backing plate
    mg.fillStyle(0x061022, 0.78);
    mg.fillRoundedRect(x - 6, y - 6, barW + 12, barH + 12, 8);
    mg.lineStyle(1.5, 0x38d0ff, 0.5);
    mg.strokeRoundedRect(x - 6, y - 6, barW + 12, barH + 12, 8);

    // Layer color slices
    for (const layer of LAYERS) {
      if (layer.id === 'surface') continue;
      const y0 = y + ((layer.yStart - SURFACE_Y) / (WORLD_HEIGHT - SURFACE_Y)) * barH;
      const y1 = y + ((layer.yEnd - SURFACE_Y) / (WORLD_HEIGHT - SURFACE_Y)) * barH;
      mg.fillStyle(layer.colorBottom, 0.9);
      mg.fillRect(x, y0, barW, Math.max(2, y1 - y0));
    }

    // Scan node pips on profile
    for (const node of this.layout.scanNodes) {
      const ny = y + ((node.y - SURFACE_Y) / (WORLD_HEIGHT - SURFACE_Y)) * barH;
      mg.fillStyle(node.scanned ? 0x4bf5b8 : 0xffffff, node.scanned ? 0.95 : 0.35);
      mg.fillCircle(x + barW * 0.5, ny, node.scanned ? 2.5 : 1.5);
    }

    // Probe current depth indicator
    const py = y + Math.max(0, Math.min(1, (this.probeY - SURFACE_Y) / (WORLD_HEIGHT - SURFACE_Y))) * barH;
    mg.fillStyle(0xffffff, 1);
    mg.fillTriangle(x - 8, py - 4, x - 8, py + 4, x - 1, py);
    mg.lineStyle(2, 0x38e2ff, 1);
    mg.beginPath();
    mg.moveTo(x - 1, py);
    mg.lineTo(x + barW + 1, py);
    mg.strokePath();
  }
}
