import type { GameSnapshot } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onNextRound: () => void;
  onRestart: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
}

export class HudOverlay {
  private hudTop: HTMLElement;
  private roundEl: HTMLElement;
  private hydrationPctEl: HTMLElement;
  private hydrationBarEl: HTMLElement;
  private timerEl: HTMLElement;
  private scoreEl: HTMLElement;
  private btnMute: HTMLButtonElement;
  private btnPause: HTMLButtonElement;
  private statusBanner: HTMLElement;

  private titleOverlay: HTMLElement;
  private btnStart: HTMLButtonElement;
  private titleControlsHint: HTMLElement;

  private modalOverlay: HTMLElement;
  private modalTag: HTMLElement;
  private modalTitle: HTMLElement;
  private modalDesc: HTMLElement;
  private modalStats: HTMLElement;
  private btnModalPrimary: HTMLButtonElement;

  private bannerTimer: number | null = null;
  private lastScreen: string = '';
  private modalAction: (() => void) | null = null;

  constructor(private callbacks: HudCallbacks) {
    this.hudTop = document.getElementById('hud-top')!;
    this.roundEl = document.getElementById('hud-round')!;
    this.hydrationPctEl = document.getElementById('hud-hydration-pct')!;
    this.hydrationBarEl = document.getElementById('hud-hydration-bar')!;
    this.timerEl = document.getElementById('hud-timer')!;
    this.scoreEl = document.getElementById('hud-score')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
    this.statusBanner = document.getElementById('status-banner')!;

    this.titleOverlay = document.getElementById('overlay-title')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.titleControlsHint = document.getElementById('title-controls-hint')!;

    this.modalOverlay = document.getElementById('overlay-modal')!;
    this.modalTag = document.getElementById('modal-tag')!;
    this.modalTitle = document.getElementById('modal-title')!;
    this.modalDesc = document.getElementById('modal-desc')!;
    this.modalStats = document.getElementById('modal-stats')!;
    this.btnModalPrimary = document.getElementById('btn-modal-primary') as HTMLButtonElement;

    if (window.matchMedia?.('(pointer: coarse)').matches) {
      this.titleControlsHint.textContent = 'Drag & drop or tap jars and soap molecules to mix and cure!';
    }

    this.btnStart.addEventListener('click', () => {
      if (!this.btnStart.disabled) {
        this.callbacks.onStart();
      }
    });

    this.btnMute.addEventListener('click', () => {
      this.callbacks.onToggleMute();
    });

    this.btnPause.addEventListener('click', () => {
      this.callbacks.onTogglePause();
    });

    this.btnModalPrimary.addEventListener('click', () => {
      if (this.modalAction) {
        this.modalAction();
      }
    });
  }

  public markReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Rescue Lab';
  }

  public showBanner(message: string, variant: 'info' | 'danger' | 'success' | 'powercut' = 'info', durationMs = 2600): void {
    this.statusBanner.textContent = message;
    this.statusBanner.className = `show ${variant}`;
    if (this.bannerTimer !== null) {
      window.clearTimeout(this.bannerTimer);
    }
    this.bannerTimer = window.setTimeout(() => {
      this.statusBanner.classList.remove('show');
      this.bannerTimer = null;
    }, durationMs);
  }

  public sync(state: GameSnapshot, roundTitle?: string): void {
    const isPlayingOrPaused = state.screen === 'playing' || state.screen === 'paused';
    this.hudTop.classList.toggle('visible', state.screen !== 'title');

    this.roundEl.textContent = `${state.round}/${state.totalRounds}`;
    const hydPct = Math.max(0, Math.min(100, Math.round(state.hydration)));
    this.hydrationPctEl.textContent = `${hydPct}%`;
    this.hydrationBarEl.style.width = `${hydPct}%`;
    this.hydrationBarEl.classList.toggle('warn', hydPct <= 35 || state.osmoticState === 'salty');

    this.timerEl.textContent = `${Math.max(0, Math.ceil(state.timeLeft))}s`;
    this.scoreEl.textContent = `${state.score}`;
    this.btnMute.textContent = state.muted ? 'MUTE' : 'SFX';
    this.btnPause.textContent = state.screen === 'paused' ? 'PLAY' : 'II';

    if (state.screen === this.lastScreen && isPlayingOrPaused) {
      return;
    }
    this.lastScreen = state.screen;

    this.titleOverlay.classList.toggle('hidden', state.screen !== 'title');

    if (state.screen === 'paused') {
      this.openModal(
        'Lab Paused',
        `Case ${state.round}: ${roundTitle ?? ''}`,
        'Take a breather! Your reagents and petri dish are safely held in stasis.',
        [
          { label: 'Score', value: `${state.score}` },
          { label: 'Hydration', value: `${hydPct}%` },
          { label: 'Time Left', value: `${Math.ceil(state.timeLeft)}s` },
        ],
        'Resume Lab',
        () => this.callbacks.onTogglePause(),
      );
    } else if (state.screen === 'roundclear') {
      this.openModal(
        'Patient Stabilized!',
        `Case ${state.round} Cleared`,
        'Soap micelles tore open every viral lipid coat and your exact 1:1 ORS mix unlocked rapid cellular hydration!',
        [
          { label: 'Score', value: `${state.score}` },
          { label: 'Hydration', value: `${hydPct}%` },
          { label: 'Time Bonus', value: `+${Math.ceil(state.timeLeft) * 10}` },
        ],
        `Start Case ${state.round + 1}`,
        () => this.callbacks.onNextRound(),
      );
    } else if (state.screen === 'gameover') {
      const reason =
        state.hydration <= 0
          ? 'Patient hydration dropped to critical levels. Watch out for hypertonic (too salty) mixes and lingering viruses!'
          : 'Time ran out before all viruses were caged and ORS batches completed.';
      this.openModal(
        'Emergency Alert',
        'Patient Needs Retry',
        reason,
        [
          { label: 'Reached', value: `Case ${state.round}` },
          { label: 'Score', value: `${state.score}` },
          { label: 'Best', value: `${state.highScore}` },
        ],
        'Try Again',
        () => this.callbacks.onRestart(),
      );
    } else if (state.screen === 'victory') {
      this.openModal(
        'Global Health Hero!',
        'All 5 Cases Rescued!',
        'You mastered amphiphilic soap physics and exact sodium-glucose Oral Rehydration Therapy — even through sudden lab blackouts!',
        [
          { label: 'Final Score', value: `${state.score}` },
          { label: 'Best Score', value: `${state.highScore}` },
          { label: 'Cases Saved', value: `${state.totalRounds}/${state.totalRounds}` },
        ],
        'Play Again',
        () => this.callbacks.onRestart(),
      );
    } else {
      this.modalOverlay.classList.add('hidden');
      this.modalAction = null;
    }
  }

  private openModal(
    tag: string,
    title: string,
    desc: string,
    stats: Array<{ label: string; value: string }>,
    buttonLabel: string,
    action: () => void,
  ): void {
    this.modalTag.textContent = tag;
    this.modalTitle.textContent = title;
    this.modalDesc.textContent = desc;
    this.modalStats.innerHTML = '';
    for (const s of stats) {
      const box = document.createElement('div');
      box.className = 'stat-box';
      box.innerHTML = `<span class="hud-label">${s.label}</span><span class="hud-val">${s.value}</span>`;
      this.modalStats.appendChild(box);
    }
    this.btnModalPrimary.textContent = buttonLabel;
    this.modalAction = action;
    this.modalOverlay.classList.remove('hidden');
  }
}
