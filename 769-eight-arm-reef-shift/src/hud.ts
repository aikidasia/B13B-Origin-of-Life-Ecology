import type { GameStateSnapshot, TerrainType } from './types';
import { CAMO_PALETTES } from './chromatophore';

export interface HudCallbacks {
  onStart: () => void;
  onNextOrRestart: () => void;
  onRestartLevel: () => void;
  onSelectCamo: (camo: TerrainType) => void;
  onAutoCamo: () => void;
  onDash: () => void;
  onInk: () => void;
  onToggleMute: () => boolean;
}

export class HudController {
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private titleModal = document.getElementById('title-modal')!;
  private resultModal = document.getElementById('result-modal')!;
  private toastEl = document.getElementById('toast-banner')!;

  private heartsRow = document.getElementById('hearts-row')!;
  private stageEl = document.getElementById('hud-stage')!;
  private pearlsEl = document.getElementById('hud-pearls')!;
  private scoreEl = document.getElementById('hud-score')!;
  private stealthDot = document.getElementById('stealth-dot')!;
  private stealthText = document.getElementById('stealth-text')!;
  private stealthBar = document.getElementById('stealth-bar-fill')!;

  private dashBtn = document.getElementById('btn-dash')!;
  private dashSub = document.getElementById('dash-sub')!;
  private dashBar = document.getElementById('dash-bar')!;
  private inkBtn = document.getElementById('btn-ink')!;
  private inkSub = document.getElementById('ink-sub')!;
  private inkBar = document.getElementById('ink-bar')!;

  private muteBtn = document.getElementById('btn-mute')!;
  private resultBadge = document.getElementById('result-badge')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultDesc = document.getElementById('result-desc')!;
  private resScore = document.getElementById('res-score')!;
  private resPearls = document.getElementById('res-pearls')!;
  private resStage = document.getElementById('res-stage')!;
  private resActionBtn = document.getElementById('btn-result-action')!;

  private swatchButtons: NodeListOf<HTMLButtonElement>;
  private toastTimeout: number | null = null;
  private lastLives = -1;
  private lastMaxLives = -1;

