import Phaser from 'phaser';
import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';
import { LEVELS } from './levels';
import { getTilePorts, ThermoSimulation } from './thermoSim';
import { Direction, TileRuntime, ToolMode } from './types';
import { HudController } from './ui';

interface SteamPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  life: number;
  maxLife: number;
}

interface FloatText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  obj: Phaser.GameObjects.Text;
}

const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];

export class ThermalPuzzleScene extends Phaser.Scene {
  public sim!: ThermoSimulation;
  public hud!: HudController;
  public audio!: AudioManager;

  private bgImage!: Phaser.GameObjects.Image;
  private roomGraphics!: Phaser.GameObjects.Graphics;
  private pipeGraphics!: Phaser.GameObjects.Graphics;
  private arrowGraphics!: Phaser.GameObjects.Graphics;
  private steamGraphics!: Phaser.GameObjects.Graphics;
  private overlayGraphics!: Phaser.GameObjects.Graphics;

  private tileSprites: Map<string, Phaser.GameObjects.Image> = new Map();
  private tileLabels: Map<string, Phaser.GameObjects.Text> = new Map();
  private zoneLabels: Phaser.GameObjects.Text[] = [];

  private steamPuffs: SteamPuff[] = [];
  private sparks: Spark[] = [];
  private floatTexts: FloatText[] = [];

  private boardX = 0;
  private boardY = 0;
  private tileSize = 84;
  private animTime = 0;
  private hoverCol = -1;
  private hoverRow = -1;
  private audioLoaded = false;
  private bgmStarted = false;
  private paused = false;
  private currentScore = 0;

  constructor() {
    super({ key: 'ThermalPuzzleScene' });
  }

  public preload(): void {
    this.load.image('bg_blueprint', 'assets/backgrounds/thermal_blueprint_bg.png');
    this.load.image('spr_fridge', 'assets/sprites/fridge_unit.png');
    this.load.image('spr_coolant', 'assets/sprites/coolant_canister.png');
    this.load.image('spr_shield', 'assets/sprites/thermal_shield.png');
    this.load.image('spr_detective', 'assets/sprites/detective_badge.png');
  }

