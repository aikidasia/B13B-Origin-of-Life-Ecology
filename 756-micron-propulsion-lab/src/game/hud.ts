import type { HudSnapshot, PropulsionType } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onRetry: () => void;
  onSelectEngine: (engine: PropulsionType) => void;
  onToggleMute: () => void;
}

export class LabHud {
  private hudLayer = document.getElementById('hud-layer') as HTMLElement;
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private gameoverOverlay = document.getElementById('gameover-overlay') as HTMLElement;
  private stageBanner = document.getElementById('stage-banner') as HTMLElement;

  private stageEl = document.getElementById('hud-stage') as HTMLElement;
  private clustersEl = document.getElementById('hud-clusters') as HTMLElement;
  private scoreEl = document.getElementById('hud-score') as HTMLElement;
  private integrityFill = document.getElementById('hud-integrity-fill') as HTMLElement;
  private integrityText = document.getElementById('hud-integrity-text') as HTMLElement;

  private zoneNameEl = document.getElementById('hud-zone-name') as HTMLElement;
  private zoneDotEl = document.getElementById('hud-zone-dot') as HTMLElement;
  private reEl = document.getElementById('hud-re') as HTMLElement;
  private velFill = document.getElementById('hud-vel-fill') as HTMLElement;
  private velText = document.getElementById('hud-vel-text') as HTMLElement;
  private physicsNoteEl = document.getElementById('physics-note') as HTMLElement;
  private controlHintEl = document.getElementById('control-hint') as HTMLElement;

  private goScoreEl = document.getElementById('go-score') as HTMLElement;
  private goStageEl = document.getElementById('go-stage') as HTMLElement;
  private goCatalystsEl = document.getElementById('go-catalysts') as HTMLElement;

  private soundOnIcon = document.getElementById('icon-sound-on') as HTMLElement;
  private soundOffIcon = document.getElementById('icon-sound-off') as HTMLElement;
  private engineButtons: HTMLButtonElement[] = [];

  private bannerTimer: number | null = null;
  private lastScreen = '';
  private lastEngine = '';

  constructor(private callbacks: HudCallbacks) {
    this.engineButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.engine-btn'));

    const btnStart = document.getElementById('btn-start');
    const btnRetry = document.getElementById('btn-retry');
    const btnMute = document.getElementById('btn-mute');

    btnStart?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onStart();
    });

    // Also allow tapping anywhere on the title overlay card backdrop to start cleanly
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.callbacks.onStart();
      }
    });

    btnRetry?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onRetry();
    });

    btnMute?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onToggleMute();
    });

    for (const btn of this.engineButtons) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const engine = btn.dataset.engine as PropulsionType | undefined;
        if (engine) {
          this.callbacks.onSelectEngine(engine);
        }
      });
    }

    // Device-aware control prompt
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse && this.controlHintEl) {
      this.controlHintEl.textContent = 'Drag fluid to steer & swim • Tap engine dock to swap';
    }
  }

  showStageBanner(stage: number, name: string): void {
    this.stageBanner.textContent = `STAGE ${stage} — ${name}`;
    this.stageBanner.classList.add('visible');
    if (this.bannerTimer !== null) {
      window.clearTimeout(this.bannerTimer);
    }
    this.bannerTimer = window.setTimeout(() => {
      this.stageBanner.classList.remove('visible');
      this.bannerTimer = null;
    }, 2400);
  }

  update(snap: HudSnapshot): void {
    if (snap.screen !== this.lastScreen) {
      this.lastScreen = snap.screen;
      this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
      this.gameoverOverlay.classList.toggle('hidden', snap.screen !== 'gameover');
      this.hudLayer.classList.toggle('hud-hidden', snap.screen !== 'playing');
    }

    if (snap.screen === 'gameover') {
      this.goScoreEl.textContent = String(Math.floor(snap.score));
      this.goStageEl.textContent = String(snap.stage);
      this.goCatalystsEl.textContent = String(snap.catalystsTotal);
      return;
    }

    if (snap.screen !== 'playing') return;

    this.stageEl.textContent = String(snap.stage).padStart(2, '0');
    this.clustersEl.textContent = `${snap.clustersCollected} / ${snap.clustersTotal}`;
    this.scoreEl.textContent = String(Math.floor(snap.score));

    const integ = Math.max(0, Math.min(100, Math.round(snap.integrity)));
    this.integrityFill.style.width = `${integ}%`;
    this.integrityFill.classList.toggle('low', integ <= 35);
    this.integrityText.textContent = `${integ}%`;

    this.zoneNameEl.textContent = snap.zoneName;
    this.zoneNameEl.style.color = snap.zoneTintHex;
    this.zoneDotEl.style.background = snap.zoneTintHex;
    this.zoneDotEl.style.color = snap.zoneTintHex;
    this.reEl.textContent = snap.reLabel;

    this.velFill.style.width = `${Math.round(Math.min(1, snap.speedRatio) * 100)}%`;
    this.velText.textContent = `${Math.round(snap.speedMicrons)} μm/s`;

    if (this.physicsNoteEl.textContent !== snap.physicsNote) {
      this.physicsNoteEl.textContent = snap.physicsNote;
    }

    if (snap.propulsion !== this.lastEngine) {
      this.lastEngine = snap.propulsion;
      for (const btn of this.engineButtons) {
        btn.classList.toggle('active', btn.dataset.engine === snap.propulsion);
      }
    }

    this.soundOnIcon.classList.toggle('hud-hidden', snap.muted);
    this.soundOffIcon.classList.toggle('hud-hidden', !snap.muted);
  }
}
