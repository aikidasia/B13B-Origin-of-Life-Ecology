import Phaser from 'phaser';
import { ReefAudio } from '../audio';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../config';
import { ReefSimulation } from '../simulation';
import { CoralState, DebrisState, ParrotfishState } from '../types';

interface CoralVisual {
  shadow: Phaser.GameObjects.Ellipse;
  bleached: Phaser.GameObjects.Image;
  vibrant: Phaser.GameObjects.Image;
  algae: Phaser.GameObjects.Image;
  statusGfx: Phaser.GameObjects.Graphics;
}

interface DebrisVisual {
  zoneGfx: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
}

interface FishVisual {
  shadow: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Image;
}

interface RippleEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
  lineWidth: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export class ReefScene extends Phaser.Scene {
  private sim!: ReefSimulation;
  private audio!: ReefAudio;
  private onReadyCallback?: () => void;
  private onHudSync?: () => void;

  private bgImage!: Phaser.GameObjects.Image;
  private causticGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private heatTintRect!: Phaser.GameObjects.Rectangle;

  private coralVisuals = new Map<number, CoralVisual>();
  private debrisVisuals = new Map<number, DebrisVisual>();
  private fishVisuals = new Map<number, FishVisual>();

  private ripples: RippleEffect[] = [];
  private particles: FloatingParticle[] = [];
  private ambientSpecks: Array<{ x: number; y: number; r: number; speed: number; phase: number }> = [];

  private sceneTime = 0;
  private hudSyncAccum = 0;
  private isTouch = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private prevGamepadButtons: boolean[] = [];

  constructor() {
    super({ key: 'ReefScene' });
  }

  public bindExternal(
    sim: ReefSimulation,
    audio: ReefAudio,
    onReady: () => void,
    onHudSync: () => void,
  ): void {
    this.sim = sim;
    this.audio = audio;
    this.onReadyCallback = onReady;
    this.onHudSync = onHudSync;
  }

  public preload(): void {
    this.load.image('reef_floor', 'assets/backgrounds/reef_floor.png');
    this.load.image('coral_branching', 'assets/sprites/coral_branching.png');
    this.load.image('coral_branching_bleached', 'assets/sprites/coral_branching_bleached.png');
    this.load.image('coral_brain', 'assets/sprites/coral_brain.png');
    this.load.image('coral_brain_bleached', 'assets/sprites/coral_brain_bleached.png');
    this.load.image('coral_table', 'assets/sprites/coral_table.png');
    this.load.image('coral_table_bleached', 'assets/sprites/coral_table_bleached.png');
    this.load.image('parrotfish', 'assets/sprites/parrotfish.png');
    this.load.image('macroalgae', 'assets/sprites/macroalgae.png');
    this.load.image('storm_debris', 'assets/sprites/storm_debris.png');
  }

  public create(): void {
    this.isTouch =
      window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;

    this.coralVisuals.clear();
    this.debrisVisuals.clear();
    this.fishVisuals.clear();
    this.ripples = [];
    this.particles = [];
    this.sceneTime = 0;
    this.hudSyncAccum = 0;

    // Background reef floor with slight oversize bleed for ultra-wide viewports
    this.bgImage = this.add
      .image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 'reef_floor')
      .setDisplaySize(WORLD_WIDTH * 1.18, WORLD_HEIGHT * 1.18)
      .setDepth(0);

    // Gentle animated underwater caustics layer
    this.causticGfx = this.add.graphics().setDepth(2);

    // Seed drifting plankton / marine snow specks
    this.ambientSpecks = [];
    for (let i = 0; i < 34; i++) {
      this.ambientSpecks.push({
        x: (i * 197) % WORLD_WIDTH,
        y: (i * 113) % WORLD_HEIGHT,
        r: 1.5 + (i % 3) * 0.9,
        speed: 10 + (i % 5) * 4,
        phase: i * 0.7,
      });
    }

    // Build coral colonies
    this.rebuildCoralVisuals();

    // Effects graphics layer (ripples, ROS sparks, bubbles, grazing flecks)
    this.fxGfx = this.add.graphics().setDepth(40);

    // Subtle heatwave tint overlay
    this.heatTintRect = this.add
      .rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH * 1.4, WORLD_HEIGHT * 1.4, 0xff5a36, 0)
      .setDepth(45)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Bind simulation visual & audio events
    this.bindSimulationEvents();

    // Sync initial fish visuals
    this.syncDynamicEntities();

    // Camera framing
    this.layoutCamera(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutCamera(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Clicking empty reef while playing unlocks audio & spawns gentle water ripple
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio?.unlockAndStartBgm();
      if (this.sim?.screen === 'playing') {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.ripples.push({
          x: worldPt.x,
          y: worldPt.y,
          radius: 6,
          maxRadius: 34,
          color: 0x99f6e4,
          alpha: 0.4,
          lineWidth: 2,
        });
      }
    });

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.sim?.events.removeAllListeners();
    });

    this.onReadyCallback?.();
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.sceneTime += dt;

    this.pollGamepad();

    if (this.sim) {
      this.sim.step(dt);
      this.syncVisuals(dt);
    }

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.08) {
      this.hudSyncAccum = 0;
      this.onHudSync?.();
    }
  }

  public stepDeterministic(seconds: number): void {
    const stepSize = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const dt = Math.min(stepSize, remaining);
      this.sceneTime += dt;
      this.sim.step(dt);
      this.syncVisuals(dt);
      remaining -= dt;
    }
    this.onHudSync?.();
  }

  private layoutCamera(viewW: number, viewH: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    // Fit the 1280x720 reef arena comfortably with slight breathing room for HUD
    const zoomX = viewW / WORLD_WIDTH;
    const zoomY = viewH / WORLD_HEIGHT;
    const zoom = Math.max(0.35, Math.min(zoomX, zoomY));
    cam.setZoom(zoom);
    cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
  }

  private rebuildCoralVisuals(): void {
    for (const v of this.coralVisuals.values()) {
      v.shadow.destroy();
      v.bleached.destroy();
      v.vibrant.destroy();
      v.algae.destroy();
      v.statusGfx.destroy();
    }
    this.coralVisuals.clear();

    if (!this.sim) return;

    for (const coral of this.sim.corals) {
      const shadow = this.add
        .ellipse(coral.x + 5, coral.y + 8, 220 * coral.scale, 185 * coral.scale, 0x042334, 0.36)
        .setDepth(8);

      const bleached = this.add
        .image(coral.x, coral.y, `coral_${coral.species}_bleached`)
        .setScale(coral.scale)
        .setRotation(coral.rotation)
        .setDepth(10);

      const vibrant = this.add
        .image(coral.x, coral.y, `coral_${coral.species}`)
        .setScale(coral.scale)
        .setRotation(coral.rotation)
        .setDepth(11);

      const algae = this.add
        .image(coral.x, coral.y, 'macroalgae')
        .setScale(coral.scale * 0.5)
        .setRotation(coral.rotation + 0.6)
        .setAlpha(0)
        .setDepth(13);

      const statusGfx = this.add.graphics().setDepth(15);

      this.coralVisuals.set(coral.id, { shadow, bleached, vibrant, algae, statusGfx });
    }
  }

  private bindSimulationEvents(): void {
    this.sim.events.removeAllListeners();

    this.sim.events.on('coolPulse', (x, y) => {
      this.audio?.playSfx('cool', { volume: 0.72 });
      this.ripples.push({
        x,
        y,
        radius: 25,
        maxRadius: 560,
        color: 0x38bdf8,
        alpha: 0.85,
        lineWidth: 6,
      });
      this.spawnBurst(x, y, 22, 0x7dd3fc, 130, 0.9);
      if (navigator.vibrate) navigator.vibrate(14);
    });

    this.sim.events.on('carbonatePulse', (x, y) => {
      this.audio?.playSfx('carbonate', { volume: 0.72 });
      this.ripples.push({
        x,
        y,
        radius: 25,
        maxRadius: 540,
        color: 0xd8b4fe,
        alpha: 0.85,
        lineWidth: 6,
      });
      this.spawnBurst(x, y, 24, 0xe9d5ff, 115, 0.95);
      if (navigator.vibrate) navigator.vibrate(14);
    });

    this.sim.events.on('fishDeployed', (fish) => {
      this.audio?.playSfx('parrotfish', { volume: 0.72 });
      this.ripples.push({
        x: fish.x,
        y: fish.y,
        radius: 10,
        maxRadius: 72,
        color: 0x2dd4bf,
        alpha: 0.85,
        lineWidth: 4,
      });
      this.spawnBurst(fish.x, fish.y, 10, 0x5eead4, 70, 0.65);
    });

    this.sim.events.on('fishGrazed', (fish, coral) => {
      this.spawnBurst(
        (fish.x + coral.x) * 0.5,
        (fish.y + coral.y) * 0.5,
        6,
        0x84cc16,
        55,
        0.55,
      );
    });

    this.sim.events.on('debrisSpawned', (debris) => {
      this.audio?.playSfx('heatwave', { volume: 0.45, rate: 1.15 });
      this.ripples.push({
        x: debris.x,
        y: debris.y,
        radius: 14,
        maxRadius: debris.radius,
        color: 0xfb7185,
        alpha: 0.75,
        lineWidth: 4,
      });
    });

    this.sim.events.on('debrisCleared', (debris) => {
      this.audio?.playSfx('debris_clear', { volume: 0.78 });
      this.ripples.push({
        x: debris.x,
        y: debris.y,
        radius: 18,
        maxRadius: 140,
        color: 0x2dd4bf,
        alpha: 0.9,
        lineWidth: 5,
      });
      this.spawnBurst(debris.x, debris.y, 18, 0xfde68a, 120, 0.75);
      if (navigator.vibrate) navigator.vibrate(18);
    });

    this.sim.events.on('coralRecovered', (coral) => {
      this.audio?.playSfx('recover', { volume: 0.65 });
      this.ripples.push({
        x: coral.x,
        y: coral.y,
        radius: 16,
        maxRadius: 96,
        color: 0x5eead4,
        alpha: 0.9,
        lineWidth: 4,
      });
      this.spawnBurst(coral.x, coral.y, 14, 0x99f6e4, 75, 0.85);
    });

    this.sim.events.on('coralStressSpark', (coral) => {
      // Subtle toxic oxygen radical (ROS) & expelled zooxanthellae cue
      this.spawnBurst(coral.x, coral.y, 4, 0xfb7185, 48, 0.7);
      this.spawnBurst(coral.x, coral.y, 3, 0xfbbf24, 38, 0.65);
    });

    this.sim.events.on('phaseChanged', (phase, _banner, isDanger) => {
      if (phase > 1 && isDanger) {
        this.audio?.playSfx('heatwave', { volume: 0.62 });
      }
    });

    this.sim.events.on('gameEnded', (victory) => {
      this.audio?.playSfx(victory ? 'win' : 'lose', { volume: 0.78 });
      this.onHudSync?.();
    });
  }

  private syncVisuals(dt: number): void {
    // 1. Update corals: dynamic smooth transition between vibrant color and stark chalk-white
    for (const coral of this.sim.corals) {
      const vis = this.coralVisuals.get(coral.id);
      if (!vis) continue;

      const symNorm = Phaser.Math.Clamp(coral.symbiosis / 100, 0, 1);
      const healthNorm = Phaser.Math.Clamp(coral.health / 100, 0, 1);
      const algaeNorm = Phaser.Math.Clamp(coral.macroalgae / 100, 0, 1);

      // Gentle living polyp breathing pulse
      const breathe = 1 + Math.sin(this.sceneTime * 1.8 + coral.id * 1.1) * 0.018 * symNorm;
      vis.bleached.setScale(coral.scale * breathe);
      vis.vibrant.setScale(coral.scale * breathe);

      // Smooth crossfade from vibrant to stark chalk-white
      vis.vibrant.setAlpha(Math.pow(symNorm, 0.85));
      vis.bleached.setAlpha(0.72 + 0.28 * healthNorm);

      // Macroalgae smothering overlay grows outward as algae% rises
      if (algaeNorm > 0.08) {
        vis.algae.setVisible(true);
        vis.algae.setAlpha(Phaser.Math.Clamp((algaeNorm - 0.06) * 1.05, 0, 0.94));
        vis.algae.setScale(coral.scale * (0.42 + algaeNorm * 0.68));
      } else {
        vis.algae.setVisible(false);
      }

      // Draw subtle colony status arc & blocked ring
      vis.statusGfx.clear();
      const ringY = coral.y + 52 * coral.scale + 22;
      const barW = 54;
      const barH = 5;

      // Only show mini bar when stressed, bleached, or algae > 25% so healthy reef stays clean
      if (coral.symbiosis < 75 || coral.macroalgae > 25 || coral.blocked) {
        vis.statusGfx.fillStyle(0x041e2b, 0.75);
        vis.statusGfx.fillRoundedRect(coral.x - barW / 2 - 1, ringY - 1, barW + 2, barH + 2, 3);
        const fillCol =
          coral.symbiosis >= 55 ? 0x2dd4bf : coral.symbiosis >= 28 ? 0xfbbf24 : 0xfb7185;
        vis.statusGfx.fillStyle(fillCol, 0.95);
        vis.statusGfx.fillRoundedRect(
          coral.x - barW / 2,
          ringY,
          Math.max(3, barW * symNorm),
          barH,
          2,
        );
      }

      if (coral.blocked) {
        const pulse = 0.45 + 0.35 * Math.sin(this.sceneTime * 6 + coral.id);
        vis.statusGfx.lineStyle(2.5, 0xfb7185, pulse);
        vis.statusGfx.strokeCircle(coral.x, coral.y, 128 * coral.scale);
      }
    }

    // 2. Sync dynamic debris & parrotfish sprites
    this.syncDynamicEntities();

    // 3. Draw ambient caustics & drifting specks
    this.drawCaustics(dt);

    // 4. Draw ripples & particles
    this.drawEffects(dt);

    // 5. Heatwave water tint overlay
    const heatAlpha = Phaser.Math.Clamp((this.sim.tempAnomaly - 1.25) / 2.25, 0, 1) * 0.22;
    this.heatTintRect.setAlpha(heatAlpha);
  }

  private syncDynamicEntities(): void {
    // Debris
    const activeDebrisIds = new Set(this.sim.debris.map((d) => d.id));
    for (const [id, vis] of this.debrisVisuals.entries()) {
      if (!activeDebrisIds.has(id)) {
        vis.zoneGfx.destroy();
        vis.sprite.destroy();
        vis.label.destroy();
        this.debrisVisuals.delete(id);
      }
    }

    for (const d of this.sim.debris) {
      let vis = this.debrisVisuals.get(d.id);
      if (!vis) {
        vis = this.createDebrisVisual(d);
        this.debrisVisuals.set(d.id, vis);
      }
      const bob = Math.sin(this.sceneTime * 2.6 + d.id) * 3;
      vis.sprite.setPosition(d.x, d.y + bob);
      vis.label.setPosition(d.x, d.y - 46 + bob * 0.5);

      const pulse = 0.22 + 0.12 * Math.sin(this.sceneTime * 4.5 + d.id);
      vis.zoneGfx.clear();
      vis.zoneGfx.fillStyle(0xfb7185, pulse * 0.42);
      vis.zoneGfx.fillCircle(d.x, d.y, d.radius);
      vis.zoneGfx.lineStyle(2.5, 0xfb7185, pulse + 0.3);
      vis.zoneGfx.strokeCircle(d.x, d.y, d.radius);
    }

    // Parrotfish
    const activeFishIds = new Set(this.sim.parrotfish.map((f) => f.id));
    for (const [id, vis] of this.fishVisuals.entries()) {
      if (!activeFishIds.has(id)) {
        vis.shadow.destroy();
        vis.sprite.destroy();
        this.fishVisuals.delete(id);
      }
    }

    for (const f of this.sim.parrotfish) {
      let vis = this.fishVisuals.get(f.id);
      if (!vis) {
        vis = this.createFishVisual(f);
        this.fishVisuals.set(f.id, vis);
      }
      const wag = Math.sin(f.swimPhase) * 0.08;
      const baseScale = 0.31;
      vis.sprite.setPosition(f.x, f.y);
      vis.sprite.setRotation(f.angle + wag);
      vis.sprite.setScale(baseScale, baseScale * (1 + Math.sin(f.swimPhase * 2) * 0.04));

      // Fade out gently in final 2 seconds of patrol
      const fadeIn = Phaser.Math.Clamp(f.lifetime / 0.5, 0.25, 1);
      const fadeOut =
        this.sim.screen === 'title'
          ? 1
          : Phaser.Math.Clamp((f.maxLifetime - f.lifetime) / 2.2, 0, 1);
      const alpha = Math.min(fadeIn, fadeOut);
      vis.sprite.setAlpha(alpha);

      vis.shadow.setPosition(f.x + 8, f.y + 14);
      vis.shadow.setRotation(f.angle);
      vis.shadow.setAlpha(alpha * 0.28);
    }
  }

  private createDebrisVisual(d: DebrisState): DebrisVisual {
    const zoneGfx = this.add.graphics().setDepth(18);
    const sprite = this.add
      .image(d.x, d.y, 'storm_debris')
      .setScale(0.36)
      .setRotation(d.rotation)
      .setDepth(26)
      .setInteractive({
        hitArea: new Phaser.Geom.Circle(128, 128, 138),
        hitAreaCallback: Phaser.Geom.Circle.Contains,
        useHandCursor: true,
      });

    sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.audio?.unlockAndStartBgm();
      this.sim.clearDebrisById(d.id);
    });

    const label = this.add
      .text(d.x, d.y - 46, this.isTouch ? 'TAP TO CLEAR' : 'CLICK TO CLEAR', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#fff1f2',
        backgroundColor: '#9f1239',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(32);

    return { zoneGfx, sprite, label };
  }

  private createFishVisual(f: ParrotfishState): FishVisual {
    const shadow = this.add.ellipse(f.x + 8, f.y + 14, 62, 24, 0x032030, 0.28).setDepth(20);
    const sprite = this.add
      .image(f.x, f.y, 'parrotfish')
      .setScale(0.31)
      .setRotation(f.angle)
      .setDepth(28);
    return { shadow, sprite };
  }

  private drawCaustics(dt: number): void {
    this.causticGfx.clear();
    // Subtle sunlit underwater caustic shimmer rings
    for (let i = 0; i < 6; i++) {
      const cx = 240 + i * 165 + Math.sin(this.sceneTime * 0.45 + i * 1.4) * 32;
      const cy = 220 + (i % 2) * 260 + Math.cos(this.sceneTime * 0.38 + i) * 28;
      const rad = 58 + Math.sin(this.sceneTime * 0.9 + i * 2) * 14;
      this.causticGfx.lineStyle(2, 0xcffafe, 0.085);
      this.causticGfx.strokeCircle(cx, cy, rad);
    }

    // Gentle drifting plankton particles
    this.causticGfx.fillStyle(0xe0f7fa, 0.32);
    for (const s of this.ambientSpecks) {
      s.x += s.speed * dt;
      s.y += Math.sin(this.sceneTime * 0.9 + s.phase) * 6 * dt;
      if (s.x > WORLD_WIDTH + 10) s.x = -10;
      if (s.y < -10) s.y = WORLD_HEIGHT + 10;
      if (s.y > WORLD_HEIGHT + 10) s.y = -10;
      this.causticGfx.fillCircle(s.x, s.y, s.r);
    }
  }

  private drawEffects(dt: number): void {
    this.fxGfx.clear();

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.5) + 45 * dt;
      r.alpha -= dt * 1.15;
      if (r.alpha <= 0.01 || r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
        continue;
      }
      this.fxGfx.lineStyle(r.lineWidth, r.color, r.alpha);
      this.fxGfx.strokeCircle(r.x, r.y, r.radius);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      const t = 1 - p.life / p.maxLife;
      this.fxGfx.fillStyle(p.color, p.alpha * t);
      this.fxGfx.fillCircle(p.x, p.y, p.radius * (0.5 + 0.5 * t));
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    count: number,
    color: number,
    speed: number,
    maxLife: number,
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.4 + Math.random() * 0.75);
      this.particles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        radius: 2.5 + Math.random() * 3.5,
        color,
        alpha: 0.92,
        life: 0,
        maxLife: maxLife * (0.7 + Math.random() * 0.5),
      });
    }
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const now = Boolean(pad.buttons[idx]?.pressed);
      const prev = this.prevGamepadButtons[idx] ?? false;
      this.prevGamepadButtons[idx] = now;
      return now && !prev;
    };

    if (this.sim.screen === 'playing') {
      if (pressed(0)) this.sim.useCool(); // A -> Cool Pulse
      if (pressed(1)) this.sim.useCarbonate(); // B -> Buffer pH
      if (pressed(2)) this.sim.deployParrotfish(); // X -> Deploy Parrotfish
      if (pressed(3)) this.sim.clearFirstDebris(); // Y -> Clear Debris
    }
  }
}
