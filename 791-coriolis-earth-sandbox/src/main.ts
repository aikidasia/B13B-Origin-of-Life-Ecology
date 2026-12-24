import { SandboxAudio } from './audio';
import { SandboxHud } from './hud';
import {
  clampOmega,
  createInitialSimState,
  DEFAULT_OMEGA,
  stepSimulation,
} from './physics';
import { PlanetaryRenderer } from './renderer';
import type { GameHandle, SimState, ViewMode } from './types';

const VIEW_CYCLE: ViewMode[] = ['cutaway', 'globe', 'interior'];

class CoriolisEarthApp {
  private state: SimState;
  private renderer: PlanetaryRenderer;
  private hud: SandboxHud;
  private audio: SandboxAudio;
  private rafId = 0;
  private lastTimestamp = 0;
  private dragActive = false;
  private dragStartX = 0;
  private dragStartOmega = DEFAULT_OMEGA;

  constructor() {
    const canvas = document.getElementById('sandbox-canvas') as HTMLCanvasElement | null;
    if (!canvas) {
      throw new Error('Missing #sandbox-canvas element');
    }

    this.state = createInitialSimState();
    this.renderer = new PlanetaryRenderer(canvas);
    this.audio = new SandboxAudio();
    this.hud = new SandboxHud({
      onStart: () => this.startSandbox(),
      onRotationInput: (omega) => {
        this.setRotation(omega);
        this.audio.playSliderTick(omega);
      },
      onPresetClick: (omega) => {
        this.setRotation(omega);
        this.audio.playPresetChime(omega);
      },
      onTogglePause: () => {
        this.audio.ensureUnlocked();
        this.state.paused = !this.state.paused;
        this.audio.playSliderTick(this.state.omega);
        this.syncAll();
      },
      onReset: () => {
        this.resetSandbox();
      },
      onCycleView: () => {
        this.audio.ensureUnlocked();
        const idx = VIEW_CYCLE.indexOf(this.state.viewMode);
        this.state.viewMode = VIEW_CYCLE[(idx + 1) % VIEW_CYCLE.length];
        this.audio.playSliderTick(this.state.omega);
        this.syncAll();
      },
      onToggleMute: () => {
        this.audio.toggleMute();
        this.syncAll();
      },
    });

    this.bindInputs(canvas);
    this.handleResize();
    window.addEventListener('resize', this.handleResize);

    // Expose deterministic window.game handle for automated playtests
    this.registerGameHandle();

    // Sync initial UI and kick off 60fps animation loop
    this.syncAll();
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.frame);

