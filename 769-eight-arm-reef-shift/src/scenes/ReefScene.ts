import Phaser from 'phaser';
import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { LEVELS } from '../levels';
import { CAMO_PALETTES, TERRAIN_ORDER } from '../chromatophore';
import { OctopusEntity } from '../octopus';
import { HudController } from '../hud';
import type {
  GameHandle,
  GameStateSnapshot,
  LevelDef,
  ScreenState,
  TerrainType,
} from '../types';

interface PatchObj {
  type: Exclude<TerrainType, 'sand'>;
  x: number;
  y: number;
  radius: number;
  sprite: Phaser.GameObjects.Image;
  baseScale: number;
  phase: number;
}

interface AnchorObj {
  id: string;
  x: number;
  y: number;
  radius: number;
  sprite: Phaser.GameObjects.Image;
}

interface TaskObj {
  id: string;
  kind: 'jar' | 'chest';
  x: number;
  y: number;
  duration: number;
  progress: number;
  completed: boolean;
  label: string;
  sprite: Phaser.GameObjects.Image;
  tickAccum: number;
}

interface ScorpionObj {
  x: number;
  y: number;
  angle: number;
  radius: number;
  sprite: Phaser.GameObjects.Image;
  phase: number;
}

interface EelObj {
  x: number;
  y: number;
  angle: number;
  waypoints: Array<{ x: number; y: number }>;
  wpIndex: number;
  baseSpeed: number;
  visionRange: number;
  visionHalfAngle: number;
  state: 'patrol' | 'alert' | 'stunned';
  alertTimer: number;
  stunTimer: number;
  lungeCooldown: number;
  swimPhase: number;
  sprite: Phaser.GameObjects.Image;
  stunIcon: Phaser.GameObjects.Text;
}

interface InkCloud {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  blobs: Array<{ ox: number; oy: number; r: number }>;
}

interface BubbleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: number;
}

const DASH_COOLDOWN = 2.4;
const DASH_DURATION = 0.28;
const INK_COOLDOWN = 5.2;
const INK_DURATION = 4.6;
const MAX_LIVES = 3;

export class ReefScene extends Phaser.Scene {
  private audio!: AudioManager;
  private audioLoaded = false;
  private bgmStarted = false;
  private hud!: HudController;

  private screen: ScreenState = 'title';
  private levelIndex = 0;
  private level: LevelDef = LEVELS[0];
  private score = 0;
  private lives = MAX_LIVES;
  private stealthDetection = 0;

  private dashCooldown = 0;
  private inkCooldown = 0;
  private simTime = 0;
  private paused = false;

  // World layers
  private seabed!: Phaser.GameObjects.TileSprite;
  private currentGfx!: Phaser.GameObjects.Graphics;
  private visionGfx!: Phaser.GameObjects.Graphics;
  private inkGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private exitSprite!: Phaser.GameObjects.Image;
  private exitLabel!: Phaser.GameObjects.Text;

