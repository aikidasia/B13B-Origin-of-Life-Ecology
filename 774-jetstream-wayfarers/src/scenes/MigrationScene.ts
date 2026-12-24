import Phaser from 'phaser';
import {
  ATLANTIC_CONTINENTS,
  CAMPAIGNS,
  NORTH_AMERICA_CONTINENTS,
} from '../campaigns';
import type { SoundEngine } from '../sound';
import type {
  CampaignConfig,
  GameStateSnapshot,
  HudSnapshot,
  JetStreamDef,
  LegConfig,
  ScreenState,
  SpeciesId,
  Vec2,
} from '../types';

interface WindParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  inJet: boolean;
}

interface FlockMember {
  offsetX: number;
  offsetY: number;
  x: number;
  y: number;
  angle: number;
  phase: number;
  subGroup: number; // 0, 1, 2 for split-flock formation
}

interface ScoutEntity {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  pingTimer: number;
  rings: Array<{ x: number; y: number; radius: number; alpha: number }>;
}

interface WorldLabel {
  text: Phaser.GameObjects.Text;
  kind: 'stopover' | 'city' | 'goal';
}

export interface MigrationSceneHooks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onLegComplete: (summary: {
    species: SpeciesId;
    legIndex: number;
    isFinalLeg: boolean;
    distanceKm: number;
    fatPct: number;
    flockSize: number;
    score: number;
    legName: string;
    goalName: string;
  }) => void;
  onGameOver: (summary: {
    species: SpeciesId;
    legIndex: number;
    reason: string;
    distanceFlownKm: number;
    fatPct: number;
    flockSize: number;
    score: number;
  }) => void;
}

export class MigrationScene extends Phaser.Scene {
  private sfx!: SoundEngine;
  private hooks!: MigrationSceneHooks;

  private screenState: ScreenState = 'title';
  private species: SpeciesId = 'tern';
  private legIndex = 0;
  private campaign: CampaignConfig = CAMPAIGNS.tern;
  private leg: LegConfig = CAMPAIGNS.tern.legs[0];

  // Simulation state
  private simTime = 0;
  private paused = false;
  private score = 0;
  private fat = 100;
  private flockSize = 16;
  private maxFlockSize = 16;

  private playerX = 340;
  private playerY = 240;
  private playerVx = 0;
  private playerVy = 0;
  private playerAngle = 0;

  private isSplit = false;
  private splitTimeLeft = 0;
  private splitCooldown = 0;

  private scoutRevealTimer = 0;
  private scoutCooldown = 0;
  private scout: ScoutEntity = {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 4.5,
    pingTimer: 0,
    rings: [],
  };

  private inJetstream = false;
  private inStopover = false;
  private inCity = false;
  private inStorm = false;
  private stormDamageCooldown = 0;
  private statusTimer = 0;
  private statusMessage = '';
  private statusTone: HudSnapshot['statusTone'] = 'neutral';

  private trail: Array<{ x: number; y: number; inJet: boolean; split: boolean }> = [];
  private trailSampleTimer = 0;
  private windParticles: WindParticle[] = [];
  private flockMembers: FlockMember[] = [];
  private refuelSparkles: Array<{ x: number; y: number; vy: number; alpha: number; color: number }> = [];

