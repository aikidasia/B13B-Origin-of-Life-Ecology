import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LEVELS, WORLD_HEIGHT, WORLD_WIDTH } from '../levels';
import { TrussSim } from '../physics/TrussSim';
import { CanopyRenderer } from '../render/CanopyRenderer';
import { CanopyAudio } from '../audio/CanopyAudio';
import type { GameStateSnapshot, SaveProgress, ScreenState } from '../types';

const DEFAULT_SAVE: SaveProgress = {
  schemaVersion: 1,
  unlockedLevel: 0,
  bestScores: {},
  completedLevels: [],
};

interface UiButton {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  width: number;
  height: number;
  fillColor: number;
  borderColor: number;
  enabled: boolean;
}

export class GameScene extends Phaser.Scene {
  private sim!: TrussSim;
  private canopyRenderer!: CanopyRenderer;
  private audio!: CanopyAudio;

  private screenState: ScreenState = 'title';
  private currentLevelIndex = 0;
  private score = 0;
  private lives = 3;
  private paused = false;
  private isTouchDevice = false;
  private saveData: SaveProgress = { ...DEFAULT_SAVE };

  private bgImage!: Phaser.GameObjects.Image;

  // World-to-screen transform for 1280x720 virtual canopy
  private worldScale = 1;
  private worldOffsetX = 0;
  private worldOffsetY = 0;

  // Dragging / interaction state
  private dragActive = false;
  private dragFromNodeId: string | null = null;
  private dragPointerX = 0;
  private dragPointerY = 0;
  private dragSnapNodeId: string | null = null;
  private dragValid = false;
  private dragCost = 0;
  private dragReason = '';
  private hoveredChainId: string | null = null;

  // World-space floating labels (seam pills + drag tooltip)
  private dragBadge!: Phaser.GameObjects.Text;
  private seamBadges: Map<string, Phaser.GameObjects.Text> = new Map();
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;

  // Screen-space HUD (scrollFactor 0)
  private hudRoot!: Phaser.GameObjects.Container;
  private topLeftBg!: Phaser.GameObjects.Graphics;
  private levelTitleText!: Phaser.GameObjects.Text;
  private antCountText!: Phaser.GameObjects.Text;
  private seamProgressText!: Phaser.GameObjects.Text;

  private topCenterBg!: Phaser.GameObjects.Graphics;
  private monsoonTimerText!: Phaser.GameObjects.Text;
  private windForecastText!: Phaser.GameObjects.Text;

  private bottomHintBg!: Phaser.GameObjects.Graphics;
  private bottomHintText!: Phaser.GameObjects.Text;

  private btnUndo!: UiButton;
  private btnReset!: UiButton;
  private btnMute!: UiButton;
  private btnWeave!: UiButton;
  private btnStorm!: UiButton;

  // Overlays (Title, Level Complete, Game Over, Campaign Victory)
  private titleOverlay!: Phaser.GameObjects.Container;
  private modalOverlay!: Phaser.GameObjects.Container;
  private modalBg!: Phaser.GameObjects.Graphics;
  private modalTitle!: Phaser.GameObjects.Text;
  private modalBody!: Phaser.GameObjects.Text;
  private modalPrimaryBtn!: UiButton;
  private modalSecondaryBtn!: UiButton;

  // Hardware gamepad cursor
  private gpCursor = { x: WORLD_WIDTH * 0.5, y: WORLD_HEIGHT * 0.5, active: false };
  private gpPrevButtons = { a: false, b: false, x: false };

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public preload(): void {
    if (!this.textures.exists('canopy_bg')) {
      this.load.image('canopy_bg', 'assets/backgrounds/canopy_sky.png');
    }
  }

  public create(): void {
    // Reset per-run flags cleanly
    this.screenState = 'title';
    this.currentLevelIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.paused = false;
    this.dragActive = false;
    this.dragFromNodeId = null;
    this.dragPointerX = 0;
    this.dragPointerY = 0;
    this.dragSnapNodeId = null;
    this.dragValid = false;
    this.dragCost = 0;
    this.dragReason = '';
    this.hoveredChainId = null;
    this.toastTimer = 0;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    // Audio
    this.audio = new CanopyAudio();
    void this.audio.preload();

    // Hydrate saved progress
    void this.hydrateSave();

    // Background image (covers full viewport dynamically)
    this.bgImage = this.add.image(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5, 'canopy_bg').setDepth(0);

    // Simulation & Vector Renderer
    this.sim = new TrussSim(LEVELS[0], {
      onChainSnapped: (chain) => {
        this.audio.playChainSnap();
        const mid = chain.points[Math.floor(chain.points.length / 2)];
        if (mid) this.canopyRenderer.spawnBurst(mid.x, mid.y, 0xff595e, 14);
        this.showToast('ANT CHAIN SNAPPED! Brace with triangles!', 2.2);
      },
      onHighTension: (t) => {
        this.audio.playTensileCreak(t);
      },
      onWindGust: (forceX) => {
        this.audio.playWindGust(forceX);
      },
      onSeamSealed: (seam) => {
        this.audio.playSilkWeave();
        const nA = this.sim.nodes.get(seam.def.nodeA);
        const nB = this.sim.nodes.get(seam.def.nodeB);
        if (nA && nB) {
          this.canopyRenderer.spawnBurst((nA.x + nB.x) * 0.5, (nA.y + nB.y) * 0.5, 0x7ef9ff, 22);
        }
        this.showToast(`${seam.def.label ?? 'Seam'} Sealed with Silk!`, 2.0);
      },
      onMonsoonStart: () => {
        this.audio.playWindGust(120);
        if (this.sim.proofActive) {
          this.showToast('ALL SEAMS SEALED! Surviving Monsoon Test...', 2.6);
        } else {
          this.showToast('MONSOON ARRIVED! Seal gaps before rain drags them down!', 2.8);
        }
      },
      onVictory: () => {
        this.handleLevelVictory();
      },
      onDefeat: (reason) => {
        this.handleLevelDefeat(reason);
      },
    });

    this.canopyRenderer = new CanopyRenderer(this);

    // World-space drag cost tooltip
    this.dragBadge = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#fefce8',
        backgroundColor: '#102a1d',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1.35)
      .setDepth(35)
      .setVisible(false);

