import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { gameAudio } from '../audio';
import {
  classifyWavelength,
  getZoneForDepth,
  MAX_DEPTH,
  OPTICS,
  wavelengthToColorInt,
} from '../config';
import {
  CreatureKind,
  PickupKind,
  PublicGameState,
  SaveRecord,
  ScreenState,
  WavelengthMode,
} from '../types';
import { OscilloscopeHud } from '../ui/OscilloscopeHud';

interface AnimMeta {
  origin: [number, number];
  frameW: number;
  frameH: number;
  hasAnim: boolean;
}

interface CreatureEntity {
  kind: CreatureKind;
  sprite: Phaser.GameObjects.Sprite;
  vx: number;
  vy: number;
  baseY: number;
  phase: number;
  radius: number;
  aiState: 'patrol' | 'telegraph' | 'lunge' | 'stunned' | 'flee';
  aiTimer: number;
  scanProgress: number;
  scanned: boolean;
  revealedAlpha: number;
  hitCooldown: number;
}

interface PickupEntity {
  kind: PickupKind;
  sprite: Phaser.GameObjects.Sprite;
  vx: number;
  baseY: number;
  phase: number;
  radius: number;
}

interface VentEntity {
  x: number;
  width: number;
  height: number;
  phase: number;
}

interface SnowParticle {
  x: number;
  y: number;
  speed: number;
  size: number;
  alpha: number;
  tint: number;
}

interface FlashWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface FloatingLabel {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

const DEFAULT_SAVE: SaveRecord = {
  bestDepth: 0,
  bestScore: 0,
  victories: 0,
};

export class GameScene extends Phaser.Scene {
  private hud!: OscilloscopeHud;
  private saveRecord: SaveRecord = { ...DEFAULT_SAVE };

  // Display layers
  private bgTile!: Phaser.GameObjects.TileSprite;
  private midTile!: Phaser.GameObjects.TileSprite;
  private depthOverlay!: Phaser.GameObjects.Rectangle;
  private sunRaysGfx!: Phaser.GameObjects.Graphics;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private opticsGfx!: Phaser.GameObjects.Graphics;
  private squallGfx!: Phaser.GameObjects.Graphics;
  private playerSprite!: Phaser.GameObjects.Sprite;

  // Animation metadata
  private animMeta = new Map<string, AnimMeta>();

  // Simulation state
  private screen: ScreenState = 'title';
  private depth = 0;
  private currentZoneId = 'epipelagic';
  private score = 0;
  private scans = 0;
  private simTime = 0;

  // Player state
  private px = 260;
  private py = 360;
  private pvx = 0;
  private pvy = 0;
  private wavelengthNm = OPTICS.BLUE_DEFAULT;
  private lipid = 100;
  private energy = 100;
  private flashCooldown = 0;
  private flashHeat = 0;
  private invulnTimer = 0;
  private inSquall = false;
  private pressureCreakTimer = 0;

  // Squall & Surges
  private safeTopY = 60;
  private safeBottomY = 660;
  private surgeTimer = 15;
  private surgeState: 'idle' | 'telegraph' | 'active' = 'idle';
  private surgeDirX = 1;
  private surgeDirY = 0;

  // Spawners & Entities
  private creatures: CreatureEntity[] = [];
  private pickups: PickupEntity[] = [];
  private vents: VentEntity[] = [];
  private snow: SnowParticle[] = [];
  private flashWaves: FlashWave[] = [];
  private floatingLabels: FloatingLabel[] = [];
  private creatureSpawnTimer = 1.6;
  private pickupSpawnTimer = 2.8;
  private ventSpawnTimer = 7.5;

  // Input state
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    Q: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    ESC: Phaser.Input.Keyboard.Key;
    ONE: Phaser.Input.Keyboard.Key;
    TWO: Phaser.Input.Keyboard.Key;
    THREE: Phaser.Input.Keyboard.Key;
    M: Phaser.Input.Keyboard.Key;
  };
  private pointerDragActive = false;
  private pointerTargetX = 0;
  private pointerTargetY = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  public publicState: PublicGameState = {
    screen: 'title',
    depth: 0,
    zone: 'EPIPELAGIC',
    score: 0,
    scans: 0,
    lives: 1,
    surgeActive: false,
    player: {
      x: 260,
      y: 360,
      vx: 0,
      vy: 0,
      wavelengthNm: OPTICS.BLUE_DEFAULT,
      mode: 'blue',
      lipid: 100,
      energy: 100,
      flashCooldown: 0,
      inSquall: false,
    },
  };

  constructor() {
    super('GameScene');
  }

  public create(): void {
    this.resetArrays();
    this.loadAnimMetadata();

    const w = this.scale.width;
    const h = this.scale.height;

    // Background & Parallax Layers
    this.bgTile = this.add.tileSprite(0, 0, w, h, 'ocean_bg').setOrigin(0, 0).setDepth(0);
    this.sunRaysGfx = this.add.graphics().setDepth(1);
    this.midTile = this.add.tileSprite(0, h, w, 512, 'ocean_mid_layer').setOrigin(0, 1).setDepth(2);
    this.depthOverlay = this.add
      .rectangle(0, 0, w, h, 0x030616, 0.12)
      .setOrigin(0, 0)
      .setDepth(3);

    this.worldGfx = this.add.graphics().setDepth(5);
    this.opticsGfx = this.add.graphics().setDepth(12);
    this.opticsGfx.setBlendMode(Phaser.BlendModes.ADD);

    // Player submersible
    this.px = Math.max(140, w * 0.24);
    this.py = h * 0.5;
    this.playerSprite = this.spawnAnimatedSprite('sub_swim', 'submersible_idle', this.px, this.py, 10);

    // Pressure Squall front layer (above sprites, below HUD)
    this.squallGfx = this.add.graphics().setDepth(15);

    // Populate marine snow
    this.initMarineSnow(w, h);

    // Setup HUD once
    if (!this.hud) {
      this.hud = new OscilloscopeHud({
        onStart: () => this.startRun(),
        onPause: () => this.pauseGame(),
        onResume: () => this.resumeGame(),
        onRestart: () => this.startRun(),
        onToggleMute: () => gameAudio.toggleMute(),
        onTuneWavelength: (nm) => this.setWavelength(nm),
        onTriggerFlash: () => this.triggerFlash(),
      });
    }
    this.hud.setMutedVisual(gameAudio.isMuted());

    // Load saved best records
    void loadState<SaveRecord>('abyssal_wavelength_save_v1', DEFAULT_SAVE).then((loaded) => {
      this.saveRecord = {
        bestDepth: Number.isFinite(loaded?.bestDepth) ? loaded.bestDepth : 0,
        bestScore: Number.isFinite(loaded?.bestScore) ? loaded.bestScore : 0,
        victories: Number.isFinite(loaded?.victories) ? loaded.victories : 0,
      };
      this.hud.updateBestRecord(this.saveRecord);
    });

    // Keyboard & Pointer Input
    this.setupInput();

    // Responsive Resize Layout
    this.applyLayout(w, h);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Expose deterministic window.game handle
    window.game = {
      state: this.publicState,
      sim: (seconds: number) => this.simDeterministic(seconds),
      pause: () => this.pauseGame(),
      resume: () => this.resumeGame(),
      startRun: () => this.startRun(),
      setWavelength: (nm: number) => this.setWavelength(nm),
      triggerFlash: () => this.triggerFlash(),
      setDepthForTest: (d: number) => {
        this.depth = Math.max(0, Math.min(MAX_DEPTH, d));
        this.syncPublicState();
      },
    };

    // Ready on title screen with live ambient ocean behind it
    this.screen = 'title';
    this.syncPublicState();
    this.hud.setReady();
  }