  public create(): void {
    this.tileSprites.clear();
    this.tileLabels.clear();
    this.zoneLabels = [];
    this.steamPuffs = [];
    this.sparks = [];
    this.floatTexts = [];
    this.animTime = 0;
    this.hoverCol = -1;
    this.hoverRow = -1;
    this.paused = false;

    // Audio setup via @pillowfort/web-kit/audio
    if (!this.audio) {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: 'fridge_heat_paradox_mute',
      });
    }

    // Background
    this.bgImage = this.add.image(0, 0, 'bg_blueprint').setOrigin(0.5, 0.5).setDepth(0);
    this.bgImage.setAlpha(0.72);

    // Layered graphics for crisp vector cutaway room + thermal flux
    this.roomGraphics = this.add.graphics().setDepth(2);
    this.pipeGraphics = this.add.graphics().setDepth(5);
    this.arrowGraphics = this.add.graphics().setDepth(8);
    this.overlayGraphics = this.add.graphics().setDepth(12);
    this.steamGraphics = this.add.graphics().setDepth(15);

    // HUD controller
    this.hud = new HudController({
      onStart: () => this.startGame(),
      onSelectTool: (tool) => this.selectTool(tool),
      onReset: () => this.loadLevel(this.sim.levelIndex),
      onToggleMute: () => {
        this.unlockAndLoadAudio();
        const m = this.audio.toggleMute();
        this.hud.setMuted(m);
      },
      onNextLevel: () => {
        const nextIdx = (this.sim.levelIndex + 1) % LEVELS.length;
        if (nextIdx === 0) this.currentScore = 0;
        this.loadLevel(nextIdx);
      },
      onReplayLevel: () => this.loadLevel(this.sim.levelIndex),
    });
    this.hud.setMuted(this.audio.isMuted());

    // Boot directly into Level 1 live board behind Title overlay
    this.loadLevel(0, true);
    this.hud.showTitle();

    // Input listeners
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const cell = this.screenToGrid(p.x, p.y);
      this.hoverCol = cell ? cell.col : -1;
      this.hoverRow = cell ? cell.row : -1;
    });

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.unlockAndLoadAudio();
      if (this.sim.state.screen !== 'playing') return;
      const cell = this.screenToGrid(p.x, p.y);
      if (cell) {
        this.handleTileClick(cell.col, cell.row);
      }
    });

    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.sim.state.screen === 'title' && (ev.code === 'Space' || ev.code === 'Enter')) {
        this.startGame();
        return;
      }
      if (this.sim.state.screen !== 'playing') return;
      if (ev.key === '1') this.selectTool('ROTATE');
      else if (ev.key === '2' || ev.key.toLowerCase() === 's') this.selectTool('SHIELD');
      else if (ev.key === '3' || ev.key.toLowerCase() === 'w') this.selectTool('WELD');
      else if (ev.key.toLowerCase() === 'r') this.loadLevel(this.sim.levelIndex);
      else if (ev.key.toLowerCase() === 'm') {
        this.unlockAndLoadAudio();
        this.hud.setMuted(this.audio.toggleMute());
      }
    });

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.layout, this);
    });

    // Expose deterministic window.game handle
    window.game = {
      state: this.sim.state,
      sim: (seconds: number) => {
        const stepDt = 1 / 60;
        let rem = Math.max(0, seconds);
        while (rem > 0) {
          const dt = Math.min(stepDt, rem);
          this.stepSimulation(dt);
          rem -= dt;
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      loadLevel: (idx: number) => this.loadLevel(idx, false),
      selectTool: (tool: ToolMode) => this.selectTool(tool),
      clickTile: (col: number, row: number) => this.handleTileClick(col, row),
    };
  }

  private async unlockAndLoadAudio(): Promise<void> {
    this.audio.unlock();
    if (!this.audioLoaded) {
      this.audioLoaded = true;
      await this.audio.load({
        bgm: 'assets/audio/bgm_thermal_lab.mp3',
        valve: 'assets/audio/sfx_valve.wav',
        shield: 'assets/audio/sfx_shield.wav',
        coolant: 'assets/audio/sfx_coolant.wav',
        weld: 'assets/audio/sfx_weld.wav',
        leak: 'assets/audio/sfx_leak.wav',
        win: 'assets/audio/sfx_win.wav',
        fail: 'assets/audio/sfx_fail.wav',
        ui: 'assets/audio/sfx_ui.wav',
      });
    }
    if (!this.bgmStarted && this.sim?.state.screen === 'playing') {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  public startGame(): void {
    this.unlockAndLoadAudio();
    this.sim.state.screen = 'playing';
    this.hud.showGameplay(this.sim.level);
    this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
    if (this.audioLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
    this.audio.playSfx('ui');
  }

  public selectTool(tool: ToolMode): void {
    this.unlockAndLoadAudio();
    this.sim.setTool(tool);
    this.audio.playSfx('ui', { rate: 1.05 });
    this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
  }

  public loadLevel(index: number, stayOnTitle = false): void {
    const safeIdx = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
    const level = LEVELS[safeIdx];

    this.sim = new ThermoSimulation(level, safeIdx, this.currentScore, {
      onLeakRupture: (c, r) => {
        this.audio.playSfx('leak');
        const pos = this.gridToCenter(c, r);
        this.spawnFloatText(pos.x, pos.y - 18, 'STEAM LEAK!', '#ffb300');
      },
      onLevelComplete: () => {
        this.currentScore = this.sim.state.score;
        this.audio.playSfx('win');
        const isFinal = safeIdx === LEVELS.length - 1;
        if (isFinal) this.sim.state.screen = 'victory';
        this.hud.showLevelComplete(level, this.sim.state, isFinal);
      },
      onOverheatFail: () => {
        this.audio.playSfx('fail');
        this.hud.showOverheat(level, this.sim.state, this.sim.overheatReason);
      },
    });

    if (stayOnTitle) {
      this.sim.state.screen = 'title';
    } else {
      this.hud.showGameplay(level);
    }

    if (window.game) {
      window.game.state = this.sim.state;
    }

    this.steamPuffs = [];
    this.sparks = [];
    this.rebuildBoardSprites();
    this.layout();
    this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
  }

  private rebuildBoardSprites(): void {
    for (const s of this.tileSprites.values()) s.destroy();
    for (const t of this.tileLabels.values()) t.destroy();
    for (const z of this.zoneLabels) z.destroy();
    this.tileSprites.clear();
    this.tileLabels.clear();
    this.zoneLabels = [];

    const lv = this.sim.level;

    // Zone labels (INDOOR ROOM vs OUTSIDE AIR)
    if (lv.wallCol >= 0) {
      const indoorLbl = this.add
        .text(0, 0, lv.mode === 'HEAT_PUMP' ? 'COZY HOUSE INTERIOR' : 'INDOOR ROOM', {
          fontFamily: 'Space Mono, monospace',
          fontSize: '12px',
          color: '#7cd8ff',
          backgroundColor: 'rgba(8,16,28,0.75)',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(11);
      const outLbl = this.add
        .text(
          0,
          0,
          lv.mode === 'HEAT_PUMP'
            ? `OUTSIDE WINTER (${lv.outdoorTemp}°C)`
            : `OUTSIDE AIR (${lv.outdoorTemp}°C)`,
          {
            fontFamily: 'Space Mono, monospace',
            fontSize: '12px',
            color: lv.mode === 'HEAT_PUMP' ? '#80e8ff' : '#ffab66',
            backgroundColor: 'rgba(8,16,28,0.75)',
            padding: { x: 6, y: 2 },
          }
        )
        .setOrigin(0.5, 1)
        .setDepth(11);
      this.zoneLabels.push(indoorLbl, outLbl);
    } else {
      const sealedLbl = this.add
        .text(0, 0, 'SEALED INSULATED ROOM (NO WINDOW VENT)', {
          fontFamily: 'Space Mono, monospace',
          fontSize: '12px',
          color: '#ff9e6d',
          backgroundColor: 'rgba(8,16,28,0.75)',
          padding: { x: 8, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(11);
      this.zoneLabels.push(sealedLbl);
    }

    for (let r = 0; r < lv.rows; r++) {
      for (let c = 0; c < lv.cols; c++) {
        const tile = this.sim.grid[r][c];
        const key = `${c},${r}`;

        if (tile.kind === 'EVAPORATOR') {
          const spr = this.add.image(0, 0, 'spr_fridge').setDepth(7);
          this.tileSprites.set(`evap_${key}`, spr);
        }

        if (tile.hasCoolant) {
          const spr = this.add.image(0, 0, 'spr_coolant').setDepth(9);
          this.tileSprites.set(`cool_${key}`, spr);
        }

        // Labels for key thermal devices
        if (
          tile.kind === 'EVAPORATOR' ||
          tile.kind === 'COMPRESSOR' ||
          tile.kind === 'SINK_INDOOR' ||
          tile.kind === 'SINK_OUTDOOR' ||
          tile.kind === 'FRAGILE' ||
          tile.kind === 'WINDOW_PORT'
        ) {
          const color =
            tile.kind === 'EVAPORATOR'
              ? '#7cf2ff'
              : tile.kind === 'COMPRESSOR'
                ? '#ffd166'
                : tile.kind === 'FRAGILE'
                  ? '#ff9d7a'
                  : tile.kind === 'WINDOW_PORT'
                    ? '#a6e3ff'
                    : '#ff8a65';
          const lbl = this.add
            .text(0, 0, tile.label, {
              fontFamily: 'Chakra Petch, sans-serif',
              fontSize: '11px',
              fontStyle: 'bold',
              color,
              stroke: '#06101c',
              strokeThickness: 3,
              align: 'center',
            })
            .setOrigin(0.5, 0.5)
            .setDepth(11);
          this.tileLabels.set(key, lbl);
        }
      }
    }
  }

  private layout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    if (this.bgImage) {
      this.bgImage.setPosition(w / 2, h / 2);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    if (!this.sim) return;

    const topSafe = w < 860 ? 78 : 88;
    const bottomSafe = w < 860 ? 78 : 96;
    const sidePad = w < 860 ? 18 : 34;

    const availW = Math.max(240, w - sidePad * 2);
    const availH = Math.max(180, h - topSafe - bottomSafe);

    const cols = this.sim.level.cols;
    const rows = this.sim.level.rows;

    this.tileSize = Math.floor(Math.min(availW / cols, availH / rows, 114));
    const boardW = this.tileSize * cols;
    const boardH = this.tileSize * rows;

    this.boardX = Math.floor((w - boardW) / 2);
    this.boardY = Math.floor(topSafe + (availH - boardH) / 2);

    this.positionSprites();
  }

  private positionSprites(): void {
    const lv = this.sim.level;
    const ts = this.tileSize;

    // Position zone headers
    if (lv.wallCol >= 0 && this.zoneLabels.length >= 2) {
      const leftCols = lv.wallCol;
      const rightCols = lv.cols - lv.wallCol - 1;
      const leftCenterX = this.boardX + (leftCols * ts) / 2;
      const rightCenterX = this.boardX + (lv.wallCol + 1) * ts + (rightCols * ts) / 2;
      const topY = this.boardY - 8;

      if (lv.outdoorSide === 'RIGHT') {
        this.zoneLabels[0].setPosition(leftCenterX, topY);
        this.zoneLabels[1].setPosition(rightCenterX, topY);
      } else {
        this.zoneLabels[0].setPosition(rightCenterX, topY);
        this.zoneLabels[1].setPosition(leftCenterX, topY);
      }
    } else if (this.zoneLabels.length === 1) {
      this.zoneLabels[0].setPosition(this.boardX + (lv.cols * ts) / 2, this.boardY - 8);
    }

    for (let r = 0; r < lv.rows; r++) {
      for (let c = 0; c < lv.cols; c++) {
        const key = `${c},${r}`;
        const pos = this.gridToCenter(c, r);

        const evap = this.tileSprites.get(`evap_${key}`);
        if (evap) {
          evap.setPosition(pos.x, pos.y - ts * 0.05);
          evap.setDisplaySize(ts * 0.78, ts * 0.78);
        }

        const cool = this.tileSprites.get(`cool_${key}`);
        if (cool) {
          cool.setPosition(pos.x, pos.y);
          cool.setDisplaySize(ts * 0.36, ts * 0.72);
        }

        const shield = this.tileSprites.get(`shield_${key}`);
        if (shield) {
          shield.setPosition(pos.x, pos.y);
          shield.setDisplaySize(ts * 0.86, ts * 0.86);
        }

        const lbl = this.tileLabels.get(key);
        if (lbl) {
          lbl.setFontSize(Math.max(9, Math.floor(ts * 0.125)));
          lbl.setPosition(pos.x, pos.y + ts * 0.35);
        }
      }
    }
  }

  private gridToCenter(col: number, row: number): { x: number; y: number } {
    return {
      x: this.boardX + (col + 0.5) * this.tileSize,
      y: this.boardY + (row + 0.5) * this.tileSize,
    };
  }

  private screenToGrid(x: number, y: number): { col: number; row: number } | null {
    const col = Math.floor((x - this.boardX) / this.tileSize);
    const row = Math.floor((y - this.boardY) / this.tileSize);
    if (col < 0 || col >= this.sim.level.cols || row < 0 || row >= this.sim.level.rows) {
      return null;
    }
    return { col, row };
  }

  public handleTileClick(col: number, row: number): void {
    const tile = this.sim.getTile(col, row);
    if (!tile) return;
    const pos = this.gridToCenter(col, row);
    const key = `${col},${row}`;

    // Always allow instant coolant pickup regardless of active tool!
    if (tile.hasCoolant) {
      if (this.sim.collectCoolant(col, row)) {
        const spr = this.tileSprites.get(`cool_${key}`);
        if (spr) {
          spr.destroy();
          this.tileSprites.delete(`cool_${key}`);
        }
        this.audio.playSfx('coolant');
        this.spawnSparks(pos.x, pos.y, 0x00e5ff, 12);
        this.spawnFloatText(pos.x, pos.y - 14, '+1 COOLANT', '#00e5ff');
        this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
        return;
      }
    }

    const tool = this.sim.state.tool;

    // Context-smart Weld: if Weld tool OR clicking an actively leaking joint while holding coolant
    if (
      (tool === 'WELD' && tile.weakened && !tile.welded) ||
      (tool === 'ROTATE' && tile.leaking && !tile.welded && this.sim.state.coolantCount > 0)
    ) {
      const res = this.sim.weldTile(col, row);
      if (res === 'welded') {
        this.audio.playSfx('weld');
        this.spawnSparks(pos.x, pos.y, 0x7ef9ff, 18);
        this.spawnFloatText(pos.x, pos.y - 16, 'JOINT WELDED!', '#7ee787');
        this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
        return;
      } else if (res === 'no_coolant') {
        this.audio.playSfx('fail', { volume: 0.4, rate: 1.4 });
        this.spawnFloatText(pos.x, pos.y - 16, 'NEED COOLANT!', '#ff7043');
        return;
      }
    }

    // Shield deployment / removal
    if (tool === 'SHIELD' || (tool === 'ROTATE' && tile.kind === 'FRAGILE')) {
      const res = this.sim.toggleShield(col, row);
      if (res === 'placed') {
        const spr = this.add.image(pos.x, pos.y, 'spr_shield').setDepth(10);
        spr.setDisplaySize(this.tileSize * 0.86, this.tileSize * 0.86);
        spr.setAlpha(0.92);
        this.tileSprites.set(`shield_${key}`, spr);
        this.audio.playSfx('shield');
        this.spawnSparks(pos.x, pos.y, 0xffb300, 10);
        this.spawnFloatText(pos.x, pos.y - 16, 'SHIELD ON', '#ffd166');
        this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
        return;
      } else if (res === 'removed') {
        const spr = this.tileSprites.get(`shield_${key}`);
        if (spr) {
          spr.destroy();
          this.tileSprites.delete(`shield_${key}`);
        }
        this.audio.playSfx('ui', { rate: 0.85 });
        this.spawnFloatText(pos.x, pos.y - 16, 'SHIELD RECALLED', '#a8cce8');
        this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
        return;
      } else if (tile.kind === 'FRAGILE' && this.sim.state.shieldsLeft <= 0) {
        this.spawnFloatText(pos.x, pos.y - 16, 'NO SHIELDS LEFT', '#ff7043');
        return;
      }
    }

    // Rotate pipe / valve
    if (tile.rotatable) {
      if (this.sim.rotateTile(col, row)) {
        this.audio.playSfx('valve', { jitter: 0.08 });
        this.spawnSparks(pos.x, pos.y, tile.flux === 'HOT' ? 0xff7043 : 0x00e5ff, 6);
        this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
      }
    }
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 90;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.2,
      });
    }
  }

  private spawnFloatText(x: number, y: number, text: string, color: string): void {
    const obj = this.add
      .text(x, y, text, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#06101c',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);
    this.floatTexts.push({ x, y, text, color, life: 0, maxLife: 1.0, obj });
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
    this.renderBoard();
  }

  private stepSimulation(dt: number): void {
    this.animTime += dt;
    this.sim.step(dt);

    // Emit billowing steam clouds from active pressure leaks
    if (this.sim.state.screen === 'playing') {
      for (let r = 0; r < this.sim.level.rows; r++) {
        for (let c = 0; c < this.sim.level.cols; c++) {
          const t = this.sim.grid[r][c];
          if (t.leaking && !t.welded && Math.random() < dt * 11) {
            const pos = this.gridToCenter(c, r);
            this.steamPuffs.push({
              x: pos.x + (Math.random() - 0.5) * this.tileSize * 0.25,
              y: pos.y + (Math.random() - 0.5) * this.tileSize * 0.25,
              vx: (Math.random() - 0.5) * 32,
              vy: -18 - Math.random() * 24,
              radius: this.tileSize * 0.16,
              maxRadius: this.tileSize * (0.72 + Math.random() * 0.35),
              alpha: 0.62,
              life: 0,
              maxLife: 1.4 + Math.random() * 0.7,
            });
          }
        }
      }
    }

    // Update steam puffs
    for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
      const p = this.steamPuffs[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.steamPuffs.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const frac = p.life / p.maxLife;
      p.radius = this.tileSize * 0.16 + (p.maxRadius - this.tileSize * 0.16) * Math.sqrt(frac);
      p.alpha = (1 - frac) * 0.58;
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.92;
      s.vy *= 0.92;
    }

    // Update floating text
    for (let i = this.floatTexts.length - 1; i >= 0; i--) {
      const f = this.floatTexts[i];
      f.life += dt;
      if (f.life >= f.maxLife) {
        f.obj.destroy();
        this.floatTexts.splice(i, 1);
        continue;
      }
      f.y -= 34 * dt;
      f.obj.setPosition(f.x, f.y);
      f.obj.setAlpha(1 - f.life / f.maxLife);
    }

    // Bob coolant canisters gently
    for (let r = 0; r < this.sim.level.rows; r++) {
      for (let c = 0; c < this.sim.level.cols; c++) {
        const key = `${c},${r}`;
        const cool = this.tileSprites.get(`cool_${key}`);
        if (cool) {
          const pos = this.gridToCenter(c, r);
          cool.setY(pos.y + Math.sin(this.animTime * 3.5 + c + r) * 4);
        }
      }
    }

    if (this.sim.state.screen === 'playing') {
      this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
    }
  }

  private renderBoard(): void {
    const lv = this.sim.level;
    const ts = this.tileSize;
    const bx = this.boardX;
    const by = this.boardY;
    const bw = lv.cols * ts;
    const bh = lv.rows * ts;

    this.roomGraphics.clear();
    this.pipeGraphics.clear();
    this.arrowGraphics.clear();
    this.overlayGraphics.clear();
    this.steamGraphics.clear();

    // 1. Cutaway Room Architectural Shell
    // Thermal tint of indoor room based on live roomTemp
    const tempDelta = Phaser.Math.Clamp((this.sim.state.roomTemp - 22) / 12, -1, 1);
    const indoorBg =
      tempDelta > 0.1
        ? Phaser.Display.Color.Interpolate.ColorWithColor(
            new Phaser.Display.Color(12, 26, 44),
            new Phaser.Display.Color(52, 22, 24),
            100,
            Math.floor(tempDelta * 100)
          )
        : Phaser.Display.Color.Interpolate.ColorWithColor(
            new Phaser.Display.Color(12, 26, 44),
            new Phaser.Display.Color(10, 42, 62),
            100,
            Math.floor(Math.abs(tempDelta) * 100)
          );
    const indoorColor = Phaser.Display.Color.GetColor(indoorBg.r, indoorBg.g, indoorBg.b);

    // Outdoor sky/atmosphere color
    const outdoorColor = lv.mode === 'HEAT_PUMP' ? 0x0d2238 : 0x261d1c;

    if (lv.wallCol >= 0) {
      const leftW = lv.wallCol * ts;
      const rightX = bx + (lv.wallCol + 1) * ts;
      const rightW = (lv.cols - lv.wallCol - 1) * ts;

      if (lv.outdoorSide === 'RIGHT') {
        this.roomGraphics.fillStyle(indoorColor, 0.88);
        this.roomGraphics.fillRect(bx, by, leftW, bh);
        this.roomGraphics.fillStyle(outdoorColor, 0.78);
        this.roomGraphics.fillRect(rightX, by, rightW, bh);
      } else {
        this.roomGraphics.fillStyle(outdoorColor, 0.78);
        this.roomGraphics.fillRect(bx, by, leftW, bh);
        this.roomGraphics.fillStyle(indoorColor, 0.88);
        this.roomGraphics.fillRect(rightX, by, rightW, bh);
      }
    } else {
      this.roomGraphics.fillStyle(indoorColor, 0.9);
      this.roomGraphics.fillRect(bx, by, bw, bh);
    }

    // Blueprint grid lines
    this.roomGraphics.lineStyle(1, 0x285078, 0.35);
    for (let c = 0; c <= lv.cols; c++) {
      this.roomGraphics.lineBetween(bx + c * ts, by, bx + c * ts, by + bh);
    }
    for (let r = 0; r <= lv.rows; r++) {
      this.roomGraphics.lineBetween(bx, by + r * ts, bx + bw, by + r * ts);
    }

    // Thick cutaway room outer frame
    this.roomGraphics.lineStyle(4, 0x4ca8dc, 0.85);
    this.roomGraphics.strokeRect(bx - 2, by - 2, bw + 4, bh + 4);

    // 2. Render Each Tile
    for (let r = 0; r < lv.rows; r++) {
      for (let c = 0; c < lv.cols; c++) {
        const tile = this.sim.grid[r][c];
        const x = bx + c * ts;
        const y = by + r * ts;
        const cx = x + ts / 2;
        const cy = y + ts / 2;

        // Hover highlight
        if (c === this.hoverCol && r === this.hoverRow && this.sim.state.screen === 'playing') {
          const hoverCol =
            this.sim.state.tool === 'SHIELD'
              ? 0xffb300
              : this.sim.state.tool === 'WELD'
                ? 0x00e5ff
                : 0x4fc3f7;
          this.overlayGraphics.fillStyle(hoverCol, 0.14);
          this.overlayGraphics.fillRect(x + 2, y + 2, ts - 4, ts - 4);
          this.overlayGraphics.lineStyle(2, hoverCol, 0.7);
          this.overlayGraphics.strokeRect(x + 3, y + 3, ts - 6, ts - 6);
        }

        if (tile.kind === 'WALL') {
          this.drawWallTile(x, y, ts);
        } else if (tile.kind === 'WINDOW_PORT') {
          this.drawWindowPort(x, y, ts, tile);
        } else if (tile.kind === 'EVAPORATOR') {
          this.drawEvaporatorTile(x, y, cx, cy, ts, tile);
        } else if (tile.kind === 'COMPRESSOR') {
          this.drawCompressorTile(x, y, cx, cy, ts, tile);
        } else if (tile.kind === 'SINK_INDOOR' || tile.kind === 'SINK_OUTDOOR') {
          this.drawSinkTile(x, y, cx, cy, ts, tile);
        } else if (tile.kind === 'FRAGILE') {
          this.drawFragileTile(x, y, cx, cy, ts, tile);
        } else if (tile.rotatable) {
          this.drawPipeTile(x, y, cx, cy, ts, tile);
        }

        // Shield tool helper brackets on unshielded fragile zones
        if (
          this.sim.state.tool === 'SHIELD' &&
          tile.kind === 'FRAGILE' &&
          !tile.hasShield &&
          this.sim.state.shieldsLeft > 0
        ) {
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 6);
          this.overlayGraphics.lineStyle(2.5, 0xffb300, 0.55 + pulse * 0.4);
          this.overlayGraphics.strokeRect(x + 5, y + 5, ts - 10, ts - 10);
        }

        // Weld tool helper ring on weakened joints
        if (
          (this.sim.state.tool === 'WELD' || tile.leaking) &&
          tile.weakened &&
          !tile.welded
        ) {
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 8);
          this.overlayGraphics.lineStyle(2.5, tile.leaking ? 0xff5722 : 0xffb300, 0.6 + pulse * 0.4);
          this.overlayGraphics.strokeCircle(cx, cy, ts * 0.34);
        }

        // Glowing pickup ring around Coolant Canisters
        if (tile.hasCoolant) {
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4 + c);
          this.overlayGraphics.lineStyle(2, 0x00e5ff, 0.45 + pulse * 0.45);
          this.overlayGraphics.strokeCircle(cx, cy, ts * (0.32 + pulse * 0.05));
        }

        // Animated heat-flux arrows along active pipes
        if (tile.flux !== 'NONE') {
          this.drawFluxArrows(cx, cy, ts, tile);
        }
      }
    }

    // 3. Draw Radiant Heat Warning Arcs between hot pipes & unshielded fragile zones
    for (let r = 0; r < lv.rows; r++) {
      for (let c = 0; c < lv.cols; c++) {
        const tile = this.sim.grid[r][c];
        if (tile.kind !== 'FRAGILE' || !tile.dangerActive || tile.hasShield) continue;
        const pos = this.gridToCenter(c, r);
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 10);
        for (let d = 0; d < 4; d++) {
          const nb = this.sim.getTile(c + DX[d], r + DY[d]);
          if (nb && (nb.flux === 'HOT' || (nb.leaking && !nb.welded))) {
            const npos = this.gridToCenter(nb.col, nb.row);
            this.overlayGraphics.lineStyle(3, 0xff3d00, 0.4 + pulse * 0.55);
            this.overlayGraphics.lineBetween(npos.x, npos.y, pos.x, pos.y);
          }
        }
      }
    }

    // 4. Draw Sparks
    for (const s of this.sparks) {
      const a = 1 - s.life / s.maxLife;
      this.overlayGraphics.fillStyle(s.color, a);
      this.overlayGraphics.fillCircle(s.x, s.y, 3.2);
    }

    // 5. Draw Billowing Steam Clouds from Pressure Leaks (clouds vision!)
    for (const p of this.steamPuffs) {
      this.steamGraphics.fillStyle(0xdceeff, p.alpha * 0.78);
      this.steamGraphics.fillCircle(p.x, p.y, p.radius);
      this.steamGraphics.fillStyle(0xffab91, p.alpha * 0.25);
      this.steamGraphics.fillCircle(p.x, p.y, p.radius * 0.55);
    }
  }

  private drawWallTile(x: number, y: number, ts: number): void {
    this.roomGraphics.fillStyle(0x1c2c42, 0.96);
    this.roomGraphics.fillRect(x + 2, y + 2, ts - 4, ts - 4);
    this.roomGraphics.lineStyle(2, 0x5c8ab5, 0.65);
    this.roomGraphics.strokeRect(x + 4, y + 4, ts - 8, ts - 8);
    // Diagonal insulation hatch
    this.roomGraphics.lineStyle(1.5, 0x3b638a, 0.55);
    for (let i = -ts; i < ts * 2; i += 14) {
      const x1 = Phaser.Math.Clamp(x + i, x + 5, x + ts - 5);
      const y1 = Phaser.Math.Clamp(y + (x1 - (x + i)), y + 5, y + ts - 5);
      const x2 = Phaser.Math.Clamp(x + i + ts, x + 5, x + ts - 5);
      const y2 = Phaser.Math.Clamp(y + ts, y + 5, y + ts - 5);
      if (x2 > x1 && y2 > y1) {
        this.roomGraphics.lineBetween(x1, y + 5, x2, y + ts - 5);
      }
    }
  }

  private drawWindowPort(x: number, y: number, ts: number, tile: TileRuntime): void {
    // Wall pillars top/bottom + glass window pass-through
    this.roomGraphics.fillStyle(0x1c2c42, 0.96);
    this.roomGraphics.fillRect(x + 2, y + 2, ts - 4, ts * 0.24);
    this.roomGraphics.fillRect(x + 2, y + ts * 0.76, ts - 4, ts * 0.22);

    this.roomGraphics.fillStyle(0x0b2a42, 0.72);
    this.roomGraphics.fillRect(x + 6, y + ts * 0.24, ts - 12, ts * 0.52);
    this.roomGraphics.lineStyle(2, 0x64d8ff, 0.8);
    this.roomGraphics.strokeRect(x + 6, y + ts * 0.24, ts - 12, ts * 0.52);

    const cx = x + ts / 2;
    const cy = y + ts / 2;
    this.drawPipeArms(cx, cy, ts, [1, 3], tile.flux, false, false);
  }

  private drawEvaporatorTile(x: number, y: number, cx: number, cy: number, ts: number, tile: TileRuntime): void {
    this.pipeGraphics.fillStyle(0x09273d, 0.9);
    this.pipeGraphics.fillRoundedRect(x + 5, y + 5, ts - 10, ts - 10, 10);
    this.pipeGraphics.lineStyle(2.5, 0x00e5ff, 0.9);
    this.pipeGraphics.strokeRoundedRect(x + 5, y + 5, ts - 10, ts - 10, 10);
    this.drawPipeArms(cx, cy, ts, tile.outPorts, 'COOL', false, false);
  }

  private drawCompressorTile(x: number, y: number, cx: number, cy: number, ts: number, tile: TileRuntime): void {
    const active = tile.flux === 'HOT';
    const pulse = active ? 0.5 + 0.5 * Math.sin(this.animTime * 8) : 0;

    this.drawPipeArms(cx, cy, ts, tile.inPorts, active ? 'COOL' : 'NONE', false, false);
    this.drawPipeArms(cx, cy, ts, tile.outPorts, active ? 'HOT' : 'NONE', false, false);

    this.pipeGraphics.fillStyle(active ? 0x3b2214 : 0x1a2638, 0.95);
    this.pipeGraphics.fillRoundedRect(x + 8, y + 8, ts - 16, ts - 16, 10);
    this.pipeGraphics.lineStyle(2.5, active ? 0xffb300 : 0x6b8aa8, 0.95);
    this.pipeGraphics.strokeRoundedRect(x + 8, y + 8, ts - 16, ts - 16, 10);

    // Spinning rotor core
    const r = ts * 0.17;
    this.pipeGraphics.lineStyle(2.5, active ? 0xffd166 : 0x607d99, 0.9);
    this.pipeGraphics.strokeCircle(cx, cy - ts * 0.05, r);
    const ang = active ? this.animTime * 6 : 0;
    for (let i = 0; i < 3; i++) {
      const a = ang + (i * Math.PI * 2) / 3;
      this.pipeGraphics.lineBetween(
        cx,
        cy - ts * 0.05,
        cx + Math.cos(a) * r,
        cy - ts * 0.05 + Math.sin(a) * r
      );
    }
    if (active) {
      this.pipeGraphics.fillStyle(0xffb300, 0.16 + pulse * 0.14);
      this.pipeGraphics.fillCircle(cx, cy - ts * 0.05, r * 1.45);
    }
  }

  private drawSinkTile(x: number, y: number, cx: number, cy: number, ts: number, tile: TileRuntime): void {
    const hot = tile.flux === 'HOT';
    this.drawPipeArms(cx, cy, ts, tile.inPorts, hot ? 'HOT' : 'NONE', false, false);

    this.pipeGraphics.fillStyle(hot ? 0x451a14 : 0x182536, 0.95);
    this.pipeGraphics.fillRoundedRect(x + 8, y + 8, ts - 16, ts - 16, 10);
    this.pipeGraphics.lineStyle(2.5, hot ? 0xff5722 : 0x708ca8, 0.95);
    this.pipeGraphics.strokeRoundedRect(x + 8, y + 8, ts - 16, ts - 16, 10);

    // Condenser radiator fins
    const finColor = hot ? 0xff7043 : 0x567391;
    this.pipeGraphics.lineStyle(3, finColor, 0.95);
    for (let i = -2; i <= 2; i++) {
      const fy = cy - ts * 0.06 + i * (ts * 0.09);
      this.pipeGraphics.lineBetween(cx - ts * 0.22, fy, cx + ts * 0.22, fy);
    }
  }

  private drawFragileTile(x: number, y: number, cx: number, cy: number, ts: number, tile: TileRuntime): void {
    const danger = tile.dangerActive && !tile.hasShield;
    const pulse = danger ? 0.5 + 0.5 * Math.sin(this.animTime * 10) : 0;

    this.pipeGraphics.fillStyle(danger ? 0x4a1616 : tile.hasShield ? 0x122b3a : 0x162233, 0.92);
    this.pipeGraphics.fillRoundedRect(x + 7, y + 7, ts - 14, ts - 14, 9);
    this.pipeGraphics.lineStyle(
      2.5,
      danger ? 0xff3d00 : tile.hasShield ? 0xffb300 : 0x4a769e,
      0.8 + pulse * 0.2
    );
    this.pipeGraphics.strokeRoundedRect(x + 7, y + 7, ts - 14, ts - 14, 9);

    // Fragile thermometer / circuit glyph inside
    this.pipeGraphics.lineStyle(2, danger ? 0xff8a65 : 0x8cc8ff, 0.9);
    this.pipeGraphics.strokeCircle(cx, cy - ts * 0.08, ts * 0.14);
    this.pipeGraphics.fillStyle(danger ? 0xff3d00 : 0x00e5ff, 0.85);
    this.pipeGraphics.fillCircle(cx, cy - ts * 0.08, ts * 0.07);

    // Thermal integrity bar at top of tile
    const barW = ts - 22;
    const barH = 6;
    const bx = x + 11;
    const by = y + 11;
    this.overlayGraphics.fillStyle(0x08101c, 0.85);
    this.overlayGraphics.fillRect(bx, by, barW, barH);
    const ratio = tile.integrity / 100;
    const barColor = ratio > 0.55 ? 0x38ef7d : ratio > 0.28 ? 0xffb300 : 0xff3d00;
    this.overlayGraphics.fillStyle(barColor, 0.95);
    this.overlayGraphics.fillRect(bx, by, barW * ratio, barH);
  }

  private drawPipeTile(x: number, y: number, cx: number, cy: number, ts: number, tile: TileRuntime): void {
    // Subtle tile plate
    this.pipeGraphics.fillStyle(0x101e30, 0.55);
    this.pipeGraphics.fillRoundedRect(x + 4, y + 4, ts - 8, ts - 8, 8);

    const ports = getTilePorts(tile);
    this.drawPipeArms(cx, cy, ts, ports, tile.flux, tile.weakened && !tile.welded, tile.welded);
  }

  private drawPipeArms(
    cx: number,
    cy: number,
    ts: number,
    ports: Direction[],
    flux: 'NONE' | 'COOL' | 'HOT',
    weakened: boolean,
    welded: boolean
  ): void {
    const outerW = Math.max(12, ts * 0.26);
    const innerW = Math.max(6, ts * 0.13);
    const half = ts / 2;

    const casingColor = weakened ? 0x6b4a26 : welded ? 0x2c6b63 : 0x2c4563;
    const coreColor =
      flux === 'HOT' ? 0xff5722 : flux === 'COOL' ? 0x00e5ff : 0x162638;

    // Outer pipe casing
    this.pipeGraphics.lineStyle(outerW, casingColor, 1);
    for (const d of ports) {
      this.pipeGraphics.lineBetween(cx, cy, cx + DX[d] * half, cy + DY[d] * half);
    }
    this.pipeGraphics.fillStyle(casingColor, 1);
    this.pipeGraphics.fillCircle(cx, cy, outerW * 0.55);

    // Inner glowing thermal channel
    this.pipeGraphics.lineStyle(innerW, coreColor, flux === 'NONE' ? 0.9 : 1);
    for (const d of ports) {
      this.pipeGraphics.lineBetween(cx, cy, cx + DX[d] * half, cy + DY[d] * half);
    }
    this.pipeGraphics.fillStyle(coreColor, 1);
    this.pipeGraphics.fillCircle(cx, cy, innerW * 0.58);

    // Valve hub / weakened hazard collar / weld seam
    if (weakened) {
      this.pipeGraphics.lineStyle(2.5, 0xffb300, 0.95);
      this.pipeGraphics.strokeCircle(cx, cy, outerW * 0.62);
    } else if (welded) {
      this.pipeGraphics.lineStyle(2.5, 0x38ef7d, 0.95);
      this.pipeGraphics.strokeCircle(cx, cy, outerW * 0.62);
    } else {
      this.pipeGraphics.fillStyle(0x4b6b8f, 0.9);
      this.pipeGraphics.fillCircle(cx, cy, outerW * 0.24);
    }
  }

  private drawFluxArrows(cx: number, cy: number, ts: number, tile: TileRuntime): void {
    const half = ts / 2;
    const color = tile.flux === 'HOT' ? 0xffd180 : 0xb2f5ff;
    const phase = (this.animTime * 1.45) % 1;

    // Draw animated directional chevrons along each outgoing active flow direction
    for (const dir of tile.flowDirs) {
      for (let k = 0; k < 2; k++) {
        const t = (phase + k * 0.5) % 1;
        const ax = cx + DX[dir] * (t * half);
        const ay = cy + DY[dir] * (t * half);
        this.drawChevron(ax, ay, dir, ts * 0.085, color);
      }
    }
    // Also draw incoming arrow pulse so flow feels continuous across tile borders
    for (const inDir of tile.inFlowDirs) {
      const travelDir = ((inDir + 2) % 4) as Direction;
      const t = phase;
      const startX = cx + DX[inDir] * half;
      const startY = cy + DY[inDir] * half;
      const ax = startX + DX[travelDir] * (t * half);
      const ay = startY + DY[travelDir] * (t * half);
      this.drawChevron(ax, ay, travelDir, ts * 0.085, color);
    }
  }

  private drawChevron(x: number, y: number, dir: Direction, size: number, color: number): void {
    const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    const ang = angles[dir];
    const tipX = x + Math.cos(ang) * size;
    const tipY = y + Math.sin(ang) * size;
    const leftX = x + Math.cos(ang + 2.4) * size;
    const leftY = y + Math.sin(ang + 2.4) * size;
    const rightX = x + Math.cos(ang - 2.4) * size;
    const rightY = y + Math.sin(ang - 2.4) * size;

    this.arrowGraphics.lineStyle(2.4, color, 0.95);
    this.arrowGraphics.lineBetween(leftX, leftY, tipX, tipY);
    this.arrowGraphics.lineBetween(rightX, rightY, tipX, tipY);
  }
}
