import Phaser from 'phaser';
import type {
  DebrisParticle,
  FloatingCallout,
  FluidZoneId,
  GameScreen,
  PropulsionType,
  ShockwaveRing,
  SparkParticle,
  SwimmerState,
  TargetCluster,
  ZoneBand,
} from '../types';
import { LabAudio } from './audio';
import { LabHud } from './hud';
import {
  CHAMBER_PADDING,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  buildStage,
  getPhysicsNote,
  getZoneAtX,
  sampleFluidAtX,
  stepPropulsionPhysics,
} from './physics';
import { LabRenderer } from './renderer';

export class LabScene extends Phaser.Scene {
  private labRenderer!: LabRenderer;
  private hud!: LabHud;
  private audio = new LabAudio();

  public screen: GameScreen = 'title';
  public score = 0;
  public stage = 1;
  public stageName = 'LAMINAR CALIBRATION';
  public catalystsTotal = 0;
  public paused = false;

  private bands: ZoneBand[] = [];
  private clusters: TargetCluster[] = [];
  private debris: DebrisParticle[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private sparks: SparkParticle[] = [];
  private callouts: FloatingCallout[] = [];

  private player!: SwimmerState;
  private demoSwimmers: SwimmerState[] = [];

  private simTime = 0;
  private lastZoneId: FluidZoneId = 'water';
  private stageClearDelay = 0;
  private lastGamepadSwap = false;

  // Input state
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    one: Phaser.Input.Keyboard.Key;
    two: Phaser.Input.Keyboard.Key;
    three: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
  };
  private pointerDown = false;
  private pointerWorldX = 0;
  private pointerWorldY = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  create(): void {
    // Reset per-run state cleanly on scene start/restart
    this.screen = 'title';
    this.score = 0;
    this.stage = 1;
    this.catalystsTotal = 0;
    this.paused = false;
    this.simTime = 0;
    this.stageClearDelay = 0;
    this.pointerDown = false;
    this.pointerWorldX = 0;
    this.pointerWorldY = 0;

    this.labRenderer = new LabRenderer(this);
    this.audio.init().catch(() => {
      // Non-fatal if audio decode is deferred until user gesture
    });

    this.hud = new LabHud({
      onStart: () => this.startGame(),
      onRetry: () => this.startGame(),
      onSelectEngine: (engine) => this.setPropulsion(engine),
      onToggleMute: () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncHud();
      },
    });

