import Phaser from 'phaser';
import { stormAudio } from '../audio';
import { ThunderheadSim } from '../simulation';
import {
  DIR_E,
  DIR_N,
  DIR_S,
  DIR_W,
  GRID_COLS,
  GRID_ROWS,
  type GridCell,
  type GridCoord,
  type SimEvent,
  type ToolMode,
} from '../types';
import { GameUI } from '../ui';

interface PlasmaArc {
  segments: Array<{ x1: number; y1: number; x2: number; y2: number; width: number }>;
  color: number;
  life: number;
  maxLife: number;
}

interface FloatingLabel {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export class GameScene extends Phaser.Scene {
  public sim!: ThunderheadSim;
  public ui!: GameUI;

  private bgImage!: Phaser.GameObjects.Image;
  private cloudFlashRect!: Phaser.GameObjects.Rectangle;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private wireGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private rainGfx!: Phaser.GameObjects.Graphics;
  private cellSprites: Map<string, Phaser.GameObjects.Image> = new Map();

  private arcs: PlasmaArc[] = [];
  private labels: FloatingLabel[] = [];
  private rain: RainDrop[] = [];

  private gridOriginX = 0;
  private gridOriginY = 0;
  private tileSize = 64;
  private hoverCoord: GridCoord | null = null;
  private isDragging = false;
  private dragLastCoord: GridCoord | null = null;
  private elapsed = 0;
  private cloudIllumAlpha = 0;
  private lastGamepadMove = 0;
  private lastGamepadButtons: boolean[] = [];

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public preload(): void {
    this.load.image('bg_storm', 'assets/backgrounds/storm_grid_bg.png');
    this.load.image('spr_observatory', 'assets/sprites/observatory.png');
    this.load.image('spr_car', 'assets/sprites/car.png');
    this.load.image('spr_airplane', 'assets/sprites/airplane.png');
    this.load.image('spr_ground', 'assets/sprites/ground_node.png');
    this.load.image('spr_rod', 'assets/sprites/lightning_rod.png');
    this.load.image('spr_storm', 'assets/sprites/storm_cell.png');
  }

  public create(): void {
    // Reset per-run state cleanly
    this.cellSprites.clear();
    this.arcs = [];
    this.labels = [];
    this.hoverCoord = null;
    this.isDragging = false;
    this.dragLastCoord = null;
    this.cloudIllumAlpha = 0;

    if (!this.sim) {
      this.sim = new ThunderheadSim();
    }

    if (!this.ui) {
      this.ui = new GameUI({
        onStart: () => this.startGame(),
        onRestart: () => this.restartGame(),
        onSelectTool: (tool) => this.selectTool(tool),
        onTriggerDischarge: () => {
          this.sim.triggerReadyDischarges();
          this.processSimEvents();
        },
      });
    }

    // Background & atmospheric cloud-illumination layer
    this.bgImage = this.add.image(0, 0, 'bg_storm').setOrigin(0.5, 0.5).setDepth(0);
    this.cloudFlashRect = this.add
      .rectangle(0, 0, 100, 100, 0x5be8ff, 0)
      .setOrigin(0, 0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(1);

    // Rain & storm atmosphere
    this.rainGfx = this.add.graphics().setDepth(2);
    this.gridGfx = this.add.graphics().setDepth(3);
    this.wireGfx = this.add.graphics().setDepth(5);
    this.fxGfx = this.add.graphics().setDepth(20);

    this.initRain();
    this.layoutViewport(this.scale.width, this.scale.height);
    this.syncCellSprites();

    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutViewport(gameSize.width, gameSize.height);
      this.syncCellSprites();
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.setupInput();
    void stormAudio.preload();
    this.ui.setSceneReady();
    this.ui.update(this.sim.getSnapshot(), 0);
  }

  public startGame(): void {
    this.sim.startNewGame();
    this.arcs = [];
    this.clearLabels();
    this.syncCellSprites();
    this.ui.showWaveBanner('SQUALL WAVE 1 — ROUTE & GROUND');
    this.ui.update(this.sim.getSnapshot(), 0);
  }

  public restartGame(): void {
    this.startGame();
  }

  public selectTool(tool: ToolMode): void {
    this.sim.selectedTool = tool;
    this.ui.update(this.sim.getSnapshot(), 0);
  }

  public stepSimulation(seconds: number): void {
    const stepSize = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const dt = Math.min(stepSize, remaining);
      this.sim.step(dt);
      this.processSimEvents();
      remaining -= dt;
    }
    this.syncCellSprites();
    this.ui.update(this.sim.getSnapshot(), seconds);
  }