  // Input state
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
  };
  private pointerDown = false;
  private pointerScreenX = 0;
  private pointerScreenY = 0;

  // Graphics layers
  private mapBgGfx!: Phaser.GameObjects.Graphics;
  private dynamicGfx!: Phaser.GameObjects.Graphics;
  private flockGfx!: Phaser.GameObjects.Graphics;
  private minimapGfx!: Phaser.GameObjects.Graphics;
  private worldLabels: WorldLabel[] = [];

  private hudEmitAccum = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'MigrationScene' });
  }

  public configure(sound: SoundEngine, hooks: MigrationSceneHooks): void {
    this.sfx = sound;
    this.hooks = hooks;
  }

  public init(): void {
    this.paused = false;
    this.simTime = 0;
    this.pointerDown = false;
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#061120');

    // Create layered vector graphics
    this.mapBgGfx = this.add.graphics().setDepth(0);
    this.dynamicGfx = this.add.graphics().setDepth(10);
    this.flockGfx = this.add.graphics().setDepth(20);
    this.minimapGfx = this.add.graphics().setDepth(50).setScrollFactor(0);

    // Keyboard bindings
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      };
      this.keys.SPACE.on('down', () => {
        if (this.screenState === 'playing') this.triggerSplitFlock();
      });
      this.keys.E.on('down', () => {
        if (this.screenState === 'playing') this.triggerSendScout();
      });
    }

    // Pointer / touch steering
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing') return;
      this.sfx?.unlockAndStartBgm();
      this.pointerDown = true;
      this.pointerScreenX = pointer.x;
      this.pointerScreenY = pointer.y;
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerScreenX = pointer.x;
      this.pointerScreenY = pointer.y;
    });
    this.input.on('pointerup', () => {
      this.pointerDown = false;
    });

    // Responsive camera layout
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyResponsiveZoom(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.applyResponsiveZoom(this.scale.width, this.scale.height);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.clearWorldLabels();
    });

    // Boot into live animated title backdrop
    this.loadLeg('tern', 0, false);
    this.screenState = 'title';
  }

  private applyResponsiveZoom(w: number, h: number): void {
    const cam = this.cameras?.main;
    if (!cam) return;
    // Slightly wider view on smaller screens so hazards and jet streams stay readable
    const baseZoom = Math.min(w / 1280, h / 720);
    const clamped = Phaser.Math.Clamp(baseZoom * 1.04, 0.58, 1.15);
    cam.setZoom(clamped);
  }

  public startCampaign(species: SpeciesId): void {
    this.sfx?.unlockAndStartBgm();
    this.sfx?.playClick();
    this.score = 0;
    this.loadLeg(species, 0, true);
  }

  public startNextLeg(): void {
    this.sfx?.playClick();
    const nextIdx = this.legIndex + 1;
    if (nextIdx < this.campaign.legs.length) {
      this.loadLeg(this.species, nextIdx, true);
    } else {
      this.returnToTitle();
    }
  }

  public retryCurrentLeg(): void {
    this.sfx?.playClick();
    this.loadLeg(this.species, this.legIndex, true);
  }

  public returnToTitle(): void {
    this.screenState = 'title';
    this.pointerDown = false;
    this.clearWorldLabels();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  private loadLeg(species: SpeciesId, legIdx: number, playImmediately: boolean): void {
    this.species = species;
    this.campaign = CAMPAIGNS[species];
    this.legIndex = Phaser.Math.Clamp(legIdx, 0, this.campaign.legs.length - 1);
    this.leg = this.campaign.legs[this.legIndex];

    this.playerX = this.leg.start.x;
    this.playerY = this.leg.start.y;
    const dx = this.leg.goal.x - this.leg.start.x;
    const dy = this.leg.goal.y - this.leg.start.y;
    this.playerAngle = Math.atan2(dy, dx);
    this.playerVx = Math.cos(this.playerAngle) * this.campaign.baseSpeed * 0.5;
    this.playerVy = Math.sin(this.playerAngle) * this.campaign.baseSpeed * 0.5;

    this.fat = 100;
    this.maxFlockSize = this.campaign.initialFlockSize;
    this.flockSize = this.maxFlockSize;
    this.isSplit = false;
    this.splitTimeLeft = 0;
    this.splitCooldown = 0;
    this.scoutRevealTimer = 0;
    this.scoutCooldown = 0;
    this.scout.active = false;
    this.scout.rings = [];
    this.inJetstream = false;
    this.inStopover = false;
    this.inCity = false;
    this.inStorm = false;
    this.stormDamageCooldown = 0;
    this.trail = [{ x: this.playerX, y: this.playerY, inJet: false, split: false }];
    this.refuelSparkles = [];
    this.pointerDown = false;

    this.initFlockMembers();
    this.initWindParticles();
    this.drawStaticMapBackdrop();
    if (playImmediately) {
      this.rebuildWorldLabels();
    } else {
      this.clearWorldLabels();
    }

    this.cameras.main.setBounds(0, 0, this.leg.worldWidth, this.leg.worldHeight);
    this.cameras.main.centerOn(this.playerX, this.playerY);

    if (playImmediately) {
      this.screenState = 'playing';
      this.setStatus(this.leg.briefing, 'neutral', 4.5);
      this.emitHud();
    }
  }

  private initFlockMembers(): void {
    this.flockMembers = [];
    for (let i = 0; i < this.maxFlockSize; i++) {
      const ring = i === 0 ? 0 : 1 + Math.floor((i - 1) / 5);
      const ang = (i * 2.39996) % (Math.PI * 2);
      const dist = ring * 13 + (i % 3) * 4;
      this.flockMembers.push({
        offsetX: Math.cos(ang) * dist,
        offsetY: Math.sin(ang) * dist,
        x: this.playerX + Math.cos(ang) * dist,
        y: this.playerY + Math.sin(ang) * dist,
        angle: this.playerAngle,
        phase: i * 0.72,
        subGroup: i % 3,
      });
    }
  }

  private initWindParticles(): void {
    this.windParticles = [];
    const count = 240;
    for (let i = 0; i < count; i++) {
      this.windParticles.push({
        x: Math.random() * this.leg.worldWidth,
        y: Math.random() * this.leg.worldHeight,
        vx: 0,
        vy: 0,
        life: Math.random() * 2.6,
        maxLife: 1.8 + Math.random() * 1.6,
        inJet: false,
      });
    }
  }

  private clearWorldLabels(): void {
    for (const lbl of this.worldLabels) {
      lbl.text.destroy();
    }
    this.worldLabels = [];
  }

  private rebuildWorldLabels(): void {
    this.clearWorldLabels();
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#d9f8ee',
      backgroundColor: 'rgba(5, 18, 34, 0.78)',
      padding: { x: 6, y: 3 },
    };

    for (const st of this.leg.stopovers) {
      const t = this.add
        .text(st.x, st.y + st.radius + 14, `${st.kind === 'milkweed' ? '✿' : '◈'} ${st.name}`, labelStyle)
        .setOrigin(0.5, 0)
        .setDepth(15);
      this.worldLabels.push({ text: t, kind: 'stopover' });
    }

    for (const city of this.leg.cities) {
      const t = this.add
        .text(city.x, city.y + city.radius + 10, `⚡ ${city.name}`, {
          ...labelStyle,
          color: '#ffd0e0',
          backgroundColor: 'rgba(34, 10, 26, 0.78)',
        })
        .setOrigin(0.5, 0)
        .setDepth(15);
      this.worldLabels.push({ text: t, kind: 'city' });
    }

    const goalLbl = this.add
      .text(this.leg.goal.x, this.leg.goal.y - this.leg.goalRadius - 18, `★ ${this.leg.goalName}`, {
        ...labelStyle,
        fontSize: '15px',
        color: '#ffe89e',
        backgroundColor: 'rgba(10, 28, 48, 0.88)',
      })
      .setOrigin(0.5, 1)
      .setDepth(16);
    this.worldLabels.push({ text: goalLbl, kind: 'goal' });
  }

  private drawStaticMapBackdrop(): void {
    const g = this.mapBgGfx;
    g.clear();

    const w = this.leg.worldWidth;
    const h = this.leg.worldHeight;

    // Deep bathymetric ocean base
    g.fillStyle(0x061120, 1);
    g.fillRect(0, 0, w, h);

    // Subtle lat/lon bathymetry bands
    for (let i = 0; i < 6; i++) {
      const y = (h / 6) * i;
      g.fillStyle(i % 2 === 0 ? 0x081629 : 0x071323, 0.55);
      g.fillRect(0, y, w, h / 6);
    }

    // Graticule grid (latitude & longitude lines)
    g.lineStyle(1, 0x16324f, 0.45);
    const stepX = 160;
    const stepY = 160;
    for (let x = stepX; x < w; x += stepX) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.strokePath();
    }
    for (let y = stepY; y < h; y += stepY) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.strokePath();
    }

    // Subtle Arctic/Equator/Tropic accent lines
    g.lineStyle(1.5, 0x265980, 0.42);
    [0.18, 0.5, 0.82].forEach((ratio) => {
      const y = h * ratio;
      for (let x = 0; x < w; x += 28) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(Math.min(x + 14, w), y);
        g.strokePath();
      }
    });

    // Stylized vector continents
    const continents =
      this.species === 'tern' ? ATLANTIC_CONTINENTS : NORTH_AMERICA_CONTINENTS;
    for (const poly of continents) {
      const pts = poly.points.map((p) => ({ x: p.x * w, y: p.y * h }));
      // Outer coastal glow
      g.lineStyle(6, 0x1d4c73, 0.25);
      g.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.closePath();
      g.strokePath();

      // Landmass fill
      const isWaterFeature = poly.name === 'Great Lakes';
      g.fillStyle(isWaterFeature ? 0x08223d : 0x0e233b, 0.94);
      g.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.closePath();
      g.fillPath();

      // Crisp shoreline vector stroke
      g.lineStyle(1.8, isWaterFeature ? 0x3b86ba : 0x2d6896, 0.78);
      g.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.closePath();
      g.strokePath();
    }

    // Luminous planned migratory flight arc (dashed curve through start -> stopovers -> goal)
    const routePts: Vec2[] = [
      this.leg.start,
      ...this.leg.stopovers.map((s) => ({ x: s.x, y: s.y })),
      this.leg.goal,
    ];
    const arcColor = this.species === 'tern' ? 0x4ce8ff : 0xffb84d;
    g.lineStyle(2, arcColor, 0.28);
    for (let i = 0; i < routePts.length - 1; i++) {
      const a = routePts[i];
      const b = routePts[i + 1];
      const dist = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
      const steps = Math.max(8, Math.floor(dist / 26));
      for (let s = 0; s < steps; s += 2) {
        const t0 = s / steps;
        const t1 = Math.min(1, (s + 1) / steps);
        g.beginPath();
        g.moveTo(Phaser.Math.Linear(a.x, b.x, t0), Phaser.Math.Linear(a.y, b.y, t0));
        g.lineTo(Phaser.Math.Linear(a.x, b.x, t1), Phaser.Math.Linear(a.y, b.y, t1));
        g.strokePath();
      }
    }
  }

  public triggerSplitFlock(): void {
    if (this.screenState !== 'playing') return;
    if (this.isSplit) {
      // Allow early regroup
      this.isSplit = false;
      this.splitCooldown = 1.6;
      this.sfx?.playSplitFlutter();
      return;
    }
    if (this.splitCooldown > 0 || this.fat < 10) return;

    this.fat = Math.max(1, this.fat - 8);
    this.isSplit = true;
    this.splitTimeLeft = 3.5;
    this.sfx?.playSplitFlutter();
    this.setStatus('SPLIT FLOCK — AGILE HAZARD DODGE', 'boost', 2.4);
    if (navigator.vibrate) navigator.vibrate(15);
  }

  public triggerSendScout(): void {
    if (this.screenState !== 'playing') return;
    if (this.scout.active) return;
    if (!this.inStopover && this.scoutCooldown > 0) return;

    const dx = this.leg.goal.x - this.playerX;
    const dy = this.leg.goal.y - this.playerY;
    const len = Math.hypot(dx, dy) || 1;

    this.scout = {
      active: true,
      x: this.playerX,
      y: this.playerY,
      vx: (dx / len) * 520,
      vy: (dy / len) * 520,
      life: 0,
      maxLife: 3.8,
      pingTimer: 0,
      rings: [{ x: this.playerX, y: this.playerY, radius: 14, alpha: 0.95 }],
    };
    this.scoutRevealTimer = 18;
    this.scoutCooldown = this.inStopover ? 6 : 16;
    this.score += 120;
    this.sfx?.playScoutPing();
    this.setStatus('ADVANCE SCOUT DISPATCHED — HIDDEN WINDS & STORMS REVEALED', 'scout', 3.4);
  }

  private setStatus(msg: string, tone: HudSnapshot['statusTone'], durationSec: number): void {
    this.statusMessage = msg;
    this.statusTone = tone;
    this.statusTimer = durationSec;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    if (this.paused) return;
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;

    if (this.screenState === 'title') {
      // Gentle living title-screen camera sweep over the active Atlantic wind map
      this.updateWindParticles(dt);
      const cx =
        this.leg.worldWidth * 0.48 + Math.cos(this.simTime * 0.16) * 320;
      const cy =
        this.leg.worldHeight * 0.48 + Math.sin(this.simTime * 0.13) * 190;
      this.cameras.main.centerOn(cx, cy);
      this.renderDynamicWorld();
      return;
    }

    if (this.screenState !== 'playing') {
      this.updateWindParticles(dt);
      this.renderDynamicWorld();
      return;
    }

    // Cooldowns & timers
    if (this.splitCooldown > 0) this.splitCooldown = Math.max(0, this.splitCooldown - dt);
    if (this.scoutCooldown > 0) this.scoutCooldown = Math.max(0, this.scoutCooldown - dt);
    if (this.scoutRevealTimer > 0) this.scoutRevealTimer = Math.max(0, this.scoutRevealTimer - dt);
    if (this.stormDamageCooldown > 0) this.stormDamageCooldown = Math.max(0, this.stormDamageCooldown - dt);
    if (this.statusTimer > 0) {
      this.statusTimer = Math.max(0, this.statusTimer - dt);
      if (this.statusTimer === 0) this.statusMessage = '';
    }

    if (this.isSplit) {
      this.splitTimeLeft -= dt;
      this.fat = Math.max(0, this.fat - 1.15 * dt);
      if (this.splitTimeLeft <= 0) {
        this.isSplit = false;
        this.splitCooldown = 2.0;
        this.sfx?.playSplitFlutter();
      }
    }

    // Read steering input (WASD/Arrows + Pointer/Touch + Gamepad)
    const steer = this.readSteeringInput();

    // Evaluate wind field (ambient + shifting jet streams)
    const windInfo = this.sampleWind(this.playerX, this.playerY);
    const wasInJet = this.inJetstream;
    this.inJetstream = windInfo.inJet;
    if (this.inJetstream && !wasInJet) {
      this.sfx?.playJetstreamWhoosh();
      this.setStatus('JET STREAM LOCK — SPEED BOOST & FAT SAVED', 'boost', 2.0);
    }

    // Evaluate stopovers (refuel + scout refresh)
    let activeStopover = false;
    for (const st of this.leg.stopovers) {
      const dist = Phaser.Math.Distance.Between(this.playerX, this.playerY, st.x, st.y);
      if (dist <= st.radius + 14) {
        activeStopover = true;
        const prevFat = this.fat;
        this.fat = Math.min(100, this.fat + 36 * dt);
        this.scoutCooldown = Math.min(this.scoutCooldown, 0);
        if (prevFat < 98 && Math.random() < 0.35) {
          this.refuelSparkles.push({
            x: this.playerX + (Math.random() - 0.5) * 44,
            y: this.playerY + (Math.random() - 0.5) * 44,
            vy: -32 - Math.random() * 26,
            alpha: 1,
            color: st.kind === 'milkweed' ? 0xffd269 : 0x3ef29b,
          });
        }
        if (!this.inStopover) {
          this.sfx?.playRefuelChime();
          this.setStatus(
            `REFUELING AT ${st.name.toUpperCase()} — PRESS E TO SEND SCOUT`,
            'refuel',
            2.6
          );
        }
        break;
      }
    }
    this.inStopover = activeStopover;

    // Evaluate light-polluted cities (compass disorientation + fat drain)
    let cityPullX = 0;
    let cityPullY = 0;
    let activeCity = false;
    for (const city of this.leg.cities) {
      const dx = city.x - this.playerX;
      const dy = city.y - this.playerY;
      const dist = Math.hypot(dx, dy);
      const effRadius = this.isSplit ? city.radius * 0.72 : city.radius;
      if (dist < effRadius) {
        activeCity = true;
        const factor = (1 - dist / effRadius) * city.intensity;
        const resist = this.isSplit ? 0.35 : 1.0;
        // Swirling disorientation pull toward bright urban lights
        const ang = Math.atan2(dy, dx) + Math.sin(this.simTime * 5.2) * 0.9;
        cityPullX += Math.cos(ang) * 115 * factor * resist;
        cityPullY += Math.sin(ang) * 115 * factor * resist;
        this.fat = Math.max(0, this.fat - 4.4 * factor * resist * dt);
        if (!this.inCity) {
          this.sfx?.playCityStatic();
          this.setStatus('CITY SKYGLOW — COMPASS DISORIENTED! SPLIT FLOCK', 'warn', 2.2);
        }
      }
    }
    this.inCity = activeCity;

    // Evaluate moving severe storms
    let stormPushX = 0;
    let stormPushY = 0;
    let activeStorm = false;
    for (const st of this.leg.storms) {
      const pos = this.getStormPosition(st);
      const dx = this.playerX - pos.x;
      const dy = this.playerY - pos.y;
      const dist = Math.hypot(dx, dy);
      const effRadius = this.isSplit ? st.radius * 0.7 : st.radius;
      if (dist < effRadius) {
        activeStorm = true;
        const factor = 1 - dist / effRadius;
        const resist = this.isSplit ? 0.36 : 1.0;
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        // Tangential swirl + outward gust
        stormPushX += (nx * 190 - ny * 150) * factor * resist;
        stormPushY += (ny * 190 + nx * 150) * factor * resist;
        this.fat = Math.max(0, this.fat - 5.2 * factor * resist * dt);

        if (!this.inStorm) {
          this.sfx?.playStormWarning();
          this.setStatus('SEVERE STORM FRONT — SPLIT FLOCK TO WEAVE CLEAR', 'warn', 2.4);
        }

        // Flock attrition if deep in storm core without splitting
        if (!this.isSplit && dist < st.radius * 0.62 && this.stormDamageCooldown <= 0) {
          this.flockSize = Math.max(0, this.flockSize - 1);
          this.stormDamageCooldown = 1.15;
          this.cameras.main.shake(180, 0.006);
          if (navigator.vibrate) navigator.vibrate(25);
        }
      }
    }
    this.inStorm = activeStorm;

    // Seasonal solar/jetstream bonus wave (periodic alignment)
    const solarWave = 0.5 + 0.5 * Math.sin(this.simTime * 0.45);
    const solarBonus = solarWave > 0.72 ? 1.1 : 1.0;

    // Steering velocity calculation
    const speedMult = (this.isSplit ? 1.14 : 1.0) * (this.inJetstream ? 1.55 : 1.0) * solarBonus;
    const targetSpeed = this.campaign.baseSpeed * speedMult;

    if (steer.active) {
      const desiredAngle = Math.atan2(steer.y, steer.x);
      const turnRate = this.campaign.turnRate * (this.isSplit ? 1.35 : 1.0);
      this.playerAngle = Phaser.Math.Angle.RotateTo(this.playerAngle, desiredAngle, turnRate * dt);
    }

    const thrustX = Math.cos(this.playerAngle) * targetSpeed;
    const thrustY = Math.sin(this.playerAngle) * targetSpeed;

    // Combine thrust + wind drift + hazard forces smoothly
    const desiredVx = thrustX + windInfo.vx + cityPullX + stormPushX;
    const desiredVy = thrustY + windInfo.vy + cityPullY + stormPushY;
    const blend = Math.min(1, dt * 6.5);
    this.playerVx = Phaser.Math.Linear(this.playerVx, desiredVx, blend);
    this.playerVy = Phaser.Math.Linear(this.playerVy, desiredVy, blend);

    const prevX = this.playerX;
    const prevY = this.playerY;
    this.playerX = Phaser.Math.Clamp(this.playerX + this.playerVx * dt, 36, this.leg.worldWidth - 36);
    this.playerY = Phaser.Math.Clamp(this.playerY + this.playerVy * dt, 36, this.leg.worldHeight - 36);

    // Fat burn (greatly reduced in jet streams, halted in stopovers)
    if (!this.inStopover) {
      const jetDiscount = this.inJetstream ? 0.35 : 1.0;
      this.fat = Math.max(0, this.fat - this.campaign.fatDrainPerSec * jetDiscount * dt);
    }

    // Score increments for forward progress + jetstream riding
    const prevDist = Phaser.Math.Distance.Between(prevX, prevY, this.leg.goal.x, this.leg.goal.y);
    const currDist = Phaser.Math.Distance.Between(this.playerX, this.playerY, this.leg.goal.x, this.leg.goal.y);
    const gainedProgress = Math.max(0, prevDist - currDist);
    this.score += gainedProgress * (this.inJetstream ? 0.45 : 0.25);

    // Update flock boid members
    this.updateFlockMembers(dt);

    // Update trail ribbon
    this.trailSampleTimer += dt;
    if (this.trailSampleTimer >= 0.06) {
      this.trailSampleTimer = 0;
      this.trail.push({
        x: this.playerX,
        y: this.playerY,
        inJet: this.inJetstream,
        split: this.isSplit,
      });
      if (this.trail.length > 95) this.trail.shift();
    }

    // Update advance scout
    this.updateScout(dt);

    // Update wind particles & refuel sparkles
    this.updateWindParticles(dt);
    this.updateSparkles(dt);

    // Smooth camera follow with slight look-ahead
    const lookX = this.playerX + this.playerVx * 0.22;
    const lookY = this.playerY + this.playerVy * 0.22;
    const cam = this.cameras.main;
    cam.scrollX = Phaser.Math.Linear(cam.scrollX, lookX - cam.width * 0.5, Math.min(1, dt * 5.2));
    cam.scrollY = Phaser.Math.Linear(cam.scrollY, lookY - cam.height * 0.5, Math.min(1, dt * 5.2));

    // Check Win / Loss conditions
    if (currDist <= this.leg.goalRadius + 16) {
      this.handleLegComplete();
      return;
    }
    if (this.fat <= 0 || this.flockSize <= 0) {
      this.handleGameOver(
        this.fat <= 0
          ? 'Your flock exhausted its fat reserves before reaching the sanctuary.'
          : 'Severe storms scattered the entire flock before reaching safety.'
      );
      return;
    }

    // Render live frame
    this.renderDynamicWorld();
    this.renderMinimap();

    // Throttle HUD DOM updates to ~15Hz for crisp smooth performance
    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.065) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private readSteeringInput(): { x: number; y: number; active: boolean } {
    let ix = 0;
    let iy = 0;

    if (this.cursors?.left.isDown || this.keys?.A.isDown) ix -= 1;
    if (this.cursors?.right.isDown || this.keys?.D.isDown) ix += 1;
    if (this.cursors?.up.isDown || this.keys?.W.isDown) iy -= 1;
    if (this.cursors?.down.isDown || this.keys?.S.isDown) iy += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (!pad) continue;
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.hypot(ax, ay) > 0.22) {
          ix += ax;
          iy += ay;
        }
        if (pad.buttons[0]?.pressed && !this.isSplit && this.splitCooldown <= 0) {
          this.triggerSplitFlock();
        }
        if (pad.buttons[2]?.pressed && !this.scout.active && (this.inStopover || this.scoutCooldown <= 0)) {
          this.triggerSendScout();
        }
        break;
      }
    }

    if (Math.hypot(ix, iy) > 0.1) {
      const len = Math.hypot(ix, iy);
      return { x: ix / len, y: iy / len, active: true };
    }

    // Pointer / Touch hold steering toward world point
    if (this.pointerDown) {
      const worldPt = this.cameras.main.getWorldPoint(this.pointerScreenX, this.pointerScreenY);
      const dx = worldPt.x - this.playerX;
      const dy = worldPt.y - this.playerY;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        return { x: dx / dist, y: dy / dist, active: true };
      }
    }

    return { x: 0, y: 0, active: false };
  }

  private getShiftedJetPoints(js: JetStreamDef): Vec2[] {
    const shift = Math.sin(this.simTime * js.oscillationFreq + js.phaseOffset) * js.oscillationAmp;
    const p0 = { x: js.points[0].x + shift * 0.18, y: js.points[0].y + shift * 0.45 };
    const p1 = { x: js.points[1].x + shift * 0.48, y: js.points[1].y + shift };
    const p2 = { x: js.points[2].x + shift * 0.18, y: js.points[2].y + shift * 0.45 };
    const samples = 10;
    const out: Vec2[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const u = 1 - t;
      out.push({
        x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
        y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
      });
    }
    return out;
  }

  private sampleWind(x: number, y: number): { vx: number; vy: number; inJet: boolean } {
    let vx = this.leg.ambientWind.x;
    let vy = this.leg.ambientWind.y;
    let inJet = false;

    for (const js of this.leg.jetStreams) {
      if (js.hiddenUntilScouted && this.scoutRevealTimer <= 0) continue;
      const pts = this.getShiftedJetPoints(js);
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const segDx = b.x - a.x;
        const segDy = b.y - a.y;
        const segLenSq = segDx * segDx + segDy * segDy || 1;
        const t = Phaser.Math.Clamp(((x - a.x) * segDx + (y - a.y) * segDy) / segLenSq, 0, 1);
        const projX = a.x + segDx * t;
        const projY = a.y + segDy * t;
        const dist = Math.hypot(x - projX, y - projY);
        if (dist < js.width) {
          const falloff = 1 - dist / js.width;
          const segLen = Math.sqrt(segLenSq);
          vx += (segDx / segLen) * js.strength * (0.55 + 0.45 * falloff);
          vy += (segDy / segLen) * js.strength * (0.55 + 0.45 * falloff);
          inJet = true;
        }
      }
    }

    return { vx, vy, inJet };
  }

  private getStormPosition(st: LegConfig['storms'][number]): Vec2 {
    const t = 0.5 + 0.5 * Math.sin(this.simTime * st.speed + st.phase);
    return {
      x: Phaser.Math.Linear(st.startX, st.endX, t),
      y: Phaser.Math.Linear(st.startY, st.endY, t),
    };
  }

  private updateFlockMembers(dt: number): void {
    const activeCount = Math.min(this.flockSize, this.flockMembers.length);
    const perpX = -Math.sin(this.playerAngle);
    const perpY = Math.cos(this.playerAngle);
    const fwdX = Math.cos(this.playerAngle);
    const fwdY = Math.sin(this.playerAngle);

    for (let i = 0; i < activeCount; i++) {
      const m = this.flockMembers[i];
      let targetX = this.playerX + m.offsetX;
      let targetY = this.playerY + m.offsetY;

      if (this.isSplit) {
        // 3 distinct agile sub-flocks (left, center vanguard, right)
        const lateral = m.subGroup === 0 ? -44 : m.subGroup === 2 ? 44 : 0;
        const forward = m.subGroup === 1 ? 26 : -14;
        targetX = this.playerX + perpX * lateral + fwdX * forward + m.offsetX * 0.42;
        targetY = this.playerY + perpY * lateral + fwdY * forward + m.offsetY * 0.42;
      }

      const lerp = Math.min(1, dt * (this.isSplit ? 9.5 : 7.0));
      m.x = Phaser.Math.Linear(m.x, targetX, lerp);
      m.y = Phaser.Math.Linear(m.y, targetY, lerp);
      m.angle = Phaser.Math.Angle.RotateTo(m.angle, this.playerAngle, dt * 9);
    }
  }

  private updateScout(dt: number): void {
    if (!this.scout.active) return;
    this.scout.life += dt;
    this.scout.x += this.scout.vx * dt;
    this.scout.y += this.scout.vy * dt;
    this.scout.pingTimer += dt;
    if (this.scout.pingTimer >= 0.42) {
      this.scout.pingTimer = 0;
      this.scout.rings.push({ x: this.scout.x, y: this.scout.y, radius: 14, alpha: 0.9 });
    }
    for (const r of this.scout.rings) {
      r.radius += 220 * dt;
      r.alpha = Math.max(0, r.alpha - 0.85 * dt);
    }
    this.scout.rings = this.scout.rings.filter((r) => r.alpha > 0.02);
    if (this.scout.life >= this.scout.maxLife) {
      this.scout.active = false;
    }
  }

  private updateWindParticles(dt: number): void {
    const w = this.leg.worldWidth;
    const h = this.leg.worldHeight;
    for (const p of this.windParticles) {
      p.life += dt;
      if (p.life >= p.maxLife || p.x < 0 || p.x > w || p.y < 0 || p.y > h) {
        p.x = Math.random() * w;
        p.y = Math.random() * h;
        p.life = 0;
        p.maxLife = 1.6 + Math.random() * 1.6;
      }
      const sample = this.sampleWind(p.x, p.y);
      p.vx = sample.vx * 1.15;
      p.vy = sample.vy * 1.15;
      p.inJet = sample.inJet;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  private updateSparkles(dt: number): void {
    for (const s of this.refuelSparkles) {
      s.y += s.vy * dt;
      s.alpha -= 1.2 * dt;
    }
    this.refuelSparkles = this.refuelSparkles.filter((s) => s.alpha > 0.02);
  }

  private handleLegComplete(): void {
    this.screenState =
      this.legIndex >= this.campaign.legs.length - 1 ? 'campaign_complete' : 'leg_complete';
    this.pointerDown = false;
    const bonus = Math.round(this.fat * 10 + this.flockSize * 50);
    this.score += bonus;
    this.sfx?.playGoalFanfare();
    this.emitHud();
    this.hooks?.onLegComplete({
      species: this.species,
      legIndex: this.legIndex,
      isFinalLeg: this.legIndex >= this.campaign.legs.length - 1,
      distanceKm: this.leg.distanceKm,
      fatPct: Math.round(this.fat),
      flockSize: this.flockSize,
      score: Math.round(this.score),
      legName: this.leg.name,
      goalName: this.leg.goalName,
    });
  }

  private handleGameOver(reason: string): void {
    this.screenState = 'gameover';
    this.pointerDown = false;
    this.sfx?.playFailTone();
    this.emitHud();
    const totalDist = Phaser.Math.Distance.Between(
      this.leg.start.x,
      this.leg.start.y,
      this.leg.goal.x,
      this.leg.goal.y
    );
    const remDist = Phaser.Math.Distance.Between(
      this.playerX,
      this.playerY,
      this.leg.goal.x,
      this.leg.goal.y
    );
    const progress = Phaser.Math.Clamp(1 - remDist / (totalDist || 1), 0, 1);
    this.hooks?.onGameOver({
      species: this.species,
      legIndex: this.legIndex,
      reason,
      distanceFlownKm: Math.round(this.leg.distanceKm * progress),
      fatPct: Math.round(this.fat),
      flockSize: this.flockSize,
      score: Math.round(this.score),
    });
  }

  private renderDynamicWorld(): void {
    const g = this.dynamicGfx;
    g.clear();

    // 1. Shifting Jet Streams
    for (const js of this.leg.jetStreams) {
      if (js.hiddenUntilScouted && this.scoutRevealTimer <= 0) continue;
      const pts = this.getShiftedJetPoints(js);
      const isSecret = Boolean(js.hiddenUntilScouted);
      const baseColor = isSecret ? 0xffd15c : this.species === 'tern' ? 0x3de3ff : 0xffb24c;

      // Soft wide luminous ribbon
      g.lineStyle(js.width * 1.18, baseColor, isSecret ? 0.14 : 0.1);
      this.strokePolyline(g, pts);
      g.lineStyle(js.width * 0.56, baseColor, isSecret ? 0.24 : 0.17);
      this.strokePolyline(g, pts);
      g.lineStyle(2.5, baseColor, 0.55);
      this.strokePolyline(g, pts);

      // Animated directional chevrons flowing along jet stream
      const totalSegs = pts.length - 1;
      const chevronCount = 6;
      for (let c = 0; c < chevronCount; c++) {
        const u = ((c / chevronCount) + (this.simTime * 0.28)) % 1;
        const scaled = u * totalSegs;
        const idx = Math.min(totalSegs - 1, Math.floor(scaled));
        const localT = scaled - idx;
        const a = pts[idx];
        const b = pts[idx + 1];
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const cx = Phaser.Math.Linear(a.x, b.x, localT);
        const cy = Phaser.Math.Linear(a.y, b.y, localT);
        this.drawChevron(g, cx, cy, ang, 10, baseColor, 0.75);
      }
    }

    // 2. Animated Wind-Streamline Particles
    for (const p of this.windParticles) {
      const fade = Math.sin((p.life / p.maxLife) * Math.PI);
      const col = p.inJet ? (this.species === 'tern' ? 0x9cf7ff : 0xffe08a) : 0x5696c4;
      const alpha = (p.inJet ? 0.78 : 0.34) * fade;
      const tailScale = p.inJet ? 0.14 : 0.22;
      g.lineStyle(p.inJet ? 2.2 : 1.3, col, alpha);
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - p.vx * tailScale, p.y - p.vy * tailScale);
      g.strokePath();
    }

    // 3. Refueling Stopovers (Wetlands / Milkweed)
    for (const st of this.leg.stopovers) {
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 3.1);
      const col = st.kind === 'milkweed' ? 0xffc64b : 0x3ef29b;
      g.fillStyle(col, 0.11 + pulse * 0.06);
      g.fillCircle(st.x, st.y, st.radius);
      g.lineStyle(2, col, 0.72);
      g.strokeCircle(st.x, st.y, st.radius);
      g.lineStyle(1.5, col, 0.35 + pulse * 0.25);
      g.strokeCircle(st.x, st.y, st.radius * (0.65 + pulse * 0.22));

      // Center sanctuary icon
      g.fillStyle(col, 0.9);
      if (st.kind === 'milkweed') {
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + this.simTime * 0.35;
          g.fillCircle(st.x + Math.cos(a) * 8, st.y + Math.sin(a) * 8, 4.2);
        }
        g.fillStyle(0xfff5cc, 1);
        g.fillCircle(st.x, st.y, 4);
      } else {
        g.strokeCircle(st.x, st.y, 12);
        g.fillCircle(st.x, st.y, 5);
      }
    }

    // 4. Light-Polluted Cities
    for (const city of this.leg.cities) {
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 4.2);
      g.fillStyle(0xb84cff, 0.11);
      g.fillCircle(city.x, city.y, city.radius);
      g.fillStyle(0xff8e42, 0.14 + pulse * 0.05);
      g.fillCircle(city.x, city.y, city.radius * 0.68);
      g.lineStyle(1.6, 0xff70a6, 0.55);
      g.strokeCircle(city.x, city.y, city.radius);

      // Urban street-grid maze lines
      g.lineStyle(1.2, 0xffd27d, 0.48);
      const gridR = city.radius * 0.56;
      for (let off = -gridR; off <= gridR; off += 18) {
        const span = Math.sqrt(Math.max(0, gridR * gridR - off * off));
        g.beginPath();
        g.moveTo(city.x - span, city.y + off);
        g.lineTo(city.x + span, city.y + off);
        g.strokePath();
        g.beginPath();
        g.moveTo(city.x + off, city.y - span);
        g.lineTo(city.x + off, city.y + span);
        g.strokePath();
      }

      // If scout active, highlight safe outer bypass corridor
      if (this.scoutRevealTimer > 0) {
        g.lineStyle(2, 0x3ef29b, 0.45);
        g.strokeCircle(city.x, city.y, city.radius + 26);
      }
    }

    // 5. Severe Moving Storms
    for (const st of this.leg.storms) {
      const pos = this.getStormPosition(st);

      // Predicted storm track (subtle normally, luminous amber when scouted)
      g.lineStyle(
        this.scoutRevealTimer > 0 ? 2.4 : 1.2,
        this.scoutRevealTimer > 0 ? 0xffb84d : 0xff5c7a,
        this.scoutRevealTimer > 0 ? 0.65 : 0.22
      );
      g.beginPath();
      g.moveTo(st.startX, st.startY);
      g.lineTo(st.endX, st.endY);
      g.strokePath();

      // Swirling storm body
      g.fillStyle(0xff3864, 0.14);
      g.fillCircle(pos.x, pos.y, st.radius);
      g.fillStyle(0x9b28ff, 0.16);
      g.fillCircle(pos.x, pos.y, st.radius * 0.62);
      g.lineStyle(2, 0xff5c7a, 0.72);
      g.strokeCircle(pos.x, pos.y, st.radius);

      // Rotating cyclone spiral arms
      g.lineStyle(2.4, 0xff9bb0, 0.65);
      for (let arm = 0; arm < 3; arm++) {
        const baseA = this.simTime * 2.8 + (arm * Math.PI * 2) / 3;
        g.beginPath();
        for (let step = 0; step <= 10; step++) {
          const frac = step / 10;
          const r = 14 + frac * (st.radius * 0.82);
          const a = baseA + frac * 2.1;
          const sx = pos.x + Math.cos(a) * r;
          const sy = pos.y + Math.sin(a) * r;
          if (step === 0) g.moveTo(sx, sy);
          else g.lineTo(sx, sy);
        }
        g.strokePath();
      }
    }

    // 6. Destination Breeding / Overwintering Sanctuary
    const gp = this.leg.goal;
    const gPulse = 0.5 + 0.5 * Math.sin(this.simTime * 3.5);
    g.fillStyle(0x4ce8ff, 0.13 + gPulse * 0.06);
    g.fillCircle(gp.x, gp.y, this.leg.goalRadius);
    g.lineStyle(2.8, 0xffe484, 0.88);
    g.strokeCircle(gp.x, gp.y, this.leg.goalRadius);
    g.lineStyle(1.8, 0x4ce8ff, 0.5 + gPulse * 0.35);
    g.strokeCircle(gp.x, gp.y, this.leg.goalRadius * (0.55 + gPulse * 0.32));
    g.fillStyle(0xffe484, 0.95);
    g.fillCircle(gp.x, gp.y, 8);

    // 7. Advance Scout & Sonar Rings
    if (this.scout.active || this.scout.rings.length > 0) {
      for (const r of this.scout.rings) {
        g.lineStyle(2.2, 0xffcf5c, r.alpha);
        g.strokeCircle(r.x, r.y, r.radius);
      }
      if (this.scout.active) {
        const sang = Math.atan2(this.scout.vy, this.scout.vx);
        g.fillStyle(0xffe794, 1);
        g.fillCircle(this.scout.x, this.scout.y, 7);
        this.drawChevron(g, this.scout.x, this.scout.y, sang, 14, 0xffd15c, 1);
      }
    }

    // 8. Luminous Flight Trail & Flock
    this.renderFlockAndCompass();
  }

  private renderFlockAndCompass(): void {
    const fg = this.flockGfx;
    fg.clear();
    if (this.screenState === 'title') return;

    // Luminous migratory flight trail behind flock
    for (let i = 1; i < this.trail.length; i++) {
      const a = this.trail[i - 1];
      const b = this.trail[i];
      const frac = i / this.trail.length;
      const col = b.inJet
        ? 0x7ef7ff
        : this.species === 'tern'
        ? 0x4ce8ff
        : 0xffa83e;
      fg.lineStyle(b.inJet ? 5.5 * frac : 3.2 * frac, col, frac * (b.inJet ? 0.78 : 0.52));
      fg.beginPath();
      fg.moveTo(a.x, a.y);
      fg.lineTo(b.x, b.y);
      fg.strokePath();
    }

    // Diegetic Geomagnetic Compass Arc & Sun-Azimuth Cue around flock
    const compassR = this.isSplit ? 68 : 48;
    const goalAng = Math.atan2(this.leg.goal.y - this.playerY, this.leg.goal.x - this.playerX);
    const jitter = this.inCity ? Math.sin(this.simTime * 19) * 0.75 : 0;
    const displayAng = goalAng + jitter;
    const compassCol = this.inCity ? 0xd96bff : this.inJetstream ? 0x7ef7ff : 0x4ce8ff;

    fg.lineStyle(1.4, compassCol, 0.35);
    fg.strokeCircle(this.playerX, this.playerY, compassR);

    // Optimal heading arc segment
    fg.lineStyle(3.2, compassCol, 0.9);
    fg.beginPath();
    fg.arc(this.playerX, this.playerY, compassR, displayAng - 0.32, displayAng + 0.32, false);
    fg.strokePath();

    // Pointer pip on geomagnetic arc
    const pipX = this.playerX + Math.cos(displayAng) * (compassR + 9);
    const pipY = this.playerY + Math.sin(displayAng) * (compassR + 9);
    fg.fillStyle(compassCol, 0.95);
    fg.fillCircle(pipX, pipY, 4);

    // Sun-Azimuth solar cue pip (warm gold)
    const sunRad = Phaser.Math.DegToRad(this.getSunAngleDeg() - 90);
    const sunX = this.playerX + Math.cos(sunRad) * (compassR - 7);
    const sunY = this.playerY + Math.sin(sunRad) * (compassR - 7);
    fg.fillStyle(0xffcf5c, 0.85);
    fg.fillCircle(sunX, sunY, 3.2);

    // Refuel sparkles
    for (const s of this.refuelSparkles) {
      fg.fillStyle(s.color, s.alpha);
      fg.fillCircle(s.x, s.y, 3);
    }

    // Draw individual animated flock members
    const activeCount = Math.min(this.flockSize, this.flockMembers.length);
    for (let i = 0; i < activeCount; i++) {
      const m = this.flockMembers[i];
      const flap = Math.sin(this.simTime * (this.species === 'monarch' ? 14 : 11) + m.phase);
      const isLeader = i === 0;
      if (this.species === 'tern') {
        this.drawTernSprite(fg, m.x, m.y, m.angle, flap, isLeader ? 1.2 : 0.9);
      } else {
        this.drawMonarchSprite(fg, m.x, m.y, m.angle, flap, isLeader ? 1.22 : 0.92);
      }
    }
  }

  private drawTernSprite(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    angle: number,
    flap: number,
    scale: number
  ): void {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const span = (12 + flap * 3.5) * scale;
    const sweep = (-3.5 - flap * 1.4) * scale;

    const pt = (fwd: number, side: number) => ({
      x: x + cos * fwd - sin * side,
      y: y + sin * fwd + cos * side,
    });

    const pBeak = pt(9.5 * scale, 0);
    const pLeftWing = pt(sweep, span);
    const pLeftMid = pt(-2.2 * scale, 3.2 * scale);
    const pLeftTail = pt(-9.5 * scale, 2.4 * scale);
    const pTailNotch = pt(-6.2 * scale, 0);
    const pRightTail = pt(-9.5 * scale, -2.4 * scale);
    const pRightMid = pt(-2.2 * scale, -3.2 * scale);
    const pRightWing = pt(sweep, -span);

    g.fillStyle(this.inJetstream ? 0xbefcff : 0xf2fcff, 0.96);
    g.beginPath();
    g.moveTo(pBeak.x, pBeak.y);
    g.lineTo(pLeftWing.x, pLeftWing.y);
    g.lineTo(pLeftMid.x, pLeftMid.y);
    g.lineTo(pLeftTail.x, pLeftTail.y);
    g.lineTo(pTailNotch.x, pTailNotch.y);
    g.lineTo(pRightTail.x, pRightTail.y);
    g.lineTo(pRightMid.x, pRightMid.y);
    g.lineTo(pRightWing.x, pRightWing.y);
    g.closePath();
    g.fillPath();

    g.lineStyle(1, 0x4ce8ff, 0.85);
    g.strokePath();
  }

  private drawMonarchSprite(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    angle: number,
    flap: number,
    scale: number
  ): void {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const span = (7.5 + Math.abs(flap) * 4.2) * scale;

    const pNose = { x: x + cos * 6 * scale, y: y + sin * 6 * scale };
    const pLeftF = { x: x + cos * 2 - sin * span, y: y + sin * 2 + cos * span };
    const pLeftB = { x: x - cos * 5 - sin * (span * 0.72), y: y - sin * 5 + cos * (span * 0.72) };
    const pRightF = { x: x + cos * 2 + sin * span, y: y + sin * 2 - cos * span };
    const pRightB = { x: x - cos * 5 + sin * (span * 0.72), y: y - sin * 5 - cos * (span * 0.72) };
    const pTail = { x: x - cos * 6 * scale, y: y - sin * 6 * scale };

    g.fillStyle(0xff9b26, 0.96);
    g.beginPath();
    g.moveTo(pNose.x, pNose.y);
    g.lineTo(pLeftF.x, pLeftF.y);
    g.lineTo(pLeftB.x, pLeftB.y);
    g.lineTo(pTail.x, pTail.y);
    g.lineTo(pRightB.x, pRightB.y);
    g.lineTo(pRightF.x, pRightF.y);
    g.closePath();
    g.fillPath();

    g.lineStyle(1.1, 0xffe4a0, 0.9);
    g.strokePath();
  }

  private renderMinimap(): void {
    const mg = this.minimapGfx;
    mg.clear();
    if (this.screenState !== 'playing') return;

    const viewW = this.scale.width;
    const viewH = this.scale.height;
    // Hide minimap on ultra-compact heights so bottom left stays spotless
    if (viewH < 430) return;

    const mapW = viewW < 820 ? 128 : 164;
    const mapH = Math.round(mapW * (this.leg.worldHeight / this.leg.worldWidth));
    const ox = 16;
    const oy = viewH - mapH - 16;

    mg.fillStyle(0x051122, 0.84);
    mg.fillRoundedRect(ox, oy, mapW, mapH, 10);
    mg.lineStyle(1.2, 0x3b8ac4, 0.55);
    mg.strokeRoundedRect(ox, oy, mapW, mapH, 10);

    const sx = mapW / this.leg.worldWidth;
    const sy = mapH / this.leg.worldHeight;

    // Stopovers
    for (const st of this.leg.stopovers) {
      mg.fillStyle(st.kind === 'milkweed' ? 0xffc64b : 0x3ef29b, 0.9);
      mg.fillCircle(ox + st.x * sx, oy + st.y * sy, 3);
    }

    // Cities
    for (const c of this.leg.cities) {
      mg.fillStyle(0xb84cff, 0.55);
      mg.fillCircle(ox + c.x * sx, oy + c.y * sy, Math.max(3.5, c.radius * sx));
    }

    // Moving storms
    for (const st of this.leg.storms) {
      const p = this.getStormPosition(st);
      mg.fillStyle(0xff4a6e, 0.72);
      mg.fillCircle(ox + p.x * sx, oy + p.y * sy, Math.max(3.5, st.radius * sx));
    }

    // Goal
    mg.fillStyle(0xffe484, 1);
    mg.fillCircle(ox + this.leg.goal.x * sx, oy + this.leg.goal.y * sy, 4.5);

    // Flock
    mg.fillStyle(this.species === 'tern' ? 0x4ce8ff : 0xffaa3b, 1);
    mg.fillCircle(ox + this.playerX * sx, oy + this.playerY * sy, 4);
  }

  private strokePolyline(g: Phaser.GameObjects.Graphics, pts: Vec2[]): void {
    g.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
    g.strokePath();
  }

  private drawChevron(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    angle: number,
    size: number,
    color: number,
    alpha: number
  ): void {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const tipX = x + cos * size * 0.6;
    const tipY = y + sin * size * 0.6;
    const leftX = x - cos * size * 0.5 - sin * size * 0.55;
    const leftY = y - sin * size * 0.5 + cos * size * 0.55;
    const rightX = x - cos * size * 0.5 + sin * size * 0.55;
    const rightY = y - sin * size * 0.5 - cos * size * 0.55;

    g.lineStyle(2, color, alpha);
    g.beginPath();
    g.moveTo(leftX, leftY);
    g.lineTo(tipX, tipY);
    g.lineTo(rightX, rightY);
    g.strokePath();
  }

  private getSunAngleDeg(): number {
    return (this.leg.sunBaseAngleDeg + this.simTime * 5.5) % 360;
  }

  private getDistanceRemainingKm(): { remainingKm: number; progress01: number } {
    const totalWorld = Phaser.Math.Distance.Between(
      this.leg.start.x,
      this.leg.start.y,
      this.leg.goal.x,
      this.leg.goal.y
    );
    const remWorld = Phaser.Math.Distance.Between(
      this.playerX,
      this.playerY,
      this.leg.goal.x,
      this.leg.goal.y
    );
    const ratio = Phaser.Math.Clamp(remWorld / (totalWorld || 1), 0, 1);
    return {
      remainingKm: this.leg.distanceKm * ratio,
      progress01: 1 - ratio,
    };
  }

  private emitHud(): void {
    const { remainingKm, progress01 } = this.getDistanceRemainingKm();
    this.hooks?.onHudUpdate({
      species: this.species,
      speciesName: this.campaign.name,
      legBadge: this.leg.badge,
      legName: this.leg.name,
      distanceRemainingKm: remainingKm,
      distanceTotalKm: this.leg.distanceKm,
      progress01,
      fatPct: this.fat,
      flockSize: this.flockSize,
      maxFlockSize: this.maxFlockSize,
      score: this.score,
      season: this.leg.season,
      sunAngleDeg: this.getSunAngleDeg(),
      inJetstream: this.inJetstream,
      inStopover: this.inStopover,
      inCity: this.inCity,
      inStorm: this.inStorm,
      isSplit: this.isSplit,
      splitTimeLeft: this.splitTimeLeft,
      splitCooldown: this.splitCooldown,
      scoutActive: this.scoutRevealTimer > 0,
      scoutCooldown: this.scoutCooldown,
      statusMessage: this.statusMessage,
      statusTone: this.statusTone,
    });
  }

  public getStateSnapshot(): GameStateSnapshot {
    const { remainingKm } = this.getDistanceRemainingKm();
    const mappedScreen: ScreenState =
      this.screenState === 'leg_complete' || this.screenState === 'campaign_complete'
        ? 'playing'
        : this.screenState;
    return {
      screen: mappedScreen,
      species: this.species,
      legIndex: this.legIndex,
      score: Math.round(this.score),
      lives: this.flockSize,
      fat: Math.round(this.fat),
      distanceRemainingKm: Math.round(remainingKm),
      player: {
        x: Math.round(this.playerX),
        y: Math.round(this.playerY),
        vx: Math.round(this.playerVx),
        vy: Math.round(this.playerVy),
        isSplit: this.isSplit,
        inJetstream: this.inJetstream,
        inStopover: this.inStopover,
      },
    };
  }
}
