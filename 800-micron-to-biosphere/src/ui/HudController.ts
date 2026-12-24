import type { BiosphereSim } from '../sim/BiosphereSim';
import { PANELS, SCALE_ORDER } from '../sim/BiosphereSim';
import type { GameMode, SavedProgress, ScaleId, ViewMode } from '../types';

export interface HudCallbacks {
  onStartMode: (mode: GameMode) => void;
  onSelectView: (view: ViewMode) => void;
  onTogglePause: () => void;
  onToggleMute: () => boolean;
}

const SCALE_TIPS: Record<ViewMode, string> = {
  overview: 'Overview: Click/tap any panel to act, or press 1–4 / tap the bottom dock to zoom in.',
  cell: 'Host Cell (10⁻⁶ m): Click or drag to rally macrophages & engulf invading spiky pathogens.',
  ant: 'Ant Colony (10⁻² m): Tap top leaf alcoves to harvest, bottom waste mounds to clear, center to tend.',
  forest: 'Forest Web (10² m): Tap stressed trees or the central hub to pulse mycorrhizal nutrients.',
  earth: 'Climate Engine (10⁷ m): Tap amber CO₂ plumes to scrub carbon & clouds to boost albedo cooling.',
};

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function healthColor(h: number): string {
  if (h >= 70) return '#34e89e';
  if (h >= 40) return '#ffb84d';
  return '#ff5678';
}

export class HudController {
  private topBar = document.getElementById('top-bar')!;
  private bottomDock = document.getElementById('bottom-dock')!;
  private graceBanner = document.getElementById('grace-banner')!;
  private graceTitle = document.getElementById('grace-title')!;
  private graceSub = document.getElementById('grace-sub')!;
  private graceZoomBtn = document.getElementById('grace-zoom-btn') as HTMLButtonElement;
  private contextTip = document.getElementById('context-tip')!;

  private modeBadge = document.getElementById('mode-badge')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudStability = document.getElementById('hud-stability')!;
  private hudTime = document.getElementById('hud-time')!;
  private btnLaunchBiosphere = document.getElementById('btn-launch-biosphere') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;

  private titleOverlay = document.getElementById('title-overlay')!;
  private titleBest = document.getElementById('title-best')!;
  private btnStartBiosphere = document.getElementById('btn-start-biosphere') as HTMLButtonElement;
  private btnStartPetri = document.getElementById('btn-start-petri') as HTMLButtonElement;

  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private gameoverReason = document.getElementById('gameover-reason')!;
  private goScore = document.getElementById('go-score')!;
  private goTime = document.getElementById('go-time')!;
  private goBest = document.getElementById('go-best')!;
  private btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;
  private btnGoPetri = document.getElementById('btn-go-petri') as HTMLButtonElement;

  private scaleBtns: HTMLButtonElement[] = [];
  private scaleBars: Record<ViewMode, HTMLElement>;

  private currentGraceTarget: ScaleId | null = null;

