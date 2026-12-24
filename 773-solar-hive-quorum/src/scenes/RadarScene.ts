import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  AMPLIFY_BOOST_DURATION,
  AMPLIFY_COOLDOWN,
  COLORS,
  POLARIZE_COOLDOWN,
  POLARIZE_DURATION,
  ROUNDS,
  computeQuality,
} from '../config';
import type { CavitySite, HudSnapshot, PlayPhase, ScreenState } from '../types';
import type { GameAudio } from '../audio';

interface ScoutAgent {
  sprite: Phaser.GameObjects.Image;
  cavityId: number;
  isRival: boolean;
  dancePhase: number;
  loopSide: number;
  speed: number;
  homeOffsetX: number;
  homeOffsetY: number;
}

interface WorkerFlyer {
  sprite: Phaser.GameObjects.Image;
  cavityId: number;
  progress: number; // 0..1 outbound, 1..2 inbound
  speed: number;
  arcOffset: number;
  active: boolean;
}

interface CavityVisual {
  container: Phaser.GameObjects.Container;
  hollow: Phaser.GameObjects.Image;
  badgeBg: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  statsText: Phaser.GameObjects.Text;
  quorumText: Phaser.GameObjects.Text;
}

interface PulseWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

interface WindStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export class RadarScene extends Phaser.Scene {
  public eventsBus = new EventEmitter();
  private audio!: GameAudio;

  // Screen & round state
  public screen: ScreenState = 'title';
  public phase: PlayPhase = 'voting';
  public roundIndex = 0;
  public score = 0;
  public bestScore = 0;
  public duskRemaining = 95;
  public swarmCohesion = 100;
  private isPaused = false;

  // Radar geometry (updated on resize)
  private cx = 640;
  private cy = 360;
  private radarRadius = 250;

  // Sun, storm & polarization
  private sunAngle = -Math.PI * 0.35;
  private solarDriftPhase = 0;
  private stormTimer = 0;
  private stormActive = false;
  private stormRemaining = 0;
  private polarizeTimer = 0;
  private polarizeCooldown = 0;
  private amplifyCooldown = 0;
  private splitActive = false;
  private splitAlertPlayed = false;

  // Decoder reticle
  private reticleAngle = 0.4;
  private reticleRadiusNorm = 0.55;
  private pointerActive = false;
  private pointerWorldX = 640;
  private pointerWorldY = 360;

  // Entities
  private cavities: CavitySite[] = [];
  private cavityVisuals: Map<number, CavityVisual> = new Map();
  private scouts: ScoutAgent[] = [];
  private workers: WorkerFlyer[] = [];
  private waves: PulseWave[] = [];
  private windStreaks: WindStreak[] = [];

  // Queen & landing state
  private winningCavityId = -1;
  private queenSprite!: Phaser.GameObjects.Image;
  private queenX = 640;
  private queenY = 360;
  private queenVx = 0;
  private queenVy = 0;
  private escortBees: Array<{ sprite: Phaser.GameObjects.Image; ox: number; oy: number; phase: number }> = [];
  private windAngle = 0;

  // Display layers
  private bgTile!: Phaser.GameObjects.TileSprite;
  private vignetteGfx!: Phaser.GameObjects.Graphics;
  private radarGfx!: Phaser.GameObjects.Graphics;
  private vectorGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;
  private sunSprite!: Phaser.GameObjects.Image;
  private ringLabels: Phaser.GameObjects.Text[] = [];
  private reticleReadout!: Phaser.GameObjects.Text;

  // Input keys
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyP?: Phaser.Input.Keyboard.Key;

  // HUD throttle
  private hudEmitAccum = 0;
  private buzzSfxAccum = 0;
  private elapsedTime = 0;

  constructor() {
    super('RadarScene');
  }

  public bindAudio(audio: GameAudio): void {
    this.audio = audio;
  }

  public setBestScore(best: number): void {
    this.bestScore = Math.max(this.bestScore, best);
  }

  preload(): void {
    this.load.image('bg_honeycomb', 'assets/bg_honeycomb.png');
    this.load.image('bee_scout', 'assets/bee_scout.png');
    this.load.image('bee_rival', 'assets/bee_rival.png');
    this.load.image('bee_queen', 'assets/bee_queen.png');
    this.load.image('cavity_hollow', 'assets/cavity_hollow.png');
    this.load.image('sun_emblem', 'assets/sun_emblem.png');
  }

  create(): void {
    // Reset singleton scene state cleanly
    this.cavityVisuals.clear();
    this.scouts = [];
    this.workers = [];
    this.waves = [];
    this.windStreaks = [];
    this.escortBees = [];
    this.ringLabels = [];
    this.reticleAngle = 0.4;
    this.reticleRadiusNorm = 0.55;
    this.pointerActive = false;

    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Tileable honeycomb background
    this.bgTile = this.add.tileSprite(0, 0, w, h, 'bg_honeycomb').setOrigin(0, 0);
    this.bgTile.setTint(0x7a5c36);
    this.bgTile.setTileScale(0.32, 0.32);

    // 2. Layered Graphics
    this.vignetteGfx = this.add.graphics();
    this.radarGfx = this.add.graphics();
    this.vectorGfx = this.add.graphics();

    // 3. Distance ring labels (200m, 400m, 600m, 800m)
    const distances = ['200m', '400m', '600m', '800m'];
    for (let i = 0; i < distances.length; i++) {
      const txt = this.add.text(0, 0, distances[i], {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#c9a769',
        fontStyle: 'bold',
      }).setOrigin(0.5, 1).setAlpha(0.75);
      this.ringLabels.push(txt);
    }

    // 4. Sun emblem on perimeter
    this.sunSprite = this.add.image(0, 0, 'sun_emblem').setScale(0.24).setDepth(12);

    // 5. Queen bee (hidden until landing phase)
    this.queenSprite = this.add.image(0, 0, 'bee_queen').setScale(0.22).setDepth(25).setVisible(false);

    // Escort bees for landing phase
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const dist = 20 + (i % 3) * 14;
      const sp = this.add.image(0, 0, 'bee_scout').setScale(0.105).setDepth(24).setVisible(false);
      this.escortBees.push({
        sprite: sp,
        ox: Math.cos(ang) * dist,
        oy: Math.sin(ang) * dist,
        phase: i * 0.7,
      });
    }

    // 6. Overlay graphics (reticle, waves, wind, storm clouds)
    this.overlayGfx = this.add.graphics().setDepth(30);

