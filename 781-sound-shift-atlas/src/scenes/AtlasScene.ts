import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  HOMELAND_POS,
  REGIONS,
  REGION_ORDER,
} from '../data/linguistics';
import { EraPhase, RegionId } from '../types';

interface PinVisual {
  id: RegionId;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Arc;
  nameBg: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  wordText: Phaser.GameObjects.Text;
  badgeText: Phaser.GameObjects.Text;
}

interface GoldenThread {
  fromX: number;
  fromY: number;
  ctrlX: number;
  ctrlY: number;
  toX: number;
  toY: number;
  progress: number;
  isLoan: boolean;
}

interface FloatingPop {
  text: Phaser.GameObjects.Text;
  life: number;
  maxLife: number;
  vy: number;
}

interface WaveRipple {
  nx: number;
  ny: number;
  phase: number;
  speed: number;
  maxRadius: number;
}

export interface AtlasRenderState {
  screen: 'title' | 'playing' | 'gameover';
  phase: EraPhase;
  homelandLabel: string;
  regionWords: Record<RegionId, string>;
  flaggedRegion: RegionId | null;
  solvedCognates: RegionId[];
  solvedLoanword: { to: RegionId; from: RegionId } | null;
  appliedRegions: Set<RegionId>;
}

export class AtlasScene extends Phaser.Scene {
  private bus!: EventEmitter;
  private mapImg!: Phaser.GameObjects.Image;
  private compassImg!: Phaser.GameObjects.Image;

  private waveGfx!: Phaser.GameObjects.Graphics;
  private pathGfx!: Phaser.GameObjects.Graphics;
  private threadGfx!: Phaser.GameObjects.Graphics;
  private sparkGfx!: Phaser.GameObjects.Graphics;

  private homelandContainer!: Phaser.GameObjects.Container;
  private homelandSprite!: Phaser.GameObjects.Image;
  private homelandHalo!: Phaser.GameObjects.Arc;
  private homelandTitle!: Phaser.GameObjects.Text;
  private homelandRootText!: Phaser.GameObjects.Text;

  private pins: Partial<Record<RegionId, PinVisual>> = {};
  private tradeShip!: Phaser.GameObjects.Image;

  private goldenThreads: GoldenThread[] = [];
  private activeShipAnim: {
    from: { x: number; y: number };
    ctrl: { x: number; y: number };
    to: { x: number; y: number };
    t: number;
    duration: number;
    active: boolean;
  } | null = null;

  private shiftPulse: {
    regionId: RegionId;
    t: number;
    active: boolean;
  } | null = null;

  private pops: FloatingPop[] = [];
  private waves: WaveRipple[] = [];
  private elapsed = 0;

  // Map transform in screen space
  private mapRect = { x: 0, y: 0, w: 1280, h: 720, scale: 1 };