    this.loadStage(1);
    this.initDemoSwimmers();
    this.setupInput();
    this.setupCameraAndResize();

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.labRenderer?.destroy();
    });

    this.syncHud();
    this.syncWindowHandle();
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        one: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        two: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        three: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        m: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M),
        enter: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      };

      this.keys.one.on('down', () => this.setPropulsion('scallop'));
      this.keys.two.on('down', () => this.setPropulsion('whip'));
      this.keys.three.on('down', () => this.setPropulsion('corkscrew'));
      this.keys.m.on('down', () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncHud();
      });

      const tryStartFromKey = () => {
        if (this.screen === 'title' || this.screen === 'gameover') {
          this.startGame();
        }
      };
      this.keys.enter.on('down', tryStartFromKey);
      this.keys.space.on('down', tryStartFromKey);
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing') return;
      this.pointerDown = true;
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerWorldX = wp.x;
      this.pointerWorldY = wp.y;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDown || this.screen !== 'playing') return;
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerWorldX = wp.x;
      this.pointerWorldY = wp.y;
    });

    this.input.on('pointerup', () => {
      this.pointerDown = false;
    });
  }

  private setupCameraAndResize(): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    const applyLayout = (width: number, height: number) => {
      const safeW = Math.max(320, width);
      const safeH = Math.max(240, height);
      // Show full vertical chamber height cleanly while zooming nicely on phones & desktops
      const zoomY = safeH / (WORLD_HEIGHT * 0.94);
      const zoomX = safeW / 1280;
      const zoom = Phaser.Math.Clamp(Math.min(zoomY, Math.max(zoomX, 0.56)), 0.48, 1.25);
      cam.setZoom(zoom);
    };

    applyLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
  }

  private initDemoSwimmers(): void {
    const types: PropulsionType[] = ['scallop', 'whip', 'corkscrew'];
    this.demoSwimmers = types.map((propulsion, idx) => ({
      x: 240 + idx * 520,
      y: 260 + idx * 190,
      vx: 0,
      vy: 0,
      angle: 0,
      propulsion,
      phase: idx * 1.4,
      thrusting: true,
      thrustDirX: 1,
      thrustDirY: 0,
      integrity: 100,
      invulnTimer: 0,
      scallopLockTimer: 0,
      swapRipple: 0,
      trail: [],
    }));
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSwap();
    this.screen = 'playing';
    this.score = 0;
    this.stage = 1;
    this.catalystsTotal = 0;
    this.paused = false;
    this.stageClearDelay = 0;
    this.loadStage(1);
    this.hud.showStageBanner(this.stage, this.stageName);
    this.syncHud();
    this.syncWindowHandle();
  }

  public setPropulsion(type: PropulsionType): void {
    if (this.screen !== 'playing' || !this.player) return;
    if (this.player.propulsion === type) return;
    this.audio.unlockAndStartBgm();
    this.player.propulsion = type;
    this.player.swapRipple = 1;
    this.player.scallopLockTimer = 0;
    this.audio.playSwap();

    const label =
      type === 'scallop' ? 'SCALLOP FLAP' : type === 'whip' ? 'WHIP FLAGELLUM' : 'ROTARY CORKSCREW';
    this.addCallout(this.player.x, this.player.y - 34, label, '#38f2e6');
    this.syncHud();
    this.syncWindowHandle();
  }

  private loadStage(stageNum: number): void {
    const cfg = buildStage(stageNum);
    this.stage = cfg.stage;
    this.stageName = cfg.name;
    this.bands = cfg.bands;
    this.clusters = cfg.clusters;
    this.debris = cfg.debris;
    this.shockwaves = [];
    this.sparks = [];
    this.callouts = [];

    const prevPropulsion: PropulsionType = this.player?.propulsion ?? 'scallop';
    const prevIntegrity = stageNum === 1 ? 100 : Math.min(100, (this.player?.integrity ?? 100) + 25);

    this.player = {
      x: cfg.spawnX,
      y: cfg.spawnY,
      vx: 0,
      vy: 0,
      angle: 0,
      propulsion: prevPropulsion,
      phase: 0,
      thrusting: false,
      thrustDirX: 1,
      thrustDirY: 0,
      integrity: prevIntegrity,
      invulnTimer: 0.6,
      scallopLockTimer: 0,
      swapRipple: 0.8,
      trail: [],
    };

    this.lastZoneId = getZoneAtX(this.player.x, this.bands).id;
    this.labRenderer.rebuildZoneLabels(this.bands);
    this.cameras.main.centerOn(this.player.x + 180, this.player.y);
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    if (this.screen === 'title') {
      this.stepTitleDemo(dt);
      this.labRenderer.updateMotes(dt, this.bands, this.demoSwimmers);
      this.labRenderer.render(
        this.simTime,
        this.bands,
        this.demoSwimmers,
        null,
        this.debris,
        this.clusters,
        this.shockwaves,
        this.sparks,
        this.callouts
      );
      this.syncWindowHandle();
      return;
    }

    if (this.screen === 'playing') {
      this.stepPlayer(dt);
      this.stepDebris(dt);
      this.stepEffects(dt);
      this.checkClusterCollisions();
      this.checkDebrisCollisions();

      if (this.stageClearDelay > 0) {
        this.stageClearDelay -= dt;
        if (this.stageClearDelay <= 0) {
          this.loadStage(this.stage + 1);
          this.hud.showStageBanner(this.stage, this.stageName);
        }
      }

      // Smooth camera tracking with slight look-ahead in velocity direction
      const cam = this.cameras.main;
      const targetX = this.player.x + this.player.vx * 0.28 + Math.cos(this.player.angle) * 55;
      const targetY = this.player.y + this.player.vy * 0.2;
      const curX = cam.scrollX + cam.width * 0.5;
      const curY = cam.scrollY + cam.height * 0.5;
      const lerp = 1 - Math.exp(-5.5 * dt);
      cam.centerOn(curX + (targetX - curX) * lerp, curY + (targetY - curY) * lerp);
    } else {
      // Gameover: gently animate fluid & lingering sparks in background
      this.stepDebris(dt);
      this.stepEffects(dt);
    }

    this.labRenderer.updateMotes(dt, this.bands, [this.player]);
    this.labRenderer.render(
      this.simTime,
      this.bands,
      [this.player],
      this.screen === 'playing' ? this.player : null,
      this.debris,
      this.clusters,
      this.shockwaves,
      this.sparks,
      this.callouts
    );

    this.syncHud();
    this.syncWindowHandle();
  }

  private stepTitleDemo(dt: number): void {
    // Showcase all 3 propulsion shapes swimming across the fluid chamber on the live title screen
    for (let i = 0; i < this.demoSwimmers.length; i++) {
      const s = this.demoSwimmers[i];
      s.angle = Math.sin(this.simTime * 0.9 + i * 2.1) * 0.22;
      s.thrusting = true;
      const fluid = sampleFluidAtX(s.x, this.bands);
      stepPropulsionPhysics(s, fluid, dt, false);

      // Wrap smoothly around chamber for continuous demo
      if (s.x > WORLD_WIDTH - CHAMBER_PADDING - 40) {
        s.x = CHAMBER_PADDING + 40;
        s.trail = [];
      }
      this.pushTrail(s, dt);
    }
    this.stepDebris(dt);

    // Gentle pan across the viscosity zones on the title screen
    const panX = 540 + (Math.sin(this.simTime * 0.22) * 0.5 + 0.5) * 1240;
    this.cameras.main.centerOn(panX, WORLD_HEIGHT * 0.5);
  }

  private stepPlayer(dt: number): void {
    const s = this.player;
    if (s.invulnTimer > 0) s.invulnTimer = Math.max(0, s.invulnTimer - dt);
    if (s.swapRipple > 0) s.swapRipple = Math.max(0, s.swapRipple - dt * 2.6);
    if (s.scallopLockTimer > 0) s.scallopLockTimer = Math.max(0, s.scallopLockTimer - dt);

    // Gather keyboard + pointer + hardware gamepad steering
    let ix = 0;
    let iy = 0;
    let pulseBoost = false;

    if (this.cursors && this.keys) {
      if (this.cursors.left.isDown || this.keys.a.isDown) ix -= 1;
      if (this.cursors.right.isDown || this.keys.d.isDown) ix += 1;
      if (this.cursors.up.isDown || this.keys.w.isDown) iy -= 1;
      if (this.cursors.down.isDown || this.keys.s.isDown) iy += 1;
      if (this.keys.space.isDown) pulseBoost = true;
    }

    // Hardware gamepad support
    const gp = this.pollGamepad();
    if (Math.hypot(gp.x, gp.y) > 0.18) {
      ix = gp.x;
      iy = gp.y;
    }
    if (gp.boost) pulseBoost = true;

    // Direct pointer/touch drag-to-swim
    if (this.pointerDown && Math.hypot(ix, iy) < 0.05) {
      const pointer = this.input.activePointer;
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerWorldX = wp.x;
      this.pointerWorldY = wp.y;
      const dx = this.pointerWorldX - s.x;
      const dy = this.pointerWorldY - s.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        ix = dx / dist;
        iy = dy / dist;
      }
    }

    const inputMag = Math.hypot(ix, iy);
    if (inputMag > 0.05) {
      s.thrusting = true;
      const targetAngle = Math.atan2(iy, ix);
      const turnRate = s.propulsion === 'whip' ? 11.5 : s.propulsion === 'corkscrew' ? 9.5 : 8.5;
      const diff = Phaser.Math.Angle.Wrap(targetAngle - s.angle);
      s.angle = Phaser.Math.Angle.Wrap(s.angle + diff * Math.min(1, turnRate * dt));
    } else {
      s.thrusting = pulseBoost;
    }

    const fluid = sampleFluidAtX(s.x, this.bands);
    const result = stepPropulsionPhysics(s, fluid, dt, pulseBoost);

    if (result.strokeTriggered) {
      this.audio.playStroke(s.propulsion);
    }

    if (result.scallopLocked && s.scallopLockTimer <= 0.05) {
      s.scallopLockTimer = 1.6;
      this.addCallout(s.x, s.y - 36, 'RECIPROCAL LOCK: NET ~0', '#f5b942');
    }

    // Detect crossing viscosity zone boundaries & reward smooth coasting/gliding
    if (fluid.zone.id !== this.lastZoneId) {
      const speed = Math.hypot(s.vx, s.vy);
      if (!s.thrusting && speed > 110) {
        this.score += 50;
        this.addCallout(s.x, s.y - 42, 'LAMINAR GLIDE +50', '#6ef7b2');
      } else {
        this.addCallout(s.x, s.y - 42, `${fluid.zone.name} (${fluid.zone.reLabel})`, fluid.zone.tintHex);
      }
      this.lastZoneId = fluid.zone.id;
    }

    this.pushTrail(s, dt);
  }

  private pollGamepad(): { x: number; y: number; boost: boolean } {
    const pads = navigator.getGamepads?.();
    if (!pads) return { x: 0, y: 0, boost: false };
    let pad: Gamepad | null = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i]) {
        pad = pads[i];
        break;
      }
    }
    if (!pad) return { x: 0, y: 0, boost: false };

    const x = Math.abs(pad.axes[0] ?? 0) > 0.18 ? pad.axes[0] : 0;
    const y = Math.abs(pad.axes[1] ?? 0) > 0.18 ? pad.axes[1] : 0;
    const boost = Boolean(pad.buttons[0]?.pressed || pad.buttons[7]?.pressed);

    const lb = Boolean(pad.buttons[4]?.pressed);
    const rb = Boolean(pad.buttons[5]?.pressed);
    const order: PropulsionType[] = ['scallop', 'whip', 'corkscrew'];
    if ((lb || rb) && !this.lastGamepadSwap) {
      const idx = order.indexOf(this.player.propulsion);
      const next = order[(idx + (rb ? 1 : -1) + order.length) % order.length];
      this.setPropulsion(next);
    }
    this.lastGamepadSwap = lb || rb;

    return { x, y, boost };
  }

  private pushTrail(s: SwimmerState, dt: number): void {
    const color =
      s.propulsion === 'corkscrew'
        ? 0xf5b942
        : s.propulsion === 'whip'
          ? 0x6ef7b2
          : 0x38f2e6;

    const tailX = s.x - Math.cos(s.angle) * 14;
    const tailY = s.y - Math.sin(s.angle) * 14;

    if (
      s.trail.length === 0 ||
      Math.hypot(tailX - s.trail[s.trail.length - 1].x, tailY - s.trail[s.trail.length - 1].y) > 7
    ) {
      s.trail.push({ x: tailX, y: tailY, alpha: 0.9, color });
      if (s.trail.length > 22) s.trail.shift();
    }

    for (let i = s.trail.length - 1; i >= 0; i--) {
      s.trail[i].alpha -= dt * 1.45;
      if (s.trail[i].alpha <= 0) {
        s.trail.splice(i, 1);
      }
    }
  }

  private stepDebris(dt: number): void {
    for (const d of this.debris) {
      if (!d.alive) {
        if (d.dissolve < 1) {
          d.dissolve = Math.min(1, d.dissolve + dt * 2.4);
        }
        continue;
      }

      const z = getZoneAtX(d.x, this.bands);
      // Gentle laminar drift scaled by viscosity
      const driftPush = z.streamSpeed * 0.14;
      d.x += (d.vx + driftPush) * dt;
      d.y += d.vy * dt;
      d.angle += d.spin * dt;

      if (d.x > WORLD_WIDTH - CHAMBER_PADDING - d.radius) {
        d.x = CHAMBER_PADDING + d.radius + 10;
      } else if (d.x < CHAMBER_PADDING + d.radius) {
        d.x = CHAMBER_PADDING + d.radius;
        d.vx = Math.abs(d.vx);
      }

      if (d.y < CHAMBER_PADDING + d.radius) {
        d.y = CHAMBER_PADDING + d.radius;
        d.vy = Math.abs(d.vy);
      } else if (d.y > WORLD_HEIGHT - CHAMBER_PADDING - d.radius) {
        d.y = WORLD_HEIGHT - CHAMBER_PADDING - d.radius;
        d.vy = -Math.abs(d.vy);
      }
    }
  }

  private stepEffects(dt: number): void {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const r = this.shockwaves[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 6.5) + 90 * dt;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.radius >= r.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= Math.exp(-3.2 * dt);
      sp.vy *= Math.exp(-3.2 * dt);
      sp.life -= dt;
      if (sp.life <= 0) {
        this.sparks.splice(i, 1);
      }
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.y += c.vy * dt;
      c.life -= dt;
      if (c.life <= 0) {
        this.callouts.splice(i, 1);
      }
    }
  }

  private checkClusterCollisions(): void {
    const s = this.player;
    for (const c of this.clusters) {
      if (c.collected) continue;
      const dist = Math.hypot(s.x - c.x, s.y - c.y);
      if (dist < c.radius + 22) {
        this.triggerChemicalReaction(c);
      }
    }
  }

  private triggerChemicalReaction(cluster: TargetCluster): void {
    cluster.collected = true;
    this.catalystsTotal += 1;
    this.audio.playBurst();

    // Expanding luminous chemical reaction shockwave
    this.shockwaves.push({
      x: cluster.x,
      y: cluster.y,
      radius: 16,
      maxRadius: cluster.blastRadius,
      alpha: 1,
      color: 0x8dff9a,
    });
    this.shockwaves.push({
      x: cluster.x,
      y: cluster.y,
      radius: 8,
      maxRadius: cluster.blastRadius * 0.7,
      alpha: 0.9,
      color: 0xf5ff8c,
    });

    // Effervescent reaction particles
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + Math.random() * 0.25;
      const spd = 80 + Math.random() * 210;
      this.sparks.push({
        x: cluster.x,
        y: cluster.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
        size: 3 + Math.random() * 3.5,
        color: i % 2 === 0 ? 0x7eff96 : 0xf5ff8c,
      });
    }

    // Clear all nearby floating debris particles within blastRadius
    let cleared = 0;
    for (const d of this.debris) {
      if (!d.alive) continue;
      if (Math.hypot(d.x - cluster.x, d.y - cluster.y) <= cluster.blastRadius) {
        d.alive = false;
        d.dissolve = 0.05;
        cleared += 1;
        for (let k = 0; k < 5; k++) {
          const a = Math.random() * Math.PI * 2;
          this.sparks.push({
            x: d.x,
            y: d.y,
            vx: Math.cos(a) * 90,
            vy: Math.sin(a) * 90,
            life: 0.4,
            maxLife: 0.4,
            size: 2.8,
            color: 0x38f2e6,
          });
        }
      }
    }

    const basePts = 200;
    const clearPts = cleared * 35;
    this.score += basePts + clearPts;
    this.player.integrity = Math.min(100, this.player.integrity + 12);

    const msg =
      cleared > 0
        ? `CATALYST BURST +${basePts + clearPts} (${cleared} DEBRIS CLEARED)`
        : `CATALYST BURST +${basePts}`;
    this.addCallout(cluster.x, cluster.y - 26, msg, '#9bff8f');
    this.cameras.main.shake(140, 0.004);
    navigator.vibrate?.(18);

    // Check stage completion
    const remaining = this.clusters.filter((cl) => !cl.collected).length;
    if (remaining === 0 && this.stageClearDelay <= 0) {
      this.score += 300;
      this.stageClearDelay = 1.35;
      this.audio.playStageClear();
      this.addCallout(this.player.x, this.player.y - 54, `STAGE ${this.stage} CLEARED! +300`, '#ffd269');
    }
  }

  private checkDebrisCollisions(): void {
    const s = this.player;
    if (s.invulnTimer > 0) return;

    for (const d of this.debris) {
      if (!d.alive) continue;
      const dx = s.x - d.x;
      const dy = s.y - d.y;
      const dist = Math.hypot(dx, dy);
      const minDist = d.radius + 17;
      if (dist < minDist && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;

        // Separate & dampen momentum
        s.x = d.x + nx * (minDist + 2);
        s.y = d.y + ny * (minDist + 2);
        s.vx = nx * 135;
        s.vy = ny * 135;
        d.vx -= nx * 32;
        d.vy -= ny * 32;

        s.integrity = Math.max(0, s.integrity - 20);
        s.invulnTimer = 0.85;
        this.audio.playDebrisHit();
        this.cameras.main.shake(120, 0.005);
        navigator.vibrate?.(25);
        this.addCallout(s.x, s.y - 28, 'DEBRIS IMPACT -20%', '#ff857a');

        for (let i = 0; i < 10; i++) {
          const a = Math.random() * Math.PI * 2;
          this.sparks.push({
            x: (s.x + d.x) * 0.5,
            y: (s.y + d.y) * 0.5,
            vx: Math.cos(a) * 110,
            vy: Math.sin(a) * 110,
            life: 0.35,
            maxLife: 0.35,
            size: 2.6,
            color: 0xff857a,
          });
        }

        if (s.integrity <= 0) {
          this.screen = 'gameover';
          this.pointerDown = false;
          this.audio.playGameOver();
          this.syncHud();
          this.syncWindowHandle();
        }
        break;
      }
    }
  }

  private addCallout(x: number, y: number, text: string, color: string): void {
    let adjustedY = y;
    for (const existing of this.callouts) {
      if (Math.abs(existing.x - x) < 120 && Math.abs(existing.y - adjustedY) < 24) {
        adjustedY = existing.y - 24;
      }
    }
    this.callouts.push({
      x,
      y: adjustedY,
      vy: -34,
      text,
      color,
      life: 1.35,
      maxLife: 1.35,
    });
  }

  private syncHud(): void {
    const fluid = sampleFluidAtX(this.player.x, this.bands);
    const speed = Math.hypot(this.player.vx, this.player.vy);
    const collected = this.clusters.filter((c) => c.collected).length;

    this.hud.update({
      screen: this.screen,
      score: this.score,
      stage: this.stage,
      stageName: this.stageName,
      clustersCollected: collected,
      clustersTotal: this.clusters.length,
      catalystsTotal: this.catalystsTotal,
      integrity: this.player.integrity,
      propulsion: this.player.propulsion,
      zoneId: fluid.zone.id,
      zoneName: fluid.zone.name,
      zoneTintHex: fluid.zone.tintHex,
      reLabel: fluid.zone.reLabel,
      speedMicrons: speed * 0.65,
      speedRatio: Math.min(1, speed / 340),
      physicsNote: getPhysicsNote(this.player.propulsion, fluid.zone.id),
      muted: this.audio.isMuted(),
    });
  }

  private syncWindowHandle(): void {
    const fluid = sampleFluidAtX(this.player.x, this.bands);
    const remaining = this.clusters.filter((c) => !c.collected).length;
    const aliveDebris = this.debris.filter((d) => d.alive).length;

    window.game = {
      state: {
        screen: this.screen,
        score: Math.floor(this.score),
        lives: Math.ceil(this.player.integrity / 20),
        stage: this.stage,
        propulsion: this.player.propulsion,
        zone: fluid.zone.id,
        reynolds: fluid.reynolds,
        clustersRemaining: remaining,
        debrisCount: aliveDebris,
        player: {
          x: Math.round(this.player.x),
          y: Math.round(this.player.y),
          vx: Math.round(this.player.vx),
          vy: Math.round(this.player.vy),
          integrity: Math.round(this.player.integrity),
        },
      },
      sim: (seconds: number) => this.sim(seconds),
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      setPropulsion: (type: PropulsionType) => this.setPropulsion(type),
      startGame: () => this.startGame(),
    };
  }
}
