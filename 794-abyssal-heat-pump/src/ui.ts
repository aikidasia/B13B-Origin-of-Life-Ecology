import { GameMode, SimControls, SimState } from './types';

export interface UiCallbacks {
  onStart: (mode: GameMode) => void;
  onControlChange: (partial: Partial<SimControls>, fromSlider?: boolean) => void;
  onPulse: () => void;
  onReset: () => void;
  onToggleMute: () => boolean;
  onSwitchMode: (mode: GameMode) => void;
  onConsoleToggle: (open: boolean) => void;
  getProbeCopy: (regionId: string) => { title: string; coords: string; body: string };
}

export class HudController {
  private callbacks: UiCallbacks;
  private selectedTitleMode: GameMode = 'sandbox';
  private consoleOpen = true;

  // DOM refs
  private hudRoot = document.getElementById('hud-root') as HTMLElement;
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private summaryOverlay = document.getElementById('summary-overlay') as HTMLElement;
  private controlConsole = document.getElementById('control-console') as HTMLElement;

  private valAmoc = document.getElementById('val-amoc') as HTMLElement;
  private valStatus = document.getElementById('val-status') as HTMLElement;
  private valTemp = document.getElementById('val-temp') as HTMLElement;
  private valDensity = document.getElementById('val-density') as HTMLElement;
  private barTipping = document.getElementById('bar-tipping') as HTMLElement;
  private cardChallenge = document.getElementById('card-challenge') as HTMLElement;
  private lblChallenge = document.getElementById('lbl-challenge') as HTMLElement;
  private valScore = document.getElementById('val-score') as HTMLElement;

  private alertBanner = document.getElementById('alert-banner') as HTMLElement;
  private probeName = document.getElementById('probe-name') as HTMLElement;
  private probeCoords = document.getElementById('probe-coords') as HTMLElement;
  private probeBody = document.getElementById('probe-body') as HTMLElement;
  private consoleModeBadge = document.getElementById('console-mode-badge') as HTMLElement;

  private sliderSalinity = document.getElementById('slider-salinity') as HTMLInputElement;
  private sliderMelt = document.getElementById('slider-melt') as HTMLInputElement;
  private sliderWind = document.getElementById('slider-wind') as HTMLInputElement;
  private readoutSalinity = document.getElementById('readout-salinity') as HTMLElement;
  private readoutMelt = document.getElementById('readout-melt') as HTMLElement;
  private readoutWind = document.getElementById('readout-wind') as HTMLElement;

  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnMode = document.getElementById('btn-mode') as HTMLButtonElement;
  private btnDock = document.getElementById('btn-dock') as HTMLButtonElement;
  private btnPulse = document.getElementById('btn-pulse') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnSpeed1 = document.getElementById('btn-speed-1') as HTMLButtonElement;
  private btnSpeed2 = document.getElementById('btn-speed-2') as HTMLButtonElement;
  private presetRow = document.getElementById('preset-row') as HTMLElement;
  private btnPresetMelt = document.getElementById('btn-preset-melt') as HTMLButtonElement;
  private btnPresetFreeze = document.getElementById('btn-preset-freeze') as HTMLButtonElement;

  private valItcz = document.getElementById('val-itcz') as HTMLElement;
  private valSahel = document.getElementById('val-sahel') as HTMLElement;

  private pickSandbox = document.getElementById('pick-sandbox') as HTMLButtonElement;
  private pickChallenge = document.getElementById('pick-challenge') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private summaryTitle = document.getElementById('summary-title') as HTMLElement;
  private summaryDesc = document.getElementById('summary-desc') as HTMLElement;
  private summaryScore = document.getElementById('summary-score') as HTMLElement;
  private summaryAmoc = document.getElementById('summary-amoc') as HTMLElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private btnToSandbox = document.getElementById('btn-to-sandbox') as HTMLButtonElement;

