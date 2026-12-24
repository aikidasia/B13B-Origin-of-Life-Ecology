import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { sound } from './audio';
import { LEVELS } from './levels';
import { ForestBoardRenderer } from './renderer';
import { LevelSimulation } from './simulation';
import type { GameHandle, MutationToolId, SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highestUnlockedLevel: 0,
  completedLevels: [],
  unlockedMutations: [],
  bestScores: {},
  totalScore: 0,
};

class SporeSynapseApp {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer = new ForestBoardRenderer();
  private sim: LevelSimulation;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private levelIndex = 0;
  private selectedTool: MutationToolId = 'rotate';
  private hoverCell: { x: number; y: number } | null = null;
  private cursorCell: { x: number; y: number } | null = null;
  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;
  private viewW = window.innerWidth;
  private viewH = window.innerHeight;
  private lastGamepadPoll = 0;
  private lastGpButtons: boolean[] = [];

  // DOM elements
  private elHud = document.getElementById('hud')!;
  private elTitleOverlay = document.getElementById('title-overlay')!;
  private elWinOverlay = document.getElementById('win-overlay')!;
  private elLevelTitle = document.getElementById('hud-level-title')!;
  private elStormPill = document.getElementById('hud-storm-pill')!;
  private elStormVal = document.getElementById('hud-storm-val')!;
  private elTimerVal = document.getElementById('hud-timer-val')!;
  private elHostsVal = document.getElementById('hud-hosts-val')!;
  private elScoreVal = document.getElementById('hud-score-val')!;
  private elObjective = document.getElementById('hud-objective')!;

  private btnPrev = document.getElementById('btn-prev-level') as HTMLButtonElement;
  private btnNext = document.getElementById('btn-next-level') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnRelease = document.getElementById('btn-release') as HTMLButtonElement;
  private btnReplayWin = document.getElementById('btn-replay-level') as HTMLButtonElement;
  private btnNextWin = document.getElementById('btn-next-from-win') as HTMLButtonElement;

  private btnToolRotate = document.getElementById('tool-rotate') as HTMLButtonElement;
  private btnToolBridge = document.getElementById('tool-bridge') as HTMLButtonElement;
  private btnToolStealth = document.getElementById('tool-stealth') as HTMLButtonElement;
  private btnToolStorm = document.getElementById('tool-storm') as HTMLButtonElement;
  private btnToolRapid = document.getElementById('tool-rapid') as HTMLButtonElement;

  private badgeBridge = document.getElementById('badge-bridge')!;
  private badgeStealth = document.getElementById('badge-stealth')!;
  private badgeStorm = document.getElementById('badge-storm')!;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const context = this.canvas.getContext('2d');
    if (!context) throw new Error('2D canvas context unavailable');
    this.ctx = context;