    // Ensure custom fonts settle cleanly on canvas text once ready
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        this.renderer.render(this.state);
      });
    }
  }

  private bindInputs(canvas: HTMLCanvasElement): void {
    // Allow horizontal drag directly on the canvas to dial Earth's spin smoothly
    canvas.addEventListener('pointerdown', (e) => {
      this.audio.ensureUnlocked();
      if (this.state.screen === 'title') {
        this.startSandbox();
        return;
      }
      this.dragActive = true;
      this.dragStartX = e.clientX;
      this.dragStartOmega = this.state.targetOmega;
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.dragActive || this.state.screen !== 'playing') return;
      const dx = e.clientX - this.dragStartX;
      const next = clampOmega(this.dragStartOmega + dx * 0.008);
      if (Math.abs(next - this.state.targetOmega) > 0.01) {
        this.state.targetOmega = next;
        this.audio.playSliderTick(next);
      }
    });

    const endDrag = () => {
      this.dragActive = false;
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    // Keyboard shortcuts for desktop experimentation
    window.addEventListener('keydown', (e) => {
      if (this.state.screen === 'title') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.startSandbox();
        }
        return;
      }

      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        this.setRotation(this.state.targetOmega + 0.1);
        this.audio.playSliderTick(this.state.targetOmega);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        this.setRotation(this.state.targetOmega - 0.1);
        this.audio.playSliderTick(this.state.targetOmega);
      } else if (e.code === 'Space') {
        // Don't hijack Space if slider or button has focus
        const tag = (document.activeElement as HTMLElement | null)?.tagName;
        if (tag !== 'BUTTON' && tag !== 'INPUT') {
          e.preventDefault();
          this.state.paused = !this.state.paused;
          this.syncAll();
        }
      } else if (e.code === 'KeyR') {
        this.resetSandbox();
      } else if (e.code === 'Digit1') {
        this.setRotation(0.5);
        this.audio.playPresetChime(0.5);
      } else if (e.code === 'Digit2') {
        this.setRotation(1.0);
        this.audio.playPresetChime(1.0);
      } else if (e.code === 'Digit3') {
        this.setRotation(2.0);
        this.audio.playPresetChime(2.0);
      } else if (e.code === 'Digit4') {
        this.setRotation(4.0);
        this.audio.playPresetChime(4.0);
      }
    });
  }

  private handleResize = (): void => {
    this.renderer.resize(window.innerWidth, window.innerHeight);
    this.renderer.render(this.state);
  };

  public startSandbox(): void {
    this.audio.ensureUnlocked();
    if (this.state.screen !== 'playing') {
      this.state.screen = 'playing';
      this.audio.playPresetChime(this.state.omega);
      this.syncAll();
    }
  }

  public setRotation(omega: number): void {
    this.state.targetOmega = clampOmega(omega);
    this.syncAll();
  }

  public resetSandbox(): void {
    this.audio.ensureUnlocked();
    this.state.targetOmega = DEFAULT_OMEGA;
    this.state.paused = false;
    this.state.viewMode = 'cutaway';
    this.audio.playPresetChime(DEFAULT_OMEGA);
    this.syncAll();
  }

  private frame = (timestamp: number): void => {
    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(0.05, rawDt)) : 1 / 60;

    stepSimulation(this.state, dt);
    this.audio.updateContinuous(
      this.state.omega,
      this.state.metrics.stripFactor,
      this.state.screen === 'playing' && !this.state.paused
    );
    this.syncAll();
    this.renderer.render(this.state);

    this.rafId = requestAnimationFrame(this.frame);
  };

  private syncAll(): void {
    this.hud.sync(this.state, this.audio.isMuted());
    if (window.game) {
      window.game.state.screen = this.state.screen;
      window.game.state.score = Math.round(this.state.metrics.stormWindKmh);
      window.game.state.omega = this.state.omega;
      window.game.state.targetOmega = this.state.targetOmega;
      window.game.state.paused = this.state.paused;
      window.game.state.viewMode = this.state.viewMode;
      window.game.state.metrics = this.state.metrics;
      window.game.state.player = {
        omega: this.state.omega,
        viewMode: this.state.viewMode,
        paused: this.state.paused,
      };
    }
  }

  private registerGameHandle(): void {
    const handle: GameHandle = {
      state: {
        screen: this.state.screen,
        score: Math.round(this.state.metrics.stormWindKmh),
        lives: 1,
        player: {
          omega: this.state.omega,
          viewMode: this.state.viewMode,
          paused: this.state.paused,
        },
        omega: this.state.omega,
        targetOmega: this.state.targetOmega,
        paused: this.state.paused,
        viewMode: this.state.viewMode,
        metrics: this.state.metrics,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(Math.max(0, seconds) * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(this.state, stepDt);
        }
        this.syncAll();
        this.renderer.render(this.state);
      },
      pause: () => {
        this.state.paused = true;
        this.syncAll();
      },
      resume: () => {
        this.state.paused = false;
        this.syncAll();
      },
      setRotation: (omega: number) => {
        this.setRotation(omega);
        // Snap immediately when driven programmatically via debug handle
        this.state.omega = this.state.targetOmega;
        stepSimulation(this.state, 1 / 60);
        this.syncAll();
        this.renderer.render(this.state);
      },
      setViewMode: (mode: ViewMode) => {
        this.state.viewMode = mode;
        this.syncAll();
        this.renderer.render(this.state);
      },
      start: () => {
        this.startSandbox();
      },
      reset: () => {
        this.resetSandbox();
      },
    };
    window.game = handle;
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.audio.dispose();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new CoriolisEarthApp();
});