    // 7. Reticle telemetry readout
    this.reticleReadout = this.add.text(0, 0, '', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ffe07d',
      backgroundColor: '#140f0acc',
      padding: { x: 6, y: 3 },
    }).setOrigin(0.5, 1).setDepth(35).setVisible(false);

    // 8. Input bindings
    this.setupInput();

    // 9. Layout & resize listener
    this.updateLayout(w, h);
    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // 10. Setup animated title-screen preview round
    this.setupRound(0, true);
    this.screen = 'title';
    this.emitHud();
    this.eventsBus.emit('ready');
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.updateLayout(gameSize.width, gameSize.height);
  }

  private updateLayout(w: number, h: number): void {
    this.cx = w * 0.5;
    // Leave clean safe margins for top HUD + banner and bottom action dock
    const topSafe = h < 450 ? 90 : 112;
    const bottomSafe = h < 450 ? 48 : 68;
    const availH = Math.max(160, h - topSafe - bottomSafe);
    const availW = Math.max(200, w - 40);
    this.cy = topSafe + availH * 0.5;
    this.radarRadius = Math.max(105, Math.min(availW, availH) * 0.45);

    if (this.bgTile) {
      this.bgTile.setSize(w, h);
    }

    // Redraw static dark obsidian vignette around radar
    if (this.vignetteGfx) {
      this.vignetteGfx.clear();
      this.vignetteGfx.fillStyle(0x0d0905, 0.52);
      this.vignetteGfx.fillRect(0, 0, w, h);
      this.vignetteGfx.fillStyle(0x1a1209, 0.45);
      this.vignetteGfx.fillCircle(this.cx, this.cy, this.radarRadius * 1.04);
    }

    // Position distance ring labels
    for (let i = 0; i < this.ringLabels.length; i++) {
      const r = this.radarRadius * ((i + 1) / 4);
      this.ringLabels[i].setPosition(this.cx, this.cy - r - 3);
    }

    // Reposition cavities
    this.syncCavityPositions();
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyP = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);

      this.keyP.on('down', () => {
        if (this.screen === 'playing') this.triggerPolarize();
      });
      this.keySpace.on('down', () => {
        if (this.screen === 'playing' && this.phase === 'voting') {
          this.handlePrimaryRadarAction();
        }
      });
    }

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      this.pointerActive = true;
      this.pointerWorldX = pointer.x;
      this.pointerWorldY = pointer.y;
      if (this.phase === 'voting') {
        this.updateReticleFromPoint(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.audio) this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing') return;
      this.pointerActive = true;
      this.pointerWorldX = pointer.x;
      this.pointerWorldY = pointer.y;

      if (this.phase === 'voting') {
        this.updateReticleFromPoint(pointer.x, pointer.y);
        this.handlePrimaryRadarAction();
      }
    });
  }

  private updateReticleFromPoint(px: number, py: number): void {
    const dx = px - this.cx;
    const dy = py - this.cy;
    const dist = Math.hypot(dx, dy);
    this.reticleAngle = Math.atan2(dy, dx);
    this.reticleRadiusNorm = Phaser.Math.Clamp(dist / this.radarRadius, 0.22, 0.96);
  }

  public startNewGame(): void {
    if (this.audio) this.audio.unlockAndStartBgm();
    this.score = 0;
    this.roundIndex = 0;
    this.isPaused = false;
    this.setupRound(0, false);
    this.screen = 'playing';
    this.emitHud();
  }

  public startNextRound(): void {
    if (this.audio) this.audio.unlockAndStartBgm();
    this.roundIndex = Math.min(this.roundIndex + 1, ROUNDS.length - 1);
    this.isPaused = false;
    this.setupRound(this.roundIndex, false);
    this.screen = 'playing';
    this.emitHud();
  }

  public triggerPolarize(): void {
    if (this.screen !== 'playing' || this.phase !== 'voting') return;
    if (this.polarizeCooldown > 0 || this.polarizeTimer > 0) return;

    this.polarizeTimer = POLARIZE_DURATION;
    this.polarizeCooldown = POLARIZE_COOLDOWN;
    this.waves.push({
      x: this.cx,
      y: this.cy,
      radius: 18,
      maxRadius: this.radarRadius * 1.05,
      color: COLORS.cyan,
      alpha: 0.9,
    });
    if (this.audio) this.audio.play('polarize', 0.8);
    this.emitHud();
  }

  public pauseSim(): void {
    this.isPaused = true;
  }

  public resumeSim(): void {
    this.isPaused = false;
  }

  private clearRoundEntities(): void {
    for (const vis of this.cavityVisuals.values()) {
      vis.container.destroy();
    }
    this.cavityVisuals.clear();
    for (const s of this.scouts) s.sprite.destroy();
    this.scouts = [];
    for (const w of this.workers) w.sprite.destroy();
    this.workers = [];
    this.waves = [];
    this.windStreaks = [];
    this.queenSprite.setVisible(false);
    for (const e of this.escortBees) e.sprite.setVisible(false);
  }

  private setupRound(index: number, isPreview: boolean): void {
    this.clearRoundEntities();

    const cfg = ROUNDS[index] ?? ROUNDS[0];
    this.phase = 'voting';
    this.duskRemaining = cfg.duskSeconds;
    this.swarmCohesion = 100;
    this.sunAngle = -Math.PI * 0.35 + index * 0.8;
    this.stormActive = false;
    this.stormRemaining = 0;
    this.stormTimer = cfg.stormInterval * 0.65;
    this.polarizeTimer = 0;
    this.polarizeCooldown = 0;
    this.amplifyCooldown = 0;
    this.splitActive = false;
    this.splitAlertPlayed = false;
    this.winningCavityId = -1;

    // Build candidate cavities
    this.cavities = cfg.cavities.map((c, idx) => {
      const q = computeQuality(c.volumeL, c.drynessPct);
      return {
        id: idx,
        name: c.name,
        relativeAngle: Phaser.Math.DegToRad(c.relativeAngleDeg),
        distanceNorm: c.distanceNorm,
        distanceMeters: Math.round(c.distanceNorm * 800),
        volumeL: c.volumeL,
        drynessPct: c.drynessPct,
        qualityScore: q.score,
        grade: q.grade,
        discovered: isPreview ? idx === 0 : false,
        decodeProgress: 0,
        quorum: isPreview ? (idx === 0 ? 32 : 12) : (c.isRivalFavored ? 14 : 6),
        boostTimer: 0,
        isRivalFavored: c.isRivalFavored,
        worldX: this.cx,
        worldY: this.cy,
      };
    });

    // Create visual containers for each cavity
    for (const cav of this.cavities) {
      const container = this.add.container(this.cx, this.cy).setDepth(18).setVisible(cav.discovered);
      const hollow = this.add.image(0, 0, 'cavity_hollow').setScale(0.21);
      const badgeBg = this.add.graphics();
      const gradeColor = cav.grade === 'OPTIMAL' ? '#4ade80' : cav.grade === 'FAIR' ? '#ffe07d' : '#f87171';

      const nameText = this.add.text(0, 30, `${cav.name}`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: gradeColor,
      }).setOrigin(0.5, 0);

      const statsText = this.add.text(0, 44, `${cav.volumeL}L · ${cav.drynessPct}% Dry`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        color: '#f3e2bc',
      }).setOrigin(0.5, 0);

      const quorumText = this.add.text(0, -34, `${Math.round(cav.quorum)}%`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe07d',
      }).setOrigin(0.5, 1);

      badgeBg.fillStyle(0x140f0a, 0.88);
      badgeBg.lineStyle(1, cav.grade === 'OPTIMAL' ? COLORS.emerald : cav.grade === 'FAIR' ? COLORS.gold : COLORS.crimson, 0.85);
      badgeBg.fillRoundedRect(-54, 27, 108, 34, 6);
      badgeBg.strokeRoundedRect(-54, 27, 108, 34, 6);

      container.add([hollow, badgeBg, nameText, statsText, quorumText]);
      this.cavityVisuals.set(cav.id, { container, hollow, badgeBg, nameText, statsText, quorumText });
    }

    // Spawn waggle-dancing scout bees in the central dance floor
    const totalScouts = 14;
    for (let i = 0; i < totalScouts; i++) {
      const cav = this.cavities[i % this.cavities.length];
      const isRival = cav.isRivalFavored;
      const sprite = this.add.image(this.cx, this.cy, isRival ? 'bee_rival' : 'bee_scout')
        .setScale(isRival ? 0.125 : 0.118)
        .setDepth(20);
      const ringAng = (i / totalScouts) * Math.PI * 2;
      const ringR = 14 + (i % 3) * 10;
      this.scouts.push({
        sprite,
        cavityId: cav.id,
        isRival,
        dancePhase: (i * 0.27) % 1,
        loopSide: i % 2 === 0 ? 1 : -1,
        speed: isRival ? 0.62 : (0.52 - cav.distanceNorm * 0.18),
        homeOffsetX: Math.cos(ringAng) * ringR,
        homeOffsetY: Math.sin(ringAng) * ringR,
      });
    }

    // Spawn worker flyers that commute between central swarm and cavities
    for (let i = 0; i < 18; i++) {
      const cav = this.cavities[i % this.cavities.length];
      const sprite = this.add.image(this.cx, this.cy, cav.isRivalFavored ? 'bee_rival' : 'bee_scout')
        .setScale(0.085)
        .setDepth(16)
        .setAlpha(0.85);
      this.workers.push({
        sprite,
        cavityId: cav.id,
        progress: (i * 0.37) % 2,
        speed: 0.45 + (i % 4) * 0.08,
        arcOffset: (i % 2 === 0 ? 1 : -1) * (14 + (i % 3) * 10),
        active: true,
      });
    }

    this.syncCavityPositions();
  }

  private getDriftAngleOffset(): number {
    if (!this.stormActive || this.polarizeTimer > 0) return 0;
    return Math.sin(this.solarDriftPhase * 2.1) * 0.22 + Math.cos(this.solarDriftPhase * 3.7) * 0.11;
  }

  private syncCavityPositions(): void {
    for (const cav of this.cavities) {
      const ang = this.sunAngle + cav.relativeAngle;
      const r = cav.distanceNorm * this.radarRadius;
      cav.worldX = this.cx + Math.cos(ang) * r;
      cav.worldY = this.cy + Math.sin(ang) * r;
      const vis = this.cavityVisuals.get(cav.id);
      if (vis) {
        vis.container.setPosition(cav.worldX, cav.worldY);
      }
    }
  }

  private handlePrimaryRadarAction(): void {
    const rx = this.cx + Math.cos(this.reticleAngle) * (this.reticleRadiusNorm * this.radarRadius);
    const ry = this.cy + Math.sin(this.reticleAngle) * (this.reticleRadiusNorm * this.radarRadius);

    // 1. Check if clicking/activating near a discovered cavity to AMPLIFY it
    let closestDiscovered: CavitySite | null = null;
    let closestDiscDist = 54;
    for (const cav of this.cavities) {
      if (!cav.discovered) continue;
      const d = Math.hypot(rx - cav.worldX, ry - cav.worldY);
      if (d < closestDiscDist) {
        closestDiscDist = d;
        closestDiscovered = cav;
      }
    }

    if (closestDiscovered) {
      if (this.amplifyCooldown <= 0) {
        this.amplifyCavity(closestDiscovered);
      } else {
        if (this.audio) this.audio.play('click', 0.4);
      }
      return;
    }

    // 2. Check if clicking/activating near an undiscovered cavity to DECODE it immediately
    const drift = this.getDriftAngleOffset();
    for (const cav of this.cavities) {
      if (cav.discovered) continue;
      const targetAngle = this.sunAngle + cav.relativeAngle + drift;
      const angDiff = Math.abs(Phaser.Math.Angle.Wrap(this.reticleAngle - targetAngle));
      const radDiff = Math.abs(this.reticleRadiusNorm - cav.distanceNorm);
      if (angDiff < 0.28 && radDiff < 0.16) {
        this.discoverCavity(cav);
        return;
      }
    }

    if (this.audio) this.audio.play('click', 0.35);
  }

  private discoverCavity(cav: CavitySite): void {
    if (cav.discovered) return;
    cav.discovered = true;
    cav.decodeProgress = 1;
    this.score += 150;
    const vis = this.cavityVisuals.get(cav.id);
    if (vis) {
      vis.container.setVisible(true);
      vis.container.setScale(0.4);
      this.tweens.add({
        targets: vis.container,
        scale: 1,
        duration: 280,
        ease: 'Back.easeOut',
      });
    }
    this.waves.push({
      x: cav.worldX,
      y: cav.worldY,
      radius: 10,
      maxRadius: 72,
      color: cav.grade === 'OPTIMAL' ? COLORS.emerald : cav.grade === 'FAIR' ? COLORS.goldBright : COLORS.crimson,
      alpha: 0.95,
    });
    if (this.audio) this.audio.play('lock', 0.85);
    this.emitHud();
  }

  private amplifyCavity(cav: CavitySite): void {
    cav.boostTimer = AMPLIFY_BOOST_DURATION;
    cav.quorum = Math.min(100, cav.quorum + 8.5);
    this.amplifyCooldown = AMPLIFY_COOLDOWN;

    // Dampen rival momentum slightly
    for (const other of this.cavities) {
      if (other.id !== cav.id) {
        other.quorum = Math.max(0, other.quorum - 3.5);
      }
    }

    this.waves.push({
      x: cav.worldX,
      y: cav.worldY,
      radius: 14,
      maxRadius: 96,
      color: COLORS.goldBright,
      alpha: 0.95,
    });
    this.waves.push({
      x: this.cx,
      y: this.cy,
      radius: 10,
      maxRadius: 68,
      color: COLORS.gold,
      alpha: 0.75,
    });

    if (this.audio) this.audio.play('boost', 0.8);
    this.emitHud();
  }

  private enterLandingPhase(winner: CavitySite): void {
    this.phase = 'landing';
    this.winningCavityId = winner.id;
    this.stormActive = false;
    this.splitActive = false;

    // Quality bonus for locking quorum
    const qualityBonus = winner.grade === 'OPTIMAL' ? 500 : winner.grade === 'FAIR' ? 240 : 90;
    this.score += qualityBonus;

    // Place Queen at center swarm
    this.queenX = this.cx;
    this.queenY = this.cy;
    this.queenVx = 0;
    this.queenVy = 0;
    this.queenSprite.setPosition(this.queenX, this.queenY).setVisible(true);

    // Hide central scouts & workers, show loyal escort cluster
    for (const s of this.scouts) s.sprite.setVisible(false);
    for (const w of this.workers) w.sprite.setVisible(false);
    for (const e of this.escortBees) {
      e.sprite.setPosition(this.queenX + e.ox, this.queenY + e.oy).setVisible(true);
    }

    // Perpendicular crosswind angle relative to flight corridor
    const flightAngle = Math.atan2(winner.worldY - this.cy, winner.worldX - this.cx);
    this.windAngle = flightAngle + Math.PI * 0.5;

    // Seed visual wind streaks
    this.windStreaks = [];
    for (let i = 0; i < 20; i++) {
      this.windStreaks.push({
        x: this.cx + (Math.random() - 0.5) * this.radarRadius * 2.2,
        y: this.cy + (Math.random() - 0.5) * this.radarRadius * 2.2,
        len: 28 + Math.random() * 44,
        speed: 95 + Math.random() * 75,
        alpha: 0.25 + Math.random() * 0.35,
      });
    }

    this.waves.push({
      x: winner.worldX,
      y: winner.worldY,
      radius: 14,
      maxRadius: 120,
      color: COLORS.emerald,
      alpha: 0.95,
    });

    if (this.audio) this.audio.play('quorum', 0.9);
    this.emitHud();
  }

  private completeRound(winner: CavitySite): void {
    const timeBonus = Math.round(this.duskRemaining * 8);
    const siteBonus = winner.grade === 'OPTIMAL' ? 400 : winner.grade === 'FAIR' ? 180 : 60;
    const roundBonus = timeBonus + siteBonus;
    this.score += roundBonus;

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.eventsBus.emit('best-score', this.bestScore);
    }

    if (this.audio) this.audio.play('landing', 0.9);

    if (this.roundIndex >= ROUNDS.length - 1) {
      this.screen = 'victory';
    } else {
      this.screen = 'roundclear';
    }

    this.emitHud(winner.grade, roundBonus);
  }

  private triggerDuskGameOver(): void {
    this.screen = 'gameover';
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.eventsBus.emit('best-score', this.bestScore);
    }
    if (this.audio) this.audio.play('split', 0.85);
    this.emitHud();
  }

  update(_time: number, deltaMs: number): void {
    if (this.isPaused) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  /** Deterministic simulation step usable by both update() and window.game.sim(seconds) */
  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;
    const cfg = ROUNDS[this.roundIndex] ?? ROUNDS[0];

    // Gentle honeycomb background drift
    if (this.bgTile) {
      this.bgTile.tilePositionX += dt * 4;
      this.bgTile.tilePositionY += dt * 2.5;
    }

    // Sun always drifts gently (even on title preview)
    this.sunAngle = Phaser.Math.Angle.Wrap(this.sunAngle + cfg.sunDriftSpeed * dt);
    this.solarDriftPhase += dt;
    this.syncCavityPositions();

    // Update Sun emblem sprite
    const sunR = this.radarRadius + 24;
    this.sunSprite.setPosition(
      this.cx + Math.cos(this.sunAngle) * sunR,
      this.cy + Math.sin(this.sunAngle) * sunR,
    );
    this.sunSprite.rotation += dt * 0.25;

    // Update pulse waves
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.radius += dt * 150;
      w.alpha = Math.max(0, 1 - w.radius / w.maxRadius);
      if (w.radius >= w.maxRadius) this.waves.splice(i, 1);
    }

    if (this.screen === 'title') {
      this.updateScoutDances(dt);
      this.updateWorkers(dt);
      this.renderRadarAndVectors();
      return;
    }

    if (this.screen !== 'playing') {
      this.renderRadarAndVectors();
      return;
    }

    // Dusk timer ticks down during active play
    this.duskRemaining = Math.max(0, this.duskRemaining - dt);
    if (this.duskRemaining <= 0) {
      this.triggerDuskGameOver();
      return;
    }

    // Poll keyboard & hardware gamepad
    this.pollContinuousControls(dt);

    if (this.phase === 'voting') {
      this.stepVotingPhase(dt, cfg);
    } else {
      this.stepLandingPhase(dt, cfg);
    }

    this.renderRadarAndVectors();

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.12) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private pollContinuousControls(dt: number): void {
    let moveX = 0;
    let moveY = 0;

    if (this.cursors?.left.isDown || this.keyA?.isDown) moveX -= 1;
    if (this.cursors?.right.isDown || this.keyD?.isDown) moveX += 1;
    if (this.cursors?.up.isDown || this.keyW?.isDown) moveY -= 1;
    if (this.cursors?.down.isDown || this.keyS?.isDown) moveY += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads[0];
    if (gp) {
      if (Math.abs(gp.axes[0] || 0) > 0.2) moveX += gp.axes[0];
      if (Math.abs(gp.axes[1] || 0) > 0.2) moveY += gp.axes[1];
      if (gp.buttons[0]?.pressed && this.phase === 'voting' && this.amplifyCooldown <= 0) {
        this.handlePrimaryRadarAction();
      }
      if (gp.buttons[1]?.pressed && this.phase === 'voting') {
        this.triggerPolarize();
      }
    }

    if (Math.hypot(moveX, moveY) > 0.05) {
      if (this.phase === 'voting') {
        this.reticleAngle = Phaser.Math.Angle.Wrap(this.reticleAngle + moveX * 2.1 * dt);
        this.reticleRadiusNorm = Phaser.Math.Clamp(this.reticleRadiusNorm - moveY * 0.65 * dt, 0.22, 0.95);
        this.pointerActive = false;
      } else {
        // Steer Queen directly with keyboard/gamepad
        const len = Math.hypot(moveX, moveY);
        this.queenVx += (moveX / len) * 420 * dt;
        this.queenVy += (moveY / len) * 420 * dt;
        this.pointerActive = false;
      }
    }
  }

  private stepVotingPhase(dt: number, cfg: typeof ROUNDS[0]): void {
    // Cooldowns
    if (this.amplifyCooldown > 0) this.amplifyCooldown = Math.max(0, this.amplifyCooldown - dt);
    if (this.polarizeTimer > 0) this.polarizeTimer = Math.max(0, this.polarizeTimer - dt);
    if (this.polarizeCooldown > 0) this.polarizeCooldown = Math.max(0, this.polarizeCooldown - dt);

    // Storm & solar drift scheduler
    if (this.stormActive) {
      this.stormRemaining -= dt;
      if (this.stormRemaining <= 0) {
        this.stormActive = false;
        this.stormTimer = cfg.stormInterval;
      }
    } else {
      this.stormTimer -= dt;
      if (this.stormTimer <= 0) {
        this.stormActive = true;
        this.stormRemaining = cfg.stormDuration;
        if (this.audio) this.audio.play('storm', 0.7);
      }
    }

    // Check reticle hover-lock onto undiscovered cavities
    const drift = this.getDriftAngleOffset();
    let hoveringUndiscovered = false;
    for (const cav of this.cavities) {
      if (cav.discovered) continue;
      const targetAngle = this.sunAngle + cav.relativeAngle + drift;
      const angDiff = Math.abs(Phaser.Math.Angle.Wrap(this.reticleAngle - targetAngle));
      const radDiff = Math.abs(this.reticleRadiusNorm - cav.distanceNorm);
      if (angDiff < 0.24 && radDiff < 0.14) {
        hoveringUndiscovered = true;
        cav.decodeProgress = Math.min(1, cav.decodeProgress + dt * 2.6);
        if (cav.decodeProgress >= 1) {
          this.discoverCavity(cav);
        }
      } else {
        cav.decodeProgress = Math.max(0, cav.decodeProgress - dt * 1.4);
      }
    }

    if (hoveringUndiscovered) {
      this.buzzSfxAccum += dt;
      if (this.buzzSfxAccum >= 0.34) {
        this.buzzSfxAccum = 0;
        if (this.audio) this.audio.play('buzz', 0.38, 0.08);
      }
    }

    // Quorum positive-feedback voting simulation
    const driftPenalty = (this.stormActive && this.polarizeTimer <= 0) ? 0.45 : 1.0;
    const anyBoosted = this.cavities.some(c => c.boostTimer > 0);
    let winner: CavitySite | null = null;

    for (const cav of this.cavities) {
      if (cav.boostTimer > 0) cav.boostTimer = Math.max(0, cav.boostTimer - dt);

      let rate = 0;
      if (cav.discovered) {
        // Natural positive feedback based on intrinsic quality
        const qualityFactor = (cav.qualityScore / 100) * 3.1;
        const feedback = (cav.quorum / 100) * 2.4;
        rate += (qualityFactor + feedback) * driftPenalty;
      } else {
        // Undiscovered sites recruit slowly
        rate += 0.35;
      }

      // Rival scout teams aggressively perform high-intensity dances to steal votes
      if (cav.isRivalFavored) {
        const rivalSuppression = anyBoosted && cav.boostTimer <= 0 ? 0.42 : 1.0;
        rate += cfg.rivalIntensity * 3.1 * rivalSuppression;
      }

      // Player Signal Amplify boost
      if (cav.boostTimer > 0) {
        rate += 7.8 * driftPenalty;
      }

      // Consensus breakdown slows both competing leaders slightly
      if (this.splitActive) {
        rate *= 0.72;
      }

      cav.quorum = Phaser.Math.Clamp(cav.quorum + rate * dt, 0, 100);

      // Update label text
      const vis = this.cavityVisuals.get(cav.id);
      if (vis) {
        vis.quorumText.setText(`${Math.round(cav.quorum)}%`);
        vis.quorumText.setColor(cav.boostTimer > 0 ? '#4ade80' : '#ffe07d');
      }

      if (cav.quorum >= 100 && !winner) {
        winner = cav;
      }
    }

    // Detect Consensus Breakdown (Swarm Split)
    const sorted = [...this.cavities].sort((a, b) => b.quorum - a.quorum);
    const isSplitting = sorted.length >= 2 && sorted[0].quorum >= 42 && sorted[1].quorum >= 36 && (sorted[0].quorum - sorted[1].quorum) < 16;
    if (isSplitting && !this.splitActive) {
      this.splitActive = true;
      if (!this.splitAlertPlayed) {
        this.splitAlertPlayed = true;
        if (this.audio) this.audio.play('split', 0.75);
      }
    } else if (!isSplitting && this.splitActive) {
      this.splitActive = false;
      this.splitAlertPlayed = false;
    }

    this.swarmCohesion = this.splitActive
      ? Math.max(58, this.swarmCohesion - dt * 5)
      : Math.min(100, this.swarmCohesion + dt * 8);

    this.updateScoutDances(dt);
    this.updateWorkers(dt);

    if (winner) {
      // Ensure winning cavity is revealed before landing
      if (!winner.discovered) this.discoverCavity(winner);
      this.enterLandingPhase(winner);
    }
  }

  private stepLandingPhase(dt: number, cfg: typeof ROUNDS[0]): void {
    const winner = this.cavities.find(c => c.id === this.winningCavityId);
    if (!winner) return;

    // Pointer steering toward cursor/touch
    if (this.pointerActive) {
      const dx = this.pointerWorldX - this.queenX;
      const dy = this.pointerWorldY - this.queenY;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        const pull = Math.min(1, dist / 90) * 430;
        this.queenVx += (dx / dist) * pull * dt;
        this.queenVy += (dy / dist) * pull * dt;
      }
    }

    // Crosswind gust push
    const gust = cfg.windStrength * (0.75 + 0.5 * Math.sin(this.elapsedTime * 2.4));
    this.queenVx += Math.cos(this.windAngle) * gust * dt;
    this.queenVy += Math.sin(this.windAngle) * gust * dt;

    // Smooth air drag
    const drag = Math.exp(-3.4 * dt);
    this.queenVx *= drag;
    this.queenVy *= drag;

    this.queenX += this.queenVx * dt;
    this.queenY += this.queenVy * dt;

    // Keep Queen inside radar bounds + slight margin
    const dCenter = Math.hypot(this.queenX - this.cx, this.queenY - this.cy);
    const maxR = this.radarRadius * 1.05;
    if (dCenter > maxR) {
      this.queenX = this.cx + ((this.queenX - this.cx) / dCenter) * maxR;
      this.queenY = this.cy + ((this.queenY - this.cy) / dCenter) * maxR;
    }

    const speed = Math.hypot(this.queenVx, this.queenVy);
    if (speed > 8) {
      this.queenSprite.rotation = Math.atan2(this.queenVy, this.queenVx);
    }
    this.queenSprite.setPosition(this.queenX, this.queenY);

    // Update flocking escort worker bees
    for (const e of this.escortBees) {
      e.phase += dt * 4.2;
      const targetX = this.queenX + e.ox + Math.cos(e.phase) * 7;
      const targetY = this.queenY + e.oy + Math.sin(e.phase * 1.3) * 7;
      e.sprite.x = Phaser.Math.Linear(e.sprite.x, targetX, Math.min(1, dt * 6.5));
      e.sprite.y = Phaser.Math.Linear(e.sprite.y, targetY, Math.min(1, dt * 6.5));
      e.sprite.rotation = this.queenSprite.rotation + Math.sin(e.phase * 2) * 0.12;
    }

    // Update wind streaks
    for (const st of this.windStreaks) {
      st.x += Math.cos(this.windAngle) * st.speed * dt;
      st.y += Math.sin(this.windAngle) * st.speed * dt;
      if (Math.hypot(st.x - this.cx, st.y - this.cy) > this.radarRadius * 1.35) {
        st.x = this.cx - Math.cos(this.windAngle) * this.radarRadius * 1.15 + (Math.random() - 0.5) * this.radarRadius * 1.4;
        st.y = this.cy - Math.sin(this.windAngle) * this.radarRadius * 1.15 + (Math.random() - 0.5) * this.radarRadius * 1.4;
      }
    }

    // Check arrival at winning cavity entrance
    const distToGoal = Math.hypot(this.queenX - winner.worldX, this.queenY - winner.worldY);
    if (distToGoal < 36) {
      this.completeRound(winner);
    }
  }

  private updateScoutDances(dt: number): void {
    const drift = this.getDriftAngleOffset();
    const sorted = [...this.cavities].sort((a, b) => b.quorum - a.quorum);
    const leaderA = sorted[0];
    const leaderB = sorted[1];

    for (const s of this.scouts) {
      const cav = this.cavities[s.cavityId];
      if (!cav) continue;

      const boostMult = cav.boostTimer > 0 ? 1.35 : 1.0;
      s.dancePhase += dt * s.speed * boostMult;
      if (s.dancePhase >= 1) {
        s.dancePhase -= 1;
        s.loopSide *= -1;
      }

      // If Swarm Split is active, offset competing dancers into two pulling clusters
      let clusterX = this.cx + s.homeOffsetX;
      let clusterY = this.cy + s.homeOffsetY;
      if (this.splitActive && leaderA && leaderB) {
        const pullDir = s.cavityId === leaderB.id ? leaderB : leaderA;
        const pAng = this.sunAngle + pullDir.relativeAngle;
        clusterX += Math.cos(pAng) * 26;
        clusterY += Math.sin(pAng) * 26;
      }

      const waggleAngle = this.sunAngle + cav.relativeAngle + drift;
      const runLen = 22 + cav.distanceNorm * 14;
      const perpAngle = waggleAngle + Math.PI * 0.5;

      if (s.dancePhase < 0.44) {
        // Straight waggle run with rapid lateral abdomen vibration
        const t = s.dancePhase / 0.44;
        const along = (t - 0.5) * runLen;
        const waggleHz = s.isRival ? 28 : 20;
        const lat = Math.sin(t * Math.PI * waggleHz) * 3.4;
        s.sprite.x = clusterX + Math.cos(waggleAngle) * along + Math.cos(perpAngle) * lat;
        s.sprite.y = clusterY + Math.sin(waggleAngle) * along + Math.sin(perpAngle) * lat;
        s.sprite.rotation = waggleAngle + Math.sin(t * Math.PI * waggleHz) * 0.22;
      } else {
        // Figure-eight semicircular return loop
        const t = (s.dancePhase - 0.44) / 0.56;
        const arcTheta = t * Math.PI;
        const along = Math.cos(arcTheta) * (runLen * 0.5);
        const bulge = Math.sin(arcTheta) * (runLen * 0.42) * s.loopSide;
        s.sprite.x = clusterX + Math.cos(waggleAngle) * along + Math.cos(perpAngle) * bulge;
        s.sprite.y = clusterY + Math.sin(waggleAngle) * along + Math.sin(perpAngle) * bulge;
        // Tangent heading along return loop
        const dAlong = -Math.sin(arcTheta) * (runLen * 0.5);
        const dBulge = Math.cos(arcTheta) * (runLen * 0.42) * s.loopSide;
        const vx = Math.cos(waggleAngle) * dAlong + Math.cos(perpAngle) * dBulge;
        const vy = Math.sin(waggleAngle) * dAlong + Math.sin(perpAngle) * dBulge;
        s.sprite.rotation = Math.atan2(vy, vx);
      }
    }
  }

  private updateWorkers(dt: number): void {
    for (const w of this.workers) {
      const cav = this.cavities[w.cavityId];
      if (!cav) continue;

      // Workers fly visibly to discovered cavities or rival-promoted sites
      const shouldShow = cav.discovered || cav.quorum > 22;
      w.sprite.setVisible(shouldShow);
      if (!shouldShow) continue;

      const boostMult = cav.boostTimer > 0 ? 1.55 : 1.0;
      w.progress += dt * w.speed * boostMult;
      if (w.progress >= 2) w.progress -= 2;

      const outbound = w.progress < 1;
      const t = outbound ? w.progress : (2 - w.progress);
      const midX = (this.cx + cav.worldX) * 0.5;
      const midY = (this.cy + cav.worldY) * 0.5;
      const ang = Math.atan2(cav.worldY - this.cy, cav.worldX - this.cx);
      const ctrlX = midX + Math.cos(ang + Math.PI * 0.5) * w.arcOffset;
      const ctrlY = midY + Math.sin(ang + Math.PI * 0.5) * w.arcOffset;

      const inv = 1 - t;
      const x = inv * inv * this.cx + 2 * inv * t * ctrlX + t * t * cav.worldX;
      const y = inv * inv * this.cy + 2 * inv * t * ctrlY + t * t * cav.worldY;
      const dx = x - w.sprite.x;
      const dy = y - w.sprite.y;
      w.sprite.setPosition(x, y);
      if (Math.hypot(dx, dy) > 0.2) {
        w.sprite.rotation = Math.atan2(dy, dx);
      }
    }
  }

  private renderRadarAndVectors(): void {
    const g = this.radarGfx;
    const vg = this.vectorGfx;
    const og = this.overlayGfx;
    g.clear();
    vg.clear();
    og.clear();

    // 1. Concentric Polar Distance Rings
    for (let i = 1; i <= 4; i++) {
      const r = this.radarRadius * (i / 4);
      g.lineStyle(i === 4 ? 2 : 1, COLORS.gold, i === 4 ? 0.55 : 0.25);
      g.strokeCircle(this.cx, this.cy, r);
    }

    // 2. 12 Azimuth Spoke Lines (30 deg increments)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.lineStyle(1, COLORS.gold, i % 3 === 0 ? 0.24 : 0.11);
      g.lineBetween(
        this.cx + Math.cos(a) * (this.radarRadius * 0.18),
        this.cy + Math.sin(a) * (this.radarRadius * 0.18),
        this.cx + Math.cos(a) * this.radarRadius,
        this.cy + Math.sin(a) * this.radarRadius,
      );
    }

    // 3. Central Swarm Dance-Floor Hexagon
    const hexR = this.radarRadius * 0.2;
    g.fillStyle(0x24180a, 0.72);
    g.lineStyle(2, this.splitActive ? COLORS.crimson : COLORS.gold, 0.78);
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const hx = this.cx + Math.cos(a) * hexR;
      const hy = this.cy + Math.sin(a) * hexR;
      if (i === 0) g.moveTo(hx, hy);
      else g.lineTo(hx, hy);
    }
    g.closePath();
    g.fillPath();
    g.strokePath();

    // 4. Solar Azimuth Reference Ray (from center to Sun)
    const sunRayAlpha = this.stormActive && this.polarizeTimer <= 0 ? 0.22 : 0.65;
    g.lineStyle(2, COLORS.goldBright, sunRayAlpha);
    g.lineBetween(
      this.cx,
      this.cy,
      this.cx + Math.cos(this.sunAngle) * (this.radarRadius + 6),
      this.cy + Math.sin(this.sunAngle) * (this.radarRadius + 6),
    );

    // 5. Polarized Sky E-Vector Magnetic Ring (when active)
    if (this.polarizeTimer > 0) {
      const pAlpha = Math.min(0.65, this.polarizeTimer * 0.25);
      g.lineStyle(2.5, COLORS.cyan, pAlpha);
      g.strokeCircle(this.cx, this.cy, this.radarRadius * 1.02);
      g.lineStyle(1, COLORS.cyan, pAlpha * 0.45);
      for (let i = -3; i <= 3; i++) {
        const perp = this.sunAngle + Math.PI * 0.5;
        const off = i * (this.radarRadius * 0.28);
        const mx = this.cx + Math.cos(this.sunAngle) * off;
        const my = this.cy + Math.sin(this.sunAngle) * off;
        const chord = Math.sqrt(Math.max(0, this.radarRadius * this.radarRadius - off * off));
        g.lineBetween(
          mx - Math.cos(perp) * chord,
          my - Math.sin(perp) * chord,
          mx + Math.cos(perp) * chord,
          my + Math.sin(perp) * chord,
        );
      }
    }

    // 6. Waggle Vector Arrows for each cavity (live biological telemetry!)
    const drift = this.getDriftAngleOffset();
    for (const cav of this.cavities) {
      if (this.phase === 'landing' && cav.id !== this.winningCavityId) continue;

      const ang = this.sunAngle + cav.relativeAngle + (cav.discovered ? 0 : drift);
      const r = cav.distanceNorm * this.radarRadius;
      const tx = this.cx + Math.cos(ang) * r;
      const ty = this.cy + Math.sin(ang) * r;

      // Pulsing waggle signal ray
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * (cav.isRivalFavored ? 7.5 : 4.2) + cav.id * 1.7);
      const vecColor = cav.isRivalFavored
        ? COLORS.crimson
        : (cav.discovered && cav.grade === 'OPTIMAL' ? COLORS.emerald : COLORS.goldBright);

      if (this.phase === 'voting') {
        vg.lineStyle(cav.boostTimer > 0 ? 3.5 : 2, vecColor, cav.discovered ? 0.45 : 0.28 + pulse * 0.28);
        vg.lineBetween(this.cx + Math.cos(ang) * hexR, this.cy + Math.sin(ang) * hexR, tx, ty);

        // Crisp arrowhead at tip
        const headLen = 11;
        vg.fillStyle(vecColor, cav.discovered ? 0.65 : 0.45 + pulse * 0.35);
        vg.fillTriangle(
          tx,
          ty,
          tx - Math.cos(ang - 0.38) * headLen,
          ty - Math.sin(ang - 0.38) * headLen,
          tx - Math.cos(ang + 0.38) * headLen,
          ty - Math.sin(ang + 0.38) * headLen,
        );

        // Undiscovered signal ping beacon at vector tip so players can decode it!
        if (!cav.discovered) {
          vg.lineStyle(2, vecColor, 0.35 + pulse * 0.45);
          vg.strokeCircle(tx, ty, 11 + pulse * 6);
          if (cav.decodeProgress > 0.02) {
            vg.lineStyle(3.5, COLORS.goldBright, 0.95);
            vg.beginPath();
            vg.arc(tx, ty, 19, -Math.PI * 0.5, -Math.PI * 0.5 + cav.decodeProgress * Math.PI * 2, false);
            vg.strokePath();
          }
        } else {
          // Discovered cavity quorum progress ring around hollow
          const qFrac = cav.quorum / 100;
          vg.lineStyle(3.5, 0x2a2012, 0.85);
          vg.strokeCircle(cav.worldX, cav.worldY, 27);
          vg.lineStyle(4, cav.grade === 'OPTIMAL' ? COLORS.emerald : cav.isRivalFavored ? COLORS.crimson : COLORS.goldBright, 0.95);
          vg.beginPath();
          vg.arc(cav.worldX, cav.worldY, 27, -Math.PI * 0.5, -Math.PI * 0.5 + qFrac * Math.PI * 2, false);
          vg.strokePath();

          if (cav.boostTimer > 0) {
            vg.lineStyle(2, COLORS.goldBright, 0.55 + 0.35 * Math.sin(this.elapsedTime * 10));
            vg.strokeCircle(cav.worldX, cav.worldY, 34);
          }
        }
      } else if (this.phase === 'landing' && cav.id === this.winningCavityId) {
        // Flight corridor from center to winning cavity entrance
        vg.lineStyle(3, COLORS.emerald, 0.42);
        vg.lineBetween(this.cx, this.cy, cav.worldX, cav.worldY);
        const beaconR = 32 + Math.sin(this.elapsedTime * 6) * 6;
        vg.lineStyle(3, COLORS.emerald, 0.9);
        vg.strokeCircle(cav.worldX, cav.worldY, beaconR);
      }
    }

    // 7. Storm Cloud Front Overlay (when solar drift storm is active)
    if (this.stormActive && this.phase === 'voting') {
      const sunX = this.cx + Math.cos(this.sunAngle) * (this.radarRadius + 24);
      const sunY = this.cy + Math.sin(this.sunAngle) * (this.radarRadius + 24);
      const cloudAlpha = this.polarizeTimer > 0 ? 0.32 : 0.72;
      og.fillStyle(0x1e293b, cloudAlpha);
      og.fillCircle(sunX - 16, sunY + 4, 24);
      og.fillCircle(sunX + 14, sunY + 6, 22);
      og.fillCircle(sunX, sunY - 6, 26);
      og.lineStyle(1.5, COLORS.cyan, cloudAlpha * 0.6);
      og.strokeCircle(sunX, sunY, 32);
    }

    // 8. Polar Vector Decoder Protractor Reticle (voting phase)
    if (this.screen === 'playing' && this.phase === 'voting') {
      const rr = this.reticleRadiusNorm * this.radarRadius;
      const rx = this.cx + Math.cos(this.reticleAngle) * rr;
      const ry = this.cy + Math.sin(this.reticleAngle) * rr;

      // Angle arc from Sun azimuth to decoder ray
      const deltaAngle = Phaser.Math.Angle.Wrap(this.reticleAngle - this.sunAngle);
      og.lineStyle(2, COLORS.goldBright, 0.48);
      og.beginPath();
      og.arc(this.cx, this.cy, Math.min(rr, this.radarRadius * 0.34), this.sunAngle, this.sunAngle + deltaAngle, deltaAngle < 0);
      og.strokePath();

      // Decoder radial line
      og.lineStyle(1.5, COLORS.goldBright, 0.6);
      og.lineBetween(this.cx, this.cy, rx, ry);

      // Reticle brackets
      og.lineStyle(2, COLORS.goldBright, 0.92);
      og.strokeCircle(rx, ry, 16);
      og.lineBetween(rx - 22, ry, rx - 12, ry);
      og.lineBetween(rx + 12, ry, rx + 22, ry);
      og.lineBetween(rx, ry - 22, rx, ry - 12);
      og.lineBetween(rx, ry + 12, rx, ry + 22);

      const deg = Math.round(Phaser.Math.RadToDeg(deltaAngle));
      const meters = Math.round(this.reticleRadiusNorm * 800);
      this.reticleReadout
        .setVisible(true)
        .setText(`${deg >= 0 ? '+' : ''}${deg}° · ${meters}m`)
        .setPosition(rx, ry - 24);
    } else {
      this.reticleReadout.setVisible(false);
    }

    // 9. Crosswind streaks (landing phase)
    if (this.screen === 'playing' && this.phase === 'landing') {
      for (const st of this.windStreaks) {
        og.lineStyle(1.8, COLORS.cyan, st.alpha);
        og.lineBetween(
          st.x,
          st.y,
          st.x + Math.cos(this.windAngle) * st.len,
          st.y + Math.sin(this.windAngle) * st.len,
        );
      }
      // Subtle steering tether from Queen to pointer
      if (this.pointerActive) {
        og.lineStyle(1.5, COLORS.goldBright, 0.38);
        og.lineBetween(this.queenX, this.queenY, this.pointerWorldX, this.pointerWorldY);
        og.strokeCircle(this.pointerWorldX, this.pointerWorldY, 8);
      }
    }

    // 10. Expanding Pulse Waves
    for (const w of this.waves) {
      og.lineStyle(2.5, w.color, w.alpha);
      og.strokeCircle(w.x, w.y, w.radius);
    }
  }

  public getSnapshot(winningSiteGrade?: CavitySite['grade'], roundBonus?: number): HudSnapshot {
    const topQuorum = this.cavities.reduce((m, c) => Math.max(m, c.quorum), 0);
    const discoveredCount = this.cavities.filter(c => c.discovered).length;

    let bannerText = 'DECODE SCOUT WAGGLE VECTORS RELATIVE TO THE SUN';
    let bannerMode: HudSnapshot['bannerMode'] = 'normal';
    let telemetryText = '<strong>Decoder:</strong> Sweep radar onto pulsing vector tips to reveal cavities. Tap OPTIMAL hollows to amplify quorum.';

    if (this.phase === 'landing') {
      bannerText = 'QUORUM LOCKED — ESCORT THE QUEEN INTO THE CAVITY BEFORE DUSK!';
      bannerMode = 'landing';
      telemetryText = '<strong>Landing:</strong> Drag or steer with WASD/Arrows to guide the Queen against dusk crosswinds into the green target.';
    } else if (this.splitActive) {
      bannerText = 'SWARM SPLIT — AMPLIFY OPTIMAL CAVITY TO WIN OVER DISSENTERS!';
      bannerMode = 'split';
      telemetryText = '<strong>Consensus Breakdown:</strong> Two sites are deadlocked! Tap the best cavity to rally undecided bees.';
    } else if (this.stormActive && this.polarizeTimer <= 0) {
      bannerText = 'SOLAR DRIFT STORM — ACTIVATE POLARIZE SKY [P] TO STABILIZE VECTORS!';
      bannerMode = 'storm';
      telemetryText = '<strong>Cloud Cover:</strong> Sun obscured! Engage Polarized Sky Ring to lock magnetic cues.';
    } else if (discoveredCount === this.cavities.length) {
      bannerText = 'ALL SITES DECODED — AMPLIFY THE OPTIMAL CAVITY TO 100% QUORUM';
    }

    return {
      screen: this.screen,
      phase: this.phase,
      round: this.roundIndex + 1,
      totalRounds: ROUNDS.length,
      duskRemaining: this.duskRemaining,
      topQuorum: Math.round(topQuorum),
      swarmCohesion: Math.round(this.swarmCohesion),
      score: this.score,
      bestScore: this.bestScore,
      stormActive: this.stormActive,
      polarizeActive: this.polarizeTimer > 0,
      polarizeCooldown: this.polarizeCooldown,
      splitActive: this.splitActive,
      discoveredCount,
      totalCavities: this.cavities.length,
      bannerText,
      bannerMode,
      telemetryText,
      winningSiteGrade,
      roundBonus,
    };
  }

  public getPlayerDebug(): { x: number; y: number; angleDeg: number; radiusNorm: number } {
    if (this.phase === 'landing') {
      return {
        x: Math.round(this.queenX),
        y: Math.round(this.queenY),
        angleDeg: Math.round(Phaser.Math.RadToDeg(this.queenSprite?.rotation || 0)),
        radiusNorm: Number((Math.hypot(this.queenX - this.cx, this.queenY - this.cy) / Math.max(1, this.radarRadius)).toFixed(2)),
      };
    }
    const rx = this.cx + Math.cos(this.reticleAngle) * (this.reticleRadiusNorm * this.radarRadius);
    const ry = this.cy + Math.sin(this.reticleAngle) * (this.reticleRadiusNorm * this.radarRadius);
    return {
      x: Math.round(rx),
      y: Math.round(ry),
      angleDeg: Math.round(Phaser.Math.RadToDeg(Phaser.Math.Angle.Wrap(this.reticleAngle - this.sunAngle))),
      radiusNorm: Number(this.reticleRadiusNorm.toFixed(2)),
    };
  }

  private emitHud(winningSiteGrade?: CavitySite['grade'], roundBonus?: number): void {
    this.eventsBus.emit('hud', this.getSnapshot(winningSiteGrade, roundBonus));
  }
}
