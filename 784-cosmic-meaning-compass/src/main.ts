import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio/soundEngine';
import { DILEMMAS, HORIZON_LENSES } from './data/dilemmas';
import { CosmosCanvas } from './engine/cosmosCanvas';
import type {
  DilemmaScenario,
  GameRuntimeState,
  HorizonStageIndex,
  LifetimeSave,
  ReframeChoice,
  ResolvedRecord,
  StarlightPrompt,
} from './types';

const SAVE_KEY = 'cosmic_meaning_compass_lifetime_v1';

const DEFAULT_SAVE: LifetimeSave = {
  schemaVersion: 1,
  sessionsCompleted: 0,
  bestSerenityScore: 0,
  totalReflections: 0,
  totalStarlightCaught: 0,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getStageForZoom(zoom: number): HorizonStageIndex {
  if (zoom < 0.24) return 0;
  if (zoom < 0.54) return 1;
  if (zoom < 0.82) return 2;
  return 3;
}

class CosmicMeaningCompassApp {
  private sound: SoundEngine;
  private cosmos: CosmosCanvas;

  private lifetimeSave: LifetimeSave = { ...DEFAULT_SAVE };
  private resolvedRecords: ResolvedRecord[] = [];
  private activeReframeText: string | null = null;
  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;
  private toastTimeout = 0;
  private wasInResonantZone = false;
  private keysHeld = new Set<string>();
  private lastGamepadStep = 0;

  public state: GameRuntimeState = {
    screen: 'title',
    score: 0,
    lives: 1,
    clarity: 12,
    zoom: 0.08,
    targetZoom: 0.08,
    fulcrumAngle: -0.28,
    dilemmaIndex: 0,
    totalDilemmas: DILEMMAS.length,
    resolvedCount: 0,
    starlightCaught: 0,
    inResonantZone: false,
    dilemmaResolvedAwaitingNext: false,
    player: {
      x: 640,
      y: 300,
      zoom: 0.08,
      stage: 0,
    },
  };

  // DOM elements
  private elTitleOverlay!: HTMLElement;
  private elTitleMeta!: HTMLElement;
  private elStartBtn!: HTMLButtonElement;
  private elHud!: HTMLElement;
  private elDilemmaCounter!: HTMLElement;
  private elScoreValue!: HTMLElement;
  private elClarityFill!: HTMLElement;
  private elClarityPct!: HTMLElement;
  private elMuteBtn!: HTMLButtonElement;
  private elStarlightToast!: HTMLElement;
  private elStarlightTitle!: HTMLElement;
  private elStarlightBody!: HTMLElement;

  private elBottomDock!: HTMLElement;
  private elDilemmaCategory!: HTMLElement;
  private elDilemmaTitle!: HTMLElement;
  private elHorizonBadge!: HTMLElement;
  private elThoughtText!: HTMLElement;
  private elZoomSlider!: HTMLInputElement;
  private elResonantMarker!: HTMLElement;
  private elLensButtons!: NodeListOf<HTMLButtonElement>;
  private elReframeArea!: HTMLElement;
  private elCuriosityBtn!: HTMLButtonElement;
  private elKindnessBtn!: HTMLButtonElement;
  private elCuriosityPreview!: HTMLElement;
  private elKindnessPreview!: HTMLElement;
  private elResolvedArea!: HTMLElement;
  private elResolvedMemoryText!: HTMLElement;
  private elNextDilemmaBtn!: HTMLButtonElement;
  private elZoomHint!: HTMLElement;

  private elCompleteOverlay!: HTMLElement;
  private elCompleteArchetype!: HTMLElement;
  private elCompleteStats!: HTMLElement;
  private elCompleteList!: HTMLElement;
  private elReplayBtn!: HTMLButtonElement;

  constructor() {
    this.cacheDom();
    this.sound = new SoundEngine();

    const canvas = document.getElementById('cosmos-canvas') as HTMLCanvasElement;
    this.cosmos = new CosmosCanvas(canvas, {
      onZoomDragDelta: (delta) => this.nudgeZoom(delta),
      onStarlightCollected: (prompt) => this.handleStarlightCollected(prompt),
    });

    this.bindUiEvents();
    this.registerWindowHandle();
    this.hydrateSave();
    this.sound.preload();
    this.updateMuteButton();
    this.syncUi();

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private cacheDom(): void {
    this.elTitleOverlay = document.getElementById('title-overlay')!;
    this.elTitleMeta = document.getElementById('title-meta')!;
    this.elStartBtn = document.getElementById('start-btn') as HTMLButtonElement;

    this.elHud = document.getElementById('hud-top')!;
    this.elDilemmaCounter = document.getElementById('hud-dilemma-counter')!;
    this.elScoreValue = document.getElementById('hud-score-value')!;
    this.elClarityFill = document.getElementById('hud-clarity-fill')!;
    this.elClarityPct = document.getElementById('hud-clarity-pct')!;
    this.elMuteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

    this.elStarlightToast = document.getElementById('starlight-toast')!;
    this.elStarlightTitle = document.getElementById('starlight-toast-title')!;
    this.elStarlightBody = document.getElementById('starlight-toast-body')!;

    this.elBottomDock = document.getElementById('bottom-dock')!;
    this.elDilemmaCategory = document.getElementById('dilemma-category')!;
    this.elDilemmaTitle = document.getElementById('dilemma-title')!;
    this.elHorizonBadge = document.getElementById('horizon-badge')!;
    this.elThoughtText = document.getElementById('thought-text')!;
    this.elZoomSlider = document.getElementById('zoom-slider') as HTMLInputElement;
    this.elResonantMarker = document.getElementById('resonant-marker')!;
    this.elLensButtons = document.querySelectorAll<HTMLButtonElement>('.lens-pill');

    this.elReframeArea = document.getElementById('reframe-area')!;
    this.elCuriosityBtn = document.getElementById('reframe-curiosity-btn') as HTMLButtonElement;
    this.elKindnessBtn = document.getElementById('reframe-kindness-btn') as HTMLButtonElement;
    this.elCuriosityPreview = document.getElementById('reframe-curiosity-preview')!;
    this.elKindnessPreview = document.getElementById('reframe-kindness-preview')!;

    this.elResolvedArea = document.getElementById('resolved-area')!;
    this.elResolvedMemoryText = document.getElementById('resolved-memory-text')!;
    this.elNextDilemmaBtn = document.getElementById('next-dilemma-btn') as HTMLButtonElement;
    this.elZoomHint = document.getElementById('zoom-hint')!;

    this.elCompleteOverlay = document.getElementById('complete-overlay')!;
    this.elCompleteArchetype = document.getElementById('complete-archetype')!;
    this.elCompleteStats = document.getElementById('complete-stats')!;
    this.elCompleteList = document.getElementById('complete-list')!;
    this.elReplayBtn = document.getElementById('replay-btn') as HTMLButtonElement;
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<Partial<LifetimeSave>>(SAVE_KEY, DEFAULT_SAVE);
      this.lifetimeSave = {
        schemaVersion: 1,
        sessionsCompleted: Number.isFinite(loaded.sessionsCompleted)
          ? Number(loaded.sessionsCompleted)
          : 0,
        bestSerenityScore: Number.isFinite(loaded.bestSerenityScore)
          ? Number(loaded.bestSerenityScore)
          : 0,
        totalReflections: Number.isFinite(loaded.totalReflections)
          ? Number(loaded.totalReflections)
          : 0,
        totalStarlightCaught: Number.isFinite(loaded.totalStarlightCaught)
          ? Number(loaded.totalStarlightCaught)
          : 0,
      };
      if (this.lifetimeSave.sessionsCompleted > 0) {
        this.elTitleMeta.textContent = `Journeys Completed: ${this.lifetimeSave.sessionsCompleted}  ·  Best Serenity: ${this.lifetimeSave.bestSerenityScore}`;
        this.elTitleMeta.classList.remove('hidden');
      }
    } catch {
      this.lifetimeSave = { ...DEFAULT_SAVE };
    }
  }

  private persistLifetimeSave(): void {
    void saveState(SAVE_KEY, this.lifetimeSave);
  }

  private getCurrentDilemma(): DilemmaScenario {
    return DILEMMAS[clamp(this.state.dilemmaIndex, 0, DILEMMAS.length - 1)];
  }

  public startGame = (): void => {
    this.sound.unlockAndStartBgm();
    this.sound.playUiClick();

    this.resolvedRecords = [];
    this.activeReframeText = null;
    this.wasInResonantZone = false;
    this.state.screen = 'playing';
    this.state.score = 0;
    this.state.clarity = 12;
    this.state.dilemmaIndex = 0;
    this.state.resolvedCount = 0;
    this.state.starlightCaught = 0;
    this.state.zoom = 0.06;
    this.state.targetZoom = 0.06;
    this.state.fulcrumAngle = -0.3;
    this.state.inResonantZone = false;
    this.state.dilemmaResolvedAwaitingNext = false;

    this.cosmos.resetForNewSession();
    this.syncUi();
  };

  public setZoom = (value: number): void => {
    const clamped = clamp(value, 0, 1);
    this.state.targetZoom = clamped;
    if (this.state.screen === 'playing') {
      this.sound.playZoomChime(clamped);
    }
  };

  private nudgeZoom(delta: number): void {
    if (this.state.screen !== 'playing' || this.state.dilemmaResolvedAwaitingNext) return;
    this.sound.unlockAndStartBgm();
    this.setZoom(this.state.targetZoom + delta);
  }

  private handleChooseReframe(choice: ReframeChoice): void {
    if (this.state.screen !== 'playing' || this.state.dilemmaResolvedAwaitingNext) return;
    this.sound.unlockAndStartBgm();
    this.sound.playResolutionChord();
    navigator.vibrate?.(18);

    const dilemma = this.getCurrentDilemma();
    this.activeReframeText = choice.reframedMemory;
    this.state.dilemmaResolvedAwaitingNext = true;
    this.state.resolvedCount++;
    this.state.clarity = clamp(this.state.clarity + choice.calmBonus, 0, 100);
    this.state.score += 100 + Math.round(this.state.zoom * 50);

    this.resolvedRecords.push({
      dilemmaId: dilemma.id,
      category: dilemma.category,
      title: dilemma.title,
      tone: choice.tone,
      reframedMemory: choice.reframedMemory,
    });

    this.cosmos.emitSoothingRipple(true);
    this.syncUi();
  }

  private handleNextDilemma(): void {
    if (!this.state.dilemmaResolvedAwaitingNext) return;
    this.sound.playUiClick();

    if (this.state.dilemmaIndex + 1 >= DILEMMAS.length) {
      this.completeSession();
      return;
    }

    this.state.dilemmaIndex++;
    this.state.dilemmaResolvedAwaitingNext = false;
    this.activeReframeText = null;
    this.wasInResonantZone = false;
    this.state.targetZoom = 0.06;
    this.cosmos.exciteTurbulenceForNewDilemma();
    this.syncUi();
  }

  private completeSession(): void {
    this.state.screen = 'gameover';
    this.state.dilemmaResolvedAwaitingNext = false;
    this.state.targetZoom = 0.96;
    this.state.clarity = Math.min(100, Math.max(this.state.clarity, 96));

    this.lifetimeSave.sessionsCompleted += 1;
    this.lifetimeSave.bestSerenityScore = Math.max(
      this.lifetimeSave.bestSerenityScore,
      this.state.score
    );
    this.lifetimeSave.totalReflections += this.resolvedRecords.length;
    this.lifetimeSave.totalStarlightCaught += this.state.starlightCaught;
    this.persistLifetimeSave();

    this.cosmos.emitSoothingRipple(true);
    this.renderCompleteScreen();
    this.syncUi();
  }

  private renderCompleteScreen(): void {
    const curiosityCount = this.resolvedRecords.filter((r) => r.tone === 'curiosity').length;
    const kindnessCount = this.resolvedRecords.filter((r) => r.tone === 'kindness').length;

    let archetype = 'Balanced Stargazer';
    if (curiosityCount >= kindnessCount + 2) {
      archetype = 'Curiosity Voyager';
    } else if (kindnessCount >= curiosityCount + 2) {
      archetype = 'Kindness Weaver';
    }

    this.elCompleteArchetype.textContent = `Compass Bearing: ${archetype}`;
    this.elCompleteStats.innerHTML = `
      <div class="stat-chip"><span class="stat-label">Cosmic Clarity</span><strong>${Math.round(this.state.clarity)}%</strong></div>
      <div class="stat-chip"><span class="stat-label">Serenity Score</span><strong>${this.state.score}</strong></div>
      <div class="stat-chip"><span class="stat-label">Starlight Insights</span><strong>${this.state.starlightCaught}</strong></div>
    `;

    this.elCompleteList.innerHTML = this.resolvedRecords
      .map(
        (rec) => `
        <div class="memory-item">
          <div class="memory-item-head">
            <span class="memory-cat">${rec.category}</span>
            <span class="memory-tone tone-${rec.tone}">${rec.tone === 'curiosity' ? 'Curiosity' : 'Kindness'}</span>
          </div>
          <p class="memory-quote">“${rec.reframedMemory}”</p>
        </div>
      `
      )
      .join('');
  }

  private handleStarlightCollected(prompt: StarlightPrompt): void {
    this.sound.unlockAndStartBgm();
    this.sound.playStarlightSparkle();
    navigator.vibrate?.(12);

    this.state.starlightCaught++;
    this.state.clarity = clamp(this.state.clarity + 6, 0, 100);
    this.state.score += 35;

    this.elStarlightTitle.textContent = `✦ ${prompt.question}`;
    this.elStarlightBody.textContent = prompt.insight;
    this.elStarlightToast.classList.add('visible');

    window.clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.elStarlightToast.classList.remove('visible');
    }, 4800);

    this.syncHudOnly();
  }

  private updateMuteButton(): void {
    const muted = this.sound.isMuted();
    this.elMuteBtn.setAttribute('aria-pressed', String(muted));
    this.elMuteBtn.title = muted ? 'Unmute Sound' : 'Mute Sound';
    this.elMuteBtn.innerHTML = muted
      ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
      : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  }

  private bindUiEvents(): void {
    this.elStartBtn.addEventListener('click', () => this.startGame());
    this.elReplayBtn.addEventListener('click', () => this.startGame());

    this.elMuteBtn.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteButton();
    });

    this.elZoomSlider.addEventListener('input', () => {
      this.sound.unlockAndStartBgm();
      const val = Number(this.elZoomSlider.value) / 100;
      this.setZoom(val);
    });

    this.elLensButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.state.dilemmaResolvedAwaitingNext) return;
        this.sound.unlockAndStartBgm();
        const idx = Number(btn.dataset.lensIndex ?? 0);
        const lens = HORIZON_LENSES[idx];
        if (lens) {
          this.setZoom(lens.zoomValue);
        }
      });
    });

    this.elCuriosityBtn.addEventListener('click', () => {
      const dilemma = this.getCurrentDilemma();
      this.handleChooseReframe(dilemma.reframes[0]);
    });

    this.elKindnessBtn.addEventListener('click', () => {
      const dilemma = this.getCurrentDilemma();
      this.handleChooseReframe(dilemma.reframes[1]);
    });

    this.elNextDilemmaBtn.addEventListener('click', () => {
      this.handleNextDilemma();
    });

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.keysHeld.add(e.code);

    if (this.state.screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      this.startGame();
      return;
    }

    if (this.state.screen === 'gameover' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      this.startGame();
      return;
    }

    if (this.state.screen !== 'playing') return;

    if (e.code === 'Digit1') this.setZoom(HORIZON_LENSES[0].zoomValue);
    else if (e.code === 'Digit2') this.setZoom(HORIZON_LENSES[1].zoomValue);
    else if (e.code === 'Digit3') this.setZoom(HORIZON_LENSES[2].zoomValue);
    else if (e.code === 'Digit4') this.setZoom(HORIZON_LENSES[3].zoomValue);
    else if (e.code === 'Space') {
      e.preventDefault();
      if (this.state.dilemmaResolvedAwaitingNext) {
        this.handleNextDilemma();
      } else {
        this.cosmos.collectNearestActiveDrift();
      }
    } else if (e.code === 'Enter' && this.state.dilemmaResolvedAwaitingNext) {
      e.preventDefault();
      this.handleNextDilemma();
    } else if (e.code === 'KeyM') {
      this.sound.toggleMute();
      this.updateMuteButton();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keysHeld.delete(e.code);
  };

  private handleResize = (): void => {
    this.cosmos.resize();
  };

  private pollInputs(dt: number): void {
    if (this.state.screen !== 'playing' || this.state.dilemmaResolvedAwaitingNext) return;

    let zoomDelta = 0;
    if (this.keysHeld.has('ArrowRight') || this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowUp') || this.keysHeld.has('KeyW')) {
      zoomDelta += 0.42 * dt;
    }
    if (this.keysHeld.has('ArrowLeft') || this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowDown') || this.keysHeld.has('KeyS')) {
      zoomDelta -= 0.42 * dt;
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      const ax = pad.axes[0] ?? 0;
      const ay = -(pad.axes[1] ?? 0);
      if (Math.abs(ax) > 0.2) zoomDelta += ax * 0.48 * dt;
      if (Math.abs(ay) > 0.2) zoomDelta += ay * 0.48 * dt;

      const now = performance.now();
      if (pad.buttons[0]?.pressed && now - this.lastGamepadStep > 350) {
        this.lastGamepadStep = now;
        if (this.state.inResonantZone) {
          this.handleChooseReframe(this.getCurrentDilemma().reframes[0]);
        } else {
          this.cosmos.collectNearestActiveDrift();
        }
      }
      if (pad.buttons[1]?.pressed && now - this.lastGamepadStep > 350) {
        this.lastGamepadStep = now;
        if (this.state.inResonantZone) {
          this.handleChooseReframe(this.getCurrentDilemma().reframes[1]);
        }
      }
    }

    if (Math.abs(zoomDelta) > 0.0001) {
      this.setZoom(this.state.targetZoom + zoomDelta);
    }
  }

  private stepSimulation(dt: number): void {
    const safeDt = Math.min(0.1, Math.max(0, dt));
    this.pollInputs(safeDt);

    // Title screen gentle breathing motion
    if (this.state.screen === 'title') {
      const t = performance.now() * 0.0004;
      this.state.targetZoom = 0.52 + Math.sin(t) * 0.22;
    }

    // Smoothly interpolate perspective zoom
    this.state.zoom += (this.state.targetZoom - this.state.zoom) * Math.min(1, safeDt * 6.5);

    // Fulcrum balance angle: negative = heavy anxious left, 0 = balanced, positive = serene wonder right
    const targetFulcrum = this.state.dilemmaResolvedAwaitingNext
      ? 0.14
      : -0.32 + this.state.zoom * 0.46;
    this.state.fulcrumAngle +=
      (targetFulcrum - this.state.fulcrumAngle) * Math.min(1, safeDt * 5.2);

    const dilemma = this.getCurrentDilemma();
    const inResonant =
      this.state.screen === 'playing' &&
      !this.state.dilemmaResolvedAwaitingNext &&
      this.state.zoom >= dilemma.targetZoomMin;

    if (inResonant && !this.wasInResonantZone) {
      this.sound.playResonantLock();
    }
    this.wasInResonantZone = inResonant;
    this.state.inResonantZone = inResonant;

    const stage = getStageForZoom(this.state.zoom);
    const center = this.cosmos.getStageCenter();
    this.state.player = {
      x: Math.round(center.x),
      y: Math.round(center.y),
      zoom: Number(this.state.zoom.toFixed(3)),
      stage,
    };

    const topSafePx = this.state.screen === 'playing' ? 68 : 24;
    const dockRect =
      this.state.screen === 'playing' ? this.elBottomDock.getBoundingClientRect() : null;
    const bottomSafePx = dockRect && dockRect.height > 0 ? dockRect.height + 16 : 24;

    const renderState = {
      screen: this.state.screen,
      zoom: this.state.zoom,
      clarity: this.state.clarity,
      fulcrumAngle: this.state.fulcrumAngle,
      resonantZoom: dilemma.resonantZoom,
      inResonantZone: this.state.inResonantZone,
      dilemmaResolved: this.state.dilemmaResolvedAwaitingNext,
      topSafePx,
      bottomSafePx,
    };

    this.cosmos.update(safeDt, renderState);
    this.cosmos.render(renderState);

    if (this.state.screen === 'playing') {
      this.syncDynamicPlayingElements(dilemma, stage);
    }
  }

  private syncDynamicPlayingElements(dilemma: DilemmaScenario, stage: HorizonStageIndex): void {
    const sliderPct = Math.round(this.state.zoom * 100);
    if (document.activeElement !== this.elZoomSlider) {
      this.elZoomSlider.value = String(sliderPct);
    }

    const lens = HORIZON_LENSES[stage];
    this.elHorizonBadge.textContent = lens.fullLabel;
    this.elHorizonBadge.classList.toggle('is-resonant', this.state.inResonantZone);

    if (!this.state.dilemmaResolvedAwaitingNext) {
      this.elThoughtText.textContent = dilemma.thoughts[stage];
    }

    this.elLensButtons.forEach((btn) => {
      const idx = Number(btn.dataset.lensIndex ?? 0);
      btn.classList.toggle('active', idx === stage);
    });

    this.elReframeArea.classList.toggle(
      'hidden',
      !this.state.inResonantZone || this.state.dilemmaResolvedAwaitingNext
    );
    this.elZoomHint.classList.toggle(
      'hidden',
      this.state.inResonantZone || this.state.dilemmaResolvedAwaitingNext
    );
  }

  private syncHudOnly(): void {
    this.elDilemmaCounter.textContent = `Dilemma ${Math.min(
      this.state.dilemmaIndex + 1,
      DILEMMAS.length
    )} / ${DILEMMAS.length}`;
    this.elScoreValue.textContent = String(this.state.score);
    const pct = Math.round(this.state.clarity);
    this.elClarityFill.style.width = `${pct}%`;
    this.elClarityPct.textContent = `${pct}%`;
  }

  private syncUi(): void {
    const isTitle = this.state.screen === 'title';
    const isPlaying = this.state.screen === 'playing';
    const isComplete = this.state.screen === 'gameover';

    this.elTitleOverlay.classList.toggle('hidden', !isTitle);
    this.elHud.classList.toggle('hidden', !isPlaying);
    this.elBottomDock.classList.toggle('hidden', !isPlaying);
    this.elCompleteOverlay.classList.toggle('hidden', !isComplete);

    if (!isPlaying) return;

    const dilemma = this.getCurrentDilemma();
    const stage = getStageForZoom(this.state.zoom);

    this.syncHudOnly();
    this.elDilemmaCategory.textContent = dilemma.category;
    this.elDilemmaTitle.textContent = dilemma.title;
    this.elResonantMarker.style.left = `${Math.round(dilemma.resonantZoom * 100)}%`;

    this.elCuriosityPreview.textContent = dilemma.reframes[0].reframedMemory;
    this.elKindnessPreview.textContent = dilemma.reframes[1].reframedMemory;

    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    this.elZoomHint.textContent = isTouch
      ? 'Slide or drag upward to zoom out toward the golden horizon'
      : 'Zoom out with the slider, scroll wheel, or arrow keys to unlock clarity';

    this.elResolvedArea.classList.toggle('hidden', !this.state.dilemmaResolvedAwaitingNext);
    if (this.state.dilemmaResolvedAwaitingNext && this.activeReframeText) {
      this.elResolvedMemoryText.textContent = `“${this.activeReframeText}”`;
      this.elNextDilemmaBtn.textContent =
        this.state.dilemmaIndex + 1 >= DILEMMAS.length
          ? 'View Meaning Compass'
          : 'Next Dilemma →';
    }

    this.syncDynamicPlayingElements(dilemma, stage);
  }

  private loop = (timestamp: number): void => {
    const dt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;

    if (!this.paused) {
      this.stepSimulation(dt);
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private registerWindowHandle(): void {
    window.game = {
      state: this.state,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastTimestamp = performance.now();
      },
      setZoom: (value: number) => {
        this.setZoom(value);
        this.stepSimulation(0.016);
      },
      startGame: () => {
        this.startGame();
      },
    };
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);
    this.cosmos.dispose();
    this.sound.dispose();
  }
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed even if FontFaceSet rejects
  }
  new CosmicMeaningCompassApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void boot());
} else {
  void boot();
}