    this.sim = this.createSimulation(0);
    this.bindEvents();
    this.registerWindowHandle();
    this.handleResize();
  }

  public async boot(): Promise<void> {
    await Promise.allSettled([
      document.fonts?.ready ?? Promise.resolve(),
      sound.init(),
      this.hydrateSave(),
    ]);

    this.updateMuteButton();
    this.syncHud();

    registerAutoSave(() => ({ save_v1: this.saveData }), { intervalMs: 12000 });

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveData>>('save_v1', DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          highestUnlockedLevel: Number.isFinite(raw.highestUnlockedLevel)
            ? Math.max(0, Math.min(LEVELS.length - 1, raw.highestUnlockedLevel!))
            : 0,
          completedLevels: Array.isArray(raw.completedLevels) ? raw.completedLevels : [],
          unlockedMutations: Array.isArray(raw.unlockedMutations) ? raw.unlockedMutations : [],
          bestScores: raw.bestScores && typeof raw.bestScores === 'object' ? raw.bestScores : {},
          totalScore: Number.isFinite(raw.totalScore) ? raw.totalScore! : 0,
        };
      }
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }
  }

  private persistSave(): void {
    void saveState('save_v1', this.saveData);
  }

  private createSimulation(index: number): LevelSimulation {
    const level = LEVELS[index];
    return new LevelSimulation(level, {
      onHostHijack: () => {
        sound.playHostHijack();
        navigator.vibrate?.(18);
      },
      onGuardAlert: () => {
        sound.playGuardAlert();
        navigator.vibrate?.([25, 35, 25]);
      },
      onStormWash: () => {
        sound.playStormWash();
        navigator.vibrate?.(30);
      },
      onStormChange: (active) => {
        sound.setRainAmbience(active);
      },
      onPulseStep: () => {
        sound.playPulseStep();
      },
      onWin: (elapsed) => {
        sound.playLevelComplete();
        this.handleLevelWin(elapsed);
      },
      onFail: () => {
        this.syncHud();
      },
    });
  }

  private loadLevel(index: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    sound.setRainAmbience(false);
    this.sim = this.createSimulation(this.levelIndex);
    this.selectedTool = 'rotate';
    this.cursorCell = null;
    this.elWinOverlay.classList.add('hidden');
    if (this.screen === 'gameover') {
      this.screen = 'playing';
    }
    this.handleResize();
    this.syncHud();
  }

  private handleLevelWin(elapsed: number): void {
    const level = this.sim.level;
    const speedBonus = Math.round(Math.max(0, level.timeLimit - elapsed) * 80);
    const efficiencyBonus = Math.max(100, 600 - this.sim.rotations * 25);
    const levelScore = 500 + speedBonus + efficiencyBonus;

    const prevBest = this.saveData.bestScores[level.id] ?? 0;
    if (levelScore > prevBest) {
      this.saveData.bestScores[level.id] = levelScore;
    }
    if (!this.saveData.completedLevels.includes(level.id)) {
      this.saveData.completedLevels.push(level.id);
    }
    if (this.levelIndex + 1 > this.saveData.highestUnlockedLevel && this.levelIndex + 1 < LEVELS.length) {
      this.saveData.highestUnlockedLevel = this.levelIndex + 1;
    }
    if (level.rewardMutation && !this.saveData.unlockedMutations.includes(level.rewardMutation.id)) {
      this.saveData.unlockedMutations.push(level.rewardMutation.id);
    }
    this.saveData.totalScore = Object.values(this.saveData.bestScores).reduce((a, b) => a + b, 0);
    this.persistSave();

    // Populate Victory Modal
    const isFinal = this.levelIndex === LEVELS.length - 1;
    document.getElementById('win-eyebrow')!.textContent = isFinal
      ? 'Co-Evolutionary Arms Race Mastered'
      : `Specimen ${level.id} Complete`;
    document.getElementById('win-title')!.textContent = `${level.title} Cleared`;
    document.getElementById('win-time')!.textContent = `${elapsed.toFixed(1)}s`;
    document.getElementById('win-moves')!.textContent = `${this.sim.rotations}`;
    document.getElementById('win-score')!.textContent = `+${levelScore}`;
    document.getElementById('win-ecology')!.textContent = level.ecologyNote;

    const mutBox = document.getElementById('win-mutation-box')!;
    if (level.rewardMutation) {
      mutBox.classList.remove('hidden');
      document.getElementById('win-mut-name')!.textContent = level.rewardMutation.name;
      document.getElementById('win-mut-desc')!.textContent = level.rewardMutation.description;
    } else {
      mutBox.classList.add('hidden');
    }

    this.btnNextWin.textContent = isFinal ? 'Play Again from Level 1' : 'Next Specimen →';
    this.elWinOverlay.classList.remove('hidden');
    this.syncHud();
  }

  private startGame(): void {
    sound.unlockAndStartBgm();
    sound.playUiClick();
    this.screen = 'playing';
    this.elTitleOverlay.classList.add('hidden');
    this.elHud.classList.remove('hidden');
    this.handleResize();
    this.syncHud();
  }

  private selectTool(tool: MutationToolId): void {
    this.selectedTool = tool;
    sound.playUiClick();
    this.syncHud();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.handleResize());

    this.btnStart.addEventListener('click', () => this.startGame());
    this.elTitleOverlay.addEventListener('click', (e) => {
      if (e.target === this.elTitleOverlay) this.startGame();
    });

    this.btnPrev.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      sound.playUiClick();
      if (this.levelIndex > 0) this.loadLevel(this.levelIndex - 1);
    });

    this.btnNext.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      sound.playUiClick();
      if (this.levelIndex < LEVELS.length - 1) this.loadLevel(this.levelIndex + 1);
    });

    this.btnMute.addEventListener('click', () => {
      sound.toggleMute();
      this.updateMuteButton();
    });

    this.btnReset.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      sound.playUiClick();
      this.sim.buildGrid();
      this.selectedTool = 'rotate';
      this.syncHud();
    });

    this.btnRelease.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      this.triggerPulse();
    });

    this.btnReplayWin.addEventListener('click', () => {
      sound.playUiClick();
      this.loadLevel(this.levelIndex);
    });

    this.btnNextWin.addEventListener('click', () => {
      sound.playUiClick();
      const next = this.levelIndex + 1 < LEVELS.length ? this.levelIndex + 1 : 0;
      this.loadLevel(next);
    });

    this.btnToolRotate.addEventListener('click', () => this.selectTool('rotate'));
    this.btnToolBridge.addEventListener('click', () => this.selectTool('canopy_bridge'));
    this.btnToolStealth.addEventListener('click', () => this.selectTool('stealth_toxin'));
    this.btnToolStorm.addEventListener('click', () => this.selectTool('storm_mycelium'));
    this.btnToolRapid.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      this.sim.rapidBoost = !this.sim.rapidBoost;
      sound.playMutationApply();
      this.syncHud();
    });

    // Pointer / Touch input directly on canvas
    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.hoverCell = this.renderer.screenToGrid(
        e.clientX - rect.left,
        e.clientY - rect.top,
        this.sim.level.cols,
        this.sim.level.rows,
      );
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoverCell = null;
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      sound.unlockAndStartBgm();
      if (this.screen !== 'playing') return;
      if (e.button === 2) return; // handled by contextmenu
      const rect = this.canvas.getBoundingClientRect();
      const cell = this.renderer.screenToGrid(
        e.clientX - rect.left,
        e.clientY - rect.top,
        this.sim.level.cols,
        this.sim.level.rows,
      );
      if (!cell) return;
      this.interactCell(cell.x, cell.y, e.shiftKey ? -1 : 1);
    });

    this.canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (this.screen !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const cell = this.renderer.screenToGrid(
        e.clientX - rect.left,
        e.clientY - rect.top,
        this.sim.level.cols,
        this.sim.level.rows,
      );
      if (!cell) return;
      this.interactCell(cell.x, cell.y, -1);
    });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key === 'r' || e.key === 'R') {
        this.sim.buildGrid();
        this.syncHud();
        return;
      }
      if (e.key === 'e' || e.key === 'E') {
        this.triggerPulse();
        return;
      }
      if (e.key === '1') this.selectTool('rotate');
      if (e.key === '2' && this.sim.level.tools.canopy_bridge > 0) this.selectTool('canopy_bridge');
      if (e.key === '3' && this.sim.level.tools.stealth_toxin > 0) this.selectTool('stealth_toxin');
      if (e.key === '4' && this.sim.level.tools.storm_mycelium > 0) this.selectTool('storm_mycelium');

      const moveMap: Record<string, { dx: number; dy: number }> = {
        ArrowUp: { dx: 0, dy: -1 },
        w: { dx: 0, dy: -1 },
        W: { dx: 0, dy: -1 },
        ArrowDown: { dx: 0, dy: 1 },
        s: { dx: 0, dy: 1 },
        S: { dx: 0, dy: 1 },
        ArrowLeft: { dx: -1, dy: 0 },
        a: { dx: -1, dy: 0 },
        A: { dx: -1, dy: 0 },
        ArrowRight: { dx: 1, dy: 0 },
        d: { dx: 1, dy: 0 },
        D: { dx: 1, dy: 0 },
      };

      const delta = moveMap[e.key];
      if (delta) {
        e.preventDefault();
        if (!this.cursorCell) {
          this.cursorCell = { x: 1, y: Math.floor(this.sim.level.rows / 2) };
        } else {
          this.cursorCell = {
            x: (this.cursorCell.x + delta.dx + this.sim.level.cols) % this.sim.level.cols,
            y: (this.cursorCell.y + delta.dy + this.sim.level.rows) % this.sim.level.rows,
          };
        }
        return;
      }

      if ((e.key === ' ' || e.key === 'Enter') && this.cursorCell) {
        e.preventDefault();
        this.interactCell(this.cursorCell.x, this.cursorCell.y, 1);
      }
    });
  }

  private interactCell(x: number, y: number, rotateDelta = 1): void {
    const tile = this.sim.getTile(x, y);
    if (!tile) return;

    // Clicking Spore Source launches the pulse!
    if (tile.kind === 'source' && this.selectedTool === 'rotate') {
      this.triggerPulse();
      return;
    }

    // Smart-apply Canopy Bridge if clicking a gap while holding rotate tool and charges exist
    if (
      this.selectedTool === 'rotate' &&
      tile.kind === 'gap' &&
      (tile.bridged || this.sim.inventory.canopy_bridge > 0)
    ) {
      if (this.sim.applyTool('canopy_bridge', x, y)) {
        sound.playMutationApply();
        navigator.vibrate?.(12);
        this.syncHud();
      }
      return;
    }

    if (this.selectedTool === 'rotate') {
      if (this.sim.rotateTile(x, y, rotateDelta)) {
        sound.playRotate(tile.connected);
        navigator.vibrate?.(8);
        this.syncHud();
      }
    } else {
      if (this.sim.applyTool(this.selectedTool, x, y)) {
        sound.playMutationApply();
        navigator.vibrate?.(14);
        // Auto-return to rotate when charges run out
        if (
          (this.selectedTool === 'canopy_bridge' && this.sim.inventory.canopy_bridge === 0) ||
          (this.selectedTool === 'stealth_toxin' && this.sim.inventory.stealth_toxin === 0) ||
          (this.selectedTool === 'storm_mycelium' && this.sim.inventory.storm_mycelium === 0)
        ) {
          this.selectedTool = 'rotate';
        }
        this.syncHud();
      }
    }
  }

  private triggerPulse(): void {
    if (this.sim.phase === 'simulating') {
      this.sim.clearRunState();
      sound.playUiClick();
      this.syncHud();
      return;
    }
    if (this.sim.launchPulse()) {
      sound.playSporeLaunch();
      navigator.vibrate?.(16);
    } else {
      sound.playGuardAlert();
    }
    this.syncHud();
  }

  private handleResize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;
    this.canvas.width = Math.floor(this.viewW * dpr);
    this.canvas.height = Math.floor(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const topEl = this.elHud.querySelector('.hud-top-wrap') as HTMLElement | null;
    const botEl = this.elHud.querySelector('.hud-bottom') as HTMLElement | null;
    const isCompact = this.viewW < 900 || this.viewH < 500;
    const measuredTop = topEl ? Math.ceil(topEl.getBoundingClientRect().height) : 0;
    const measuredBot = botEl ? Math.ceil(botEl.getBoundingClientRect().height) : 0;
    const topInset = Math.max(isCompact ? 78 : 104, measuredTop + (isCompact ? 22 : 28));
    const bottomInset = Math.max(isCompact ? 56 : 76, measuredBot + (isCompact ? 20 : 28));
    this.renderer.computeMetrics(
      this.viewW,
      this.viewH,
      this.sim.level.cols,
      this.sim.level.rows,
      topInset,
      bottomInset,
    );
  }

  private updateMuteButton(): void {
    this.btnMute.textContent = sound.isMuted() ? 'MUTE' : 'SFX';
  }

  private syncHud(): void {
    const lvl = this.sim.level;
    const res = this.sim.getResult();

    this.elLevelTitle.textContent = `L${lvl.id}/${LEVELS.length} · ${lvl.title}`;
    this.btnPrev.disabled = this.levelIndex === 0;
    this.btnNext.disabled = this.levelIndex >= LEVELS.length - 1;

    // Storm telemetry
    this.elStormPill.classList.remove('storm-warn', 'storm-active');
    if (lvl.storms.length === 0) {
      this.elStormVal.textContent = 'Clear';
    } else if (res.stormActive) {
      this.elStormVal.textContent = 'STORM ACTIVE!';
      this.elStormPill.classList.add('storm-active');
    } else if (res.nextStormIn !== null) {
      this.elStormVal.textContent = `Rain in ${res.nextStormIn.toFixed(1)}s`;
      this.elStormPill.classList.add('storm-warn');
    } else {
      this.elStormVal.textContent = 'Passed';
    }

    const remaining = Math.max(0, lvl.timeLimit - res.elapsed);
    this.elTimerVal.textContent = `${remaining.toFixed(1)}s`;
    this.elHostsVal.textContent = `${res.hijackedHosts}/${res.requiredHosts}`;
    this.elScoreVal.textContent = `${this.saveData.totalScore}`;

    // Objective / status banner
    this.elObjective.classList.remove('error', 'success');
    if (res.phase === 'failed' && res.failReason) {
      this.elObjective.textContent = res.failReason;
      this.elObjective.classList.add('error');
    } else if (res.phase === 'won') {
      this.elObjective.textContent = `Life cycle complete! ${lvl.title} mastered.`;
      this.elObjective.classList.add('success');
    } else if (lvl.tutorialHint && this.sim.rotations < 2) {
      this.elObjective.textContent = lvl.tutorialHint;
    } else {
      this.elObjective.textContent = lvl.objective;
    }

    // Tools visibility & counts
    this.btnToolRotate.classList.toggle('active', this.selectedTool === 'rotate');

    const hasBridge = lvl.tools.canopy_bridge > 0;
    this.btnToolBridge.classList.toggle('hidden', !hasBridge);
    this.btnToolBridge.classList.toggle('active', this.selectedTool === 'canopy_bridge');
    this.badgeBridge.textContent = String(this.sim.inventory.canopy_bridge);

    const hasStealth = lvl.tools.stealth_toxin > 0;
    this.btnToolStealth.classList.toggle('hidden', !hasStealth);
    this.btnToolStealth.classList.toggle('active', this.selectedTool === 'stealth_toxin');
    this.badgeStealth.textContent = String(this.sim.inventory.stealth_toxin);

    const hasStorm = lvl.tools.storm_mycelium > 0;
    this.btnToolStorm.classList.toggle('hidden', !hasStorm);
    this.btnToolStorm.classList.toggle('active', this.selectedTool === 'storm_mycelium');
    this.badgeStorm.textContent = String(this.sim.inventory.storm_mycelium);

    this.btnToolRapid.classList.toggle('hidden', !lvl.rapidSporulationAvailable);
    this.btnToolRapid.classList.toggle('boost-on', this.sim.rapidBoost);
    this.btnToolRapid.textContent = this.sim.rapidBoost
      ? '⚡ Rapid Spores: ON'
      : '⚡ Rapid Spores: OFF';

    // Primary CTA
    if (res.phase === 'simulating') {
      this.btnRelease.textContent = 'Abort Pulse';
      this.btnRelease.classList.remove('ready-pulse');
    } else {
      this.btnRelease.textContent = 'Release Spores';
      this.btnRelease.classList.toggle('ready-pulse', this.sim.reachesTarget);
    }
  }

  private pollGamepad(now: number): void {
    if (now - this.lastGamepadPoll < 120) return;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.lastGpButtons[idx];

    if (this.screen === 'title' && (justPressed(0) || justPressed(9))) {
      this.startGame();
    } else if (this.screen === 'playing') {
      if (justPressed(12) || (pad.axes[1] ?? 0) < -0.6) this.moveCursor(0, -1);
      if (justPressed(13) || (pad.axes[1] ?? 0) > 0.6) this.moveCursor(0, 1);
      if (justPressed(14) || (pad.axes[0] ?? 0) < -0.6) this.moveCursor(-1, 0);
      if (justPressed(15) || (pad.axes[0] ?? 0) > 0.6) this.moveCursor(1, 0);
      if (justPressed(0) && this.cursorCell) this.interactCell(this.cursorCell.x, this.cursorCell.y, 1);
      if (justPressed(2)) this.triggerPulse();
      if (justPressed(3)) {
        this.sim.buildGrid();
        this.syncHud();
      }
    }

    this.lastGpButtons = pad.buttons.map((b) => b.pressed);
    this.lastGamepadPoll = now;
  }

  private moveCursor(dx: number, dy: number): void {
    if (!this.cursorCell) {
      this.cursorCell = { x: 1, y: Math.floor(this.sim.level.rows / 2) };
      return;
    }
    this.cursorCell = {
      x: (this.cursorCell.x + dx + this.sim.level.cols) % this.sim.level.cols,
      y: (this.cursorCell.y + dy + this.sim.level.rows) % this.sim.level.rows,
    };
  }

  private stepSimulation(dt: number): void {
    const prevElapsed = this.sim.elapsed;
    const prevPhase = this.sim.phase;
    this.sim.step(dt);
    if (
      this.sim.phase !== prevPhase ||
      Math.floor(prevElapsed * 10) !== Math.floor(this.sim.elapsed * 10)
    ) {
      this.syncHud();
    }
  }

  private loop = (timestamp: number): void => {
    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    this.pollGamepad(timestamp);

    if (!this.paused) {
      this.stepSimulation(dt);
    }

    this.renderer.render(
      this.ctx,
      this.viewW,
      this.viewH,
      this.sim,
      dt,
      this.hoverCell,
      this.cursorCell,
      this.selectedTool,
    );

    this.rafId = requestAnimationFrame(this.loop);
  };

  private registerWindowHandle(): void {
    const app = this;
    const handle: GameHandle = {
      get state() {
        return {
          screen: app.screen,
          level: app.levelIndex + 1,
          levelCount: LEVELS.length,
          phase: app.sim.phase,
          score: app.saveData.totalScore,
          lives: 1,
          rotations: app.sim.rotations,
          stormActive: app.sim.stormActive,
          connectedCount: app.sim.connectedCount,
          hijackedHosts: app.sim.hijackedHosts,
          requiredHosts: app.sim.requiredHosts,
          selectedTool: app.selectedTool,
          rapidBoost: app.sim.rapidBoost,
          player: app.cursorCell ? { ...app.cursorCell } : { x: 0, y: 2 },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          app.stepSimulation(dt);
        }
        app.renderer.render(
          app.ctx,
          app.viewW,
          app.viewH,
          app.sim,
          0.016,
          app.hoverCell,
          app.cursorCell,
          app.selectedTool,
        );
      },
      pause() {
        app.paused = true;
      },
      resume() {
        app.paused = false;
      },
      selectLevel(idx: number) {
        app.loadLevel(idx);
      },
      launchPulse() {
        app.triggerPulse();
      },
      resetLevel() {
        app.sim.buildGrid();
        app.syncHud();
      },
      rotateTile(x: number, y: number) {
        const ok = app.sim.rotateTile(x, y, 1);
        if (ok) app.syncHud();
        return ok;
      },
    };
    window.game = handle;
  }
}

const app = new SporeSynapseApp();
void app.boot();