  private initRain(): void {
    this.rain = [];
    const w = Math.max(this.scale.width, 800);
    const h = Math.max(this.scale.height, 450);
    for (let i = 0; i < 65; i++) {
      this.rain.push({
        x: Math.random() * w,
        y: Math.random() * h,
        len: 14 + Math.random() * 18,
        speed: 420 + Math.random() * 260,
        alpha: 0.1 + Math.random() * 0.16,
      });
    }
  }

  private layoutViewport(width: number, height: number): void {
    const w = Math.max(320, width);
    const h = Math.max(240, height);

    // Cover background cleanly
    this.bgImage.setPosition(w / 2, h / 2);
    const scaleX = w / this.bgImage.width;
    const scaleY = h / this.bgImage.height;
    this.bgImage.setScale(Math.max(scaleX, scaleY) * 1.04);
    this.bgImage.setTint(0x88a2cc);

    this.cloudFlashRect.setPosition(0, 0).setSize(w, h);

    // Reserve clean safe margins for top HUD and bottom tool dock
    const compact = h < 480 || w < 860;
    const topSafe = compact ? 58 : 76;
    const bottomSafe = compact ? 64 : 92;
    const sideSafe = compact ? 16 : 36;

    const availW = Math.max(220, w - sideSafe * 2);
    const availH = Math.max(160, h - topSafe - bottomSafe);

    this.tileSize = Math.floor(Math.min(availW / GRID_COLS, availH / GRID_ROWS));
    const boardW = this.tileSize * GRID_COLS;
    const boardH = this.tileSize * GRID_ROWS;

    this.gridOriginX = Math.floor((w - boardW) / 2);
    this.gridOriginY = Math.floor(topSafe + (availH - boardH) / 2);
  }

  private cellCenter(col: number, row: number): { x: number; y: number } {
    return {
      x: this.gridOriginX + (col + 0.5) * this.tileSize,
      y: this.gridOriginY + (row + 0.5) * this.tileSize,
    };
  }

  private screenToCell(x: number, y: number): GridCoord | null {
    const col = Math.floor((x - this.gridOriginX) / this.tileSize);
    const row = Math.floor((y - this.gridOriginY) / this.tileSize);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return { col, row };
  }

  private setupInput(): void {
    // Disable browser context menu on canvas so right-click can erase
    this.input.mouse?.disableContextMenu();

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing') return;
      stormAudio.unlockAndStartBgm();
      const coord = this.screenToCell(pointer.x, pointer.y);
      if (!coord) return;

      const isRight = pointer.rightButtonDown();
      const tool: ToolMode = isRight ? 'erase' : this.sim.selectedTool;
      this.isDragging = true;
      this.dragLastCoord = coord;

      if (this.sim.interactCell(coord.col, coord.row, tool, false, null)) {
        this.processSimEvents();
        this.syncCellSprites();
      } else {
        this.processSimEvents();
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      const coord = this.screenToCell(pointer.x, pointer.y);
      this.hoverCoord = coord;
      if (!this.isDragging || !pointer.isDown || !coord) return;
      if (this.sim.screen !== 'playing') return;

      if (
        this.dragLastCoord &&
        (coord.col !== this.dragLastCoord.col || coord.row !== this.dragLastCoord.row)
      ) {
        const isRight = pointer.rightButtonDown();
        const tool: ToolMode = isRight ? 'erase' : this.sim.selectedTool;
        if (tool === 'wire' || tool === 'erase') {
          this.sim.interactCell(coord.col, coord.row, tool, true, this.dragLastCoord);
          this.processSimEvents();
          this.syncCellSprites();
        }
        this.dragLastCoord = coord;
      }
    });

