import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { stormAudio } from './audio';
import type { GameStateSnapshot, PersistedRecords, ToolMode } from './types';

const DEFAULT_RECORDS: PersistedRecords = {
  highScore: 0,
  bestWave: 1,
};

export interface UiCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onSelectTool: (tool: ToolMode) => void;
  onTriggerDischarge: () => void;
}

export class GameUI {
  private callbacks: UiCallbacks;
  private records: PersistedRecords = { ...DEFAULT_RECORDS };
  private waveBannerTimer = 0;
  private unsubscribeAutoSave: (() => void) | null = null;

  // DOM elements
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudWave = document.getElementById('hud-wave')!;
  private hudWaveProg = document.getElementById('hud-wave-prog')!;
  private hudIntegrityVal = document.getElementById('hud-integrity-val')!;
  private hudIntegrityBar = document.getElementById('hud-integrity-bar')!;
  private hudSurgeVal = document.getElementById('hud-surge-val')!;
  private hudSurgeBar = document.getElementById('hud-surge-bar')!;
  private hudScore = document.getElementById('hud-score')!;
  private rodCount = document.getElementById('rod-count')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnDischarge = document.getElementById('btn-discharge') as HTMLButtonElement;
  private bannerLockout = document.getElementById('banner-lockout')!;
  private bannerWave = document.getElementById('banner-wave')!;
  private controlHint = document.getElementById('control-hint')!;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private titleBestWave = document.getElementById('title-best-wave')!;
  private titleHighScore = document.getElementById('title-high-score')!;

  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private goWave = document.getElementById('go-wave')!;
  private goScore = document.getElementById('go-score')!;
  private goGrounded = document.getElementById('go-grounded')!;
  private goFaraday = document.getElementById('go-faraday')!;
  private goBestWave = document.getElementById('go-best-wave')!;
  private goHighScore = document.getElementById('go-high-score')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private toolButtons: Record<ToolMode, HTMLButtonElement> = {
    wire: document.getElementById('tool-wire') as HTMLButtonElement,
    rod: document.getElementById('tool-rod') as HTMLButtonElement,
    vent: document.getElementById('tool-vent') as HTMLButtonElement,
    erase: document.getElementById('tool-erase') as HTMLButtonElement,
  };

  constructor(callbacks: UiCallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
    this.applyDeviceCopy();
    void this.hydrateRecords();
  }

  private applyDeviceCopy(): void {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (coarse) {
      this.controlHint.textContent =
        'Tap/drag cells to route wires · Tap wire to rotate · Tap storm to vent';
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      stormAudio.unlockAndStartBgm();
      this.callbacks.onStart();
    });

    this.titleOverlay.addEventListener('click', (ev) => {
      if (ev.target === this.titleOverlay && !this.btnStart.disabled) {
        stormAudio.unlockAndStartBgm();
        this.callbacks.onStart();
      }
    });

    this.btnRestart.addEventListener('click', () => {
      stormAudio.unlockAndStartBgm();
      this.callbacks.onRestart();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = stormAudio.toggleMute();
      this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
    });

    this.btnDischarge.addEventListener('click', () => {
      stormAudio.unlockAndStartBgm();
      this.callbacks.onTriggerDischarge();
    });

