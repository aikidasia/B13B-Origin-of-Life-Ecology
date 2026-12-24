import Phaser from 'phaser';
import type { SoundEngine } from '../audio';
import {
  CURIOSITY_CARDS,
  MUTATED_TRAP_CARDS,
  OUTRAGE_CARDS,
  ROUND_DURATION_SECONDS,
  getRoundConfig,
} from '../content';
import type {
  AlertCategory,
  CardTemplate,
  GameScreen,
  RunStats,
  UpgradeId,
  UpgradeLevels,
} from '../types';

interface AlertCardEntity {
  id: number;
  template: CardTemplate;
  category: AlertCategory;
  isDisguised: boolean;
  revealed: boolean;
  glitchTimer: number;
  container: Phaser.GameObjects.Container;
  bgGfx: Phaser.GameObjects.Graphics;
  icon: Phaser.GameObjects.Image;
  titleText: Phaser.GameObjects.Text;
  sourceText: Phaser.GameObjects.Text;
  beaconBadge: Phaser.GameObjects.Graphics;
  width: number;
  height: number;
  speed: number;
  laneOffsetY: number;
  resolved: boolean;
  dragStartY: number | null;
}

interface FloatingParticle {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
}

export interface FirewallSceneCallbacks {
  onScreenChange: (screen: GameScreen, stats: RunStats) => void;
  onStatsChange: (stats: RunStats) => void;
  onSaveRecords: (highScore: number, bestRound: number) => void;
  onReady: () => void;
}

export class FirewallScene extends Phaser.Scene {
  private soundEngine!: SoundEngine;
  private callbacks!: FirewallSceneCallbacks;

  // Screen & run state
  private screen: GameScreen = 'title';
  private paused = false;
  private stats!: RunStats;

  // Layout geometry (updated by layoutScene)
  private viewW = 1280;
  private viewH = 720;
  private trackY = 380;
  private trackHeight = 132;
  private gateX = 790;
  private coreX = 1100;
  private lampX = 1135;
  private lampY = 188;

  // Environment display objects
  private bgImage!: Phaser.GameObjects.Image;
  private ambientTint!: Phaser.GameObjects.Rectangle;
  private trackGfx!: Phaser.GameObjects.Graphics;
  private chevronOffset = 0;
  private gateSprite!: Phaser.GameObjects.Image;
  private gateScanGfx!: Phaser.GameObjects.Graphics;
  private targetReticleGfx!: Phaser.GameObjects.Graphics;
  private focusCoreSprite!: Phaser.GameObjects.Image;
  private auraGfx!: Phaser.GameObjects.Graphics;
  private auraOrbiters: Phaser.GameObjects.Image[] = [];
  private deskLampSprite!: Phaser.GameObjects.Image;
  private lampShelfGfx!: Phaser.GameObjects.Graphics;
  private lampConeGfx!: Phaser.GameObjects.Graphics;
  private lampGlowSprite!: Phaser.GameObjects.Image;
  private gateLabel!: Phaser.GameObjects.Text;
  private coreLabel!: Phaser.GameObjects.Text;
  private damageVignette!: Phaser.GameObjects.Rectangle;
  private shieldWaveGfx!: Phaser.GameObjects.Graphics;
  private autoBlockBeamGfx!: Phaser.GameObjects.Graphics;
  private ambientMotes: { img: Phaser.GameObjects.Image; speedY: number; phase: number; baseAlpha: number }[] = [];

  // Cards & simulation timers
  private cards: AlertCardEntity[] = [];
  private nextCardId = 1;
  private particles: FloatingParticle[] = [];
  private elapsedTime = 0;
  private roundElapsed = 0;
  private spawnTimer = 0.6;
  private surgeIndex = 0;
  private surgeRemainingCards = 0;
  private surgeSpawnTimer = 0;
  private autoBlockTimer = 5.0;
  private calmWindowTimer = 0;
  private lampAnxiousFlash = 0;
  private shieldWaveProgress = -1;
  private autoBlockBeamAlpha = 0;
  private autoBlockBeamTarget = { x: 0, y: 0 };
  private currentLampColor = new Phaser.Display.Color(66, 232, 216);
  private hudSyncAccumulator = 0;
  private gamepadPrev = { accept: false, block: false, shield: false };

