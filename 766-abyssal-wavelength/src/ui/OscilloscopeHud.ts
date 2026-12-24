import { classifyWavelength, MAX_DEPTH, OPTICS, wavelengthToColorHex } from '../config';
import { PublicGameState, SaveRecord, ScreenState } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onToggleMute: () => boolean;
  onTuneWavelength: (nm: number) => void;
  onTriggerFlash: () => void;
}

export class OscilloscopeHud {
  private hudTop: HTMLElement;
  private hudBottom: HTMLElement;
  private depthVal: HTMLElement;
  private zoneBadge: HTMLElement;
  private depthFill: HTMLElement;
  private pressureReadout: HTMLElement;
  private scoreReadout: HTMLElement;
  private lipidPct: HTMLElement;
  private lipidFill: HTMLElement;
  private energyPct: HTMLElement;
  private energyFill: HTMLElement;
  private alertBanner: HTMLElement;

  private oscCanvas: HTMLCanvasElement;
  private oscCtx: CanvasRenderingContext2D | null;
  private oscNmReadout: HTMLElement;
  private oscModeTag: HTMLElement;
  private oscSlider: HTMLInputElement;
  private btnBlue: HTMLButtonElement;
  private btnDrift: HTMLButtonElement;
  private btnRed: HTMLButtonElement;
  private flashBtn: HTMLButtonElement;
  private flashSub: HTMLElement;
  private flashCdBar: HTMLElement;
  private btnMute: HTMLButtonElement;

  private titleModal: HTMLElement;
  private btnStart: HTMLButtonElement;
  private titleBest: HTMLElement;
  private titleControlsCopy: HTMLElement;
  private pauseModal: HTMLElement;
  private endModal: HTMLElement;
  private endEyebrow: HTMLElement;
  private endTitle: HTMLElement;
  private endSubtitle: HTMLElement;
  private endDepth: HTMLElement;
  private endScore: HTMLElement;
  private endScans: HTMLElement;
  private endBest: HTMLElement;

  private phase = 0;
  private flashPulse = 0;
  private lastScreen: ScreenState | null = null;
  private alertTimer = 0;
  private isCoarse = false;

