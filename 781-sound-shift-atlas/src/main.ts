import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { AtlasScene } from './scenes/AtlasScene';
import { HudController } from './ui/HudController';
import { SoundManager } from './audio/soundManager';
import {
  ERAS,
  REGIONS,
  REGION_ORDER,
  TOTAL_ROOTS,
  getAttestedWord,
} from './data/linguistics';
import { GameStateSnapshot, RegionId } from './types';

class SoundShiftAtlasApp {
  private bus = new EventEmitter();
  private sound = new SoundManager();
  private hud: HudController;
  private game: Phaser.Game;
  private scene: AtlasScene | null = null;

  private state: GameStateSnapshot = {
    screen: 'title',
    score: 0,
    lives: 3,
    eraIndex: 0,
    phase: 'evolution',
    wordIndex: 0,
    solvedCount: 0,
    totalRoots: TOTAL_ROOTS,
    appliedRuleIds: [],
    tradeApplied: false,
    flaggedRegion: null,
    selectedCandidate: null,
    mistakes: 0,
    attempts: 0,
    player: {
      x: 0.4,
      y: 0.37,
      selectedRegion: null,
    },
  };

  private isCurrentWordSolved = false;
  private showHint = false;
  private usedHintOnWord = false;
  private paused = false;

  constructor() {
    this.hud = new HudController(this.bus);
    this.bindEvents();

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#162e3b',
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
      },
      scene: [AtlasScene],
    };

    this.game = new Phaser.Game(config);
    this.game.registry.set('bus', this.bus);

    // Handle WebGL context loss gracefully
    this.game.events.once('ready', () => {
      const canvas = this.game.canvas;
      if (canvas) {
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }
    });

    this.sound.init().catch(() => {
      // Audio failure must never block gameplay
    });

    this.registerWindowHandle();
  }

  private bindEvents(): void {
    this.bus.on('scene:ready', () => {
      this.scene = this.game.scene.getScene('AtlasScene') as AtlasScene;
      this.hud.setReady();
      this.syncAll();
    });

    this.bus.on('ui:click', () => {
      this.sound.playClick();
    });

    this.bus.on('ui:toggle-mute', () => {
      this.sound.toggleMute();
      this.renderHud();
    });

    this.bus.on('ui:start', () => {
      this.startGame();
    });

    this.bus.on('ui:replay', () => {
      this.sound.playClick();
      this.resetRun();
      this.state.screen = 'playing';
      this.syncAll();
      this.hud.showToast('<strong>Era I:</strong> Click each Sound-Shift Rule Card to evolve the four migrating dialects.');
    });

    this.bus.on('ui:apply-rule', (ruleId: string) => {
      this.applyRuleById(ruleId);
    });

    this.bus.on('ui:apply-next-rule', () => {
      this.applyNextShift();
    });

    this.bus.on('ui:trigger-trade', () => {
      this.triggerTradeBorrowing();
    });

    this.bus.on('ui:begin-reconstruction', () => {
      this.beginReconstruction();
    });

    this.bus.on('map:region-clicked', (regionId: RegionId) => {
      this.handleRegionClick(regionId);
    });

    this.bus.on('ui:toggle-flag-region', (regionId: RegionId) => {
      this.handleRegionClick(regionId);
    });

    this.bus.on('ui:select-candidate', (candidate: string) => {
      if (this.state.phase !== 'reconstruction' || this.isCurrentWordSolved) return;
      this.sound.playClick();
      this.state.selectedCandidate = candidate;
      this.renderHud();
    });

    this.bus.on('ui:request-hint', () => {
      this.sound.playClick();
      this.showHint = true;
      this.usedHintOnWord = true;
      this.renderHud();
    });

    this.bus.on('ui:submit-reconstruction', () => {
      if (this.state.selectedCandidate) {
        this.submitReconstruction(this.state.selectedCandidate);
      }
    });

    this.bus.on('ui:next-word', () => {
      this.sound.playClick();
      this.advanceWord();
    });

    this.bus.on('ui:next-era', () => {
      this.sound.playClick();
      this.advanceEra();
    });
  }

  private resetRun(): void {
    this.state = {
      screen: 'title',
      score: 0,
      lives: 3,
      eraIndex: 0,
      phase: 'evolution',
      wordIndex: 0,
      solvedCount: 0,
      totalRoots: TOTAL_ROOTS,
      appliedRuleIds: [],
      tradeApplied: false,
      flaggedRegion: null,
      selectedCandidate: null,
      mistakes: 0,
      attempts: 0,
      player: {
        x: 0.4,
        y: 0.37,
        selectedRegion: null,
      },
    };
    this.isCurrentWordSolved = false;
    this.showHint = false;
    this.usedHintOnWord = false;
    this.scene?.clearGoldenThreads();
  }

  public startGame(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    if (this.state.screen !== 'playing') {
      this.resetRun();
      this.state.screen = 'playing';
      this.syncAll();
      this.hud.showToast(
        '<strong>Era I · The First Split:</strong> Apply Sound-Shift Rules in the Scholar\'s Folio to watch dialects diverge!'
      );
    }
  }

  private applyRuleById(ruleId: string): void {
    if (this.state.phase !== 'evolution') return;
    const era = ERAS[this.state.eraIndex];
    const rule = era.rules.find((r) => r.id === ruleId);
    if (!rule || this.state.appliedRuleIds.includes(ruleId)) return;

    this.state.appliedRuleIds.push(ruleId);
    this.sound.playShift();

    const appliedSet = new Set(this.state.appliedRuleIds);
    const previewWord = getAttestedWord(era, 0, rule.regionId, appliedSet, false).word;
    this.scene?.triggerShiftPulse(rule.regionId, previewWord, `${rule.from} → ${rule.to}`);
    this.hud.showToast(
      `<strong>${REGIONS[rule.regionId].name}</strong> applied <strong>${rule.from} → ${rule.to}</strong> (${rule.title}).`
    );

    this.syncAll();
  }

  public applyNextShift(): void {
    if (this.state.phase !== 'evolution') return;
    const era = ERAS[this.state.eraIndex];
    const nextRule = era.rules.find((r) => !this.state.appliedRuleIds.includes(r.id));
    if (nextRule) {
      this.applyRuleById(nextRule.id);
    } else if (!this.state.tradeApplied) {
      this.triggerTradeBorrowing();
    }
  }

  private triggerTradeBorrowing(): void {
    if (this.state.phase !== 'evolution' || this.state.tradeApplied) return;
    const era = ERAS[this.state.eraIndex];
    this.state.tradeApplied = true;
    this.sound.playTrade();

    const firstBorrow = era.borrowings[0];
    if (firstBorrow) {
      const appliedSet = new Set(this.state.appliedRuleIds);
      const borrowedWord = getAttestedWord(
        era,
        firstBorrow.wordIndex,
        firstBorrow.toRegion,
        appliedSet,
        true
      ).word;
      this.scene?.triggerTradeShip(firstBorrow.fromRegion, firstBorrow.toRegion, borrowedWord);
      this.hud.showToast(`<strong>Trade Borrowing!</strong> ${firstBorrow.note}`);
    }

    this.syncAll();
  }

  public beginReconstruction(): void {
    if (this.state.phase !== 'evolution') return;
    const era = ERAS[this.state.eraIndex];
    // Ensure all era rules & trade are applied even if called via debug handle
    for (const r of era.rules) {
      if (!this.state.appliedRuleIds.includes(r.id)) {
        this.state.appliedRuleIds.push(r.id);
      }
    }
    this.state.tradeApplied = true;
    this.state.phase = 'reconstruction';
    this.state.wordIndex = 0;
    this.state.flaggedRegion = null;
    this.state.selectedCandidate = null;
    this.isCurrentWordSolved = false;
    this.showHint = false;
    this.usedHintOnWord = false;
    this.scene?.clearGoldenThreads();
    this.sound.playClick();

    const borrowing = era.borrowings.find((b) => b.wordIndex === 0);
    if (borrowing) {
      this.hud.showToast(
        '<strong>Reconstruction:</strong> Flag the region whose word breaks its sound law, then select the Proto-Root!'
      );
    } else {
      this.hud.showToast(
        '<strong>Warm-Up Root:</strong> No loanwords here—all 4 dialects are true cognates. Reverse a shift law to find the Proto-Root!'
      );
    }

    this.syncAll();
  }

  public handleRegionClick(regionId: RegionId): void {
    if (this.state.screen !== 'playing') return;
    this.state.player.selectedRegion = regionId;
    this.state.player.x = REGIONS[regionId].nx;
    this.state.player.y = REGIONS[regionId].ny;

    if (this.state.phase === 'evolution') {
      // Clicking a region during evolution applies its next unapplied rule!
      const era = ERAS[this.state.eraIndex];
      const nextForRegion = era.rules.find(
        (r) => r.regionId === regionId && !this.state.appliedRuleIds.includes(r.id)
      );
      if (nextForRegion) {
        this.applyRuleById(nextForRegion.id);
      } else {
        this.sound.playClick();
        this.hud.showToast(
          `<strong>${REGIONS[regionId].name}:</strong> All sound shifts already applied for this era.`
        );
      }
      return;
    }

    if (this.state.phase === 'reconstruction' && !this.isCurrentWordSolved) {
      this.sound.playClick();
      this.state.flaggedRegion = this.state.flaggedRegion === regionId ? null : regionId;
      this.syncAll();
    }
  }

  public submitReconstruction(candidate: string): boolean {
    if (this.state.phase !== 'reconstruction' || this.isCurrentWordSolved) return false;
    const era = ERAS[this.state.eraIndex];
    const word = era.words[this.state.wordIndex];
    const borrowing = era.borrowings.find((b) => b.wordIndex === this.state.wordIndex) ?? null;

    this.state.selectedCandidate = candidate;
    this.state.attempts += 1;

    const expectedLoanRegion = borrowing ? borrowing.toRegion : null;
    const loanCorrect = this.state.flaggedRegion === expectedLoanRegion;
    const rootCorrect = candidate === word.root;

    if (loanCorrect && rootCorrect) {
      this.isCurrentWordSolved = true;
      this.state.solvedCount += 1;
      const points = this.usedHintOnWord ? 100 : 150;
      this.state.score += points;
      this.sound.playCognate();

      const cognates = REGION_ORDER.filter((r) => r !== expectedLoanRegion);
      const loanLink = borrowing
        ? { to: borrowing.toRegion, from: borrowing.fromRegion }
        : null;
      this.scene?.triggerGoldenThreads(cognates, loanLink);

      this.hud.showToast(
        `<strong>+*${word.root} ("${word.meaning}")</strong> reconstructed! (+${points} PTS) Golden cognate threads illuminate the atlas.`
      );
      this.syncAll();
      return true;
    }

    // Incorrect feedback
    this.state.mistakes += 1;
    this.sound.playWrong();
    if (!loanCorrect && expectedLoanRegion !== null) {
      if (this.state.flaggedRegion === null) {
        this.hud.showToast(
          '<strong>Check for a Loanword:</strong> One dialect breaks its regional shift law—click it on the map or folio to flag it!'
        );
      } else {
        this.hud.showToast(
          `<strong>${REGIONS[this.state.flaggedRegion].name}</strong> actually follows its own sound law! Look for a dialect whose word violates its rule.`
        );
      }
    } else if (!loanCorrect && expectedLoanRegion === null) {
      this.hud.showToast(
        '<strong>No Loanword Here:</strong> All four dialects are true cognates on this concept—unflag the region and try again!'
      );
    } else {
      this.hud.showToast(
        `<strong>*${candidate}</strong> doesn't match the regular sound shifts. Reverse a true cognate's law to find the ancestral form!`
      );
    }
    this.syncAll();
    return false;
  }

  private advanceWord(): void {
    const era = ERAS[this.state.eraIndex];
    this.scene?.clearGoldenThreads();
    if (this.state.wordIndex + 1 < era.words.length) {
      this.state.wordIndex += 1;
      this.state.flaggedRegion = null;
      this.state.selectedCandidate = null;
      this.isCurrentWordSolved = false;
      this.showHint = false;
      this.usedHintOnWord = false;
      this.syncAll();
    } else {
      this.state.phase = 'era_complete';
      this.sound.playFanfare();
      this.hud.showToast(
        `<strong>Era ${era.roman} Complete!</strong> All ${era.words.length} ancestral roots reconstructed.`
      );
      this.syncAll();
    }
  }

  private advanceEra(): void {
    if (this.state.eraIndex + 1 < ERAS.length) {
      this.state.eraIndex += 1;
      this.state.phase = 'evolution';
      this.state.wordIndex = 0;
      this.state.appliedRuleIds = [];
      this.state.tradeApplied = false;
      this.state.flaggedRegion = null;
      this.state.selectedCandidate = null;
      this.isCurrentWordSolved = false;
      this.showHint = false;
      this.usedHintOnWord = false;
      this.scene?.clearGoldenThreads();
      const nextEra = ERAS[this.state.eraIndex];
      this.hud.showToast(
        `<strong>Era ${nextEra.roman} · ${nextEra.name}:</strong> Apply the new generation of sound-shift laws!`
      );
      this.syncAll();
    } else {
      this.state.screen = 'gameover';
      this.sound.playFanfare();
      this.syncAll();
    }
  }

  private syncAll(): void {
    this.syncScene();
    this.renderHud();
  }

  private syncScene(): void {
    if (!this.scene) return;
    const era = ERAS[this.state.eraIndex] ?? ERAS[0];
    const appliedSet = new Set(this.state.appliedRuleIds);
    const activeWordIdx = this.state.phase === 'reconstruction' ? this.state.wordIndex : 0;
    const activeWord = era.words[activeWordIdx];

    const regionWords = {} as Record<RegionId, string>;
    for (const rid of REGION_ORDER) {
      regionWords[rid] = getAttestedWord(
        era,
        activeWordIdx,
        rid,
        appliedSet,
        this.state.tradeApplied
      ).word;
    }

    const borrowing = era.borrowings.find((b) => b.wordIndex === activeWordIdx) ?? null;
    const solvedCognates =
      this.state.phase === 'reconstruction' && this.isCurrentWordSolved
        ? REGION_ORDER.filter((r) => r !== (borrowing?.toRegion ?? null))
        : [];
    const solvedLoanword =
      this.state.phase === 'reconstruction' && this.isCurrentWordSolved && borrowing
        ? { to: borrowing.toRegion, from: borrowing.fromRegion }
        : null;

    const homelandLabel =
      this.state.phase === 'reconstruction' && !this.isCurrentWordSolved
        ? '*?????'
        : `*${activeWord.root}`;

    const appliedRegions = new Set<RegionId>();
    for (const r of era.rules) {
      if (appliedSet.has(r.id)) appliedRegions.add(r.regionId);
    }

    this.scene.syncState({
      screen: this.state.screen,
      phase: this.state.phase,
      homelandLabel,
      regionWords,
      flaggedRegion: this.state.flaggedRegion,
      solvedCognates,
      solvedLoanword,
      appliedRegions,
    });
  }

  private renderHud(): void {
    this.hud.render({
      state: this.state,
      isCurrentWordSolved: this.isCurrentWordSolved,
      lastFeedback: null,
      showHint: this.showHint,
      isMuted: this.sound.isMuted(),
    });
  }

  private registerWindowHandle(): void {
    window.game = {
      get state() {
        return app.state;
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene?.stepSimulation(dt);
        }
      },
      pause: () => {
        this.paused = true;
        this.game.scene.pause('AtlasScene');
      },
      resume: () => {
        this.paused = false;
        this.game.scene.resume('AtlasScene');
      },
      startGame: () => this.startGame(),
      applyNextShift: () => this.applyNextShift(),
      beginReconstruction: () => this.beginReconstruction(),
      selectRegion: (regionId: RegionId) => this.handleRegionClick(regionId),
      submitReconstruction: (candidate: string) => this.submitReconstruction(candidate),
    };
  }
}

let app: SoundShiftAtlasApp;

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue even if font readiness rejects
    }
  }
  app = new SoundShiftAtlasApp();
}

boot();