  constructor(callbacks: HudCallbacks) {
    this.swatchButtons = document.querySelectorAll<HTMLButtonElement>('.swatch-btn');

    // Device-aware control hints
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (isTouch) {
      const ctrlMove = document.getElementById('ctrl-move');
      const ctrlCamo = document.getElementById('ctrl-camo');
      const ctrlAbil = document.getElementById('ctrl-abil');
      if (ctrlMove) ctrlMove.textContent = 'Drag anywhere to swim; 8 arms auto-reach locks, jars & anchor rocks';
      if (ctrlCamo) ctrlCamo.textContent = 'Tap SHIFT to auto-match terrain, or tap any coral swatch below';
      if (ctrlAbil) ctrlAbil.textContent = 'Tap JET DASH to burst away; tap INK STRIKE to blind pursuing eels';
    }

    const startBtn = document.getElementById('btn-start')!;
    startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onStart();
    });

    // Also allow tapping the title modal backdrop on mobile
    this.titleModal.addEventListener('click', (e) => {
      if (e.target === this.titleModal) {
        callbacks.onStart();
      }
    });

    this.resActionBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onNextOrRestart();
    });

    document.getElementById('btn-restart-hud')!.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onRestartLevel();
    });

    this.muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const muted = callbacks.onToggleMute();
      this.muteBtn.textContent = muted ? 'MUTE' : 'SFX';
    });

    this.swatchButtons.forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        const camo = btn.dataset.camo as TerrainType;
        if (camo) callbacks.onSelectCamo(camo);
      });
    });

    document.getElementById('btn-auto-camo')!.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      callbacks.onAutoCamo();
    });

    this.dashBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      callbacks.onDash();
    });

    this.inkBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      callbacks.onInk();
    });
  }

  public showToast(message: string, durationMs = 2100): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('show');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
      this.toastTimeout = null;
    }, durationMs);
  }

  public sync(state: GameStateSnapshot, dashMaxCd: number, inkMaxCd: number): void {
    const inGame = state.screen === 'playing';
    this.hudTop.classList.toggle('hidden', !inGame);
    this.hudBottom.classList.toggle('hidden', !inGame);
    this.titleModal.classList.toggle('hidden', state.screen !== 'title');

    const showResult =
      state.screen === 'stageclear' || state.screen === 'gameover' || state.screen === 'victory';
    this.resultModal.classList.toggle('hidden', !showResult);

    if (showResult) {
      this.resScore.textContent = String(state.score);
      this.resPearls.textContent = `${state.pearlsCollected} / ${state.pearlsTotal}`;
      this.resStage.textContent = `${state.levelIndex + 1} / ${state.totalLevels}`;

      if (state.screen === 'stageclear') {
        this.resultBadge.textContent = `REEF ${state.levelIndex + 1} CLEARED`;
        this.resultTitle.innerHTML = 'SANCTUARY <span>REACHED</span>';
        this.resultDesc.textContent =
          'Your eight arms cracked every lock and slipped past the moray eels. Deeper currents await!';
        this.resActionBtn.textContent = 'NEXT REEF';
      } else if (state.screen === 'victory') {
        this.resultBadge.textContent = 'ALL REEFS MASTERED';
        this.resultTitle.innerHTML = 'REEF <span>MASTER</span>';
        this.resultDesc.textContent =
          'Every sunken pearl is yours! Your nine-brain camouflage and ink tactics outsmarted the entire reef.';
        this.resActionBtn.textContent = 'PLAY AGAIN';
      } else {
        this.resultBadge.textContent = 'CAUGHT IN THE REEF';
        this.resultTitle.innerHTML = 'OUT OF <span>HEARTS</span>';
        this.resultDesc.textContent =
          'Match the coral patch beneath you, anchor against strong currents, and deploy Ink Strike when eels lunge!';
        this.resActionBtn.textContent = 'TRY AGAIN';
      }
    }

    if (!inGame) return;

    // Hearts
    if (state.lives !== this.lastLives || state.maxLives !== this.lastMaxLives) {
      this.lastLives = state.lives;
      this.lastMaxLives = state.maxLives;
      let html = '';
      for (let i = 0; i < state.maxLives; i++) {
        html += `<span class="heart ${i < state.lives ? '' : 'empty'}">❤️</span>`;
      }
      this.heartsRow.innerHTML = html;
    }

    this.stageEl.textContent = `REEF ${state.levelIndex + 1}/${state.totalLevels}`;
    this.pearlsEl.textContent = state.exitUnlocked
      ? 'EXIT OPEN!'
      : `${state.pearlsCollected} / ${state.pearlsTotal}`;
    this.scoreEl.textContent = String(state.score);

    // Stealth pill
    const terrainLabel = CAMO_PALETTES[state.underfootTerrain].label;
    this.stealthBar.style.width = `${Math.round(state.stealthDetection * 100)}%`;

    this.stealthDot.classList.remove('exposed', 'alert');
    if (state.eelsAlerted > 0 || state.stealthDetection >= 0.85) {
      this.stealthDot.classList.add('alert');
      this.stealthText.textContent = 'SPOTTED! EVADE!';
    } else if (state.isCamoMatched) {
      this.stealthText.textContent = `HIDDEN • ${terrainLabel}`;
    } else {
      this.stealthDot.classList.add('exposed');
      this.stealthText.textContent = `EXPOSED • ${terrainLabel}`;
    }

    // Swatches
    this.swatchButtons.forEach((btn) => {
      const c = btn.dataset.camo as TerrainType;
      btn.classList.toggle('active', c === state.camo);
      btn.classList.toggle('suggested', c === state.underfootTerrain && c !== state.camo);
    });

    // Abilities
    const dashReady = state.dashCooldown <= 0.01;
    this.dashBtn.classList.toggle('ready-dash', dashReady);
    this.dashBtn.classList.toggle('cooling', !dashReady);
    this.dashSub.textContent = dashReady ? 'READY' : `${state.dashCooldown.toFixed(1)}s`;
    this.dashBar.style.transform = `scaleX(${Math.max(0, 1 - state.dashCooldown / dashMaxCd)})`;

    const inkReady = state.inkCooldown <= 0.01;
    this.inkBtn.classList.toggle('ready-ink', inkReady);
    this.inkBtn.classList.toggle('cooling', !inkReady);
    this.inkSub.textContent = inkReady ? 'READY' : `${state.inkCooldown.toFixed(1)}s`;
    this.inkBar.style.transform = `scaleX(${Math.max(0, 1 - state.inkCooldown / inkMaxCd)})`;
  }
}
