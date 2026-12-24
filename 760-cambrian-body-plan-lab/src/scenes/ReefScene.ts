import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  computeOrganismStats,
  EPOCHS,
  MILESTONE_TIME_SEC,
  WORLD_SIZE,
} from '../config';
import { drawCreaturePhaser } from '../creatureRenderer';
import { GameAudio } from '../audio';
import {
  BodyPlanConfig,
  GameScreen,
  HudSnapshot,
  OrganismStats,
  RunSummary,
  SaveData,
} from '../types';

type EnemyKind = 'prey_trilobite' | 'hunter_trilobite' | 'hallucigenia' | 'anomalocaris';

interface EnemyEntity {
  kind: EnemyKind;
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  baseSpeed: number;
  damage: number;
  aggroRange: number;
  confusedTimer: number;
  wanderTimer: number;
  wanderAngle: number;
  phase: number;
  baseScale: number;
  dizzyRing?: Phaser.GameObjects.Arc;
}

interface PickupEntity {
  kind: 'mat' | 'dna';
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  radius: number;
  phase: number;
  baseScale: number;
}

interface InkCloudZone {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  graphics: Phaser.GameObjects.Graphics;
}

interface ObstacleRock {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  radius: number;
}

interface FloatingNote {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
}

export interface ReefSceneEvents {
  hudUpdate: (snap: HudSnapshot) => void;
  epochBanner: (kicker: string, title: string, subtitle: string) => void;
  runEnded: (summary: RunSummary) => void;
  dnaBanked: (amount: number, score: number, survivalSec: number, epochIndex: number) => void;
}

export class ReefScene extends Phaser.Scene {
  public bus = new EventEmitter<ReefSceneEvents>();

  private audio!: GameAudio;
  private save!: SaveData;
  private stats!: OrganismStats;

  public screen: GameScreen = 'title';
  private paused = false;
  private endlessMode = false;

  // World visuals
  private seafloor!: Phaser.GameObjects.TileSprite;
  private causticGraphics!: Phaser.GameObjects.Graphics;
  private radarGraphics!: Phaser.GameObjects.Graphics;
  private obstacles: ObstacleRock[] = [];
  private ambientMotes: { x: number; y: number; r: number; vx: number; vy: number; alpha: number }[] = [];

  // Player state
  private playerContainer!: Phaser.GameObjects.Container;
  private playerGraphics!: Phaser.GameObjects.Graphics;
  public playerX = WORLD_SIZE / 2;
  public playerY = WORLD_SIZE / 2;
  public playerVx = 0;
  public playerVy = 0;
  private playerAngle = -Math.PI / 2; // Facing up initially
  private playerPhase = 0;
  public hp = 100;
  public energy = 100;
  public score = 0;
  public dnaRun = 0;
  public survivalSec = 0;
  public epochIndex = 0;
  private milestoneTriggered = false;

  private hurtFlash = 0;
  private invulnTimer = 0;
  private inkCooldownTimer = 0;
  public tucked = false;
  private tuckKeyHeld = false;
  private tuckToggled = false;
  private swishCooldown = 0;

