import type { SimState, ViewMode } from './types';

export interface HudCallbacks {
  onStart: () => void;
  onRotationInput: (omega: number) => void;
  onPresetClick: (omega: number) => void;
  onTogglePause: () => void;
  onReset: () => void;
  onCycleView: () => void;
  onToggleMute: () => void;
}

const VIEW_LABELS: Record<ViewMode, string> = {
  cutaway: 'Cutaway',
  globe: 'Globe',
  interior: 'Interior',
};

export class SandboxHud {
  private titleOverlay: HTMLElement;
  private hudLayer: HTMLElement;
  private regimePill: HTMLElement;
  private regimeTitle: HTMLElement;
  private regimeSub: HTMLElement;

  private valDay: HTMLElement;
  private subTemp: HTMLElement;
  private valSea: HTMLElement;
  private barSea: HTMLElement;
  private valWeight: HTMLElement;
  private subGravity: HTMLElement;
  private barWeight: HTMLElement;
  private valGeo: HTMLElement;
  private valWind: HTMLElement;
  private subAtmo: HTMLElement;
  private barWind: HTMLElement;

  private slider: HTMLInputElement;
  private sliderReadout: HTMLElement;
  private presetBtns: HTMLButtonElement[];
  private btnPause: HTMLButtonElement;
  private btnView: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private lastScreen = '';
  private lastSliderSync = -1;

  constructor(callbacks: HudCallbacks) {
    this.titleOverlay = this.req('title-overlay');
    this.hudLayer = this.req('hud-layer');
    this.regimePill = this.req('regime-pill');
    this.regimeTitle = this.req('regime-title');
    this.regimeSub = this.req('regime-sub');

    this.valDay = this.req('val-day');
    this.subTemp = this.req('sub-temp');
    this.valSea = this.req('val-sea');
    this.barSea = this.req('bar-sea');
    this.valWeight = this.req('val-weight');
    this.subGravity = this.req('sub-gravity');
    this.barWeight = this.req('bar-weight');
    this.valGeo = this.req('val-geo');
    this.valWind = this.req('val-wind');
    this.subAtmo = this.req('sub-atmo');
    this.barWind = this.req('bar-wind');

    this.slider = this.req('omega-slider') as HTMLInputElement;
    this.sliderReadout = this.req('omega-readout');
    this.btnPause = this.req('btn-pause') as HTMLButtonElement;
    this.btnView = this.req('btn-view') as HTMLButtonElement;
    this.btnMute = this.req('btn-mute') as HTMLButtonElement;
    const btnReset = this.req('btn-reset') as HTMLButtonElement;
    const btnStart = this.req('btn-start') as HTMLButtonElement;

    this.presetBtns = Array.from(
      document.querySelectorAll<HTMLButtonElement>('[data-preset]')
    );

    // Bind Start CTA (also allow tapping anywhere on title card button)
    btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onStart();
    });

    // Rotation speed slider
    this.slider.addEventListener('input', () => {
      const val = parseFloat(this.slider.value);
      if (Number.isFinite(val)) {
        this.lastSliderSync = val;
        callbacks.onRotationInput(val);
      }
    });

    // Quick preset buttons (0.5x, 1.0x, 2.0x, 4.0x)
    for (const btn of this.presetBtns) {
      btn.addEventListener('click', () => {
        const val = parseFloat(btn.dataset.preset || '1');
        if (Number.isFinite(val)) {
          callbacks.onPresetClick(val);
        }
      });
    }

    this.btnPause.addEventListener('click', () => callbacks.onTogglePause());
    btnReset.addEventListener('click', () => callbacks.onReset());
    this.btnView.addEventListener('click', () => callbacks.onCycleView());
    this.btnMute.addEventListener('click', () => callbacks.onToggleMute());
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required HUD element: #${id}`);
    return el;
  }

  public sync(state: SimState, isMuted: boolean): void {
    // Toggle Title vs Playing HUD
    if (this.lastScreen !== state.screen) {
      this.lastScreen = state.screen;
      const onTitle = state.screen === 'title';
      this.titleOverlay.classList.toggle('hidden', !onTitle);
      this.hudLayer.classList.toggle('hidden', onTitle);
    }

    const m = state.metrics;

    // Regime header pill
    this.regimePill.dataset.severity = m.severity;
    this.regimeTitle.textContent = m.regimeLabel;
    this.regimeSub.textContent = m.regimeNote;

    // 1. Day Length & Diurnal Thermal Swing
    this.valDay.textContent = `${m.dayLengthHours.toFixed(1)} h`;
    this.subTemp.textContent = `Thermal Swing ±${m.tempSwingC.toFixed(0)}°C`;

    // 2. Equatorial Sea-Level Rise / Bulge
    const rise = Math.round(m.equatorialSeaLevelRiseM);
    const sign = rise > 0 ? '+' : '';
    this.valSea.textContent =
      Math.abs(rise) >= 1000
        ? `${sign}${(rise / 1000).toFixed(2)} km`
        : `${sign}${rise} m`;
    const seaPct = Math.max(4, Math.min(100, ((rise + 30) / 530) * 100));
    this.barSea.style.width = `${seaPct.toFixed(1)}%`;

    // 3. Effective Equatorial Gravity / Apparent Weight
    this.valWeight.textContent = `${m.apparentWeightPct.toFixed(1)}%`;
    this.subGravity.textContent = `${m.effectiveGravityG.toFixed(3)} g`;
    // Scale bar from 93%..101% so weight drop is clearly visible
    const wPct = Math.max(8, Math.min(100, ((m.apparentWeightPct - 93) / 8) * 100));
    this.barWeight.style.width = `${wPct.toFixed(1)}%`;

    // 4. Geostationary Orbit Altitude
    this.valGeo.textContent = `${Math.round(m.geoAltitudeKm).toLocaleString('en-US')} km`;

    // 5. Coriolis Storm Wind Speed & Polar Atmosphere Retention
    this.valWind.textContent = `${m.stormWindKmh} km/h`;
    this.subAtmo.textContent =
      m.polarAtmoPct < 88
        ? `Polar Air ${m.polarAtmoPct}% (STRIP)`
        : `Coriolis ${m.coriolisIntensity.toFixed(2)}×`;
    this.subAtmo.classList.toggle('alert-text', m.polarAtmoPct < 80);
    const windPct = Math.max(8, Math.min(100, (m.stormWindKmh / 660) * 100));
    this.barWind.style.width = `${windPct.toFixed(1)}%`;
    this.barWind.classList.toggle('bar-danger', m.severity === 'extreme');

    // Bottom rotation slider & readout
    this.sliderReadout.textContent = `${m.omega.toFixed(2)}×`;
    this.sliderReadout.dataset.severity = m.severity;

    if (Math.abs(this.lastSliderSync - state.targetOmega) > 0.005) {
      this.lastSliderSync = state.targetOmega;
      this.slider.value = state.targetOmega.toFixed(2);
    }

    // Highlight closest active preset button
    for (const btn of this.presetBtns) {
      const pv = parseFloat(btn.dataset.preset || '1');
      btn.classList.toggle('active', Math.abs(state.targetOmega - pv) < 0.08);
    }

    // Action buttons
    this.btnPause.textContent = state.paused ? 'Play' : 'Pause';
    this.btnPause.classList.toggle('btn-active', state.paused);
    this.btnView.textContent = VIEW_LABELS[state.viewMode];
    this.btnMute.textContent = isMuted ? 'Muted' : 'Sound';
    this.btnMute.classList.toggle('btn-active', isMuted);
  }
}