  // Entities
  private octopus!: OctopusEntity;
  private patches: PatchObj[] = [];
  private anchors: AnchorObj[] = [];
  private tasks: TaskObj[] = [];
  private scorpions: ScorpionObj[] = [];
  private eels: EelObj[] = [];
  private inkClouds: InkCloud[] = [];
  private bubbles: BubbleParticle[] = [];

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    ONE: Phaser.Input.Keyboard.Key;
    TWO: Phaser.Input.Keyboard.Key;
    THREE: Phaser.Input.Keyboard.Key;
    FOUR: Phaser.Input.Keyboard.Key;
  };
  private dragActive = false;
  private dragWorldX = 0;
  private dragWorldY = 0;
  private prevGamepadButtons = { a: false, b: false, x: false };

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ReefScene' });
  }

  public preload(): void {
    this.load.image('seabed', 'assets/backgrounds/reef_seabed.png');
    this.load.image('brain_coral', 'assets/sprites/brain_coral.png');
    this.load.image('staghorn_coral', 'assets/sprites/staghorn_coral.png');
    this.load.image('kelp_patch', 'assets/sprites/kelp_patch.png');
    this.load.image('anchor_rock', 'assets/sprites/anchor_rock.png');
    this.load.image('moray_eel', 'assets/sprites/moray_eel.png');
    this.load.image('scorpionfish', 'assets/sprites/scorpionfish.png');
    this.load.image('sunken_chest', 'assets/sprites/sunken_chest.png');
    this.load.image('glass_jar', 'assets/sprites/glass_jar.png');
    this.load.image('reef_portal', 'assets/sprites/reef_portal.png');
  }

  public create(): void {
    // Reset per-run flags cleanly
    this.paused = false;
    this.screen = 'title';
    this.levelIndex = 0;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.stealthDetection = 0;
    this.dashCooldown = 0;
    this.inkCooldown = 0;
    this.dragActive = false;
    this.dragWorldX = 0;
    this.dragWorldY = 0;

    // Initialize WebKit Audio once
    if (!this.audio) {
      this.audio = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.72,
        muteStorageKey: 'eight_arm_reef_shift_mute',
        defaultSfxMinGapMs: 45,
      });
      this.audio
        .load({
          bgm: 'assets/audio/reef_ambient.mp3',
          camo: 'assets/audio/sfx_camo.wav',
          dash: 'assets/audio/sfx_dash.wav',
          ink: 'assets/audio/sfx_ink.wav',
          tick: 'assets/audio/sfx_lock_tick.wav',
          done: 'assets/audio/sfx_task_done.wav',
          alert: 'assets/audio/sfx_eel_alert.wav',
          hurt: 'assets/audio/sfx_hurt.wav',
          victory: 'assets/audio/sfx_victory.wav',
          click: 'assets/audio/sfx_click.wav',
        })
        .then(() => {
          this.audioLoaded = true;
          if (this.screen === 'playing' && !this.bgmStarted) {
            this.startBgm();
          }
        })
        .catch(() => {});
    }

    // Ensure seamless repeat wrap on seabed
    const seabedTex = this.textures.get('seabed');
    const glTex = (seabedTex?.source?.[0] as any)?.glTexture;
    if (glTex) {
      glTex.wrapS = Phaser.Textures.WrapMode.REPEAT;
      glTex.wrapT = Phaser.Textures.WrapMode.REPEAT;
    }

    // Create HUD controller once
    if (!this.hud) {
      this.hud = new HudController({
        onStart: () => this.startGame(),
        onNextOrRestart: () => this.handleResultAction(),
        onRestartLevel: () => {
          this.playSfx('click');
          this.loadLevel(this.levelIndex, false);
        },
        onSelectCamo: (camo) => this.selectCamo(camo),
        onAutoCamo: () => this.autoMatchCamo(),
        onDash: () => this.triggerDash(),
        onInk: () => this.triggerInk(),
        onToggleMute: () => {
          this.unlockAudio();
          return this.audio.toggleMute();
        },
      });
    }

    // Setup keyboard input
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        SHIFT: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        ONE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        TWO: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        THREE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        FOUR: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
      };

      const enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      enterKey.on('down', () => {
        if (this.screen === 'title') this.startGame();
        else if (this.screen !== 'playing') this.handleResultAction();
      });

      this.keys.SPACE.on('down', () => {
        if (this.screen === 'title') this.startGame();
        else if (this.screen === 'playing') this.autoMatchCamo();
        else this.handleResultAction();
      });
      this.keys.SHIFT.on('down', () => {
        if (this.screen === 'playing') this.triggerDash();
      });
      this.keys.E.on('down', () => {
        if (this.screen === 'playing') this.triggerInk();
      });
      this.keys.ONE.on('down', () => {
        if (this.screen === 'playing') this.selectCamo('sand');
      });
      this.keys.TWO.on('down', () => {
        if (this.screen === 'playing') this.selectCamo('brain');
      });
      this.keys.THREE.on('down', () => {
        if (this.screen === 'playing') this.selectCamo('staghorn');
      });
      this.keys.FOUR.on('down', () => {
        if (this.screen === 'playing') this.selectCamo('kelp');
      });
    }

    // Pointer / Touch direct steering + right-click ink strike
    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.unlockAudio();
      if (this.screen !== 'playing') return;
      if (pointer.rightButtonDown()) {
        this.triggerInk();
        return;
      }
      this.dragActive = true;
      this.dragWorldX = pointer.worldX;
      this.dragWorldY = pointer.worldY;
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragActive || !pointer.isDown) return;
      this.dragWorldX = pointer.worldX;
      this.dragWorldY = pointer.worldY;
    });
    this.input.on('pointerup', () => {
      this.dragActive = false;
    });

    // Build initial world for live title background
    this.loadLevel(0, true);
    this.screen = 'title';

    // Responsive camera & resize listener
    this.resizeHandler = () => this.applyResponsiveLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });
    this.applyResponsiveLayout();

    // Register deterministic window.game handle
    const handle: GameHandle = {
      state: this.buildSnapshot(),
      sim: (seconds: number) => this.stepDeterministic(seconds),
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startGame(),
      setCamo: (camo: TerrainType) => this.selectCamo(camo),
      triggerDash: () => this.triggerDash(),
      triggerInk: () => this.triggerInk(),
      jumpToLevel: (idx: number) => {
        const clamped = Math.max(0, Math.min(LEVELS.length - 1, idx));
        this.levelIndex = clamped;
        this.screen = 'playing';
        this.loadLevel(clamped, false);
      },
    };
    window.game = handle;

    this.hud.sync(handle.state, DASH_COOLDOWN, INK_COOLDOWN);
  }

  private unlockAudio(): void {
    this.audio?.unlock();
    if (this.audioLoaded && !this.bgmStarted && this.screen === 'playing') {
      this.startBgm();
    }
  }

  private startBgm(): void {
    if (this.bgmStarted || !this.audioLoaded) return;
    this.bgmStarted = true;
    this.audio.playBgm('bgm', { loop: true, volume: 0.4, fadeMs: 600 });
  }

  private playSfx(key: string, opts?: { volume?: number; jitter?: number }): void {
    if (!this.audioLoaded) return;
    this.audio.playSfx(key, opts);
  }

  public startGame(): void {
    this.unlockAudio();
    this.playSfx('click');
    this.levelIndex = 0;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.screen = 'playing';
    this.startBgm();
    this.loadLevel(0, false);
    this.hud.showToast(`REEF 1: ${this.level.name.toUpperCase()} — Match coral & collect pearls!`, 2800);
  }

  private handleResultAction(): void {
    this.unlockAudio();
    this.playSfx('click');
    if (this.screen === 'stageclear') {
      this.levelIndex = Math.min(LEVELS.length - 1, this.levelIndex + 1);
      this.lives = Math.min(MAX_LIVES, this.lives + 1);
      this.screen = 'playing';
      this.loadLevel(this.levelIndex, false);
      this.hud.showToast(`REEF ${this.levelIndex + 1}: ${this.level.name.toUpperCase()}`, 2500);
    } else {
      // gameover or victory -> full restart
      this.startGame();
    }
  }

  private clearLevelObjects(): void {
    this.seabed?.destroy();
    this.currentGfx?.destroy();
    this.visionGfx?.destroy();
    this.inkGfx?.destroy();
    this.fxGfx?.destroy();
    this.exitSprite?.destroy();
    this.exitLabel?.destroy();
    this.octopus?.destroy();

    for (const p of this.patches) p.sprite.destroy();
    for (const a of this.anchors) a.sprite.destroy();
    for (const t of this.tasks) t.sprite.destroy();
    for (const s of this.scorpions) s.sprite.destroy();
    for (const e of this.eels) {
      e.sprite.destroy();
      e.stunIcon.destroy();
    }

    this.patches = [];
    this.anchors = [];
    this.tasks = [];
    this.scorpions = [];
    this.eels = [];
    this.inkClouds = [];
    this.bubbles = [];
  }

  private loadLevel(index: number, isTitlePreview: boolean): void {
    this.clearLevelObjects();
    this.levelIndex = index;
    this.level = LEVELS[index];
    this.stealthDetection = 0;
    this.dashCooldown = 0;
    this.inkCooldown = 0;
    this.dragActive = false;

    const { width, height } = this.level;

    // 1. Tileable sunlit seabed
    this.seabed = this.add
      .tileSprite(width / 2, height / 2, width, height, 'seabed')
      .setDepth(0);

    // 2. Ocean current ribbons graphics
    this.currentGfx = this.add.graphics().setDepth(4);

    // 3. Coral habitat camouflage patches
    for (let i = 0; i < this.level.patches.length; i++) {
      const def = this.level.patches[i];
      const texKey =
        def.type === 'brain'
          ? 'brain_coral'
          : def.type === 'staghorn'
            ? 'staghorn_coral'
            : 'kelp_patch';
      const baseScale = (def.radius * 2.05) / 256;
      const sprite = this.add
        .image(def.x, def.y, texKey)
        .setScale(baseScale)
        .setRotation(def.rotation ?? 0)
        .setDepth(8);
      this.patches.push({
        type: def.type,
        x: def.x,
        y: def.y,
        radius: def.radius,
        sprite,
        baseScale,
        phase: i * 1.3,
      });
    }

    // 4. Anchor rocks
    for (let i = 0; i < this.level.anchorRocks.length; i++) {
      const def = this.level.anchorRocks[i];
      const sprite = this.add
        .image(def.x, def.y, 'anchor_rock')
        .setScale((def.radius * 2.15) / 256)
        .setDepth(12);
      this.anchors.push({
        id: `anchor_${i}`,
        x: def.x,
        y: def.y,
        radius: def.radius,
        sprite,
      });
    }

    // 5. Reef Sanctuary Exit Portal
    this.exitSprite = this.add
      .image(this.level.exit.x, this.level.exit.y, 'reef_portal')
      .setScale(0.62)
      .setAlpha(0.55)
      .setDepth(14);
    this.exitLabel = this.add
      .text(this.level.exit.x, this.level.exit.y - 82, 'SANCTUARY (LOCKED)', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: '#9fd8e3',
        stroke: '#04202c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(35);

    // 6. Interactive Arm Tasks (Jars & Sunken Chests)
    for (const def of this.level.tasks) {
      const texKey = def.kind === 'jar' ? 'glass_jar' : 'sunken_chest';
      const sprite = this.add
        .image(def.x, def.y, texKey)
        .setScale(def.kind === 'jar' ? 0.3 : 0.34)
        .setDepth(16);
      this.tasks.push({
        id: def.id,
        kind: def.kind,
        x: def.x,
        y: def.y,
        duration: def.duration,
        progress: 0,
        completed: false,
        label: def.label,
        sprite,
        tickAccum: 0,
      });
    }

    // 7. Resting Scorpionfish hazards
    for (let i = 0; i < this.level.scorpionfish.length; i++) {
      const def = this.level.scorpionfish[i];
      const sprite = this.add
        .image(def.x, def.y, 'scorpionfish')
        .setScale(0.36)
        .setRotation(def.angle)
        .setDepth(18);
      this.scorpions.push({
        x: def.x,
        y: def.y,
        angle: def.angle,
        radius: 34,
        sprite,
        phase: i * 1.9,
      });
    }

    // 8. Eel vision cones layer
    this.visionGfx = this.add.graphics().setDepth(20);

    // 9. Hunting Moray Eels
    for (let i = 0; i < this.level.eels.length; i++) {
      const def = this.level.eels[i];
      const start = def.waypoints[0];
      const next = def.waypoints[1] ?? start;
      const angle = Math.atan2(next.y - start.y, next.x - start.x);
      const sprite = this.add
        .image(start.x, start.y, 'moray_eel')
        .setScale(0.42)
        .setRotation(angle)
        .setDepth(26);
      const stunIcon = this.add
        .text(start.x, start.y - 34, 'BLINDED!', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '14px',
          color: '#e5b8ff',
          stroke: '#1c0829',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setVisible(false)
        .setDepth(42);

      this.eels.push({
        x: start.x,
        y: start.y,
        angle,
        waypoints: def.waypoints,
        wpIndex: 1 % def.waypoints.length,
        baseSpeed: def.speed,
        visionRange: def.visionRange,
        visionHalfAngle: def.visionHalfAngle,
        state: 'patrol',
        alertTimer: 0,
        stunTimer: 0,
        lungeCooldown: 0,
        swimPhase: i * 2.1,
        sprite,
        stunIcon,
      });
    }

    // 10. Octopus Player
    const startX = isTitlePreview ? width * 0.45 : this.level.spawn.x;
    const startY = isTitlePreview ? height * 0.5 : this.level.spawn.y;
    this.octopus = new OctopusEntity(this, startX, startY);
    this.octopus.camo = this.getTerrainAt(startX, startY);

    // 11. Ink clouds & radial task/FX graphics
    this.inkGfx = this.add.graphics().setDepth(34);
    this.fxGfx = this.add.graphics().setDepth(38);

    // Camera bounds & follow
    this.cameras.main.setBounds(0, 0, width, height);
    this.cameras.main.centerOn(startX, startY);
    this.applyResponsiveLayout();
  }

  private applyResponsiveLayout(): void {
    const cam = this.cameras?.main;
    if (!cam) return;
    const w = this.scale.width;
    const h = this.scale.height;
    // Frame roughly ~1020 world units horizontally on desktop, smoothly zooming for phones
    const zoomX = w / 1060;
    const zoomY = h / 680;
    const zoom = Phaser.Math.Clamp(Math.min(zoomX, zoomY), 0.58, 1.15);
    cam.setZoom(zoom);
  }

  public selectCamo(camo: TerrainType): void {
    if (this.screen !== 'playing' || !this.octopus) return;
    this.unlockAudio();
    const changed = this.octopus.shiftCamo(camo);
    if (changed) {
      this.playSfx('camo', { volume: 0.72, jitter: 0.08 });
      this.spawnBubbles(this.octopus.x, this.octopus.y, 8, CAMO_PALETTES[camo].highlight);
    }
  }

  public autoMatchCamo(): void {
    if (this.screen !== 'playing' || !this.octopus) return;
    const underfoot = this.getTerrainAt(this.octopus.x, this.octopus.y);
    if (underfoot !== this.octopus.camo) {
      this.selectCamo(underfoot);
    } else {
      // Trigger a fresh papillae ripple even if already matched
      this.octopus.shiftProgress = 0;
      this.playSfx('camo', { volume: 0.45, jitter: 0.1 });
    }
  }

  public triggerDash(): void {
    if (this.screen !== 'playing' || !this.octopus || this.dashCooldown > 0) return;
    this.unlockAudio();
    this.dashCooldown = DASH_COOLDOWN;
    this.octopus.dashTimer = DASH_DURATION;

    const dir = this.octopus.facingAngle;
    this.octopus.vx = Math.cos(dir) * 560;
    this.octopus.vy = Math.sin(dir) * 560;
    this.playSfx('dash', { volume: 0.85, jitter: 0.06 });
    this.spawnBubbles(
      this.octopus.x - Math.cos(dir) * 20,
      this.octopus.y - Math.sin(dir) * 20,
      14,
      0x9bf6ff
    );
    navigator.vibrate?.(15);
  }

  public triggerInk(): void {
    if (this.screen !== 'playing' || !this.octopus || this.inkCooldown > 0) return;
    this.unlockAudio();
    this.inkCooldown = INK_COOLDOWN;

    const blobs: Array<{ ox: number; oy: number; r: number }> = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.3;
      const dist = i === 0 ? 0 : 22 + (i % 3) * 18;
      blobs.push({
        ox: Math.cos(a) * dist,
        oy: Math.sin(a) * dist,
        r: i === 0 ? 58 : 34 + (i % 3) * 12,
      });
    }

    this.inkClouds.push({
      x: this.octopus.x,
      y: this.octopus.y,
      radius: 26,
      maxRadius: 132,
      life: INK_DURATION,
      maxLife: INK_DURATION,
      blobs,
    });

    // Give a small recoil push forward away from the ink puff
    this.octopus.vx += Math.cos(this.octopus.facingAngle) * 165;
    this.octopus.vy += Math.sin(this.octopus.facingAngle) * 165;
    this.playSfx('ink', { volume: 0.9, jitter: 0.05 });
    this.cameras.main.shake(120, 0.004);
    navigator.vibrate?.(22);
  }

  private getTerrainAt(x: number, y: number): TerrainType {
    for (let i = this.patches.length - 1; i >= 0; i--) {
      const p = this.patches[i];
      if (Math.hypot(x - p.x, y - p.y) <= p.radius * 0.94) {
        return p.type;
      }
    }
    return 'sand';
  }

  private spawnBubbles(x: number, y: number, count: number, color = 0xb8f8ff): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 85;
      this.bubbles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 18,
        r: 2.5 + Math.random() * 4.5,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        color,
      });
    }
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private stepDeterministic(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    // Gentle organic sway on coral patches & scorpionfish
    for (const p of this.patches) {
      const sway = 1 + Math.sin(this.simTime * 1.6 + p.phase) * 0.025;
      p.sprite.setScale(p.baseScale * sway);
    }
    for (const s of this.scorpions) {
      const breathe = 0.36 * (1 + Math.sin(this.simTime * 2.8 + s.phase) * 0.035);
      s.sprite.setScale(breathe);
    }

    // Update cooldowns
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.inkCooldown > 0) this.inkCooldown = Math.max(0, this.inkCooldown - dt);

    if (this.screen === 'title') {
      this.stepTitleAutopilot(dt);
    } else if (this.screen === 'playing') {
      this.stepPlayer(dt);
      this.stepTasks(dt);
      this.stepHazardsAndExit(dt);
    }

    this.stepInkClouds(dt);
    this.stepEels(dt);
    this.stepBubbles(dt);

    // Smooth camera follow
    const cam = this.cameras.main;
    const targetX = this.octopus.x;
    const targetY = this.octopus.y;
    cam.scrollX += (targetX - cam.width / 2 - cam.scrollX) * Math.min(1, dt * 6);
    cam.scrollY += (targetY - cam.height / 2 - cam.scrollY) * Math.min(1, dt * 6);

    // Render layered procedural effects
    this.renderCurrents();
    this.renderEelVisions();
    this.renderInkClouds();
    this.renderTasksAndFX();

    const underfoot = this.getTerrainAt(this.octopus.x, this.octopus.y);
    const isMatched = this.octopus.camo === underfoot;
    const speed = Math.hypot(this.octopus.vx, this.octopus.vy);
    const stealthBoost = isMatched && speed < 65 ? 1 : 0;
    this.octopus.render(isMatched, stealthBoost);

    // Sync HUD + window.game.state
    const snapshot = this.buildSnapshot();
    if (window.game) {
      window.game.state = snapshot;
    }
    this.hud.sync(snapshot, DASH_COOLDOWN, INK_COOLDOWN);
  }

  private stepTitleAutopilot(dt: number): void {
    // Graceful figure-8 swim over the sunlit coral reef on the live title screen
    const cx = this.level.width * 0.48;
    const cy = this.level.height * 0.5;
    const tx = cx + Math.cos(this.simTime * 0.42) * 280;
    const ty = cy + Math.sin(this.simTime * 0.84) * 165;
    this.octopus.vx = (tx - this.octopus.x) * 2.2;
    this.octopus.vy = (ty - this.octopus.y) * 2.2;
    this.octopus.x += this.octopus.vx * dt;
    this.octopus.y += this.octopus.vy * dt;

    const underfoot = this.getTerrainAt(this.octopus.x, this.octopus.y);
    if (underfoot !== this.octopus.camo) {
      this.octopus.shiftCamo(underfoot);
    }

    this.octopus.assignArmTasks(this.anchors, [], this.patches);
    this.octopus.update(dt);
  }

  private stepPlayer(dt: number): void {
    let moveX = 0;
    let moveY = 0;

    if (this.cursors?.left.isDown || this.keys?.A.isDown) moveX -= 1;
    if (this.cursors?.right.isDown || this.keys?.D.isDown) moveX += 1;
    if (this.cursors?.up.isDown || this.keys?.W.isDown) moveY -= 1;
    if (this.cursors?.down.isDown || this.keys?.S.isDown) moveY += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    const pad = pads?.[0];
    if (pad) {
      const gx = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
      const gy = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
      if (gx !== 0 || gy !== 0) {
        moveX = gx;
        moveY = gy;
      }
      const btnA = Boolean(pad.buttons[0]?.pressed);
      const btnB = Boolean(pad.buttons[1]?.pressed || pad.buttons[5]?.pressed);
      const btnX = Boolean(pad.buttons[2]?.pressed || pad.buttons[4]?.pressed);
      if (btnA && !this.prevGamepadButtons.a) this.autoMatchCamo();
      if (btnB && !this.prevGamepadButtons.b) this.triggerDash();
      if (btnX && !this.prevGamepadButtons.x) this.triggerInk();
      this.prevGamepadButtons = { a: btnA, b: btnB, x: btnX };
    }

    // Pointer / Touch drag steering
    if (this.dragActive && moveX === 0 && moveY === 0) {
      const dx = this.dragWorldX - this.octopus.x;
      const dy = this.dragWorldY - this.octopus.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        const mag = Math.min(1, dist / 65);
        moveX = (dx / dist) * mag;
        moveY = (dy / dist) * mag;
      }
    }

    const inputLen = Math.hypot(moveX, moveY);
    if (inputLen > 1) {
      moveX /= inputLen;
      moveY /= inputLen;
    }

    // Base swimming speed (slightly slower when manipulating tasks, fast during jet dash)
    const maxSpeed = 232;
    if (this.octopus.dashTimer <= 0) {
      const targetVx = moveX * maxSpeed;
      const targetVy = moveY * maxSpeed;
      const accel = inputLen > 0.05 ? 9.5 : 7.5;
      this.octopus.vx += (targetVx - this.octopus.vx) * Math.min(1, dt * accel);
      this.octopus.vy += (targetVy - this.octopus.vy) * Math.min(1, dt * accel);
    } else {
      // Jet dash bubble trail
      if (Math.random() < 0.65) {
        this.spawnBubbles(this.octopus.x, this.octopus.y, 1, 0x9cf6ff);
      }
    }

    // Apply ocean currents (reduced by 88% when at least one arm is anchored on a rock!)
    let curVx = 0;
    let curVy = 0;
    for (const c of this.level.currents) {
      if (
        this.octopus.x >= c.x &&
        this.octopus.x <= c.x + c.width &&
        this.octopus.y >= c.y &&
        this.octopus.y <= c.y + c.height
      ) {
        curVx += c.vx;
        curVy += c.vy;
      }
    }
    const anchorResist = this.octopus.isAnchored ? 0.12 : 1.0;

    this.octopus.x += (this.octopus.vx + curVx * anchorResist) * dt;
    this.octopus.y += (this.octopus.vy + curVy * anchorResist) * dt;

    // Collide softly with anchor rock solid cores so octopus wraps around them rather than sitting inside
    for (const rock of this.anchors) {
      const dx = this.octopus.x - rock.x;
      const dy = this.octopus.y - rock.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      const minDist = rock.radius * 0.72 + this.octopus.mantleRadius;
      if (dist < minDist) {
        this.octopus.x = rock.x + (dx / dist) * minDist;
        this.octopus.y = rock.y + (dy / dist) * minDist;
      }
    }

    // Clamp to reef arena bounds
    const padBound = 46;
    this.octopus.x = Phaser.Math.Clamp(this.octopus.x, padBound, this.level.width - padBound);
    this.octopus.y = Phaser.Math.Clamp(this.octopus.y, padBound, this.level.height - padBound);

    // Assign 8 semi-autonomous arms to nearby tasks, anchor rocks, and coral
    const activeUnfinished = this.tasks
      .filter((t) => !t.completed)
      .map((t) => ({ id: t.id, x: t.x, y: t.y, radius: 34, kind: t.kind }));

    this.octopus.assignArmTasks(this.anchors, activeUnfinished, this.patches);
    this.octopus.update(dt);
  }

  private stepTasks(dt: number): void {
    let allDone = true;
    for (const task of this.tasks) {
      if (task.completed) continue;
      allDone = false;

      const armsOnTask = this.octopus.activeTaskArmCounts.get(task.id) ?? 0;
      if (armsOnTask > 0) {
        // More arms = faster unscrewing / lock-picking!
        const rate = 0.75 + armsOnTask * 0.35;
        task.progress = Math.min(task.duration, task.progress + dt * rate);
        task.tickAccum += dt * rate;

        // Visual feedback: jar spins while unscrewing, chest shakes gently while turning rusty lock
        if (task.kind === 'jar') {
          task.sprite.rotation += dt * 2.6;
        } else {
          task.sprite.x = task.x + Math.sin(this.simTime * 32) * 1.8;
        }

        if (task.tickAccum >= 0.42) {
          task.tickAccum = 0;
          this.playSfx('tick', { volume: 0.5, jitter: 0.14 });
        }

        if (task.progress >= task.duration) {
          task.completed = true;
          task.sprite.x = task.x;
          task.sprite.setAlpha(0.38).setTint(0x6fffe9);
          this.score += task.kind === 'chest' ? 350 : 250;
          this.playSfx('done', { volume: 0.85 });
          this.spawnBubbles(task.x, task.y, 18, 0xffd166);
          navigator.vibrate?.(20);

          const remaining = this.tasks.filter((t) => !t.completed).length;
          if (remaining === 0) {
            this.hud.showToast('ALL PEARLS COLLECTED! SWIM TO THE REEF SANCTUARY!', 3200);
          } else {
            this.hud.showToast(
              `${task.kind === 'jar' ? 'PEARL JAR OPENED!' : 'SUNKEN LOCK PICKED!'} (${remaining} left)`,
              2000
            );
          }
        }
      } else {
        task.sprite.x = task.x;
      }
    }

    // Update exit portal state
    const exitUnlocked = this.tasks.every((t) => t.completed);
    if (exitUnlocked) {
      this.exitSprite.setAlpha(1);
      this.exitSprite.rotation += dt * 0.7;
      this.exitLabel.setText('SANCTUARY OPEN!').setColor('#52f2e0');
    } else if (!allDone) {
      const doneCount = this.tasks.filter((t) => t.completed).length;
      this.exitLabel.setText(`SANCTUARY (${doneCount}/${this.tasks.length} PEARLS)`);
    }
  }

  private stepHazardsAndExit(dt: number): void {
    // 1. Resting Scorpionfish sting hazard
    if (this.octopus.invulnTimer <= 0) {
      for (const s of this.scorpions) {
        const d = Math.hypot(this.octopus.x - s.x, this.octopus.y - s.y);
        if (d < s.radius + this.octopus.mantleRadius * 0.72) {
          this.damagePlayer(s.x, s.y, 'STUNG BY A SCORPIONFISH!');
          break;
        }
      }
    }

    // 2. Exit Sanctuary check
    const exitUnlocked = this.tasks.every((t) => t.completed);
    if (exitUnlocked) {
      const distExit = Math.hypot(
        this.octopus.x - this.level.exit.x,
        this.octopus.y - this.level.exit.y
      );
      if (distExit < 64) {
        this.score += 500 + this.lives * 150;
        this.playSfx('victory', { volume: 0.9 });
        this.spawnBubbles(this.level.exit.x, this.level.exit.y, 24, 0x52f2e0);
        if (this.levelIndex + 1 < LEVELS.length) {
          this.screen = 'stageclear';
        } else {
          this.screen = 'victory';
        }
      }
    }
    void dt;
  }

  private damagePlayer(fromX: number, fromY: number, reason: string): void {
    if (this.octopus.invulnTimer > 0 || this.screen !== 'playing') return;
    this.lives = Math.max(0, this.lives - 1);
    this.octopus.invulnTimer = 1.6;
    this.octopus.hurtFlashTimer = 0.85;

    const ang = Math.atan2(this.octopus.y - fromY, this.octopus.x - fromX);
    this.octopus.vx = Math.cos(ang) * 320;
    this.octopus.vy = Math.sin(ang) * 320;

    this.playSfx('hurt', { volume: 0.9 });
    this.cameras.main.shake(180, 0.008);
    this.spawnBubbles(this.octopus.x, this.octopus.y, 12, 0xff5d8f);
    navigator.vibrate?.(40);

    if (this.lives <= 0) {
      this.screen = 'gameover';
    } else {
      this.hud.showToast(reason, 1800);
    }
  }

  private stepInkClouds(dt: number): void {
    for (let i = this.inkClouds.length - 1; i >= 0; i--) {
      const cloud = this.inkClouds[i];
      cloud.life -= dt;
      cloud.radius += (cloud.maxRadius - cloud.radius) * Math.min(1, dt * 6.5);
      if (cloud.life <= 0) {
        this.inkClouds.splice(i, 1);
      }
    }
  }

  private stepEels(dt: number): void {
    const underfoot = this.getTerrainAt(this.octopus.x, this.octopus.y);
    const isMatched = this.octopus.camo === underfoot;
    const playerSpeed = Math.hypot(this.octopus.vx, this.octopus.vy);
    let anySeeing = false;

    for (const eel of this.eels) {
      eel.swimPhase += dt * (eel.state === 'alert' ? 9.5 : 5.2);
      if (eel.lungeCooldown > 0) eel.lungeCooldown = Math.max(0, eel.lungeCooldown - dt);

      // Check if blinded by an active Ink Cloud
      for (const cloud of this.inkClouds) {
        if (Math.hypot(eel.x - cloud.x, eel.y - cloud.y) < cloud.radius + 26) {
          if (eel.state !== 'stunned') {
            this.score += 120;
            this.hud.showToast('MORAY EEL BLINDED BY INK!', 1600);
          }
          eel.state = 'stunned';
          eel.stunTimer = 4.0;
          eel.alertTimer = 0;
        }
      }

      if (eel.state === 'stunned') {
        eel.stunTimer -= dt;
        eel.angle += dt * 3.8;
        eel.sprite.setTint(0xa78bfa);
        eel.stunIcon.setVisible(true).setPosition(eel.x, eel.y - 36);
        if (eel.stunTimer <= 0) {
          eel.state = 'patrol';
          eel.sprite.clearTint();
          eel.stunIcon.setVisible(false);
        }
        eel.sprite.setPosition(eel.x, eel.y).setRotation(eel.angle);
        continue;
      }

      eel.stunIcon.setVisible(false);
      eel.sprite.clearTint();

      // Vision cone detection (only during active playing)
      if (this.screen === 'playing') {
        const dx = this.octopus.x - eel.x;
        const dy = this.octopus.y - eel.y;
        const dist = Math.hypot(dx, dy);
        const angleToPlayer = Math.atan2(dy, dx);
        let angleDiff = angleToPlayer - eel.angle;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

        const inCone = dist < eel.visionRange && Math.abs(angleDiff) < eel.visionHalfAngle;
        const tooClose = dist < 58 && (!isMatched || playerSpeed > 80);

        if (inCone || tooClose) {
          // Camouflage effectiveness:
          // Matched + slow/still => invisible!
          // Matched + fast swimming => moderate suspicion
          // Mismatched => instant rapid alert!
          let detectRate = 0;
          if (!isMatched) {
            detectRate = 1.65 + (1 - dist / eel.visionRange) * 1.4;
          } else if (playerSpeed > 95) {
            detectRate = 0.72;
          } else if (tooClose) {
            detectRate = 0.9;
          }

          if (detectRate > 0) {
            anySeeing = true;
            this.stealthDetection = Math.min(1, this.stealthDetection + detectRate * dt);
            if (this.stealthDetection >= 0.95 && eel.state !== 'alert') {
              eel.state = 'alert';
              eel.alertTimer = 3.4;
              this.playSfx('alert', { volume: 0.85 });
              this.hud.showToast('SPOTTED! JET DASH OR INK STRIKE!', 1700);
            }
          }
        }
      }

      // Movement AI
      let targetX: number;
      let targetY: number;
      let speed = eel.baseSpeed;

      if (eel.state === 'alert' && this.screen === 'playing') {
        targetX = this.octopus.x;
        targetY = this.octopus.y;
        speed = eel.baseSpeed * 1.68;
        eel.alertTimer -= dt;

        // If player re-camouflages cleanly far enough away, eel loses track sooner
        const distPlayer = Math.hypot(this.octopus.x - eel.x, this.octopus.y - eel.y);
        if (isMatched && playerSpeed < 45 && distPlayer > 175) {
          eel.alertTimer -= dt * 1.8;
        }

        if (eel.alertTimer <= 0) {
          eel.state = 'patrol';
        }
      } else {
        const wp = eel.waypoints[eel.wpIndex];
        targetX = wp.x;
        targetY = wp.y;
        if (Math.hypot(targetX - eel.x, targetY - eel.y) < 22) {
          eel.wpIndex = (eel.wpIndex + 1) % eel.waypoints.length;
        }
      }

      const desiredAngle = Math.atan2(targetY - eel.y, targetX - eel.x);
      let diff = desiredAngle - eel.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      eel.angle += diff * Math.min(1, dt * (eel.state === 'alert' ? 7.5 : 4.2));

      eel.x += Math.cos(eel.angle) * speed * dt;
      eel.y += Math.sin(eel.angle) * speed * dt;

      // Subtle swimming body undulation
      const wobble = Math.sin(eel.swimPhase) * 0.08;
      eel.sprite.setPosition(eel.x, eel.y).setRotation(eel.angle + wobble);

      // Bite collision on alerted eel
      if (this.screen === 'playing' && eel.state === 'alert' && eel.lungeCooldown <= 0) {
        const biteDist = Math.hypot(this.octopus.x - eel.x, this.octopus.y - eel.y);
        if (biteDist < 48) {
          eel.lungeCooldown = 1.5;
          eel.state = 'patrol';
          this.stealthDetection = 0.25;
          this.damagePlayer(eel.x, eel.y, 'BITTEN BY A MORAY EEL!');
        }
      }
    }

    if (!anySeeing && this.stealthDetection > 0) {
      this.stealthDetection = Math.max(0, this.stealthDetection - dt * 0.42);
    }
  }

  private stepBubbles(dt: number): void {
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.94;
      b.vy *= 0.94;
      b.life -= dt;
      if (b.life <= 0) this.bubbles.splice(i, 1);
    }
  }

  private renderCurrents(): void {
    const g = this.currentGfx;
    g.clear();
    for (const c of this.level.currents) {
      // Soft current lane tint
      g.fillStyle(0x48e5ff, 0.11);
      g.fillRoundedRect(c.x, c.y, c.width, c.height, 26);
      g.lineStyle(2, 0x72ece0, 0.28);
      g.strokeRoundedRect(c.x, c.y, c.width, c.height, 26);

      // Animated flowing streamlines
      const ang = Math.atan2(c.vy, c.vx);
      const speed = Math.hypot(c.vx, c.vy);
      const rows = 4;
      for (let r = 0; r < rows; r++) {
        const ry = c.y + ((r + 0.5) / rows) * c.height;
        const t = ((this.simTime * (speed * 0.008) + r * 0.37) % 1);
        const startX = c.vx >= 0 ? c.x + 18 + t * (c.width - 76) : c.x + c.width - 18 - t * (c.width - 76);
        const endX = startX + Math.cos(ang) * 44;
        const endY = ry + Math.sin(ang) * 44;
        g.lineStyle(3, 0x9bf6ff, 0.55 * Math.sin(t * Math.PI));
        g.beginPath();
        g.moveTo(startX, ry);
        g.lineTo(endX, endY);
        g.strokePath();
      }
    }
  }

  private renderEelVisions(): void {
    const g = this.visionGfx;
    g.clear();

    for (const eel of this.eels) {
      if (eel.state === 'stunned') continue;
      const isAlert = eel.state === 'alert';
      const fillCol = isAlert ? 0xff4d5a : this.stealthDetection > 0.35 ? 0xffd166 : 0x72f2d8;
      const alpha = isAlert ? 0.28 : 0.17;

      const startA = eel.angle - eel.visionHalfAngle;
      const endA = eel.angle + eel.visionHalfAngle;

      g.fillStyle(fillCol, alpha);
      g.beginPath();
      g.moveTo(eel.x, eel.y);
      g.arc(eel.x, eel.y, eel.visionRange, startA, endA, false);
      g.closePath();
      g.fillPath();

      g.lineStyle(2, fillCol, isAlert ? 0.72 : 0.38);
      g.beginPath();
      g.moveTo(eel.x, eel.y);
      g.arc(eel.x, eel.y, eel.visionRange, startA, endA, false);
      g.closePath();
      g.strokePath();
    }
  }

  private renderInkClouds(): void {
    const g = this.inkGfx;
    g.clear();
    for (const cloud of this.inkClouds) {
      const fade = Math.min(1, cloud.life / 1.2);
      const scale = cloud.radius / cloud.maxRadius;
      for (const blob of cloud.blobs) {
        g.fillStyle(0x160c29, 0.72 * fade);
        g.fillCircle(cloud.x + blob.ox * scale, cloud.y + blob.oy * scale, blob.r * scale);
      }
      g.lineStyle(2.5, 0x9d6bff, 0.45 * fade);
      g.strokeCircle(cloud.x, cloud.y, cloud.radius * 0.92);
    }
  }

  private renderTasksAndFX(): void {
    const g = this.fxGfx;
    g.clear();

    // 1. Subtle anchor aura when octopus is near a rock
    for (const rock of this.anchors) {
      const d = Math.hypot(this.octopus.x - rock.x, this.octopus.y - rock.y);
      if (d < rock.radius + 112 && this.screen === 'playing') {
        g.lineStyle(2.5, 0x52f2e0, 0.45 + Math.sin(this.simTime * 6) * 0.2);
        g.strokeCircle(rock.x, rock.y, rock.radius + 8);
      }
    }

    // 2. Radial progress indicators on interactive arm tasks
    for (const task of this.tasks) {
      if (task.completed) continue;
      const pct = task.progress / task.duration;
      const activeArms = this.octopus.activeTaskArmCounts.get(task.id) ?? 0;

      // Idle beacon ring so objectives stand out clearly
      const pulse = 42 + Math.sin(this.simTime * 4) * 4;
      g.lineStyle(2.5, 0xffd166, activeArms > 0 ? 0.9 : 0.48);
      g.strokeCircle(task.x, task.y, pulse);

      if (pct > 0 || activeArms > 0) {
        // Dark backing ring
        g.lineStyle(7, 0x052230, 0.85);
        g.strokeCircle(task.x, task.y, 48);
        // Active progress arc
        g.lineStyle(5, 0xffd166, 1);
        g.beginPath();
        g.arc(
          task.x,
          task.y,
          48,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * Math.max(0.04, pct),
          false
        );
        g.strokePath();
      }
    }

    // 3. Exit portal glow when unlocked
    if (this.tasks.every((t) => t.completed)) {
      const r = 68 + Math.sin(this.simTime * 5) * 8;
      g.lineStyle(4, 0x52f2e0, 0.85);
      g.strokeCircle(this.level.exit.x, this.level.exit.y, r);
    }

    // 3b. Subtle diegetic objective compass chevron near the octopus
    if (this.screen === 'playing') {
      let targetX = this.level.exit.x;
      let targetY = this.level.exit.y;
      let pointerCol = 0x52f2e0;
      const unfinished = this.tasks.filter((t) => !t.completed);
      if (unfinished.length > 0) {
        let bestD = Infinity;
        for (const t of unfinished) {
          const d = Math.hypot(t.x - this.octopus.x, t.y - this.octopus.y);
          if (d < bestD) {
            bestD = d;
            targetX = t.x;
            targetY = t.y;
          }
        }
        pointerCol = 0xffd166;
      }
      const distToTarget = Math.hypot(targetX - this.octopus.x, targetY - this.octopus.y);
      if (distToTarget > 175) {
        const ang = Math.atan2(targetY - this.octopus.y, targetX - this.octopus.x);
        const r = 56;
        const tipX = this.octopus.x + Math.cos(ang) * (r + 10);
        const tipY = this.octopus.y + Math.sin(ang) * (r + 10);
        const leftX = this.octopus.x + Math.cos(ang - 0.16) * r;
        const leftY = this.octopus.y + Math.sin(ang - 0.16) * r;
        const rightX = this.octopus.x + Math.cos(ang + 0.16) * r;
        const rightY = this.octopus.y + Math.sin(ang + 0.16) * r;
        g.fillStyle(pointerCol, 0.85);
        g.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY);
        g.lineStyle(1.5, 0x04202c, 0.9);
        g.strokeTriangle(tipX, tipY, leftX, leftY, rightX, rightY);
      }
    }

    // 4. Bubbles
    for (const b of this.bubbles) {
      const alpha = Math.max(0, b.life / b.maxLife);
      g.fillStyle(b.color, alpha * 0.72);
      g.fillCircle(b.x, b.y, b.r);
      g.lineStyle(1, 0xffffff, alpha * 0.8);
      g.strokeCircle(b.x, b.y, b.r);
    }
  }

  private buildSnapshot(): GameStateSnapshot {
    const underfoot = this.octopus
      ? this.getTerrainAt(this.octopus.x, this.octopus.y)
      : 'sand';
    const pearlsCollected = this.tasks.filter((t) => t.completed).length;
    const pearlsTotal = this.tasks.length;
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      maxLives: MAX_LIVES,
      levelIndex: this.levelIndex,
      levelName: this.level.name,
      totalLevels: LEVELS.length,
      pearlsCollected,
      pearlsTotal,
      exitUnlocked: pearlsTotal > 0 && pearlsCollected === pearlsTotal,
      camo: this.octopus?.camo ?? 'sand',
      underfootTerrain: underfoot,
      isCamoMatched: (this.octopus?.camo ?? 'sand') === underfoot,
      stealthDetection: Number(this.stealthDetection.toFixed(2)),
      dashCooldown: Number(this.dashCooldown.toFixed(2)),
      inkCooldown: Number(this.inkCooldown.toFixed(2)),
      player: {
        x: Math.round(this.octopus?.x ?? 0),
        y: Math.round(this.octopus?.y ?? 0),
        vx: Math.round(this.octopus?.vx ?? 0),
        vy: Math.round(this.octopus?.vy ?? 0),
        anchored: this.octopus?.isAnchored ?? false,
        activeTasks: this.octopus?.activeTaskArmCounts.size ?? 0,
      },
      eelsAlerted: this.eels.filter((e) => e.state === 'alert').length,
    };
  }
}

export { TERRAIN_ORDER };
