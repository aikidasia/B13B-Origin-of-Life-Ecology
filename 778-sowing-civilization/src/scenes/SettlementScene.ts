import Phaser from 'phaser';
import {
  BUILDINGS,
  HEARTH_POS,
  HUT_SLOTS,
  MONUMENT_POS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../config';
import type { GameAudio } from '../audio';
import type { HudController } from '../hud';
import type { SettlementSim } from '../simulation';
import type { PlotSlot } from '../types';

interface PlotVisual {
  plotId: string;
  ring: Phaser.GameObjects.Graphics;
  hitZone: Phaser.GameObjects.Zone;
  sprite: Phaser.GameObjects.Image | null;
  levelBadge: Phaser.GameObjects.Text;
  affinityHint: Phaser.GameObjects.Text;
  siltGlow: Phaser.GameObjects.Arc;
}

interface VillagerAgent {
  sprite: Phaser.GameObjects.Sprite;
  targetX: number;
  targetY: number;
  speed: number;
  waitTimer: number;
}

export class SettlementScene extends Phaser.Scene {
  private sim!: SettlementSim;
  private audio!: GameAudio;
  private hud!: HudController;

  private plotVisuals = new Map<string, PlotVisual>();
  private hutSprites: Phaser.GameObjects.Image[] = [];
  private monumentSprite!: Phaser.GameObjects.Image;
  private hearthFireGlow!: Phaser.GameObjects.Arc;
  private villagers: VillagerAgent[] = [];
  private hasWalkAnim = false;

  private floodOverlay!: Phaser.GameObjects.Graphics;
  private droughtOverlay!: Phaser.GameObjects.Rectangle;
  private danceParticles: Phaser.GameObjects.Arc[] = [];
  private riverRipples: Array<{ line: Phaser.GameObjects.Ellipse; baseX: number; phase: number }> = [];
  private smokePuffs: Array<{ puff: Phaser.GameObjects.Arc; vx: number; vy: number; life: number; maxLife: number }> = [];
  private smokeTimer = 0;

  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartX = 0;
  private camStartY = 0;
  private dragMoved = false;

  private onResizeBound?: () => void;
  private onStateChangedBound?: () => void;
  private onSeasonTickBound?: (payload: {
    grainDelta: number;
    popDelta: number;
    plotYields: Array<{ plotId: string; amount: number }>;
  }) => void;
  private onBuildingChangedBound?: (plot: PlotSlot, action: 'build' | 'upgrade' | 'clear') => void;
  private onEventTriggeredBound?: (evt: { type: string }) => void;
  private onPolicyTriggeredBound?: (kind: 'laws_on' | 'laws_off' | 'dance') => void;
  private onGameEndedBound?: (victory: boolean) => void;

  constructor() {
    super({ key: 'SettlementScene' });
  }

  public init(data: { sim: SettlementSim; audio: GameAudio; hud: HudController }): void {
    this.sim = data.sim;
    this.audio = data.audio;
    this.hud = data.hud;
    this.plotVisuals.clear();
    this.hutSprites = [];
    this.villagers = [];
    this.danceParticles = [];
    this.riverRipples = [];
    this.smokePuffs = [];
    this.smokeTimer = 0;
    this.hasWalkAnim = false;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.camStartX = 0;
    this.camStartY = 0;
    this.dragMoved = false;
  }

  public preload(): void {
    this.load.image('valley_map', 'assets/backgrounds/valley_map.png');
    this.load.image('hearth', 'assets/sprites/hearth.png');
    this.load.image('wheat_plot', 'assets/sprites/wheat_plot.png');
    this.load.image('foraging_grove', 'assets/sprites/foraging_grove.png');
    this.load.image('pottery_kiln', 'assets/sprites/pottery_kiln.png');
    this.load.image('irrigation_canal', 'assets/sprites/irrigation_canal.png');
    this.load.image('sanitation_well', 'assets/sprites/sanitation_well.png');
    this.load.image('mudbrick_hut', 'assets/sprites/mudbrick_hut.png');
    this.load.image('monument_art', 'assets/sprites/monument_art.png');
    this.load.image('villager', 'assets/sprites/villager.png');

    // Load generated villager walk animation pack
    this.load.pack('villager_walk_pack', 'assets/villager_walk/pack.json');
  }

  public create(): void {
    // Background valley terrain
    const bg = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 'valley_map');
    bg.setDepth(0);

    // Animated river ripples along the winding river path
    this.createRiverRipples();

    // Flood water overlay (along riverbanks, initially invisible)
    this.floodOverlay = this.add.graphics().setDepth(3).setAlpha(0);
    this.drawFloodWaters();

    // Central Hearth
    const hearth = this.add.image(HEARTH_POS.x, HEARTH_POS.y, 'hearth');
    hearth.setScale(0.76).setDepth(20);

    this.hearthFireGlow = this.add
      .circle(HEARTH_POS.x, HEARTH_POS.y - 6, 36, 0xffa834, 0.24)
      .setDepth(21);

    // Monument of Science & Art (appears when Era 4 is reached!)
    this.monumentSprite = this.add
      .image(MONUMENT_POS.x, MONUMENT_POS.y, 'monument_art')
      .setScale(0.84)
      .setDepth(16)
      .setVisible(false)
      .setAlpha(0);

    // Mudbrick Huts (unlock organically with population)
    for (const slot of HUT_SLOTS) {
      const hut = this.add
        .image(slot.x, slot.y, 'mudbrick_hut')
        .setScale(0.46)
        .setDepth(18)
        .setVisible(false);
      this.hutSprites.push(hut);
    }

    // Build interactive Settlement Plots
    for (const plot of this.sim.state.plots) {
      this.createPlotVisual(plot);
    }

    // Setup Villager walk animation if pack loaded cleanly
    this.setupVillagerAnimation();

    // Spawn initial living villagers
    this.syncVillagerCount();

    // Harvest Dance glowing lanterns / fireflies
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const dist = 70 + (i % 3) * 34;
      const dot = this.add
        .circle(
          HEARTH_POS.x + Math.cos(angle) * dist,
          HEARTH_POS.y + Math.sin(angle) * dist * 0.65,
          4.5,
          0xffd56b,
          0
        )
        .setDepth(42);
      this.danceParticles.push(dot);
    }

    // Drought sun-haze overlay
    this.droughtOverlay = this.add
      .rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 0xe89c38, 0)
      .setDepth(45);

    // Camera setup & responsive framing
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.updateCameraLayout();
    this.setupCameraInput();

    this.onResizeBound = () => this.updateCameraLayout();
    this.scale.on('resize', this.onResizeBound);

    // Sync initial visual state
    this.syncAllVisuals();

    // Bind simulation events
    this.onStateChangedBound = () => this.syncAllVisuals();
    this.onSeasonTickBound = (payload) => this.handleSeasonTick(payload);
    this.onBuildingChangedBound = (plot, action) => this.handleBuildingChanged(plot, action);
    this.onEventTriggeredBound = (evt) => this.handleEventTriggered(evt.type);
    this.onPolicyTriggeredBound = (kind) => this.handlePolicyTriggered(kind);
    this.onGameEndedBound = (victory) => {
      this.audio.playSfx(victory ? 'victory' : 'warning', 0.8);
    };

    this.sim.events.on('stateChanged', this.onStateChangedBound);
    this.sim.events.on('seasonTick', this.onSeasonTickBound);
    this.sim.events.on('buildingChanged', this.onBuildingChangedBound);
    this.sim.events.on('eventTriggered', this.onEventTriggeredBound);
    this.sim.events.on('policyTriggered', this.onPolicyTriggeredBound);
    this.sim.events.on('gameEnded', this.onGameEndedBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.onStateChangedBound) this.sim.events.off('stateChanged', this.onStateChangedBound);
      if (this.onSeasonTickBound) this.sim.events.off('seasonTick', this.onSeasonTickBound);
      if (this.onBuildingChangedBound) this.sim.events.off('buildingChanged', this.onBuildingChangedBound);
      if (this.onEventTriggeredBound) this.sim.events.off('eventTriggered', this.onEventTriggeredBound);
      if (this.onPolicyTriggeredBound) this.sim.events.off('policyTriggered', this.onPolicyTriggeredBound);
      if (this.onGameEndedBound) this.sim.events.off('gameEnded', this.onGameEndedBound);
    });

    this.hud.setSceneReady();
  }

  private setupVillagerAnimation(): void {
    this.hasWalkAnim =
      this.anims.exists('villager_walk') && this.textures.exists('villager_walk__f000');
  }

  private createRiverRipples(): void {
    const riverPoints = [
      { x: 180, y: 555 },
      { x: 420, y: 585 },
      { x: 660, y: 665 },
      { x: 920, y: 745 },
      { x: 1180, y: 765 },
      { x: 1450, y: 815 },
      { x: 1720, y: 885 },
      { x: 1920, y: 925 },
    ];
    riverPoints.forEach((pt, idx) => {
      const line = this.add
        .ellipse(pt.x, pt.y, 46 + (idx % 3) * 14, 7, 0xeaf8fb, 0.32)
        .setDepth(2);
      this.riverRipples.push({ line, baseX: pt.x, phase: idx * 0.9 });
    });
  }

  private drawFloodWaters(): void {
    this.floodOverlay.clear();
    this.floodOverlay.fillStyle(0x3c7a89, 0.36);
    this.floodOverlay.fillEllipse(420, 505, 360, 120);
    this.floodOverlay.fillEllipse(760, 585, 420, 130);
    this.floodOverlay.fillEllipse(1150, 640, 440, 135);
    this.floodOverlay.fillEllipse(1520, 695, 420, 135);
  }

  private createPlotVisual(plot: PlotSlot): void {
    const ring = this.add.graphics().setDepth(8);
    const siltGlow = this.add
      .circle(plot.x, plot.y + 8, 66, 0x6e8b4e, 0)
      .setDepth(7);

    const affinityLabel =
      plot.affinity === 'riverbank'
        ? 'Fertile Silt'
        : plot.affinity === 'outskirts'
          ? 'Wild Grove'
          : 'Village Plot';

    const affinityHint = this.add
      .text(plot.x, plot.y + 44, affinityLabel, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#FDF5E6',
        backgroundColor: 'rgba(42, 26, 18, 0.72)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(12);

    const levelBadge = this.add
      .text(plot.x + 48, plot.y - 44, 'Lv.2', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#FFF7E0',
        backgroundColor: '#C85A32',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(32)
      .setVisible(false);

    const hitZone = this.add
      .zone(plot.x, plot.y, 132, 108)
      .setInteractive({ useHandCursor: true })
      .setDepth(35);

    hitZone.on('pointerup', () => {
      if (this.dragMoved) return;
      this.onPlotClicked(plot.id);
    });

    hitZone.on('pointerover', () => {
      this.drawPlotRing(plot, true);
    });

    hitZone.on('pointerout', () => {
      this.drawPlotRing(plot, false);
    });

    this.plotVisuals.set(plot.id, {
      plotId: plot.id,
      ring,
      hitZone,
      sprite: null,
      levelBadge,
      affinityHint,
      siltGlow,
    });
  }

  private drawPlotRing(plot: PlotSlot, hovered: boolean): void {
    const vis = this.plotVisuals.get(plot.id);
    if (!vis) return;
    const isSelected = this.sim.state.selectedPlotId === plot.id;
    const g = vis.ring;
    g.clear();

    if (plot.building === null) {
      const fillAlpha = hovered ? 0.34 : 0.16;
      const strokeColor =
        plot.affinity === 'riverbank'
          ? 0x5ec2d6
          : plot.affinity === 'outskirts'
            ? 0x8db860
            : 0xe6b84c;
      g.fillStyle(0x2a1a12, fillAlpha);
      g.fillEllipse(plot.x, plot.y + 8, 124, 74);
      g.lineStyle(hovered ? 3.5 : 2, hovered ? 0xfff0b8 : strokeColor, hovered ? 0.95 : 0.72);
      g.strokeEllipse(plot.x, plot.y + 8, 124, 74);
    } else if (hovered || isSelected) {
      g.lineStyle(isSelected ? 4 : 2.5, isSelected ? 0xffd56b : 0xf5e6c8, 0.95);
      g.strokeEllipse(plot.x, plot.y + 12, 134, 80);
    }
  }

  private onPlotClicked(plotId: string): void {
    if (this.sim.state.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();

    const plot = this.sim.state.plots.find((p) => p.id === plotId);
    if (!plot) return;

    if (plot.building === null) {
      const buildType = this.sim.state.selectedBuild;
      if (buildType) {
        const ok = this.sim.buildOnPlot(plotId, buildType);
        if (!ok) {
          this.audio.playSfx('warning', 0.45);
          this.spawnFloatingText(plot.x, plot.y - 24, 'Need more Grain!', '#FF9E8A');
        }
      }
    } else {
      this.audio.playSfx('click');
      this.sim.selectPlot(this.sim.state.selectedPlotId === plotId ? null : plotId);
    }
  }

  private handleBuildingChanged(plot: PlotSlot, action: 'build' | 'upgrade' | 'clear'): void {
    if (action === 'build' || action === 'upgrade') {
      if (plot.building === 'pottery_kiln') {
        this.audio.playSfx('pottery', 0.75);
      } else {
        this.audio.playSfx('build', 0.75);
      }
      const def = plot.building ? BUILDINGS[plot.building] : null;
      this.spawnFloatingText(
        plot.x,
        plot.y - 46,
        action === 'build' ? `${def?.shortName ?? 'Built'}!` : 'Upgraded Lv.2!',
        '#FFE49E'
      );
    } else {
      this.spawnFloatingText(plot.x, plot.y - 36, 'Plot Cleared', '#E6D4B8');
    }
    this.syncAllVisuals();
  }

  private handleSeasonTick(payload: {
    grainDelta: number;
    popDelta: number;
    plotYields: Array<{ plotId: string; amount: number }>;
  }): void {
    if (payload.plotYields.length > 0) {
      this.audio.playSfx('harvest', 0.45);
    }
    for (const item of payload.plotYields) {
      const plot = this.sim.state.plots.find((p) => p.id === item.plotId);
      if (plot) {
        this.spawnFloatingText(plot.x, plot.y - 34, `+${item.amount} Grain`, '#F7D36B');
      }
    }
    if (payload.popDelta !== 0) {
      const color = payload.popDelta > 0 ? '#A8E695' : '#FF8A7A';
      const sign = payload.popDelta > 0 ? `+${payload.popDelta}` : `${payload.popDelta}`;
      this.spawnFloatingText(HEARTH_POS.x, HEARTH_POS.y - 54, `${sign} Pop`, color);
    }
  }

  private handleEventTriggered(type: string): void {
    if (type === 'flood') this.audio.playSfx('flood', 0.72);
    else if (type === 'drought') this.audio.playSfx('drought', 0.68);
    else if (type === 'outbreak' || type === 'unrest') this.audio.playSfx('warning', 0.7);
    else if (type === 'era') this.audio.playSfx('victory', 0.68);
  }

  private handlePolicyTriggered(kind: 'laws_on' | 'laws_off' | 'dance'): void {
    if (kind === 'dance') {
      this.audio.playSfx('dance', 0.8);
      this.spawnFloatingText(HEARTH_POS.x, HEARTH_POS.y - 72, 'Harvest Dance!', '#FFE27A');
    } else {
      this.audio.playSfx('law', 0.72);
      this.spawnFloatingText(
        HEARTH_POS.x,
        HEARTH_POS.y - 72,
        kind === 'laws_on' ? 'Strict Laws Enacted' : 'Laws Eased',
        kind === 'laws_on' ? '#FF9A7A' : '#BFE6A8'
      );
    }
  }

  private syncAllVisuals(): void {
    const s = this.sim.state;

    // Sync plot sprites & badges
    for (const plot of s.plots) {
      const vis = this.plotVisuals.get(plot.id);
      if (!vis) continue;

      this.drawPlotRing(plot, false);
      vis.affinityHint.setVisible(plot.building === null);
      vis.siltGlow.setAlpha(plot.enrichedSeasons > 0 ? 0.28 : 0);

      if (plot.building) {
        const key = BUILDINGS[plot.building].spriteKey;
        if (!vis.sprite || vis.sprite.texture.key !== key) {
          vis.sprite?.destroy();
          const img = this.add.image(plot.x, plot.y - 4, key).setDepth(15 + Math.round(plot.y / 80));
          img.setScale(0.1);
          this.tweens.add({
            targets: img,
            scale: plot.level === 2 ? 0.62 : 0.56,
            duration: 240,
            ease: 'Back.easeOut',
          });
          vis.sprite = img;
        } else {
          vis.sprite.setScale(plot.level === 2 ? 0.62 : 0.56);
        }
        vis.levelBadge.setVisible(plot.level >= 2);
      } else {
        if (vis.sprite) {
          vis.sprite.destroy();
          vis.sprite = null;
        }
        vis.levelBadge.setVisible(false);
      }
    }

    // Sync organic mudbrick huts with population
    HUT_SLOTS.forEach((slot, idx) => {
      const hut = this.hutSprites[idx];
      if (!hut) return;
      const shouldShow = s.population >= slot.popThreshold;
      if (shouldShow && !hut.visible) {
        hut.setVisible(true).setScale(0.1);
        this.tweens.add({
          targets: hut,
          scale: 0.46,
          duration: 320,
          ease: 'Back.easeOut',
        });
      } else if (!shouldShow && hut.visible) {
        hut.setVisible(false);
      }
    });

    // Sync Monument of Science & Art
    const showMonument = s.era >= 4;
    if (showMonument && !this.monumentSprite.visible) {
      this.monumentSprite.setVisible(true).setAlpha(0).setScale(0.4);
      this.tweens.add({
        targets: this.monumentSprite,
        alpha: 1,
        scale: 0.86,
        duration: 700,
        ease: 'Back.easeOut',
      });
    } else if (!showMonument && this.monumentSprite.visible) {
      this.monumentSprite.setVisible(false);
    }

    // Sync atmospheric flood & drought overlays
    this.tweens.add({
      targets: this.floodOverlay,
      alpha: s.floodActive ? 1 : 0,
      duration: 500,
    });
    this.tweens.add({
      targets: this.droughtOverlay,
      alpha: s.droughtActive ? 0.16 : 0,
      duration: 500,
    });

    this.syncVillagerCount();
  }

  private syncVillagerCount(): void {
    const desired = Math.max(6, Math.min(18, Math.round(this.sim.state.population * 0.35)));
    while (this.villagers.length < desired) {
      const angle = Math.random() * Math.PI * 2;
      const startX = HEARTH_POS.x + Math.cos(angle) * 90;
      const startY = HEARTH_POS.y + Math.sin(angle) * 55;
      const sprite = this.add
        .sprite(startX, startY, this.hasWalkAnim ? 'villager_walk__f000' : 'villager')
        .setOrigin(0.5, this.hasWalkAnim ? 0.9922 : 0.85)
        .setScale(0.24)
        .setDepth(28);
      if (this.hasWalkAnim) {
        sprite.play('villager_walk');
      }
      const agent: VillagerAgent = {
        sprite,
        targetX: startX,
        targetY: startY,
        speed: 44 + Math.random() * 24,
        waitTimer: Math.random() * 1.2,
      };
      this.pickNextTarget(agent);
      this.villagers.push(agent);
    }
    while (this.villagers.length > desired) {
      const removed = this.villagers.pop();
      removed?.sprite.destroy();
    }
  }

  private pickNextTarget(agent: VillagerAgent): void {
    const activePlots = this.sim.state.plots.filter((p) => p.building !== null);
    if (activePlots.length > 0 && Math.random() < 0.72) {
      const chosen = activePlots[Math.floor(Math.random() * activePlots.length)];
      agent.targetX = chosen.x + (Math.random() - 0.5) * 64;
      agent.targetY = chosen.y + (Math.random() - 0.5) * 40;
    } else {
      const angle = Math.random() * Math.PI * 2;
      agent.targetX = HEARTH_POS.x + Math.cos(angle) * (60 + Math.random() * 75);
      agent.targetY = HEARTH_POS.y + Math.sin(angle) * (40 + Math.random() * 48);
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color,
        stroke: '#2A1A12',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(50);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 1350,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private setupCameraInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.camStartX = this.cameras.main.scrollX;
      this.camStartY = this.cameras.main.scrollY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging || !pointer.isDown) return;
      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      if (Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
        const zoom = this.cameras.main.zoom;
        this.cameras.main.scrollX = this.camStartX - dx / zoom;
        this.cameras.main.scrollY = this.camStartY - dy / zoom;
      }
    });

    this.input.on('pointerup', () => {
      this.isDragging = false;
    });

    this.input.on(
      'wheel',
      (_pointer: Phaser.Input.Pointer, _gos: unknown, _dx: number, dy: number) => {
        const cam = this.cameras.main;
        const minZoom = this.getFitZoom();
        const next = Phaser.Math.Clamp(cam.zoom - dy * 0.0008, minZoom, minZoom * 1.85);
        cam.setZoom(next);
      }
    );
  }

  private getFitZoom(): number {
    const w = Math.max(320, this.scale.width);
    const h = Math.max(240, this.scale.height);
    // Fit the valley nicely with slight cover so no black bars appear
    return Math.max(w / WORLD_WIDTH, h / WORLD_HEIGHT);
  }

  private updateCameraLayout(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const zoom = this.getFitZoom();
    cam.setZoom(zoom);
    cam.centerOn(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.48);
  }

  public update(time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);

    // Advance settlement simulation
    this.sim.step(dt);
    this.hud.updateSeasonBar(this.sim.state.seasonProgress);

    // Hearth firelight pulse
    const pulse = 0.22 + Math.sin(time * 0.007) * 0.06;
    this.hearthFireGlow.setAlpha(pulse).setScale(1 + Math.sin(time * 0.011) * 0.07);

    // River ripples drift
    for (const r of this.riverRipples) {
      r.line.x = r.baseX + Math.sin(time * 0.0014 + r.phase) * 26;
      r.line.alpha = 0.2 + (Math.sin(time * 0.002 + r.phase) * 0.5 + 0.5) * 0.24;
    }

    // Smoke puffs from Hearth and active Pottery Kilns
    this.smokeTimer += dt;
    if (this.smokeTimer >= 0.45) {
      this.smokeTimer = 0;
      this.spawnSmoke(HEARTH_POS.x, HEARTH_POS.y - 18, 0xf2e3cc);
      for (const p of this.sim.state.plots) {
        if (p.building === 'pottery_kiln') {
          this.spawnSmoke(p.x + 12, p.y - 44, 0xd8c3a5);
        }
      }
    }

    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.puff.destroy();
        this.smokePuffs.splice(i, 1);
      } else {
        const t = s.life / s.maxLife;
        s.puff.x += s.vx * dt;
        s.puff.y += s.vy * dt;
        s.puff.setScale(0.6 + t * 1.4);
        s.puff.setAlpha((1 - t) * 0.34);
      }
    }

    // Harvest Dance glowing fireflies around the Hearth
    const danceActive = this.sim.state.harvestDanceSeasons > 0;
    this.danceParticles.forEach((dot, i) => {
      if (danceActive) {
        const a = time * 0.0018 + (i / this.danceParticles.length) * Math.PI * 2;
        const rad = 75 + Math.sin(time * 0.003 + i) * 28;
        dot.setPosition(
          HEARTH_POS.x + Math.cos(a) * rad,
          HEARTH_POS.y + Math.sin(a) * rad * 0.65 - 8
        );
        dot.setAlpha(0.55 + Math.sin(time * 0.008 + i) * 0.35);
      } else {
        dot.setAlpha(0);
      }
    });

    // Update walking villagers
    const speedMult = this.sim.state.harvestDanceSeasons > 0 ? 1.3 : 1.0;
    for (const v of this.villagers) {
      if (v.waitTimer > 0) {
        v.waitTimer -= dt;
        continue;
      }
      const dx = v.targetX - v.sprite.x;
      const dy = v.targetY - v.sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 10) {
        v.waitTimer = 0.6 + Math.random() * 1.4;
        this.pickNextTarget(v);
      } else {
        const step = v.speed * speedMult * dt;
        v.sprite.x += (dx / dist) * step;
        v.sprite.y += (dy / dist) * step;
        v.sprite.setFlipX(dx < 0);
        if (!this.hasWalkAnim) {
          v.sprite.y += Math.sin(time * 0.015 + v.speed) * 0.25;
        }
        v.sprite.setDepth(16 + Math.round(v.sprite.y / 40));
      }
    }
  }

  private spawnSmoke(x: number, y: number, color: number): void {
    if (this.smokePuffs.length > 26) return;
    const puff = this.add.circle(x + (Math.random() - 0.5) * 10, y, 7, color, 0.32).setDepth(36);
    this.smokePuffs.push({
      puff,
      vx: 8 + Math.random() * 8,
      vy: -22 - Math.random() * 10,
      life: 0,
      maxLife: 2.2,
    });
  }
}