  private resetArrays(): void {
    for (const c of this.creatures) c.sprite.destroy();
    for (const p of this.pickups) p.sprite.destroy();
    for (const l of this.floatingLabels) l.text.destroy();
    this.creatures = [];
    this.pickups = [];
    this.vents = [];
    this.flashWaves = [];
    this.floatingLabels = [];
  }

  private loadAnimMetadata(): void {
    const keys = [
      'sub_swim',
      'lanternfish_swim',
      'hatchetfish_swim',
      'viperfish_swim',
      'viperfish_lunge',
      'squid_swim',
      'siphonophore_drift',
    ];
    for (const key of keys) {
      const json = this.cache.json.get(`${key}__anims`) as
        | { origin?: [number, number]; textureSize?: [number, number] }
        | undefined;
      const hasAnim = this.anims.exists(key) && this.textures.exists(`${key}__f000`);
      const origin: [number, number] =
        json && Array.isArray(json.origin) && json.origin.length === 2
          ? [json.origin[0], json.origin[1]]
          : [0.5, 0.5];
      const frameW = json?.textureSize?.[0] ?? 128;
      const frameH = json?.textureSize?.[1] ?? 128;
      this.animMeta.set(key, { origin, frameW, frameH, hasAnim });
    }
  }

  private spawnAnimatedSprite(
    animKey: string,
    fallbackKey: string,
    x: number,
    y: number,
    depthLayer: number,
  ): Phaser.GameObjects.Sprite {
    const meta = this.animMeta.get(animKey);
    if (meta && meta.hasAnim) {
      const sprite = this.add
        .sprite(x, y, `${animKey}__f000`)
        .setOrigin(meta.origin[0], meta.origin[1])
        .setDepth(depthLayer);
      sprite.play(animKey);
      return sprite;
    }
    return this.add.sprite(x, y, fallbackKey).setOrigin(0.5, 0.5).setDepth(depthLayer);
  }

  private applyLayout(w: number, h: number): void {
    if (!this.bgTile || !this.midTile || !this.depthOverlay) return;
    this.bgTile.setSize(w, h);
    const bgScaleY = Math.max(1, h / 1024);
    this.bgTile.setTileScale(bgScaleY, bgScaleY);

    const midScale = Math.max(0.42, h / 1024);
    this.midTile.setPosition(0, h);
    this.midTile.setSize(w, h);
    this.midTile.setTileScale(midScale, midScale);

    this.depthOverlay.setSize(w, h);

    this.px = Phaser.Math.Clamp(this.px, 64, Math.max(120, w - 64));
    this.py = Phaser.Math.Clamp(this.py, 56, Math.max(120, h - 56));
  }

  private initMarineSnow(w: number, h: number): void {
    this.snow = [];
    const count = 68;
    const tints = [0x6ef3ff, 0x4ca6ff, 0xff6be0, 0xb8f6ff];
    for (let i = 0; i < count; i++) {
      this.snow.push({
        x: Math.random() * w,
        y: Math.random() * h,
        speed: 22 + Math.random() * 64,
        size: 1.2 + Math.random() * 2.4,
        alpha: 0.25 + Math.random() * 0.55,
        tint: tints[i % tints.length],
      });
    }
  }

  private setupInput(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.cursors = kb.createCursorKeys();
      this.keys = {
        W: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        Q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        E: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        SPACE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        ESC: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
        ONE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        TWO: kb.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        THREE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        M: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      };

      this.keys.SPACE.on('down', () => {
        if (this.screen === 'title') {
          this.startRun();
        } else if (this.screen === 'playing') {
          this.triggerFlash();
        }
      });

      this.keys.ESC.on('down', () => {
        if (this.screen === 'playing') this.pauseGame();
        else if (this.screen === 'paused') this.resumeGame();
      });

      this.keys.ONE.on('down', () => this.setWavelength(OPTICS.BLUE_DEFAULT));
      this.keys.TWO.on('down', () => this.setWavelength(OPTICS.DRIFT_DEFAULT));
      this.keys.THREE.on('down', () => this.setWavelength(OPTICS.RED_DEFAULT));
      this.keys.M.on('down', () => {
        const muted = gameAudio.toggleMute();
        this.hud.setMutedVisual(muted);
      });
    }

    // Mouse wheel wavelength tuning
    this.input.on(
      'wheel',
      (_pointer: Phaser.Input.Pointer, _gos: unknown, _dx: number, dy: number) => {
        if (this.screen !== 'playing') return;
        const delta = dy > 0 ? 15 : -15;
        this.setWavelength(this.wavelengthNm + delta);
      },
    );