  // Entities
  private enemies: EnemyEntity[] = [];
  private pickups: PickupEntity[] = [];
  private inkClouds: InkCloudZone[] = [];
  private floatNotes: FloatingNote[] = [];
  private spawnTimer = 0;
  private pickupTimer = 0;
  private hudEmitTimer = 0;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
  };
  private dragActive = false;
  private dragOriginX = 0;
  private dragOriginY = 0;
  private dragVecX = 0;
  private dragVecY = 0;
  private dragGraphics!: Phaser.GameObjects.Graphics;

  private onResizeBound!: () => void;

  constructor() {
    super({ key: 'ReefScene' });
  }

  public configure(audio: GameAudio, save: SaveData): void {
    this.audio = audio;
    this.save = save;
    this.stats = computeOrganismStats(save.equipped, save);
  }

  public syncSave(save: SaveData): void {
    this.save = save;
    this.stats = computeOrganismStats(save.equipped, save);
  }

  public preload(): void {
    this.load.image('cambrian_seafloor', 'assets/backgrounds/cambrian_seafloor.png');
    this.load.image('stromatolite_prop', 'assets/sprites/stromatolite_prop.png');
    this.load.image('trilobite', 'assets/sprites/trilobite.png');
    this.load.image('hallucigenia', 'assets/sprites/hallucigenia.png');
    this.load.image('anomalocaris', 'assets/sprites/anomalocaris.png');
    this.load.image('microbial_mat', 'assets/sprites/microbial_mat.png');
    this.load.image('fossil_shard', 'assets/sprites/fossil_shard.png');
  }

  public create(): void {
    this.cameras.main.setBounds(0, 0, WORLD_SIZE, WORLD_SIZE);
    this.cameras.main.setBackgroundColor('#06212a');

    // Seamless seafloor TileSprite
    this.seafloor = this.add
      .tileSprite(WORLD_SIZE / 2, WORLD_SIZE / 2, WORLD_SIZE, WORLD_SIZE, 'cambrian_seafloor')
      .setDepth(0);

    // Subtle geometric water caustics + floating plankton motes
    this.causticGraphics = this.add.graphics().setDepth(1);
    this.ambientMotes = [];
    for (let i = 0; i < 65; i++) {
      this.ambientMotes.push({
        x: Math.random() * WORLD_SIZE,
        y: Math.random() * WORLD_SIZE,
        r: 2 + Math.random() * 4,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 18,
        alpha: 0.14 + Math.random() * 0.22,
      });
    }

    // Stromatolite coral obstacles scattered across the reef
    this.buildReefObstacles();

    // Player organism container
    this.playerContainer = this.add.container(this.playerX, this.playerY).setDepth(20);
    this.playerGraphics = this.add.graphics();
    this.playerContainer.add(this.playerGraphics);

    // Screen-space radar & touch drag indicator
    this.radarGraphics = this.add.graphics().setScrollFactor(0).setDepth(40);
    this.dragGraphics = this.add.graphics().setScrollFactor(0).setDepth(41);

    // Keyboard setup
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        q: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        e: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      };

      this.input.keyboard.on('keydown-Q', () => {
        if (this.screen === 'playing' && !this.paused) this.triggerInkCloud();
      });
      this.input.keyboard.on('keydown-SPACE', () => {
        if (this.screen === 'playing' && !this.paused) this.triggerInkCloud();
      });
      this.input.keyboard.on('keydown-E', () => {
        if (this.screen === 'playing' && !this.paused) {
          this.tuckKeyHeld = true;
          this.updateTuckState();
        }
      });
      this.input.keyboard.on('keyup-E', () => {
        this.tuckKeyHeld = false;
        this.updateTuckState();
      });
      this.input.keyboard.on('keydown-SHIFT', () => {
        if (this.screen === 'playing' && !this.paused) {
          this.tuckKeyHeld = true;
          this.updateTuckState();
        }
      });
      this.input.keyboard.on('keyup-SHIFT', () => {
        this.tuckKeyHeld = false;
        this.updateTuckState();
      });
    }

    // Touch / pointer drag-anywhere steering
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio?.unlockAndStartBgm();
      if (this.screen !== 'playing' || this.paused) return;
      this.dragActive = true;
      this.dragOriginX = pointer.x;
      this.dragOriginY = pointer.y;
      this.dragVecX = 0;
      this.dragVecY = 0;
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragActive) return;
      const dx = pointer.x - this.dragOriginX;
      const dy = pointer.y - this.dragOriginY;
      const dist = Math.hypot(dx, dy);
      const maxR = 64;
      if (dist > 6) {
        const mag = Math.min(1, dist / maxR);
        this.dragVecX = (dx / dist) * mag;
        this.dragVecY = (dy / dist) * mag;
      } else {
        this.dragVecX = 0;
        this.dragVecY = 0;
      }
    });
    this.input.on('pointerup', () => {
      this.dragActive = false;
      this.dragVecX = 0;
      this.dragVecY = 0;
    });

    // Responsive camera layout
    this.onResizeBound = () => this.applyCameraLayout();
    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResizeBound);
    });

    this.cameras.main.startFollow(this.playerContainer, true, 0.12, 0.12);
    this.applyCameraLayout();

    // Populate live ambient demo reef immediately for Title / Lab backdrop
    this.seedAmbientReef();
  }

  private buildReefObstacles(): void {
    this.obstacles.forEach((o) => o.sprite.destroy());
    this.obstacles = [];

    const count = 18;
    const center = WORLD_SIZE / 2;
    for (let i = 0; i < count; i++) {
      // Deterministic pleasant ring + scatter layout keeping spawn center clear
      const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.25;
      const dist = 340 + (i % 3) * 290 + ((i * 73) % 140);
      const x = Phaser.Math.Clamp(center + Math.cos(angle) * dist, 160, WORLD_SIZE - 160);
      const y = Phaser.Math.Clamp(center + Math.sin(angle) * dist, 160, WORLD_SIZE - 160);
      const scale = 0.34 + (i % 4) * 0.08;
      const sprite = this.add
        .image(x, y, 'stromatolite_prop')
        .setScale(scale)
        .setRotation((i * 1.1) % (Math.PI * 2))
        .setDepth(5);
      // Soft shadow beneath reef mound
      this.obstacles.push({
        sprite,
        x,
        y,
        radius: 105 * scale,
      });
    }
  }

  private clearDynamicEntities(): void {
    this.enemies.forEach((e) => {
      e.sprite.destroy();
      e.dizzyRing?.destroy();
    });
    this.enemies = [];

    this.pickups.forEach((p) => p.sprite.destroy());
    this.pickups = [];

    this.inkClouds.forEach((c) => c.graphics.destroy());
    this.inkClouds = [];

    this.floatNotes.forEach((f) => f.text.destroy());
    this.floatNotes = [];
  }

  private seedAmbientReef(): void {
    this.clearDynamicEntities();
    this.playerX = WORLD_SIZE / 2;
    this.playerY = WORLD_SIZE / 2;
    this.playerContainer.setPosition(this.playerX, this.playerY);
    this.playerContainer.setVisible(this.screen === 'playing');

    for (let i = 0; i < 6; i++) this.spawnEnemy('prey_trilobite', true);
    for (let i = 0; i < 3; i++) this.spawnEnemy('hallucigenia', true);
    this.spawnEnemy('anomalocaris', true);
    for (let i = 0; i < 14; i++) this.spawnPickup('mat');
    for (let i = 0; i < 5; i++) this.spawnPickup('dna');
  }

  public setModeScreen(next: GameScreen): void {
    this.screen = next;
    if (next === 'title' || next === 'lab') {
      this.paused = false;
      this.playerContainer.setVisible(false);
      this.radarGraphics.clear();
      this.dragGraphics.clear();
      if (this.enemies.length === 0) {
        this.seedAmbientReef();
      }
    }
  }

  public startNewDive(): void {
    this.audio?.unlockAndStartBgm();
    this.stats = computeOrganismStats(this.save.equipped, this.save);
    this.screen = 'playing';
    this.paused = false;
    this.endlessMode = false;
    this.milestoneTriggered = false;

    this.clearDynamicEntities();

    this.playerX = WORLD_SIZE / 2;
    this.playerY = WORLD_SIZE / 2;
    this.playerVx = 0;
    this.playerVy = 0;
    this.playerAngle = -Math.PI / 2;
    this.playerPhase = 0;
    this.hp = this.stats.maxHp;
    this.energy = this.stats.maxEnergy;
    this.score = 0;
    this.dnaRun = 0;
    this.survivalSec = 0;
    this.epochIndex = 0;
    this.hurtFlash = 0;
    this.invulnTimer = 1.0;
    this.inkCooldownTimer = 0;
    this.tucked = false;
    this.tuckKeyHeld = false;
    this.tuckToggled = false;
    this.spawnTimer = 0.6;
    this.pickupTimer = 1.2;

    this.playerContainer.setVisible(true);
    this.playerContainer.setPosition(this.playerX, this.playerY);
    this.applyCameraLayout();

    // Initial reef population for Epoch I: Ediacaran Dawn
    for (let i = 0; i < 18; i++) this.spawnPickup('mat');
    for (let i = 0; i < 5; i++) this.spawnPickup('dna');
    for (let i = 0; i < 5; i++) this.spawnEnemy('prey_trilobite', false);
    for (let i = 0; i < 2; i++) this.spawnEnemy('hallucigenia', false);

    const ep = EPOCHS[0];
    this.bus.emit('epochBanner', 'EVOLUTIONARY EPOCH', ep.name, ep.subtitle);
    this.audio?.play('epoch', 0.65, 0.03);
    this.emitHud();
  }

  public continueEndless(): void {
    this.endlessMode = true;
    this.screen = 'playing';
    this.paused = false;
    this.hp = Math.min(this.stats.maxHp, this.hp + 35);
    this.energy = Math.min(this.stats.maxEnergy, this.energy + 40);
    this.bus.emit('epochBanner', 'ENDLESS EVOLUTION', 'Cambrian Apex Survival', 'Predator waves intensify indefinitely!');
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public triggerInkCloud(): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.inkCooldownTimer > 0) return;
    if (this.energy < this.stats.inkCost) {
      this.spawnFloatText(this.playerX, this.playerY - 26, 'LOW ENERGY!', '#f5b942');
      return;
    }

    this.energy = Math.max(0, this.energy - this.stats.inkCost);
    this.inkCooldownTimer = this.stats.inkCooldown;

    const g = this.add.graphics().setDepth(14);
    this.inkClouds.push({
      x: this.playerX,
      y: this.playerY,
      radius: 24,
      maxRadius: this.stats.inkRadius,
      life: this.stats.inkDuration,
      maxLife: this.stats.inkDuration,
      graphics: g,
    });

    // Small forward escape burst when Active Fins are equipped
    const boost = 140 + this.save.equipped.fins * 55;
    this.playerVx += Math.cos(this.playerAngle) * boost;
    this.playerVy += Math.sin(this.playerAngle) * boost;

    this.audio?.play('ink_cloud', 0.85, 0.08);
    this.spawnFloatText(this.playerX, this.playerY - 30, 'INK CLOUD!', '#c57bff');
    navigator.vibrate?.(18);
  }

  public toggleShellTuck(explicit?: boolean): void {
    if (this.screen !== 'playing' || this.paused) return;
    this.tuckToggled = explicit !== undefined ? explicit : !this.tuckToggled;
    this.updateTuckState();
  }

  private updateTuckState(): void {
    const next = this.tuckKeyHeld || this.tuckToggled;
    if (next !== this.tucked) {
      this.tucked = next;
      if (this.tucked) {
        this.audio?.play('shell_tuck', 0.82, 0.06);
        this.spawnFloatText(
          this.playerX,
          this.playerY - 28,
          this.stats.hasShell ? 'SHELL TUCK' : 'CROUCH',
          '#f5b942'
        );
        navigator.vibrate?.(12);
      }
    }
  }

  private applyCameraLayout(): void {
    if (!this.cameras?.main) return;
    const w = this.scale.width;
    const h = this.scale.height;
    const minDim = Math.min(w, h);
    const responsiveScale = Phaser.Math.Clamp(minDim / 680, 0.68, 1.15);
    const baseZoom = this.screen === 'playing' && this.stats ? this.stats.visionZoom : 0.9;
    this.cameras.main.setZoom(baseZoom * responsiveScale);
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  /**
   * Deterministic simulation step (also callable via window.game.sim(seconds)).
   */
  public stepSimulation(dt: number): void {
    if (this.paused) return;

    this.updateAmbientMotes(dt);

    if (this.screen !== 'playing') {
      // Gentle camera drift on Title / Lab backdrop
      this.playerPhase += dt;
      this.playerX = WORLD_SIZE / 2 + Math.cos(this.playerPhase * 0.22) * 260;
      this.playerY = WORLD_SIZE / 2 + Math.sin(this.playerPhase * 0.17) * 210;
      this.playerContainer.setPosition(this.playerX, this.playerY);
      this.updateEnemies(dt, true);
      this.updatePickups(dt, true);
      return;
    }

    this.survivalSec += dt;
    this.score += dt * (8 + this.epochIndex * 5);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * 3.5);
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.inkCooldownTimer = Math.max(0, this.inkCooldownTimer - dt);
    this.swishCooldown = Math.max(0, this.swishCooldown - dt);

    // Epoch progression
    this.checkEpochThresholds();

    // Player movement & energy economy
    this.updatePlayer(dt);

    // Ink clouds
    this.updateInkClouds(dt);

    // Enemies & spawning
    this.updateSpawners(dt);
    this.updateEnemies(dt, false);

    // Pickups
    this.updatePickups(dt, false);

    // Floating notes
    this.updateFloatNotes(dt);

    // Predator warning radar (boosted by Compound Eyes!)
    this.drawRadarAndTouchGuide();

    // Emit HUD at ~15 Hz
    this.hudEmitTimer -= dt;
    if (this.hudEmitTimer <= 0) {
      this.hudEmitTimer = 0.065;
      this.emitHud();
    }
  }

  private checkEpochThresholds(): void {
    for (let i = EPOCHS.length - 1; i >= 0; i--) {
      if (this.survivalSec >= EPOCHS[i].startTimeSec && i > this.epochIndex) {
        this.epochIndex = i;
        const ep = EPOCHS[i];
        if (ep.dnaBonus > 0) {
          this.dnaRun += ep.dnaBonus;
          this.score += ep.dnaBonus * 15;
          this.spawnFloatText(this.playerX, this.playerY - 38, `+${ep.dnaBonus} EPOCH DNA!`, '#c57bff');
        }
        this.bus.emit('epochBanner', 'EVOLUTIONARY EPOCH', ep.name, ep.subtitle);
        this.audio?.play('epoch', 0.85, 0.02);

        // Immediate signature wave spawn
        if (i === 1) {
          this.spawnEnemy('hunter_trilobite', false);
          this.spawnEnemy('hunter_trilobite', false);
        } else if (i === 2) {
          this.spawnEnemy('hallucigenia', false);
          this.spawnEnemy('hunter_trilobite', false);
        } else if (i === 3) {
          this.spawnEnemy('anomalocaris', false);
          this.cameras.main.shake(260, 0.008);
        }
        break;
      }
    }

    if (!this.milestoneTriggered && !this.endlessMode && this.survivalSec >= MILESTONE_TIME_SEC) {
      this.milestoneTriggered = true;
      this.dnaRun += 25;
      this.score += 500;
      this.finishRun(true);
    }
  }

  private getInputVector(): { ix: number; iy: number } {
    let ix = 0;
    let iy = 0;

    if (this.cursors) {
      if (this.cursors.left.isDown || this.keys.a.isDown) ix -= 1;
      if (this.cursors.right.isDown || this.keys.d.isDown) ix += 1;
      if (this.cursors.up.isDown || this.keys.w.isDown) iy -= 1;
      if (this.cursors.down.isDown || this.keys.s.isDown) iy += 1;
    }

    // Touch drag vector
    if (this.dragActive && (Math.abs(this.dragVecX) > 0.05 || Math.abs(this.dragVecY) > 0.05)) {
      ix += this.dragVecX;
      iy += this.dragVecY;
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (!pad) continue;
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.hypot(ax, ay) > 0.2) {
          ix += ax;
          iy += ay;
        }
        if (pad.buttons[0]?.pressed) this.triggerInkCloud();
        if (pad.buttons[1]?.pressed) {
          this.tuckKeyHeld = true;
          this.updateTuckState();
        }
      }
    }

    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    return { ix, iy };
  }

  private updatePlayer(dt: number): void {
    const { ix, iy } = this.getInputVector();
    const inputMag = Math.hypot(ix, iy);
    const exhausted = this.energy <= 0.5;
    const speedMult = this.tucked ? 0.14 : exhausted ? 0.52 : 1.0;
    const targetSpeed = this.stats.moveSpeed * speedMult;

    if (inputMag > 0.06) {
      const targetAngle = Math.atan2(iy, ix);
      const diff = Phaser.Math.Angle.Wrap(targetAngle - this.playerAngle);
      this.playerAngle += Phaser.Math.Clamp(diff, -this.stats.turnRate * dt, this.stats.turnRate * dt);

      const accel = 920;
      this.playerVx = Phaser.Math.Linear(this.playerVx, ix * targetSpeed, Math.min(1, accel * dt / Math.max(1, targetSpeed)));
      this.playerVy = Phaser.Math.Linear(this.playerVy, iy * targetSpeed, Math.min(1, accel * dt / Math.max(1, targetSpeed)));

      if (!this.tucked && this.save.equipped.fins > 0 && this.swishCooldown <= 0 && inputMag > 0.7) {
        this.swishCooldown = 0.65;
        this.audio?.play('fin_swish', 0.22, 0.14);
      }
    } else {
      const drag = this.tucked ? 0.82 : 0.91;
      const factor = Math.pow(drag, dt * 60);
      this.playerVx *= factor;
      this.playerVy *= factor;
    }

    this.playerX = Phaser.Math.Clamp(this.playerX + this.playerVx * dt, 48, WORLD_SIZE - 48);
    this.playerY = Phaser.Math.Clamp(this.playerY + this.playerVy * dt, 48, WORLD_SIZE - 48);

    // Resolve smooth circle collision against stromatolite coral mounds
    const playerR = 24;
    for (const obs of this.obstacles) {
      const dx = this.playerX - obs.x;
      const dy = this.playerY - obs.y;
      const dist = Math.hypot(dx, dy);
      const minDist = playerR + obs.radius;
      if (dist < minDist && dist > 0.001) {
        const push = minDist - dist;
        this.playerX += (dx / dist) * push;
        this.playerY += (dy / dist) * push;
      }
    }

    // Energy drain (tactical pacing)
    const speedRatio = Math.min(1, Math.hypot(this.playerVx, this.playerVy) / Math.max(1, this.stats.moveSpeed));
    const tuckDrain = this.tucked ? 2.4 : 0;
    const drain = (this.stats.passiveDrainPerSec + speedRatio * this.stats.moveDrainPerSec + tuckDrain) * dt;
    this.energy = Math.max(0, this.energy - drain);

    if (this.energy <= 0.1) {
      // Starvation ticks HP gently
      this.hp = Math.max(0, this.hp - 4.5 * dt);
      if (this.hp <= 0) {
        this.finishRun(false);
        return;
      }
    }

    // Animate & draw customizable organism
    this.playerPhase += dt * (1 + speedRatio * 1.4);
    this.playerContainer.setPosition(this.playerX, this.playerY);
    this.playerContainer.setRotation(this.playerAngle + Math.PI / 2);

    drawCreaturePhaser(this.playerGraphics, {
      plan: this.save.equipped,
      phase: this.playerPhase,
      speedRatio,
      tucked: this.tucked,
      hurtFlash: this.hurtFlash,
    });
  }

  private updateSpawners(dt: number): void {
    // Keep reef stocked with microbial mats and occasional DNA shards
    this.pickupTimer -= dt;
    if (this.pickupTimer <= 0) {
      this.pickupTimer = 1.6;
      const matCount = this.pickups.filter((p) => p.kind === 'mat').length;
      const dnaCount = this.pickups.filter((p) => p.kind === 'dna').length;
      if (matCount < 22) this.spawnPickup('mat');
      if (dnaCount < 7) this.spawnPickup('dna');
    }

    // Escalating predator-prey wave spawning by Epoch
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const maxEnemies = 9 + this.epochIndex * 4 + (this.endlessMode ? 5 : 0);
      this.spawnTimer = Math.max(1.4, 3.6 - this.epochIndex * 0.55);

      if (this.enemies.length < maxEnemies) {
        const roll = Math.random();
        if (this.epochIndex === 0) {
          this.spawnEnemy(roll < 0.7 ? 'prey_trilobite' : 'hallucigenia', false);
        } else if (this.epochIndex === 1) {
          if (roll < 0.35) this.spawnEnemy('prey_trilobite', false);
          else if (roll < 0.8) this.spawnEnemy('hunter_trilobite', false);
          else this.spawnEnemy('hallucigenia', false);
        } else if (this.epochIndex === 2) {
          if (roll < 0.22) this.spawnEnemy('prey_trilobite', false);
          else if (roll < 0.62) this.spawnEnemy('hunter_trilobite', false);
          else this.spawnEnemy('hallucigenia', false);
        } else {
          const anomCount = this.enemies.filter((e) => e.kind === 'anomalocaris').length;
          const maxAnom = this.endlessMode ? 4 : 2;
          if (anomCount < maxAnom && roll < 0.34) this.spawnEnemy('anomalocaris', false);
          else if (roll < 0.65) this.spawnEnemy('hunter_trilobite', false);
          else if (roll < 0.85) this.spawnEnemy('hallucigenia', false);
          else this.spawnEnemy('prey_trilobite', false);
        }
      }
    }
  }

  private findSafeSpawnPos(minDistFromPlayer: number): { x: number; y: number } {
    for (let attempt = 0; attempt < 20; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = minDistFromPlayer + Math.random() * 520;
      const x = Phaser.Math.Clamp(this.playerX + Math.cos(angle) * dist, 90, WORLD_SIZE - 90);
      const y = Phaser.Math.Clamp(this.playerY + Math.sin(angle) * dist, 90, WORLD_SIZE - 90);
      if (Math.hypot(x - this.playerX, y - this.playerY) >= minDistFromPlayer * 0.85) {
        return { x, y };
      }
    }
    return { x: 140, y: 140 };
  }

  private spawnEnemy(kind: EnemyKind, ambient: boolean): void {
    const pos = ambient
      ? { x: 180 + Math.random() * (WORLD_SIZE - 360), y: 180 + Math.random() * (WORLD_SIZE - 360) }
      : this.findSafeSpawnPos(440);

    let key = 'trilobite';
    let baseScale = 0.28;
    let radius = 24;
    let baseSpeed = 115;
    let damage = 0;
    let aggroRange = 280;
    let tint: number | null = null;

    if (kind === 'prey_trilobite') {
      key = 'trilobite';
      baseScale = 0.22;
      radius = 20;
      baseSpeed = 115;
      damage = 0;
      aggroRange = 220;
      tint = 0x7ff5ea;
    } else if (kind === 'hunter_trilobite') {
      key = 'trilobite';
      baseScale = 0.34;
      radius = 30;
      baseSpeed = 152 + this.epochIndex * 8;
      damage = 18;
      aggroRange = 390;
      tint = 0xff9b6a;
    } else if (kind === 'hallucigenia') {
      key = 'hallucigenia';
      baseScale = 0.34;
      radius = 28;
      baseSpeed = 88;
      damage = 22;
      aggroRange = 200;
    } else if (kind === 'anomalocaris') {
      key = 'anomalocaris';
      baseScale = 0.44;
      radius = 44;
      baseSpeed = 192;
      damage = 32;
      aggroRange = 540;
    }

    const sprite = this.add.image(pos.x, pos.y, key).setScale(baseScale).setDepth(kind === 'anomalocaris' ? 18 : 15);
    if (tint !== null) sprite.setTint(tint);

    this.enemies.push({
      kind,
      sprite,
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      angle: Math.random() * Math.PI * 2,
      radius,
      baseSpeed,
      damage,
      aggroRange,
      confusedTimer: 0,
      wanderTimer: 1 + Math.random() * 2,
      wanderAngle: Math.random() * Math.PI * 2,
      phase: Math.random() * 6,
      baseScale,
    });
  }

  private spawnPickup(kind: 'mat' | 'dna'): void {
    const x = 110 + Math.random() * (WORLD_SIZE - 220);
    const y = 110 + Math.random() * (WORLD_SIZE - 220);
    const key = kind === 'mat' ? 'microbial_mat' : 'fossil_shard';
    const baseScale = kind === 'mat' ? 0.22 : 0.2;
    const sprite = this.add.image(x, y, key).setScale(baseScale).setDepth(9);
    this.pickups.push({
      kind,
      sprite,
      x,
      y,
      radius: kind === 'mat' ? 25 : 22,
      phase: Math.random() * Math.PI * 2,
      baseScale,
    });
  }

  private updateEnemies(dt: number, ambient: boolean): void {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.phase += dt * 6;
      e.confusedTimer = Math.max(0, e.confusedTimer - dt);

      // Check Ink Cloud confusion
      for (const cloud of this.inkClouds) {
        if (Math.hypot(e.x - cloud.x, e.y - cloud.y) < cloud.radius + e.radius * 0.7) {
          e.confusedTimer = Math.max(e.confusedTimer, 2.2);
        }
      }

      const dx = this.playerX - e.x;
      const dy = this.playerY - e.y;
      const dist = Math.hypot(dx, dy);

      // Shell Tuck reduces predator detection range dramatically!
      const effectiveAggro = this.tucked ? e.aggroRange * 0.32 : e.aggroRange;

      let targetAngle = e.wanderAngle;
      let speed = e.baseSpeed * 0.65;

      if (e.confusedTimer > 0) {
        // Confused: spin & drift slowly away
        targetAngle = e.angle + 3.2 * dt;
        speed = e.baseSpeed * 0.32;
        if (!e.dizzyRing) {
          e.dizzyRing = this.add.circle(e.x, e.y, e.radius + 8).setStrokeStyle(2.5, 0xc57bff, 0.85).setDepth(19);
        }
        e.dizzyRing.setPosition(e.x, e.y);
        e.dizzyRing.setScale(0.9 + Math.sin(e.phase * 2) * 0.14);
      } else {
        if (e.dizzyRing) {
          e.dizzyRing.destroy();
          e.dizzyRing = undefined;
        }

        if (!ambient && e.kind === 'prey_trilobite' && dist < effectiveAggro) {
          // Flee from player
          targetAngle = Math.atan2(-dy, -dx);
          speed = e.baseSpeed * 1.05;
        } else if (
          !ambient &&
          (e.kind === 'hunter_trilobite' || e.kind === 'anomalocaris') &&
          dist < effectiveAggro
        ) {
          // Hunt player!
          targetAngle = Math.atan2(dy, dx);
          speed = e.baseSpeed * (e.kind === 'anomalocaris' ? 1.08 : 1.0);
        } else {
          // Wander smoothly
          e.wanderTimer -= dt;
          if (e.wanderTimer <= 0) {
            e.wanderTimer = 1.6 + Math.random() * 2.4;
            e.wanderAngle += (Math.random() - 0.5) * 2.0;
          }
          targetAngle = e.wanderAngle;
        }
      }

      // Steer away from world boundaries
      const margin = 120;
      if (e.x < margin) targetAngle = 0;
      else if (e.x > WORLD_SIZE - margin) targetAngle = Math.PI;
      else if (e.y < margin) targetAngle = Math.PI / 2;
      else if (e.y > WORLD_SIZE - margin) targetAngle = -Math.PI / 2;

      const diff = Phaser.Math.Angle.Wrap(targetAngle - e.angle);
      e.angle += Phaser.Math.Clamp(diff, -3.5 * dt, 3.5 * dt);

      e.vx = Math.cos(e.angle) * speed;
      e.vy = Math.sin(e.angle) * speed;
      e.x = Phaser.Math.Clamp(e.x + e.vx * dt, 50, WORLD_SIZE - 50);
      e.y = Phaser.Math.Clamp(e.y + e.vy * dt, 50, WORLD_SIZE - 50);

      // Push around stromatolites
      for (const obs of this.obstacles) {
        const odx = e.x - obs.x;
        const ody = e.y - obs.y;
        const od = Math.hypot(odx, ody);
        const minD = e.radius + obs.radius;
        if (od < minD && od > 0.01) {
          e.x += (odx / od) * (minD - od);
          e.y += (ody / od) * (minD - od);
          e.wanderAngle = Math.atan2(ody, odx);
        }
      }

      // Expressive swim undulation
      const undulate = Math.sin(e.phase) * 0.06;
      e.sprite.setPosition(e.x, e.y);
      e.sprite.setRotation(e.angle + Math.PI / 2 + undulate);
      e.sprite.setScale(e.baseScale * (1 + Math.sin(e.phase * 1.2) * 0.04), e.baseScale * (1 - Math.sin(e.phase * 1.2) * 0.04));

      // Player collision
      if (!ambient && dist < e.radius + 22) {
        if (e.kind === 'prey_trilobite') {
          // Catch prey for DNA + Energy + Score!
          this.energy = Math.min(this.stats.maxEnergy, this.energy + 24);
          this.dnaRun += 4;
          this.score += 120;
          this.audio?.play('dna_pickup', 0.8, 0.1);
          this.spawnFloatText(e.x, e.y - 16, '+4 DNA  +24 ENG', '#7bf1a8');
          e.sprite.destroy();
          e.dizzyRing?.destroy();
          this.enemies.splice(i, 1);
          continue;
        } else if (this.invulnTimer <= 0 && e.confusedTimer <= 0) {
          // Take damage (mitigated by Mineralized Shell and Shell Tuck!)
          const reduction = this.tucked
            ? this.stats.tuckDamageReduction
            : this.stats.armorReduction;
          const finalDmg = Math.max(2, Math.round(e.damage * (1 - reduction)));
          this.hp = Math.max(0, this.hp - finalDmg);
          this.invulnTimer = 0.72;
          this.hurtFlash = 1.0;

          // Knockback
          const kb = this.tucked ? 80 : 240;
          const nx = dist > 0.01 ? dx / dist : 1;
          const ny = dist > 0.01 ? dy / dist : 0;
          this.playerVx += nx * kb;
          this.playerVy += ny * kb;

          this.audio?.play(this.tucked ? 'shell_tuck' : 'hit', 0.85, 0.08);
          this.cameras.main.shake(this.tucked ? 90 : 180, this.tucked ? 0.003 : 0.008);
          this.spawnFloatText(
            this.playerX,
            this.playerY - 26,
            this.tucked ? `BLOCKED -${finalDmg}` : `-${finalDmg} HP`,
            this.tucked ? '#f5b942' : '#ff6b4a'
          );
          navigator.vibrate?.(this.tucked ? 10 : 28);

          if (this.hp <= 0) {
            this.finishRun(false);
            return;
          }
        }
      }
    }
  }

  private updatePickups(dt: number, ambient: boolean): void {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.phase += dt * 3.2;
      const pulse = 1 + Math.sin(p.phase) * 0.07;
      p.sprite.setScale(p.baseScale * pulse);
      if (p.kind === 'dna') {
        p.sprite.setRotation(Math.sin(p.phase * 0.7) * 0.25);
      }

      if (ambient) continue;

      const dist = Math.hypot(this.playerX - p.x, this.playerY - p.y);
      // Gentle magnetic pull when close
      const pullRange = 54 + this.save.equipped.eyes * 10;
      if (dist < pullRange && dist > 1) {
        p.x += ((this.playerX - p.x) / dist) * 180 * dt;
        p.y += ((this.playerY - p.y) / dist) * 180 * dt;
        p.sprite.setPosition(p.x, p.y);
      }

      if (dist < p.radius + 22) {
        if (p.kind === 'mat') {
          this.energy = Math.min(this.stats.maxEnergy, this.energy + 22);
          this.hp = Math.min(this.stats.maxHp, this.hp + 4);
          this.score += 35;
          this.audio?.play('graze', 0.65, 0.12);
          this.spawnFloatText(p.x, p.y - 14, '+22 ENG', '#7bf1a8');
        } else {
          this.dnaRun += 5;
          this.score += 100;
          this.audio?.play('dna_pickup', 0.8, 0.08);
          this.spawnFloatText(p.x, p.y - 14, '+5 DNA', '#c57bff');
        }
        p.sprite.destroy();
        this.pickups.splice(i, 1);
      }
    }
  }

  private updateInkClouds(dt: number): void {
    for (let i = this.inkClouds.length - 1; i >= 0; i--) {
      const c = this.inkClouds[i];
      c.life -= dt;
      if (c.life <= 0) {
        c.graphics.destroy();
        this.inkClouds.splice(i, 1);
        continue;
      }

      const progress = 1 - c.life / c.maxLife;
      c.radius = Phaser.Math.Linear(c.radius, c.maxRadius, Math.min(1, dt * 6));
      const alpha = progress < 0.75 ? 0.62 : 0.62 * ((1 - progress) / 0.25);

      c.graphics.clear();
      // Layered geometric murky ink polygons
      c.graphics.fillStyle(0x1b0f2e, alpha);
      c.graphics.fillCircle(c.x, c.y, c.radius);
      c.graphics.fillStyle(0x3a1c5e, alpha * 0.75);
      for (let k = 0; k < 5; k++) {
        const a = progress * 1.4 + (k * Math.PI * 2) / 5;
        const ox = Math.cos(a) * c.radius * 0.36;
        const oy = Math.sin(a) * c.radius * 0.36;
        c.graphics.fillCircle(c.x + ox, c.y + oy, c.radius * 0.45);
      }
      c.graphics.lineStyle(2, 0xc57bff, alpha * 0.7);
      c.graphics.strokeCircle(c.x, c.y, c.radius * 0.92);
    }
  }

  private updateAmbientMotes(dt: number): void {
    this.causticGraphics.clear();
    const cam = this.cameras.main;
    const view = cam.worldView;
    for (const m of this.ambientMotes) {
      m.x = (m.x + m.vx * dt + WORLD_SIZE) % WORLD_SIZE;
      m.y = (m.y + m.vy * dt + WORLD_SIZE) % WORLD_SIZE;
      if (m.x < view.x - 40 || m.x > view.right + 40 || m.y < view.y - 40 || m.y > view.bottom + 40) {
        continue;
      }
      this.causticGraphics.fillStyle(0x9cf7f0, m.alpha);
      this.causticGraphics.fillCircle(m.x, m.y, m.r);
    }
  }

  private drawRadarAndTouchGuide(): void {
    this.radarGraphics.clear();
    this.dragGraphics.clear();

    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w / 2;
    const cy = h / 2;
    const cam = this.cameras.main;

    // Draw early predator warning arrows at viewport edge (Compound Eyes boost range!)
    const radarRange = this.stats.radarRange;
    for (const e of this.enemies) {
      if (e.kind === 'prey_trilobite') continue;
      const dist = Math.hypot(e.x - this.playerX, e.y - this.playerY);
      if (dist > radarRange || dist < 120) continue;

      const screenX = (e.x - cam.scrollX) * cam.zoom;
      const screenY = (e.y - cam.scrollY) * cam.zoom;
      const onScreen = screenX > 30 && screenX < w - 30 && screenY > 30 && screenY < h - 30;
      if (onScreen) continue;

      const ang = Math.atan2(e.y - this.playerY, e.x - this.playerX);
      const padX = w * 0.43;
      const padY = h * 0.41;
      const ix = cx + Math.cos(ang) * padX;
      const iy = cy + Math.sin(ang) * padY;

      const color = e.kind === 'anomalocaris' ? 0xff453a : e.kind === 'hallucigenia' ? 0xff6bd6 : 0xf5b942;
      const sz = e.kind === 'anomalocaris' ? 12 : 9;

      this.radarGraphics.fillStyle(color, 0.9);
      this.radarGraphics.beginPath();
      this.radarGraphics.moveTo(ix + Math.cos(ang) * sz, iy + Math.sin(ang) * sz);
      this.radarGraphics.lineTo(ix + Math.cos(ang + 2.4) * sz, iy + Math.sin(ang + 2.4) * sz);
      this.radarGraphics.lineTo(ix + Math.cos(ang - 2.4) * sz, iy + Math.sin(ang - 2.4) * sz);
      this.radarGraphics.closePath();
      this.radarGraphics.fillPath();
    }

    // Touch drag visual ring
    if (this.dragActive) {
      this.dragGraphics.lineStyle(2, 0x48dbd4, 0.55);
      this.dragGraphics.strokeCircle(this.dragOriginX, this.dragOriginY, 44);
      this.dragGraphics.fillStyle(0x48dbd4, 0.45);
      this.dragGraphics.fillCircle(
        this.dragOriginX + this.dragVecX * 36,
        this.dragOriginY + this.dragVecY * 36,
        16
      );
    }
  }

  private spawnFloatText(x: number, y: number, msg: string, color: string): void {
    const text = this.add
      .text(x, y, msg, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#041a22',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(35);
    this.floatNotes.push({ text, vy: -42, life: 0.95 });
  }

  private updateFloatNotes(dt: number): void {
    for (let i = this.floatNotes.length - 1; i >= 0; i--) {
      const f = this.floatNotes[i];
      f.life -= dt;
      f.text.y += f.vy * dt;
      f.text.setAlpha(Math.max(0, f.life / 0.95));
      if (f.life <= 0) {
        f.text.destroy();
        this.floatNotes.splice(i, 1);
      }
    }
  }

  private emitHud(): void {
    const ep = EPOCHS[this.epochIndex] ?? EPOCHS[0];
    this.bus.emit('hudUpdate', {
      epochName: ep.name,
      epochIndex: this.epochIndex,
      survivalSec: this.survivalSec,
      hp: this.hp,
      maxHp: this.stats.maxHp,
      energy: this.energy,
      maxEnergy: this.stats.maxEnergy,
      dnaRun: this.dnaRun,
      score: this.score,
      inkCooldownRatio: this.stats.inkCooldown > 0 ? this.inkCooldownTimer / this.stats.inkCooldown : 0,
      inkReady: this.inkCooldownTimer <= 0 && this.energy >= this.stats.inkCost,
      tucked: this.tucked,
      hasShell: this.stats.hasShell,
    });
  }

  private finishRun(victory: boolean): void {
    this.screen = victory ? 'milestone' : 'gameover';
    this.paused = true;
    this.dragActive = false;
    this.radarGraphics.clear();
    this.dragGraphics.clear();

    const ep = EPOCHS[this.epochIndex] ?? EPOCHS[0];
    this.bus.emit('dnaBanked', this.dnaRun, Math.floor(this.score), this.survivalSec, this.epochIndex);
    this.bus.emit('runEnded', {
      victory,
      epochName: ep.name,
      survivalSec: this.survivalSec,
      dnaEarned: this.dnaRun,
      score: Math.floor(this.score),
      bestTimeSec: Math.max(this.save.bestTimeSec, this.survivalSec),
    });
  }

  public getDebugState() {
    const ep = EPOCHS[this.epochIndex] ?? EPOCHS[0];
    return {
      screen: this.screen,
      score: Math.floor(this.score),
      lives: this.hp > 0 ? 1 : 0,
      hp: Math.round(this.hp),
      maxHp: this.stats?.maxHp ?? 100,
      energy: Math.round(this.energy),
      maxEnergy: this.stats?.maxEnergy ?? 100,
      dnaBank: this.save?.dnaBank ?? 0,
      dnaRun: this.dnaRun,
      epochIndex: this.epochIndex,
      epochName: ep.name,
      survivalSec: Number(this.survivalSec.toFixed(2)),
      tucked: this.tucked,
      player: {
        x: Math.round(this.playerX),
        y: Math.round(this.playerY),
        vx: Math.round(this.playerVx),
        vy: Math.round(this.playerVy),
      },
      enemiesCount: this.enemies.length,
      equipped: { ...(this.save?.equipped ?? { eyes: 1, shell: 1, limbs: 1, fins: 1 }) } as BodyPlanConfig,
    };
  }
}