    this.rebuildSeamBadges();
    this.buildHud();
    this.buildTitleOverlay();
    this.buildModalOverlay();
    this.setupInputs();
    this.registerWindowHandle();

    // Initial responsive layout
    this.applyLayout(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.canopyRenderer?.destroy();
      this.audio?.dispose();
    });
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<SaveProgress>('canopy_silk_truss_v1', DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.saveData = {
          schemaVersion: 1,
          unlockedLevel: Number.isFinite(loaded.unlockedLevel)
            ? Phaser.Math.Clamp(loaded.unlockedLevel, 0, LEVELS.length - 1)
            : 0,
          bestScores: loaded.bestScores && typeof loaded.bestScores === 'object' ? loaded.bestScores : {},
          completedLevels: Array.isArray(loaded.completedLevels) ? loaded.completedLevels : [],
        };
      }
    } catch {
      this.saveData = { ...DEFAULT_SAVE };
    }
  }

  private buildHud(): void {
    this.hudRoot = this.add.container(0, 0).setDepth(50).setVisible(false);

    // Top-left plate: Level, Ant Budget, Seams
    this.topLeftBg = this.add.graphics();
    this.levelTitleText = this.add.text(0, 0, '', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '19px',
      color: '#fef3c7',
    });
    this.antCountText = this.add.text(0, 0, '', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '14px',
      color: '#bef264',
    });
    this.seamProgressText = this.add.text(0, 0, '', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '14px',
      color: '#7ef9ff',
    });
    this.hudRoot.add([this.topLeftBg, this.levelTitleText, this.antCountText, this.seamProgressText]);

    // Top-center plate: Monsoon Timer & Wind Forecast
    this.topCenterBg = this.add.graphics();
    this.monsoonTimerText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#fde047',
      })
      .setOrigin(0.5, 0);
    this.windForecastText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#e0f2fe',
      })
      .setOrigin(0.5, 0);
    this.hudRoot.add([this.topCenterBg, this.monsoonTimerText, this.windForecastText]);

    // Top-right action buttons
    this.btnUndo = this.createButton('UNDO', 74, 44, 0x1e4631, 0x6ee7b7, () => {
      if (this.screenState !== 'playing') return;
      if (this.sim.undoLastChain()) {
        this.audio.playAntRelease();
      }
    });
    this.btnReset = this.createButton('RESET', 78, 44, 0x3b2f1e, 0xfbbf24, () => {
      if (this.screenState !== 'playing') return;
      this.audio.playUiClick();
      this.startLevel(this.currentLevelIndex);
    });
    this.btnMute = this.createButton('SFX ON', 84, 44, 0x163828, 0x94a3b8, () => {
      const muted = this.audio.toggleMute();
      this.btnMute.label.setText(muted ? 'MUTED' : 'SFX ON');
    });
    this.hudRoot.add([this.btnUndo.container, this.btnReset.container, this.btnMute.container]);

    // Bottom-left hint bar
    this.bottomHintBg = this.add.graphics();
    this.bottomHintText = this.add.text(0, 0, '', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#ecfccb',
    });
    this.hudRoot.add([this.bottomHintBg, this.bottomHintText]);

    // Bottom-right primary buttons: WEAVE SILK & STORM TEST
    this.btnWeave = this.createButton('WEAVE SILK', 154, 48, 0x0e5a63, 0x7ef9ff, () => {
      if (this.screenState !== 'playing') return;
      const woven = this.sim.weaveAllReadySeams();
      if (woven === 0) {
        this.showToast('Pull leaf edges closer together first!', 1.8);
      }
    });
    this.btnStorm = this.createButton('STORM', 92, 48, 0x1e3a5f, 0x7dd3fc, () => {
      if (this.screenState !== 'playing') return;
      this.audio.playUiClick();
      this.sim.triggerMonsoonEarly();
    });
    this.hudRoot.add([this.btnWeave.container, this.btnStorm.container]);

    // Toast banner (top-center below monsoon plate)
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#fefce8',
        backgroundColor: '#102a1d',
        padding: { x: 14, y: 7 },
      })
      .setOrigin(0.5, 0)
      .setDepth(60)
      .setVisible(false);
    this.hudRoot.add(this.toastText);

    this.hudRoot.setScrollFactor(0, 0, true);
  }

  private buildTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(80);

    const panel = this.add.graphics();
    panel.fillStyle(0x0b2619, 0.86);
    panel.fillRoundedRect(-275, -160, 550, 320, 22);
    panel.lineStyle(3, 0xfbbf24, 0.9);
    panel.strokeRoundedRect(-275, -160, 550, 320, 22);

    const badge = this.add
      .text(0, -122, 'LIVING BIO-ARCHITECTURE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#86efac',
      })
      .setOrigin(0.5);

    const title = this.add
      .text(0, -76, 'CANOPY SILK TRUSS', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '46px',
        color: '#fef08a',
        stroke: '#143822',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const desc = this.add
      .text(
        0,
        -12,
        'Link Weaver Ants into living suspension trusses.\nPull flexible leaves together & weave glowing silk\nseams before the monsoon rain arrives.',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '16px',
          color: '#ecfdf5',
          align: 'center',
          lineSpacing: 5,
        },
      )
      .setOrigin(0.5);

    const playBtn = this.createButton('PLAY CANOPY', 220, 56, 0x2e8540, 0xfef08a, () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.startLevel(0);
    });
    playBtn.container.setPosition(0, 82);
    playBtn.label.setFontSize(22);
    playBtn.label.setFontFamily('LilitaOne, sans-serif');

    const ctrlHint = this.add
      .text(
        0,
        134,
        this.isTouchDevice
          ? 'Drag nodes to weave ant chains · Tap WEAVE SILK to seal'
          : 'Drag nodes to weave ant chains · Click chain to release · SPACE to weave silk',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '13px',
          color: '#a7f3d0',
        },
      )
      .setOrigin(0.5);

    this.titleOverlay.add([panel, badge, title, desc, playBtn.container, ctrlHint]);
    this.titleOverlay.setScrollFactor(0, 0, true);
  }

  private buildModalOverlay(): void {
    this.modalOverlay = this.add.container(0, 0).setDepth(90).setVisible(false);

    this.modalBg = this.add.graphics();
    this.modalBg.fillStyle(0x0b2619, 0.92);
    this.modalBg.fillRoundedRect(-250, -140, 500, 280, 20);
    this.modalBg.lineStyle(3, 0x7ef9ff, 0.9);
    this.modalBg.strokeRoundedRect(-250, -140, 500, 280, 20);

    this.modalTitle = this.add
      .text(0, -88, 'FORTRESS SEALED!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '36px',
        color: '#fef08a',
      })
      .setOrigin(0.5);

    this.modalBody = this.add
      .text(0, -14, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#ecfdf5',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    this.modalPrimaryBtn = this.createButton('NEXT LEVEL', 175, 50, 0x2e8540, 0xfef08a, () => {
      this.audio.playUiClick();
      if (this.screenState === 'level_complete') {
        this.startLevel(this.currentLevelIndex + 1);
      } else if (this.screenState === 'victory') {
        this.startLevel(0);
      } else {
        this.startLevel(this.currentLevelIndex);
      }
    });
    this.modalPrimaryBtn.container.setPosition(-96, 84);

    this.modalSecondaryBtn = this.createButton('RETRY', 140, 50, 0x294335, 0x94a3b8, () => {
      this.audio.playUiClick();
      if (this.screenState === 'victory' || this.screenState === 'gameover') {
        this.returnToTitle();
      } else {
        this.startLevel(this.currentLevelIndex);
      }
    });
    this.modalSecondaryBtn.container.setPosition(96, 84);

    this.modalOverlay.add([
      this.modalBg,
      this.modalTitle,
      this.modalBody,
      this.modalPrimaryBtn.container,
      this.modalSecondaryBtn.container,
    ]);
    this.modalOverlay.setScrollFactor(0, 0, true);
  }

  private createButton(
    text: string,
    width: number,
    height: number,
    fillColor: number,
    borderColor: number,
    onClick: () => void,
  ): UiButton {
    const container = this.add.container(0, 0);
    const bg = this.add.graphics();
    const label = this.add
      .text(0, 0, text, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#fefce8',
      })
      .setOrigin(0.5);

    const btn: UiButton = {
      container,
      bg,
      label,
      width,
      height,
      fillColor,
      borderColor,
      enabled: true,
    };

    this.redrawButton(btn, false);
    container.add([bg, label]);
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });
    container.setScrollFactor(0);

    container.on('pointerover', () => {
      if (btn.enabled) this.redrawButton(btn, true);
    });
    container.on('pointerout', () => {
      this.redrawButton(btn, false);
    });
    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      if (!btn.enabled) return;
      this.audio.unlockAndStartBgm();
      onClick();
    });

    return btn;
  }

  private redrawButton(btn: UiButton, hovered: boolean, pulseColor?: number): void {
    btn.bg.clear();
    const fill = pulseColor ?? btn.fillColor;
    const alpha = btn.enabled ? (hovered ? 1.0 : 0.92) : 0.45;
    btn.bg.fillStyle(fill, alpha);
    btn.bg.fillRoundedRect(-btn.width / 2, -btn.height / 2, btn.width, btn.height, 12);
    btn.bg.lineStyle(hovered ? 3 : 2, btn.borderColor, btn.enabled ? 1 : 0.4);
    btn.bg.strokeRoundedRect(-btn.width / 2, -btn.height / 2, btn.width, btn.height, 12);
  }

  private rebuildSeamBadges(): void {
    for (const txt of this.seamBadges.values()) {
      txt.destroy();
    }
    this.seamBadges.clear();

    for (const seam of this.sim.seams) {
      const txt = this.add
        .text(0, 0, 'WEAVE SILK', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '15px',
          color: '#0b2619',
          backgroundColor: '#7ef9ff',
          padding: { x: 10, y: 5 },
        })
        .setOrigin(0.5)
        .setDepth(32)
        .setInteractive({ useHandCursor: true })
        .setVisible(false);

      txt.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        if (this.screenState !== 'playing') return;
        this.audio.unlockAndStartBgm();
        this.sim.weaveSeam(seam.def.id);
      });

      this.seamBadges.set(seam.def.id, txt);
    }
  }

  private setupInputs(): void {
    this.input.mouse?.disableContextMenu();

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      if (this.screenState !== 'playing') return;

      const world = this.screenToWorld(pointer.x, pointer.y);

      // Right-click removes hovered chain
      if (pointer.rightButtonDown()) {
        const hitChain = this.findChainAt(world.x, world.y, 20);
        if (hitChain && this.sim.removeChain(hitChain)) {
          this.audio.playAntRelease();
        }
        return;
      }

      // Check anchor node hit first (generous 38px radius for comfortable touch/mouse)
      const hitNode = this.findNodeAt(world.x, world.y, 38);
      if (hitNode) {
        this.dragActive = true;
        this.dragFromNodeId = hitNode;
        this.dragPointerX = world.x;
        this.dragPointerY = world.y;
        this.dragSnapNodeId = null;
        this.dragValid = false;
        this.dragCost = 0;
        this.dragReason = '';
        return;
      }

      // Otherwise, clicking/tapping an existing chain releases it!
      const hitChain = this.findChainAt(world.x, world.y, 18);
      if (hitChain && this.sim.removeChain(hitChain)) {
        this.audio.playAntRelease();
        this.showToast('Ants recalled to colony!', 1.2);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing') return;
      const world = this.screenToWorld(pointer.x, pointer.y);
      this.dragPointerX = world.x;
      this.dragPointerY = world.y;

      if (this.dragActive && this.dragFromNodeId) {
        const snap = this.findNodeAt(world.x, world.y, 40, this.dragFromNodeId);
        this.dragSnapNodeId = snap;
        if (snap) {
          const est = this.sim.estimateAntCost(this.dragFromNodeId, snap);
          this.dragValid = est.valid;
          this.dragCost = est.cost;
          this.dragReason = est.reason ?? '';
        } else {
          const from = this.sim.nodes.get(this.dragFromNodeId);
          const dist = from ? Math.hypot(world.x - from.x, world.y - from.y) : 0;
          const cost = Math.max(3, Math.ceil(dist / 32));
          this.dragCost = cost;
          this.dragValid = dist <= this.sim.level.maxChainLength && cost <= this.sim.antsRemaining;
          this.dragReason =
            dist > this.sim.level.maxChainLength
              ? 'TOO FAR'
              : cost > this.sim.antsRemaining
                ? 'NEED MORE ANTS'
                : '';
        }
      } else {
        this.hoveredChainId = this.findChainAt(world.x, world.y, 18);
      }
    });

    this.input.on('pointerup', () => {
      if (!this.dragActive) return;
      if (this.screenState === 'playing' && this.dragFromNodeId && this.dragSnapNodeId) {
        const created = this.sim.addChain(this.dragFromNodeId, this.dragSnapNodeId);
        if (created) {
          this.audio.playAntLink(created.antCount);
          const nA = this.sim.nodes.get(created.nodeAId);
          const nB = this.sim.nodes.get(created.nodeBId);
          if (nA && nB) {
            this.canopyRenderer.spawnBurst((nA.x + nB.x) * 0.5, (nA.y + nB.y) * 0.5, 0xfbbf24, 8);
          }
        } else if (this.dragReason) {
          this.showToast(this.dragReason, 1.4);
        }
      }
      this.dragActive = false;
      this.dragFromNodeId = null;
      this.dragSnapNodeId = null;
      this.dragBadge.setVisible(false);
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-SPACE', () => {
      this.audio.unlockAndStartBgm();
      if (this.screenState === 'title') {
        this.startLevel(0);
      } else if (this.screenState === 'playing') {
        const woven = this.sim.weaveAllReadySeams();
        if (woven === 0) {
          this.showToast('Pull leaf edges closer together to weave silk!', 1.6);
        }
      } else if (this.screenState === 'level_complete') {
        this.startLevel(this.currentLevelIndex + 1);
      } else if (this.screenState === 'gameover') {
        this.startLevel(this.currentLevelIndex);
      }
    });

    this.input.keyboard?.on('keydown-ENTER', () => {
      this.audio.unlockAndStartBgm();
      if (this.screenState === 'title') {
        this.startLevel(0);
      } else if (this.screenState === 'level_complete') {
        this.startLevel(this.currentLevelIndex + 1);
      } else if (this.screenState === 'gameover' || this.screenState === 'victory') {
        this.startLevel(this.screenState === 'victory' ? 0 : this.currentLevelIndex);
      }
    });

    this.input.keyboard?.on('keydown-Z', () => {
      if (this.screenState === 'playing' && this.sim.undoLastChain()) {
        this.audio.playAntRelease();
      }
    });

    this.input.keyboard?.on('keydown-R', () => {
      if (this.screenState === 'playing') {
        this.startLevel(this.currentLevelIndex);
      }
    });

    this.input.keyboard?.on('keydown-M', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.label.setText(muted ? 'MUTED' : 'SFX ON');
    });
  }

  public startLevel(index: number): void {
    const safeIdx = Phaser.Math.Clamp(index, 0, LEVELS.length - 1);
    this.currentLevelIndex = safeIdx;
    this.screenState = 'playing';
    this.paused = false;
    this.dragActive = false;
    this.dragFromNodeId = null;
    this.dragSnapNodeId = null;
    this.hoveredChainId = null;

    this.sim.reset(LEVELS[safeIdx]);
    this.rebuildSeamBadges();

    this.titleOverlay.setVisible(false);
    this.modalOverlay.setVisible(false);
    this.hudRoot.setVisible(true);

    const lvl = LEVELS[safeIdx];
    this.levelTitleText.setText(`L${safeIdx + 1} · ${lvl.name.toUpperCase()}`);
    this.bottomHintText.setText(lvl.hint);
    this.showToast(`${lvl.subtitle} — Pull leaves close & weave silk!`, 2.8);
    this.applyLayout(this.scale.width, this.scale.height);
  }

  private returnToTitle(): void {
    this.screenState = 'title';
    this.modalOverlay.setVisible(false);
    this.hudRoot.setVisible(false);
    this.titleOverlay.setVisible(true);
    this.sim.reset(LEVELS[0]);
    this.rebuildSeamBadges();
  }

  private handleLevelVictory(): void {
    this.audio.playVictory();
    const antsBonus = this.sim.antsRemaining * 25;
    const timeBonus = Math.round(this.sim.monsoonTimeLeft * 10);
    const levelScore = 500 + antsBonus + timeBonus;
    this.score += levelScore;

    // Persist progression
    const nextUnlocked = Math.min(LEVELS.length - 1, Math.max(this.saveData.unlockedLevel, this.currentLevelIndex + 1));
    this.saveData.unlockedLevel = nextUnlocked;
    this.saveData.bestScores[this.currentLevelIndex] = Math.max(
      this.saveData.bestScores[this.currentLevelIndex] ?? 0,
      levelScore,
    );
    if (!this.saveData.completedLevels.includes(this.currentLevelIndex)) {
      this.saveData.completedLevels.push(this.currentLevelIndex);
    }
    void saveState('canopy_silk_truss_v1', this.saveData);

    const isFinalLevel = this.currentLevelIndex >= LEVELS.length - 1;
    this.screenState = isFinalLevel ? 'victory' : 'level_complete';
    this.modalTitle.setText(isFinalLevel ? 'CANOPY MASTERED!' : 'FORTRESS SEALED!');
    this.modalBody.setText(
      `Level ${this.currentLevelIndex + 1} · ${this.sim.level.name}\n\n` +
        `Ants Saved Bonus: +${antsBonus}\n` +
        `Monsoon Margin Bonus: +${timeBonus}\n` +
        `Total Score: ${this.score}`,
    );
    this.modalPrimaryBtn.label.setText(isFinalLevel ? 'PLAY AGAIN' : 'NEXT LEVEL');
    this.modalSecondaryBtn.label.setText(isFinalLevel ? 'TITLE' : 'REPLAY');
    this.modalOverlay.setVisible(true);
  }

  private handleLevelDefeat(reason: string): void {
    this.audio.playDefeat();
    this.lives = Math.max(0, this.lives - 1);
    this.screenState = 'gameover';
    this.modalTitle.setText('CANOPY FLOODED');
    this.modalBody.setText(
      `${reason}\n\nTip: Triangulate chains to branches\nso gusts cannot tear them loose!`,
    );
    this.modalPrimaryBtn.label.setText('TRY AGAIN');
    this.modalSecondaryBtn.label.setText('TITLE');
    this.modalOverlay.setVisible(true);
  }

  private showToast(msg: string, duration = 2.0): void {
    this.toastText.setText(msg).setVisible(true);
    this.toastTimer = duration;
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);

    this.pollGamepad(dt);

    // Keep canopy gently alive on title screen too
    if (this.screenState === 'title') {
      this.sim.step(dt);
      // Keep title screen dry & calm
      this.sim.monsoonTimeLeft = this.sim.level.monsoonSeconds;
      this.sim.monsoonActive = false;
    } else if (this.screenState === 'playing') {
      this.sim.step(dt);
      if (this.sim.monsoonActive) {
        this.audio.playRainPatter();
      }
    }

    this.canopyRenderer.render(
      this.sim,
      dt,
      {
        active: this.dragActive,
        fromNodeId: this.dragFromNodeId,
        pointerX: this.dragPointerX,
        pointerY: this.dragPointerY,
        snapNodeId: this.dragSnapNodeId,
        valid: this.dragValid,
        cost: this.dragCost,
      },
      this.hoveredChainId,
    );

    this.updateFloatingWorldUi(dt);
    this.updateHud();
  }

  private updateFloatingWorldUi(dt: number): void {
    // Drag cost badge
    if (this.dragActive && this.dragFromNodeId) {
      const from = this.sim.nodes.get(this.dragFromNodeId);
      const snap = this.dragSnapNodeId ? this.sim.nodes.get(this.dragSnapNodeId) : null;
      const tx = snap ? snap.x : this.dragPointerX;
      const ty = snap ? snap.y : this.dragPointerY;
      if (from) {
        const mx = (from.x + tx) * 0.5;
        const my = (from.y + ty) * 0.5;
        const text = this.dragValid
          ? `${this.dragCost} ANTS`
          : this.dragReason || `${this.dragCost} ANTS`;
        this.dragBadge
          .setPosition(mx, my)
          .setText(text)
          .setColor(this.dragValid ? '#bef264' : '#fda4af')
          .setVisible(true);
      }
    } else {
      this.dragBadge.setVisible(false);
    }

    // Seam clickable WEAVE SILK badges
    for (const seam of this.sim.seams) {
      const badge = this.seamBadges.get(seam.def.id);
      if (!badge) continue;
      if (this.screenState === 'playing' && seam.readyToSeal && !seam.sealed) {
        const nA = this.sim.nodes.get(seam.def.nodeA);
        const nB = this.sim.nodes.get(seam.def.nodeB);
        if (nA && nB) {
          const bob = Math.sin(this.sim.elapsed * 6) * 4;
          badge.setPosition((nA.x + nB.x) * 0.5, (nA.y + nB.y) * 0.5 - 32 + bob).setVisible(true);
        }
      } else {
        badge.setVisible(false);
      }
    }

    // Toast fade
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastText.setVisible(false);
      }
    }
  }

  private updateHud(): void {
    if (this.screenState !== 'playing') return;

    const sealed = this.sim.seams.filter((s) => s.sealed).length;
    const total = this.sim.seams.length;
    const ready = this.sim.seams.filter((s) => s.readyToSeal && !s.sealed).length;

    this.antCountText.setText(`ANTS ${this.sim.antsRemaining}/${this.sim.level.antBudget}`);
    this.seamProgressText.setText(`SEAMS ${sealed}/${total}`);

    if (this.sim.proofActive) {
      this.monsoonTimerText
        .setText(`HOLD FAST ${this.sim.proofTimeLeft.toFixed(1)}s`)
        .setColor('#7ef9ff');
    } else if (this.sim.monsoonActive) {
      this.monsoonTimerText
        .setText(`MONSOON! ${Math.ceil(this.sim.delugeTimeLeft)}s`)
        .setColor('#fb7185');
    } else {
      const secs = Math.ceil(this.sim.monsoonTimeLeft);
      this.monsoonTimerText
        .setText(`MONSOON IN ${secs}s`)
        .setColor(secs <= 12 ? '#fb923c' : '#fde047');
    }

    const dirArrow = this.sim.windForceX >= 0 ? '→' : '←';
    const gustLabel =
      this.sim.gustIntensity > 0.65
        ? 'STRONG GUST'
        : this.sim.gustIntensity > 0.25
          ? 'BREEZE'
          : 'CALM';
    this.windForecastText.setText(`WIND ${dirArrow} ${gustLabel}`);

    // Illuminate WEAVE SILK button when a seam is ready!
    this.btnWeave.enabled = ready > 0;
    if (ready > 0) {
      const pulse = Math.sin(this.sim.elapsed * 8) > 0 ? 0x0f766e : 0x14b8a6;
      this.redrawButton(this.btnWeave, false, pulse);
      this.btnWeave.label.setText(ready > 1 ? `WEAVE (${ready})` : 'WEAVE SILK');
    } else {
      this.redrawButton(this.btnWeave, false, 0x163828);
      this.btnWeave.label.setText('WEAVE SILK');
    }

    this.btnStorm.enabled = !this.sim.monsoonActive;
    this.redrawButton(this.btnStorm, false);
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const ax = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
    const ay = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
    if (ax !== 0 || ay !== 0) {
      this.gpCursor.active = true;
      this.gpCursor.x = Phaser.Math.Clamp(this.gpCursor.x + ax * 480 * dt, 40, WORLD_WIDTH - 40);
      this.gpCursor.y = Phaser.Math.Clamp(this.gpCursor.y + ay * 480 * dt, 60, WORLD_HEIGHT - 60);
    }

    const aDown = Boolean(pad.buttons[0]?.pressed);
    const bDown = Boolean(pad.buttons[1]?.pressed);
    const xDown = Boolean(pad.buttons[2]?.pressed);

    if (aDown && !this.gpPrevButtons.a) {
      this.audio.unlockAndStartBgm();
      if (this.screenState === 'title') {
        this.startLevel(0);
      } else if (this.screenState === 'level_complete') {
        this.startLevel(this.currentLevelIndex + 1);
      } else if (this.screenState === 'gameover') {
        this.startLevel(this.currentLevelIndex);
      } else if (this.screenState === 'playing') {
        const hit = this.findNodeAt(this.gpCursor.x, this.gpCursor.y, 48);
        if (hit && !this.dragActive) {
          this.dragActive = true;
          this.dragFromNodeId = hit;
        } else if (hit && this.dragActive && this.dragFromNodeId) {
          const created = this.sim.addChain(this.dragFromNodeId, hit);
          if (created) this.audio.playAntLink(created.antCount);
          this.dragActive = false;
          this.dragFromNodeId = null;
        }
      }
    }

    if (xDown && !this.gpPrevButtons.x && this.screenState === 'playing') {
      this.sim.weaveAllReadySeams();
    }
    if (bDown && !this.gpPrevButtons.b && this.screenState === 'playing') {
      if (this.sim.undoLastChain()) this.audio.playAntRelease();
    }

    this.gpPrevButtons = { a: aDown, b: bDown, x: xDown };
  }

  private applyLayout(viewW: number, viewH: number): void {
    if (!viewW || !viewH) return;
    const cam = this.cameras.main;
    if (!cam) return;

    // Fit 1280x720 virtual canopy cleanly inside any viewport
    const scaleX = viewW / WORLD_WIDTH;
    const scaleY = viewH / WORLD_HEIGHT;
    this.worldScale = Math.min(scaleX, scaleY);
    this.worldOffsetX = (viewW - WORLD_WIDTH * this.worldScale) * 0.5;
    this.worldOffsetY = (viewH - WORLD_HEIGHT * this.worldScale) * 0.5;

    cam.setZoom(this.worldScale);
    cam.centerOn(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5);

    // Cover full viewport with sunlit canopy background (no letterboxing)
    if (this.bgImage && this.bgImage.texture) {
      const bgW = this.bgImage.width || 2048;
      const bgH = this.bgImage.height || 1024;
      const coverScale = Math.max(viewW / (bgW * this.worldScale), viewH / (bgH * this.worldScale));
      this.bgImage.setPosition(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5).setScale(coverScale * 1.02);
    }

    // Screen-space HUD positioning in camera-unscaled coordinates
    const margin = Math.max(12, Math.min(20, viewW * 0.018));
    const compact = viewW < 900 || viewH < 460;
    const hudScale = compact ? Math.max(0.76, Math.min(0.92, viewW / 960)) : 1;

    // With Phaser camera zoom Z centered on viewport center (viewW/2, viewH/2),
    // a scrollFactor(0) object at (hx, hy) renders at screen ((hx - viewW/2)*Z + viewW/2).
    const sx = (px: number) => viewW * 0.5 + (px - viewW * 0.5) / this.worldScale;
    const sy = (py: number) => viewH * 0.5 + (py - viewH * 0.5) / this.worldScale;
    const invZ = 1 / this.worldScale;

    // Top-left panel (clear of host mobile menu)
    const tlX = sx(margin);
    const tlY = sy(margin);
    const tlW = 248 * hudScale * invZ;
    const tlH = 66 * hudScale * invZ;

    this.topLeftBg.clear();
    this.topLeftBg.fillStyle(0x0b2619, 0.84);
    this.topLeftBg.fillRoundedRect(tlX, tlY, tlW, tlH, 12 * invZ);
    this.topLeftBg.lineStyle(2 * invZ, 0x6ee7b7, 0.75);
    this.topLeftBg.strokeRoundedRect(tlX, tlY, tlW, tlH, 12 * invZ);

    this.levelTitleText.setPosition(tlX + 12 * hudScale * invZ, tlY + 8 * hudScale * invZ).setScale(hudScale * invZ);
    this.antCountText.setPosition(tlX + 12 * hudScale * invZ, tlY + 37 * hudScale * invZ).setScale(hudScale * invZ);
    this.seamProgressText.setPosition(tlX + 132 * hudScale * invZ, tlY + 37 * hudScale * invZ).setScale(hudScale * invZ);

    // Top-center monsoon & wind panel
    const tcW = 224 * hudScale * invZ;
    const tcH = 56 * hudScale * invZ;
    const tcX = sx(viewW * 0.5) - tcW * 0.5;
    const tcY = sy(margin);

    this.topCenterBg.clear();
    this.topCenterBg.fillStyle(0x0b2619, 0.84);
    this.topCenterBg.fillRoundedRect(tcX, tcY, tcW, tcH, 12 * invZ);
    this.topCenterBg.lineStyle(2 * invZ, 0xfbbf24, 0.8);
    this.topCenterBg.strokeRoundedRect(tcX, tcY, tcW, tcH, 12 * invZ);

    this.monsoonTimerText.setPosition(sx(viewW * 0.5), tcY + 8 * hudScale * invZ).setScale(hudScale * invZ);
    this.windForecastText.setPosition(sx(viewW * 0.5), tcY + 31 * hudScale * invZ).setScale(hudScale * invZ);

    // Top-right buttons
    const btnGap = 8 * hudScale;
    const rightEdge = viewW - margin;
    const btnY = sy(margin + 22 * hudScale);
    const muteCenter = rightEdge - 42 * hudScale;
    const resetCenter = muteCenter - (42 + 39) * hudScale - btnGap;
    const undoCenter = resetCenter - (39 + 37) * hudScale - btnGap;

    this.btnMute.container.setPosition(sx(muteCenter), btnY).setScale(hudScale * invZ);
    this.btnReset.container.setPosition(sx(resetCenter), btnY).setScale(hudScale * invZ);
    this.btnUndo.container.setPosition(sx(undoCenter), btnY).setScale(hudScale * invZ);

    // Bottom-left hint bar (sized dynamically to text width with safe max width)
    const maxHintScreenW = Math.max(0, viewW - 300 * hudScale - margin * 3);
    const bhY = sy(viewH - margin - 42 * hudScale);
    const bhH = 40 * hudScale * invZ;
    const bhX = sx(margin);

    this.bottomHintBg.clear();
    if (maxHintScreenW > 220 * hudScale) {
      this.bottomHintText.setScale(hudScale * invZ);
      const rawTextScreenW = this.bottomHintText.width * hudScale + 26 * hudScale;
      const boxScreenW = Math.min(maxHintScreenW, rawTextScreenW);
      if (rawTextScreenW > maxHintScreenW) {
        const shrink = (maxHintScreenW - 24 * hudScale) / Math.max(1, this.bottomHintText.width);
        this.bottomHintText.setScale(shrink * invZ);
      }
      const bhW = boxScreenW * invZ;
      this.bottomHintBg.fillStyle(0x0b2619, 0.82);
      this.bottomHintBg.fillRoundedRect(bhX, bhY, bhW, bhH, 10 * invZ);
      this.bottomHintBg.lineStyle(1.5 * invZ, 0x86efac, 0.55);
      this.bottomHintBg.strokeRoundedRect(bhX, bhY, bhW, bhH, 10 * invZ);
      this.bottomHintText
        .setPosition(bhX + 12 * hudScale * invZ, bhY + 11 * hudScale * invZ)
        .setVisible(true);
    } else {
      this.bottomHintText.setVisible(false);
    }

    // Bottom-right WEAVE SILK & STORM buttons
    const brY = sy(viewH - margin - 24 * hudScale);
    const weaveCenter = rightEdge - 77 * hudScale;
    const stormCenter = weaveCenter - (77 + 46) * hudScale - btnGap;
    this.btnWeave.container.setPosition(sx(weaveCenter), brY).setScale(hudScale * invZ);
    this.btnStorm.container.setPosition(sx(stormCenter), brY).setScale(hudScale * invZ);

    // Toast below top-center
    this.toastText.setPosition(sx(viewW * 0.5), sy(margin + 64 * hudScale)).setScale(hudScale * invZ);

    // Center title & modal overlays
    const overlayScale = Math.min(1, (viewW * 0.9) / 560, (viewH * 0.88) / 340) * invZ;
    this.titleOverlay.setPosition(sx(viewW * 0.5), sy(viewH * 0.5)).setScale(overlayScale);
    this.modalOverlay.setPosition(sx(viewW * 0.5), sy(viewH * 0.5)).setScale(overlayScale);
  }

  private screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
    return {
      x: (screenX - this.worldOffsetX) / this.worldScale,
      y: (screenY - this.worldOffsetY) / this.worldScale,
    };
  }

  private findNodeAt(wx: number, wy: number, radius: number, excludeId?: string): string | null {
    let bestId: string | null = null;
    let bestDist = radius;
    for (const node of this.sim.nodes.values()) {
      if (node.id === excludeId) continue;
      const d = Math.hypot(node.x - wx, node.y - wy);
      if (d < bestDist) {
        bestDist = d;
        bestId = node.id;
      }
    }
    return bestId;
  }

  private findChainAt(wx: number, wy: number, threshold: number): string | null {
    let bestId: string | null = null;
    let bestDist = threshold;
    for (const chain of this.sim.chains) {
      if (chain.snapped) continue;
      for (let i = 0; i < chain.points.length - 1; i++) {
        const p0 = chain.points[i];
        const p1 = chain.points[i + 1];
        const d = this.distToSegment(wx, wy, p0.x, p0.y, p1.x, p1.y);
        if (d < bestDist) {
          bestDist = d;
          bestId = chain.id;
        }
      }
    }
    return bestId;
  }

  private distToSegment(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) return Math.hypot(px - x1, py - y1);
    const t = Phaser.Math.Clamp(((px - x1) * dx + (py - y1) * dy) / len2, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  private getStateSnapshot(): GameStateSnapshot {
    const sealed = this.sim.seams.filter((s) => s.sealed).length;
    const ready = this.sim.seams.filter((s) => s.readyToSeal && !s.sealed).length;
    return {
      screen: this.screenState,
      score: this.score,
      lives: this.lives,
      levelIndex: this.currentLevelIndex,
      levelName: this.sim.level.name,
      antsRemaining: this.sim.antsRemaining,
      antsTotal: this.sim.level.antBudget,
      chainsCount: this.sim.chains.filter((c) => !c.snapped).length,
      seamsSealed: sealed,
      seamsTotal: this.sim.seams.length,
      seamsReady: ready,
      monsoonTimeLeft: Number(this.sim.monsoonTimeLeft.toFixed(2)),
      monsoonActive: this.sim.monsoonActive,
      proofTimeLeft: Number(this.sim.proofTimeLeft.toFixed(2)),
      maxTension: Number(this.sim.maxTension.toFixed(2)),
      windForceX: Number(this.sim.windForceX.toFixed(1)),
      player: { x: Math.round(this.gpCursor.x), y: Math.round(this.gpCursor.y) },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          self.sim.step(1 / 60);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startLevel(index: number): void {
        self.startLevel(index);
      },
      linkNodes(nodeA: string, nodeB: string): boolean {
        const created = self.sim.addChain(nodeA, nodeB);
        if (created) self.audio.playAntLink(created.antCount);
        return Boolean(created);
      },
      weaveReadySeams(): number {
        return self.sim.weaveAllReadySeams();
      },
    };
  }
}
