import Phaser from 'phaser';
import { gameAudio } from '../audio';
import {
  BiosphereSim,
  PANEL_H,
  PANEL_W,
  PANELS,
  SCALE_ORDER,
  WORLD_H,
  WORLD_W,
} from '../sim/BiosphereSim';
import type { GameMode, SavedProgress, ScaleId, ViewMode } from '../types';
import type { HudController } from '../ui/HudController';

interface PanelVisuals {
  bg: Phaser.GameObjects.Image;
  headerBg: Phaser.GameObjects.Rectangle;
  titleText: Phaser.GameObjects.Text;
  magText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
  zoomBadge: Phaser.GameObjects.Text;
}

export class BiosphereScene extends Phaser.Scene {
  sim!: BiosphereSim;
  view: ViewMode = 'overview';

  private hud!: HudController;
  private progress!: SavedProgress;
  private onSaveProgress!: (p: SavedProgress) => void;
  private onSceneReady!: () => void;

  private panelVisuals!: Record<ScaleId, PanelVisuals>;
  private gfxBack!: Phaser.GameObjects.Graphics;
  private gfxFront!: Phaser.GameObjects.Graphics;
  private popTextPool: Phaser.GameObjects.Text[] = [];

  // Sprite pools by entity id
  private spriteMap = new Map<string, Phaser.GameObjects.Image>();
  private fungusSprite!: Phaser.GameObjects.Image;
  private treeSprites: Phaser.GameObjects.Image[] = [];

  // Camera smooth zoom state
  private camTargetZoom = 1;
  private camTargetX = WORLD_W / 2;
  private camTargetY = WORLD_H / 2;
  private camCurZoom = 1;
  private camCurX = WORLD_W / 2;
  private camCurY = WORLD_H / 2;

  private isPointerDown = false;
  private lastDragTick = 0;
  private resizeHandler?: () => void;
  private gamepadCooldown = 0;
  private animTime = 0;

  constructor() {
    super({ key: 'BiosphereScene' });
  }

  init(data: {
    sim: BiosphereSim;
    hud: HudController;
    progress: SavedProgress;
    onSaveProgress: (p: SavedProgress) => void;
    onSceneReady: () => void;
  }): void {
    this.sim = data.sim;
    this.hud = data.hud;
    this.progress = data.progress;
    this.onSaveProgress = data.onSaveProgress;
    this.onSceneReady = data.onSceneReady;
    this.view = 'overview';
    this.isPointerDown = false;
    this.spriteMap.clear();
    this.treeSprites = [];
    this.popTextPool = [];
  }

  preload(): void {
    this.load.image('bg_cell', 'assets/backgrounds/bg_cell.png');
    this.load.image('bg_ant', 'assets/backgrounds/bg_ant.png');
    this.load.image('bg_forest', 'assets/backgrounds/bg_forest.png');
    this.load.image('bg_earth', 'assets/backgrounds/bg_earth.png');

    this.load.image('macrophage', 'assets/sprites/macrophage.png');
    this.load.image('pathogen', 'assets/sprites/pathogen.png');
    this.load.image('ant_worker', 'assets/sprites/ant_worker.png');
    this.load.image('fungus_garden', 'assets/sprites/fungus_garden.png');
    this.load.image('forest_tree', 'assets/sprites/forest_tree.png');
    this.load.image('cloud_system', 'assets/sprites/cloud_system.png');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#071120');

    // Panel backgrounds + diegetic headers
    this.panelVisuals = {} as Record<ScaleId, PanelVisuals>;
    const bgKeys: Record<ScaleId, string> = {
      cell: 'bg_cell',
      ant: 'bg_ant',
      forest: 'bg_forest',
      earth: 'bg_earth',
    };

    for (const id of SCALE_ORDER) {
      const p = PANELS[id];
      const bg = this.add
        .image(p.x + p.w / 2, p.y + p.h / 2, bgKeys[id])
        .setDisplaySize(p.w, p.h)
        .setDepth(1);

      const headerBg = this.add
        .rectangle(p.x + p.w / 2, p.y + 20, p.w, 40, 0x06101f, 0.78)
        .setDepth(20);

      const titleText = this.add
        .text(p.x + 14, p.y + 10, p.label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '17px',
          fontStyle: 'bold',
          color: p.accentCss,
        })
        .setDepth(22);

      const magText = this.add
        .text(p.x + 195, p.y + 13, p.magnitude, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '12px',
          color: '#9bb8d4',
        })
        .setDepth(22);

