import Phaser from 'phaser';
import {
  BUILDING_MAP,
  BUILDINGS,
  ERAS,
  VALLEY_PLOTS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../data';
import { SettlementSim } from '../sim';
import { BuildingId, PlacedBuilding } from '../types';

interface CitizenEntity {
  graphics: Phaser.GameObjects.Container;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  bobPhase: number;
}

interface BoatEntity {
  graphics: Phaser.GameObjects.Container;
  t: number;
  speed: number;
  direction: 1 | -1;
}

interface BuildingVisual {
  plotId: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Arc;
  pips: Phaser.GameObjects.Arc[];
  glow?: Phaser.GameObjects.Arc;
}

export class ValleyScene extends Phaser.Scene {
  private sim!: SettlementSim;
  private onPlotClick!: (plotId: number) => void;

  private bgImage!: Phaser.GameObjects.Image;
  private roadGraphics!: Phaser.GameObjects.Graphics;
  private eraOverlay!: Phaser.GameObjects.Rectangle;
  private plotMarkers = new Map<number, Phaser.GameObjects.Container>();
  private plotRings = new Map<number, Phaser.GameObjects.Ellipse>();
  private buildingVisuals = new Map<number, BuildingVisual>();

  private citizens: CitizenEntity[] = [];
  private boats: BoatEntity[] = [];
  private selectedBuildType: BuildingId | null = null;
  private selectedPlotId: number | null = null;
  private animTime = 0;

  // Bindable resize handler so shutdown cleans up cleanly
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ValleyScene' });
  }

  public bindController(sim: SettlementSim, onPlotClick: (plotId: number) => void): void {
    this.sim = sim;
    this.onPlotClick = onPlotClick;
  }

  public setSelectedBuildType(type: BuildingId | null): void {
    this.selectedBuildType = type;
    this.refreshPlotMarkers();
  }

  public setSelectedPlot(plotId: number | null): void {
    this.selectedPlotId = plotId;
    this.refreshPlotMarkers();
  }

  public preload(): void {
    this.load.image('river_valley', 'assets/backgrounds/river_valley.png');
    for (const b of BUILDINGS) {
      this.load.image(b.spriteKey, b.spritePath);
    }
  }

  public create(): void {
    // Reset per-scene runtime containers
    this.plotMarkers.clear();
    this.plotRings.clear();
    this.buildingVisuals.clear();
    this.citizens = [];
    this.boats = [];
    this.animTime = 0;

    // 1. River Valley Background
    this.bgImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 'river_valley');
    this.bgImage.setDepth(0);

    // 2. Dynamic stone avenues connecting settlement structures
    this.roadGraphics = this.add.graphics();
    this.roadGraphics.setDepth(2);

    // 3. Curated Buildable Plots
    for (const plot of VALLEY_PLOTS) {
      const container = this.add.container(plot.x, plot.y);
      container.setDepth(4);

      const isFertile = plot.terrain === 'fertile';
      const fill = isFertile ? 0x3b8f5c : 0xd49a47;
      const stroke = isFertile ? 0x9cf0b8 : 0xfff0c2;

      const disc = this.add.ellipse(0, 12, 92, 54, fill, 0.28);
      disc.setStrokeStyle(2.5, stroke, 0.72);

      const ring = this.add.ellipse(0, 12, 102, 62, 0xf5d061, 0);
      ring.setStrokeStyle(3, 0xffd566, 0.92);
      ring.setVisible(false);

      const diamond = this.add.polygon(0, 12, [0, -8, 10, 0, 0, 8, -10, 0], stroke, 0.75);

      container.add([disc, ring, diamond]);
      container.setSize(106, 72);
      container.setInteractive({ useHandCursor: true });

      container.on('pointerdown', () => {
        if (this.onPlotClick) this.onPlotClick(plot.id);
      });

      container.on('pointerover', () => {
        if (!this.sim.buildings.has(plot.id)) {
          disc.setFillStyle(fill, 0.5);
        }
      });

      container.on('pointerout', () => {
        disc.setFillStyle(fill, 0.28);
      });

      this.plotMarkers.set(plot.id, container);
      this.plotRings.set(plot.id, ring);
    }

    // 4. Subtle sunlit atmospheric tint layer
    this.eraOverlay = this.add.rectangle(
      WORLD_WIDTH / 2,
      WORLD_HEIGHT / 2,
      WORLD_WIDTH,
      WORLD_HEIGHT,
      0xffd296,
      0.08
    );
    this.eraOverlay.setBlendMode(Phaser.BlendModes.ADD);
    this.eraOverlay.setDepth(40);

    // 5. Sync initial simulation buildings & visual atmosphere
    this.syncAllBuildings();
    this.syncEraVisuals();
    this.refreshPlotMarkers();

    // 6. Responsive Camera Framing
    this.updateCameraLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateCameraLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // 7. Wire Simulation events to visuals
    const onReset = () => {
      this.syncAllBuildings();
      this.syncEraVisuals();
      this.refreshPlotMarkers();
    };
    const onPlaced = (b: PlacedBuilding) => {
      this.addBuildingVisual(b, true);
      this.drawRoads();
      this.refreshPlotMarkers();
    };
    const onUpgraded = (b: PlacedBuilding) => {
      this.updateBuildingVisual(b);
      this.spawnGoldenBurst(this.getPlotPos(b.plotId).x, this.getPlotPos(b.plotId).y - 16, 14);
    };
    const onRemoved = (plotId: number) => {
      this.removeBuildingVisual(plotId);
      this.drawRoads();
      this.refreshPlotMarkers();
    };
    const onEra = () => {
      this.syncEraVisuals();
      this.spawnGoldenBurst(WORLD_WIDTH / 2, WORLD_HEIGHT * 0.36, 26);
    };
    const onBreakthrough = () => {
      this.spawnGoldenBurst(WORLD_WIDTH / 2, WORLD_HEIGHT * 0.34, 24);
    };

    this.sim.on('reset', onReset);
    this.sim.on('building-placed', onPlaced);
    this.sim.on('building-upgraded', onUpgraded);
    this.sim.on('building-removed', onRemoved);
    this.sim.on('era-changed', onEra);
    this.sim.on('breakthrough-unlocked', onBreakthrough);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.sim.off('reset', onReset);
      this.sim.off('building-placed', onPlaced);
      this.sim.off('building-upgraded', onUpgraded);
      this.sim.off('building-removed', onRemoved);
      this.sim.off('era-changed', onEra);
      this.sim.off('breakthrough-unlocked', onBreakthrough);
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.1, delta / 1000);
    this.animTime += dt;

    // Advance gameplay simulation
    if (this.sim) {
      this.sim.step(dt);
    }

    // Animate campfire glow & plot rings
    for (const vis of this.buildingVisuals.values()) {
      if (vis.glow) {
        vis.glow.setAlpha(0.2 + Math.sin(this.animTime * 6 + vis.plotId) * 0.08);
        const s = 1 + Math.sin(this.animTime * 4.5 + vis.plotId) * 0.06;
        vis.glow.setScale(s);
      }
    }

    // Animate wandering geometric-fresco citizens
    this.updateCitizens(dt);
    this.updateBoats(dt);
  }

  private updateCameraLayout(viewW: number, viewH: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Cover viewport while keeping central playable valley comfortably visible
    const scaleX = viewW / WORLD_WIDTH;
    const scaleY = viewH / WORLD_HEIGHT;
    const zoom = Math.max(scaleX, scaleY);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT * 0.49);
  }

  private getPlotPos(plotId: number): { x: number; y: number } {
    const p = VALLEY_PLOTS.find((v) => v.id === plotId);
    return p ? { x: p.x, y: p.y } : { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 };
  }

  private syncAllBuildings(): void {
    for (const vis of this.buildingVisuals.values()) {
      vis.container.destroy();
    }
    this.buildingVisuals.clear();

    for (const placed of this.sim.buildings.values()) {
      this.addBuildingVisual(placed, false);
    }
    this.drawRoads();
  }

  private addBuildingVisual(placed: PlacedBuilding, animatePop: boolean): void {
    const pos = this.getPlotPos(placed.plotId);
    const def = BUILDING_MAP[placed.type];

    const container = this.add.container(pos.x, pos.y);
    container.setDepth(10 + Math.floor(pos.y / 10));

    // Soft ground shadow
    const shadow = this.add.ellipse(0, 26, 126, 56, 0x24140d, 0.28);
    container.add(shadow);

    // Selection / Era golden fresco halo
    const halo = this.add.arc(0, 14, 62, 0, 360, false, 0xf2c14e, 0.14);
    halo.setStrokeStyle(3, 0xf2c14e, 0.85);
    halo.setVisible(false);
    container.add(halo);

    // Optional warm glow for Campfire & Civic Plaza
    let glow: Phaser.GameObjects.Arc | undefined;
    if (placed.type === 'campfire' || placed.type === 'civic_plaza') {
      const glowColor = placed.type === 'campfire' ? 0xff9b3d : 0x57d6db;
      glow = this.add.arc(0, 4, 68, 0, 360, false, glowColor, 0.22);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      container.add(glow);
    }

    // Crisp raster fresco sprite (256x256 downscaled with LINEAR_MIPMAP_LINEAR)
    const sprite = this.add.image(0, -14, def.spriteKey);
    const scale = placed.type === 'civic_plaza' ? 0.62 : 0.54;
    sprite.setScale(scale);
    container.add(sprite);

    // Level pips (1 to 3 golden geometric beads)
    const pips: Phaser.GameObjects.Arc[] = [];
    for (let i = 0; i < 3; i++) {
      const pip = this.add.arc(-18 + i * 18, 44, 6, 0, 360, false, 0xf7c948, 1);
      pip.setStrokeStyle(2, 0x2e1b12, 1);
      pip.setVisible(i < placed.level);
      container.add(pip);
      pips.push(pip);
    }

    // Make placed building directly tappable for inspection/upgrade
    container.setSize(128, 118);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => {
      if (this.onPlotClick) this.onPlotClick(placed.plotId);
    });

    this.buildingVisuals.set(placed.plotId, {
      plotId: placed.plotId,
      container,
      sprite,
      halo,
      pips,
      glow,
    });

    if (animatePop) {
      container.setScale(0.35);
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 280,
        ease: 'Back.easeOut',
      });
      this.spawnGoldenBurst(pos.x, pos.y - 10, 12);
    }
  }

  private updateBuildingVisual(placed: PlacedBuilding): void {
    const vis = this.buildingVisuals.get(placed.plotId);
    if (!vis) return;
    vis.pips.forEach((pip, idx) => pip.setVisible(idx < placed.level));
    const baseScale = placed.type === 'civic_plaza' ? 0.62 : 0.54;
    const targetScale = baseScale + (placed.level - 1) * 0.04;
    this.tweens.add({
      targets: vis.sprite,
      scaleX: targetScale,
      scaleY: targetScale,
      duration: 240,
      ease: 'Back.easeOut',
    });
  }

  private removeBuildingVisual(plotId: number): void {
    const vis = this.buildingVisuals.get(plotId);
    if (!vis) return;
    vis.container.destroy();
    this.buildingVisuals.delete(plotId);
  }

  private refreshPlotMarkers(): void {
    const buildMode = this.selectedBuildType !== null;
    for (const plot of VALLEY_PLOTS) {
      const marker = this.plotMarkers.get(plot.id);
      const ring = this.plotRings.get(plot.id);
      const occupied = this.sim.buildings.has(plot.id);

      if (marker) {
        marker.setVisible(!occupied);
        marker.setAlpha(buildMode ? 1 : 0.55);
      }
      if (ring) {
        ring.setVisible(!occupied && buildMode);
      }

      const vis = this.buildingVisuals.get(plot.id);
      if (vis) {
        vis.halo.setVisible(this.selectedPlotId === plot.id);
      }
    }
  }

  private drawRoads(): void {
    this.roadGraphics.clear();
    const list = Array.from(this.sim.buildings.values());
    if (list.length < 2) return;

    // Warm sandstone & lapis-trimmed paths connect nearby buildings
    const roadColor = this.sim.era >= 2 ? 0xe9cfa0 : 0xc89962;
    const roadAlpha = this.sim.era >= 2 ? 0.62 : 0.36;
    const roadWidth = this.sim.era >= 2 ? 12 : 7;

    this.roadGraphics.lineStyle(roadWidth, roadColor, roadAlpha);

    for (let i = 0; i < list.length; i++) {
      const a = this.getPlotPos(list[i].plotId);
      // Connect to nearest 2 neighbors on the same side of the river
      const neighbors = list
        .filter((other, idx) => idx !== i)
        .map((other) => {
          const b = this.getPlotPos(other.plotId);
          return { pos: b, dist: Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) };
        })
        .filter((n) => n.dist < 420 && ((a.y < 600 && n.pos.y < 600) || (a.y > 600 && n.pos.y > 600)))
        .sort((m, n) => m.dist - n.dist)
        .slice(0, 2);

      for (const n of neighbors) {
        this.roadGraphics.beginPath();
        this.roadGraphics.moveTo(a.x, a.y + 18);
        this.roadGraphics.lineTo(n.pos.x, n.pos.y + 18);
        this.roadGraphics.strokePath();
      }
    }
  }

  private syncEraVisuals(): void {
    const eraDef = ERAS[this.sim.era] ?? ERAS[0];

    // Warm campfire dusk -> bright sunlit river city atmosphere
    if (this.eraOverlay) {
      this.eraOverlay.setFillStyle(eraDef.ambientTint, this.sim.era === 0 ? 0.05 : 0.1 + this.sim.era * 0.03);
    }

    // Adjust wandering geometric-fresco citizen count
    while (this.citizens.length < eraDef.citizenTarget) {
      this.spawnCitizen();
    }
    while (this.citizens.length > eraDef.citizenTarget) {
      const c = this.citizens.pop();
      c?.graphics.destroy();
    }

    // Adjust turquoise river boats for Era II+
    while (this.boats.length < eraDef.boatCount) {
      this.spawnBoat(this.boats.length);
    }
    while (this.boats.length > eraDef.boatCount) {
      const b = this.boats.pop();
      b?.graphics.destroy();
    }

    this.drawRoads();
  }

  private spawnCitizen(): void {
    const buildingPlots = Array.from(this.sim.buildings.keys());
    const startPlot = buildingPlots.length > 0
      ? buildingPlots[Math.floor(Math.random() * buildingPlots.length)]
      : 8;
    const startPos = this.getPlotPos(startPlot);
    const x = startPos.x + Phaser.Math.Between(-60, 60);
    const y = startPos.y + Phaser.Math.Between(-30, 40);

    const palette = [0x1b4375, 0xc85a32, 0x25969c, 0xe6a825, 0x7c3b2a];
    const tunicColor = palette[Math.floor(Math.random() * palette.length)];

    const container = this.add.container(x, y);
    container.setDepth(28);

    const shadow = this.add.ellipse(0, 7, 12, 6, 0x24140d, 0.35);
    const body = this.add.polygon(0, 0, [-5, 6, 5, 6, 3, -6, -3, -6], tunicColor, 1);
    body.setStrokeStyle(1.5, 0x2e1b12, 1);
    const head = this.add.arc(0, -10, 4, 0, 360, false, 0xf2c89b, 1);
    head.setStrokeStyle(1.5, 0x2e1b12, 1);

    container.add([shadow, body, head]);

    const target = this.pickCitizenTarget();
    this.citizens.push({
      graphics: container,
      x,
      y,
      targetX: target.x,
      targetY: target.y,
      speed: Phaser.Math.Between(34, 58),
      bobPhase: Math.random() * Math.PI * 2,
    });
  }

  private pickCitizenTarget(): { x: number; y: number } {
    const keys = Array.from(this.sim.buildings.keys());
    const plotId = keys.length > 0 && Math.random() < 0.8
      ? keys[Math.floor(Math.random() * keys.length)]
      : VALLEY_PLOTS[Math.floor(Math.random() * 17)].id;
    const pos = this.getPlotPos(plotId);
    return {
      x: pos.x + Phaser.Math.Between(-75, 75),
      y: Math.min(545, pos.y + Phaser.Math.Between(-25, 45)),
    };
  }

  private updateCitizens(dt: number): void {
    const speedMult = this.sim.screen === 'playing' ? Math.max(0.35, this.sim.speed) : 0.7;
    for (const c of this.citizens) {
      const dx = c.targetX - c.x;
      const dy = c.targetY - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 10) {
        const next = this.pickCitizenTarget();
        c.targetX = next.x;
        c.targetY = next.y;
      } else {
        const step = c.speed * speedMult * dt;
        c.x += (dx / dist) * step;
        c.y += (dy / dist) * step;
      }
      c.bobPhase += dt * 9 * speedMult;
      c.graphics.setPosition(c.x, c.y + Math.sin(c.bobPhase) * 1.8);
      c.graphics.setDepth(12 + Math.floor(c.y / 10));
    }
  }

  private sampleRiverCurve(t: number): { x: number; y: number } {
    // Follows the winding turquoise river across river_valley.png (2048x1024)
    const x = t * WORLD_WIDTH;
    const y = 635 + Math.sin(t * Math.PI * 2.15 + 0.35) * 98 - (t - 0.5) * 35;
    return { x, y };
  }

  private spawnBoat(idx: number): void {
    const t = (idx * 0.21 + 0.1) % 1;
    const pos = this.sampleRiverCurve(t);
    const dir: 1 | -1 = idx % 2 === 0 ? 1 : -1;

    const container = this.add.container(pos.x, pos.y);
    container.setDepth(8);

    const hull = this.add.polygon(0, 0, [-20, 0, -12, 8, 12, 8, 20, 0, 12, -5, -12, -5], 0x9c4e24, 1);
    hull.setStrokeStyle(2, 0x2e1b12, 1);
    const sail = this.add.polygon(0, -11, [-10, 6, 10, 6, 7, -9, -7, -9], 0xf8eed8, 1);
    sail.setStrokeStyle(1.5, 0x1b4375, 1);
    const stripe = this.add.rectangle(0, -10, 16, 4, 0x1b4375, 1);

    container.add([hull, sail, stripe]);
    this.boats.push({
      graphics: container,
      t,
      speed: 0.025 + Math.random() * 0.014,
      direction: dir,
    });
  }

  private updateBoats(dt: number): void {
    const speedMult = this.sim.screen === 'playing' ? Math.max(0.3, this.sim.speed) : 0.6;
    for (const b of this.boats) {
      b.t += b.direction * b.speed * speedMult * dt;
      if (b.t > 1.04) b.t = -0.04;
      if (b.t < -0.04) b.t = 1.04;
      const pos = this.sampleRiverCurve(b.t);
      const ahead = this.sampleRiverCurve(b.t + 0.01 * b.direction);
      b.graphics.setPosition(pos.x, pos.y);
      b.graphics.setRotation(Math.atan2(ahead.y - pos.y, ahead.x - pos.x) * 0.35);
    }
  }

  private spawnGoldenBurst(x: number, y: number, count: number): void {
    const colors = [0xf7c948, 0x25969c, 0xc85a32, 0xfff5d6];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const dist = Phaser.Math.Between(36, 95);
      const color = colors[i % colors.length];
      const shard = this.add.polygon(x, y, [0, -6, 6, 0, 0, 6, -6, 0], color, 1);
      shard.setStrokeStyle(1.5, 0x2e1b12, 0.9);
      shard.setDepth(50);

      this.tweens.add({
        targets: shard,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 18,
        alpha: 0,
        scale: 0.3,
        angle: Phaser.Math.Between(-180, 180),
        duration: 620,
        ease: 'Cubic.easeOut',
        onComplete: () => shard.destroy(),
      });
    }
  }
}
