import { HUB_COST, VICTORY_SCORE } from './constants';
import type { GameStateSnapshot, SeasonEventKind, ToolMode } from './types';

export interface UIHooks {
  onStart: () => void;
  onRestart: () => void;
  onContinueEndless: () => void;
  onSelectMode: (mode: ToolMode) => void;
  onToggleMute: () => boolean;
  onToggleHelp: (open: boolean) => void;
}

export class GameUI {
  private hudTop = document.getElementById('hud-top') as HTMLElement;
  private hudBottom = document.getElementById('hud-bottom') as HTMLElement;
  private eventBanner = document.getElementById('event-banner') as HTMLElement;
  private scoreEl = document.getElementById('hud-score') as HTMLElement;
  private biomassEl = document.getElementById('hud-biomass') as HTMLElement;
  private canopyBar = document.getElementById('hud-canopy-bar') as HTMLElement;
  private canopyText = document.getElementById('hud-canopy-text') as HTMLElement;
  private seasonEl = document.getElementById('hud-season') as HTMLElement;

  private btnWeave = document.getElementById('btn-mode-weave') as HTMLButtonElement;
  private btnHub = document.getElementById('btn-mode-hub') as HTMLButtonElement;
  private btnPrune = document.getElementById('btn-mode-prune') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
  private btnHelpClose = document.getElementById('btn-help-close') as HTMLButtonElement;

  private modalTitle = document.getElementById('modal-title') as HTMLElement;
  private modalHelp = document.getElementById('modal-help') as HTMLElement;
  private modalEnd = document.getElementById('modal-end') as HTMLElement;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private btnEndless = document.getElementById('btn-endless') as HTMLButtonElement;

  private endKicker = document.getElementById('end-kicker') as HTMLElement;
  private endTitle = document.getElementById('end-title') as HTMLElement;
  private endDesc = document.getElementById('end-desc') as HTMLElement;
  private endScore = document.getElementById('end-score') as HTMLElement;
  private endBest = document.getElementById('end-best') as HTMLElement;
  private endSeasons = document.getElementById('end-seasons') as HTMLElement;

  constructor(private hooks: UIHooks, initialMuted: boolean) {
    this.updateMuteIcon(initialMuted);

    // Device-aware control hint
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    const hintEl = document.getElementById('copy-weave-hint');
    if (hintEl && coarse) {
      hintEl.textContent = 'Tap one node then tap another (or drag) to weave glowing golden filaments.';
    }

    this.btnStart.addEventListener('click', () => this.hooks.onStart());
    this.btnRestart.addEventListener('click', () => this.hooks.onRestart());
    this.btnEndless.addEventListener('click', () => this.hooks.onContinueEndless());

    this.btnWeave.addEventListener('click', () => this.hooks.onSelectMode('weave'));
    this.btnHub.addEventListener('click', () => this.hooks.onSelectMode('hub'));
    this.btnPrune.addEventListener('click', () => this.hooks.onSelectMode('prune'));

    this.btnMute.addEventListener('click', () => {
      const muted = this.hooks.onToggleMute();
      this.updateMuteIcon(muted);
    });

    this.btnHelp.addEventListener('click', () => {
      this.modalHelp.classList.remove('hidden');
      this.hooks.onToggleHelp(true);
    });
    this.btnHelpClose.addEventListener('click', () => {
      this.modalHelp.classList.add('hidden');
      this.hooks.onToggleHelp(false);
    });
  }

  public updateMuteIcon(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public showBanner(text: string, kind: SeasonEventKind): void {
    if (!text || kind === 'calm') {
      this.eventBanner.style.display = 'none';
      this.eventBanner.className = '';
      this.eventBanner.textContent = '';
      return;
    }
    this.eventBanner.textContent = text;
    this.eventBanner.className = kind;
    this.eventBanner.style.display = 'block';
  }

  public render(snap: GameStateSnapshot): void {
    const playing = snap.screen === 'playing';
    this.hudTop.style.display = playing ? 'flex' : 'none';
    this.hudBottom.style.display = playing ? 'flex' : 'none';

    this.modalTitle.classList.toggle('hidden', snap.screen !== 'title');
    this.modalEnd.classList.toggle('hidden', snap.screen !== 'victory' && snap.screen !== 'gameover');

    if (snap.screen === 'victory' || snap.screen === 'gameover') {
      this.modalHelp.classList.add('hidden');
      this.showBanner('', 'calm');
      const isWin = snap.screen === 'victory';
      this.endKicker.textContent = isWin ? 'Symbiotic Harmony Reached' : 'Canopy Collapse';
      this.endTitle.textContent = isWin ? 'The Grove Flourishes!' : 'The Roots Grew Silent';
      this.endDesc.textContent = isWin
        ? 'Your glowing mycorrhizal network has united the forest floor, nourishing every sunlit canopy tree and deep-soil fungus.'
        : 'Too many sunlit trees starved or fell to insects and parasites. Reweave the subterranean web to restore the grove.';
      this.endScore.textContent = String(snap.score);
      this.endBest.textContent = String(snap.bestScore);
      this.endSeasons.textContent = String(snap.seasonIndex + 1);
      this.btnEndless.classList.toggle('hidden', !isWin);
    }

    // Update top HUD values
    this.scoreEl.textContent = snap.endless
      ? `${snap.score} ★`
      : `${snap.score} / ${VICTORY_SCORE}`;
    this.biomassEl.textContent = String(snap.biomass);
    this.seasonEl.textContent = snap.seasonName;

    const health = Math.max(0, Math.min(100, snap.canopyHealth));
    this.canopyBar.style.width = `${health}%`;
    this.canopyText.textContent = `${health}%`;
    if (health > 60) {
      this.canopyBar.style.backgroundColor = '#7ae582';
      this.canopyText.className = 'hud-value green';
    } else if (health > 30) {
      this.canopyBar.style.backgroundColor = '#ffd166';
      this.canopyText.className = 'hud-value gold';
    } else {
      this.canopyBar.style.backgroundColor = '#ff6b6b';
      this.canopyText.className = 'hud-value danger';
    }

    // Active tool button states
    this.btnWeave.classList.toggle('active', snap.mode === 'weave');
    this.btnHub.classList.toggle('active', snap.mode === 'hub');
    this.btnPrune.classList.toggle('active', snap.mode === 'prune');
    this.btnHub.textContent = `❂ Build Hub (${HUB_COST})`;
    this.btnHub.style.opacity = snap.biomass >= HUB_COST ? '1' : '0.68';
  }
}