      const statusText = this.add
        .text(p.x + p.w - 110, p.y + 11, '90%', {
          fontFamily: '"Space Mono", monospace',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#34e89e',
        })
        .setOrigin(1, 0)
        .setDepth(22);

      const zoomBadge = this.add
        .text(p.x + p.w - 14, p.y + 10, '[ZOOM]', {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#f2f8ff',
          backgroundColor: '#133152',
          padding: { x: 8, y: 3 },
        })
        .setOrigin(1, 0)
        .setDepth(24)
        .setInteractive({ useHandCursor: true });

      zoomBadge.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event.stopPropagation();
        if (this.sim.screen !== 'playing') return;
        this.setView(this.view === id ? 'overview' : id);
      });

      this.panelVisuals[id] = { bg, headerBg, titleText, magText, statusText, zoomBadge };
    }

    // Graphics layers: back (threads, alcoves, rings, conduits) & front (borders, bursts)
    this.gfxBack = this.add.graphics().setDepth(6);
    this.gfxFront = this.add.graphics().setDepth(18);

    // Static / persistent sprites inside panels
    const antP = PANELS.ant;
    this.fungusSprite = this.add
      .image(antP.x + 400, antP.y + 225, 'fungus_garden')
      .setDisplaySize(124, 124)
      .setDepth(10);

    const forestP = PANELS.forest;
    for (const tr of this.sim.trees) {
      const sp = this.add
        .image(forestP.x + tr.x, forestP.y + tr.y, 'forest_tree')
        .setDisplaySize(96, 96)
        .setDepth(11);
      this.treeSprites.push(sp);
    }

    // Pool for floating callout text
    for (let i = 0; i < 16; i++) {
      const txt = this.add
        .text(0, 0, '', {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#ffffff',
          stroke: '#06101f',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(30)
        .setVisible(false);
      this.popTextPool.push(txt);
    }

    // Pointer interaction on world panels
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      gameAudio.unlockAndStartBgm();
      if (this.sim.screen !== 'playing' || this.sim.paused) return;
      this.isPointerDown = true;
      this.handleWorldPointer(pointer.worldX, pointer.worldY, false);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPointerDown || this.sim.screen !== 'playing' || this.sim.paused) return;
      const now = this.time.now;
      if (now - this.lastDragTick > 45) {
        this.lastDragTick = now;
        this.handleWorldPointer(pointer.worldX, pointer.worldY, true);
      }
    });

    this.input.on('pointerup', () => {
      this.isPointerDown = false;
    });

    // Keyboard shortcuts: 0/Esc = Overview, 1-4 = Zoom scale, Space/P = Pause
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      gameAudio.unlockAndStartBgm();
      if (this.sim.screen !== 'playing') return;
      if (ev.key === '0' || ev.key === 'Escape') this.setView('overview');
      else if (ev.key === '1') this.setView('cell');
      else if (ev.key === '2') this.setView('ant');
      else if (ev.key === '3') this.setView('forest');
      else if (ev.key === '4') this.setView('earth');
      else if (ev.key === 'p' || ev.key === 'P') this.togglePause();
    });

    // Responsive camera framing
    this.computeCameraTarget(true);
    this.resizeHandler = () => this.computeCameraTarget(false);
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.onSceneReady();
  }

  setView(next: ViewMode): void {
    if (this.view === next) return;
    const zoomingIn = this.view === 'overview' && next !== 'overview';
    this.view = next;
    gameAudio.play(zoomingIn ? 'zoom_in' : 'zoom_out', { volume: 0.55 });
    this.computeCameraTarget(false);
  }

  startMode(mode: GameMode): void {
    gameAudio.unlockAndStartBgm();
    gameAudio.play('ui_click', { volume: 0.5 });
    this.sim.reset(mode, 'playing');
    if (mode === 'petri' && !this.progress.petriTried) {
      this.progress.petriTried = true;
      this.onSaveProgress(this.progress);
    }
    this.view = 'overview';
    this.computeCameraTarget(false);
  }

  togglePause(): void {
    if (this.sim.screen !== 'playing') return;
    this.sim.paused = !this.sim.paused;
    gameAudio.play('ui_click', { volume: 0.45 });
  }

  computeCameraTarget(snap: boolean): void {
    const vw = Math.max(320, this.scale.width);
    const vh = Math.max(240, this.scale.height);
    // Reserve modest vertical breathing room for top telemetry bar & bottom zoom dock
    const topMargin = vh < 460 ? 44 : 62;
    const bottomMargin = vh < 460 ? 52 : 66;
    const availW = vw - 16;
    const availH = Math.max(160, vh - topMargin - bottomMargin);

    if (this.view === 'overview') {
      const zoom = Math.min(availW / WORLD_W, availH / WORLD_H);
      this.camTargetZoom = zoom;
      this.camTargetX = WORLD_W / 2;
      // Offset slightly so the grid sits visually centered between top bar and bottom dock
      const verticalShiftPx = (bottomMargin - topMargin) * 0.5;
      this.camTargetY = WORLD_H / 2 + verticalShiftPx / zoom;
    } else {
      const p = PANELS[this.view];
      const zoom = Math.min(availW / (p.w + 20), availH / (p.h + 20));
      this.camTargetZoom = zoom;
      this.camTargetX = p.x + p.w / 2;
      const verticalShiftPx = (bottomMargin - topMargin) * 0.5;
      this.camTargetY = p.y + p.h / 2 + verticalShiftPx / zoom;
    }

    if (snap) {
      this.camCurZoom = this.camTargetZoom;
      this.camCurX = this.camTargetX;
      this.camCurY = this.camTargetY;
      this.cameras.main.setZoom(this.camCurZoom);
      this.cameras.main.centerOn(this.camCurX, this.camCurY);
    }
  }

  private handleWorldPointer(wx: number, wy: number, isDrag: boolean): void {
    for (const id of SCALE_ORDER) {
      const p = PANELS[id];
      if (wx >= p.x && wx <= p.x + p.w && wy >= p.y + 40 && wy <= p.y + p.h) {
        const lx = wx - p.x;
        const ly = wy - p.y;
        this.sim.interact(id, lx, ly, isDrag);
        return;
      }
    }
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      const order: ViewMode[] = ['overview', 'cell', 'ant', 'forest', 'earth'];
      const idx = order.indexOf(this.view);
      if (pad.buttons[4]?.pressed) {
        // LB
        this.setView(order[(idx + order.length - 1) % order.length]);
        this.gamepadCooldown = 0.25;
        return;
      }
      if (pad.buttons[5]?.pressed) {
        // RB
        this.setView(order[(idx + 1) % order.length]);
        this.gamepadCooldown = 0.25;
        return;
      }
      if (pad.buttons[0]?.pressed && this.view !== 'overview') {
        // A button triggers a helpful pulse in current panel
        this.sim.interact(this.view, PANEL_W / 2, PANEL_H / 2, false);
        this.gamepadCooldown = 0.28;
        return;
      }
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.animTime += dt;

    this.pollGamepad(dt);
    this.sim.step(dt);

    // Handle audio & progression events emitted by simulation
    const events = this.sim.consumeEvents();
    for (const ev of events) {
      if (ev.type === 'deploy') gameAudio.play('deploy', { volume: 0.5 });
      else if (ev.type === 'pop') gameAudio.play('pop', { volume: 0.58 });
      else if (ev.type === 'patch' || ev.type === 'synergy') gameAudio.play('patch', { volume: 0.65 });
      else if (ev.type === 'grace_start') gameAudio.play('grace_alert', { volume: 0.72 });
      else if (ev.type === 'collapse') {
        gameAudio.play('collapse', { volume: 0.75 });
        this.recordBestIfNeeded();
      }
    }

    // Smooth camera interpolation
    const lerp = Math.min(1, dt * 10);
    this.camCurZoom += (this.camTargetZoom - this.camCurZoom) * lerp;
    this.camCurX += (this.camTargetX - this.camCurX) * lerp;
    this.camCurY += (this.camTargetY - this.camCurY) * lerp;
    this.cameras.main.setZoom(this.camCurZoom);
    this.cameras.main.centerOn(this.camCurX, this.camCurY);

    // Periodically update best score during biosphere runs
    if (this.sim.screen === 'playing' && this.sim.mode === 'biosphere') {
      if (this.sim.score > this.progress.bestScore) {
        this.progress.bestScore = Math.floor(this.sim.score);
      }
      if (this.sim.elapsed > this.progress.bestTimeSec) {
        this.progress.bestTimeSec = this.sim.elapsed;
      }
    }

    this.renderWorld();
    this.hud.sync(this.sim, this.view, this.progress);
  }

  private recordBestIfNeeded(): void {
    if (this.sim.mode !== 'biosphere') return;
    let changed = false;
    if (this.sim.score > this.progress.bestScore) {
      this.progress.bestScore = Math.floor(this.sim.score);
      changed = true;
    }
    if (this.sim.elapsed > this.progress.bestTimeSec) {
      this.progress.bestTimeSec = this.sim.elapsed;
      changed = true;
    }
    if (changed) {
      this.onSaveProgress(this.progress);
      this.hud.updateBest(this.progress);
    }
  }

  private getOrCreateSprite(key: string, texture: string, depth: number): Phaser.GameObjects.Image {
    let sp = this.spriteMap.get(key);
    if (!sp) {
      sp = this.add.image(0, 0, texture).setDepth(depth);
      this.spriteMap.set(key, sp);
    }
    return sp;
  }

  private renderWorld(): void {
    this.gfxBack.clear();
    this.gfxFront.clear();
    const activeKeys = new Set<string>();

    // 0. Draw Coupled Feedback Conduits between the 4 panels
    this.drawCouplingConduits();

    // 1. Render Host Cell
    const cellP = PANELS.cell;
    // Central nucleus health aura
    const cellH = this.sim.scales.cell.health / 100;
    this.gfxBack.lineStyle(4, cellH > 0.4 ? 0x38e8ff : 0xff5678, 0.45 + 0.2 * Math.sin(this.animTime * 4));
    this.gfxBack.strokeCircle(cellP.x + 400, cellP.y + 225, 58 + Math.sin(this.animTime * 3) * 3);

    for (const m of this.sim.macrophages) {
      const k = `mac_${m.id}`;
      activeKeys.add(k);
      const sp = this.getOrCreateSprite(k, 'macrophage', 12);
      const pulse = 1 + Math.sin(m.pulsePhase) * 0.05;
      sp.setPosition(cellP.x + m.x, cellP.y + m.y).setDisplaySize(64 * pulse, 64 * pulse);
      // Soft patrol vector guide
      if (Math.hypot(m.targetX - m.x, m.targetY - m.y) > 22) {
        this.gfxBack.lineStyle(2, 0x38e8ff, 0.35);
        this.gfxBack.lineBetween(cellP.x + m.x, cellP.y + m.y, cellP.x + m.targetX, cellP.y + m.targetY);
      }
    }

    for (const p of this.sim.pathogens) {
      const k = `pat_${p.id}`;
      activeKeys.add(k);
      const sp = this.getOrCreateSprite(k, 'pathogen', 13);
      sp.setPosition(cellP.x + p.x, cellP.y + p.y)
        .setDisplaySize(50, 50)
        .setRotation(p.angle);
    }

    // 2. Render Ant Colony
    const antP = PANELS.ant;
    const gardenScale = 0.8 + (this.sim.fungusNourishment / 100) * 0.32;
    this.fungusSprite
      .setPosition(antP.x + 400, antP.y + 225)
      .setDisplaySize(118 * gardenScale, 118 * gardenScale);

    // Draw alcoves (Leaf supply rings & Waste toxin mounds)
    for (const alc of this.sim.alcoves) {
      const ax = antP.x + alc.x;
      const ay = antP.y + alc.y;
      const frac = alc.amount / 100;
      if (alc.kind === 'leaf') {
        this.gfxBack.fillStyle(0x164a37, 0.72);
        this.gfxBack.fillCircle(ax, ay, 36);
        this.gfxBack.fillStyle(0x34e89e, 0.85);
        this.gfxBack.fillCircle(ax, ay, 10 + frac * 22);
        this.gfxBack.lineStyle(3, 0x63f5b8, 0.9);
        this.gfxBack.strokeCircle(ax, ay, 36);
      } else {
        this.gfxBack.fillStyle(0x361428, 0.76);
        this.gfxBack.fillCircle(ax, ay, 36);
        const wColor = frac > 0.55 ? 0xff5678 : 0xd946ef;
        this.gfxBack.fillStyle(wColor, 0.88);
        this.gfxBack.fillCircle(ax, ay, 8 + frac * 26);
        this.gfxBack.lineStyle(3, frac > 0.55 ? 0xffb84d : 0xf0abfc, 0.9);
        this.gfxBack.strokeCircle(ax, ay, 36);
      }
    }

    for (const a of this.sim.ants) {
      const k = `ant_${a.id}`;
      activeKeys.add(k);
      const sp = this.getOrCreateSprite(k, 'ant_worker', 12);
      sp.setPosition(antP.x + a.x, antP.y + a.y)
        .setDisplaySize(34, 34)
        .setRotation(a.angle);
    }

    // 3. Render Forest Mycorrhizal Network
    const forestP = PANELS.forest;
    // Draw glowing underground fungal threads
    for (const link of this.sim.links) {
      const a = this.sim.trees[link.from];
      const b = this.sim.trees[link.to];
      const avgN = (a.nutrient + b.nutrient) / 200;
      const lineColor = avgN > 0.55 ? 0x34e89e : avgN > 0.35 ? 0xffb84d : 0xff5678;
      this.gfxBack.lineStyle(5, lineColor, 0.22 + avgN * 0.32);
      this.gfxBack.lineBetween(forestP.x + a.x, forestP.y + a.y, forestP.x + b.x, forestP.y + b.y);
      this.gfxBack.lineStyle(2, 0x7ef9ff, 0.45);
      this.gfxBack.lineBetween(forestP.x + a.x, forestP.y + a.y, forestP.x + b.x, forestP.y + b.y);
    }

    // Central mycorrhizal hub node
    this.gfxBack.fillStyle(0x0b2a38, 0.88);
    this.gfxBack.fillCircle(forestP.x + 400, forestP.y + 225, 22);
    this.gfxBack.lineStyle(3, 0x38e8ff, 0.85);
    this.gfxBack.strokeCircle(forestP.x + 400, forestP.y + 225, 22 + Math.sin(this.animTime * 4) * 2.5);

    // Traveling glowing nutrient pulses
    for (const pulse of this.sim.pulses) {
      const a = this.sim.trees[pulse.fromId];
      const b = this.sim.trees[pulse.toId];
      const px = forestP.x + a.x + (b.x - a.x) * pulse.t;
      const py = forestP.y + a.y + (b.y - a.y) * pulse.t;
      this.gfxFront.fillStyle(0x38e8ff, 0.95);
      this.gfxFront.fillCircle(px, py, 9);
      this.gfxFront.fillStyle(0xffffff, 0.9);
      this.gfxFront.fillCircle(px, py, 4);
    }

    // Trees + nutrient halo rings
    for (let i = 0; i < this.sim.trees.length; i++) {
      const tr = this.sim.trees[i];
      const sp = this.treeSprites[i];
      const tx = forestP.x + tr.x;
      const ty = forestP.y + tr.y;
      const scale = 0.78 + (tr.nutrient / 100) * 0.28;
      sp.setPosition(tx, ty).setDisplaySize(96 * scale, 96 * scale);
      if (tr.nutrient < 42) {
        sp.setTint(0xff9e7d);
      } else {
        sp.clearTint();
      }
      const ringColor = tr.isDonor ? 0xffd166 : tr.nutrient >= 50 ? 0x34e89e : 0xff5678;
      this.gfxFront.lineStyle(4, ringColor, 0.88);
      this.gfxFront.beginPath();
      this.gfxFront.arc(
        tx,
        ty,
        44,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * (tr.nutrient / 100),
        false
      );
      this.gfxFront.strokePath();
    }

    // 4. Render Earth's Climate Engine
    const earthP = PANELS.earth;
    const ex = earthP.x + 400;
    const ey = earthP.y + 225;
    // Atmospheric albedo / thermal halo
    const haloColor = this.sim.tempAnomaly < 0.9 ? 0x38e8ff : this.sim.tempAnomaly < 1.7 ? 0xffb84d : 0xff5678;
    this.gfxBack.lineStyle(5, haloColor, 0.65);
    this.gfxBack.strokeCircle(ex, ey, 146);
    this.gfxBack.lineStyle(2, 0xffffff, 0.22);
    this.gfxBack.strokeCircle(ex, ey, 162);

    // Carbon plumes
    for (const pl of this.sim.plumes) {
      const px = earthP.x + pl.x;
      const py = earthP.y + pl.y;
      const r = 16 + pl.intensity * 16 + Math.sin(this.animTime * 6 + pl.id) * 3;
      this.gfxFront.fillStyle(0xff5678, 0.35);
      this.gfxFront.fillCircle(px, py, r * 1.35);
      this.gfxFront.fillStyle(0xff8c42, 0.85);
      this.gfxFront.fillCircle(px, py, r * 0.72);
      this.gfxFront.lineStyle(2.5, 0xffd166, 0.95);
      this.gfxFront.strokeCircle(px, py, r);
    }

    // Orbiting cloud systems
    for (const c of this.sim.clouds) {
      const k = `cld_${c.id}`;
      activeKeys.add(k);
      const cx = ex + Math.cos(c.angle) * c.orbitRadius;
      const cy = ey + Math.sin(c.angle) * c.orbitRadius;
      const sp = this.getOrCreateSprite(k, 'cloud_system', 14);
      const boostScale = c.boostTimer > 0 ? 1.2 : 1.0;
      sp.setPosition(cx, cy).setDisplaySize(78 * boostScale, 64 * boostScale);
      if (c.boostTimer > 0) {
        this.gfxFront.lineStyle(3, 0x38e8ff, 0.85);
        this.gfxFront.strokeCircle(cx, cy, 42);
      }
    }

    // Cleanup despawned sprites
    for (const [k, sp] of this.spriteMap.entries()) {
      if (!activeKeys.has(k)) {
        sp.destroy();
        this.spriteMap.delete(k);
      }
    }

    // Panel frames + status readouts
    for (const id of SCALE_ORDER) {
      const p = PANELS[id];
      const st = this.sim.scales[id];
      const vis = this.panelVisuals[id];
      const h = Math.round(st.health);
      vis.statusText.setText(`${h}%`);
      vis.statusText.setColor(h >= 70 ? '#34e89e' : h >= 40 ? '#ffb84d' : '#ff5678');
      vis.zoomBadge.setText(this.view === id ? '[GRID]' : '[ZOOM]');

      const isGraceTarget = this.sim.graceActive && this.sim.graceScale === id;
      const borderColor = isGraceTarget
        ? 0xff5678
        : this.sim.synergyActive
        ? 0x34e89e
        : h <= 30
        ? 0xff5678
        : p.accentHex;
      const thickness = isGraceTarget || this.view === id ? 5 : 3;
      this.gfxFront.lineStyle(thickness, borderColor, isGraceTarget ? 0.98 : 0.82);
      this.gfxFront.strokeRect(p.x, p.y, p.w, p.h);
    }

    // Burst VFX rings
    for (const b of this.sim.bursts) {
      const p = PANELS[b.scale];
      const prog = b.age / b.maxAge;
      const r = 10 + prog * b.maxRadius;
      this.gfxFront.lineStyle(4 * (1 - prog), b.color, 1 - prog);
      this.gfxFront.strokeCircle(p.x + b.x, p.y + b.y, r);
    }

    // Floating feedback text
    for (let i = 0; i < this.popTextPool.length; i++) {
      const txt = this.popTextPool[i];
      const pop = this.sim.pops[i];
      if (pop) {
        const p = PANELS[pop.scale];
        txt
          .setVisible(true)
          .setPosition(p.x + pop.x, p.y + pop.y)
          .setText(pop.text)
          .setColor(pop.color)
          .setAlpha(1 - pop.age / pop.maxAge);
      } else {
        txt.setVisible(false);
      }
    }
  }

  private drawCouplingConduits(): void {
    const cx = WORLD_W / 2;
    const cy = WORLD_H / 2;

    const pairs: Array<[ScaleId, ScaleId, number, number, number, number]> = [
      ['cell', 'ant', PANELS.cell.x + PANEL_W, PANELS.cell.y + 225, PANELS.ant.x, PANELS.ant.y + 225],
      ['ant', 'forest', PANELS.ant.x + 220, PANELS.ant.y + PANEL_H, PANELS.forest.x + 580, PANELS.forest.y],
      ['forest', 'earth', PANELS.forest.x + PANEL_W, PANELS.forest.y + 225, PANELS.earth.x, PANELS.earth.y + 225],
    ];

    for (const [fromId, , x1, y1, x2, y2] of pairs) {
      const strain = this.sim.scales[fromId].stress;
      const strained = strain > 35;
      const color = strained ? 0xff5678 : this.sim.synergyActive ? 0x34e89e : 0x38e8ff;
      this.gfxFront.lineStyle(6, color, 0.35);
      this.gfxFront.lineBetween(x1, y1, x2, y2);
      // Animated traveling packet along the conduit
      const t = (this.animTime * (strained ? 1.4 : 0.75)) % 1;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      this.gfxFront.fillStyle(color, 0.95);
      this.gfxFront.fillCircle(px, py, 6);
    }

    // Central coupling hub diamond
    const hubColor = this.sim.synergyActive ? 0x34e89e : this.sim.graceActive ? 0xff5678 : 0x38e8ff;
    this.gfxFront.fillStyle(0x091a30, 1);
    this.gfxFront.fillCircle(cx, cy, 16);
    this.gfxFront.lineStyle(3, hubColor, 0.95);
    this.gfxFront.strokeCircle(cx, cy, 16);
  }
}
