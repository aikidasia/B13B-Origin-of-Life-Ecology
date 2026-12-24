import { BioAudio } from './audio';
import { PetriRenderer } from './renderer';
import { PhysarumSimulation } from './simulation';
import type { GameMode, ScreenState, SimMetrics, ToolType } from './types';

class SlimeMoldApp {
  private canvas: HTMLCanvasElement;
  private renderer: PetriRenderer;
  private sim: PhysarumSimulation;
  private audio: BioAudio;

  private screen: ScreenState = 'title';
  private activeTool: ToolType = 'oat';
  private selectedTitleMode: GameMode = 'tokyo';
  private hoverNorm: { x: number; y: number; inside: boolean } | null = null;
  private isPointerDown = false;
  private lastDragNodeId = -1;
  private lastFrameMs = performance.now();

  // DOM elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private resultOverlay = document.getElementById('result-overlay')!;
  private statCities = document.getElementById('stat-cities')!;
  private statScore = document.getElementById('stat-score')!;
  private statTarget = document.getElementById('stat-target')!;
  private statTime = document.getElementById('stat-time')!;
  private metricTarget = document.getElementById('metric-target')!;
  private metricTime = document.getElementById('metric-time')!;
  private countOat = document.getElementById('count-oat')!;
  private countHazard = document.getElementById('count-hazard')!;
  private countInhibitor = document.getElementById('count-inhibitor')!;
  private hintToolName = document.getElementById('hint-tool-name')!;
  private btnDormancy = document.getElementById('btn-dormancy')!;
  private dormancyLabel = document.getElementById('dormancy-label')!;
  private btnMute = document.getElementById('btn-mute')!;
  private sliderReinforce = document.getElementById('slider-reinforce') as HTMLInputElement;
  private sliderDecay = document.getElementById('slider-decay') as HTMLInputElement;
  private valReinforce = document.getElementById('val-reinforce')!;
  private valDecay = document.getElementById('val-decay')!;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.audio = new BioAudio();
    this.renderer = new PetriRenderer(this.canvas);
    this.sim = new PhysarumSimulation({
      onColonize: () => {
        if (this.screen === 'playing') this.audio.playColonize();
      },
      onVictory: (metrics) => this.handleResult(true, metrics),
      onTimeUp: (metrics) => this.handleResult(false, metrics),
    });

    this.bindUI();
    this.bindCanvasInput();
    this.bindKeyboard();
    this.syncUI();
    this.registerDebugHandle();

