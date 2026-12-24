import Phaser from 'phaser';
import { VolcanoSim } from '../sim/volcanoSim';
import { InterventionId } from '../types';

interface MagmaBubble {
  u: number; // -1..1 horizontal offset inside chamber
  v: number; // 0..1 vertical (1=bottom, 0=roof)
  r: number;
  speed: number;
  phase: number;
}

interface SteamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
}

interface CrystalNode {
  u: number;
  v: number;
  size: number;
  threshold: number; // visible when crystalMushPct >= threshold
}

export class CrossSectionScene extends Phaser.Scene {
  private sim!: VolcanoSim;
  private onHotspotAction!: (id: InterventionId) => void;
  private getIsPlaying!: () => boolean;

  private bgImage!: Phaser.GameObjects.Image;
  private stationLeft!: Phaser.GameObjects.Image;
  private stationRight!: Phaser.GameObjects.Image;
  private drillRig!: Phaser.GameObjects.Image;
  private dampenerLeft!: Phaser.GameObjects.Image;
  private dampenerRight!: Phaser.GameObjects.Image;

  private gfxUnder!: Phaser.GameObjects.Graphics;
  private gfxOver!: Phaser.GameObjects.Graphics;
  private scanLabel!: Phaser.GameObjects.Text;
  private hotspotLabels: Phaser.GameObjects.Text[] = [];

  private bubbles: MagmaBubble[] = [];
  private particles: SteamParticle[] = [];
  private crystals: CrystalNode[] = [];
  private elapsed = 0;

  // Cover-fit image transform metrics
  private imgX = 0;
  private imgY = 0;
  private imgW = 1280;
  private imgH = 720;

  constructor() {
    super({ key: 'CrossSectionScene' });
  }

  public bindRuntime(
    sim: VolcanoSim,
    onHotspotAction: (id: InterventionId) => void,
    getIsPlaying: () => boolean
  ): void {
    this.sim = sim;
    this.onHotspotAction = onHotspotAction;
    this.getIsPlaying = getIsPlaying;
  }

  public preload(): void {
    this.load.image('caldera_bg', 'assets/backgrounds/caldera_cross_section.png');
    this.load.image('seismic_station', 'assets/sprites/seismic_station.png');
    this.load.image('drill_rig', 'assets/sprites/drill_rig.png');
    this.load.image('hydraulic_dampener', 'assets/sprites/hydraulic_dampener.png');
  }