  constructor(private callbacks: HudCallbacks) {
    this.hudTop = document.getElementById('hud-top')!;
    this.hudBottom = document.getElementById('hud-bottom')!;
    this.depthVal = document.getElementById('depth-value')!;
    this.zoneBadge = document.getElementById('zone-badge')!;
    this.depthFill = document.getElementById('depth-progress-fill')!;
    this.pressureReadout = document.getElementById('pressure-readout')!;
    this.scoreReadout = document.getElementById('score-readout')!;
    this.lipidPct = document.getElementById('lipid-pct')!;
    this.lipidFill = document.getElementById('lipid-fill')!;
    this.energyPct = document.getElementById('energy-pct')!;
    this.energyFill = document.getElementById('energy-fill')!;
    this.alertBanner = document.getElementById('alert-banner')!;

    this.oscCanvas = document.getElementById('osc-canvas') as HTMLCanvasElement;
    this.oscCtx = this.oscCanvas.getContext('2d');
    this.oscNmReadout = document.getElementById('osc-nm-readout')!;
    this.oscModeTag = document.getElementById('osc-mode-tag')!;
    this.oscSlider = document.getElementById('osc-slider') as HTMLInputElement;
    this.btnBlue = document.getElementById('btn-mode-blue') as HTMLButtonElement;
    this.btnDrift = document.getElementById('btn-mode-drift') as HTMLButtonElement;
    this.btnRed = document.getElementById('btn-mode-red') as HTMLButtonElement;
    this.flashBtn = document.getElementById('flash-btn') as HTMLButtonElement;
    this.flashSub = document.getElementById('flash-sub')!;
    this.flashCdBar = document.getElementById('flash-cd-bar')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.titleModal = document.getElementById('title-modal')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.titleBest = document.getElementById('title-best')!;
    this.titleControlsCopy = document.getElementById('title-controls-copy')!;
    this.pauseModal = document.getElementById('pause-modal')!;
    this.endModal = document.getElementById('end-modal')!;
    this.endEyebrow = document.getElementById('end-eyebrow')!;
    this.endTitle = document.getElementById('end-title')!;
    this.endSubtitle = document.getElementById('end-subtitle')!;
    this.endDepth = document.getElementById('end-depth')!;
    this.endScore = document.getElementById('end-score')!;
    this.endScans = document.getElementById('end-scans')!;
    this.endBest = document.getElementById('end-best')!;

    this.isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (this.isCoarse) {
      this.titleControlsCopy.innerHTML =
        '<strong>Drag Anywhere</strong> Steer &nbsp;&bull;&nbsp; <strong>Tap Optics</strong> Tune Light &nbsp;&bull;&nbsp; <strong>FLASH</strong> Repel Predators';
    }

    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    document.getElementById('btn-pause')!.addEventListener('click', () => this.callbacks.onPause());
    document.getElementById('btn-resume')!.addEventListener('click', () => this.callbacks.onResume());
    document.getElementById('btn-pause-restart')!.addEventListener('click', () => this.callbacks.onRestart());
    document.getElementById('btn-restart')!.addEventListener('click', () => this.callbacks.onRestart());

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMutedVisual(muted);
    });

    this.oscSlider.addEventListener('input', () => {
      const nm = Number(this.oscSlider.value);
      this.callbacks.onTuneWavelength(nm);
    });

    const bindModeBtn = (btn: HTMLButtonElement) => {
      btn.addEventListener('click', () => {
        const nm = Number(btn.dataset.nm || '470');
        this.callbacks.onTuneWavelength(nm);
      });
    };
    bindModeBtn(this.btnBlue);
    bindModeBtn(this.btnDrift);
    bindModeBtn(this.btnRed);

    this.flashBtn.addEventListener('click', () => {
      this.callbacks.onTriggerFlash();
    });
  }

  public setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'START DIVE';
  }

  public setMutedVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    this.btnMute.style.opacity = muted ? '0.6' : '1';
  }

  public updateBestRecord(record: SaveRecord): void {
    const txt = `DEEPEST DIVE: ${Math.round(record.bestDepth).toLocaleString()} m  •  BEST DATA: ${Math.round(record.bestScore).toLocaleString()}`;
    this.titleBest.textContent = txt;
    this.endBest.textContent = txt;
  }

  public showBanner(text: string, variant: 'magenta' | 'cyan' | 'danger' = 'cyan', durationSec = 2.6): void {
    this.alertBanner.textContent = text;
    this.alertBanner.classList.remove('cyan', 'danger');
    if (variant === 'cyan') this.alertBanner.classList.add('cyan');
    if (variant === 'danger') this.alertBanner.classList.add('danger');
    this.alertBanner.classList.add('active');
    this.alertTimer = durationSec;
  }

  public pulseOscilloscopeFlash(): void {
    this.flashPulse = 1.0;
  }

  public update(state: PublicGameState, dt: number): void {
    if (this.lastScreen !== state.screen) {
      this.lastScreen = state.screen;
      const playingOrPaused = state.screen === 'playing' || state.screen === 'paused';
      this.hudTop.classList.toggle('visible', playingOrPaused);
      this.hudBottom.classList.toggle('visible', playingOrPaused);
      this.titleModal.classList.toggle('visible', state.screen === 'title');
      this.pauseModal.classList.toggle('visible', state.screen === 'paused');
      const isEnd = state.screen === 'gameover' || state.screen === 'victory';
      this.endModal.classList.toggle('visible', isEnd);

      if (isEnd) {
        if (state.screen === 'victory') {
          this.endEyebrow.textContent = 'Challenger Deep Reached';
          this.endTitle.textContent = 'MARIANA TRENCH';
          this.endSubtitle.textContent =
            'You mastered deep-sea chemical optics and reached the bottom of the world at 11,000 meters!';
        } else {
          this.endEyebrow.textContent = 'Lipid Membrane Failure';
          this.endTitle.textContent = 'CRUSH DEPTH';
          this.endSubtitle.textContent =
            'Abyssal pressure and deep predators overwhelmed your bio-membrane hull.';
        }
        this.endDepth.textContent = `${Math.round(state.depth).toLocaleString()} m`;
        this.endScore.textContent = `${Math.round(state.score).toLocaleString()}`;
        this.endScans.textContent = `${state.scans}`;
      }
    }

    if (this.alertTimer > 0) {
      this.alertTimer = Math.max(0, this.alertTimer - dt);
      if (this.alertTimer === 0) {
        this.alertBanner.classList.remove('active');
      }
    }

    if (state.screen !== 'playing' && state.screen !== 'paused') {
      return;
    }

    const depthInt = Math.round(state.depth);
    this.depthVal.textContent = `${depthInt.toLocaleString()} m`;
    this.zoneBadge.textContent = state.zone;
    this.depthFill.style.width = `${Math.min(100, (state.depth / MAX_DEPTH) * 100).toFixed(1)}%`;

    const atm = (1 + state.depth / 10).toFixed(state.depth < 100 ? 1 : 0);
    this.pressureReadout.textContent = `${Number(atm).toLocaleString()} ATM`;
    this.scoreReadout.textContent = `DATA ${Math.round(state.score).toLocaleString()}`;

    const lipid = Math.max(0, Math.min(100, Math.round(state.player.lipid)));
    const energy = Math.max(0, Math.min(100, Math.round(state.player.energy)));
    this.lipidPct.textContent = `${lipid}%`;
    this.lipidFill.style.width = `${lipid}%`;
    this.energyPct.textContent = `${energy}%`;
    this.energyFill.style.width = `${energy}%`;

    const nm = Math.round(state.player.wavelengthNm);
    const mode = classifyWavelength(nm);
    this.oscNmReadout.textContent = `${nm} nm`;
    this.oscNmReadout.style.color = wavelengthToColorHex(nm);

    if (mode === 'blue') {
      this.oscModeTag.textContent = 'BLUE CAMO';
    } else if (mode === 'red') {
      this.oscModeTag.textContent = 'RED STEALTH';
    } else {
      this.oscModeTag.textContent = 'DRIFT ECO';
    }

    if (Number(this.oscSlider.value) !== nm) {
      this.oscSlider.value = String(nm);
    }

    this.btnBlue.classList.toggle('active-blue', mode === 'blue');
    this.btnDrift.classList.toggle('active-drift', mode === 'drift');
    this.btnRed.classList.toggle('active-red', mode === 'red');

    // Flash cooldown UI
    const cd = state.player.flashCooldown;
    const ready = cd <= 0.01 && state.player.energy >= OPTICS.FLASH_ENERGY_COST;
    this.flashBtn.classList.toggle('cooling', !ready);
    if (cd > 0.01) {
      this.flashSub.textContent = `${cd.toFixed(1)}s`;
      const pct = Math.max(0, Math.min(100, (1 - cd / OPTICS.FLASH_COOLDOWN) * 100));
      this.flashCdBar.style.width = `${pct}%`;
    } else if (state.player.energy < OPTICS.FLASH_ENERGY_COST) {
      this.flashSub.textContent = 'LOW NRG';
      this.flashCdBar.style.width = '0%';
    } else {
      this.flashSub.textContent = 'READY';
      this.flashCdBar.style.width = '100%';
    }

    this.drawOscilloscope(nm, state.player.energy, state.player.inSquall, dt);
  }

  private drawOscilloscope(nm: number, energy: number, inSquall: boolean, dt: number): void {
    const ctx = this.oscCtx;
    if (!ctx) return;

    const w = this.oscCanvas.width;
    const h = this.oscCanvas.height;
    const midY = h / 2;

    this.phase += dt * (7.5 - ((nm - 450) / 250) * 3.0);
    this.flashPulse = Math.max(0, this.flashPulse - dt * 2.8);

    ctx.clearRect(0, 0, w, h);

    // Subtle oscilloscope reticle grid
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    for (let gx = 30; gx < w; gx += 30) {
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
    }
    ctx.stroke();

    // Frequency inversely proportional to wavelength (450nm -> tight high freq, 700nm -> wide long wave)
    const norm = (nm - 450) / 250; // 0 (blue) .. 1 (red)
    const cycles = 7.2 - norm * 4.4;
    const baseAmp = energy > 2 ? (11 + (energy / 100) * 5) : 3;
    const amp = baseAmp + this.flashPulse * 9;
    const color = this.flashPulse > 0.2 ? '#ff55e0' : wavelengthToColorHex(nm);

    // Glow pass
    ctx.save();
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10 + this.flashPulse * 10;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const t = (x / w) * Math.PI * 2 * cycles + this.phase;
      const squallJitter = inSquall ? Math.sin(x * 0.45 + this.phase * 4.5) * 3.5 : 0;
      const y = midY + Math.sin(t) * amp + squallJitter;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Crisp bright core wave
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.restore();
  }
}