    window.addEventListener('resize', () => this.renderer.resize());
    requestAnimationFrame((t) => this.loop(t));
  }

  private bindUI(): void {
    // Title screen mode picker
    document.querySelectorAll<HTMLButtonElement>('.title-mode-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        const pick = btn.dataset.pick as GameMode;
        this.selectedTitleMode = pick;
        document.querySelectorAll('.title-mode-pick').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.sim.loadLevel(pick);
        this.syncUI();
      });
    });

    // Start Culture button
    document.getElementById('btn-start')!.addEventListener('click', () => {
      this.startGame(this.selectedTitleMode);
    });

    // Top mode switcher
    document.querySelectorAll<HTMLButtonElement>('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        const mode = btn.dataset.mode as GameMode;
        this.setMode(mode);
      });
    });

    // Tool buttons
    document.querySelectorAll<HTMLButtonElement>('.tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.setTool(btn.dataset.tool as ToolType);
      });
    });

    // Sliders
    this.sliderReinforce.addEventListener('input', () => {
      const v = parseFloat(this.sliderReinforce.value);
      this.sim.params.reinforcement = v;
      this.valReinforce.textContent = v.toFixed(2);
    });

    this.sliderDecay.addEventListener('input', () => {
      const v = parseFloat(this.sliderDecay.value);
      this.sim.params.decay = v;
      this.valDecay.textContent = v.toFixed(2);
    });

    // Speed buttons
    document.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        const spd = parseFloat(btn.dataset.speed || '1');
        this.sim.params.speed = spd;
        if (this.sim.params.dormant) {
          this.sim.setDormant(false);
        }
        this.syncUI();
      });
    });

    // Dormancy toggle
    this.btnDormancy.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.toggleDormancy();
    });

    // Reset button
    document.getElementById('btn-reset')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.resetCurrentLevel();
    });

    // Mute toggle
    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncUI();
    });

    // Result overlay actions
    document.getElementById('btn-result-retry')!.addEventListener('click', () => {
      this.audio.playClick();
      this.resetCurrentLevel();
    });

    document.getElementById('btn-result-next')!.addEventListener('click', () => {
      this.audio.playClick();
      const next: GameMode =
        this.sim.mode === 'tokyo' ? 'maze' : this.sim.mode === 'maze' ? 'sandbox' : 'tokyo';
      this.setMode(next);
    });
  }

  private bindCanvasInput(): void {
    const getPos = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      return this.renderer.screenToNorm(e.clientX - rect.left, e.clientY - rect.top);
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      this.isPointerDown = true;
      this.lastDragNodeId = -1;
      const pos = getPos(e);
      this.hoverNorm = pos;
      if (pos.inside) {
        this.applyToolAtPosition(pos.x, pos.y);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const pos = getPos(e);
      this.hoverNorm = pos;
      if (this.isPointerDown && this.screen === 'playing' && pos.inside) {
        // Allow smooth drag-painting for hazards & erase
        if (this.activeTool === 'hazard' || this.activeTool === 'erase') {
          this.applyToolAtPosition(pos.x, pos.y);
        }
      }
    });

    window.addEventListener('pointerup', () => {
      this.isPointerDown = false;
      this.lastDragNodeId = -1;
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoverNorm = null;
    });
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame(this.selectedTitleMode);
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key === '1') this.setTool('oat');
      else if (e.key === '2') this.setTool('hazard');
      else if (e.key === '3') this.setTool('inhibitor');
      else if (e.key === '4') this.setTool('erase');
      else if (e.key === ' ') {
        e.preventDefault();
        this.toggleDormancy();
      } else if (e.key === 'r' || e.key === 'R') {
        this.resetCurrentLevel();
      } else if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.syncUI();
      }
    });
  }

  private applyToolAtPosition(nx: number, ny: number): void {
    const nearest = this.sim.findNearestNode(nx, ny, 0.11);
    if (!nearest || nearest.id === this.lastDragNodeId) return;
    this.lastDragNodeId = nearest.id;

    const res = this.sim.applyToolAt(nx, ny, this.activeTool);
    if (!res.changed) return;

    if (this.activeTool === 'oat') this.audio.playPlaceOat();
    else if (this.activeTool === 'hazard') this.audio.playPlaceHazard();
    else if (this.activeTool === 'inhibitor') this.audio.playPlaceInhibitor();
    else if (this.activeTool === 'erase') this.audio.playErase();

    this.syncUI();
  }

  public startGame(mode: GameMode): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.resultOverlay.classList.add('hidden');
    document.getElementById('hud')?.classList.remove('hidden');
    document.getElementById('hint-pill')?.classList.remove('hidden');
    this.sim.loadLevel(mode);
    this.syncUI();
  }

  public setMode(mode: GameMode): void {
    this.selectedTitleMode = mode;
    this.resultOverlay.classList.add('hidden');
    if (this.screen === 'gameover') {
      this.screen = 'playing';
    }
    this.sim.loadLevel(mode);
    this.syncUI();
  }

  public resetCurrentLevel(): void {
    this.resultOverlay.classList.add('hidden');
    this.screen = 'playing';
    this.sim.loadLevel(this.sim.mode);
    this.syncUI();
  }

  public setTool(tool: ToolType): void {
    this.activeTool = tool;
    this.syncUI();
  }

  public toggleDormancy(): void {
    const next = !this.sim.params.dormant;
    this.sim.setDormant(next);
    this.audio.playDormancy(next);
    this.syncUI();
  }

  private handleResult(won: boolean, metrics: SimMetrics): void {
    this.screen = 'gameover';
    if (won) this.audio.playVictory();

    const titleEl = document.getElementById('result-title')!;
    const descEl = document.getElementById('result-desc')!;
    document.getElementById('res-score')!.textContent = String(metrics.flowScore);
    document.getElementById('res-cities')!.textContent =
      `${metrics.connectedTargets}/${metrics.totalTargets}`;
    document.getElementById('res-time')!.textContent = `${Math.ceil(metrics.timeRemaining)}s`;

    if (won) {
      titleEl.textContent =
        this.sim.mode === 'tokyo' ? 'Tokyo Rail Benchmark Beaten!' : 'Maze Solved & Optimized!';
      descEl.textContent =
        this.sim.mode === 'tokyo'
          ? 'Your brainless Physarum network linked all 10 Greater Tokyo hubs with higher transport efficiency than the baseline rail map.'
          : 'Your slime mold flooded the labyrinth and pruned every dead-end branch down to the optimal golden highway.';
    } else {
      titleEl.textContent = 'Culture Time Elapsed';
      descEl.textContent =
        'Try raising Pruning to clear dead-end sprawl faster, or place Bitter Inhibitors to steer veins onto shorter routes.';
    }

    this.resultOverlay.classList.remove('hidden');
    this.syncWindowState();
  }

  private syncUI(): void {
    // Active mode buttons
    document.querySelectorAll<HTMLButtonElement>('.mode-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === this.sim.mode);
    });

    // Active tool buttons
    document.querySelectorAll<HTMLButtonElement>('.tool-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tool === this.activeTool);
    });

    const toolLabels: Record<ToolType, string> = {
      oat: 'Oat Flake',
      hazard: 'Light Hazard',
      inhibitor: 'Bitter Inhibitor',
      erase: 'Erase',
    };
    this.hintToolName.textContent = toolLabels[this.activeTool];

    // Budgets
    const fmt = (v: number) => (v < 0 ? '∞' : String(v));
    this.countOat.textContent = fmt(this.sim.budget.oat);
    this.countHazard.textContent = fmt(this.sim.budget.hazard);
    this.countInhibitor.textContent = fmt(this.sim.budget.inhibitor);

    // Sliders
    this.sliderReinforce.value = String(this.sim.params.reinforcement);
    this.valReinforce.textContent = this.sim.params.reinforcement.toFixed(2);
    this.sliderDecay.value = String(this.sim.params.decay);
    this.valDecay.textContent = this.sim.params.decay.toFixed(2);

    // Speed buttons
    document.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach((btn) => {
      const spd = parseFloat(btn.dataset.speed || '1');
      btn.classList.toggle('active', !this.sim.params.dormant && this.sim.params.speed === spd);
    });

    // Dormancy
    this.btnDormancy.classList.toggle('dormant-active', this.sim.params.dormant);
    this.dormancyLabel.textContent = this.sim.params.dormant ? 'Wake Cell' : 'Dormancy';

    // Mute
    this.btnMute.textContent = this.audio.isMuted() ? 'SFX Off' : 'SFX On';

    // Target & Time visibility (sandbox hides time/target)
    const isSandbox = this.sim.mode === 'sandbox';
    this.metricTarget.style.display = isSandbox ? 'none' : 'flex';
    this.metricTime.style.display = isSandbox ? 'none' : 'flex';
    this.statTarget.textContent = String(this.sim.config.targetScore);

    this.syncTelemetry();
  }

  private syncTelemetry(): void {
    const m = this.sim.metrics;
    this.statCities.textContent = `${m.connectedTargets}/${m.totalTargets}`;
    this.statCities.className =
      'metric-value' + (m.connectedTargets === m.totalTargets ? ' ok' : '');

    this.statScore.textContent = String(m.flowScore);
    const meetsTarget = this.sim.config.targetScore > 0 && m.flowScore >= this.sim.config.targetScore;
    this.statScore.className = 'metric-value' + (meetsTarget ? ' ok' : '');

    if (this.sim.config.timeLimit > 0) {
      const secs = Math.ceil(m.timeRemaining);
      this.statTime.textContent = `${secs}s`;
      this.statTime.className = 'metric-value' + (secs <= 15 ? ' warn' : '');
    }
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const s = window.game.state;
    s.screen = this.screen;
    s.mode = this.sim.mode;
    s.score = this.sim.metrics.flowScore;
    s.lives = 1;
    s.connectedTargets = this.sim.metrics.connectedTargets;
    s.totalTargets = this.sim.metrics.totalTargets;
    s.dormant = this.sim.params.dormant;
    s.tool = this.activeTool;
    s.timeRemaining = Math.ceil(this.sim.metrics.timeRemaining);
  }

  private registerDebugHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        mode: this.sim.mode,
        score: 0,
        lives: 1,
        connectedTargets: this.sim.metrics.connectedTargets,
        totalTargets: this.sim.metrics.totalTargets,
        dormant: false,
        tool: this.activeTool,
        timeRemaining: this.sim.config.timeLimit,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.sim.update(dt);
        }
        this.syncTelemetry();
        this.syncWindowState();
        this.renderer.render(this.sim, this.hoverNorm, this.activeTool);
      },
      pause: () => {
        this.sim.setDormant(true);
        this.syncUI();
      },
      resume: () => {
        this.sim.setDormant(false);
        this.syncUI();
      },
      setMode: (mode: GameMode) => this.setMode(mode),
      setTool: (tool: ToolType) => this.setTool(tool),
      toggleDormancy: () => this.toggleDormancy(),
    };
  }

  private loop(now: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameMs) / 1000));
    this.lastFrameMs = now;

    // On title screen, run the live animated slime mold in the background at gentle pace!
    if (this.screen === 'title') {
      this.sim.update(dt * 0.75);
    } else if (this.screen === 'playing') {
      this.sim.update(dt);
      this.syncTelemetry();
    }

    this.syncWindowState();
    this.renderer.render(this.sim, this.hoverNorm, this.activeTool);
    requestAnimationFrame((t) => this.loop(t));
  }
}

document.fonts.ready.then(() => {
  new SlimeMoldApp();
});