  public create(): void {
    this.elapsed = 0;
    this.particles = [];
    this.hotspotLabels = [];
    this.initMagmaEntities();

    // Background geological cross-section
    this.bgImage = this.add.image(0, 0, 'caldera_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Sub-surface dynamic graphics (magma chamber, crystal mush, bubbles, heat sinks, shafts)
    this.gfxUnder = this.add.graphics().setDepth(5);

    // Interactive observatory equipment sprites
    this.stationLeft = this.makeEquipment('seismic_station', 'seismic_charge', 'SEISMIC ARRAY');
    this.stationRight = this.makeEquipment('seismic_station', 'heat_sinks', 'HEAT SINK');
    this.drillRig = this.makeEquipment('drill_rig', 'cold_water', 'INJECT / VENT');
    this.dampenerLeft = this.makeEquipment('hydraulic_dampener', 'dampeners', 'FAULT CLAMP');
    this.dampenerRight = this.makeEquipment('hydraulic_dampener', 'dampeners', 'FAULT CLAMP');

    // Foreground dynamic graphics (steam, shockwaves, eruption plume, sonar grid)
    this.gfxOver = this.add.graphics().setDepth(15);

    this.scanLabel = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#38f2ff',
        backgroundColor: 'rgba(6, 12, 20, 0.82)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20)
      .setVisible(false);

    this.layoutScene(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  private makeEquipment(
    textureKey: string,
    actionId: InterventionId,
    labelText: string
  ): Phaser.GameObjects.Image {
    const img = this.add
      .image(0, 0, textureKey)
      .setOrigin(0.5, 0.85)
      .setDepth(10)
      .setInteractive({ useHandCursor: true });

    img.on('pointerdown', () => {
      if (this.getIsPlaying()) {
        this.onHotspotAction(actionId);
      }
    });
    img.on('pointerover', () => {
      img.setTint(0x9ff7ff);
    });
    img.on('pointerout', () => {
      img.clearTint();
    });

    const lbl = this.add
      .text(0, 0, labelText, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '9px',
        color: '#c9e8ff',
        backgroundColor: 'rgba(7, 11, 17, 0.72)',
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5, 0)
      .setDepth(12);
    lbl.setData('owner', img);
    this.hotspotLabels.push(lbl);

    return img;
  }

  private initMagmaEntities(): void {
    this.bubbles = [];
    for (let i = 0; i < 34; i++) {
      this.bubbles.push({
        u: ((i * 37) % 100) / 50 - 1,
        v: ((i * 53) % 100) / 100,
        r: 3 + (i % 5) * 1.4,
        speed: 0.12 + ((i * 19) % 10) * 0.025,
        phase: i * 0.7,
      });
    }

    this.crystals = [];
    for (let i = 0; i < 58; i++) {
      const angle = i * 2.39996;
      const rad = Math.sqrt((i + 0.5) / 58);
      this.crystals.push({
        u: Math.cos(angle) * rad * 0.92,
        v: 0.14 + (Math.sin(angle) * rad * 0.42 + 0.42),
        size: 7 + (i % 4) * 3.2,
        threshold: 22 + (i / 58) * 68,
      });
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutScene(gameSize.width, gameSize.height);
  }

  private layoutScene(w: number, h: number): void {
    if (!this.bgImage || w <= 0 || h <= 0) return;

    const texW = 2048;
    const texH = 1024;
    const scale = Math.max(w / texW, h / texH);
    this.imgW = texW * scale;
    this.imgH = texH * scale;
    this.imgX = w * 0.5;
    this.imgY = h * 0.5;

    this.bgImage.setPosition(this.imgX, this.imgY).setDisplaySize(this.imgW, this.imgH);

    // Scale equipment proportionally to viewport height
    const eqScale = Phaser.Math.Clamp(h / 720, 0.48, 1.15);

    const pLeft = this.normToWorld(0.27, 0.37);
    this.stationLeft.setPosition(pLeft.x, pLeft.y).setScale(0.24 * eqScale);

    const pRight = this.normToWorld(0.74, 0.37);
    this.stationRight.setPosition(pRight.x, pRight.y).setScale(0.24 * eqScale);

    const pDrill = this.normToWorld(0.50, 0.40);
    this.drillRig.setPosition(pDrill.x, pDrill.y).setScale(0.28 * eqScale);

    const pDampL = this.normToWorld(0.32, 0.57);
    this.dampenerLeft.setPosition(pDampL.x, pDampL.y).setOrigin(0.5, 0.5).setScale(0.2 * eqScale);

    const pDampR = this.normToWorld(0.68, 0.57);
    this.dampenerRight.setPosition(pDampR.x, pDampR.y).setOrigin(0.5, 0.5).setScale(0.2 * eqScale);

    for (const lbl of this.hotspotLabels) {
      const owner = lbl.getData('owner') as Phaser.GameObjects.Image;
      if (owner) {
        lbl.setPosition(owner.x, owner.y + (owner.originY > 0.6 ? 4 : 26 * eqScale));
      }
    }

    const pScan = this.normToWorld(0.5, 0.83);
    this.scanLabel.setPosition(pScan.x, pScan.y);
  }

  private normToWorld(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.imgX - this.imgW * 0.5 + nx * this.imgW,
      y: this.imgY - this.imgH * 0.5 + ny * this.imgH,
    };
  }

  public update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    this.gfxUnder.clear();
    this.gfxOver.clear();

    const t = this.sim.telemetry;
    const w = this.scale.width;
    const h = this.scale.height;

    // Subtle camera shake during deep harmonic tremors or eruption
    if (t.eruptionTriggered) {
      const shake = Math.max(0, 1 - t.eruptionTimer * 0.25) * 9;
      this.cameras.main.setScroll(
        (Math.sin(this.elapsed * 55) * shake) | 0,
        (Math.cos(this.elapsed * 49) * shake) | 0
      );
    } else if (t.deepHarmonic > 0.55) {
      const shake = (t.deepHarmonic - 0.55) * 4.5;
      this.cameras.main.setScroll(
        Math.sin(this.elapsed * 38) * shake,
        Math.cos(this.elapsed * 31) * shake * 0.6
      );
    } else {
      this.cameras.main.setScroll(0, 0);
    }

    this.drawMagmaChamber(dt);
    this.drawShaftsAndHeatSinks();
    this.drawFaultLines();
    this.updateAndDrawParticles(dt);
    this.drawShockwavesAndSonar();

    if (t.eruptionTriggered) {
      this.drawEruptionSequence(w, h);
    }
  }

  private drawMagmaChamber(dt: number): void {
    const t = this.sim.telemetry;
    const center = this.normToWorld(0.5, 0.87);
    const rx = this.imgW * 0.235;
    const ry = this.imgH * 0.145;

    // Silica shifts magma color from fluid basaltic amber-gold (45%) to thick rhyolitic crimson-magenta (75%)
    const silicaNorm = (t.silicaPct - 45) / 30;
    const meltFrac = (100 - t.crystalMushPct) / 100;
    const rCol = Math.round(255 - silicaNorm * 28);
    const gCol = Math.round(158 - silicaNorm * 116);
    const bCol = Math.round(32 + silicaNorm * 58);
    const magmaColor = (rCol << 16) | (gCol << 8) | bCol;

    // Outer thermal glow proportional to liquid melt & gas pressure
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * (2.2 + t.deepHarmonic * 5));
    const glowAlpha = Phaser.Math.Clamp(0.18 + meltFrac * 0.35 + pulse * 0.08, 0.14, 0.62);
    this.gfxUnder.fillStyle(magmaColor, glowAlpha);
    this.gfxUnder.fillEllipse(center.x, center.y, rx * 2.08, ry * 1.95);

    // Bright molten core
    this.gfxUnder.fillStyle(magmaColor, Phaser.Math.Clamp(0.32 + meltFrac * 0.55, 0.28, 0.88));
    this.gfxUnder.fillEllipse(center.x, center.y + ry * 0.08, rx * 1.72, ry * 1.48);

    // Crystal Mush Lattice: solid crystalline blocks visually dominate when crystalMushPct is high!
    const mushColor = 0x1a151b;
    const mushEdge = 0x45353c;
    for (const c of this.crystals) {
      if (t.crystalMushPct < c.threshold) continue;
      const cx = center.x + c.u * rx * 0.84;
      const cy = center.y + (c.v - 0.5) * ry * 1.45;
      const scaleSize = c.size * (this.imgH / 760);
      this.gfxUnder.fillStyle(mushColor, 0.72);
      this.gfxUnder.lineStyle(1, mushEdge, 0.55);
      this.gfxUnder.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 3) * k + 0.3;
        const px = cx + Math.cos(a) * scaleSize;
        const py = cy + Math.sin(a) * scaleSize * 0.75;
        if (k === 0) this.gfxUnder.moveTo(px, py);
        else this.gfxUnder.lineTo(px, py);
      }
      this.gfxUnder.closePath();
      this.gfxUnder.fillPath();
      this.gfxUnder.strokePath();
    }