  constructor(callbacks: UiCallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.pickSandbox.addEventListener('click', () => {
      this.selectedTitleMode = 'sandbox';
      this.pickSandbox.classList.add('selected');
      this.pickChallenge.classList.remove('selected');
    });

    this.pickChallenge.addEventListener('click', () => {
      this.selectedTitleMode = 'challenge';
      this.pickChallenge.classList.add('selected');
      this.pickSandbox.classList.remove('selected');
    });

    this.btnStart.addEventListener('click', () => {
      this.callbacks.onStart(this.selectedTitleMode);
    });

    this.sliderSalinity.addEventListener('input', () => {
      this.callbacks.onControlChange({ polarSalinity: parseFloat(this.sliderSalinity.value) }, true);
    });

    this.sliderMelt.addEventListener('input', () => {
      this.callbacks.onControlChange({ iceMelt: parseFloat(this.sliderMelt.value) }, true);
    });

    this.sliderWind.addEventListener('input', () => {
      this.callbacks.onControlChange({ surfaceWinds: parseFloat(this.sliderWind.value) }, true);
    });

    this.btnPulse.addEventListener('click', () => this.callbacks.onPulse());
    this.btnReset.addEventListener('click', () => this.callbacks.onReset());

    this.btnPause.addEventListener('click', () => this.callbacks.onControlChange({ timeSpeed: 0 }));
    this.btnSpeed1.addEventListener('click', () => this.callbacks.onControlChange({ timeSpeed: 1 }));
    this.btnSpeed2.addEventListener('click', () => this.callbacks.onControlChange({ timeSpeed: 2 }));

    this.btnPresetMelt.addEventListener('click', () => {
      this.callbacks.onControlChange({ polarSalinity: 34.4, iceMelt: 0.24, surfaceWinds: 0.95 });
    });

    this.btnPresetFreeze.addEventListener('click', () => {
      this.callbacks.onControlChange({ polarSalinity: 32.8, iceMelt: 0.44, surfaceWinds: 0.7 });
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
      this.btnMute.classList.toggle('active', !muted);
    });

    this.btnMode.addEventListener('click', () => {
      const next: GameMode = this.btnMode.dataset.mode === 'challenge' ? 'sandbox' : 'challenge';
      this.callbacks.onSwitchMode(next);
    });

    this.btnDock.addEventListener('click', () => {
      this.setConsoleOpen(!this.consoleOpen);
    });

    this.btnReplay.addEventListener('click', () => {
      this.summaryOverlay.classList.remove('visible');
      this.callbacks.onStart('challenge');
    });

    this.btnToSandbox.addEventListener('click', () => {
      this.summaryOverlay.classList.remove('visible');
      this.callbacks.onStart('sandbox');
    });
  }

  public setConsoleOpen(open: boolean): void {
    this.consoleOpen = open;
    this.controlConsole.classList.toggle('collapsed', !open);
    this.btnDock.classList.toggle('active', open);
    this.callbacks.onConsoleToggle(open);
  }

  public isConsoleOpen(): boolean {
    return this.consoleOpen;
  }

  public showGameplay(isMobileCompact: boolean): void {
    this.titleOverlay.classList.add('hud-hidden');
    this.summaryOverlay.classList.remove('visible');
    this.hudRoot.classList.remove('hud-hidden');
    this.setConsoleOpen(!isMobileCompact || window.innerWidth >= 780);
  }

  public showSummary(score: number, amocSv: number, collapses: number): void {
    this.summaryOverlay.classList.add('visible');
    this.summaryScore.textContent = `${score}`;
    this.summaryAmoc.textContent = `${amocSv.toFixed(1)} Sv`;
    if (collapses === 0 && amocSv >= 10) {
      this.summaryTitle.textContent = 'CONVEYOR STABILIZED';
      this.summaryDesc.textContent =
        'Outstanding oceanography! You prevented AMOC collapse and kept Northern Europe temperate through all 30 years of glacial melt surges.';
    } else if (amocSv >= 6.5) {
      this.summaryTitle.textContent = 'PUMP RECOVERED';
      this.summaryDesc.textContent =
        `The conveyor endured ${collapses} freeze disruption(s), but your interventions restored deep-water sinking before the decade closed.`;
    } else {
      this.summaryTitle.textContent = 'NORTH ATLANTIC FREEZE';
      this.summaryDesc.textContent =
        'Freshwater dilution stalled the thermohaline sink pump. Boost Polar Salinity and curb Glacial Ice-Melt earlier next run.';
    }
  }

