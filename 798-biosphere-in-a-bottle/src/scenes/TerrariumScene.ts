import Phaser from 'phaser';
import type { BiosphereSim } from '../simulation';
import type { AudioController } from '../audio';

interface Droplet {
  angle: number; // -1.18 .. 1.18 along inner dome arc
  yOffset: number;
  vy: number;
  radius: number;
  sliding: boolean;
  alpha: number;
}

interface MicrobeDot {
  nx: number; // -0.78 .. 0.15 normalized inside soil
  ny: number; // 0.08 .. 0.72 normalized depth inside soil
  phase: number;
  size: number;
}

interface GasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  radius: number;
}

interface SnailAgent {
  sprite: Phaser.GameObjects.Image;
  nx: number; // -0.64 .. 0.34 normalized horizontal across soil/rock
  dir: 1 | -1;
  speed: number;
  bobPhase: number;
  munchTimer: number;
}

export class TerrariumScene extends Phaser.Scene {
  private sim!: BiosphereSim;
  private audio!: AudioController;

  // Layout geometry
  private cx = 640;
  private cy = 380;
  private domeR = 220;

  // Static / layered display objects
  private bgImage!: Phaser.GameObjects.Image;
  private skyGlowGfx!: Phaser.GameObjects.Graphics;
  private lampGfx!: Phaser.GameObjects.Graphics;
  private backGlassGfx!: Phaser.GameObjects.Graphics;
  private substrateGfx!: Phaser.GameObjects.Graphics;
  private waterGfx!: Phaser.GameObjects.Graphics;
  private microbesGfx!: Phaser.GameObjects.Graphics;
  private floraGfx!: Phaser.GameObjects.Graphics;
  private frontGlassGfx!: Phaser.GameObjects.Graphics;
  private dropletsGfx!: Phaser.GameObjects.Graphics;
  private particlesGfx!: Phaser.GameObjects.Graphics;
  private fractureGfx!: Phaser.GameObjects.Graphics;

  private corkSprite!: Phaser.GameObjects.Image;
  private mossRockSprite!: Phaser.GameObjects.Image;
  private fernSprites: Phaser.GameObjects.Image[] = [];
  private snails: SnailAgent[] = [];

  // Interactive hit zone for micro-fracture patching
  private fractureHitZone!: Phaser.GameObjects.Zone;

  // Dynamic simulation VFX pools
  private droplets: Droplet[] = [];
  private microbes: MicrobeDot[] = [];
  private particles: GasParticle[] = [];
  private animTime = 0;
  private patchFlashTimer = 0;
  private lastPatchPos = { x: 0, y: 0 };

  // Bound listeners for clean shutdown
  private onResizeBound?: () => void;
  private onGrazersNudgedBound?: () => void;
  private onLeakPatchedBound?: () => void;

  constructor() {
    super({ key: 'TerrariumScene' });
  }

  public bindSystems(sim: BiosphereSim, audio: AudioController): void {
    this.sim = sim;
    this.audio = audio;
  }

  public preload(): void {
    this.load.image('conservatory_bg', 'assets/backgrounds/conservatory_bg.png');
    this.load.image('snail', 'assets/sprites/snail.png');
    this.load.image('fern', 'assets/sprites/fern.png');
    this.load.image('moss_rock', 'assets/sprites/moss_rock.png');
    this.load.image('cork_seal', 'assets/sprites/cork_seal.png');
  }