    // Dynamic Gas Bubbles: rise fast in low-silica magma, get trapped & swell in high-silica magma!
    const riseRate = (1.15 - silicaNorm * 0.92) * (0.4 + meltFrac * 0.8);
    const activeBubbleCount = Math.floor(8 + (t.gasPressurePct / 100) * (this.bubbles.length - 8));
    for (let i = 0; i < activeBubbleCount; i++) {
      const b = this.bubbles[i];
      b.v -= b.speed * riseRate * dt;
      if (b.v < 0.08) {
        if (silicaNorm > 0.62) {
          // Trapped beneath high-silica chamber roof — oscillate & swell!
          b.v = 0.08 + Math.sin(this.elapsed * 3.5 + b.phase) * 0.03;
        } else {
          b.v = 0.96;
        }
      }

      const bx = center.x + b.u * rx * 0.72 + Math.sin(this.elapsed * 2 + b.phase) * 4;
      const by = center.y + (b.v - 0.5) * ry * 1.25;
      const swell = 1 + silicaNorm * 0.55 + (t.gasPressurePct / 100) * 0.45;
      const rad = b.r * swell * (this.imgH / 900);

      const bubbleColor = t.gasPressurePct > 70 ? 0xfff0c2 : 0xffd27d;
      this.gfxUnder.fillStyle(bubbleColor, 0.72);
      this.gfxUnder.fillCircle(bx, by, rad);
      this.gfxUnder.lineStyle(1, 0xffffff, 0.6);
      this.gfxUnder.strokeCircle(bx, by, rad);
    }
  }

  private drawShaftsAndHeatSinks(): void {
    const inv = this.sim.interventions;

    // Central deep-injection borehole shaft from drill rig down toward chamber roof
    const shaftTop = this.normToWorld(0.50, 0.39);
    const shaftBot = this.normToWorld(0.50, 0.74);
    this.gfxUnder.lineStyle(4, 0x2a3b4f, 0.9);
    this.gfxUnder.lineBetween(shaftTop.x, shaftTop.y, shaftBot.x, shaftBot.y);
    this.gfxUnder.lineStyle(1.5, 0x38f2ff, 0.45);
    this.gfxUnder.lineBetween(shaftTop.x, shaftTop.y, shaftBot.x, shaftBot.y);

    // Cold Water Injection active visual
    if (inv.cold_water.activeTimer > 0) {
      const flowY = shaftTop.y + ((this.elapsed * 260) % (shaftBot.y - shaftTop.y));
      this.gfxUnder.lineStyle(5, 0x38f2ff, 0.85);
      this.gfxUnder.lineBetween(shaftTop.x, shaftTop.y, shaftBot.x, shaftBot.y);
      this.gfxOver.fillStyle(0x9ffaff, 0.9);
      this.gfxOver.fillCircle(shaftTop.x, flowY, 6);
      this.spawnParticle(shaftBot.x, shaftBot.y, 0x38f2ff, -28, 12, 0.9);
    }

    // Gas Bleed active visual (relief jet upward from rig manifold)
    if (inv.bleed_gas.activeTimer > 0) {
      const vent = this.normToWorld(0.515, 0.33);
      this.spawnParticle(vent.x, vent.y, 0xd8f8ff, -95, 16, 0.85);
      this.gfxOver.lineStyle(2.5, 0x2ee68a, 0.8);
      this.gfxOver.lineBetween(shaftBot.x + 6, shaftBot.y, vent.x, vent.y);
    }

    // Natural Underground Heat Sinks (flanks at x=0.19 and x=0.81, y=0.61)
    const sinkL = this.normToWorld(0.18, 0.62);
    const sinkR = this.normToWorld(0.82, 0.62);
    const hsActive = inv.heat_sinks.activeTimer > 0;
    const sinkColor = hsActive ? 0x2ee68a : 0x246b82;
    const sinkAlpha = hsActive ? 0.68 : 0.28;

    for (const pt of [sinkL, sinkR]) {
      this.gfxUnder.fillStyle(sinkColor, sinkAlpha);
      this.gfxUnder.fillEllipse(pt.x, pt.y, this.imgW * 0.085, this.imgH * 0.055);
      this.gfxUnder.lineStyle(1.5, hsActive ? 0x8dffca : 0x38f2ff, hsActive ? 0.9 : 0.35);
      this.gfxUnder.strokeEllipse(pt.x, pt.y, this.imgW * 0.085, this.imgH * 0.055);
    }

    if (hsActive) {
      const midL = this.normToWorld(0.36, 0.48);
      const midR = this.normToWorld(0.64, 0.48);
      this.gfxOver.lineStyle(3, 0x2ee68a, 0.85);
      this.gfxOver.lineBetween(midL.x, midL.y, sinkL.x, sinkL.y);
      this.gfxOver.lineBetween(midR.x, midR.y, sinkR.x, sinkR.y);
    }
  }

  private drawFaultLines(): void {
    const t = this.sim.telemetry;
    const dampActive = this.sim.interventions.dampeners.activeTimer > 0;
    const stress = t.faultStressPct / 100;

    const faultColor = dampActive ? 0x2ee68a : stress > 0.62 ? 0xff4757 : 0xffb830;
    const faultAlpha = dampActive ? 0.9 : Phaser.Math.Clamp(0.2 + stress * 0.78, 0.2, 0.95);
    const thickness = dampActive ? 3 : 1.5 + stress * 3.0;

    const leftTop = this.normToWorld(0.28, 0.40);
    const leftMid = this.normToWorld(0.32, 0.57);
    const leftBot = this.normToWorld(0.36, 0.73);

    const rightTop = this.normToWorld(0.72, 0.40);
    const rightMid = this.normToWorld(0.68, 0.57);
    const rightBot = this.normToWorld(0.64, 0.73);

    this.gfxUnder.lineStyle(thickness, faultColor, faultAlpha);
    this.gfxUnder.beginPath();
    this.gfxUnder.moveTo(leftTop.x, leftTop.y);
    this.gfxUnder.lineTo(leftMid.x, leftMid.y);
    this.gfxUnder.lineTo(leftBot.x, leftBot.y);
    this.gfxUnder.strokePath();

    this.gfxUnder.beginPath();
    this.gfxUnder.moveTo(rightTop.x, rightTop.y);
    this.gfxUnder.lineTo(rightMid.x, rightMid.y);
    this.gfxUnder.lineTo(rightBot.x, rightBot.y);
    this.gfxUnder.strokePath();

    // Dampener active clamp halo
    if (dampActive) {
      const pulse = 18 + Math.sin(this.elapsed * 10) * 3;
      this.gfxOver.lineStyle(2, 0x2ee68a, 0.85);
      this.gfxOver.strokeCircle(leftMid.x, leftMid.y, pulse);
      this.gfxOver.strokeCircle(rightMid.x, rightMid.y, pulse);
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    color: number,
    vy: number,
    spreadX: number,
    maxLife: number
  ): void {
    if (this.particles.length > 140) return;
    this.particles.push({
      x: x + (Math.random() - 0.5) * spreadX,
      y,
      vx: (Math.random() - 0.5) * 22,
      vy: vy * (0.75 + Math.random() * 0.5),
      size: 4 + Math.random() * 6,
      alpha: 0.75,
      life: 0,
      maxLife,
      color,
    });
  }

  private updateAndDrawParticles(dt: number): void {
    // Emit calm hydrothermal geyser steam plumes
    for (const g of this.sim.activeGeysers) {
      const p = g.timer / g.duration;
      const env = Math.sin(Math.PI * p);
      if (Math.random() < env * g.intensity * 0.85) {
        const pos = this.normToWorld(g.xNorm, 0.36);
        this.spawnParticle(pos.x, pos.y, 0xd8ecf8, -68 - env * 55, 14, 1.35);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.size += dt * 11;
      const frac = 1 - pt.life / pt.maxLife;
      this.gfxOver.fillStyle(pt.color, pt.alpha * frac * 0.65);
      this.gfxOver.fillCircle(pt.x, pt.y, pt.size);
    }
  }

  private drawShockwavesAndSonar(): void {
    const t = this.sim.telemetry;

    for (const s of this.sim.shockwaves) {
      const pos = this.normToWorld(s.xNorm, s.yNorm);
      const radPx = s.radius * this.imgW;
      this.gfxOver.lineStyle(3, s.color, s.alpha);
      this.gfxOver.strokeCircle(pos.x, pos.y, radPx);
      this.gfxOver.lineStyle(1, 0xffffff, s.alpha * 0.6);
      this.gfxOver.strokeCircle(pos.x, pos.y, radPx * 0.86);
    }

    // Seismic Charge cavity scan overlay
    if (t.cavityScanTimer > 0) {
      const alpha = Math.min(1, t.cavityScanTimer / 1.5) * 0.75;
      const center = this.normToWorld(0.5, 0.85);
      const rx = this.imgW * 0.24;
      const ry = this.imgH * 0.14;

      this.gfxOver.lineStyle(1.5, 0x38f2ff, alpha);
      this.gfxOver.strokeEllipse(center.x, center.y, rx * 2, ry * 1.9);
      this.gfxOver.lineStyle(1, 0x38f2ff, alpha * 0.45);
      for (let i = -3; i <= 3; i++) {
        const gx = center.x + (i / 3.5) * rx;
        this.gfxOver.lineBetween(gx, center.y - ry * 0.85, gx, center.y + ry * 0.85);
      }

      const meltPct = Math.round(100 - t.crystalMushPct);
      this.scanLabel
        .setText(
          `CAVITY SCAN: ${Math.round(t.crystalMushPct)}% SOLID MUSH · ${meltPct}% MELT`
        )
        .setAlpha(alpha)
        .setVisible(true);
    } else {
      this.scanLabel.setVisible(false);
    }
  }

  private drawEruptionSequence(_w: number, _h: number): void {
    const et = this.sim.telemetry.eruptionTimer;
    const p = Phaser.Math.Clamp(et / 2.2, 0, 1);

    const chamberTop = this.normToWorld(0.5, 0.76);
    const ventMouth = this.normToWorld(0.5, 0.36);
    const skyTop = this.normToWorld(0.5, 0.02);

    // Breaching magma conduit
    const conduitW = 16 + p * 34;
    this.gfxOver.fillStyle(0xff4b2b, 0.92);
    this.gfxOver.fillRect(
      ventMouth.x - conduitW * 0.5,
      ventMouth.y,
      conduitW,
      chamberTop.y - ventMouth.y
    );
    this.gfxOver.fillStyle(0xffe17d, 0.9);
    this.gfxOver.fillRect(
      ventMouth.x - conduitW * 0.22,
      ventMouth.y,
      conduitW * 0.44,
      chamberTop.y - ventMouth.y
    );

    // Towering pyroclastic ash column into the stratosphere
    const plumeH = (ventMouth.y - skyTop.y) * p;
    const plumeTopY = ventMouth.y - plumeH;
    this.gfxOver.fillStyle(0x282128, 0.92);
    this.gfxOver.fillEllipse(
      ventMouth.x,
      plumeTopY + plumeH * 0.35,
      conduitW * 3.8 + p * 160,
      plumeH * 1.05
    );

    // Spreading stratospheric umbrella cloud
    if (p > 0.35) {
      const umb = (p - 0.35) / 0.65;
      this.gfxOver.fillStyle(0x1f1920, 0.88 * umb);
      this.gfxOver.fillEllipse(
        ventMouth.x,
        skyTop.y + 34,
        this.imgW * (0.24 + umb * 0.56),
        this.imgH * 0.16
      );
    }

    // Incandescent tephra sparks
    if (Math.random() < 0.9) {
      this.spawnParticle(ventMouth.x, ventMouth.y, 0xff8a2b, -180, 48, 1.1);
      this.spawnParticle(ventMouth.x, ventMouth.y, 0x3b3038, -140, 60, 1.4);
    }
  }
}