  public sync(state: SimState, controls: SimControls): void {
    // Top telemetry
    this.valAmoc.textContent = `${state.amocSv.toFixed(1)} Sv`;
    this.valStatus.textContent =
      state.status === 'nominal' ? 'Nominal' : state.status === 'weakening' ? 'Weakening' : 'Collapsed';
    this.valStatus.className = `status-pill ${state.status === 'nominal' ? '' : state.status}`;

    const tempPrefix = state.europeTempC >= 0 ? '+' : '';
    this.valTemp.textContent = `${tempPrefix}${state.europeTempC.toFixed(1)}°C`;
    this.valTemp.style.color =
      state.europeTempC <= 1.0 ? '#a5f3fc' : state.europeTempC < 6.0 ? '#ff9f43' : '#e2f1ff';

    this.valDensity.textContent = `${state.polarDensity.toFixed(1)}`;
    this.barTipping.style.width = `${Math.round(state.stabilityPct)}%`;

    // Challenge card & mode badge
    const isChallenge = state.mode === 'challenge';
    this.cardChallenge.style.display = isChallenge ? 'flex' : 'none';
    this.lblChallenge.textContent = `Yr ${Math.min(state.challengeTargetYears, Math.floor(state.simYears) + 1)} / ${state.challengeTargetYears}`;
    this.valScore.textContent = `${state.score}`;

    this.btnMode.dataset.mode = state.mode;
    this.btnMode.textContent = isChallenge ? 'CHALLENGE' : 'SANDBOX';
    this.consoleModeBadge.textContent = isChallenge ? 'MELTDOWN' : 'FREE LAB';
    this.presetRow.style.display = isChallenge ? 'none' : 'flex';

    // Sliders & readouts (sync programmatically when Challenge mode or Reset modifies them)
    if (document.activeElement !== this.sliderSalinity) {
      this.sliderSalinity.value = controls.polarSalinity.toFixed(1);
    }
    if (document.activeElement !== this.sliderMelt) {
      this.sliderMelt.value = controls.iceMelt.toFixed(2);
    }
    if (document.activeElement !== this.sliderWind) {
      this.sliderWind.value = controls.surfaceWinds.toFixed(2);
    }
    this.readoutSalinity.textContent = `${controls.polarSalinity.toFixed(1)} PSU`;
    this.readoutMelt.textContent = `${controls.iceMelt.toFixed(2)} Sv`;
    this.readoutWind.textContent = `${controls.surfaceWinds.toFixed(2)}×`;

    // Speed buttons
    this.btnPause.classList.toggle('active', controls.timeSpeed === 0);
    this.btnSpeed1.classList.toggle('active', controls.timeSpeed === 1);
    this.btnSpeed2.classList.toggle('active', controls.timeSpeed === 2);

    // Pulse button cooldown
    if (state.pulseCooldown > 0.1) {
      this.btnPulse.disabled = true;
      this.btnPulse.textContent = `Pulse (${Math.ceil(state.pulseCooldown)}s)`;
    } else {
      this.btnPulse.disabled = false;
      this.btnPulse.textContent = 'Salinity Pulse';
    }

    // Climate grid
    const latStr =
      state.itczLatDeg >= 0 ? `${state.itczLatDeg.toFixed(1)}°N` : `${Math.abs(state.itczLatDeg).toFixed(1)}°S`;
    const itczTag = state.itczLatDeg < 3.0 ? 'South' : 'Normal';
    this.valItcz.textContent = `${latStr} · ${itczTag}`;
    this.valSahel.textContent = `${Math.round(state.sahelRainPct)}%`;
    this.valSahel.style.color = state.sahelRainPct < 70 ? '#ff9f43' : '#2dd4bf';

    // Alert banner
    if (state.alertType === 'none' || !state.alertMessage) {
      this.alertBanner.className = '';
      this.alertBanner.textContent = '';
    } else {
      this.alertBanner.className = `visible ${state.alertType}`;
      this.alertBanner.textContent = state.alertMessage;
    }

    // Region probe
    const probe = this.callbacks.getProbeCopy(state.selectedRegionId);
    this.probeName.textContent = probe.title;
    this.probeCoords.textContent = probe.coords;
    this.probeBody.textContent = probe.body;
  }
}