    this.input.on('pointerup', () => {
      this.isDragging = false;
      this.dragLastCoord = null;
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (ev.key === '1') this.selectTool('wire');
      else if (ev.key === '2') this.selectTool('rod');
      else if (ev.key === '3') this.selectTool('vent');
      else if (ev.key === '4') this.selectTool('erase');
      else if (ev.code === 'Space') {
        if (this.sim.screen === 'playing') {
          ev.preventDefault();
          stormAudio.unlockAndStartBgm();
          this.sim.triggerReadyDischarges();
          this.processSimEvents();
        }
      } else if (ev.key === 'm' || ev.key === 'M') {
        const muted = stormAudio.toggleMute();
        const btn = document.getElementById('btn-mute');
        if (btn) btn.textContent = muted ? 'SFX OFF' : 'SFX ON';
      } else if ((ev.key === 'r' || ev.key === 'R') && this.sim.screen === 'gameover') {
        this.restartGame();
      }
    });
  }

  private pollGamepad(time: number): void {
    if (this.sim.screen !== 'playing') return;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    if (time - this.lastGamepadMove > 150) {
      let dc = 0;
      let dr = 0;
      if (pad.axes[0] < -0.5 || pad.buttons[14]?.pressed) dc = -1;
      else if (pad.axes[0] > 0.5 || pad.buttons[15]?.pressed) dc = 1;
      if (pad.axes[1] < -0.5 || pad.buttons[12]?.pressed) dr = -1;
      else if (pad.axes[1] > 0.5 || pad.buttons[13]?.pressed) dr = 1;

      if (dc !== 0 || dr !== 0) {
        this.sim.cursor.col = Phaser.Math.Clamp(this.sim.cursor.col + dc, 0, GRID_COLS - 1);
        this.sim.cursor.row = Phaser.Math.Clamp(this.sim.cursor.row + dr, 0, GRID_ROWS - 1);
        this.hoverCoord = { ...this.sim.cursor };
        this.lastGamepadMove = time;
      }
    }

    const pressedNow = [
      Boolean(pad.buttons[0]?.pressed), // A: wire / interact
      Boolean(pad.buttons[1]?.pressed), // B: erase
      Boolean(pad.buttons[2]?.pressed), // X: rod
      Boolean(pad.buttons[3]?.pressed), // Y: discharge
    ];
    const wasPressed = (i: number) => pressedNow[i] && !this.lastGamepadButtons[i];

    if (wasPressed(0)) {
      this.sim.interactCell(this.sim.cursor.col, this.sim.cursor.row, 'wire');
      this.processSimEvents();
      this.syncCellSprites();
    } else if (wasPressed(1)) {
      this.sim.interactCell(this.sim.cursor.col, this.sim.cursor.row, 'erase');
      this.processSimEvents();
      this.syncCellSprites();
    } else if (wasPressed(2)) {
      this.sim.interactCell(this.sim.cursor.col, this.sim.cursor.row, 'rod');
      this.processSimEvents();
      this.syncCellSprites();
    } else if (wasPressed(3)) {
      this.sim.triggerReadyDischarges();
      this.processSimEvents();
    }

    this.lastGamepadButtons = pressedNow;
  }

  private spriteKeyForKind(kind: GridCell['kind']): string | null {
    switch (kind) {
      case 'observatory':
        return 'spr_observatory';
      case 'car':
        return 'spr_car';
      case 'airplane':
        return 'spr_airplane';
      case 'ground':
        return 'spr_ground';
      case 'rod':
        return 'spr_rod';
      case 'storm':
        return 'spr_storm';
      default:
        return null;
    }
  }