  public create(): void {
    this.animTime = 0;
    this.patchFlashTimer = 0;
    this.particles = [];
    this.droplets = [];
    this.microbes = [];
    this.fernSprites = [];
    this.snails = [];

    // 1. Background conservatory workbench
    this.bgImage = this.add.image(0, 0, 'conservatory_bg').setDepth(0);

    // 2. Overhead sunlamp & ambient daylight overlay
    this.skyGlowGfx = this.add.graphics().setDepth(2);
    this.lampGfx = this.add.graphics().setDepth(3);

    // 3. Back glass & interior dome atmosphere
    this.backGlassGfx = this.add.graphics().setDepth(5);

    // 4. Stratified substrate (gravel, charcoal, soil) & cutaway pond
    this.substrateGfx = this.add.graphics().setDepth(8);
    this.waterGfx = this.add.graphics().setDepth(9);
    this.microbesGfx = this.add.graphics().setDepth(10);

    // 5. Lush flora (procedural stems + fern sprites + moss rock)
    this.floraGfx = this.add.graphics().setDepth(11);

    this.mossRockSprite = this.add.image(0, 0, 'moss_rock').setOrigin(0.5, 0.85).setDepth(12);

    for (let i = 0; i < 3; i++) {
      const f = this.add.image(0, 0, 'fern').setOrigin(0.5, 0.92).setDepth(13 + i * 0.1);
      if (i === 1) f.setFlipX(true);
      this.fernSprites.push(f);
    }

    // 6. Cute snail grazers (up to 4)
    const initialXs = [-0.48, -0.14, 0.16, -0.32];
    for (let i = 0; i < 4; i++) {
      const sp = this.add.image(0, 0, 'snail').setOrigin(0.5, 0.88).setDepth(16 + i * 0.1);
      sp.setInteractive({ useHandCursor: true });
      sp.on('pointerdown', () => {
        if (this.sim?.state.screen === 'playing') {
          this.audio?.unlockAndStartBgm();
          this.sim.nudgeGrazers();
        }
      });
      this.snails.push({
        sprite: sp,
        nx: initialXs[i],
        dir: i % 2 === 0 ? 1 : -1,
        speed: 0.045 + i * 0.008,
        bobPhase: i * 1.7,
        munchTimer: 0,
      });
    }

    // 7. Cork & brass seal at dome neck
    this.corkSprite = this.add.image(0, 0, 'cork_seal').setOrigin(0.5, 0.65).setDepth(18);

    // 8. Front glass highlights, droplets, particles, & micro-fracture
    this.dropletsGfx = this.add.graphics().setDepth(20);
    this.frontGlassGfx = this.add.graphics().setDepth(22);
    this.particlesGfx = this.add.graphics().setDepth(24);
    this.fractureGfx = this.add.graphics().setDepth(26);

    // Interactive zone for clicking/tapping the micro-fracture
    this.fractureHitZone = this.add
      .zone(0, 0, 74, 74)
      .setDepth(30)
      .setInteractive({ useHandCursor: true });
    this.fractureHitZone.on('pointerdown', () => {
      if (this.sim?.state.fracture && this.sim.state.screen === 'playing') {
        this.audio?.unlockAndStartBgm();
        this.lastPatchPos = { x: this.fractureHitZone.x, y: this.fractureHitZone.y };
        if (this.sim.patchLeak()) {
          this.spawnPatchBurst(this.lastPatchPos.x, this.lastPatchPos.y);
        }
      }
    });

    // Seed soil microbes
    for (let i = 0; i < 28; i++) {
      this.microbes.push({
        nx: -0.74 + ((i * 37) % 100) / 100 * 0.94,
        ny: 0.12 + ((i * 53) % 100) / 100 * 0.56,
        phase: i * 0.63,
        size: 2.2 + (i % 3) * 1.1,
      });
    }

    // Seed initial condensation droplets
    for (let i = 0; i < 16; i++) {
      this.droplets.push({
        angle: -1.08 + (i / 15) * 2.16,
        yOffset: (i % 4) * 6,
        vy: 0,
        radius: 2 + (i % 3) * 0.9,
        sliding: false,
        alpha: 0.55,
      });
    }

    // Bind sim events for VFX bursts
    this.onGrazersNudgedBound = () => {
      for (const sn of this.snails) {
        sn.munchTimer = 1.6;
        if (sn.sprite.visible) {
          this.spawnMunchParticles(sn.sprite.x, sn.sprite.y - 16);
        }
      }
    };
    this.onLeakPatchedBound = () => {
      this.patchFlashTimer = 0.7;
    };
    if (this.sim) {
      this.sim.on('grazers-nudged', this.onGrazersNudgedBound);
      this.sim.on('leak-patched', this.onLeakPatchedBound);
    }

    // Layout & resize handling
    this.layoutScene();
    this.onResizeBound = () => this.layoutScene();
    this.scale.on('resize', this.onResizeBound);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      if (this.sim && this.onGrazersNudgedBound) {
        this.sim.off('grazers-nudged', this.onGrazersNudgedBound);
      }
      if (this.sim && this.onLeakPatchedBound) {
        this.sim.off('leak-patched', this.onLeakPatchedBound);
      }
    });
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover-fit conservatory background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Compute clear center dome size leaving generous room for left gauges & right controls
    const sideAllowance = w < 720 ? 350 : w < 960 ? 420 : 490;
    const availW = Math.max(180, w - sideAllowance);
    const availH = Math.max(200, h - 135);
    this.domeR = Math.min(availW * 0.48, availH * 0.44, 245);
    this.cx = w * 0.5;
    this.cy = h * 0.56;

    // Position cork stopper snug at the dome's glass neck
    const neckY = this.cy - this.domeR * 1.03;
    const corkScale = (this.domeR * 0.42) / 252;
    this.corkSprite.setPosition(this.cx, neckY).setScale(corkScale);

    // Position moss rock near the pond bank so its mossy clover top pops clearly
    const soilY = this.getSoilY(0.02);
    const rockScale = (this.domeR * 0.34) / 248;
    this.mossRockSprite.setPosition(this.cx + this.domeR * 0.02, soilY + this.domeR * 0.05).setScale(rockScale).setDepth(14.5);
  }

  private getSoilY(nx: number): number {
    // Gentle organic hill on the left, dipping into the cutaway pond on the right (nx > 0.22)
    const base = this.cy + this.domeR * 0.26;
    const hill = Math.sin((nx + 0.8) * 2.4) * this.domeR * 0.06;
    const pondDip = nx > 0.14 ? Math.min(1, (nx - 0.14) / 0.35) * this.domeR * 0.18 : 0;
    return base - hill + pondDip;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.animTime += dt;

    if (this.sim) {
      this.sim.step(dt);
    }

    const s = this.sim?.state;
    if (!s) return;

    this.updateSnails(dt, s.grazers, s.grazeBoostDays > 0);
    this.updateDroplets(dt, s.condensationRate, s.moisture);
    this.updateParticles(dt, s.o2, s.fracture !== null);

    if (this.patchFlashTimer > 0) {
      this.patchFlashTimer = Math.max(0, this.patchFlashTimer - dt);
    }

    this.drawSkyAndLamp(s.daylight, s.controls.light / 100, s.dayProgress);
    this.drawDomeBack(s.daylight, s.co2, s.moisture);
    this.drawSubstrateAndPond(s.algae, s.moisture);
    this.drawMicrobes(s.microbes);
    this.drawFlora(s.producers, s.plantHealth, s.daylight);
    this.drawDroplets();
    this.drawDomeFront(s.moisture);
    this.drawParticles();
    this.drawFracture(s.fracture);
  }

  private updateSnails(dt: number, activeCount: number, boosted: boolean): void {
    const snailScale = (this.domeR * 0.18) / 246;
    const speedMult = boosted ? 2.4 : 1.0;

    for (let i = 0; i < this.snails.length; i++) {
      const sn = this.snails[i];
      const visible = i < activeCount;
      sn.sprite.setVisible(visible);
      if (!visible) continue;

      if (sn.munchTimer > 0) sn.munchTimer = Math.max(0, sn.munchTimer - dt);

      sn.nx += sn.dir * sn.speed * speedMult * dt;
      if (sn.nx > 0.16) {
        sn.nx = 0.16;
        sn.dir = -1;
      } else if (sn.nx < -0.66) {
        sn.nx = -0.66;
        sn.dir = 1;
      }

      const x = this.cx + sn.nx * this.domeR;
      const y = this.getSoilY(sn.nx) + 4;
      const munchHop = sn.munchTimer > 0 ? Math.abs(Math.sin(this.animTime * 14 + sn.bobPhase)) * 4 : 0;
      const squish = 1 + Math.sin(this.animTime * (boosted ? 9 : 3.5) + sn.bobPhase) * 0.04;

      sn.sprite.setPosition(x, y - munchHop);
      sn.sprite.setScale(snailScale * squish, snailScale / squish);
      sn.sprite.setFlipX(sn.dir < 0);
    }
  }

  private updateDroplets(dt: number, condensationRate: number, moisture: number): void {
    const targetCount = Math.floor(8 + condensationRate * 18);
    while (this.droplets.length < targetCount) {
      this.droplets.push({
        angle: -1.15 + Math.random() * 2.3,
        yOffset: 0,
        vy: 0,
        radius: 1.8 + Math.random() * 1.4,
        sliding: false,
        alpha: 0.2,
      });
    }

    for (let i = 0; i < this.droplets.length; i++) {
      const d = this.droplets[i];
      if (!d.sliding) {
        d.alpha = Math.min(0.75, d.alpha + dt * (0.3 + condensationRate * 0.5));
        d.radius += dt * (0.25 + condensationRate * 0.65);
        if (d.radius > 3.6 + (moisture > 65 ? 0 : 0.7)) {
          d.sliding = true;
          d.vy = 14 + Math.random() * 18;
        }
      } else {
        d.vy += 45 * dt;
        d.yOffset += d.vy * dt;
        const maxDrop = this.domeR * 0.72;
        if (d.yOffset > maxDrop) {
          d.angle = -1.12 + Math.random() * 2.24;
          d.yOffset = 0;
          d.vy = 0;
          d.radius = 1.6 + Math.random() * 1.0;
          d.sliding = false;
          d.alpha = 0.15;
        }
      }
    }
  }

  private updateParticles(dt: number, o2: number, hasLeak: boolean): void {
    // Gentle rising O2 oxygen micro-bubbles from plants & pond
    if (this.particles.length < 36 && Math.random() < dt * (2.5 + (o2 / 100) * 5)) {
      const fromPond = Math.random() < 0.45;
      const nx = fromPond ? 0.25 + Math.random() * 0.45 : -0.62 + Math.random() * 0.75;
      const sx = this.cx + nx * this.domeR;
      const sy = this.getSoilY(nx) - 6;
      this.particles.push({
        x: sx,
        y: sy,
        vx: (Math.random() - 0.5) * 10,
        vy: -16 - Math.random() * 16,
        life: 0,
        maxLife: 1.6 + Math.random() * 1.2,
        color: fromPond ? 0xc8f4ff : 0xd9ffe4,
        radius: 2 + Math.random() * 1.6,
      });
    }

    // Hissing silvery-cyan O2 particles escaping from micro-fracture
    const frac = this.sim?.state.fracture;
    if (hasLeak && frac && Math.random() < dt * 26) {
      const pos = this.getFractureWorldPos(frac.angle);
      const outDirX = Math.sin(frac.angle);
      const outDirY = -Math.cos(frac.angle);
      this.particles.push({
        x: pos.x + (Math.random() - 0.5) * 6,
        y: pos.y + (Math.random() - 0.5) * 6,
        vx: outDirX * (55 + Math.random() * 45) + (Math.random() - 0.5) * 20,
        vy: outDirY * (55 + Math.random() * 45) - 10,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.35,
        color: 0xaef2ff,
        radius: 2.4 + Math.random() * 2.0,
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  private spawnMunchParticles(x: number, y: number): void {
    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 42,
        vy: -25 - Math.random() * 35,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.3,
        color: i % 2 === 0 ? 0x7be088 : 0xffe484,
        radius: 2.8,
      });
    }
  }

  private spawnPatchBurst(x: number, y: number): void {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const spd = 45 + Math.random() * 55;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.25,
        color: i % 2 === 0 ? 0x62e896 : 0xfff3b0,
        radius: 3.4,
      });
    }
  }

  private drawSkyAndLamp(daylight: number, lampNorm: number, dayProgress: number): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Subtle day/night ambient tint over conservatory
    this.skyGlowGfx.clear();
    const nightAlpha = Phaser.Math.Clamp((0.65 - daylight) * 0.52, 0, 0.34);
    if (nightAlpha > 0.01) {
      this.skyGlowGfx.fillStyle(0x1b2848, nightAlpha);
      this.skyGlowGfx.fillRect(0, 0, w, h);
    }

    // Warm overhead botanical sunlamp glow cone
    this.lampGfx.clear();
    const lampAlpha = 0.06 + lampNorm * 0.22 * (0.55 + daylight * 0.45);
    const topY = Math.max(0, this.cy - this.domeR * 1.65);
    this.lampGfx.fillStyle(0xffe79b, lampAlpha);
    this.lampGfx.beginPath();
    this.lampGfx.moveTo(this.cx - this.domeR * 0.28, topY);
    this.lampGfx.lineTo(this.cx + this.domeR * 0.28, topY);
    this.lampGfx.lineTo(this.cx + this.domeR * 1.12, this.cy + this.domeR * 0.45);
    this.lampGfx.lineTo(this.cx - this.domeR * 1.12, this.cy + this.domeR * 0.45);
    this.lampGfx.closePath();
    this.lampGfx.fillPath();

    // Small sun/moon arc indicator subtly behind dome top
    const orbitAngle = -Math.PI * 0.85 + dayProgress * Math.PI * 0.7;
    const ox = this.cx + Math.cos(orbitAngle) * this.domeR * 1.24;
    const oy = this.cy + Math.sin(orbitAngle) * this.domeR * 1.12;
    const isDay = dayProgress < 0.65;
    this.lampGfx.fillStyle(isDay ? 0xffd76a : 0xcbd8ff, 0.72);
    this.lampGfx.fillCircle(ox, oy, isDay ? 12 : 9);
  }

  private drawDomeBack(daylight: number, co2: number, moisture: number): void {
    const g = this.backGlassGfx;
    g.clear();
    const r = this.domeR;

    // Soft shadow under wooden pedestal on conservatory table
    g.fillStyle(0x3a2a1c, 0.26);
    g.fillEllipse(this.cx, this.cy + r * 0.82, r * 2.08, r * 0.26);

    // Warm oak base pedestal
    g.fillStyle(0x7c5433, 1);
    g.fillRoundedRect(this.cx - r * 0.98, this.cy + r * 0.64, r * 1.96, r * 0.2, 14);
    g.fillStyle(0x9a6b43, 1);
    g.fillRoundedRect(this.cx - r * 0.94, this.cy + r * 0.64, r * 1.88, r * 0.08, 10);
    g.lineStyle(3, 0x452d1a, 0.9);
    g.strokeRoundedRect(this.cx - r * 0.98, this.cy + r * 0.64, r * 1.96, r * 0.2, 14);

    // Interior glass dome backdrop fill (warm sunlit air vs hazy CO2 vs humid mist)
    const airColor =
      co2 > 70 ? 0xd9d2b8 : daylight > 0.45 ? 0xf2faf4 : 0xbfd4e6;
    const airAlpha = 0.34 + (moisture / 100) * 0.14;
    g.fillStyle(airColor, airAlpha);
    this.traceDomePath(g, r);
    g.fillPath();
  }

  private traceDomePath(g: Phaser.GameObjects.Graphics, r: number): void {
    const baseY = this.cy + r * 0.64;
    const neckHalfW = r * 0.22;
    const neckTopY = this.cy - r * 0.98;

    g.beginPath();
    g.moveTo(this.cx - r * 0.92, baseY);
    g.lineTo(this.cx - r * 0.92, this.cy + r * 0.02);
    // Left curved shoulder up to bottle neck
    g.arc(this.cx, this.cy + r * 0.02, r * 0.92, Math.PI, Math.PI * 1.42, false);
    g.lineTo(this.cx - neckHalfW, neckTopY);
    g.lineTo(this.cx + neckHalfW, neckTopY);
    g.arc(this.cx, this.cy + r * 0.02, r * 0.92, Math.PI * 1.58, Math.PI * 2, false);
    g.lineTo(this.cx + r * 0.92, baseY);
    g.closePath();
  }

  private drawSubstrateAndPond(algae: number, moisture: number): void {
    const g = this.substrateGfx;
    g.clear();
    const r = this.domeR;
    const leftX = this.cx - r * 0.90;
    const rightX = this.cx + r * 0.90;
    const baseY = this.cy + r * 0.63;

    // 1. Bottom drainage gravel layer
    g.fillStyle(0xa89b8a, 1);
    g.fillRoundedRect(leftX, baseY - r * 0.14, r * 1.80, r * 0.14, { tl: 4, tr: 4, bl: 10, br: 10 });
    // Little pebbles
    g.fillStyle(0x7c7062, 0.65);
    for (let i = 0; i < 16; i++) {
      const px = leftX + 12 + (i / 15) * (r * 1.80 - 24);
      const py = baseY - r * 0.07 + ((i % 3) - 1) * 4;
      g.fillEllipse(px, py, 10 + (i % 3) * 3, 6);
    }

    // 2. Activated charcoal filter band
    g.fillStyle(0x3a3735, 0.92);
    g.fillRect(leftX, baseY - r * 0.21, r * 1.80, r * 0.075);

    // 3. Rich loam soil layer (darker when moist, paler when dry)
    const soilColor = moisture < 30 ? 0x7c5d41 : moisture > 72 ? 0x452f1e : 0x5d4029;
    g.fillStyle(soilColor, 1);
    g.beginPath();
    g.moveTo(leftX, baseY - r * 0.20);
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const nx = -0.9 + (i / steps) * 1.8;
      g.lineTo(this.cx + nx * r, this.getSoilY(nx));
    }
    g.lineTo(rightX, baseY - r * 0.20);
    g.closePath();
    g.fillPath();

    // Soft mossy top rim on soil (left/center)
    g.lineStyle(5, 0x5c9c50, 0.85);
    g.beginPath();
    for (let i = 0; i <= 14; i++) {
      const nx = -0.88 + (i / 14) * 1.04;
      const sx = this.cx + nx * r;
      const sy = this.getSoilY(nx);
      if (i === 0) g.moveTo(sx, sy);
      else g.lineTo(sx, sy);
    }
    g.strokePath();

    // 4. Cutaway Pond / Water Pool on the right side
    const wg = this.waterGfx;
    wg.clear();
    const pondLeft = this.cx + r * 0.14;
    const pondRight = this.cx + r * 0.90;
    const waterLevelY = this.cy + r * 0.30 + (1 - moisture / 100) * r * 0.08;
    const pondBottomY = baseY - r * 0.20;

    // Blend pond color from crystal aqua to emerald algae-bloom green
    const algaeT = Phaser.Math.Clamp((algae - 15) / 70, 0, 1);
    const waterColor = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(0x45b6d6),
      Phaser.Display.Color.ValueToColor(0x3f9c46),
      100,
      Math.round(algaeT * 100)
    );
    const wHex = Phaser.Display.Color.GetColor(waterColor.r, waterColor.g, waterColor.b);

    wg.fillStyle(wHex, 0.82);
    wg.beginPath();
    wg.moveTo(pondLeft, waterLevelY);
    for (let i = 0; i <= 8; i++) {
      const px = pondLeft + (i / 8) * (pondRight - pondLeft);
      const wave = Math.sin(this.animTime * 2.6 + i * 0.9) * 2.2;
      wg.lineTo(px, waterLevelY + wave);
    }
    wg.lineTo(pondRight, pondBottomY);
    wg.lineTo(pondLeft + r * 0.08, pondBottomY);
    wg.closePath();
    wg.fillPath();

    // Algae bloom clouds floating inside pond when algae is elevated
    if (algae > 24) {
      const cloudCount = Math.floor((algae - 18) / 10);
      wg.fillStyle(0x63c95b, 0.42 + algaeT * 0.35);
      for (let i = 0; i < cloudCount; i++) {
        const ax = pondLeft + r * 0.12 + ((i * 29) % 100) / 100 * (r * 0.56);
        const ay = waterLevelY + 10 + ((i * 19) % 100) / 100 * (pondBottomY - waterLevelY - 16);
        const drift = Math.sin(this.animTime * 1.4 + i) * 4;
        wg.fillEllipse(ax + drift, ay, 14 + algaeT * 12, 6 + algaeT * 4);
      }
    }

    // Crisp water surface shimmer line
    wg.lineStyle(2, 0xdffaff, 0.75);
    wg.beginPath();
    wg.moveTo(pondLeft + 6, waterLevelY);
    wg.lineTo(pondRight - 8, waterLevelY);
    wg.strokePath();
  }

  private drawMicrobes(microbesLevel: number): void {
    const g = this.microbesGfx;
    g.clear();
    const r = this.domeR;
    const baseY = this.cy + r * 0.63 - r * 0.21;
    const activeDots = Math.floor((microbesLevel / 100) * this.microbes.length);

    for (let i = 0; i < activeDots; i++) {
      const m = this.microbes[i];
      const x = this.cx + m.nx * r;
      const topY = this.getSoilY(m.nx) + 6;
      const y = topY + m.ny * Math.max(12, baseY - topY);
      const pulse = 0.45 + 0.55 * Math.sin(this.animTime * 3.1 + m.phase);

      g.fillStyle(0x88f2c2, 0.28 * pulse);
      g.fillCircle(x, y, m.size * 2.1);
      g.fillStyle(0xf9e58b, 0.85 * pulse);
      g.fillCircle(x, y, m.size);
    }
  }

  private drawFlora(producers: number, plantHealth: number, daylight: number): void {
    const r = this.domeR;
    // Scale fern sprites smoothly with producer biomass
    const growth = Phaser.Math.Clamp(0.45 + (producers / 100) * 0.92, 0.35, 1.38);
    // Tint slightly golden-olive when wilting
    const wiltTint =
      plantHealth < 0.62
        ? Phaser.Display.Color.Interpolate.ColorWithColor(
            Phaser.Display.Color.ValueToColor(0xffffff),
            Phaser.Display.Color.ValueToColor(0xc9b468),
            100,
            Math.round((1 - plantHealth / 0.62) * 100)
          )
        : null;
    const tintHex = wiltTint
      ? Phaser.Display.Color.GetColor(wiltTint.r, wiltTint.g, wiltTint.b)
      : 0xffffff;

    const placements = [
      { nx: -0.56, scaleMult: 0.95, swayOff: 0.0 },
      { nx: -0.02, scaleMult: 1.12, swayOff: 1.4 },
      { nx: -0.34, scaleMult: 0.78, swayOff: 2.7 },
    ];

    const baseScale = (r * 0.56) / 246;
    for (let i = 0; i < this.fernSprites.length; i++) {
      const sp = this.fernSprites[i];
      const p = placements[i];
      const sx = this.cx + p.nx * r;
      const sy = this.getSoilY(p.nx) + 6;
      const sway = Math.sin(this.animTime * (1.2 + daylight * 0.7) + p.swayOff) * 0.045;
      const droop = (1 - plantHealth) * 0.16 * (i === 1 ? 1 : -1);

      sp.setPosition(sx, sy);
      sp.setScale(baseScale * p.scaleMult * growth);
      sp.setRotation(sway + droop);
      if (wiltTint) {
        sp.setTint(tintHex);
      } else {
        sp.clearTint();
      }
    }

    // Extra procedural leafy shoots when producers > 62% (shows lush overgrowth clearly!)
    const g = this.floraGfx;
    g.clear();
    if (producers > 58) {
      const extraShoots = Math.floor((producers - 55) / 7);
      for (let i = 0; i < extraShoots; i++) {
        const nx = -0.72 + (i / Math.max(1, extraShoots)) * 0.84;
        const bx = this.cx + nx * r;
        const by = this.getSoilY(nx) + 2;
        const h = (18 + (i % 3) * 12) * growth;
        const sway = Math.sin(this.animTime * 1.8 + i) * 6;
        g.lineStyle(3, 0x3b7d48, 0.9);
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx + sway, by - h);
        g.strokePath();
        g.fillStyle(plantHealth < 0.6 ? 0x9bb04d : 0x4db563, 0.95);
        g.fillEllipse(bx + sway - 5, by - h, 10, 6);
        g.fillEllipse(bx + sway + 5, by - h + 3, 10, 6);
      }
    }
  }

  private drawDroplets(): void {
    const g = this.dropletsGfx;
    g.clear();
    const r = this.domeR * 0.89;
    const arcCy = this.cy + this.domeR * 0.02;

    for (const d of this.droplets) {
      const ax = this.cx + Math.sin(d.angle) * r;
      const ay = arcCy - Math.cos(d.angle) * r + d.yOffset;
      if (ay > this.cy + this.domeR * 0.36) continue;

      g.fillStyle(0xdff8ff, d.alpha);
      g.fillEllipse(ax, ay, d.radius * 1.7, d.radius * (d.sliding ? 2.6 : 1.9));
      g.fillStyle(0xffffff, d.alpha * 0.9);
      g.fillCircle(ax - d.radius * 0.3, ay - d.radius * 0.35, d.radius * 0.42);
    }
  }

  private drawDomeFront(moisture: number): void {
    const g = this.frontGlassGfx;
    g.clear();
    const r = this.domeR;

    // Subtle misty glass haze at high humidity
    if (moisture > 70) {
      g.fillStyle(0xffffff, ((moisture - 70) / 30) * 0.15);
      this.traceDomePath(g, r * 0.98);
      g.fillPath();
    }

    // Crisp outer glass dome outline
    g.lineStyle(4, 0x4d6b75, 0.72);
    this.traceDomePath(g, r);
    g.strokePath();

    // Inner glass rim gleam
    g.lineStyle(2, 0xffffff, 0.55);
    this.traceDomePath(g, r * 0.975);
    g.strokePath();

    // Curved specular glass reflection arcs (left & right shoulders)
    g.lineStyle(7, 0xffffff, 0.42);
    g.beginPath();
    g.arc(this.cx, this.cy + r * 0.02, r * 0.82, Math.PI * 1.12, Math.PI * 1.36, false);
    g.strokePath();

    g.lineStyle(3.5, 0xffffff, 0.32);
    g.beginPath();
    g.arc(this.cx, this.cy + r * 0.02, r * 0.83, Math.PI * 1.67, Math.PI * 1.84, false);
    g.strokePath();

    // Glass bottle neck lip collar around cork
    const neckHalfW = r * 0.24;
    const neckTopY = this.cy - r * 0.99;
    g.fillStyle(0xd8eef2, 0.65);
    g.fillRoundedRect(this.cx - neckHalfW, neckTopY - 4, neckHalfW * 2, 12, 6);
    g.lineStyle(2.5, 0x4d6b75, 0.8);
    g.strokeRoundedRect(this.cx - neckHalfW, neckTopY - 4, neckHalfW * 2, 12, 6);
  }

  private drawParticles(): void {
    const g = this.particlesGfx;
    g.clear();
    for (const p of this.particles) {
      const alpha = 1 - p.life / p.maxLife;
      g.fillStyle(p.color, alpha * 0.85);
      g.fillCircle(p.x, p.y, p.radius * (0.6 + alpha * 0.5));
    }
  }

  private getFractureWorldPos(angle: number): { x: number; y: number } {
    const r = this.domeR * 0.91;
    const arcCy = this.cy + this.domeR * 0.02;
    return {
      x: this.cx + Math.sin(angle) * r,
      y: arcCy - Math.cos(angle) * r,
    };
  }

  private drawFracture(fracture: { angle: number } | null): void {
    const g = this.fractureGfx;
    g.clear();

    if (this.patchFlashTimer > 0) {
      const a = this.patchFlashTimer / 0.7;
      g.fillStyle(0x52e089, a * 0.55);
      g.fillCircle(this.lastPatchPos.x, this.lastPatchPos.y, 26 * (1.4 - a * 0.4));
    }

    if (!fracture) {
      this.fractureHitZone.setPosition(this.cx, this.cy);
      if (this.fractureHitZone.input?.enabled) {
        this.fractureHitZone.disableInteractive();
      }
      return;
    }

    const pos = this.getFractureWorldPos(fracture.angle);
    this.fractureHitZone.setPosition(pos.x, pos.y);
    if (!this.fractureHitZone.input?.enabled) {
      this.fractureHitZone.setInteractive({ useHandCursor: true });
    }

    // Pulsing warning target ring so the player immediately sees the leak
    const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 8);
    g.lineStyle(3.5, 0xe84848, 0.55 + pulse * 0.45);
    g.strokeCircle(pos.x, pos.y, 22 + pulse * 9);
    g.fillStyle(0xff6b6b, 0.16 + pulse * 0.14);
    g.fillCircle(pos.x, pos.y, 20);

    // Crisp jagged hairline glass crack
    g.lineStyle(3, 0xffffff, 0.95);
    g.beginPath();
    g.moveTo(pos.x - 13, pos.y - 10);
    g.lineTo(pos.x - 3, pos.y - 2);
    g.lineTo(pos.x + 2, pos.y + 4);
    g.lineTo(pos.x + 14, pos.y + 11);
    g.moveTo(pos.x - 3, pos.y - 2);
    g.lineTo(pos.x + 8, pos.y - 11);
    g.moveTo(pos.x + 2, pos.y + 4);
    g.lineTo(pos.x - 9, pos.y + 12);
    g.strokePath();

    g.lineStyle(1.6, 0x2c424d, 0.85);
    g.beginPath();
    g.moveTo(pos.x - 12, pos.y - 9);
    g.lineTo(pos.x - 2, pos.y - 1);
    g.lineTo(pos.x + 3, pos.y + 5);
    g.lineTo(pos.x + 13, pos.y + 12);
    g.strokePath();
  }
}