    // Direct touch / pointer drag steering on canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      gameAudio.unlockAndStartBgm();
      if (this.screen !== 'playing') return;
      if (pointer.rightButtonDown()) {
        this.triggerFlash();
        return;
      }
      this.pointerDragActive = true;
      this.pointerTargetX = pointer.x;
      this.pointerTargetY = pointer.y;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDragActive || this.screen !== 'playing') return;
      this.pointerTargetX = pointer.x;
      this.pointerTargetY = pointer.y;
    });

    this.input.on('pointerup', () => {
      this.pointerDragActive = false;
    });

    this.input.mouse?.disableContextMenu();
  }

  public startRun(): void {
    gameAudio.unlockAndStartBgm();
    this.resetArrays();

    const w = this.scale.width;
    const h = this.scale.height;

    this.screen = 'playing';
    this.depth = 0;
    this.currentZoneId = 'epipelagic';
    this.score = 0;
    this.scans = 0;
    this.simTime = 0;

    this.px = Math.max(130, w * 0.24);
    this.py = h * 0.48;
    this.pvx = 0;
    this.pvy = 0;
    this.wavelengthNm = OPTICS.BLUE_DEFAULT;
    this.lipid = 100;
    this.energy = 100;
    this.flashCooldown = 0;
    this.flashHeat = 0;
    this.invulnTimer = 0;
    this.inSquall = false;
    this.pressureCreakTimer = 0;
    this.pointerDragActive = false;

    this.surgeTimer = 15;
    this.surgeState = 'idle';
    this.creatureSpawnTimer = 1.4;
    this.pickupSpawnTimer = 2.4;
    this.ventSpawnTimer = 6.5;

    this.playerSprite.setPosition(this.px, this.py).setRotation(0).clearTint();
    // Seed immediate bioluminescent life ahead of the submersible
    this.spawnCreature('lanternfish');
    this.spawnCreature('lanternfish');
    if (this.creatures.length >= 2) {
      this.creatures[0].sprite.x = w * 0.72;
      this.creatures[1].sprite.x = w * 0.88;
    }
    this.spawnPickup('plankton');
    if (this.pickups.length >= 1) {
      this.pickups[0].sprite.x = w * 0.62;
    }
    this.hud.showBanner('DESCENDING: EPIPELAGIC ZONE (0m)', 'cyan', 2.4);
    gameAudio.playZonePing();
    this.syncPublicState();
  }

  public pauseGame(): void {
    if (this.screen !== 'playing') return;
    this.screen = 'paused';
    this.syncPublicState();
  }

  public resumeGame(): void {
    if (this.screen !== 'paused') return;
    this.screen = 'playing';
    this.syncPublicState();
  }

  public setWavelength(nm: number): void {
    const clamped = Phaser.Math.Clamp(Math.round(nm / 5) * 5, OPTICS.MIN_NM, OPTICS.MAX_NM);
    if (clamped !== this.wavelengthNm) {
      this.wavelengthNm = clamped;
      if (this.screen === 'playing') {
        gameAudio.playTune(clamped);
      }
      this.syncPublicState();
    }
  }

  public triggerFlash(): void {
    if (this.screen !== 'playing') return;
    if (this.flashCooldown > 0.01 || this.energy < OPTICS.FLASH_ENERGY_COST) return;

    this.energy = Math.max(0, this.energy - OPTICS.FLASH_ENERGY_COST);
    this.flashCooldown = OPTICS.FLASH_COOLDOWN;
    this.flashHeat += 1.0;

    this.flashWaves.push({
      x: this.px,
      y: this.py,
      radius: 26,
      maxRadius: OPTICS.FLASH_RADIUS,
      alpha: 1.0,
    });

    this.hud.pulseOscilloscopeFlash();
    gameAudio.playFlash();
    this.cameras.main.shake(120, 0.004);
    navigator.vibrate?.(18);

    // Repel / stun nearby creatures
    for (const c of this.creatures) {
      const dx = c.sprite.x - this.px;
      const dy = c.sprite.y - this.py;
      const dist = Math.hypot(dx, dy);
      if (dist <= OPTICS.FLASH_RADIUS) {
        const nx = dist > 1 ? dx / dist : 1;
        const ny = dist > 1 ? dy / dist : 0;
        if (c.kind === 'viperfish' || c.kind === 'squid' || c.kind === 'hatchetfish') {
          c.aiState = 'stunned';
          c.aiTimer = 2.6;
          c.vx = nx * 240;
          c.vy = ny * 170;
          this.spawnFloatingLabel(c.sprite.x, c.sprite.y - 26, 'STARTLED!', '#38e8ff');
        } else if (c.kind === 'lanternfish') {
          c.aiState = 'flee';
          c.aiTimer = 2.2;
          c.vx = nx * 260;
          c.vy = ny * 160;
        } else if (c.kind === 'siphonophore') {
          c.vx += nx * 130;
          c.vy += ny * 90;
        }
      }
    }

    // Risk/Reward: Overusing burglar-alarm flash attracts a Giant Abyssal Squid in deep zones!
    if (this.flashHeat >= 2.6 && this.depth >= 450) {
      this.flashHeat = 0.8;
      this.hud.showBanner('FLASH OVERUSE — APEX SQUID ATTRACTED!', 'danger', 3.0);
      this.spawnCreature('squid');
    }

    this.syncPublicState();
  }

  public simDeterministic(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
    this.renderDynamicLayers();
    this.hud.update(this.publicState, 0.016);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);

    if (this.screen === 'title') {
      this.simTime += dt;
      this.updateAmbientBackdrop(dt, 70);
      this.playerSprite.setPosition(this.px, this.py + Math.sin(this.simTime * 2.1) * 10);
      this.renderDynamicLayers();
      this.hud.update(this.publicState, dt);
      return;
    }

    if (this.screen === 'playing') {
      this.stepSimulation(dt);
      this.renderDynamicLayers();
    }

    this.hud.update(this.publicState, dt);
  }

  private stepSimulation(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.simTime += dt;

    const zone = getZoneForDepth(this.depth);

    // 1. Continuous Depth Progression (faster when diving in lower half)
    const verticalRatio = Phaser.Math.Clamp(this.py / Math.max(1, h), 0, 1);
    const diveBonus = 0.72 + verticalRatio * 0.65;
    this.depth = Math.min(MAX_DEPTH, this.depth + zone.descentRate * diveBonus * dt);
    this.score += zone.descentRate * 0.08 * dt;

    // Zone transition detection
    const newZone = getZoneForDepth(this.depth);
    if (newZone.id !== this.currentZoneId) {
      this.currentZoneId = newZone.id;
      this.hud.showBanner(`ENTERING ${newZone.name} (${Math.round(this.depth)}m)`, 'cyan', 3.0);
      gameAudio.playZonePing();
    }

    // Victory check at Mariana Trench (11,000m)
    if (this.depth >= MAX_DEPTH) {
      this.finishRun('victory');
      return;
    }

    // 2. Shifting Pressure Squall Line (narrows safe corridor as depth rises)
    const depthFrac = this.depth / MAX_DEPTH;
    const maxNarrow = h * (0.09 + depthFrac * 0.19); // Leaves >= 44% safe corridor even at 11,000m
    const waveShift = Math.sin(this.simTime * 0.48) * (h * 0.075);
    this.safeTopY = Phaser.Math.Clamp(maxNarrow + waveShift, 54, h * 0.36);
    this.safeBottomY = Phaser.Math.Clamp(h - maxNarrow + waveShift, h * 0.64, h - 78);

    // 3. Periodic Bioluminescent Current Surges
    this.updateCurrentSurge(dt, w, h);

    // 4. Player Controls (Keyboard + Gamepad + Touch Drag)
    this.updatePlayerMovement(dt, w, h);

    // 5. Optics Energy & Metabolism Budget
    this.updateOpticsAndMetabolism(dt, zone.pressureFactor);

    // 6. Scroll Ocean Background & Marine Snow
    const surgeSpeedBoost = this.surgeState === 'active' ? this.surgeDirX * 140 : 0;
    this.updateAmbientBackdrop(dt, zone.scrollSpeed + surgeSpeedBoost);

    // 7. Spawn & Update Entities
    this.updateSpawners(dt);
    this.updateVents(dt, zone.scrollSpeed, h);
    this.updatePickups(dt, zone.scrollSpeed, h);
    this.updateCreatures(dt, zone.scrollSpeed, w, h);
    this.updateFlashWaves(dt);
    this.updateFloatingLabels(dt);

    // Cooldowns
    this.flashCooldown = Math.max(0, this.flashCooldown - dt);
    this.flashHeat = Math.max(0, this.flashHeat - dt * 0.22);
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.invulnTimer === 0) {
        this.playerSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    // Check Lipid Membrane failure
    if (this.lipid <= 0) {
      this.lipid = 0;
      this.finishRun('gameover');
      return;
    }

    this.syncPublicState();
  }

  private updateCurrentSurge(dt: number, _w: number, _h: number): void {
    this.surgeTimer -= dt;
    if (this.surgeState === 'idle' && this.surgeTimer <= 0) {
      this.surgeState = 'telegraph';
      this.surgeTimer = 2.6;
      const dirs = [
        { x: 1, y: -0.75, label: 'UPWARD CURRENT SURGE INCOMING!' },
        { x: 1, y: 0.75, label: 'DOWNWARD CURRENT SURGE INCOMING!' },
        { x: 1.3, y: 0, label: 'BIOLUMINESCENT JET STREAM INCOMING!' },
      ];
      const pick = dirs[Math.floor(Math.random() * dirs.length)];
      this.surgeDirX = pick.x;
      this.surgeDirY = pick.y;
      this.hud.showBanner(pick.label, 'magenta', 2.6);
      gameAudio.playSurge();
    } else if (this.surgeState === 'telegraph' && this.surgeTimer <= 0) {
      this.surgeState = 'active';
      this.surgeTimer = 4.2;
      // Sweep a couple of bonus pickups during a surge
      this.spawnPickup('plankton');
      if (Math.random() < 0.6) this.spawnPickup('bio_gel');
    } else if (this.surgeState === 'active' && this.surgeTimer <= 0) {
      this.surgeState = 'idle';
      this.surgeTimer = 17 + Math.random() * 6;
    }
  }

  private updatePlayerMovement(dt: number, w: number, h: number): void {
    let ix = 0;
    let iy = 0;

    if (this.cursors && this.keys) {
      if (this.cursors.left.isDown || this.keys.A.isDown) ix -= 1;
      if (this.cursors.right.isDown || this.keys.D.isDown) ix += 1;
      if (this.cursors.up.isDown || this.keys.W.isDown) iy -= 1;
      if (this.cursors.down.isDown || this.keys.S.isDown) iy += 1;

      if (this.keys.Q.isDown) {
        this.setWavelength(this.wavelengthNm - 165 * dt);
      }
      if (this.keys.E.isDown) {
        this.setWavelength(this.wavelengthNm + 165 * dt);
      }
    }

    // Hardware Gamepad support
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (!pad) continue;
        if (Math.abs(pad.axes[0] ?? 0) > 0.18) ix += pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.18) iy += pad.axes[1];
        if (pad.buttons[0]?.pressed) this.triggerFlash();
        if (pad.buttons[4]?.pressed) this.setWavelength(this.wavelengthNm - 180 * dt);
        if (pad.buttons[5]?.pressed) this.setWavelength(this.wavelengthNm + 180 * dt);
        break;
      }
    }

    // Touch / pointer drag follow
    if (this.pointerDragActive && ix === 0 && iy === 0) {
      const dx = this.pointerTargetX - this.px;
      const dy = this.pointerTargetY - this.py;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        ix = Phaser.Math.Clamp(dx / 95, -1, 1);
        iy = Phaser.Math.Clamp(dy / 95, -1, 1);
      }
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 1) {
      ix /= mag;
      iy /= mag;
    }

    const accel = 980;
    this.pvx += ix * accel * dt;
    this.pvy += iy * accel * dt;

    // Current surge physical push
    if (this.surgeState === 'active') {
      this.pvx += this.surgeDirX * 195 * dt;
      this.pvy += this.surgeDirY * 225 * dt;
    }

    // Hydrodynamic drag
    const drag = Math.exp(-3.8 * dt);
    this.pvx *= drag;
    this.pvy *= drag;

    this.px += this.pvx * dt;
    this.py += this.pvy * dt;

    // Keep within viewport bounds
    const minX = 58;
    const maxX = Math.max(160, w - 70);
    const minY = 48;
    const maxY = Math.max(150, h - 66);

    if (this.px < minX) {
      this.px = minX;
      this.pvx = Math.max(0, this.pvx);
    } else if (this.px > maxX) {
      this.px = maxX;
      this.pvx = Math.min(0, this.pvx);
    }
    if (this.py < minY) {
      this.py = minY;
      this.pvy = Math.max(0, this.pvy);
    } else if (this.py > maxY) {
      this.py = maxY;
      this.pvy = Math.min(0, this.pvy);
    }

    this.playerSprite.setPosition(this.px, this.py);
    const targetRot = Phaser.Math.Clamp(this.pvy / 580, -0.34, 0.34);
    this.playerSprite.setRotation(Phaser.Math.Linear(this.playerSprite.rotation, targetRot, Math.min(1, dt * 10)));
  }

  private updateOpticsAndMetabolism(dt: number, pressureFactor: number): void {
    const mode: WavelengthMode = classifyWavelength(this.wavelengthNm);
    const speed = Math.hypot(this.pvx, this.pvy);

    // Metabolism / Energy budget
    if (mode === 'blue') {
      this.energy -= (3.6 + speed * 0.008) * dt;
    } else if (mode === 'red') {
      this.energy -= (6.2 + speed * 0.01) * dt;
    } else {
      // Slow-Metabolism Drift: moving slowly conserves & recharges bio-energy!
      if (speed < 120) {
        this.energy += 6.2 * dt;
      } else {
        this.energy -= (speed - 120) * 0.012 * dt;
      }
    }

    this.energy = Phaser.Math.Clamp(this.energy, 0, 100);

    // If energy hits 0, automatically drop to Drift standby
    if (this.energy <= 0.1 && mode !== 'drift') {
      this.wavelengthNm = OPTICS.DRIFT_DEFAULT;
      this.hud.showBanner('LOW METABOLISM — SWITCHED TO DRIFT ECO', 'magenta', 2.0);
    }

    // Shifting Pressure Squall damage
    this.inSquall = this.py < this.safeTopY || this.py > this.safeBottomY;
    if (this.inSquall) {
      this.lipid -= (8.5 * pressureFactor) * dt;
      this.pressureCreakTimer -= dt;
      if (this.pressureCreakTimer <= 0) {
        this.pressureCreakTimer = 1.2;
        gameAudio.playPressureCreak();
        this.hud.showBanner('PRESSURE SQUALL — RETURN TO SAFE CORRIDOR!', 'danger', 1.4);
      }
    } else {
      this.pressureCreakTimer = Math.max(0, this.pressureCreakTimer - dt);
    }
  }

  private updateAmbientBackdrop(dt: number, scrollSpeed: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const zone = getZoneForDepth(this.depth);

    this.bgTile.tilePositionX += scrollSpeed * 0.25 * dt;
    this.midTile.tilePositionX += scrollSpeed * 0.58 * dt;
    this.bgTile.setTint(zone.bgTint);
    this.depthOverlay.setAlpha(zone.ambientAlpha);

    // Marine snow drift
    for (const s of this.snow) {
      const surgeVx = this.surgeState === 'active' ? this.surgeDirX * 220 : 0;
      const surgeVy = this.surgeState === 'active' ? this.surgeDirY * 140 : 0;
      s.x -= (s.speed + scrollSpeed * 0.45 - surgeVx * 0.5) * dt;
      s.y += (12 + surgeVy) * dt;
      if (s.x < -8) s.x = w + 8;
      if (s.x > w + 8) s.x = -8;
      if (s.y > h + 8) s.y = -8;
      if (s.y < -8) s.y = h + 8;
    }
  }

  private updateSpawners(dt: number): void {
    this.creatureSpawnTimer -= dt;
    if (this.creatureSpawnTimer <= 0 && this.creatures.length < 9) {
      const rateScale = Math.max(0.55, 1.0 - (this.depth / MAX_DEPTH) * 0.42);
      this.creatureSpawnTimer = (1.5 + Math.random() * 1.4) * rateScale;
      this.spawnCreature(this.pickCreatureKindForDepth());
    }

    this.pickupSpawnTimer -= dt;
    if (this.pickupSpawnTimer <= 0 && this.pickups.length < 5) {
      this.pickupSpawnTimer = 3.2 + Math.random() * 2.2;
      const kind: PickupKind = this.lipid < 65 && Math.random() < 0.55 ? 'bio_gel' : Math.random() < 0.34 ? 'bio_gel' : 'plankton';
      this.spawnPickup(kind);
    }

    if (this.depth >= 900) {
      this.ventSpawnTimer -= dt;
      if (this.ventSpawnTimer <= 0 && this.vents.length < 2) {
        this.ventSpawnTimer = 9 + Math.random() * 6;
        this.vents.push({
          x: this.scale.width + 90,
          width: 68 + Math.random() * 34,
          height: 150 + Math.random() * 120,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  private pickCreatureKindForDepth(): CreatureKind {
    const r = Math.random();
    if (this.depth < 220) {
      return r < 0.65 ? 'lanternfish' : 'siphonophore';
    }
    if (this.depth < 1000) {
      if (r < 0.34) return 'lanternfish';
      if (r < 0.64) return 'hatchetfish';
      if (r < 0.88) return 'siphonophore';
      return 'viperfish';
    }
    if (this.depth < 4000) {
      if (r < 0.24) return 'lanternfish';
      if (r < 0.46) return 'hatchetfish';
      if (r < 0.72) return 'viperfish';
      if (r < 0.90) return 'siphonophore';
      return 'squid';
    }
    // Abyssal & Mariana Trench
    if (r < 0.18) return 'lanternfish';
    if (r < 0.34) return 'hatchetfish';
    if (r < 0.64) return 'viperfish';
    if (r < 0.82) return 'siphonophore';
    return 'squid';
  }

  private spawnCreature(kind: CreatureKind): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const x = w + 110;
    const minY = Math.max(70, this.safeTopY + 18);
    const maxY = Math.min(h - 90, this.safeBottomY - 18);
    const y = Phaser.Math.Between(Math.round(minY), Math.round(Math.max(minY + 40, maxY)));

    let animKey = 'lanternfish_swim';
    let fallbackKey = 'lanternfish_idle';
    let vx = -110;
    let radius = 26;

    if (kind === 'hatchetfish') {
      animKey = 'hatchetfish_swim';
      fallbackKey = 'hatchetfish_idle';
      vx = -95;
      radius = 28;
    } else if (kind === 'viperfish') {
      animKey = 'viperfish_swim';
      fallbackKey = 'viperfish_idle';
      vx = -125;
      radius = 30;
    } else if (kind === 'siphonophore') {
      animKey = 'siphonophore_drift';
      fallbackKey = 'siphonophore_idle';
      vx = -72;
      radius = 36;
    } else if (kind === 'squid') {
      animKey = 'squid_swim';
      fallbackKey = 'squid_idle';
      vx = -145;
      radius = 36;
    }

    const sprite = this.spawnAnimatedSprite(animKey, fallbackKey, x, y, 8);
    if (kind !== 'siphonophore') {
      sprite.setFlipX(true); // Swim left toward the player
    }

    this.creatures.push({
      kind,
      sprite,
      vx,
      vy: 0,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      radius,
      aiState: 'patrol',
      aiTimer: 0,
      scanProgress: 0,
      scanned: false,
      revealedAlpha: 0.65,
      hitCooldown: 0,
    });
  }

  private spawnPickup(kind: PickupKind): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const x = w + 60;
    const minY = Math.max(72, this.safeTopY + 24);
    const maxY = Math.min(h - 96, this.safeBottomY - 24);
    const y = Phaser.Math.Between(Math.round(minY), Math.round(Math.max(minY + 40, maxY)));

    const key = kind === 'bio_gel' ? 'bio_gel' : 'plankton_bloom';
    const sprite = this.add.sprite(x, y, key).setDepth(7);
    const displaySize = kind === 'bio_gel' ? 46 : 44;
    sprite.setScale(displaySize / Math.max(1, sprite.width));

    this.pickups.push({
      kind,
      sprite,
      vx: -95 - Math.random() * 35,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      radius: 26,
    });
  }

  private updateVents(dt: number, scrollSpeed: number, h: number): void {
    for (let i = this.vents.length - 1; i >= 0; i--) {
      const v = this.vents[i];
      v.x -= scrollSpeed * 0.72 * dt;
      v.phase += dt * 3.5;

      // Check player overlap with hydrothermal plume
      const dx = Math.abs(this.px - v.x);
      const inHeight = this.py >= h - v.height;
      if (inHeight && dx < v.width * 0.95) {
        if (dx < v.width * 0.28 && this.py > h - v.height * 0.62) {
          // Superheated vent core hurts membrane
          this.lipid -= 14 * dt;
        } else {
          // Outer mineral shimmer restores bio-energy
          this.energy = Math.min(100, this.energy + 18 * dt);
        }
      }

      if (v.x < -120) {
        this.vents.splice(i, 1);
      }
    }
  }

  private updatePickups(dt: number, scrollSpeed: number, _h: number): void {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.phase += dt * 2.8;
      const surgeVx = this.surgeState === 'active' ? this.surgeDirX * 120 : 0;
      const surgeVy = this.surgeState === 'active' ? this.surgeDirY * 90 : 0;
      p.sprite.x += (p.vx - scrollSpeed * 0.35 + surgeVx) * dt;
      p.sprite.y = p.baseY + Math.sin(p.phase) * 14 + surgeVy * dt;
      p.baseY += surgeVy * dt;
      p.sprite.rotation = Math.sin(p.phase * 0.7) * 0.12;

      const dist = Math.hypot(p.sprite.x - this.px, p.sprite.y - (this.py - 28));
      if (dist < p.radius + 38) {
        if (p.kind === 'bio_gel') {
          this.lipid = Math.min(100, this.lipid + 24);
          this.score += 120;
          gameAudio.playRepair();
          this.spawnFloatingLabel(p.sprite.x, p.sprite.y - 16, '+24 LIPID GEL', '#ff66d9');
        } else {
          this.energy = Math.min(100, this.energy + 24);
          this.score += 90;
          gameAudio.playPickup();
          this.spawnFloatingLabel(p.sprite.x, p.sprite.y - 16, '+24 METABOLISM', '#38e8ff');
        }
        p.sprite.destroy();
        this.pickups.splice(i, 1);
        continue;
      }

      if (p.sprite.x < -90) {
        p.sprite.destroy();
        this.pickups.splice(i, 1);
      }
    }
  }

  private updateCreatures(dt: number, scrollSpeed: number, _w: number, h: number): void {
    const mode = classifyWavelength(this.wavelengthNm);
    const hasPower = this.energy > 1;
    const blueCamo = mode === 'blue' && hasPower;
    const redStealth = mode === 'red' && hasPower;
    const playerCy = this.py - 28;

    for (let i = this.creatures.length - 1; i >= 0; i--) {
      const c = this.creatures[i];
      c.phase += dt * 3.0;
      c.hitCooldown = Math.max(0, c.hitCooldown - dt);

      const cy = c.sprite.y - c.radius;
      const dx = this.px - c.sprite.x;
      const dy = playerCy - cy;
      const dist = Math.hypot(dx, dy);

      // Deep-Red Stealth Headlight cone visibility & Bio-Scan
      const inRedCone =
        redStealth &&
        c.sprite.x > this.px - 20 &&
        dist < OPTICS.SCAN_RANGE &&
        Math.abs(Math.atan2(cy - playerCy, c.sprite.x - this.px)) < OPTICS.SCAN_CONE_HALF_ANGLE;

      const darknessFloor = Math.max(0.28, 1 - (this.depth / MAX_DEPTH) * 0.72);
      const targetAlpha = inRedCone || dist < 170 || c.aiState === 'lunge' ? 1.0 : darknessFloor;
      c.revealedAlpha = Phaser.Math.Linear(c.revealedAlpha, targetAlpha, Math.min(1, dt * 6));
      c.sprite.setAlpha(c.revealedAlpha);

      // Active Bio-Scanning under Deep-Red light
      if (inRedCone && !c.scanned && c.aiState !== 'stunned') {
        c.scanProgress += dt * 1.15;
        if (c.scanProgress >= 1.0) {
          c.scanned = true;
          this.scans += 1;
          const bonus = c.kind === 'squid' ? 350 : c.kind === 'viperfish' ? 240 : 150;
          this.score += bonus;
          this.energy = Math.min(100, this.energy + 18);
          gameAudio.playPickup();
          this.spawnFloatingLabel(c.sprite.x, cy - 22, `SCANNED +${bonus}`, '#ff5c7a');
        }
      }

      // Surge push
      if (this.surgeState === 'active') {
        c.sprite.x += this.surgeDirX * 90 * dt;
        c.sprite.y += this.surgeDirY * 95 * dt;
      }

      // Creature AI state machine
      if (c.aiState === 'stunned' || c.aiState === 'flee') {
        c.aiTimer -= dt;
        c.sprite.x += c.vx * dt;
        c.sprite.y += c.vy * dt;
        c.vx *= Math.exp(-1.5 * dt);
        c.vy *= Math.exp(-1.5 * dt);
        if (c.aiTimer <= 0) {
          c.aiState = 'patrol';
          c.vx = -110;
          c.vy = 0;
        }
      } else if (c.kind === 'hatchetfish') {
        // Hatchetfish looks upward: fooled by Blue Counter-Illumination!
        if (!blueCamo && !redStealth && playerCy < cy - 10 && dist < 240) {
          const ang = Math.atan2(dy, dx);
          c.sprite.x += Math.cos(ang) * 190 * dt;
          c.sprite.y += Math.sin(ang) * 190 * dt;
        } else {
          c.sprite.x += (c.vx - scrollSpeed * 0.25) * dt;
          c.sprite.y = c.baseY + Math.sin(c.phase) * 18;
        }
      } else if (c.kind === 'viperfish') {
        if (c.aiState === 'patrol') {
          c.sprite.x += (c.vx - scrollSpeed * 0.25) * dt;
          c.sprite.y = c.baseY + Math.sin(c.phase * 0.9) * 22;
          // Detects player if not camouflaged (blue hides well, red is stealthy at medium range)
          const detectRange = blueCamo ? 95 : redStealth ? 135 : 275;
          if (dist < detectRange && c.sprite.x > this.px - 20) {
            c.aiState = 'telegraph';
            c.aiTimer = 0.45;
            c.sprite.setTint(0xff55cc);
          }
        } else if (c.aiState === 'telegraph') {
          c.aiTimer -= dt;
          c.sprite.x -= 20 * dt;
          if (c.aiTimer <= 0) {
            c.aiState = 'lunge';
            c.aiTimer = 0.6;
            c.sprite.clearTint();
            const ang = Math.atan2(dy, dx);
            c.vx = Math.cos(ang) * 340;
            c.vy = Math.sin(ang) * 240;
            const lungeMeta = this.animMeta.get('viperfish_lunge');
            if (lungeMeta?.hasAnim) {
              c.sprite.setOrigin(lungeMeta.origin[0], lungeMeta.origin[1]);
              c.sprite.play('viperfish_lunge');
            }
          }
        } else if (c.aiState === 'lunge') {
          c.aiTimer -= dt;
          c.sprite.x += c.vx * dt;
          c.sprite.y += c.vy * dt;
          if (c.aiTimer <= 0) {
            c.aiState = 'patrol';
            c.vx = -135;
            c.baseY = c.sprite.y;
            const swimMeta = this.animMeta.get('viperfish_swim');
            if (swimMeta?.hasAnim) {
              c.sprite.setOrigin(swimMeta.origin[0], swimMeta.origin[1]);
              c.sprite.play('viperfish_swim');
            }
          }
        }
      } else if (c.kind === 'squid') {
        const detectRange = redStealth ? 175 : blueCamo ? 210 : 380;
        if (dist < detectRange) {
          const ang = Math.atan2(dy, dx);
          c.sprite.x += Math.cos(ang) * 165 * dt;
          c.sprite.y += Math.sin(ang) * 130 * dt;
        } else {
          c.sprite.x += (c.vx - scrollSpeed * 0.22) * dt;
          c.sprite.y = c.baseY + Math.sin(c.phase * 0.8) * 34;
        }
      } else if (c.kind === 'siphonophore') {
        c.sprite.x += (c.vx - scrollSpeed * 0.28) * dt;
        c.sprite.y = c.baseY + Math.sin(c.phase * 0.65) * 32;
      } else {
        // Lanternfish shoal drift
        c.sprite.x += (c.vx - scrollSpeed * 0.3) * dt;
        c.sprite.y = c.baseY + Math.sin(c.phase * 1.1) * 24;
      }

      c.sprite.y = Phaser.Math.Clamp(c.sprite.y, 64, h - 24);

      // Collision with player submersible
      const hitDist = Math.hypot(c.sprite.x - this.px, (c.sprite.y - c.radius) - playerCy);
      if (
        c.kind !== 'lanternfish' &&
        c.aiState !== 'stunned' &&
        c.hitCooldown <= 0 &&
        this.invulnTimer <= 0 &&
        hitDist < c.radius + 26
      ) {
        const dmg = c.kind === 'squid' ? 24 : c.kind === 'viperfish' ? 18 : 14;
        this.applyPlayerDamage(dmg, c.sprite.x, c.sprite.y);
        c.hitCooldown = 1.2;
      }

      if (c.sprite.x < -220 || c.sprite.x > this.scale.width + 320) {
        c.sprite.destroy();
        this.creatures.splice(i, 1);
      }
    }
  }

  private applyPlayerDamage(amount: number, sourceX: number, sourceY: number): void {
    this.lipid = Math.max(0, this.lipid - amount);
    this.invulnTimer = 0.85;
    this.playerSprite.setTint(0xff3864).setTintMode(Phaser.TintModes.FILL);

    const dx = this.px - sourceX;
    const dy = this.py - sourceY;
    const len = Math.max(1, Math.hypot(dx, dy));
    this.pvx += (dx / len) * 220;
    this.pvy += (dy / len) * 180;

    gameAudio.playDamage();
    this.cameras.main.shake(140, 0.006);
    navigator.vibrate?.(30);
    this.spawnFloatingLabel(this.px, this.py - 32, `-${amount} LIPID`, '#ff4766');
  }

  private updateFlashWaves(dt: number): void {
    for (let i = this.flashWaves.length - 1; i >= 0; i--) {
      const fw = this.flashWaves[i];
      fw.radius += 620 * dt;
      fw.alpha = Math.max(0, 1 - fw.radius / fw.maxRadius);
      if (fw.radius >= fw.maxRadius) {
        this.flashWaves.splice(i, 1);
      }
    }
  }

  private spawnFloatingLabel(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#040818',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(18);
    this.floatingLabels.push({ text, vy: -42, life: 1.05, maxLife: 1.05 });
  }

  private updateFloatingLabels(dt: number): void {
    for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
      const fl = this.floatingLabels[i];
      fl.life -= dt;
      fl.text.y += fl.vy * dt;
      fl.text.setAlpha(Math.max(0, fl.life / fl.maxLife));
      if (fl.life <= 0) {
        fl.text.destroy();
        this.floatingLabels.splice(i, 1);
      }
    }
  }

  private renderDynamicLayers(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const zone = getZoneForDepth(this.depth);

    // 1. Sunlit Epipelagic / Twilight soft underwater light shafts
    this.sunRaysGfx.clear();
    if (zone.sunRaysAlpha > 0.01) {
      for (let i = 0; i < 5; i++) {
        const rx = ((i * 290 - this.simTime * 22) % (w + 340) + (w + 340)) % (w + 340) - 160;
        const baseA = zone.sunRaysAlpha * (0.28 + 0.1 * Math.sin(this.simTime * 1.1 + i));
        for (let band = 0; band < 4; band++) {
          const y0 = (band / 4) * h * 0.88;
          const y1 = ((band + 1) / 4) * h * 0.88;
          const fade = (1 - band / 4) * 0.55;
          const shift0 = -band * 42;
          const shift1 = -(band + 1) * 42;
          this.sunRaysGfx.fillStyle(0x64dfff, baseA * fade);
          this.sunRaysGfx.beginPath();
          this.sunRaysGfx.moveTo(rx + shift0, y0);
          this.sunRaysGfx.lineTo(rx + 105 + shift0 + band * 10, y0);
          this.sunRaysGfx.lineTo(rx + 105 + shift1 + (band + 1) * 10, y1);
          this.sunRaysGfx.lineTo(rx + shift1, y1);
          this.sunRaysGfx.closePath();
          this.sunRaysGfx.fillPath();
        }
      }
    }

    // 2. World graphics: Marine snow, hydrothermal vents, current surge ribbons
    this.worldGfx.clear();
    for (const s of this.snow) {
      this.worldGfx.fillStyle(s.tint, s.alpha);
      this.worldGfx.fillCircle(s.x, s.y, s.size);
    }

    // Hydrothermal vent plumes
    for (const v of this.vents) {
      const topY = h - v.height;
      // Outer nutrient shimmer
      this.worldGfx.fillStyle(0x2ee6ff, 0.16);
      this.worldGfx.fillRoundedRect(v.x - v.width * 0.9, topY, v.width * 1.8, v.height, 26);
      // Inner superheated core
      this.worldGfx.fillStyle(0xff3864, 0.28 + 0.08 * Math.sin(v.phase));
      this.worldGfx.fillRoundedRect(v.x - v.width * 0.28, h - v.height * 0.62, v.width * 0.56, v.height * 0.62, 14);
    }

    // Bioluminescent current surge streams
    if (this.surgeState === 'telegraph' || this.surgeState === 'active') {
      const isLive = this.surgeState === 'active';
      const streamAlpha = isLive ? 0.42 : 0.18 + 0.1 * Math.sin(this.simTime * 10);
      for (let i = 0; i < 8; i++) {
        const sy = ((i + 0.5) / 8) * h;
        const offset = ((this.simTime * (isLive ? 620 : 240) + i * 160) % (w + 260)) - 130;
        this.worldGfx.lineStyle(isLive ? 3 : 2, i % 2 === 0 ? 0x38e8ff : 0xff3cc7, streamAlpha);
        this.worldGfx.beginPath();
        this.worldGfx.moveTo(offset, sy);
        this.worldGfx.lineTo(offset + 140, sy + this.surgeDirY * 36);
        this.worldGfx.strokePath();
      }
    }

    // 3. Player Chemical Light Optics & Bio-Scan Beams (Additive layer)
    this.opticsGfx.clear();
    const mode = classifyWavelength(this.wavelengthNm);
    const col = wavelengthToColorInt(this.wavelengthNm);
    const playerCy = this.py - 28;

    if (this.energy > 1) {
      if (mode === 'blue') {
        // Blue Counter-Illumination ventral glow + camo field
        this.opticsGfx.fillStyle(0x2890ff, 0.22);
        this.opticsGfx.fillEllipse(this.px, playerCy + 16, 150, 62);
        this.opticsGfx.lineStyle(2, 0x4cc2ff, 0.52);
        this.opticsGfx.strokeEllipse(this.px, playerCy, 132, 74);
      } else if (mode === 'red') {
        // Deep-Red Stealth Headlight Cone
        this.opticsGfx.fillStyle(0xff284c, 0.24);
        this.opticsGfx.beginPath();
        this.opticsGfx.moveTo(this.px + 34, playerCy);
        this.opticsGfx.lineTo(this.px + OPTICS.SCAN_RANGE, playerCy - 145);
        this.opticsGfx.lineTo(this.px + OPTICS.SCAN_RANGE, playerCy + 145);
        this.opticsGfx.closePath();
        this.opticsGfx.fillPath();

        // Inner bright red beam
        this.opticsGfx.fillStyle(0xff5270, 0.16);
        this.opticsGfx.beginPath();
        this.opticsGfx.moveTo(this.px + 34, playerCy);
        this.opticsGfx.lineTo(this.px + OPTICS.SCAN_RANGE * 0.85, playerCy - 72);
        this.opticsGfx.lineTo(this.px + OPTICS.SCAN_RANGE * 0.85, playerCy + 72);
        this.opticsGfx.closePath();
        this.opticsGfx.fillPath();
      } else {
        // Slow-metabolism eco shimmer
        this.opticsGfx.fillStyle(col, 0.12);
        this.opticsGfx.fillCircle(this.px, playerCy, 46);
      }
    }

    // Bio-scan progress rings on creatures
    for (const c of this.creatures) {
      if (c.scanProgress > 0 && !c.scanned) {
        this.opticsGfx.lineStyle(2.5, 0xff5270, 0.85);
        this.opticsGfx.beginPath();
        this.opticsGfx.arc(
          c.sprite.x,
          c.sprite.y - c.radius,
          c.radius + 10,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * Math.min(1, c.scanProgress),
        );
        this.opticsGfx.strokePath();
      }
    }

    // Burglar-Alarm Strobe Rings
    for (const fw of this.flashWaves) {
      this.opticsGfx.lineStyle(5, 0x38e8ff, fw.alpha * 0.9);
      this.opticsGfx.strokeCircle(fw.x, fw.y, fw.radius);
      this.opticsGfx.lineStyle(3, 0xff3cc7, fw.alpha * 0.75);
      this.opticsGfx.strokeCircle(fw.x, fw.y, fw.radius * 0.84);
    }

    // 4. Shifting Pressure Squall Line (top & bottom translucent hazard bands)
    this.squallGfx.clear();
    if (this.screen === 'playing' || this.screen === 'paused') {
      const squallAlpha = this.inSquall ? 0.38 : 0.2;
      // Top squall band
      this.squallGfx.fillStyle(0x280c4a, squallAlpha);
      this.squallGfx.fillRect(0, 0, w, this.safeTopY);
      this.squallGfx.lineStyle(2, 0xc94bff, 0.65);
      this.squallGfx.beginPath();
      for (let x = 0; x <= w; x += 28) {
        const wy = this.safeTopY + Math.sin(x * 0.02 + this.simTime * 3.2) * 5;
        if (x === 0) this.squallGfx.moveTo(x, wy);
        else this.squallGfx.lineTo(x, wy);
      }
      this.squallGfx.strokePath();

      // Bottom squall band
      this.squallGfx.fillStyle(0x280c4a, squallAlpha);
      this.squallGfx.fillRect(0, this.safeBottomY, w, h - this.safeBottomY);
      this.squallGfx.lineStyle(2, 0xc94bff, 0.65);
      this.squallGfx.beginPath();
      for (let x = 0; x <= w; x += 28) {
        const wy = this.safeBottomY + Math.sin(x * 0.02 - this.simTime * 3.2) * 5;
        if (x === 0) this.squallGfx.moveTo(x, wy);
        else this.squallGfx.lineTo(x, wy);
      }
      this.squallGfx.strokePath();
    }
  }

  private finishRun(outcome: 'gameover' | 'victory'): void {
    this.screen = outcome;
    if (outcome === 'victory') {
      this.score += 2000;
      gameAudio.playZonePing();
    } else {
      gameAudio.playDamage();
    }

    const updated: SaveRecord = {
      bestDepth: Math.max(this.saveRecord.bestDepth, Math.round(this.depth)),
      bestScore: Math.max(this.saveRecord.bestScore, Math.round(this.score)),
      victories: this.saveRecord.victories + (outcome === 'victory' ? 1 : 0),
    };
    this.saveRecord = updated;
    this.hud.updateBestRecord(updated);
    void saveState('abyssal_wavelength_save_v1', updated);

    this.syncPublicState();
  }

  private syncPublicState(): void {
    const zone = getZoneForDepth(this.depth);
    this.publicState.screen = this.screen;
    this.publicState.depth = Math.round(this.depth * 10) / 10;
    this.publicState.zone = zone.name;
    this.publicState.score = Math.round(this.score);
    this.publicState.scans = this.scans;
    this.publicState.lives = this.lipid > 0 ? 1 : 0;
    this.publicState.surgeActive = this.surgeState === 'active';
    this.publicState.player.x = Math.round(this.px);
    this.publicState.player.y = Math.round(this.py);
    this.publicState.player.vx = Math.round(this.pvx);
    this.publicState.player.vy = Math.round(this.pvy);
    this.publicState.player.wavelengthNm = Math.round(this.wavelengthNm);
    this.publicState.player.mode = classifyWavelength(this.wavelengthNm);
    this.publicState.player.lipid = Math.round(this.lipid * 10) / 10;
    this.publicState.player.energy = Math.round(this.energy * 10) / 10;
    this.publicState.player.flashCooldown = Math.round(this.flashCooldown * 100) / 100;
    this.publicState.player.inSquall = this.inSquall;
  }
}