  private renderState: AtlasRenderState = {
    screen: 'title',
    phase: 'evolution',
    homelandLabel: '*pater',
    regionWords: {
      highland: 'pater',
      archipelago: 'pater',
      valley: 'pater',
      steppe: 'pater',
    },
    flaggedRegion: null,
    solvedCognates: [],
    solvedLoanword: null,
    appliedRegions: new Set<RegionId>(),
  };

  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'AtlasScene' });
  }

  init(data?: { bus?: EventEmitter }): void {
    if (data?.bus) {
      this.bus = data.bus;
    } else if (!this.bus) {
      this.bus = (this.registry.get('bus') as EventEmitter) ?? new EventEmitter();
    }
    this.goldenThreads = [];
    this.activeShipAnim = null;
    this.shiftPulse = null;
    this.pops = [];
    this.elapsed = 0;
  }

  preload(): void {
    this.load.image('atlas_map', 'assets/backgrounds/atlas_map.png');
    this.load.image('pin_homeland', 'assets/sprites/pin_homeland.png');
    this.load.image('pin_settlement', 'assets/sprites/pin_settlement.png');
    this.load.image('trade_ship', 'assets/sprites/trade_ship.png');
    this.load.image('compass_rose', 'assets/sprites/compass_rose.png');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#162e3b');

    // Background illustrated atlas map
    this.mapImg = this.add.image(0, 0, 'atlas_map').setOrigin(0.5, 0.5).setDepth(0);

    // Graphics layers
    this.waveGfx = this.add.graphics().setDepth(2);
    this.pathGfx = this.add.graphics().setDepth(4);
    this.threadGfx = this.add.graphics().setDepth(6);
    this.sparkGfx = this.add.graphics().setDepth(7);

    // Compass rose ornament in lower-left sea
    this.compassImg = this.add
      .image(0, 0, 'compass_rose')
      .setOrigin(0.5, 0.5)
      .setAlpha(0.72)
      .setDepth(3);

    // Coastal wave ripples positioned over the ocean & straits
    this.waves = [
      { nx: 0.72, ny: 0.34, phase: 0.0, speed: 0.34, maxRadius: 42 },
      { nx: 0.85, ny: 0.54, phase: 0.35, speed: 0.28, maxRadius: 50 },
      { nx: 0.75, ny: 0.58, phase: 0.7, speed: 0.32, maxRadius: 38 },
      { nx: 0.10, ny: 0.85, phase: 0.2, speed: 0.26, maxRadius: 54 },
      { nx: 0.11, ny: 0.18, phase: 0.55, speed: 0.3, maxRadius: 46 },
      { nx: 0.90, ny: 0.22, phase: 0.85, speed: 0.29, maxRadius: 44 },
    ];

    // Homeland pin
    this.homelandHalo = this.add.circle(0, 0, 36, 0xf7c948, 0.22);
    this.homelandSprite = this.add.image(0, 0, 'pin_homeland').setDisplaySize(64, 64);
    this.homelandTitle = this.add
      .text(0, 38, 'ANCESTRAL HOMELAND', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fff6e0',
        backgroundColor: '#231810d8',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5, 0);

    this.homelandRootText = this.add
      .text(0, 59, '*pater', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffd972',
        backgroundColor: '#1b3a4be6',
        padding: { x: 8, y: 2 },
      })
      .setOrigin(0.5, 0);

    this.homelandContainer = this.add
      .container(0, 0, [
        this.homelandHalo,
        this.homelandSprite,
        this.homelandTitle,
        this.homelandRootText,
      ])
      .setDepth(12);

    // 4 Regional settlement pins
    this.pins = {};
    for (const id of REGION_ORDER) {
      const info = REGIONS[id];
      const halo = this.add.circle(0, 0, 30, info.color, 0.2);
      const sprite = this.add
        .image(0, 0, 'pin_settlement')
        .setDisplaySize(54, 54)
        .setInteractive({ useHandCursor: true });

      const nameBg = this.add.graphics();
      const nameText = this.add
        .text(0, 31, info.name.toUpperCase(), {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#2b1f16',
        })
        .setOrigin(0.5, 0);

      const wordText = this.add
        .text(0, 47, 'pater', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#1b3a4b',
        })
        .setOrigin(0.5, 0);

      const badgeText = this.add
        .text(0, -37, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#fff9eb',
          backgroundColor: '#c96a2b',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      const container = this.add
        .container(0, 0, [halo, sprite, nameBg, nameText, wordText, badgeText])
        .setDepth(11);

      sprite.on('pointerdown', () => {
        this.bus.emit('map:region-clicked', id);
      });
      sprite.on('pointerover', () => {
        sprite.setScale(sprite.scaleX * 1.08);
      });
      sprite.on('pointerout', () => {
        this.updatePinSizes();
      });

      this.pins[id] = {
        id,
        container,
        sprite,
        halo,
        nameBg,
        nameText,
        wordText,
        badgeText,
      };
    }

    // Animated trade ship
    this.tradeShip = this.add
      .image(0, 0, 'trade_ship')
      .setDisplaySize(48, 48)
      .setVisible(false)
      .setDepth(15);

    // Resize handling
    this.onResizeBound = () => this.layout();
    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.layout();
    this.refreshVisuals();
    this.bus.emit('scene:ready');
  }

  /** Convert normalized map coordinates [0..1] into screen coordinates */
  private mapToScreen(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.mapRect.x + nx * this.mapRect.w,
      y: this.mapRect.y + ny * this.mapRect.h,
    };
  }

  private getCurveControlPoint(
    ax: number,
    ay: number,
    bx: number,
    by: number,
    bend = 0.18
  ): { x: number; y: number } {
    const mx = (ax + bx) * 0.5;
    const my = (ay + by) * 0.5;
    const dx = bx - ax;
    const dy = by - ay;
    return {
      x: mx - dy * bend,
      y: my + dx * bend,
    };
  }

  public layout(): void {
    if (!this.mapImg) return;
    const vw = this.scale.width;
    const vh = this.scale.height;

    // Reserve right-side space for Scholar's Folio during gameplay so all 5 pins stay unobstructed
    const folioReserve =
      this.renderState.screen === 'playing'
        ? Math.min(vw <= 900 || vh <= 460 ? 275 : 340, vw * 0.44)
        : 0;
    const topReserve = this.renderState.screen === 'playing' ? (vh <= 460 ? 46 : 58) : 0;

    const availW = Math.max(320, vw - folioReserve);
    const availH = Math.max(240, vh - topReserve);

    const imgW = 2048;
    const imgH = 1024;
    // Scale to cover viewport height while fitting the interactive landmass [nx 0.14..0.82] inside availW
    const coverHScale = vh / imgH;
    const fitAvailWScale = availW / (imgW * 0.78);
    const scale =
      this.renderState.screen === 'playing'
        ? Math.max(coverHScale, Math.min(vw / imgW, fitAvailWScale))
        : Math.max(vw / imgW, vh / imgH);

    const drawW = imgW * scale;
    const drawH = imgH * scale;

    // Map the center of our 5 pins (nx ~0.48, ny ~0.48) to the center of the open playfield
    const openCenterX = availW * 0.5;
    const openCenterY = topReserve + availH * 0.5;

    let targetImgCenterX = openCenterX + (0.5 - 0.48) * drawW;
    // Ensure left edge never shows a gap, while allowing the right side to tuck under the Scholar's Folio
    targetImgCenterX = Math.min(targetImgCenterX, drawW * 0.5);
    if (this.renderState.screen !== 'playing') {
      targetImgCenterX = Phaser.Math.Clamp(targetImgCenterX, vw - drawW * 0.5, drawW * 0.5);
    }

    const targetImgCenterY = Phaser.Math.Clamp(
      openCenterY + (0.5 - 0.48) * drawH,
      vh - drawH * 0.5,
      drawH * 0.5
    );

    this.mapImg.setPosition(targetImgCenterX, targetImgCenterY).setDisplaySize(drawW, drawH);

    this.mapRect = {
      x: targetImgCenterX - drawW * 0.5,
      y: targetImgCenterY - drawH * 0.5,
      w: drawW,
      h: drawH,
      scale,
    };

    // Compass rose in bottom-left sea
    const compassSize = Phaser.Math.Clamp(Math.min(availW, availH) * 0.14, 52, 92);
    this.compassImg
      .setPosition(Math.max(compassSize * 0.65, 42), vh - Math.max(compassSize * 0.65, 44))
      .setDisplaySize(compassSize, compassSize);

    // Position Homeland
    const hPos = this.mapToScreen(HOMELAND_POS.nx, HOMELAND_POS.ny);
    this.homelandContainer.setPosition(hPos.x, hPos.y);

    // Position 4 Regions
    for (const id of REGION_ORDER) {
      const pin = this.pins[id];
      if (!pin) continue;
      const info = REGIONS[id];
      const pos = this.mapToScreen(info.nx, info.ny);
      pin.container.setPosition(pos.x, pos.y);
    }

    this.updatePinSizes();
    this.rebuildGoldenThreadCoords();
  }

  private updatePinSizes(): void {
    const compact = this.scale.height <= 460 || this.scale.width <= 900;
    const homeSize = compact ? 46 : 60;
    const pinSize = compact ? 42 : 52;

    if (this.homelandSprite) {
      this.homelandSprite.setDisplaySize(homeSize, homeSize);
      this.homelandHalo.setRadius(homeSize * 0.58);
      this.homelandTitle.setY(homeSize * 0.52);
      this.homelandRootText.setY(homeSize * 0.52 + 21);
    }

    for (const id of REGION_ORDER) {
      const pin = this.pins[id];
      if (!pin) continue;
      pin.sprite.setDisplaySize(pinSize, pinSize);
      pin.halo.setRadius(pinSize * 0.58);
      pin.nameText.setY(pinSize * 0.52 + 2);
      pin.wordText.setY(pinSize * 0.52 + 18);
      pin.badgeText.setY(-pinSize * 0.62);
      this.redrawPinPlate(pin);
    }
  }

  private redrawPinPlate(pin: PinVisual): void {
    const plateW = Math.max(pin.nameText.width, pin.wordText.width, 74) + 18;
    const plateH = 38;
    const topY = pin.nameText.y - 3;

    const isFlagged = this.renderState.flaggedRegion === pin.id;
    const isSolvedCog = this.renderState.solvedCognates.includes(pin.id);
    const isSolvedLoan = this.renderState.solvedLoanword?.to === pin.id;

    let borderColor = 0x7a5c38;
    let fillColor = 0xf6ebd4;
    if (isSolvedCog) {
      borderColor = 0xd99b1e;
      fillColor = 0xfff5d6;
    } else if (isSolvedLoan || isFlagged) {
      borderColor = 0xc96a2b;
      fillColor = 0xffe8d6;
    }

    pin.nameBg.clear();
    pin.nameBg.fillStyle(fillColor, 0.94);
    pin.nameBg.lineStyle(2, borderColor, 0.95);
    pin.nameBg.fillRoundedRect(-plateW * 0.5, topY, plateW, plateH, 7);
    pin.nameBg.strokeRoundedRect(-plateW * 0.5, topY, plateW, plateH, 7);
  }

  public syncState(state: AtlasRenderState): void {
    const screenChanged = this.renderState.screen !== state.screen;
    this.renderState = {
      ...state,
      appliedRegions: new Set(state.appliedRegions),
      solvedCognates: [...state.solvedCognates],
    };
    if (screenChanged) {
      this.layout();
    }
    this.refreshVisuals();
  }

  private refreshVisuals(): void {
    if (!this.homelandRootText) return;
    this.homelandRootText.setText(this.renderState.homelandLabel);

    for (const id of REGION_ORDER) {
      const pin = this.pins[id];
      if (!pin) continue;
      const word = this.renderState.regionWords[id] ?? '';
      pin.wordText.setText(word);

      const isFlagged = this.renderState.flaggedRegion === id;
      const isSolvedCog = this.renderState.solvedCognates.includes(id);
      const isSolvedLoan = this.renderState.solvedLoanword?.to === id;

      if (isSolvedCog) {
        pin.badgeText.setText('COGNATE').setBackgroundColor('#b88014').setVisible(true);
        pin.halo.setFillStyle(0xf7c948, 0.42);
      } else if (isSolvedLoan) {
        pin.badgeText.setText('BORROWED').setBackgroundColor('#c96a2b').setVisible(true);
        pin.halo.setFillStyle(0xc96a2b, 0.38);
      } else if (isFlagged) {
        pin.badgeText.setText('FLAGGED').setBackgroundColor('#c96a2b').setVisible(true);
        pin.halo.setFillStyle(0xc96a2b, 0.35);
      } else {
        pin.badgeText.setVisible(false);
        pin.halo.setFillStyle(REGIONS[id].color, 0.22);
      }

      this.redrawPinPlate(pin);
    }
  }

  public triggerShiftPulse(regionId: RegionId, newWord: string, ruleLabel: string): void {
    this.shiftPulse = { regionId, t: 0, active: true };
    const info = REGIONS[regionId];
    const pos = this.mapToScreen(info.nx, info.ny);
    this.spawnFloatingPop(pos.x, pos.y - 36, `${ruleLabel}  →  ${newWord}`, '#ffe696');
  }

  public triggerTradeShip(fromRegion: RegionId, toRegion: RegionId, borrowedWord: string): void {
    const a = this.mapToScreen(REGIONS[fromRegion].nx, REGIONS[fromRegion].ny);
    const b = this.mapToScreen(REGIONS[toRegion].nx, REGIONS[toRegion].ny);
    const ctrl = this.getCurveControlPoint(a.x, a.y, b.x, b.y, 0.24);
    this.activeShipAnim = {
      from: a,
      ctrl,
      to: b,
      t: 0,
      duration: 1.4,
      active: true,
    };
    this.tradeShip.setVisible(true).setPosition(a.x, a.y);
    this.spawnFloatingPop(b.x, b.y - 38, `Trade: "${borrowedWord}"`, '#ffb870');
  }

  public triggerGoldenThreads(
    cognates: RegionId[],
    loanword: { to: RegionId; from: RegionId } | null
  ): void {
    this.goldenThreads = [];
    const hPos = this.mapToScreen(HOMELAND_POS.nx, HOMELAND_POS.ny);

    for (const rid of cognates) {
      const rPos = this.mapToScreen(REGIONS[rid].nx, REGIONS[rid].ny);
      const ctrl = this.getCurveControlPoint(hPos.x, hPos.y, rPos.x, rPos.y, 0.16);
      this.goldenThreads.push({
        fromX: hPos.x,
        fromY: hPos.y,
        ctrlX: ctrl.x,
        ctrlY: ctrl.y,
        toX: rPos.x,
        toY: rPos.y,
        progress: 0,
        isLoan: false,
      });
    }

    if (loanword) {
      const fromPos = this.mapToScreen(REGIONS[loanword.from].nx, REGIONS[loanword.from].ny);
      const toPos = this.mapToScreen(REGIONS[loanword.to].nx, REGIONS[loanword.to].ny);
      const ctrl = this.getCurveControlPoint(fromPos.x, fromPos.y, toPos.x, toPos.y, 0.24);
      this.goldenThreads.push({
        fromX: fromPos.x,
        fromY: fromPos.y,
        ctrlX: ctrl.x,
        ctrlY: ctrl.y,
        toX: toPos.x,
        toY: toPos.y,
        progress: 0,
        isLoan: true,
      });
    }
  }

  public clearGoldenThreads(): void {
    this.goldenThreads = [];
  }

  private rebuildGoldenThreadCoords(): void {
    if (this.goldenThreads.length === 0) return;
    const cognates = this.renderState.solvedCognates;
    const loan = this.renderState.solvedLoanword;
    const prevProgress = this.goldenThreads[0]?.progress ?? 1;
    this.triggerGoldenThreads(cognates, loan);
    for (const th of this.goldenThreads) {
      th.progress = prevProgress;
    }
  }

  private spawnFloatingPop(x: number, y: number, label: string, color: string): void {
    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color,
        backgroundColor: '#1a2630e6',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);
    this.pops.push({ text: txt, life: 0, maxLife: 1.85, vy: -24 });
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Gentle compass rotation
    if (this.compassImg) {
      this.compassImg.setRotation(Math.sin(this.elapsed * 0.35) * 0.08);
    }

    // Pulsing halos
    const pulse = 1 + Math.sin(this.elapsed * 2.8) * 0.08;
    if (this.homelandHalo) {
      this.homelandHalo.setScale(pulse);
    }
    for (const id of REGION_ORDER) {
      const pin = this.pins[id];
      if (!pin) continue;
      const isSelected =
        this.renderState.flaggedRegion === id || this.renderState.solvedCognates.includes(id);
      pin.halo.setScale(isSelected ? 1 + Math.sin(this.elapsed * 4.5) * 0.14 : 1);
    }

    // Update shift pulse
    if (this.shiftPulse?.active) {
      this.shiftPulse.t += dt * 1.4;
      if (this.shiftPulse.t >= 1) {
        this.shiftPulse.active = false;
      }
    }

    // Update trade ship animation
    if (this.activeShipAnim?.active) {
      this.activeShipAnim.t += dt / this.activeShipAnim.duration;
      const t = Math.min(1, this.activeShipAnim.t);
      const { from, ctrl, to } = this.activeShipAnim;
      const inv = 1 - t;
      const x = inv * inv * from.x + 2 * inv * t * ctrl.x + t * t * to.x;
      const y = inv * inv * from.y + 2 * inv * t * ctrl.y + t * t * to.y;
      const dx = 2 * inv * (ctrl.x - from.x) + 2 * t * (to.x - ctrl.x);
      this.tradeShip.setPosition(x, y);
      this.tradeShip.setFlipX(dx < 0);
      this.tradeShip.setRotation(Math.sin(this.elapsed * 7) * 0.08);
      if (this.activeShipAnim.t >= 1.15) {
        this.activeShipAnim.active = false;
        this.tradeShip.setVisible(false);
      }
    }

    // Update golden threads progress
    for (const th of this.goldenThreads) {
      if (th.progress < 1) {
        th.progress = Math.min(1, th.progress + dt * 1.35);
      }
    }

    // Update floating text pops
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i];
      p.life += dt;
      p.text.y += p.vy * dt;
      const alpha = p.life < 1.2 ? 1 : Math.max(0, 1 - (p.life - 1.2) / (p.maxLife - 1.2));
      p.text.setAlpha(alpha);
      if (p.life >= p.maxLife) {
        p.text.destroy();
        this.pops.splice(i, 1);
      }
    }

    this.drawWaves();
    this.drawMigrationPaths();
    this.drawGoldenThreads();
  }

  private drawWaves(): void {
    this.waveGfx.clear();
    for (const w of this.waves) {
      const pos = this.mapToScreen(w.nx, w.ny);
      const p = (this.elapsed * w.speed + w.phase) % 1;
      const r = 8 + p * w.maxRadius;
      const alpha = (1 - p) * 0.28;
      this.waveGfx.lineStyle(1.6, 0xbfe2eb, alpha);
      this.waveGfx.strokeCircle(pos.x, pos.y, r);
      if (p > 0.25) {
        const r2 = 8 + ((p - 0.25) % 1) * w.maxRadius;
        this.waveGfx.lineStyle(1.2, 0xdff2f7, alpha * 0.65);
        this.waveGfx.strokeCircle(pos.x, pos.y, r2);
      }
    }
  }

  private drawMigrationPaths(): void {
    this.pathGfx.clear();
    const hPos = this.mapToScreen(HOMELAND_POS.nx, HOMELAND_POS.ny);

    for (const id of REGION_ORDER) {
      const rPos = this.mapToScreen(REGIONS[id].nx, REGIONS[id].ny);
      const ctrl = this.getCurveControlPoint(hPos.x, hPos.y, rPos.x, rPos.y, 0.16);
      const applied = this.renderState.appliedRegions.has(id);

      const segments = 24;
      for (let i = 0; i < segments; i += 2) {
        const t0 = i / segments;
        const t1 = Math.min(1, (i + 1.15) / segments);
        const p0 = this.quadPoint(hPos.x, hPos.y, ctrl.x, ctrl.y, rPos.x, rPos.y, t0);
        const p1 = this.quadPoint(hPos.x, hPos.y, ctrl.x, ctrl.y, rPos.x, rPos.y, t1);
        this.pathGfx.lineStyle(applied ? 2.5 : 2, applied ? 0x2b6b7d : 0x5c4632, applied ? 0.65 : 0.42);
        this.pathGfx.beginPath();
        this.pathGfx.moveTo(p0.x, p0.y);
        this.pathGfx.lineTo(p1.x, p1.y);
        this.pathGfx.strokePath();
      }

      // Active shift wave pulse traveling along path
      if (this.shiftPulse?.active && this.shiftPulse.regionId === id) {
        const pt = this.quadPoint(
          hPos.x,
          hPos.y,
          ctrl.x,
          ctrl.y,
          rPos.x,
          rPos.y,
          this.shiftPulse.t
        );
        this.pathGfx.fillStyle(0xffd972, 0.85);
        this.pathGfx.fillCircle(pt.x, pt.y, 9);
        this.pathGfx.lineStyle(2.5, 0xfff5c0, 0.9);
        this.pathGfx.strokeCircle(pt.x, pt.y, 14 + Math.sin(this.shiftPulse.t * Math.PI) * 10);
      }
    }
  }

  private drawGoldenThreads(): void {
    this.threadGfx.clear();
    this.sparkGfx.clear();
    if (this.goldenThreads.length === 0) return;

    for (const th of this.goldenThreads) {
      const steps = 28;
      const maxStep = Math.max(1, Math.floor(steps * th.progress));

      if (th.isLoan) {
        // Dashed amber trade-borrowing arc
        for (let i = 0; i < maxStep; i += 2) {
          const t0 = i / steps;
          const t1 = Math.min(th.progress, (i + 1.1) / steps);
          const p0 = this.quadPoint(th.fromX, th.fromY, th.ctrlX, th.ctrlY, th.toX, th.toY, t0);
          const p1 = this.quadPoint(th.fromX, th.fromY, th.ctrlX, th.ctrlY, th.toX, th.toY, t1);
          this.threadGfx.lineStyle(3, 0xd9732e, 0.9);
          this.threadGfx.beginPath();
          this.threadGfx.moveTo(p0.x, p0.y);
          this.threadGfx.lineTo(p1.x, p1.y);
          this.threadGfx.strokePath();
        }
      } else {
        // Glowing solid golden cognate thread (outer glow + bright gold core)
        this.threadGfx.lineStyle(10, 0xf7c948, 0.25 + Math.sin(this.elapsed * 3.2) * 0.08);
        this.strokeQuad(this.threadGfx, th, steps, maxStep);

        this.threadGfx.lineStyle(4.5, 0xf7c948, 0.85);
        this.strokeQuad(this.threadGfx, th, steps, maxStep);

        this.threadGfx.lineStyle(2, 0xfff6cf, 0.98);
        this.strokeQuad(this.threadGfx, th, steps, maxStep);

        // Shimmering golden sparks flowing along the cognate thread
        for (let s = 0; s < 2; s++) {
          const st = ((this.elapsed * 0.45 + s * 0.5) % 1) * th.progress;
          const sp = this.quadPoint(th.fromX, th.fromY, th.ctrlX, th.ctrlY, th.toX, th.toY, st);
          this.sparkGfx.fillStyle(0xfff7cf, 0.95);
          this.sparkGfx.fillCircle(sp.x, sp.y, 4.2);
          this.sparkGfx.fillStyle(0xf7c948, 0.4);
          this.sparkGfx.fillCircle(sp.x, sp.y, 9);
        }
      }
    }
  }

  private strokeQuad(
    gfx: Phaser.GameObjects.Graphics,
    th: GoldenThread,
    steps: number,
    maxStep: number
  ): void {
    gfx.beginPath();
    gfx.moveTo(th.fromX, th.fromY);
    for (let i = 1; i <= maxStep; i++) {
      const t = i / steps;
      const p = this.quadPoint(th.fromX, th.fromY, th.ctrlX, th.ctrlY, th.toX, th.toY, t);
      gfx.lineTo(p.x, p.y);
    }
    gfx.strokePath();
  }

  private quadPoint(
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    t: number
  ): { x: number; y: number } {
    const inv = 1 - t;
    return {
      x: inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
      y: inv * inv * y0 + 2 * inv * t * cy + t * t * y1,
    };
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }
}