    (Object.keys(this.toolButtons) as ToolMode[]).forEach((tool) => {
      this.toolButtons[tool].addEventListener('click', () => {
        stormAudio.unlockAndStartBgm();
        this.callbacks.onSelectTool(tool);
      });
    });
  }

  private async hydrateRecords(): Promise<void> {
    try {
      const loaded = await loadState<PersistedRecords>(
        'thunderhead_records_v1',
        DEFAULT_RECORDS
      );
      if (loaded && typeof loaded === 'object') {
        this.records = {
          highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
          bestWave: Number.isFinite(loaded.bestWave) ? Math.max(1, loaded.bestWave) : 1,
        };
      }
    } catch {
      this.records = { ...DEFAULT_RECORDS };
    }
    this.updateRecordLabels();

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({ thunderhead_records_v1: this.records }),
      { intervalMs: 12000 }
    );
  }

  public setSceneReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'START GAME';
    this.btnMute.textContent = stormAudio.isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  public showWaveBanner(text: string): void {
    this.bannerWave.textContent = text;
    this.bannerWave.classList.add('show');
    this.waveBannerTimer = 2.6;
  }

  public commitRecords(score: number, wave: number): void {
    let changed = false;
    if (score > this.records.highScore) {
      this.records.highScore = score;
      changed = true;
    }
    if (wave > this.records.bestWave) {
      this.records.bestWave = wave;
      changed = true;
    }
    this.updateRecordLabels();
    if (changed) {
      void saveState('thunderhead_records_v1', this.records);
    }
  }

  private updateRecordLabels(): void {
    this.titleHighScore.textContent = String(this.records.highScore);
    this.titleBestWave.textContent = String(this.records.bestWave);
    this.goHighScore.textContent = String(this.records.highScore);
    this.goBestWave.textContent = String(this.records.bestWave);
  }

  public update(state: GameStateSnapshot, dt: number): void {
    // Overlay visibility
    const isTitle = state.screen === 'title';
    const isPlaying = state.screen === 'playing';
    const isOver = state.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.gameoverOverlay.classList.toggle('hidden', !isOver);
    this.hudTop.classList.toggle('visible', isPlaying || isOver);
    this.hudBottom.classList.toggle('visible', isPlaying);

    // Top HUD values
    this.hudWave.textContent = String(state.wave);
    this.hudWaveProg.textContent = `${state.waveDischarges}/${state.waveTarget}`;
    this.hudScore.textContent = String(state.score);

    this.hudIntegrityVal.textContent = `${state.integrity}%`;
    this.hudIntegrityBar.style.width = `${Math.max(0, Math.min(100, state.integrity))}%`;
    this.hudIntegrityBar.classList.toggle('low', state.integrity <= 35);
    this.hudIntegrityVal.classList.toggle('danger', state.integrity <= 35);

    this.hudSurgeVal.textContent = `${state.surgeMeter}%`;
    this.hudSurgeBar.style.width = `${Math.max(0, Math.min(100, state.surgeMeter))}%`;
    this.hudSurgeBar.classList.toggle('hot', state.surgeMeter >= 70 || state.lockoutTimer > 0);

    // Lockout banner
    if (state.lockoutTimer > 0 && isPlaying) {
      this.bannerLockout.textContent = `SYSTEM LOCKOUT — BREAKERS RESETTING (${state.lockoutTimer.toFixed(1)}s)`;
      this.bannerLockout.classList.add('show');
    } else {
      this.bannerLockout.classList.remove('show');
    }

    // Wave clear banner timer
    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);
      if (this.waveBannerTimer === 0) {
        this.bannerWave.classList.remove('show');
      }
    }

    // Tool dock state
    this.rodCount.textContent = String(state.rodsAvailable);
    (Object.keys(this.toolButtons) as ToolMode[]).forEach((tool) => {
      const btn = this.toolButtons[tool];
      btn.classList.toggle('active', state.selectedTool === tool);
      btn.disabled = state.lockoutTimer > 0 || (tool === 'rod' && state.rodsAvailable <= 0);
    });

    const hasReady = state.readyDischarges > 0 && state.lockoutTimer <= 0;
    this.btnDischarge.classList.toggle('ready', hasReady);
    this.btnDischarge.disabled = !hasReady;
    this.btnDischarge.textContent = hasReady
      ? `DISCHARGE (${state.readyDischarges})`
      : 'DISCHARGE';

    // Game Over summary values
    if (isOver) {
      this.goWave.textContent = String(state.wave);
      this.goScore.textContent = String(state.score);
      this.goGrounded.textContent = String(state.groundedCount);
      this.goFaraday.textContent = String(state.faradayCount);
    }
  }

  public dispose(): void {
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }
}