  // Bound resize handler so we can clean up on shutdown
  private boundResizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'FirewallScene' });
  }

  configure(
    soundEngine: SoundEngine,
    callbacks: FirewallSceneCallbacks,
    initialRecords: { highScore: number; bestRound: number },
  ): void {
    this.soundEngine = soundEngine;
    this.callbacks = callbacks;
    this.stats = this.createFreshStats(initialRecords.highScore, initialRecords.bestRound);
  }

  private createFreshStats(highScore: number, bestRound: number): RunStats {
    const upgrades: UpgradeLevels = {
      deep_focus_booster: 0,
      curiosity_beacon: 0,
      smart_filter_autoblocker: 0,
    };
    return {
      score: 0,
      highScore,
      bestRound,
      round: 1,
      timeRemaining: ROUND_DURATION_SECONDS,
      focus: 85,
      maxFocus: 100,
      combo: 0,
      maxCombo: 0,
      shieldCharge: 100,
      trapsBlocked: 0,
      curiosityAccepted: 0,
      trapsMissed: 0,
      wrongBlocks: 0,
      surgeActive: false,
      mutationActive: false,
      upgrades,
    };
  }

  preload(): void {
    this.load.image('studio_bg', 'assets/backgrounds/studio_bg.png');
    this.load.image('desk_lamp', 'assets/sprites/desk_lamp.png');
    this.load.image('focus_core', 'assets/sprites/focus_core.png');
    this.load.image('firewall_gate', 'assets/sprites/firewall_gate.png');
    this.load.image('curiosity_icon', 'assets/sprites/curiosity_icon.png');
    this.load.image('outrage_icon', 'assets/sprites/outrage_icon.png');
  }

  create(): void {
    this.ensureProceduralTextures();
    this.cards = [];
    this.particles = [];
    this.auraOrbiters = [];
    this.ambientMotes = [];
    this.paused = false;

    // 1. Background
    this.bgImage = this.add.image(0, 0, 'studio_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.ambientTint = this.add
      .rectangle(0, 0, 1280, 720, 0x0b1528, 0.25)
      .setOrigin(0, 0)
      .setDepth(1);

    // 2. Soft floating background digital motes
    for (let i = 0; i < 18; i++) {
      const img = this.add
        .image(Math.random() * 1280, Math.random() * 720, 'spark_dot')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(2)
        .setScale(0.14 + Math.random() * 0.22);
      this.ambientMotes.push({
        img,
        speedY: 8 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: 0.16 + Math.random() * 0.22,
      });
    }

    // 3. Pulsing Neon Desk Lamp (volumetric cone behind, shelf, lamp sprite, glowing diffuser halo)
    this.lampConeGfx = this.add.graphics().setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
    this.lampShelfGfx = this.add.graphics().setDepth(4);
    this.lampGlowSprite = this.add
      .image(0, 0, 'soft_glow')
      .setDepth(4)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.deskLampSprite = this.add.image(0, 0, 'desk_lamp').setOrigin(0.5, 1).setDepth(5);

    // 4. Conveyor Track & Audit Zone
    this.trackGfx = this.add.graphics().setDepth(6);

    // 5. Focus Core & Floating Digital Auras
    this.auraGfx = this.add.graphics().setDepth(7);
    for (let i = 0; i < 6; i++) {
      const orb = this.add
        .image(0, 0, 'spark_dot')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(9)
        .setScale(0.32);
      this.auraOrbiters.push(orb);
    }
    this.focusCoreSprite = this.add.image(0, 0, 'focus_core').setOrigin(0.5, 0.5).setDepth(8);

    // 6. Firewall Gate (behind/over cards) & diegetic labels
    this.gateSprite = this.add.image(0, 0, 'firewall_gate').setOrigin(0.5, 0.5).setDepth(10);
    this.gateLabel = this.add
      .text(0, 0, 'FIREWALL GATE', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#8cf7e8',
        stroke: '#081020',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11);
    this.coreLabel = this.add
      .text(0, 0, 'FOCUS CORE', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#c8bfff',
        stroke: '#081020',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11);
    this.gateScanGfx = this.add.graphics().setDepth(22);
    this.targetReticleGfx = this.add.graphics().setDepth(23);
    this.autoBlockBeamGfx = this.add.graphics().setDepth(24);
    this.shieldWaveGfx = this.add.graphics().setDepth(25);

    // 7. Damage edge vignette flash
    this.damageVignette = this.add
      .rectangle(0, 0, 1280, 720, 0xff244c, 0)
      .setOrigin(0, 0)
      .setDepth(30);

    // Input setup: disable context menu so right-click cleanly blocks traps
    this.input.mouse?.disableContextMenu();
    this.bindKeyboardInputs();

    // Responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.boundResizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResizeHandler);

    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
        this.boundResizeHandler = undefined;
      }
    });

    this.callbacks.onReady();
    this.callbacks.onScreenChange('title', this.stats);
  }

  private ensureProceduralTextures(): void {
    if (!this.textures.exists('soft_glow')) {
      const size = 128;
      const canvasTex = this.textures.createCanvas('soft_glow', size, size);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.35, 'rgba(255,255,255,0.45)');
        grad.addColorStop(0.7, 'rgba(255,255,255,0.12)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        canvasTex.refresh();
      }
    }

    if (!this.textures.exists('spark_dot')) {
      const size = 32;
      const canvasTex = this.textures.createCanvas('spark_dot', size, size);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.45, 'rgba(255,255,255,0.75)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        canvasTex.refresh();
      }
    }
  }

  private bindKeyboardInputs(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-A', () => this.acceptLeadCard());
    kb.on('keydown-LEFT', () => this.acceptLeadCard());
    kb.on('keydown-W', () => this.acceptLeadCard());
    kb.on('keydown-UP', () => this.acceptLeadCard());

    kb.on('keydown-D', () => this.blockLeadCard());
    kb.on('keydown-RIGHT', () => this.blockLeadCard());
    kb.on('keydown-S', () => this.blockLeadCard());
    kb.on('keydown-DOWN', () => this.blockLeadCard());

    kb.on('keydown-SPACE', () => this.triggerFrictionShield());
    kb.on('keydown-ENTER', () => {
      if (this.screen === 'title' || this.screen === 'gameover') {
        this.startNewRun();
      }
    });
  }

  private layoutScene(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);

    // Cover background proportionally
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);
    this.ambientTint.setSize(this.viewW, this.viewH);
    this.damageVignette.setSize(this.viewW, this.viewH);

    const compact = this.viewH < 460 || this.viewW < 880;
    this.trackY = this.viewH * (compact ? 0.52 : 0.54);
    this.trackHeight = compact ? 104 : 138;
    this.gateX = this.viewW * (compact ? 0.62 : 0.64);
    this.coreX = this.viewW * (compact ? 0.87 : 0.86);

    // Desk lamp sits on the upper-right desk/shelf zone, clearly visible without colliding with HUD
    this.lampX = this.viewW * (compact ? 0.90 : 0.89);
    this.lampY = this.trackY - (compact ? 78 : 112);

    const lampScale = compact ? 0.38 : 0.54;
    this.deskLampSprite.setPosition(this.lampX, this.lampY).setScale(lampScale);
    this.lampGlowSprite
      .setPosition(this.lampX + 26 * lampScale, this.lampY - 196 * lampScale)
      .setScale(compact ? 1.7 : 2.5);

    // Sleek floating studio shelf beneath the desk lamp base
    this.lampShelfGfx.clear();
    const shelfW = compact ? 92 : 132;
    const shelfY = this.lampY - 4;
    this.lampShelfGfx.fillStyle(0x162238, 0.92);
    this.lampShelfGfx.fillRoundedRect(this.lampX - shelfW * 0.5, shelfY, shelfW, 8, 4);
    this.lampShelfGfx.lineStyle(1.5, 0x72f2e4, 0.55);
    this.lampShelfGfx.strokeRoundedRect(this.lampX - shelfW * 0.5, shelfY, shelfW, 8, 4);

    // Firewall gate arch centered on the track
    const gateScale = compact ? 0.56 : 0.78;
    this.gateSprite.setPosition(this.gateX, this.trackY + 4).setScale(gateScale);
    this.gateLabel.setPosition(this.gateX, this.trackY - this.trackHeight * 0.5 - (compact ? 22 : 34));

    // Focus Core orb centered at right end of track
    const coreScale = compact ? 0.44 : 0.62;
    this.focusCoreSprite.setPosition(this.coreX, this.trackY).setScale(coreScale);
    this.coreLabel.setPosition(this.coreX, this.trackY + this.trackHeight * 0.5 + (compact ? 20 : 28));
  }

  // --- Public API called by HUD / main.ts / window.game ---

  startNewRun(): void {
    this.soundEngine.unlockAndStartBgm();
    this.soundEngine.play('click');
    this.clearActiveCards();
    this.stats = this.createFreshStats(this.stats.highScore, this.stats.bestRound);
    this.screen = 'playing';
    this.paused = false;
    this.beginRound(1);
    this.callbacks.onScreenChange('playing', this.stats);
    this.callbacks.onStatsChange(this.stats);
  }

  chooseUpgrade(id: UpgradeId): void {
    if (this.screen !== 'upgrade') return;
    this.soundEngine.play('upgrade');
    this.stats.upgrades[id] += 1;
    // Restore a bit of Focus Energy as reward for surviving the round
    this.stats.focus = Math.min(this.stats.maxFocus, this.stats.focus + 22);
    this.stats.round += 1;
    this.screen = 'playing';
    this.beginRound(this.stats.round);
    this.callbacks.onScreenChange('playing', this.stats);
    this.callbacks.onStatsChange(this.stats);
  }

  private beginRound(roundNum: number): void {
    this.clearActiveCards();
    this.roundElapsed = 0;
    this.stats.timeRemaining = ROUND_DURATION_SECONDS;
    this.stats.surgeActive = false;
    this.stats.mutationActive = false;
    this.surgeIndex = 0;
    this.surgeRemainingCards = 0;
    this.surgeSpawnTimer = 0;
    this.spawnTimer = 0.55;
    this.autoBlockTimer = this.getAutoBlockInterval();
    this.calmWindowTimer = 0;

    // Spawn an immediate friendly Curiosity card so the track feels alive right away
    this.spawnCard('curiosity', false, false);
    this.spawnFloatingText(
      this.viewW * 0.42,
      this.trackY - 90,
      `ROUND ${roundNum} — FIREWALL ACTIVE`,
      '#72f2e4',
    );
  }

  private getAutoBlockInterval(): number {
    const lv = this.stats.upgrades.smart_filter_autoblocker;
    if (lv <= 0) return 999;
    return Math.max(1.8, 6.2 - (lv - 1) * 1.35);
  }

  pauseSim(): void {
    this.paused = true;
  }

  resumeSim(): void {
    this.paused = false;
  }

  sim(seconds: number): void {
    const steps = Math.max(1, Math.ceil(seconds * 60));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.stepSimulation(dt);
    }
  }

  getGameStateSnapshot() {
    return {
      screen: this.screen,
      score: this.stats.score,
      lives: Math.ceil(this.stats.focus),
      focus: Math.round(this.stats.focus),
      round: this.stats.round,
      combo: this.stats.combo,
      timeRemaining: Math.round(this.stats.timeRemaining * 10) / 10,
      shieldCharge: Math.round(this.stats.shieldCharge),
      activeCards: this.cards.filter((c) => !c.resolved).length,
      surgeActive: this.stats.surgeActive,
      mutationActive: this.stats.mutationActive,
      player: { x: Math.round(this.gateX), y: Math.round(this.trackY) },
    };
  }

  // --- Core Sorting Actions ---

  private getLeadCard(): AlertCardEntity | null {
    let best: AlertCardEntity | null = null;
    for (const c of this.cards) {
      if (c.resolved) continue;
      if (!best || c.container.x > best.container.x) {
        best = c;
      }
    }
    return best;
  }

  acceptLeadCard(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    const lead = this.getLeadCard();
    if (!lead) return false;
    this.resolveCard(lead, 'accept');
    return true;
  }

  blockLeadCard(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    const lead = this.getLeadCard();
    if (!lead) return false;
    this.resolveCard(lead, 'block');
    return true;
  }

  triggerFrictionShield(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (this.stats.shieldCharge < 100) return false;

    this.stats.shieldCharge = 0;
    this.shieldWaveProgress = 0;
    this.soundEngine.play('shield');
    if (navigator.vibrate) navigator.vibrate(25);

    let cleared = 0;
    for (const card of this.cards) {
      if (card.resolved) continue;
      if (card.category === 'outrage') {
        cleared++;
        this.resolveCard(card, 'block', true);
      } else {
        // Boost curiosity cards with a calm shimmer
        this.spawnBurst(card.container.x, card.container.y, 0x72f2e4, 6);
      }
    }

    this.spawnFloatingText(
      this.gateX,
      this.trackY - 88,
      cleared > 0 ? `FRICTION SHIELD! -${cleared} TRAPS` : 'FRICTION SHIELD PULSE!',
      '#c3b6ff',
    );
    this.callbacks.onStatsChange(this.stats);
    return true;
  }

  private resolveCard(
    card: AlertCardEntity,
    action: 'accept' | 'block',
    isAutomated = false,
  ): void {
    if (card.resolved) return;
    card.resolved = true;
    card.container.disableInteractive();

    const cx = card.container.x;
    const cy = card.container.y;

    if (action === 'accept') {
      if (card.category === 'curiosity') {
        // Correct accept!
        this.stats.combo += 1;
        this.stats.maxCombo = Math.max(this.stats.maxCombo, this.stats.combo);
        this.stats.curiosityAccepted += 1;
        const mult = 1 + Math.floor(this.stats.combo / 4);
        const pts = 120 * mult;
        this.stats.score += pts;
        const focusGain = 9 + this.stats.upgrades.deep_focus_booster * 4;
        this.stats.focus = Math.min(this.stats.maxFocus, this.stats.focus + focusGain);
        this.stats.shieldCharge = Math.min(100, this.stats.shieldCharge + 10);

        this.soundEngine.play('accept', {
          rate: Math.min(1.25, 0.96 + this.stats.combo * 0.015),
        });
        this.spawnBurst(cx, cy, 0x72f2e4, 10);
        this.spawnFloatingText(cx, cy - 36, `+${pts} • +${focusGain} FOCUS`, '#89f7c9');

        // Smooth arc upward into the Focus Core
        this.tweens.add({
          targets: card.container,
          x: this.coreX,
          y: this.trackY - 40,
          scaleX: 0.35,
          scaleY: 0.35,
          alpha: 0,
          duration: 320,
          ease: 'Cubic.easeInOut',
          onComplete: () => this.destroyCard(card),
        });
      } else {
        // Accepted an Outrage-Bait Trap!
        this.applyTrapDamage(cx, cy, 16, 'OUTRAGE ACCEPTED!');
        this.tweens.add({
          targets: card.container,
          x: this.coreX,
          y: this.trackY,
          scaleX: 1.15,
          scaleY: 1.15,
          alpha: 0,
          duration: 240,
          ease: 'Quad.easeIn',
          onComplete: () => this.destroyCard(card),
        });
      }
    } else {
      // Action === 'block'
      if (card.category === 'outrage') {
        // Correct block!
        this.stats.combo += 1;
        this.stats.maxCombo = Math.max(this.stats.maxCombo, this.stats.combo);
        this.stats.trapsBlocked += 1;
        const mult = 1 + Math.floor(this.stats.combo / 4);
        const pts = 110 * mult;
        this.stats.score += pts;
        if (!isAutomated) {
          this.stats.shieldCharge = Math.min(100, this.stats.shieldCharge + 14);
        }
        this.soundEngine.play('block', { jitter: 0.08 });
        if (navigator.vibrate) navigator.vibrate(12);
        this.spawnBurst(cx, cy, 0xff38a8, 12);
        this.spawnFloatingText(
          cx,
          cy - 34,
          isAutomated ? `AUTO-BLOCKED +${pts}` : `BLOCKED! +${pts}`,
          '#ff8ec8',
        );

        // Deflect downward and shatter
        this.tweens.add({
          targets: card.container,
          x: cx - 35,
          y: cy + 120,
          angle: 18,
          scaleX: 0.5,
          scaleY: 0.5,
          alpha: 0,
          duration: 280,
          ease: 'Cubic.easeIn',
          onComplete: () => this.destroyCard(card),
        });
      } else {
        // Accidentally blocked High-Signal Curiosity!
        this.stats.combo = 0;
        this.stats.wrongBlocks += 1;
        this.stats.focus = Math.max(0, this.stats.focus - 6);
        this.soundEngine.play('wrong_block');
        this.spawnBurst(cx, cy, 0xffb347, 7);
        this.spawnFloatingText(cx, cy - 34, 'MISSED SIGNAL -6', '#ffb347');

        this.tweens.add({
          targets: card.container,
          y: cy + 95,
          angle: -12,
          alpha: 0,
          duration: 260,
          ease: 'Quad.easeIn',
          onComplete: () => this.destroyCard(card),
        });
        this.checkBurnout();
      }
    }

    this.callbacks.onStatsChange(this.stats);
  }

  private applyTrapDamage(x: number, y: number, amount: number, label: string): void {
    this.stats.combo = 0;
    this.stats.trapsMissed += 1;
    this.stats.focus = Math.max(0, this.stats.focus - amount);
    this.lampAnxiousFlash = 1.0;

    this.soundEngine.play('trap_hit');
    if (navigator.vibrate) navigator.vibrate([25, 30, 25]);
    this.cameras.main.shake(180, 0.009);
    this.damageVignette.setAlpha(0.32);
    this.tweens.add({
      targets: this.damageVignette,
      alpha: 0,
      duration: 360,
      ease: 'Quad.easeOut',
    });

    this.spawnBurst(x, y, 0xff2e55, 16);
    this.spawnFloatingText(x, y - 42, `${label} -${amount}`, '#ff4d70');
    this.checkBurnout();
  }

  private checkBurnout(): void {
    if (this.stats.focus <= 0 && this.screen === 'playing') {
      this.stats.focus = 0;
      this.screen = 'gameover';
      this.updateRecords();
      this.clearActiveCards();
      this.callbacks.onStatsChange(this.stats);
      this.callbacks.onScreenChange('gameover', this.stats);
    }
  }

  private updateRecords(): void {
    const newHigh = Math.max(this.stats.highScore, this.stats.score);
    const newRound = Math.max(this.stats.bestRound, this.stats.round);
    if (newHigh !== this.stats.highScore || newRound !== this.stats.bestRound) {
      this.stats.highScore = newHigh;
      this.stats.bestRound = newRound;
      this.callbacks.onSaveRecords(newHigh, newRound);
    }
  }

  // --- Card Spawning & Rendering ---

  private spawnCard(
    forcedCategory?: AlertCategory,
    allowDisguise = true,
    isSurgeCard = false,
  ): void {
    const cfg = getRoundConfig(this.stats.round);
    const category: AlertCategory =
      forcedCategory ?? (Math.random() < cfg.outrageRatio ? 'outrage' : 'curiosity');

    let template: CardTemplate;
    let isDisguised = false;

    if (category === 'curiosity') {
      template = CURIOSITY_CARDS[Math.floor(Math.random() * CURIOSITY_CARDS.length)];
    } else if (
      allowDisguise &&
      this.stats.mutationActive &&
      Math.random() < cfg.mutationChance
    ) {
      template = MUTATED_TRAP_CARDS[Math.floor(Math.random() * MUTATED_TRAP_CARDS.length)];
      isDisguised = true;
    } else {
      template = OUTRAGE_CARDS[Math.floor(Math.random() * OUTRAGE_CARDS.length)];
    }

    const compact = this.viewH < 460 || this.viewW < 880;
    const cardW = compact ? 186 : 226;
    const cardH = compact ? 74 : 88;
    const laneOffsetY = (Math.random() - 0.5) * (compact ? 18 : 26);

    let spawnX = -cardW * 0.6;
    for (const existing of this.cards) {
      if (existing.resolved) continue;
      const minAllowed = existing.container.x - cardW - 22;
      if (minAllowed < spawnX) {
        spawnX = minAllowed;
      }
    }

    const container = this.add
      .container(spawnX, this.trackY + laneOffsetY)
      .setDepth(14);

    const bgGfx = this.add.graphics();
    const iconKey =
      category === 'curiosity' || isDisguised ? 'curiosity_icon' : 'outrage_icon';
    const icon = this.add
      .image(-cardW * 0.5 + (compact ? 26 : 32), 0, iconKey)
      .setScale(compact ? 0.15 : 0.19);

    const sourceLabel = isDisguised
      ? template.disguiseSource ?? 'FEED'
      : template.source;
    const titleLabel = isDisguised
      ? template.disguiseTitle ?? template.title
      : template.title;

    const textLeft = -cardW * 0.5 + (compact ? 50 : 62);
    const sourceText = this.add.text(textLeft, -cardH * 0.27, sourceLabel, {
      fontFamily: '"Space Mono", monospace',
      fontSize: compact ? '10px' : '11px',
      fontStyle: 'bold',
      color: category === 'curiosity' || isDisguised ? '#7ef3e4' : '#ff86a6',
    });

    const titleText = this.add.text(textLeft, -cardH * 0.04, titleLabel, {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: compact ? '13px' : '15px',
      fontStyle: 'bold',
      color: '#f4f8ff',
      wordWrap: { width: cardW - (compact ? 58 : 72) },
    });

    const beaconBadge = this.add.graphics();

    container.add([bgGfx, icon, sourceText, titleText, beaconBadge]);
    container.setSize(cardW, cardH);
    container.setInteractive({ useHandCursor: true });

    const speedScale = this.viewW / 1280;
    const speed = cfg.baseSpeed * speedScale * (isSurgeCard ? 1.32 : 1.0);

    const entity: AlertCardEntity = {
      id: this.nextCardId++,
      template,
      category,
      isDisguised,
      revealed: !isDisguised,
      glitchTimer: 0,
      container,
      bgGfx,
      icon,
      titleText,
      sourceText,
      beaconBadge,
      width: cardW,
      height: cardH,
      speed,
      laneOffsetY,
      resolved: false,
      dragStartY: null,
    };

    this.drawCardPlate(entity, false);

    // Direct pointer interaction: left-click accepts, right-click blocks, vertical swipe up/down
    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || entity.resolved) return;
      if (pointer.rightButtonDown()) {
        this.resolveCard(entity, 'block');
        return;
      }
      entity.dragStartY = pointer.y;
    });

    container.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || entity.resolved || entity.dragStartY === null) return;
      const dy = pointer.y - entity.dragStartY;
      entity.dragStartY = null;
      if (dy > 24) {
        this.resolveCard(entity, 'block');
      } else if (dy < -24) {
        this.resolveCard(entity, 'accept');
      } else {
        // Simple left-click / tap on the card routes it to Accept (or smartly lets Block button handle traps)
        this.resolveCard(entity, 'accept');
      }
    });

    this.cards.push(entity);
  }

  private drawCardPlate(card: AlertCardEntity, glitchFlash: boolean): void {
    const g = card.bgGfx;
    g.clear();
    const hw = card.width * 0.5;
    const hh = card.height * 0.5;
    const looksCalm = card.category === 'curiosity' || (card.isDisguised && !card.revealed);

    if (glitchFlash) {
      g.fillStyle(0x3a1030, 0.94);
      g.lineStyle(2.5, 0xff38a8, 1);
    } else if (looksCalm) {
      g.fillStyle(0x13283c, 0.92);
      g.lineStyle(2, 0x72f2e4, 0.9);
    } else {
      g.fillStyle(0x301122, 0.94);
      g.lineStyle(2.2, 0xff2e55, 0.95);
    }

    g.fillRoundedRect(-hw, -hh, card.width, card.height, 12);
    g.strokeRoundedRect(-hw, -hh, card.width, card.height, 12);

    // Subtle accent bar on left edge
    g.fillStyle(glitchFlash ? 0xff38a8 : looksCalm ? 0x89f7c9 : 0xff2e55, 0.95);
    g.fillRoundedRect(-hw + 3, -hh + 8, 4, card.height - 16, 2);

    // Curiosity Beacon verified badge (only on TRUE curiosity when upgrade is installed!)
    card.beaconBadge.clear();
    if (card.category === 'curiosity' && this.stats.upgrades.curiosity_beacon > 0) {
      const bx = hw - 14;
      const by = -hh + 14;
      card.beaconBadge.fillStyle(0x72f2e4, 0.95);
      card.beaconBadge.fillCircle(bx, by, 6);
      card.beaconBadge.lineStyle(1.5, 0xffffff, 0.9);
      card.beaconBadge.strokeCircle(bx, by, 9);
    }
  }

  private revealDisguisedCard(card: AlertCardEntity): void {
    if (card.revealed) return;
    card.revealed = true;
    card.icon.setTexture('outrage_icon');
    card.titleText.setText(card.template.title);
    card.sourceText.setText(card.template.source);
    card.sourceText.setColor('#ff7ca3');
    this.drawCardPlate(card, false);
    this.spawnBurst(card.container.x, card.container.y, 0xff38a8, 6);
  }

  private destroyCard(card: AlertCardEntity): void {
    const idx = this.cards.indexOf(card);
    if (idx >= 0) this.cards.splice(idx, 1);
    card.container.destroy();
  }

  private clearActiveCards(): void {
    for (const c of this.cards) {
      c.container.destroy();
    }
    this.cards = [];
  }

  // --- Main Update Loop ---

  override update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.pollHardwareGamepad();
    this.stepSimulation(dt);
  }

  private pollHardwareGamepad(): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const acceptNow = Boolean(pad.buttons[0]?.pressed || pad.buttons[14]?.pressed || (pad.axes[0] ?? 0) < -0.5);
    const blockNow = Boolean(pad.buttons[1]?.pressed || pad.buttons[15]?.pressed || (pad.axes[0] ?? 0) > 0.5);
    const shieldNow = Boolean(pad.buttons[2]?.pressed || pad.buttons[3]?.pressed);

    if (acceptNow && !this.gamepadPrev.accept) this.acceptLeadCard();
    if (blockNow && !this.gamepadPrev.block) this.blockLeadCard();
    if (shieldNow && !this.gamepadPrev.shield) this.triggerFrictionShield();

    this.gamepadPrev = { accept: acceptNow, block: blockNow, shield: shieldNow };
  }

  private stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    // Ambient motes float gently even on title screen
    this.updateAmbientMotes(dt);
    this.updateParticles(dt);

    if (this.screen === 'playing' && !this.paused) {
      this.updateGameplay(dt);
    }

    // Visual environment updates (live on title & gameplay)
    this.updateConveyorTrack(dt);
    this.updateDeskLamp(dt);
    this.updateFocusCoreAuras(dt);
    this.updateEffectsGraphics(dt);
  }

  private updateGameplay(dt: number): void {
    const cfg = getRoundConfig(this.stats.round);
    this.roundElapsed += dt;
    this.stats.timeRemaining = Math.max(0, ROUND_DURATION_SECONDS - this.roundElapsed);

    // Trigger Algorithm Mutation mid-round
    if (!this.stats.mutationActive && this.roundElapsed >= cfg.mutationStartSec) {
      this.stats.mutationActive = true;
      this.spawnFloatingText(
        this.viewW * 0.44,
        this.trackY - 102,
        'ALGORITHM MUTATION: WATCH FOR DISGUISED BAIT!',
        '#ff66c4',
      );
    }

    // Trigger Urgent Notification Surges
    if (
      this.surgeIndex < cfg.surgeTimes.length &&
      this.roundElapsed >= cfg.surgeTimes[this.surgeIndex]
    ) {
      this.surgeIndex++;
      this.stats.surgeActive = true;
      this.surgeRemainingCards = cfg.surgeCount;
      this.surgeSpawnTimer = 0.2;
      this.soundEngine.play('surge');
      this.spawnFloatingText(
        this.viewW * 0.44,
        this.trackY - 110,
        'URGENT NOTIFICATION SURGE!',
        '#ff4d70',
      );
    }

    // Spawn logic
    if (this.surgeRemainingCards > 0) {
      this.surgeSpawnTimer -= dt;
      if (this.surgeSpawnTimer <= 0) {
        this.surgeSpawnTimer = Math.max(0.36, 0.58 - this.stats.round * 0.04);
        this.surgeRemainingCards--;
        this.spawnCard(undefined, true, true);
        if (this.surgeRemainingCards === 0) {
          this.time.delayedCall(2200, () => {
            this.stats.surgeActive = false;
          });
        }
      }
    } else {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = cfg.spawnInterval * (0.85 + Math.random() * 0.3);
        this.spawnCard(undefined, true, false);
      }
    }

    // Passive Friction Shield recharge
    this.stats.shieldCharge = Math.min(100, this.stats.shieldCharge + dt * 5.2);

    // Passive Deep Focus Booster during calm windows (no traps near gate)
    const activeTraps = this.cards.filter((c) => !c.resolved && c.category === 'outrage');
    if (activeTraps.length === 0 && !this.stats.surgeActive) {
      this.calmWindowTimer += dt;
      const regen = 1.0 + this.stats.upgrades.deep_focus_booster * 3.5;
      this.stats.focus = Math.min(this.stats.maxFocus, this.stats.focus + regen * dt);
    } else {
      this.calmWindowTimer = 0;
    }

    // Smart Filter Auto-Blocker upgrade
    if (this.stats.upgrades.smart_filter_autoblocker > 0) {
      this.autoBlockTimer -= dt;
      if (this.autoBlockTimer <= 0 && activeTraps.length > 0) {
        // Target frontmost revealed (or approaching) outrage trap
        const target = activeTraps.reduce((a, b) =>
          a.container.x > b.container.x ? a : b,
        );
        if (target.container.x > this.viewW * 0.16) {
          this.autoBlockTimer = this.getAutoBlockInterval();
          this.autoBlockBeamAlpha = 1.0;
          this.autoBlockBeamTarget = { x: target.container.x, y: target.container.y };
          this.resolveCard(target, 'block', true);
        }
      }
    }

    // Advance cards along the conveyor track
    const revealThresholdX =
      this.stats.upgrades.curiosity_beacon > 0 ? this.viewW * 0.24 : this.viewW * 0.36;

    for (let i = this.cards.length - 1; i >= 0; i--) {
      const card = this.cards[i];
      if (card.resolved) continue;

      card.container.x += card.speed * dt;
      // Subtle floating wave
      card.container.y =
        this.trackY +
        card.laneOffsetY +
        Math.sin(this.elapsedTime * 3.2 + card.id) * 3.5;

      // Disguised Algorithm Mutation flicker & reveal
      if (card.isDisguised && !card.revealed) {
        if (card.container.x >= revealThresholdX) {
          this.revealDisguisedCard(card);
        } else if (card.container.x >= revealThresholdX * 0.55) {
          card.glitchTimer += dt;
          const glitch = Math.sin(card.glitchTimer * 36) > 0.72;
          this.drawCardPlate(card, glitch);
          card.container.x += glitch ? (Math.random() - 0.5) * 4 : 0;
        }
      } else if (card.category === 'outrage') {
        // Subtle anxious pulse on outrage traps
        const pulse = 1 + Math.sin(this.elapsedTime * 9 + card.id) * 0.025;
        card.container.setScale(pulse);
      }

      // Check arrival at Focus Core
      if (card.container.x >= this.coreX - 38) {
        card.resolved = true;
        if (card.category === 'curiosity') {
          // Naturally arrived high-signal curiosity gives standard calm credit
          this.stats.curiosityAccepted += 1;
          this.stats.score += 80;
          const gain = 6 + this.stats.upgrades.deep_focus_booster * 2;
          this.stats.focus = Math.min(this.stats.maxFocus, this.stats.focus + gain);
          this.soundEngine.play('accept', { rate: 0.92, volume: 0.65 });
          this.spawnBurst(this.coreX, this.trackY, 0x72f2e4, 8);
          this.spawnFloatingText(this.coreX - 24, this.trackY - 46, `+80 QUEUED`, '#72f2e4');
          this.destroyCard(card);
        } else {
          // Outrage trap slipped past the Firewall Gate!
          this.applyTrapDamage(this.coreX - 16, this.trackY, 18, 'TRAP BREACH!');
          this.destroyCard(card);
        }
      }
    }

    // Update dynamic lofi audio clarity
    this.soundEngine.updateAmbience(
      this.stats.focus / this.stats.maxFocus,
      activeTraps.length,
      this.stats.surgeActive,
    );

    // Check round completion
    if (this.stats.timeRemaining <= 0 && this.screen === 'playing') {
      this.screen = 'upgrade';
      this.stats.surgeActive = false;
      this.updateRecords();
      this.clearActiveCards();
      this.soundEngine.play('round_clear');
      this.callbacks.onStatsChange(this.stats);
      this.callbacks.onScreenChange('upgrade', this.stats);
      return;
    }

    // Periodic HUD sync (every ~80ms)
    this.hudSyncAccumulator += dt;
    if (this.hudSyncAccumulator >= 0.08) {
      this.hudSyncAccumulator = 0;
      this.callbacks.onStatsChange(this.stats);
    }
  }

  // --- Environment & VFX Rendering ---

  private updateConveyorTrack(dt: number): void {
    const g = this.trackGfx;
    g.clear();

    const speedMult = this.stats.surgeActive ? 2.4 : 1.0;
    this.chevronOffset = (this.chevronOffset + dt * 78 * speedMult) % 44;

    const topY = this.trackY - this.trackHeight * 0.5;
    const botY = this.trackY + this.trackHeight * 0.5;

    // Sleek conveyor belt glass surface
    g.fillStyle(0x0b1528, 0.72);
    g.fillRect(0, topY, this.coreX, this.trackHeight);

    // Top & bottom neon rails
    const railColor = this.stats.surgeActive ? 0xff2e55 : 0x5be3df;
    g.lineStyle(2.5, railColor, 0.78);
    g.lineBetween(0, topY, this.coreX, topY);
    g.lineBetween(0, botY, this.coreX, botY);

    // Scrolling directional chevrons
    g.lineStyle(2, railColor, 0.22);
    for (let x = -44 + this.chevronOffset; x < this.coreX - 40; x += 44) {
      g.beginPath();
      g.moveTo(x, this.trackY - 16);
      g.lineTo(x + 12, this.trackY);
      g.lineTo(x, this.trackY + 16);
      g.strokePath();
    }

    // Highlighted Audit Zone bracket around the Firewall Gate
    const zoneW = 148;
    g.fillStyle(0x72f2e4, 0.07);
    g.fillRoundedRect(
      this.gateX - zoneW * 0.5,
      topY - 8,
      zoneW,
      this.trackHeight + 16,
      12,
    );
    g.lineStyle(1.5, 0x72f2e4, 0.42);
    g.strokeRoundedRect(
      this.gateX - zoneW * 0.5,
      topY - 8,
      zoneW,
      this.trackHeight + 16,
      12,
    );

    // Live vertical optical scanner line inside Firewall Gate
    const scanG = this.gateScanGfx;
    scanG.clear();
    const scanPulse = 0.45 + 0.35 * Math.sin(this.elapsedTime * 6);
    scanG.lineStyle(2, this.stats.surgeActive ? 0xff38a8 : 0x72f2e4, scanPulse);
    scanG.lineBetween(this.gateX, topY - 4, this.gateX, botY + 4);

    // Targeting reticle around the frontmost lead card
    const retG = this.targetReticleGfx;
    retG.clear();
    const lead = this.screen === 'playing' ? this.getLeadCard() : null;
    if (lead) {
      const pad = 7 + Math.sin(this.elapsedTime * 10) * 2;
      const lx = lead.container.x - lead.width * 0.5 - pad;
      const ly = lead.container.y - lead.height * 0.5 - pad;
      const rw = lead.width + pad * 2;
      const rh = lead.height + pad * 2;
      const corner = 14;
      retG.lineStyle(2.5, 0xffffff, 0.9);
      // Top-left
      retG.lineBetween(lx, ly, lx + corner, ly);
      retG.lineBetween(lx, ly, lx, ly + corner);
      // Top-right
      retG.lineBetween(lx + rw, ly, lx + rw - corner, ly);
      retG.lineBetween(lx + rw, ly, lx + rw, ly + corner);
      // Bottom-left
      retG.lineBetween(lx, ly + rh, lx + corner, ly + rh);
      retG.lineBetween(lx, ly + rh, lx, ly + rh - corner);
      // Bottom-right
      retG.lineBetween(lx + rw, ly + rh, lx + rw - corner, ly + rh);
      retG.lineBetween(lx + rw, ly + rh, lx + rw, ly + rh - corner);
    }
  }

  private updateDeskLamp(dt: number): void {
    this.lampAnxiousFlash = Math.max(0, this.lampAnxiousFlash - dt * 1.9);

    // Compute focus factor (0 = anxious red, 1 = calm cyan-blue)
    const focusRatio =
      this.screen === 'title'
        ? 0.5 + 0.45 * Math.sin(this.elapsedTime * 0.7)
        : Math.max(0, Math.min(1, this.stats.focus / this.stats.maxFocus));

    const effectiveCalm = Math.max(
      0,
      focusRatio - (this.stats.surgeActive ? 0.35 : 0) - this.lampAnxiousFlash * 0.85,
    );

    // Target RGB: Anxious Red (255, 42, 84) -> Calm Blue-Teal (58, 224, 255)
    const targetR = Math.round(255 + (58 - 255) * effectiveCalm);
    const targetG = Math.round(42 + (224 - 42) * effectiveCalm);
    const targetB = Math.round(84 + (255 - 84) * effectiveCalm);

    const lerp = Math.min(1, dt * 4.5);
    this.currentLampColor.setTo(
      Math.round(this.currentLampColor.red + (targetR - this.currentLampColor.red) * lerp),
      Math.round(this.currentLampColor.green + (targetG - this.currentLampColor.green) * lerp),
      Math.round(this.currentLampColor.blue + (targetB - this.currentLampColor.blue) * lerp),
    );

    const hexColor = this.currentLampColor.color;
    const pulseRate = 2.4 + (1 - effectiveCalm) * 6.5;
    const pulse = 0.72 + 0.28 * Math.sin(this.elapsedTime * pulseRate);

    this.lampGlowSprite.setTint(hexColor).setAlpha(0.55 * pulse);

    // Volumetric soft light cone pouring down from the lamp shade
    const cone = this.lampConeGfx;
    cone.clear();
    const gx = this.lampGlowSprite.x;
    const gy = this.lampGlowSprite.y + 8;
    cone.fillStyle(hexColor, 0.14 * pulse);
    cone.beginPath();
    cone.moveTo(gx - 12, gy);
    cone.lineTo(gx + 12, gy);
    cone.lineTo(gx + 145, gy + 240);
    cone.lineTo(gx - 155, gy + 240);
    cone.closePath();
    cone.fillPath();

    // Subtle ambient tint shift across studio
    this.ambientTint.setFillStyle(hexColor, 0.06 + (1 - effectiveCalm) * 0.08);
  }

  private updateFocusCoreAuras(_dt: number): void {
    const focusRatio =
      this.screen === 'title'
        ? 0.85
        : Math.max(0.08, Math.min(1, this.stats.focus / this.stats.maxFocus));

    // Gentle hover bob for Focus Core
    const bobY = Math.sin(this.elapsedTime * 2.2) * 5;
    this.focusCoreSprite.y = this.trackY + bobY;

    // Color shifts from anxious neon red -> lavender -> calm cyan
    const auraColor =
      focusRatio > 0.6
        ? 0x72f2e4
        : focusRatio > 0.32
          ? 0xc3b6ff
          : 0xff2e55;

    const compact = this.viewH < 460 || this.viewW < 880;
    const baseRadius = (compact ? 42 : 58) * (0.65 + focusRatio * 0.65);

    const g = this.auraGfx;
    g.clear();

    // 3 concentric floating digital aura rings that resize with focus
    for (let ring = 0; ring < 3; ring++) {
      const r =
        baseRadius +
        ring * (compact ? 14 : 20) +
        Math.sin(this.elapsedTime * (2.2 + ring) + ring) * 3.5;
      const alpha = (0.48 - ring * 0.12) * (0.55 + focusRatio * 0.45);
      const segments = 6 + ring * 2;
      const rot = this.elapsedTime * (ring % 2 === 0 ? 0.55 : -0.42);

      g.lineStyle(ring === 0 ? 2.6 : 1.6, ring === 1 ? 0xc3b6ff : auraColor, alpha);
      for (let s = 0; s < segments; s++) {
        const a0 = rot + (s * Math.PI * 2) / segments;
        const a1 = a0 + (Math.PI * 1.25) / segments;
        g.beginPath();
        g.arc(this.coreX, this.focusCoreSprite.y, r, a0, a1);
        g.strokePath();
      }
    }

    // Orbiting digital energy motes around the Focus Core
    for (let i = 0; i < this.auraOrbiters.length; i++) {
      const orb = this.auraOrbiters[i];
      const angle = this.elapsedTime * (1.1 + (i % 2) * 0.45) + (i * Math.PI * 2) / this.auraOrbiters.length;
      const rx = baseRadius * (1.08 + (i % 3) * 0.18);
      const ry = rx * 0.62;
      orb.setPosition(
        this.coreX + Math.cos(angle) * rx,
        this.focusCoreSprite.y + Math.sin(angle) * ry,
      );
      orb.setTint(i % 2 === 0 ? auraColor : 0xc3b6ff);
      orb.setScale((compact ? 0.24 : 0.34) * (0.7 + focusRatio * 0.5));
      orb.setAlpha(0.55 + 0.35 * Math.sin(this.elapsedTime * 4 + i));
    }
  }

  private updateEffectsGraphics(dt: number): void {
    // Friction Shield expanding shockwave
    const sg = this.shieldWaveGfx;
    sg.clear();
    if (this.shieldWaveProgress >= 0) {
      this.shieldWaveProgress += dt * 2.2;
      if (this.shieldWaveProgress >= 1) {
        this.shieldWaveProgress = -1;
      } else {
        const p = this.shieldWaveProgress;
        const radius = 30 + p * this.viewW * 0.72;
        sg.lineStyle(5 * (1 - p), 0x72f2e4, (1 - p) * 0.9);
        sg.strokeCircle(this.gateX, this.trackY, radius);
        sg.lineStyle(2.5 * (1 - p), 0xc3b6ff, (1 - p) * 0.75);
        sg.strokeCircle(this.gateX, this.trackY, radius * 0.84);
      }
    }

    // Smart Filter Auto-Blocker beam
    const ag = this.autoBlockBeamGfx;
    ag.clear();
    if (this.autoBlockBeamAlpha > 0) {
      this.autoBlockBeamAlpha = Math.max(0, this.autoBlockBeamAlpha - dt * 3.8);
      ag.lineStyle(4, 0xc3b6ff, this.autoBlockBeamAlpha);
      ag.lineBetween(
        this.gateX,
        this.trackY - 46,
        this.autoBlockBeamTarget.x,
        this.autoBlockBeamTarget.y,
      );
      ag.lineStyle(2, 0xffffff, this.autoBlockBeamAlpha);
      ag.lineBetween(
        this.gateX,
        this.trackY - 46,
        this.autoBlockBeamTarget.x,
        this.autoBlockBeamTarget.y,
      );
    }
  }

  private updateAmbientMotes(dt: number): void {
    for (const m of this.ambientMotes) {
      m.img.y -= m.speedY * dt;
      m.img.x += Math.sin(this.elapsedTime * 0.9 + m.phase) * 8 * dt;
      if (m.img.y < -20) {
        m.img.y = this.viewH + 20;
        m.img.x = Math.random() * this.viewW;
      }
      m.img.setTint(this.currentLampColor.color);
      m.img.setAlpha(m.baseAlpha * (0.7 + 0.3 * Math.sin(this.elapsedTime * 2 + m.phase)));
    }
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 70 + Math.random() * 170;
      const sprite = this.add
        .image(x, y, 'spark_dot')
        .setTint(color)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(26);
      this.particles.push({
        sprite,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.25,
        startScale: 0.42 + Math.random() * 0.22,
        endScale: 0.04,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.sprite.destroy();
        this.particles.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.sprite.setScale(Phaser.Math.Linear(p.startScale, p.endScale, t));
      p.sprite.setAlpha(1 - t);
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color,
        stroke: '#070b18',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(28);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 780,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }
}
