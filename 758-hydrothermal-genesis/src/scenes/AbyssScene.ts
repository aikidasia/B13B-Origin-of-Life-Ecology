import Phaser from 'phaser';
import { COLORS } from '../config';
import type { SoundController } from '../audio';
import type { HudController } from '../hud';
import type { HydrothermalSim } from '../sim';
import type { SimEvent } from '../types';

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface PopupText {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

export class AbyssScene extends Phaser.Scene {
  private sim!: HydrothermalSim;
  private soundCtrl!: SoundController;
  private hud!: HudController;
  private onReadyCallback?: () => void;

  private bg!: Phaser.GameObjects.Image;
  private chimney!: Phaser.GameObjects.Image;
  private fxBack!: Phaser.GameObjects.Graphics;
  private fxFront!: Phaser.GameObjects.Graphics;

  private valveAlk!: Phaser.GameObjects.Image;
  private valveAcid!: Phaser.GameObjects.Image;
  private valveFocus!: Phaser.GameObjects.Image;
  private valveLabels: Phaser.GameObjects.Text[] = [];

  private sulfurLeft!: Phaser.GameObjects.Image;
  private sulfurRight!: Phaser.GameObjects.Image;

  private rnaSprites = new Map<number, Phaser.GameObjects.Image>();
  private lipidSprites = new Map<number, Phaser.GameObjects.Image>();
  private protoSprites = new Map<number, Phaser.GameObjects.Image>();

  private particles: FloatingParticle[] = [];
  private popups: PopupText[] = [];

  // Layout coordinates for the chimney center & height
  private cx = 640;
  private cy = 380;
  private chimneyH = 520;
  private chimneyW = 360;
  private shakeTime = 0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'AbyssScene' });
  }

  public init(data: {
    sim: HydrothermalSim;
    soundCtrl: SoundController;
    hud: HudController;
    onReady?: () => void;
  }): void {
    this.sim = data.sim;
    this.soundCtrl = data.soundCtrl;
    this.hud = data.hud;
    this.onReadyCallback = data.onReady;
  }

  public preload(): void {
    this.load.image('abyss_bg', 'assets/backgrounds/abyss_bg.png');
    this.load.image('chimney', 'assets/sprites/chimney_structure.png');
    this.load.image('valve', 'assets/sprites/valve_wheel.png');
    this.load.image('lipid', 'assets/sprites/lipid_bubble.png');
    this.load.image('rna', 'assets/sprites/rna_strand.png');
    this.load.image('protocell', 'assets/sprites/protocell_base.png');
    this.load.image('protocell_energized', 'assets/sprites/protocell_energized.png');
    this.load.image('sulfur', 'assets/sprites/sulfur_plume.png');
  }

  public create(): void {
    this.rnaSprites.clear();
    this.lipidSprites.clear();
    this.protoSprites.clear();
    this.particles = [];
    this.popups = [];
    this.valveLabels = [];

    this.bg = this.add.image(0, 0, 'abyss_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.fxBack = this.add.graphics().setDepth(2);

    this.chimney = this.add.image(0, 0, 'chimney').setOrigin(0.5, 0.5).setDepth(4);

    // Sulfur fissure sprites (left and right of chimney base)
    this.sulfurLeft = this.add
      .image(0, 0, 'sulfur')
      .setOrigin(0.5, 0.85)
      .setDepth(5)
      .setAlpha(0)
      .setScale(0.1);
    this.sulfurRight = this.add
      .image(0, 0, 'sulfur')
      .setOrigin(0.5, 0.85)
      .setDepth(5)
      .setAlpha(0)
      .setScale(0.1);

    // Interactive in-world mineral valve dials mounted around chimney ports
    this.valveAlk = this.createValve('ALKALINE\nVENT', COLORS.TEAL, () => {
      this.soundCtrl.unlockAndStartBgm();
      // Cycle upward or wrap cleanly on click
      const next = this.sim.alkalineValve >= 0.9 ? 0.35 : this.sim.alkalineValve + 0.12;
      this.sim.setValves(next, this.sim.seawaterValve);
      this.soundCtrl.play('sfx_valve');
      this.tweens.add({ targets: this.valveAlk, angle: this.valveAlk.angle + 45, duration: 160, ease: 'Back.easeOut' });
    });

    this.valveAcid = this.createValve('ACIDIC\nSEAWATER', COLORS.AMBER, () => {
      this.soundCtrl.unlockAndStartBgm();
      const next = this.sim.seawaterValve >= 0.9 ? 0.3 : this.sim.seawaterValve + 0.12;
      this.sim.setValves(this.sim.alkalineValve, next);
      this.soundCtrl.play('sfx_valve');
      this.tweens.add({ targets: this.valveAcid, angle: this.valveAcid.angle - 45, duration: 160, ease: 'Back.easeOut' });
    });

    this.valveFocus = this.createValve('FLUX\nBAFFLE', COLORS.MAGENTA, () => {
      this.soundCtrl.unlockAndStartBgm();
      this.sim.cycleFocus();
      this.tweens.add({ targets: this.valveFocus, angle: this.valveFocus.angle + 60, duration: 180, ease: 'Back.easeOut' });
    });

    this.fxFront = this.add.graphics().setDepth(14);

    // Initial layout & resize hook
    this.layout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Seed ambient deep-sea marine snow particles
    for (let i = 0; i < 36; i++) {
      this.particles.push({
        x: Math.random() * this.scale.width,
        y: Math.random() * this.scale.height,
        vx: (Math.random() - 0.5) * 14,
        vy: -8 - Math.random() * 18,
        r: 1.5 + Math.random() * 2.2,
        color: Math.random() > 0.35 ? 0x14f1d9 : 0xf59e0b,
        alpha: 0.25 + Math.random() * 0.4,
        life: Math.random() * 4,
        maxLife: 4 + Math.random() * 3,
      });
    }

    this.onReadyCallback?.();
  }

  private createValve(label: string, color: string, onClick: () => void): Phaser.GameObjects.Image {
    const img = this.add
      .image(0, 0, 'valve')
      .setDepth(12)
      .setInteractive({ useHandCursor: true });
    img.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      onClick();
    });
    img.on('pointerover', () => img.setTint(0xcffafe));
    img.on('pointerout', () => img.clearTint());

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color,
        align: 'center',
        stroke: '#040a1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(13);
    this.valveLabels.push(txt);
    return img;
  }

  private layout(w: number, h: number): void {
    const coverScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(coverScale);

    // Center chimney cleanly between HUD top and bottom dock
    this.cx = w * 0.5;
    this.cy = h * 0.49;
    this.chimneyH = Math.min(h * 0.78, w * 0.62, 580);
    const chimneyScale = this.chimneyH / 512;
    this.chimneyW = 302 * chimneyScale;
    this.chimney.setPosition(this.cx, this.cy).setScale(chimneyScale);

    const valveScale = Phaser.Math.Clamp(this.chimneyH / 1650, 0.22, 0.36);
    const valveOffsetX = this.chimneyW * 0.74;

    // Lower-left Alkaline Vent Valve
    this.valveAlk.setPosition(this.cx - valveOffsetX, this.cy + this.chimneyH * 0.22).setScale(valveScale);
    this.valveLabels[0]?.setPosition(this.valveAlk.x, this.valveAlk.y + 42 * (valveScale / 0.3));

    // Mid-right Acidic Seawater Intake Gate
    this.valveAcid.setPosition(this.cx + valveOffsetX, this.cy + this.chimneyH * 0.04).setScale(valveScale);
    this.valveLabels[1]?.setPosition(this.valveAcid.x, this.valveAcid.y + 42 * (valveScale / 0.3));

    // Upper-left Flux Baffle Valve
    this.valveFocus.setPosition(this.cx - valveOffsetX, this.cy - this.chimneyH * 0.14).setScale(valveScale * 0.92);
    this.valveLabels[2]?.setPosition(this.valveFocus.x, this.valveFocus.y + 38 * (valveScale / 0.3));

    // Sulfur fissure positions (clear of side valves)
    const sulfurScale = Phaser.Math.Clamp(this.chimneyH / 1080, 0.36, 0.54);
    const sulfurX = Math.min(w * 0.41, this.chimneyW * 1.18);
    this.sulfurLeft.setPosition(this.cx - sulfurX, this.cy + this.chimneyH * 0.35);
    this.sulfurRight.setPosition(this.cx + sulfurX, this.cy + this.chimneyH * 0.35);
    this.sulfurLeft.setData('baseScale', sulfurScale);
    this.sulfurRight.setData('baseScale', sulfurScale);
  }

  /** Convert normalized chimney chamber coords (-1..1 X, 0..1 Y bottom-to-top) to screen pixels */
  private normToWorld(nx: number, ny: number): { x: number; y: number } {
    const x = this.cx + nx * (this.chimneyW * 0.44);
    const bottomY = this.cy + this.chimneyH * 0.31;
    const topY = this.cy - this.chimneyH * 0.33;
    const y = Phaser.Math.Linear(bottomY, topY, ny);
    return { x, y };
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.sim.step(dt);

    // Hide in-world valve labels on title overlay so they don't peek behind the modal card
    const showInWorldLabels = this.sim.screen === 'playing';
    for (const lbl of this.valveLabels) {
      lbl.setVisible(showInWorldLabels);
    }

    // Handle emitted simulation events
    const events = this.sim.consumeEvents();
    for (const ev of events) {
      this.handleSimEvent(ev);
    }

    this.hud.sync(this.sim);
    this.renderEffects(dt);
    this.syncEntities(dt);
    this.updatePopups(dt);

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const mag = (this.shakeTime / 0.35) * 6;
      this.cameras.main.setScroll((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    } else {
      this.cameras.main.setScroll(0, 0);
    }
  }

  private handleSimEvent(ev: SimEvent): void {
    if (ev.type === 'sfx' && ev.sfx) {
      this.soundCtrl.play(ev.sfx);
      return;
    }
    if (ev.type === 'popup' && ev.text) {
      const pos = this.normToWorld(ev.nx ?? 0, ev.ny ?? 0.5);
      this.spawnPopup(ev.text, ev.color ?? COLORS.TEAL, pos.x, pos.y);
      return;
    }
    if (ev.type === 'replicate_burst') {
      const pos = this.normToWorld(ev.nx ?? 0, ev.ny ?? 0.72);
      this.spawnBurst(pos.x, pos.y, 0xffd166, 22);
      this.spawnBurst(pos.x, pos.y, 0xff4d94, 14);
      return;
    }
    if (ev.type === 'encapsulate') {
      const pos = this.normToWorld(ev.nx ?? 0, ev.ny ?? 0.6);
      this.spawnBurst(pos.x, pos.y, 0x14f1d9, 14);
      return;
    }
    if (ev.type === 'sulfur_hit') {
      this.shakeTime = 0.35;
      this.spawnBurst(this.cx, this.cy, 0xbef264, 24);
      return;
    }
    if (ev.type === 'sulfur_deflect') {
      this.spawnBurst(this.cx, this.cy, 0x14f1d9, 20);
      this.spawnBurst(this.cx, this.cy, 0xffd166, 16);
      return;
    }
    if (ev.type === 'harden') {
      this.spawnBurst(this.cx, this.cy, 0xffd166, 16);
    }
  }

  private spawnPopup(message: string, color: string, x: number, y: number): void {
    // Keep at most 4 active popups and push overlapping popups apart vertically
    while (this.popups.length >= 4) {
      const oldest = this.popups.shift();
      oldest?.text.destroy();
    }
    let adjustedY = y;
    for (let pass = 0; pass < 4; pass++) {
      const tooClose = this.popups.some(
        (p) => Math.abs(p.text.x - x) < 180 && Math.abs(p.text.y - adjustedY) < 28,
      );
      if (!tooClose) break;
      adjustedY -= 30;
    }
    adjustedY = Phaser.Math.Clamp(adjustedY, 96, this.scale.height - 120);

    const text = this.add
      .text(x, adjustedY, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#040918',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);
    this.popups.push({ text, vy: -32, life: 0, maxLife: 1.4 });
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 45 + Math.random() * 115;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.2 + Math.random() * 3.0,
        color,
        alpha: 0.95,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
      });
    }
  }

  private renderEffects(dt: number): void {
    const t = this.sim.elapsed;
    this.fxBack.clear();
    this.fxFront.clear();

    // 1. Alkaline Teal Plume rising from lower-left valve into the chimney base
    const alkFlow = this.sim.alkalineValve;
    const alkStart = { x: this.valveAlk.x + 26, y: this.valveAlk.y };
    const alkEnd = this.normToWorld(-0.18, 0.18);
    this.fxBack.lineStyle(5 + alkFlow * 8, 0x14f1d9, 0.25 + alkFlow * 0.35);
    this.fxBack.beginPath();
    this.fxBack.moveTo(alkStart.x, alkStart.y);
    this.fxBack.lineTo(alkEnd.x, alkEnd.y);
    this.fxBack.strokePath();

    // 2. Acidic Amber-Violet Seawater stream sweeping from right valve into mid-chamber
    const acidFlow = this.sim.seawaterValve;
    const acidStart = { x: this.valveAcid.x - 26, y: this.valveAcid.y };
    const acidEnd = this.normToWorld(0.22, 0.44);
    this.fxBack.lineStyle(5 + acidFlow * 8, 0xf59e0b, 0.22 + acidFlow * 0.35);
    this.fxBack.beginPath();
    this.fxBack.moveTo(acidStart.x, acidStart.y);
    this.fxBack.lineTo(acidEnd.x, acidEnd.y);
    this.fxBack.strokePath();

    // Spawn live fluid droplets along both intake streams
    if (Math.random() < 0.35 + alkFlow * 0.4) {
      this.particles.push({
        x: alkStart.x + (Math.random() - 0.5) * 14,
        y: alkStart.y + (Math.random() - 0.5) * 14,
        vx: (alkEnd.x - alkStart.x) * 1.4,
        vy: (alkEnd.y - alkStart.y) * 1.4 - 18,
        r: 2.5 + Math.random() * 2.5,
        color: 0x14f1d9,
        alpha: 0.78,
        life: 0,
        maxLife: 0.75,
      });
    }
    if (Math.random() < 0.35 + acidFlow * 0.4) {
      this.particles.push({
        x: acidStart.x + (Math.random() - 0.5) * 14,
        y: acidStart.y + (Math.random() - 0.5) * 14,
        vx: (acidEnd.x - acidStart.x) * 1.4,
        vy: (acidEnd.y - acidStart.y) * 1.4,
        r: 2.4 + Math.random() * 2.4,
        color: 0xf59e0b,
        alpha: 0.72,
        life: 0,
        maxLife: 0.75,
      });
    }

    // 3. Proton Pump Electric Arcs inside the chimney chambers when ΔpH is strong
    if (this.sim.gradientEfficiency > 0.65) {
      const arcAlpha = this.sim.gradientOptimal ? 0.55 + Math.sin(t * 10) * 0.2 : 0.22;
      const p1 = this.normToWorld(-0.28, 0.26);
      const p2 = this.normToWorld(0.28, 0.26);
      const p3 = this.normToWorld(-0.25, 0.54);
      const p4 = this.normToWorld(0.25, 0.54);

      this.fxFront.lineStyle(2.2, this.sim.gradientOptimal ? 0x14f1d9 : 0x38bdf8, arcAlpha);
      this.drawZigZagArc(this.fxFront, p1.x, p1.y, p2.x, p2.y, t * 8);
      this.drawZigZagArc(this.fxFront, p3.x, p3.y, p4.x, p4.y, t * 8 + 2.1);
    }

    // 4. Membrane Hardening Crystalline Shield Dome around chimney
    if (this.sim.hardenTimer > 0) {
      const pulse = 0.65 + Math.sin(t * 12) * 0.2;
      const rx = this.chimneyW * 0.62;
      const ry = this.chimneyH * 0.46;
      this.fxFront.lineStyle(4, 0xffd166, pulse);
      this.fxFront.strokeEllipse(this.cx, this.cy + 8, rx * 2, ry * 2);
      this.fxFront.fillStyle(0x14f1d9, 0.09);
      this.fxFront.fillEllipse(this.cx, this.cy + 8, rx * 2, ry * 2);
    }

    // 5. Sulfur Spike Telegraph & Eruption Visuals
    const s = this.sim.sulfur;
    const activeSprite = s.side === 'left' ? this.sulfurLeft : this.sulfurRight;
    const inactiveSprite = s.side === 'left' ? this.sulfurRight : this.sulfurLeft;
    inactiveSprite.setAlpha(0);

    if (s.phase === 'warning' || s.phase === 'erupting') {
      const baseScale = (activeSprite.getData('baseScale') as number) || 0.45;
      const isErupt = s.phase === 'erupting';
      activeSprite.setAlpha(isErupt ? 0.98 : 0.45 + Math.sin(t * 14) * 0.25);
      activeSprite.setScale(isErupt ? baseScale * 1.18 : baseScale * 0.72);

      // Toxic vapor stream rushing toward chimney
      if (isErupt) {
        const dir = s.side === 'left' ? 1 : -1;
        this.particles.push({
          x: activeSprite.x,
          y: activeSprite.y - 40,
          vx: dir * (130 + Math.random() * 80),
          vy: -30 - Math.random() * 50,
          r: 4 + Math.random() * 4,
          color: 0xbef264,
          alpha: 0.85,
          life: 0,
          maxLife: 0.65,
        });
      }
    } else {
      activeSprite.setAlpha(0);
    }

    // 6. Update & draw floating particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const fade = 1 - p.life / p.maxLife;
      this.fxFront.fillStyle(p.color, p.alpha * fade);
      this.fxFront.fillCircle(p.x, p.y, p.r);
    }
  }

  private drawZigZagArc(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    phase: number,
  ): void {
    const steps = 6;
    g.beginPath();
    g.moveTo(x1, y1);
    for (let i = 1; i < steps; i++) {
      const u = i / steps;
      const x = Phaser.Math.Linear(x1, x2, u);
      const y = Phaser.Math.Linear(y1, y2, u) + Math.sin(phase + i * 2.4) * 7;
      g.lineTo(x, y);
    }
    g.lineTo(x2, y2);
    g.strokePath();
  }

  private syncEntities(_dt: number): void {
    const baseScale = Phaser.Math.Clamp(this.chimneyH / 2300, 0.16, 0.27);

    // Sync RNA strands
    const activeRnaIds = new Set<number>();
    for (const r of this.sim.rnas) {
      activeRnaIds.add(r.id);
      let spr = this.rnaSprites.get(r.id);
      if (!spr) {
        spr = this.add.image(0, 0, 'rna').setDepth(8);
        this.rnaSprites.set(r.id, spr);
      }
      const pos = this.normToWorld(r.nx, r.ny);
      spr.setPosition(pos.x, pos.y);
      spr.setScale(baseScale * (0.7 + r.maturity * 0.45));
      spr.setAngle(Math.sin(this.sim.elapsed * 2.2 + r.id) * 18);
    }
    for (const [id, spr] of this.rnaSprites) {
      if (!activeRnaIds.has(id)) {
        spr.destroy();
        this.rnaSprites.delete(id);
      }
    }

    // Sync Lipid Bubbles (clickable/tappable!)
    const activeLipidIds = new Set<number>();
    for (const l of this.sim.lipids) {
      activeLipidIds.add(l.id);
      let spr = this.lipidSprites.get(l.id);
      if (!spr) {
        spr = this.add
          .image(0, 0, 'lipid')
          .setDepth(9)
          .setInteractive({ useHandCursor: true });
        spr.on('pointerdown', () => {
          this.soundCtrl.unlockAndStartBgm();
          this.sim.interactLipid(l.id);
        });
        this.lipidSprites.set(l.id, spr);
      }
      const pos = this.normToWorld(l.nx, l.ny);
      spr.setPosition(pos.x, pos.y);
      spr.setScale(baseScale * 0.92 * l.radius);
      spr.setAlpha(0.88);
    }
    for (const [id, spr] of this.lipidSprites) {
      if (!activeLipidIds.has(id)) {
        spr.destroy();
        this.lipidSprites.delete(id);
      }
    }

    // Sync Protocells + Pulsing Core visual cue!
    const activeProtoIds = new Set<number>();
    for (const p of this.sim.protocells) {
      activeProtoIds.add(p.id);
      let spr = this.protoSprites.get(p.id);
      if (!spr) {
        spr = this.add
          .image(0, 0, 'protocell')
          .setDepth(10)
          .setInteractive({ useHandCursor: true });
        spr.on('pointerdown', () => {
          this.soundCtrl.unlockAndStartBgm();
          this.sim.interactProtocell(p.id);
        });
        this.protoSprites.set(p.id, spr);
      }
      const pos = this.normToWorld(p.nx, p.ny);
      spr.setPosition(pos.x, pos.y);

      const targetKey = p.pulsing ? 'protocell_energized' : 'protocell';
      if (spr.texture.key !== targetKey) {
        spr.setTexture(targetKey);
      }

      const pulseBeat = p.pulsing ? 1 + Math.sin(p.pulsePhase) * 0.14 : 1 + Math.sin(p.pulsePhase) * 0.03;
      spr.setScale(baseScale * 1.18 * pulseBeat);

      // Draw rhythmic pulsing core rings & energy arc around protocell
      const ringRadius = 256 * baseScale * 0.62;
      if (p.pulsing) {
        const wave = (p.pulsePhase * 0.35) % 1;
        this.fxFront.lineStyle(3, 0xffd166, (1 - wave) * 0.9);
        this.fxFront.strokeCircle(pos.x, pos.y, ringRadius * (0.9 + wave * 0.75));
        this.fxFront.lineStyle(2.5, 0xff4d94, 0.75);
        this.fxFront.strokeCircle(pos.x, pos.y, ringRadius * (0.7 + Math.sin(p.pulsePhase) * 0.12));
      } else {
        // Subtle energy progress arc
        const pct = p.energy / 100;
        this.fxFront.lineStyle(2.5, 0x14f1d9, 0.6);
        this.fxFront.beginPath();
        this.fxFront.arc(pos.x, pos.y, ringRadius * 1.06, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        this.fxFront.strokePath();
      }
    }
    for (const [id, spr] of this.protoSprites) {
      if (!activeProtoIds.has(id)) {
        spr.destroy();
        this.protoSprites.delete(id);
      }
    }
  }

  private updatePopups(dt: number): void {
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life += dt;
      pop.text.y += pop.vy * dt;
      const t = pop.life / pop.maxLife;
      pop.text.setAlpha(t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) / 0.3));
      if (pop.life >= pop.maxLife) {
        pop.text.destroy();
        this.popups.splice(i, 1);
      }
    }
  }
}
