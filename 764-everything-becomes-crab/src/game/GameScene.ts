import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LINEAGES, LINEAGE_BY_ID, SOLUTIONS, SOLUTION_ORDER, WAVES } from './data';
import { generateVectorTextures } from './vectorArt';
import { TreePanel } from './TreePanel';
import { labAudio } from './audio';
import type {
  GameScreen,
  GameStateSnapshot,
  LineageDef,
  SaveData,
  SolutionId,
  TokenKind,
} from '../types';

interface GateSlotState {
  pressure: SolutionId | null;
  kit: SolutionId | null;
}

interface LaneRuntime {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
  gateX: number;
  gateY: number;
  pressureSlotRect: Phaser.Geom.Rectangle;
  kitSlotRect: Phaser.Geom.Rectangle;
  pod: {
    lineage: LineageDef;
    progress: number; // 0..1 along belt
    resolving: boolean;
  } | null;
  slots: GateSlotState;
  flashTimer: number;
  flashColor: number;
  respawnDelay: number;
  pendingRespawn: LineageDef | null;
  // Display objects
  podContainer: Phaser.GameObjects.Container;
  podBg: Phaser.GameObjects.Graphics;
  podIcon: Phaser.GameObjects.Image;
  podName: Phaser.GameObjects.Text;
  podClade: Phaser.GameObjects.Text;
  podClue: Phaser.GameObjects.Text;
  gatePressureIcon: Phaser.GameObjects.Image;
  gateKitIcon: Phaser.GameObjects.Image;
  gatePressureLbl: Phaser.GameObjects.Text;
  gateKitLbl: Phaser.GameObjects.Text;
  gateLabel: Phaser.GameObjects.Text;
}

interface TrayCard {
  kind: TokenKind;
  solutionId: SolutionId;
  rect: Phaser.Geom.Rectangle;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  icon: Phaser.GameObjects.Image;
  title: Phaser.GameObjects.Text;
  sub: Phaser.GameObjects.Text;
}

interface DragState {
  kind: TokenKind;
  solutionId: SolutionId;
  x: number;
  y: number;
  ghost: Phaser.GameObjects.Container;
}

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestAccuracy: 0,
  completedRuns: 0,
};

export class GameScene extends Phaser.Scene {
  private screen: GameScreen = 'title';
  private score = 0;
  private highScore = 0;
  private bestAccuracy = 0;
  private completedRuns = 0;
  private waveIndex = 0;
  private extinctions = 0;
  private streak = 0;
  private paused = false;

  private settledIds: Set<string> = new Set();
  private waveQueue: LineageDef[] = [];
  private beltOffset = 0;
  private tickAccum = 0;
  private demoOffset = 0;

  private lanes: LaneRuntime[] = [];
  private trayCards: TrayCard[] = [];
  private selectedCard: { kind: TokenKind; solutionId: SolutionId } | null = null;
  private dragState: DragState | null = null;

  // Layout bounds
  private playArea = { x: 16, y: 64, w: 840, h: 640 };
  private conveyorArea = { x: 16, y: 64, w: 840, h: 360 };
  private trayArea = { x: 16, y: 440, w: 840, h: 250 };
  private treeArea = { x: 876, y: 64, w: 388, h: 640 };

  // Layers
  private bgGfx!: Phaser.GameObjects.Graphics;
  private conveyorGfx!: Phaser.GameObjects.Graphics;
  private trayGfx!: Phaser.GameObjects.Graphics;
  private hudGfx!: Phaser.GameObjects.Graphics;
  private treePanel!: TreePanel;

  // HUD text
  private waveBadgeText!: Phaser.GameObjects.Text;
  private settledText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;
  private trayLeftHeader!: Phaser.GameObjects.Text;
  private trayRightHeader!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteBtnZone!: Phaser.GameObjects.Zone;

  // Overlays
  private titleContainer!: Phaser.GameObjects.Container;
  private modalContainer!: Phaser.GameObjects.Container;
  private demoSprites: Phaser.GameObjects.Image[] = [];

  private resizeHandler?: () => void;

  constructor() {
    super('GameScene');
  }