  constructor(private callbacks: HudCallbacks) {
    this.scaleBars = {
      overview: document.getElementById('bar-overview')!,
      cell: document.getElementById('bar-cell')!,
      ant: document.getElementById('bar-ant')!,
      forest: document.getElementById('bar-forest')!,
      earth: document.getElementById('bar-earth')!,
    };

    this.scaleBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.scale-btn'));
    for (const btn of this.scaleBtns) {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view as ViewMode;
        if (view) this.callbacks.onSelectView(view);
      });
    }

    this.btnStartBiosphere.addEventListener('click', () => this.callbacks.onStartMode('biosphere'));
    this.btnStartPetri.addEventListener('click', () => this.callbacks.onStartMode('petri'));
    this.btnLaunchBiosphere.addEventListener('click', () => this.callbacks.onStartMode('biosphere'));
    this.btnRetry.addEventListener('click', () => this.callbacks.onStartMode('biosphere'));
    this.btnGoPetri.addEventListener('click', () => this.callbacks.onStartMode('petri'));

    this.btnPause.addEventListener('click', () => this.callbacks.onTogglePause());
    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
    });

    this.graceZoomBtn.addEventListener('click', () => {
      if (this.currentGraceTarget) {
        this.callbacks.onSelectView(this.currentGraceTarget);
      }
    });
  }

  setReady(muted: boolean): void {
    this.btnStartBiosphere.disabled = false;
    this.btnStartPetri.disabled = false;
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  updateBest(progress: SavedProgress): void {
    if (progress.bestScore > 0) {
      this.titleBest.textContent = `BEST HARMONY: ${Math.floor(progress.bestScore)} • LONGEST RUN: ${formatTime(progress.bestTimeSec)}`;
    } else {
      this.titleBest.textContent = 'Tip: Try Warmup Culture (Petri Dish) for a cozy zero-risk sandbox first.';
    }
    this.goBest.textContent = String(Math.floor(progress.bestScore));
  }

  sync(sim: BiosphereSim, view: ViewMode, progress: SavedProgress): void {
    const isTitle = sim.screen === 'title';
    const isPlaying = sim.screen === 'playing';
    const isGameOver = sim.screen === 'gameover';

    this.titleOverlay.classList.toggle('hud-hidden', !isTitle);
    this.gameoverOverlay.classList.toggle('hud-hidden', !isGameOver);
    this.topBar.classList.toggle('hud-hidden', !isPlaying);
    this.bottomDock.classList.toggle('hud-hidden', !isPlaying);

    if (isGameOver) {
      this.gameoverReason.textContent = sim.collapseReason || 'A critical biological scale collapsed.';
      this.goScore.textContent = String(Math.floor(sim.score));
      this.goTime.textContent = formatTime(sim.elapsed);
      this.goBest.textContent = String(Math.max(Math.floor(progress.bestScore), Math.floor(sim.score)));
    }

    if (!isPlaying) {
      this.graceBanner.classList.add('hud-hidden');
      this.contextTip.classList.add('hud-hidden');
      return;
    }

    // Mode badge & Petri launch CTA
    const isPetri = sim.mode === 'petri';
    this.modeBadge.textContent = isPetri ? 'PETRI DISH (SAFE)' : sim.synergyActive ? 'SYNERGY ×2' : 'BIOSPHERE';
    this.modeBadge.classList.toggle('petri', isPetri || sim.synergyActive);
    this.btnLaunchBiosphere.classList.toggle('hud-hidden', !isPetri);

    // Top counters
    const avgHealth =
      (sim.scales.cell.health +
        sim.scales.ant.health +
        sim.scales.forest.health +
        sim.scales.earth.health) /
      4;
    this.hudScore.textContent = String(Math.floor(sim.score));
    this.hudScore.classList.toggle('synergy', sim.synergyActive);
    this.hudStability.textContent = `${Math.round(avgHealth)}%`;
    this.hudStability.style.color = healthColor(avgHealth);
    this.hudTime.textContent = formatTime(sim.elapsed);
    this.btnPause.textContent = sim.paused ? 'RESUME' : 'PAUSE';

    // Grace Window Banner
    this.currentGraceTarget = sim.graceScale;
    this.graceBanner.classList.toggle('hud-hidden', !sim.graceActive);
    if (sim.graceActive && sim.graceScale) {
      const p = PANELS[sim.graceScale];
      this.graceTitle.textContent = `GRACE WINDOW — ${sim.graceRemaining.toFixed(1)}s`;
      this.graceSub.textContent = `${p.label} critical (${Math.round(sim.scales[sim.graceScale].health)}%)! Patch above 45% to stabilize.`;
      this.graceZoomBtn.textContent = view === sim.graceScale ? 'PATCH NOW!' : `ZOOM TO ${p.label}`;
    }

    // Context Tip (show when zoomed into a scale or in Petri Dish, hide during Grace Banner to avoid stacking clutter)
    const showTip = !sim.graceActive && (view !== 'overview' || isPetri);
    this.contextTip.classList.toggle('hud-hidden', !showTip);
    if (showTip) {
      this.contextTip.textContent = isPetri && view === 'overview'
        ? 'Warmup Culture (Zero-Risk): Tap any panel or zoom 1–4 to practice tools freely.'
        : SCALE_TIPS[view];
    }

    // Bottom Dock bars & active/critical highlights
    this.scaleBars.overview.style.width = `${Math.round(avgHealth)}%`;
    this.scaleBars.overview.style.backgroundColor = healthColor(avgHealth);

    for (const s of SCALE_ORDER) {
      const h = Math.round(sim.scales[s].health);
      this.scaleBars[s].style.width = `${h}%`;
      this.scaleBars[s].style.backgroundColor = healthColor(h);
    }

    for (const btn of this.scaleBtns) {
      const v = btn.dataset.view as ViewMode;
      btn.classList.toggle('active', v === view);
      const isCrit = v !== 'overview' && sim.scales[v as ScaleId].health <= 28;
      btn.classList.toggle('critical', isCrit);
    }
  }
}