  private syncCellSprites(): void {
    const activeKeys = new Set<string>();
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.sim.grid[r][c];
        const texKey = this.spriteKeyForKind(cell.kind);
        const mapKey = `${c},${r}`;
        if (!texKey) {
          const existing = this.cellSprites.get(mapKey);
          if (existing) {
            existing.destroy();
            this.cellSprites.delete(mapKey);
          }
          continue;
        }

        activeKeys.add(mapKey);
        const pos = this.cellCenter(c, r);
        let sprite = this.cellSprites.get(mapKey);
        if (!sprite || sprite.texture.key !== texKey) {
          if (sprite) sprite.destroy();
          sprite = this.add.image(pos.x, pos.y, texKey).setDepth(10);
          this.cellSprites.set(mapKey, sprite);
        }

        sprite.setPosition(pos.x, pos.y);
        // Scale cleanly to tile size preserving aspect ratio
        const target = cell.kind === 'storm' ? this.tileSize * 0.9 : this.tileSize * 0.82;
        const maxDim = Math.max(sprite.width, sprite.height);
        sprite.setScale(target / maxDim);
      }
    }

    for (const [k, spr] of this.cellSprites.entries()) {
      if (!activeKeys.has(k)) {
        spr.destroy();
        this.cellSprites.delete(k);
      }
    }
  }

  private processSimEvents(): void {
    const events = this.sim.drainEvents();
    for (const ev of events) {
      this.handleEvent(ev);
    }
  }

  private handleEvent(ev: SimEvent): void {
    switch (ev.type) {
      case 'place':
        stormAudio.play('place', { volume: 0.55 });
        break;
      case 'rotate':
        stormAudio.play('rotate', { volume: 0.5 });
        break;
      case 'erase':
        stormAudio.play('rotate', { volume: 0.35 });
        break;
      case 'rod':
        stormAudio.play('rod', { volume: 0.7 });
        if (ev.col !== undefined && ev.row !== undefined && ev.label) {
          this.spawnFloatingLabel(ev.col, ev.row, ev.label, '#7cf2ff');
        }
        break;
      case 'vent':
        stormAudio.play('vent', { volume: 0.65 });
        if (ev.col !== undefined && ev.row !== undefined) {
          this.spawnFloatingLabel(ev.col, ev.row, 'VENTED -30%', '#8ff7ff');
        }
        break;
      case 'discharge': {
        stormAudio.play('discharge', { volume: 0.82 });
        if (ev.path && ev.path.length >= 2) {
          this.spawnPathBolt(ev.path, 0x5cf2ff, 0.48);
          const last = ev.path[ev.path.length - 1];
          if (this.sim.screen === 'playing' && ev.label) {
            this.spawnFloatingLabel(last.col, last.row, ev.label, '#3cffb0');
          }
        }
        // Quick screen flash + subtle rumble on every successful ground strike
        this.cloudIllumAlpha = 0.42;
        if (this.sim.screen === 'playing') {
          this.cameras.main.flash(140, 120, 235, 255, false);
          this.cameras.main.shake(150, 0.0045);
          navigator.vibrate?.(15);
        }
        break;
      }
      case 'faraday':
        stormAudio.play('faraday', { volume: 0.72 });
        if (ev.col !== undefined && ev.row !== undefined && ev.label) {
          this.spawnFloatingLabel(ev.col, ev.row, ev.label, '#38e8ff');
        }
        break;
      case 'intercept':
        stormAudio.play('discharge', { volume: 0.88 });
        if (ev.col !== undefined && ev.row !== undefined && ev.target) {
          this.spawnDirectBolt(
            { col: ev.col, row: ev.row },
            ev.target,
            0x7cf2ff,
            0.52
          );
          this.spawnFloatingLabel(ev.target.col, ev.target.row, 'INTERCEPTED!', '#7cf2ff');
        }
        this.cloudIllumAlpha = 0.48;
        this.cameras.main.flash(160, 150, 240, 255, false);
        this.cameras.main.shake(180, 0.006);
        break;
      case 'surge':
        stormAudio.play('surge', { volume: 0.8 });
        if (ev.col !== undefined && ev.row !== undefined && ev.label) {
          this.spawnFloatingLabel(ev.col, ev.row, ev.label, '#ffb838');
        }
        this.cameras.main.shake(220, 0.0075);
        break;
      case 'lockout':
        stormAudio.play('lockout', { volume: 0.85 });
        this.cameras.main.flash(180, 255, 65, 95, false);
        this.cameras.main.shake(260, 0.009);
        break;
      case 'damage':
        stormAudio.play('damage', { volume: 0.9 });
        if (ev.col !== undefined && ev.row !== undefined && ev.target) {
          this.spawnDirectBolt(
            { col: ev.col, row: ev.row },
            ev.target,
            0xff5277,
            0.55
          );
          if (ev.label) {
            this.spawnFloatingLabel(ev.target.col, ev.target.row, ev.label, '#ff5c7c');
          }
        }
        this.cloudIllumAlpha = 0.35;
        this.cameras.main.flash(200, 255, 70, 95, false);
        this.cameras.main.shake(260, 0.01);
        navigator.vibrate?.(35);
        break;
      case 'waveClear':
        stormAudio.play('wave', { volume: 0.78 });
        if (ev.label) {
          this.ui.showWaveBanner(ev.label);
        }
        this.ui.commitRecords(this.sim.score, this.sim.wave);
        this.syncCellSprites();
        break;
      case 'gameover':
        stormAudio.play('lockout', { volume: 0.9 });
        this.ui.commitRecords(this.sim.score, this.sim.wave);
        break;
    }
  }

  private spawnPathBolt(path: GridCoord[], color: number, duration: number): void {
    const segments: PlasmaArc['segments'] = [];
    for (let i = 0; i < path.length - 1; i++) {
      const a = this.cellCenter(path[i].col, path[i].row);
      const b = this.cellCenter(path[i + 1].col, path[i + 1].row);
      this.appendJaggedBolt(segments, a.x, a.y, b.x, b.y, 4.2, 10, true);
    }
    this.arcs.push({ segments, color, life: duration, maxLife: duration });
  }

  private spawnDirectBolt(
    from: GridCoord,
    to: GridCoord,
    color: number,
    duration: number
  ): void {
    const a = this.cellCenter(from.col, from.row);
    const b = this.cellCenter(to.col, to.row);
    const segments: PlasmaArc['segments'] = [];
    this.appendJaggedBolt(segments, a.x, a.y, b.x, b.y, 5.2, 20, true);
    this.arcs.push({ segments, color, life: duration, maxLife: duration });
  }

  private appendJaggedBolt(
    out: PlasmaArc['segments'],
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width: number,
    jitter: number,
    allowBranches: boolean
  ): void {
    const steps = 4;
    let px = x1;
    let py = y1;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const offset = s < steps ? (Math.random() - 0.5) * 2 * jitter : 0;
      const qx = x1 + dx * t + nx * offset;
      const qy = y1 + dy * t + ny * offset;
      out.push({ x1: px, y1: py, x2: qx, y2: qy, width });

      // Crisp branching plasma side-leaders
      if (allowBranches && s < steps && Math.random() < 0.55) {
        const angle = Math.atan2(dy, dx) + (Math.random() < 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.55);
        const blen = len * (0.32 + Math.random() * 0.25);
        const bx = qx + Math.cos(angle) * blen;
        const by = qy + Math.sin(angle) * blen;
        this.appendJaggedBolt(out, qx, qy, bx, by, width * 0.5, jitter * 0.5, false);
      }

      px = qx;
      py = qy;
    }
  }

  private spawnFloatingLabel(
    col: number,
    row: number,
    msg: string,
    color: string
  ): void {
    const pos = this.cellCenter(col, row);
    const txt = this.add
      .text(pos.x, pos.y - this.tileSize * 0.25, msg, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: `${Math.max(13, Math.round(this.tileSize * 0.24))}px`,
        fontStyle: 'bold',
        color,
        stroke: '#040916',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(25);

    this.labels.push({
      text: txt,
      vy: -38,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  private clearLabels(): void {
    for (const l of this.labels) {
      l.text.destroy();
    }
    this.labels = [];
  }

  public update(time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.elapsed += dt;

    this.pollGamepad(time);
    this.sim.step(dt);
    this.processSimEvents();

    // Update cloud flash decay
    if (this.cloudIllumAlpha > 0) {
      this.cloudIllumAlpha = Math.max(0, this.cloudIllumAlpha - dt * 1.6);
    }
    this.cloudFlashRect.setAlpha(this.cloudIllumAlpha);

    // Update sprites (slow storm rotation + damage/flash tints)
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.sim.grid[r][c];
        const spr = this.cellSprites.get(`${c},${r}`);
        if (!spr) continue;
        if (cell.kind === 'storm') {
          const spinSpeed = 0.45 + (cell.charge / 100) * 1.9;
          spr.rotation += spinSpeed * dt;
        }
        if (cell.damageTimer > 0) {
          spr.setTint(0xff4769).setTintMode(Phaser.TintModes.FILL);
        } else if (cell.flashTimer > 0) {
          spr.setTint(0x9ef7ff).setTintMode(Phaser.TintModes.MULTIPLY);
        } else {
          spr.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }
    }

    // Update floating labels
    for (let i = this.labels.length - 1; i >= 0; i--) {
      const l = this.labels[i];
      l.life -= dt;
      l.text.y += l.vy * dt;
      l.text.setAlpha(Math.max(0, l.life / l.maxLife));
      if (l.life <= 0) {
        l.text.destroy();
        this.labels.splice(i, 1);
      }
    }

    // Update plasma bolts
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life -= dt;
      if (this.arcs[i].life <= 0) {
        this.arcs.splice(i, 1);
      }
    }

    this.drawRain(dt);
    this.drawGridAndZones();
    this.drawWiresAndGauges();
    this.drawPlasmaArcs();

    this.ui.update(this.sim.getSnapshot(), dt);
  }

  private drawRain(dt: number): void {
    const g = this.rainGfx;
    g.clear();
    const w = this.scale.width;
    const h = this.scale.height;

    for (const drop of this.rain) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * 0.22 * dt;
      if (drop.y > h + 20) {
        drop.y = -20;
        drop.x = Math.random() * (w + 120);
      }
      if (drop.x < -20) {
        drop.x = w + 20;
      }
      g.lineStyle(1.2, 0x7bdfff, drop.alpha + this.cloudIllumAlpha * 0.25);
      g.beginPath();
      g.moveTo(drop.x, drop.y);
      g.lineTo(drop.x - drop.len * 0.22, drop.y + drop.len);
      g.strokePath();
    }
  }

  private drawGridAndZones(): void {
    const g = this.gridGfx;
    g.clear();
    const ts = this.tileSize;
    const boardW = ts * GRID_COLS;
    const boardH = ts * GRID_ROWS;

    // Board backing plate
    g.fillStyle(0x060d20, 0.62);
    g.fillRoundedRect(this.gridOriginX - 6, this.gridOriginY - 6, boardW + 12, boardH + 12, 10);

    // Outer border glows red during System Lockout, cyan otherwise
    const locked = this.sim.lockoutTimer > 0;
    const borderColor = locked ? 0xff4769 : 0x38e8ff;
    const borderAlpha = locked
      ? 0.65 + 0.3 * Math.sin(this.elapsed * 14)
      : 0.42 + this.cloudIllumAlpha * 0.5;
    g.lineStyle(2.5, borderColor, borderAlpha);
    g.strokeRoundedRect(this.gridOriginX - 6, this.gridOriginY - 6, boardW + 12, boardH + 12, 10);

    // Grid cells
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const x = this.gridOriginX + c * ts;
        const y = this.gridOriginY + r * ts;
        const cell = this.sim.grid[r][c];

        // Subtle cell fill
        const isSpecial = cell.kind !== 'empty' && cell.kind !== 'wire';
        g.fillStyle(isSpecial ? 0x101f44 : 0x0b1530, isSpecial ? 0.55 : 0.38);
        g.fillRect(x + 2, y + 2, ts - 4, ts - 4);

        g.lineStyle(1, 0x2f6fa3, 0.28);
        g.strokeRect(x + 2, y + 2, ts - 4, ts - 4);

        // Rod 3x3 protection aura for placed rods
        if (cell.kind === 'rod') {
          const rx = this.gridOriginX + Math.max(0, c - 1) * ts;
          const ry = this.gridOriginY + Math.max(0, r - 1) * ts;
          const rw = (Math.min(GRID_COLS - 1, c + 1) - Math.max(0, c - 1) + 1) * ts;
          const rh = (Math.min(GRID_ROWS - 1, r + 1) - Math.max(0, r - 1) + 1) * ts;
          g.lineStyle(1.5, 0x38e8ff, 0.35);
          g.strokeRect(rx + 3, ry + 3, rw - 6, rh - 6);
        }
      }
    }

    // Hover highlight & rod placement preview
    if (this.hoverCoord && this.sim.screen === 'playing') {
      const { col, row } = this.hoverCoord;
      const hx = this.gridOriginX + col * ts;
      const hy = this.gridOriginY + row * ts;
      const colHighlight = locked
        ? 0xff4769
        : this.sim.selectedTool === 'erase'
          ? 0xff7b54
          : 0x38e8ff;
      g.lineStyle(2.2, colHighlight, 0.85);
      g.strokeRect(hx + 2, hy + 2, ts - 4, ts - 4);

      if (this.sim.selectedTool === 'rod' && !locked) {
        const rx = this.gridOriginX + Math.max(0, col - 1) * ts;
        const ry = this.gridOriginY + Math.max(0, row - 1) * ts;
        const rw = (Math.min(GRID_COLS - 1, col + 1) - Math.max(0, col - 1) + 1) * ts;
        const rh = (Math.min(GRID_ROWS - 1, row + 1) - Math.max(0, row - 1) + 1) * ts;
        g.fillStyle(0x38e8ff, 0.1);
        g.fillRect(rx + 2, ry + 2, rw - 4, rh - 4);
        g.lineStyle(1.5, 0x7cf2ff, 0.65);
        g.strokeRect(rx + 2, ry + 2, rw - 4, rh - 4);
      }
    }
  }

  private drawWiresAndGauges(): void {
    const g = this.wireGfx;
    g.clear();
    const ts = this.tileSize;
    const half = ts / 2;

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.sim.grid[r][c];
        const { x: cx, y: cy } = this.cellCenter(c, r);

        // Draw conductive circuit wires
        if (cell.kind === 'wire') {
          const hot = cell.overload > 65;
          const outerColor = hot ? 0x6b281c : 0x1a335c;
          const coreColor =
            cell.flashTimer > 0
              ? 0xffffff
              : hot
                ? 0xff8a3d
                : cell.energized
                  ? 0x38e8ff
                  : 0x4f95c4;
          const outerW = Math.max(7, ts * 0.19);
          const coreW = Math.max(3, ts * 0.085);

          // Draw arms
          const arms: Array<{ bit: number; tx: number; ty: number }> = [
            { bit: DIR_N, tx: cx, ty: cy - half },
            { bit: DIR_E, tx: cx + half, ty: cy },
            { bit: DIR_S, tx: cx, ty: cy + half },
            { bit: DIR_W, tx: cx - half, ty: cy },
          ];

          // Outer insulated conduit
          g.lineStyle(outerW, outerColor, 0.95);
          for (const arm of arms) {
            if (cell.mask & arm.bit) {
              g.beginPath();
              g.moveTo(cx, cy);
              g.lineTo(arm.tx, arm.ty);
              g.strokePath();
            }
          }
          g.fillStyle(outerColor, 1);
          g.fillCircle(cx, cy, outerW * 0.56);

          // Inner glowing conductor
          g.lineStyle(coreW, coreColor, cell.energized || cell.flashTimer > 0 ? 1 : 0.8);
          for (const arm of arms) {
            if (cell.mask & arm.bit) {
              g.beginPath();
              g.moveTo(cx, cy);
              g.lineTo(arm.tx, arm.ty);
              g.strokePath();
            }
          }
          g.fillStyle(coreColor, 1);
          g.fillCircle(cx, cy, coreW * 0.85);

          // Flowing charge pulse dots when energized
          if (cell.energized) {
            const pulseT = (this.elapsed * 2.2 + (c + r) * 0.25) % 1;
            g.fillStyle(0xd9fcff, 0.9);
            for (const arm of arms) {
              if (cell.mask & arm.bit) {
                const px = Phaser.Math.Linear(cx, arm.tx, pulseT);
                const py = Phaser.Math.Linear(cy, arm.ty, pulseT);
                g.fillCircle(px, py, Math.max(2, ts * 0.04));
              }
            }
          }

          // Thermal overload indicator bar on hot wires
          if (cell.overload > 15) {
            const ratio = Math.min(1, cell.overload / 100);
            const bw = ts * 0.56;
            const bh = 4;
            g.fillStyle(0x091124, 0.85);
            g.fillRect(cx - bw / 2, cy + ts * 0.34, bw, bh);
            g.fillStyle(ratio > 0.7 ? 0xff4769 : 0xffb838, 0.95);
            g.fillRect(cx - bw / 2, cy + ts * 0.34, bw * ratio, bh);
          }
        }

        // Storm cell updraft charge ring
        if (cell.kind === 'storm') {
          const rad = ts * 0.43;
          const pct = Math.min(1, cell.charge / 100);
          const ringColor = cell.hasGroundedPath
            ? 0x3cffb0
            : pct > 0.72
              ? 0xff4769
              : 0x38e8ff;

          g.lineStyle(3.2, 0x0c1938, 0.85);
          g.strokeCircle(cx, cy, rad);

          g.lineStyle(3.5, ringColor, 0.95);
          g.beginPath();
          g.arc(
            cx,
            cy,
            rad,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * pct,
            false
          );
          g.strokePath();
        }

        // Faraday-cage hexagonal halo around shielded Cars & Airplanes
        if ((cell.kind === 'car' || cell.kind === 'airplane') && (cell.faradayShielded || cell.flashTimer > 0)) {
          const rad = ts * 0.44;
          const alpha = cell.flashTimer > 0 ? 0.95 : 0.48 + 0.2 * Math.sin(this.elapsed * 5);
          g.lineStyle(2.2, 0x38e8ff, alpha);
          g.beginPath();
          for (let i = 0; i < 6; i++) {
            const ang = (Math.PI / 3) * i - Math.PI / 6;
            const hx = cx + Math.cos(ang) * rad;
            const hy = cy + Math.sin(ang) * rad;
            if (i === 0) g.moveTo(hx, hy);
            else g.lineTo(hx, hy);
          }
          g.closePath();
          g.strokePath();
        }

        // Lightning rod remaining charges pips
        if (cell.kind === 'rod') {
          for (let i = 0; i < cell.rodCharges; i++) {
            const px = cx - 6 + i * 12;
            const py = cy + ts * 0.38;
            g.fillStyle(0x7cf2ff, 1);
            g.fillCircle(px, py, 3.5);
          }
        }
      }
    }
  }

  private drawPlasmaArcs(): void {
    const g = this.fxGfx;
    g.clear();
    for (const arc of this.arcs) {
      const alpha = Math.max(0, arc.life / arc.maxLife);
      // Outer electric glow
      for (const seg of arc.segments) {
        g.lineStyle(seg.width * 2.4, arc.color, alpha * 0.35);
        g.beginPath();
        g.moveTo(seg.x1, seg.y1);
        g.lineTo(seg.x2, seg.y2);
        g.strokePath();

        // Crisp plasma core
        g.lineStyle(seg.width * 0.85, 0xf0fdff, alpha);
        g.beginPath();
        g.moveTo(seg.x1, seg.y1);
        g.lineTo(seg.x2, seg.y2);
        g.strokePath();
      }
    }
  }
}