  create(): void {
    // Reset per-run state cleanly
    this.screen = 'title';
    this.score = 0;
    this.waveIndex = 0;
    this.extinctions = 0;
    this.streak = 0;
    this.paused = false;
    this.settledIds.clear();
    this.waveQueue = [];
    this.lanes = [];
    this.trayCards = [];
    this.selectedCard = null;
    this.dragState = null;

    generateVectorTextures(this);
    void labAudio.init();
    void this.hydrateSave();

    // Base graphics layers
    this.bgGfx = this.add.graphics().setDepth(0);
    this.conveyorGfx = this.add.graphics().setDepth(5);
    this.trayGfx = this.add.graphics().setDepth(10);
    this.hudGfx = this.add.graphics().setDepth(30);

    // Phylogenetic tree side panel
    this.treePanel = new TreePanel(this);

    // HUD elements
    this.waveBadgeText = this.add
      .text(0, 0, 'WAVE 1/5 · CARCINIZATION LAB', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#F5EFE2',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5)
      .setDepth(35);

    this.settledText = this.add
      .text(0, 0, 'SETTLED 0/16', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#1F2A36',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(35);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#1F2A36',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(35);

    this.streakText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#E05A47',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(35);

    this.instructionText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#3B4B59',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(15);

    this.trayLeftHeader = this.add
      .text(0, 0, '1. SELECTION PRESSURES', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#2C3A47',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5)
      .setDepth(15);

    this.trayRightHeader = this.add
      .text(0, 0, '2. CONVERGENT TRAIT KITS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#2C3A47',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5)
      .setDepth(15);

    // Mute button
    this.muteBtnBg = this.add.graphics().setDepth(34);
    this.muteBtnText = this.add
      .text(0, 0, 'SOUND ON', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#F5EFE2',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(36);
    this.muteBtnZone = this.add
      .zone(0, 0, 96, 36)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .setDepth(37);
    this.muteBtnZone.on('pointerdown', () => {
      const muted = labAudio.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTED' : 'SOUND ON');
      if (!muted) labAudio.play('ui');
    });

    // Animated demo badges for the title screen conveyor
    this.demoSprites = SOLUTION_ORDER.map((id) =>
      this.add.image(-100, -100, `badge_${id}`).setDisplaySize(54, 54).setDepth(8).setVisible(true),
    );

    // Overlays
    this.titleContainer = this.add.container(0, 0).setDepth(60);
    this.modalContainer = this.add.container(0, 0).setDepth(70).setVisible(false);

    this.setupGlobalPointerHandlers();
    this.setupKeyboard();
    this.registerWindowHandle();

    this.resizeHandler = () => this.layoutAll();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
    });

    this.layoutAll();
    this.buildTitleOverlay();
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<SaveData>('ebc_save_v1', DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      this.highScore = Number.isFinite(raw.highScore) ? raw.highScore : 0;
      this.bestAccuracy = Number.isFinite(raw.bestAccuracy) ? raw.bestAccuracy : 0;
      this.completedRuns = Number.isFinite(raw.completedRuns) ? raw.completedRuns : 0;
    }
  }

  private persistSave(): void {
    const accuracy =
      this.settledIds.size + this.extinctions > 0
        ? Math.round((this.settledIds.size / (this.settledIds.size + this.extinctions)) * 100)
        : 100;
    this.highScore = Math.max(this.highScore, this.score);
    this.bestAccuracy = Math.max(this.bestAccuracy, accuracy);
    void saveState<SaveData>('ebc_save_v1', {
      schemaVersion: 1,
      highScore: this.highScore,
      bestAccuracy: this.bestAccuracy,
      completedRuns: this.completedRuns,
    });
  }

  private setupKeyboard(): void {
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.screen === 'title') this.startNewRun();
      else if (this.screen === 'wave_clear') this.advanceToNextWave();
      else if (this.screen === 'victory') this.startNewRun();
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'title') this.startNewRun();
      else if (this.screen === 'wave_clear') this.advanceToNextWave();
      else if (this.screen === 'victory') this.startNewRun();
    });
    this.input.keyboard?.on('keydown-M', () => {
      const muted = labAudio.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTED' : 'SOUND ON');
    });
  }

  private setupGlobalPointerHandlers(): void {
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.dragState) return;
      this.dragState.x = p.x;
      this.dragState.y = p.y;
      this.dragState.ghost.setPosition(p.x, p.y);
    });

    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (!this.dragState) return;
      const { kind, solutionId, ghost } = this.dragState;
      this.dragState = null;
      ghost.destroy();

      // Check if released over any active gate (generous drop hit box)
      const hitLane = this.findGateAtPoint(p.x, p.y, kind);
      if (hitLane !== null) {
        this.selectedCard = null;
        this.applyTokenToGate(hitLane, kind, solutionId);
      } else {
        // Keep it selected if it was just a quick tap on the card itself
        const tappedCard = this.trayCards.find(
          (c) => c.kind === kind && c.solutionId === solutionId && c.rect.contains(p.x, p.y),
        );
        if (tappedCard) {
          this.selectedCard = { kind, solutionId };
        }
      }
      this.redrawTrayCards();
    });

    // Clicking directly on a gate while a card is selected slots it!
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      labAudio.unlockAndStartBgm();
      if (this.screen !== 'playing' || !this.selectedCard) return;
      // Don't intercept if clicking a tray card
      if (this.trayCards.some((c) => c.rect.contains(p.x, p.y))) return;

      const hitLane = this.findGateAtPoint(p.x, p.y, this.selectedCard.kind);
      if (hitLane !== null) {
        const { kind, solutionId } = this.selectedCard;
        this.selectedCard = null;
        this.applyTokenToGate(hitLane, kind, solutionId);
        this.redrawTrayCards();
      }
    });
  }

  private findGateAtPoint(px: number, py: number, kind: TokenKind): number | null {
    for (const lane of this.lanes) {
      // Generous hit area covering the entire gate + pod region
      const pad = 34;
      const slotRect = kind === 'pressure' ? lane.pressureSlotRect : lane.kitSlotRect;
      const expandedSlot = new Phaser.Geom.Rectangle(
        slotRect.x - pad,
        slotRect.y - pad,
        slotRect.width + pad * 2,
        slotRect.height + pad * 2,
      );
      if (expandedSlot.contains(px, py)) return lane.index;

      // Also allow dropping anywhere on that lane's conveyor gate zone
      const laneGateZone = new Phaser.Geom.Rectangle(
        lane.x + lane.w * 0.12,
        lane.y - 16,
        lane.w * 0.78,
        lane.h + 32,
      );
      if (laneGateZone.contains(px, py)) return lane.index;
    }
    return null;
  }

  public startNewRun(): void {
    labAudio.unlockAndStartBgm();
    labAudio.play('ui');
    this.screen = 'playing';
    this.score = 0;
    this.waveIndex = 0;
    this.extinctions = 0;
    this.streak = 0;
    this.settledIds.clear();
    this.selectedCard = null;
    this.titleContainer.setVisible(false);
    this.modalContainer.setVisible(false);
    this.demoSprites.forEach((s) => s.setVisible(false));
    this.treePanel.setSettled(this.settledIds);
    this.startWave(0);
  }

  private startWave(index: number): void {
    this.waveIndex = index;
    const wave = WAVES[index];
    this.screen = 'playing';
    this.modalContainer.setVisible(false);
    this.selectedCard = null;
    this.waveQueue = wave.lineageIds.map((id) => LINEAGE_BY_ID[id]).filter(Boolean);

    this.rebuildLanes(wave.gates);
    this.rebuildTrayCards(wave.unlockedSolutions);

    // Populate initial pods onto lanes
    for (let i = 0; i < this.lanes.length; i++) {
      const next = this.waveQueue.shift();
      if (next) {
        this.spawnPodOnLane(this.lanes[i], next, i === 0 ? 0.08 : 0.01);
      }
    }

    this.updateHudText();
    this.layoutAll();
  }

  private advanceToNextWave(): void {
    labAudio.play('ui');
    if (this.waveIndex + 1 < WAVES.length) {
      this.startWave(this.waveIndex + 1);
    } else {
      this.showVictoryOverlay();
    }
  }

  private clearLanes(): void {
    for (const lane of this.lanes) {
      lane.podContainer.destroy();
      lane.gatePressureIcon.destroy();
      lane.gateKitIcon.destroy();
      lane.gatePressureLbl.destroy();
      lane.gateKitLbl.destroy();
      lane.gateLabel.destroy();
    }
    this.lanes = [];
  }

  private rebuildLanes(count: 1 | 2): void {
    this.clearLanes();
    for (let i = 0; i < count; i++) {
      const podContainer = this.add.container(0, 0).setDepth(14).setVisible(false);
      const podBg = this.add.graphics();
      const podIcon = this.add.image(0, 0, 'icon_ancestor').setDisplaySize(32, 32);
      const podName = this.add
        .text(0, 0, '', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '15px',
          color: '#1F2A36',
          fontStyle: 'bold',
        })
        .setOrigin(0, 0.5);
      const podClade = this.add
        .text(0, 0, '', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '11px',
          color: '#6C7D8E',
        })
        .setOrigin(0, 0.5);
      const podClue = this.add
        .text(0, 0, '', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#2C3A47',
        })
        .setOrigin(0, 0.5);

      podContainer.add([podBg, podIcon, podName, podClade, podClue]);

      const gatePressureIcon = this.add.image(0, 0, 'pressure_carcinization').setDepth(16).setVisible(false);
      const gateKitIcon = this.add.image(0, 0, 'badge_carcinization').setDepth(16).setVisible(false);
      const gatePressureLbl = this.add
        .text(0, 0, 'PRESSURE', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '10px',
          color: '#C99A45',
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(16);
      const gateKitLbl = this.add
        .text(0, 0, 'TRAIT KIT', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '10px',
          color: '#5B9AA9',
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(16);
      const gateLabel = this.add
        .text(0, 0, count === 1 ? 'SORTER GATE' : `GATE ${i + 1}`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '11px',
          color: '#F5EFE2',
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(16);

      this.lanes.push({
        index: i,
        x: 0,
        y: 0,
        w: 600,
        h: 120,
        gateX: 360,
        gateY: 120,
        pressureSlotRect: new Phaser.Geom.Rectangle(0, 0, 56, 56),
        kitSlotRect: new Phaser.Geom.Rectangle(0, 0, 56, 56),
        pod: null,
        slots: { pressure: null, kit: null },
        flashTimer: 0,
        flashColor: 0xe05a47,
        respawnDelay: 0,
        pendingRespawn: null,
        podContainer,
        podBg,
        podIcon,
        podName,
        podClade,
        podClue,
        gatePressureIcon,
        gateKitIcon,
        gatePressureLbl,
        gateKitLbl,
        gateLabel,
      });
    }
  }

  private clearTrayCards(): void {
    for (const c of this.trayCards) {
      c.container.destroy();
    }
    this.trayCards = [];
  }

  private rebuildTrayCards(solutions: SolutionId[]): void {
    this.clearTrayCards();
    const kinds: TokenKind[] = ['pressure', 'kit'];

    for (const kind of kinds) {
      for (const solId of solutions) {
        const sol = SOLUTIONS[solId];
        const container = this.add.container(0, 0).setDepth(22);
        const bg = this.add.graphics();
        const iconKey = kind === 'pressure' ? `pressure_${solId}` : `badge_${solId}`;
        const icon = this.add.image(0, 0, iconKey);
        const title = this.add
          .text(0, 0, kind === 'pressure' ? sol.pressureShort : sol.kitShort, {
            fontFamily: 'ChakraPetch, sans-serif',
            fontSize: '12px',
            color: '#1F2A36',
            fontStyle: 'bold',
            align: 'center',
            wordWrap: { width: 110 },
          })
          .setOrigin(0.5, 0.5);
        const sub = this.add
          .text(0, 0, kind === 'pressure' ? sol.shortName : sol.kitTraits.split(' · ')[0], {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '10px',
            color: '#5B6C7C',
            align: 'center',
          })
          .setOrigin(0.5, 0.5);

        container.add([bg, icon, title, sub]);
        const card: TrayCard = {
          kind,
          solutionId: solId,
          rect: new Phaser.Geom.Rectangle(0, 0, 100, 74),
          container,
          bg,
          icon,
          title,
          sub,
        };
        this.trayCards.push(card);
      }
    }

    // Bind pointerdown on each card via scene input hit test in layoutTrayCards
    this.layoutTrayCards();
  }

  private startDraggingCard(card: TrayCard, px: number, py: number): void {
    if (this.screen !== 'playing') return;
    labAudio.unlockAndStartBgm();
    labAudio.play('pickup');

    const sol = SOLUTIONS[card.solutionId];
    const ghost = this.add.container(px, py).setDepth(55);
    const gBg = this.add.graphics();
    gBg.fillStyle(0x1f2a36, 0.22);
    gBg.fillRoundedRect(-54, -30, 112, 66, 12);
    gBg.fillStyle(0xfffdf7, 1);
    gBg.fillRoundedRect(-56, -34, 112, 66, 12);
    gBg.lineStyle(3, sol.colorInt, 1);
    gBg.strokeRoundedRect(-56, -34, 112, 66, 12);

    const iconKey = card.kind === 'pressure' ? `pressure_${card.solutionId}` : `badge_${card.solutionId}`;
    const gIcon = this.add.image(-30, -1, iconKey).setDisplaySize(40, 40);
    const gLbl = this.add
      .text(18, -1, card.kind === 'pressure' ? sol.pressureShort : sol.kitShort, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        color: '#1F2A36',
        fontStyle: 'bold',
        wordWrap: { width: 64 },
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    ghost.add([gBg, gIcon, gLbl]);
    ghost.setScale(1.06);

    this.dragState = {
      kind: card.kind,
      solutionId: card.solutionId,
      x: px,
      y: py,
      ghost,
    };
  }

  private spawnPodOnLane(lane: LaneRuntime, lineage: LineageDef, startProgress = 0.06): void {
    lane.pod = {
      lineage,
      progress: startProgress,
      resolving: false,
    };
    lane.slots = { pressure: null, kit: null };
    lane.gatePressureIcon.setVisible(false);
    lane.gateKitIcon.setVisible(false);
    lane.podName.setText(lineage.name.toUpperCase());
    lane.podClade.setText(lineage.clade);
    lane.podClue.setText(lineage.nicheClue);
    lane.podIcon.setTexture('icon_ancestor');
    lane.podContainer.setVisible(true).setAlpha(1).setScale(1);
    this.positionPodOnLane(lane);
  }

  public applyTokenToGate(laneIndex: number, kind: TokenKind, solutionId: SolutionId): boolean {
    const lane = this.lanes[laneIndex];
    if (!lane || !lane.pod || lane.pod.resolving) return false;

    const targetSolution = lane.pod.lineage.solutionId;

    // Mismatch check -> Extinction & Branch Reset!
    if (solutionId !== targetSolution) {
      this.triggerExtinction(lane, 'MISMATCH! LINEAGE EXTINCT');
      return false;
    }

    // Correct match for this slot!
    if (kind === 'pressure') {
      lane.slots.pressure = solutionId;
      lane.gatePressureIcon.setTexture(`pressure_${solutionId}`).setVisible(true);
      this.tweens.add({
        targets: lane.gatePressureIcon,
        scaleX: { from: lane.gatePressureIcon.scaleX * 1.4, to: lane.gatePressureIcon.scaleX },
        scaleY: { from: lane.gatePressureIcon.scaleY * 1.4, to: lane.gatePressureIcon.scaleY },
        duration: 220,
        ease: 'Back.easeOut',
      });
    } else {
      lane.slots.kit = solutionId;
      lane.gateKitIcon.setTexture(`badge_${solutionId}`).setVisible(true);
      this.tweens.add({
        targets: lane.gateKitIcon,
        scaleX: { from: lane.gateKitIcon.scaleX * 1.4, to: lane.gateKitIcon.scaleX },
        scaleY: { from: lane.gateKitIcon.scaleY * 1.4, to: lane.gateKitIcon.scaleY },
        duration: 220,
        ease: 'Back.easeOut',
      });
    }

    labAudio.play('snap');

    // Check if BOTH Pressure and Trait Kit are locked in!
    if (lane.slots.pressure === targetSolution && lane.slots.kit === targetSolution) {
      this.triggerConvergence(lane);
    }
    return true;
  }

  private triggerConvergence(lane: LaneRuntime): void {
    if (!lane.pod) return;
    lane.pod.resolving = true;
    const lineage = lane.pod.lineage;
    const sol = SOLUTIONS[lineage.solutionId];

    this.streak += 1;
    const gained = 100 + Math.min(this.streak - 1, 5) * 25;
    this.score += gained;
    this.settledIds.add(lineage.id);
    this.persistSave();

    lane.flashColor = sol.colorInt;
    lane.flashTimer = 0.45;
    labAudio.play('converge');

    const startX = lane.podContainer.x;
    const startY = lane.podContainer.y;

    // Transform pod icon into geometric convergent silhouette badge
    lane.podIcon.setTexture(`badge_${lineage.solutionId}`);
    this.spawnBurst(startX, startY, sol.colorInt, 14);
    this.spawnFloatingBanner(startX, startY - 34, `${sol.shortName.toUpperCase()}! +${gained}`, sol.colorHex);

    // Launch glowing convergent orb to its exact leaf node on the Phylogenetic Tree
    const targetPos = this.treePanel.getNodeWorldPos(lineage.id);
    const orb = this.add
      .image(startX, startY, `badge_${lineage.solutionId}`)
      .setDisplaySize(34, 34)
      .setDepth(50);

    const ctrlX = (startX + targetPos.x) * 0.5;
    const ctrlY = Math.min(startY, targetPos.y) - 65;
    const proxy = { t: 0 };

    this.tweens.add({
      targets: lane.podContainer,
      alpha: 0,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 260,
      ease: 'Quad.easeOut',
    });

    const baseScale = 36 / 128;
    const endScale = 22 / 128;
    orb.setScale(baseScale);

    this.tweens.add({
      targets: proxy,
      t: 1,
      duration: 560,
      ease: 'Cubic.easeInOut',
      onUpdate: () => {
        const u = 1 - proxy.t;
        const ox = u * u * startX + 2 * u * proxy.t * ctrlX + proxy.t * proxy.t * targetPos.x;
        const oy = u * u * startY + 2 * u * proxy.t * ctrlY + proxy.t * proxy.t * targetPos.y;
        orb.setPosition(ox, oy);
        orb.setScale(baseScale + (endScale - baseScale) * proxy.t);
      },
      onComplete: () => {
        orb.destroy();
        this.treePanel.markSettledAnimated(lineage.id);
        this.spawnBurst(targetPos.x, targetPos.y, sol.colorInt, 8);
      },
    });

    // Clear lane and schedule next lineage
    lane.pod = null;
    lane.slots = { pressure: null, kit: null };
    lane.gatePressureIcon.setVisible(false);
    lane.gateKitIcon.setVisible(false);

    const next = this.waveQueue.shift() ?? null;
    if (next) {
      lane.pendingRespawn = next;
      lane.respawnDelay = 0.45;
    }

    this.updateHudText();
    this.checkWaveCompletion();
  }

  private triggerExtinction(lane: LaneRuntime, reason: string): void {
    if (!lane.pod) return;
    const lineage = lane.pod.lineage;
    lane.pod.resolving = true;
    this.extinctions += 1;
    this.streak = 0;

    lane.flashColor = 0xc93a2b;
    lane.flashTimer = 0.55;
    labAudio.play('extinct');

    const px = lane.podContainer.x;
    const py = lane.podContainer.y;

    // Fossilize poof animation
    const fossil = this.add.image(px, py, 'icon_fossil').setDisplaySize(44, 44).setDepth(45);
    this.tweens.add({
      targets: fossil,
      y: py - 34,
      angle: 28,
      alpha: 0,
      scaleX: 1.35,
      scaleY: 1.35,
      duration: 650,
      ease: 'Quad.easeOut',
      onComplete: () => fossil.destroy(),
    });

    this.spawnBurst(px, py, 0x9b8b76, 10);
    this.spawnFloatingBanner(px, py - 32, reason, '#B83326');

    // Subtle camera micro-shake
    this.cameras.main.shake(140, 0.004);

    // Reset that exact branch so the player retries it!
    lane.podContainer.setVisible(false);
    lane.pod = null;
    lane.slots = { pressure: null, kit: null };
    lane.gatePressureIcon.setVisible(false);
    lane.gateKitIcon.setVisible(false);
    lane.pendingRespawn = lineage;
    lane.respawnDelay = 0.55;

    this.updateHudText();
  }

  private checkWaveCompletion(): void {
    const anyActive = this.lanes.some((l) => l.pod !== null || l.pendingRespawn !== null);
    if (!anyActive && this.waveQueue.length === 0) {
      labAudio.play('wave');
      if (this.waveIndex + 1 < WAVES.length) {
        this.time.delayedCall(620, () => {
          if (this.screen === 'playing') this.showWaveClearOverlay();
        });
      } else {
        this.completedRuns += 1;
        this.persistSave();
        this.time.delayedCall(680, () => {
          if (this.screen === 'playing') this.showVictoryOverlay();
        });
      }
    }
  }

  private spawnBurst(x: number, y: number, colorInt: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const dist = 24 + Math.random() * 34;
      const dot = this.add
        .image(x, y, 'particle_dot')
        .setTint(colorInt)
        .setDisplaySize(7 + Math.random() * 5, 7 + Math.random() * 5)
        .setDepth(48);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(a) * dist,
        y: y + Math.sin(a) * dist,
        alpha: 0,
        scaleX: 0.2,
        scaleY: 0.2,
        duration: 360 + Math.random() * 180,
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnFloatingBanner(x: number, y: number, text: string, colorHex: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: colorHex,
        fontStyle: 'bold',
        stroke: '#FFFDF7',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(52);
    this.tweens.add({
      targets: t,
      y: y - 30,
      alpha: 0,
      duration: 900,
      ease: 'Quad.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.beltOffset = (this.beltOffset + dt * 42) % 32;

    if (this.screen === 'title') {
      this.demoOffset = (this.demoOffset + dt * 0.14) % 1;
      const cy = this.conveyorArea.y + this.conveyorArea.h * 0.52;
      this.demoSprites.forEach((spr, idx) => {
        const p = (this.demoOffset + idx / this.demoSprites.length) % 1;
        spr.setPosition(this.conveyorArea.x + 28 + p * (this.conveyorArea.w - 56), cy);
        spr.setVisible(true);
      });
      this.redrawConveyors();
      return;
    }

    if (this.screen !== 'playing') {
      this.redrawConveyors();
      return;
    }

    const wave = WAVES[this.waveIndex];
    this.tickAccum += dt;
    if (this.tickAccum >= 1.15) {
      this.tickAccum = 0;
      if (this.lanes.some((l) => l.pod !== null)) {
        labAudio.play('tick', { volume: 0.16 });
      }
    }

    for (const lane of this.lanes) {
      if (lane.flashTimer > 0) {
        lane.flashTimer = Math.max(0, lane.flashTimer - dt);
      }

      if (!lane.pod && lane.pendingRespawn) {
        lane.respawnDelay -= dt;
        if (lane.respawnDelay <= 0) {
          const lin = lane.pendingRespawn;
          lane.pendingRespawn = null;
          this.spawnPodOnLane(lane, lin, 0.06);
        }
      }

      if (lane.pod && !lane.pod.resolving) {
        // Gentle slowdown inside the Sorter Gate inspection zone (0.34..0.72)
        const inGate = lane.pod.progress >= 0.34 && lane.pod.progress <= 0.72;
        const speedMult = inGate ? 0.45 : 1.0;
        lane.pod.progress += wave.beltSpeed * speedMult * dt;

        if (lane.pod.progress >= 0.92) {
          this.triggerExtinction(lane, 'UNSORTED! LINEAGE EXTINCT');
        } else {
          this.positionPodOnLane(lane);
        }
      }
    }

    this.redrawConveyors();
  }

  private positionPodOnLane(lane: LaneRuntime): void {
    if (!lane.pod) return;
    const compact = this.scale.height < 460;
    const podW = Math.min(208, Math.max(144, lane.w * 0.28));
    const podH = compact ? 54 : 68;
    const trackStart = lane.x + podW * 0.5 + 14;
    const trackEnd = lane.x + lane.w - podW * 0.5 - 24;
    const px = trackStart + lane.pod.progress * (trackEnd - trackStart);
    const py = lane.y + lane.h * 0.62;

    lane.podContainer.setPosition(px, py);

    // Redraw pod frame with subtle urgency bar
    const urgency = Math.max(0, Math.min(1, lane.pod.progress / 0.92));
    const barColor = urgency > 0.74 ? 0xd9483b : urgency > 0.48 ? 0xd99b26 : 0x2e9e6b;

    lane.podBg.clear();
    // Shadow
    lane.podBg.fillStyle(0x1b2632, 0.2);
    lane.podBg.fillRoundedRect(-podW / 2 + 2, -podH / 2 + 4, podW, podH, 10);
    // Archival card body
    lane.podBg.fillStyle(0xfffdf7, 1);
    lane.podBg.fillRoundedRect(-podW / 2, -podH / 2, podW, podH, 10);
    lane.podBg.lineStyle(2.5, urgency > 0.74 ? 0xd9483b : 0x2c3a47, 1);
    lane.podBg.strokeRoundedRect(-podW / 2, -podH / 2, podW, podH, 10);

    // Bottom progress bar
    const barW = podW - 16;
    lane.podBg.fillStyle(0xe5dec9, 1);
    lane.podBg.fillRoundedRect(-barW / 2, podH / 2 - 8, barW, 4, 2);
    lane.podBg.fillStyle(barColor, 1);
    lane.podBg.fillRoundedRect(-barW / 2, podH / 2 - 8, barW * (1 - urgency), 4, 2);

    const iconSize = compact ? 26 : 34;
    lane.podIcon.setPosition(-podW / 2 + iconSize * 0.65 + 6, -4).setDisplaySize(iconSize, iconSize);
    const textX = -podW / 2 + iconSize + 18;
    const maxTextW = podW - iconSize - 24;
    lane.podName
      .setFontSize(compact ? '12px' : '14px')
      .setPosition(textX, -podH * 0.22);
    lane.podClade
      .setFontSize(compact ? '9px' : '10px')
      .setPosition(textX, -podH * 0.01);
    lane.podClue
      .setFontSize(compact ? '9px' : '11px')
      .setWordWrapWidth(maxTextW)
      .setPosition(textX, podH * 0.2);
  }

  private updateHudText(): void {
    const wave = WAVES[this.waveIndex];
    this.waveBadgeText.setText(`WAVE ${wave.wave}/${WAVES.length} · ${wave.title.toUpperCase()}`);
    this.settledText.setText(`SETTLED ${this.settledIds.size}/${LINEAGES.length}`);
    this.scoreText.setText(`SCORE ${this.score}`);
    this.streakText.setText(this.streak >= 2 ? `STREAK ×${this.streak}` : '');
    this.instructionText.setText(wave.subtitle);
  }

  private layoutAll(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460 || w < 860;

    const pad = compact ? 10 : 16;
    const hudH = compact ? 38 : 48;
    const topY = pad + hudH + (compact ? 6 : 10);
    const availH = h - topY - pad;

    // Right side Tree Panel (~29% width, clamped)
    const treeW = Math.round(Phaser.Math.Clamp(w * 0.29, 200, 340));
    const playW = w - treeW - pad * 3;

    this.playArea = { x: pad, y: topY, w: playW, h: availH };
    this.treeArea = { x: pad * 2 + playW, y: topY, w: treeW, h: availH };

    const conveyorH = Math.round(availH * (compact ? 0.56 : 0.54));
    const trayGap = compact ? 8 : 12;
    this.conveyorArea = { x: pad, y: topY, w: playW, h: conveyorH };
    this.trayArea = {
      x: pad,
      y: topY + conveyorH + trayGap,
      w: playW,
      h: availH - conveyorH - trayGap,
    };

    // Draw warm archival parchment background + drafting grid
    this.bgGfx.clear();
    this.bgGfx.fillStyle(0xf5efe2, 1);
    this.bgGfx.fillRect(0, 0, w, h);

    this.bgGfx.lineStyle(1, 0xe5dcc7, 0.85);
    const gridStep = compact ? 28 : 36;
    for (let gx = 0; gx < w; gx += gridStep) this.bgGfx.lineBetween(gx, 0, gx, h);
    for (let gy = 0; gy < h; gy += gridStep) this.bgGfx.lineBetween(0, gy, w, gy);

    // Subtle museum blueprint border
    this.bgGfx.lineStyle(2, 0xd4c6a8, 0.9);
    this.bgGfx.strokeRect(6, 6, w - 12, h - 12);

    // Top HUD bar
    this.hudGfx.clear();
    const hudLeftInset = compact ? 52 : pad; // Clear top-left host Play menu on phones
    this.hudGfx.fillStyle(0x1f2a36, 0.96);
    this.hudGfx.fillRoundedRect(hudLeftInset, pad * 0.6, w - hudLeftInset - pad, hudH, 10);

    const hudCy = pad * 0.6 + hudH * 0.5;
    this.waveBadgeText
      .setFontSize(compact ? '12px' : '15px')
      .setPosition(hudLeftInset + 14, hudCy);

    // Center pills inside HUD
    const midLeft = hudLeftInset + (w - hudLeftInset - pad) * 0.52;
    this.settledText
      .setFontSize(compact ? '12px' : '14px')
      .setColor('#E8C56E')
      .setPosition(midLeft, hudCy);
    this.scoreText
      .setFontSize(compact ? '12px' : '14px')
      .setColor('#F5EFE2')
      .setPosition(midLeft + (compact ? 112 : 146), hudCy);
    this.streakText
      .setFontSize(compact ? '11px' : '13px')
      .setPosition(midLeft + (compact ? 196 : 248), hudCy);

    // Mute button on right edge of HUD
    const btnW = compact ? 76 : 92;
    const btnH = compact ? 28 : 32;
    const btnX = w - pad - btnW * 0.5 - 8;
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x324658, 1);
    this.muteBtnBg.fillRoundedRect(btnX - btnW / 2, hudCy - btnH / 2, btnW, btnH, 7);
    this.muteBtnBg.lineStyle(1.5, 0xc99a45, 0.85);
    this.muteBtnBg.strokeRoundedRect(btnX - btnW / 2, hudCy - btnH / 2, btnW, btnH, 7);
    this.muteBtnText.setFontSize(compact ? '10px' : '12px').setPosition(btnX, hudCy);
    this.muteBtnZone.setPosition(btnX, hudCy).setSize(btnW + 8, Math.max(44, btnH));

    // Instruction subtitle at top of conveyor zone (desktop only so compact mobile gates have generous headroom)
    this.instructionText
      .setVisible(!compact && this.screen === 'playing')
      .setFontSize('13px')
      .setPosition(this.conveyorArea.x + this.conveyorArea.w * 0.5, this.conveyorArea.y + 14);

    // Layout Phylogenetic Tree Panel
    this.treePanel.layout(this.treeArea.x, this.treeArea.y, this.treeArea.w, this.treeArea.h);

    // Layout Conveyor Lanes
    this.layoutLanes();
    this.redrawConveyors();

    // Layout Tray Cards
    this.layoutTrayCards();

    // Re-center overlays if visible
    if (this.screen === 'title') this.buildTitleOverlay();
    else if (this.screen === 'wave_clear') this.showWaveClearOverlay();
    else if (this.screen === 'victory') this.showVictoryOverlay();
  }

  private layoutLanes(): void {
    const count = this.lanes.length;
    if (count === 0) return;

    const compact = this.scale.height < 460;
    const headerOff = compact ? 22 : 30;
    const usableH = this.conveyorArea.h - headerOff;
    const gap = count === 2 ? (compact ? 10 : 16) : 0;
    const laneH = (usableH - gap) / count;

    for (let i = 0; i < count; i++) {
      const lane = this.lanes[i];
      lane.x = this.conveyorArea.x;
      lane.y = this.conveyorArea.y + headerOff + i * (laneH + gap);
      lane.w = this.conveyorArea.w;
      lane.h = laneH;
      lane.gateX = lane.x + lane.w * 0.62;
      lane.gateY = lane.y + lane.h * 0.24;

      const slotSize = compact ? Math.min(44, laneH * 0.44) : Math.min(56, laneH * 0.38);
      const slotGap = compact ? 14 : 20;

      lane.pressureSlotRect.setTo(
        lane.gateX - slotSize - slotGap * 0.5,
        lane.gateY - slotSize * 0.42,
        slotSize,
        slotSize,
      );
      lane.kitSlotRect.setTo(
        lane.gateX + slotGap * 0.5,
        lane.gateY - slotSize * 0.42,
        slotSize,
        slotSize,
      );

      lane.gatePressureIcon
        .setPosition(lane.pressureSlotRect.centerX, lane.pressureSlotRect.centerY)
        .setDisplaySize(slotSize - 8, slotSize - 8);
      lane.gateKitIcon
        .setPosition(lane.kitSlotRect.centerX, lane.kitSlotRect.centerY)
        .setDisplaySize(slotSize - 8, slotSize - 8);

      lane.gatePressureLbl
        .setFontSize(compact ? '9px' : '10px')
        .setPosition(lane.pressureSlotRect.centerX, lane.pressureSlotRect.y - 8);
      lane.gateKitLbl
        .setFontSize(compact ? '9px' : '10px')
        .setPosition(lane.kitSlotRect.centerX, lane.kitSlotRect.y - 8);
      lane.gateLabel
        .setFontSize(compact ? '9px' : '11px')
        .setPosition(lane.gateX, lane.pressureSlotRect.y - (compact ? 20 : 23));

      if (lane.pod) this.positionPodOnLane(lane);
    }
  }

  private redrawConveyors(): void {
    this.conveyorGfx.clear();

    // Subtle container plate for conveyor bay
    this.conveyorGfx.fillStyle(0xede4d0, 0.72);
    this.conveyorGfx.fillRoundedRect(
      this.conveyorArea.x,
      this.conveyorArea.y,
      this.conveyorArea.w,
      this.conveyorArea.h,
      14,
    );
    this.conveyorGfx.lineStyle(1.5, 0xcabca0, 0.9);
    this.conveyorGfx.strokeRoundedRect(
      this.conveyorArea.x,
      this.conveyorArea.y,
      this.conveyorArea.w,
      this.conveyorArea.h,
      14,
    );

    if (this.screen === 'title') {
      // Draw a single clean decorative belt for title screen
      const bx = this.conveyorArea.x + 18;
      const bw = this.conveyorArea.w - 36;
      const by = this.conveyorArea.y + this.conveyorArea.h * 0.52 - 22;
      this.drawBeltStrip(bx, by, bw, 44);
      return;
    }

    const activeKind = this.dragState?.kind ?? this.selectedCard?.kind ?? null;

    for (const lane of this.lanes) {
      const beltH = Math.min(50, lane.h * 0.36);
      const beltY = lane.y + lane.h * 0.62 - beltH * 0.5;
      const beltX = lane.x + 12;
      const beltW = lane.w - 24;

      this.drawBeltStrip(beltX, beltY, beltW, beltH);

      // Right-end Extinction Chute hazard zone
      const chuteW = 22;
      this.conveyorGfx.fillStyle(0xc93a2b, 0.85);
      this.conveyorGfx.fillRoundedRect(beltX + beltW - chuteW, beltY - 2, chuteW, beltH + 4, 6);

      // Sorter Gate Arch Frame
      const archW = lane.kitSlotRect.right - lane.pressureSlotRect.x + 28;
      const archX = lane.gateX - archW * 0.5;
      const archY = lane.pressureSlotRect.y - 32;
      const archH = beltY + beltH - archY + 8;

      const borderCol = lane.flashTimer > 0 ? lane.flashColor : 0x2c3a47;
      this.conveyorGfx.fillStyle(0x2c3a47, lane.flashTimer > 0 ? 0.25 : 0.12);
      this.conveyorGfx.fillRoundedRect(archX, archY, archW, archH, 12);
      this.conveyorGfx.lineStyle(3, borderCol, 0.95);
      this.conveyorGfx.strokeRoundedRect(archX, archY, archW, archH, 12);

      // Gate top header pill
      this.conveyorGfx.fillStyle(borderCol, 1);
      this.conveyorGfx.fillRoundedRect(lane.gateX - 52, archY + 2, 104, 18, 6);

      // Draw Pressure & Trait Kit drop sockets
      this.drawGateSlot(
        lane.pressureSlotRect,
        lane.slots.pressure,
        activeKind === 'pressure',
        0xc99a45,
      );
      this.drawGateSlot(
        lane.kitSlotRect,
        lane.slots.kit,
        activeKind === 'kit',
        0x1e88a8,
      );
    }
  }

  private drawBeltStrip(x: number, y: number, w: number, h: number): void {
    // Belt housing
    this.conveyorGfx.fillStyle(0x2c3a47, 1);
    this.conveyorGfx.fillRoundedRect(x, y, w, h, h * 0.45);
    this.conveyorGfx.lineStyle(2.5, 0xc99a45, 0.9);
    this.conveyorGfx.strokeRoundedRect(x, y, w, h, h * 0.45);

    // Animated directional chevrons
    this.conveyorGfx.lineStyle(2.5, 0x4b6278, 0.8);
    const spacing = 32;
    const startX = x + 22 + this.beltOffset;
    const cy = y + h * 0.5;
    const ch = h * 0.26;
    for (let cx = startX; cx < x + w - 28; cx += spacing) {
      this.conveyorGfx.beginPath();
      this.conveyorGfx.moveTo(cx - 6, cy - ch);
      this.conveyorGfx.lineTo(cx + 4, cy);
      this.conveyorGfx.lineTo(cx - 6, cy + ch);
      this.conveyorGfx.strokePath();
    }

    // Brass roller hubs at each end
    this.conveyorGfx.fillStyle(0xc99a45, 1);
    this.conveyorGfx.fillCircle(x + h * 0.45, cy, 5);
    this.conveyorGfx.fillCircle(x + w - h * 0.45, cy, 5);
  }

  private drawGateSlot(
    rect: Phaser.Geom.Rectangle,
    filledSol: SolutionId | null,
    highlight: boolean,
    accent: number,
  ): void {
    const sol = filledSol ? SOLUTIONS[filledSol] : null;
    const fillCol = sol ? sol.colorInt : highlight ? accent : 0xfffdf7;
    const fillAlpha = sol ? 0.22 : highlight ? 0.22 : 0.92;
    const strokeCol = sol ? sol.colorInt : highlight ? accent : 0x5c7185;

    this.conveyorGfx.fillStyle(fillCol, fillAlpha);
    this.conveyorGfx.fillRoundedRect(rect.x, rect.y, rect.width, rect.height, 10);
    this.conveyorGfx.lineStyle(highlight ? 3.5 : 2, strokeCol, 1);
    this.conveyorGfx.strokeRoundedRect(rect.x, rect.y, rect.width, rect.height, 10);
  }

  private layoutTrayCards(): void {
    const { x, y, w, h } = this.trayArea;
    const compact = this.scale.height < 460;
    const halfGap = compact ? 8 : 14;
    const halfW = (w - halfGap) * 0.5;

    this.trayGfx.clear();
    const showTray = this.screen !== 'title';
    this.trayLeftHeader.setVisible(showTray);
    this.trayRightHeader.setVisible(showTray);

    if (!showTray) {
      return;
    }

    // Left dock: Selection Pressures
    this.trayGfx.fillStyle(0xefe6d4, 0.92);
    this.trayGfx.fillRoundedRect(x, y, halfW, h, 14);
    this.trayGfx.lineStyle(2, 0xc99a45, 0.7);
    this.trayGfx.strokeRoundedRect(x, y, halfW, h, 14);

    // Right dock: Convergent Trait Kits
    this.trayGfx.fillStyle(0xe8eef0, 0.92);
    this.trayGfx.fillRoundedRect(x + halfW + halfGap, y, halfW, h, 14);
    this.trayGfx.lineStyle(2, 0x3b7a8c, 0.7);
    this.trayGfx.strokeRoundedRect(x + halfW + halfGap, y, halfW, h, 14);

    const headerH = compact ? 22 : 30;
    this.trayLeftHeader
      .setFontSize(compact ? '11px' : '13px')
      .setPosition(x + 12, y + headerH * 0.55);
    this.trayRightHeader
      .setFontSize(compact ? '11px' : '13px')
      .setPosition(x + halfW + halfGap + 12, y + headerH * 0.55);

    const layoutDock = (kind: TokenKind, dockX: number) => {
      const cards = this.trayCards.filter((c) => c.kind === kind);
      if (cards.length === 0) return;

      const innerPad = compact ? 8 : 12;
      const usableW = halfW - innerPad * 2;
      const usableH = h - headerH - innerPad;
      const cols = cards.length <= 2 ? 2 : cards.length <= 4 ? 2 : 3;
      const rows = Math.ceil(cards.length / cols);
      const cellGap = compact ? 6 : 10;
      const cardW = (usableW - cellGap * (cols - 1)) / cols;
      const rawCardH = (usableH - cellGap * (rows - 1)) / rows;
      const maxCardH = compact ? 64 : 102;
      const cardH = Math.max(46, Math.min(maxCardH, rawCardH));
      const totalGridH = rows * cardH + (rows - 1) * cellGap;
      const startY = y + headerH + Math.max(0, (usableH - totalGridH) * 0.5);

      cards.forEach((card, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = dockX + innerPad + col * (cardW + cellGap);
        const cy = startY + row * (cardH + cellGap);

        card.rect.setTo(cx, cy, cardW, cardH);
        card.container.setPosition(cx, cy);

        const iconSize = Math.min(compact ? 34 : 50, cardH - 12, cardW * 0.34);
        const horizontal = cardW >= 118;

        if (horizontal) {
          card.icon.setPosition(iconSize * 0.5 + 10, cardH * 0.5).setDisplaySize(iconSize, iconSize);
          const tx = iconSize + 16 + (cardW - iconSize - 22) * 0.5;
          card.title
            .setFontSize(compact ? '11px' : '13px')
            .setWordWrapWidth(cardW - iconSize - 22)
            .setPosition(tx, cardH * (compact ? 0.4 : 0.36));
          card.sub
            .setVisible(cardH >= 52)
            .setFontSize(compact ? '9px' : '11px')
            .setWordWrapWidth(cardW - iconSize - 22)
            .setPosition(tx, cardH * 0.68);
        } else {
          card.icon.setPosition(cardW * 0.5, iconSize * 0.5 + 5).setDisplaySize(iconSize, iconSize);
          card.title
            .setFontSize('10px')
            .setWordWrapWidth(cardW - 8)
            .setPosition(cardW * 0.5, cardH - 14);
          card.sub.setVisible(false);
        }

        // Re-bind interactive hit area cleanly
        card.container.removeInteractive();
        card.container.setInteractive(
          new Phaser.Geom.Rectangle(0, 0, cardW, cardH),
          Phaser.Geom.Rectangle.Contains,
        );
        card.container.removeAllListeners('pointerdown');
        card.container.on('pointerdown', (p: Phaser.Input.Pointer) => {
          this.startDraggingCard(card, p.x, p.y);
        });
      });
    };

    layoutDock('pressure', x);
    layoutDock('kit', x + halfW + halfGap);
    this.redrawTrayCards();
  }

  private redrawTrayCards(): void {
    for (const card of this.trayCards) {
      const sol = SOLUTIONS[card.solutionId];
      const isSelected =
        this.selectedCard?.kind === card.kind && this.selectedCard?.solutionId === card.solutionId;
      const { width: w, height: h } = card.rect;

      card.bg.clear();
      // Subtle drop shadow
      card.bg.fillStyle(0x1f2a36, 0.12);
      card.bg.fillRoundedRect(2, 3, w, h, 10);
      // Card body
      card.bg.fillStyle(isSelected ? sol.colorInt : 0xfffdf7, isSelected ? 0.16 : 1);
      card.bg.fillRoundedRect(0, 0, w, h, 10);
      card.bg.lineStyle(isSelected ? 3.5 : 2, isSelected ? sol.colorInt : 0xbfc9d1, 1);
      card.bg.strokeRoundedRect(0, 0, w, h, 10);
      // Left color tab accent
      card.bg.fillStyle(sol.colorInt, 1);
      card.bg.fillRoundedRect(0, 8, 5, h - 16, 3);
    }
  }

  private buildTitleOverlay(): void {
    this.titleContainer.removeAll(true);
    this.titleContainer.setVisible(true);

    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460;

    // Centered over the left/center play area so the live Tree of Life remains visible on the right!
    const cx = this.playArea.x + this.playArea.w * 0.5;
    const cy = this.playArea.y + this.playArea.h * 0.5;
    const cardW = Math.min(this.playArea.w - 24, compact ? 470 : 540);
    const cardH = Math.min(this.playArea.h - 20, compact ? 256 : 330);

    const panel = this.add.graphics();
    panel.fillStyle(0x1b2632, 0.2);
    panel.fillRoundedRect(cx - cardW / 2 + 5, cy - cardH / 2 + 6, cardW, cardH, 18);
    panel.fillStyle(0xfffdf7, 0.97);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    panel.lineStyle(3, 0x2c3a47, 1);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    // Warm brass inner trim
    panel.lineStyle(1.5, 0xc99a45, 0.8);
    panel.strokeRoundedRect(cx - cardW / 2 + 7, cy - cardH / 2 + 7, cardW - 14, cardH - 14, 13);

    const title = this.add
      .text(cx, cy - cardH * 0.31, 'EVERYTHING BECOMES CRAB', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '22px' : '30px',
        color: '#1F2A36',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(cx, cy - cardH * 0.16, 'Convergent Evolution Conveyor Sorter', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#E05A47',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    // Row of 5 convergent geometric badges
    const badgeY = cy + (compact ? 2 : 6);
    const badgeStep = compact ? 52 : 64;
    const badges: Phaser.GameObjects.Image[] = SOLUTION_ORDER.map((id, i) =>
      this.add
        .image(cx + (i - 2) * badgeStep, badgeY, `badge_${id}`)
        .setDisplaySize(compact ? 38 : 48, compact ? 38 : 48),
    );

    const desc = this.add
      .text(
        cx,
        cy + cardH * 0.18,
        'Drag matching Selection Pressures & Trait Kits into Sorter Gates\nto map unrelated lineages onto the Tree of Life.',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '11px' : '13px',
          color: '#3B4B59',
          align: 'center',
        },
      )
      .setOrigin(0.5);

    // Primary Start CTA button
    const btnW = compact ? 196 : 228;
    const btnH = compact ? 44 : 50;
    const btnY = cy + cardH * 0.36;
    const btnBg = this.add.graphics();
    const drawBtn = (hover: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hover ? 0xc94938 : 0xe05a47, 1);
      btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      btnBg.lineStyle(2.5, 0x8e2b1e, 1);
      btnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
    };
    drawBtn(false);

    const btnText = this.add
      .text(cx, btnY, 'START CURATING', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '16px' : '18px',
        color: '#FFFDF7',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const btnZone = this.add
      .zone(cx, btnY, btnW, btnH)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    btnZone.on('pointerover', () => drawBtn(true));
    btnZone.on('pointerout', () => drawBtn(false));
    btnZone.on('pointerdown', () => this.startNewRun());

    // Keep unused variable quiet
    void w;

    this.titleContainer.add([panel, title, sub, ...badges, desc, btnBg, btnText, btnZone]);
  }

  private showWaveClearOverlay(): void {
    this.screen = 'wave_clear';
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const wave = WAVES[this.waveIndex];
    const compact = this.scale.height < 460;
    const cx = this.playArea.x + this.playArea.w * 0.5;
    const cy = this.playArea.y + this.playArea.h * 0.5;
    const cardW = Math.min(this.playArea.w - 28, 460);
    const cardH = compact ? 210 : 250;

    const panel = this.add.graphics();
    panel.fillStyle(0x1b2632, 0.22);
    panel.fillRoundedRect(cx - cardW / 2 + 5, cy - cardH / 2 + 6, cardW, cardH, 16);
    panel.fillStyle(0xfffdf7, 0.98);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    panel.lineStyle(3, 0x2e9e6b, 1);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);

    const heading = this.add
      .text(cx, cy - cardH * 0.3, `WAVE ${wave.wave} COMPLETE!`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '20px' : '26px',
        color: '#2E9E6B',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const fact = this.add
      .text(cx, cy - cardH * 0.04, wave.fact, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '12px' : '14px',
        color: '#2C3A47',
        align: 'center',
        wordWrap: { width: cardW - 44 },
      })
      .setOrigin(0.5);

    const btnW = 196;
    const btnH = 44;
    const btnY = cy + cardH * 0.28;
    const btnBg = this.add.graphics();
    btnBg.fillStyle(0x2e9e6b, 1);
    btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 11);
    btnBg.lineStyle(2, 0x175e3d, 1);
    btnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 11);

    const btnText = this.add
      .text(cx, btnY, `START WAVE ${wave.wave + 1}`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#FFFDF7',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const btnZone = this.add
      .zone(cx, btnY, btnW, btnH)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    btnZone.on('pointerdown', () => this.advanceToNextWave());

    this.modalContainer.add([panel, heading, fact, btnBg, btnText, btnZone]);
  }

  private showVictoryOverlay(): void {
    this.screen = 'victory';
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const compact = this.scale.height < 460;
    const cx = this.playArea.x + this.playArea.w * 0.5;
    const cy = this.playArea.y + this.playArea.h * 0.5;
    const cardW = Math.min(this.playArea.w - 24, 490);
    const cardH = compact ? 236 : 290;

    const accuracy =
      this.settledIds.size + this.extinctions > 0
        ? Math.round((this.settledIds.size / (this.settledIds.size + this.extinctions)) * 100)
        : 100;

    const panel = this.add.graphics();
    panel.fillStyle(0x1b2632, 0.24);
    panel.fillRoundedRect(cx - cardW / 2 + 5, cy - cardH / 2 + 6, cardW, cardH, 18);
    panel.fillStyle(0xfffdf7, 0.98);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    panel.lineStyle(3, 0xc99a45, 1);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);

    const heading = this.add
      .text(cx, cy - cardH * 0.33, 'TREE OF LIFE COMPLETE!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '20px' : '26px',
        color: '#1F2A36',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        cx,
        cy - cardH * 0.06,
        `Settled Lineages: ${this.settledIds.size}/${LINEAGES.length}   ·   Accuracy: ${accuracy}%\nFinal Score: ${this.score}   ·   Best Score: ${this.highScore}\nExtinctions: ${this.extinctions}`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '15px',
          color: '#2C3A47',
          align: 'center',
          lineSpacing: 6,
        },
      )
      .setOrigin(0.5);

    const note = this.add
      .text(cx, cy + cardH * 0.14, 'All 5 convergent body plans mapped across 16 independent lineages!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#E05A47',
      })
      .setOrigin(0.5);

    const btnW = 196;
    const btnH = 46;
    const btnY = cy + cardH * 0.32;
    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xe05a47, 1);
    btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
    btnBg.lineStyle(2, 0x8e2b1e, 1);
    btnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);

    const btnText = this.add
      .text(cx, btnY, 'PLAY AGAIN', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#FFFDF7',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const btnZone = this.add
      .zone(cx, btnY, btnW, btnH)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    btnZone.on('pointerdown', () => this.startNewRun());

    this.modalContainer.add([panel, heading, stats, note, btnBg, btnText, btnZone]);
  }

  private getStateSnapshot(): GameStateSnapshot {
    const firstPod = this.lanes[0]?.podContainer;
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      lives: 3,
      wave: this.waveIndex + 1,
      totalWaves: WAVES.length,
      settledCount: this.settledIds.size,
      totalLineages: LINEAGES.length,
      extinctions: this.extinctions,
      streak: this.streak,
      activeGates: this.lanes.length,
      player: {
        x: Math.round(firstPod?.x ?? 0),
        y: Math.round(firstPod?.y ?? 0),
      },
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
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      start(): void {
        self.startNewRun();
      },
      nextWave(): void {
        self.advanceToNextWave();
      },
      restart(): void {
        self.startNewRun();
      },
      slotToken(gateIndex: number, kind: TokenKind, solutionId: SolutionId): boolean {
        return self.applyTokenToGate(gateIndex, kind, solutionId);
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
    };
  }
}
