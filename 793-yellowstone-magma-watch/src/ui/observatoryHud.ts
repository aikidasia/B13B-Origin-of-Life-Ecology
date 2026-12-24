import { SoundEngine } from '../audio/soundEngine';
import { VolcanoSim } from '../sim/volcanoSim';
import { GameScreen, InterventionId, ScenarioId } from '../types';

export interface HudActions {
  onStart: () => void;
  onReset: (scenario?: ScenarioId) => void;
  onScenario: (scenario: ScenarioId) => void;
  onIntervention: (id: InterventionId) => void;
  onParamChange: (param: 'silicaPct' | 'gasInflowPct' | 'sensorGainPct', value: number) => void;
}

export class ObservatoryHud {
  private sim: VolcanoSim;
  private sound: SoundEngine;
  private actions: HudActions;

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private eruptionOverlay: HTMLElement;
  private alertPill: HTMLElement;
  private alertPillText: HTMLElement;
  private hudDays: HTMLElement;
  private hudScore: HTMLElement;
  private statusNote: HTMLElement;
  private riskInline: HTMLElement;
  private seismoDiag: HTMLElement;
  private seismoCanvas: HTMLCanvasElement;
  private seismoCtx: CanvasRenderingContext2D | null;

  private valTemp: HTMLElement;
  private valMush: HTMLElement;
  private barMush: HTMLElement;
  private valGas: HTMLElement;
  private valGasPct: HTMLElement;
  private barGas: HTMLElement;
  private valVisc: HTMLElement;
  private valMagmaType: HTMLElement;
  private valCooling: HTMLElement;
  private valVei: HTMLElement;

  private sliderSilica: HTMLInputElement;
  private sliderGas: HTMLInputElement;
  private sliderGain: HTMLInputElement;
  private lblSilica: HTMLElement;
  private lblGas: HTMLElement;
  private lblGain: HTMLElement;

  private btnMute: HTMLButtonElement;
  private scenarioBtns: HTMLButtonElement[];
  private actionBtns: Map<InterventionId, HTMLButtonElement> = new Map();

  private repCooling: HTMLElement;
  private repVei: HTMLElement;
  private repAsh: HTMLElement;
  private repDays: HTMLElement;

  constructor(sim: VolcanoSim, sound: SoundEngine, actions: HudActions) {
    this.sim = sim;
    this.sound = sound;
    this.actions = actions;

    this.titleOverlay = byId('title-overlay');
    this.eruptionOverlay = byId('eruption-overlay');
    this.alertPill = byId('alert-pill');
    this.alertPillText = byId('alert-pill-text');
    this.hudDays = byId('hud-days');
    this.hudScore = byId('hud-score');
    this.statusNote = byId('status-note');
    this.riskInline = byId('risk-inline');
    this.seismoDiag = byId('seismo-diag');
    this.seismoCanvas = byId('seismo-canvas') as HTMLCanvasElement;
    this.seismoCtx = this.seismoCanvas.getContext('2d');

    this.valTemp = byId('val-temp');
    this.valMush = byId('val-mush');
    this.barMush = byId('bar-mush');
    this.valGas = byId('val-gas');
    this.valGasPct = byId('val-gas-pct');
    this.barGas = byId('bar-gas');
    this.valVisc = byId('val-visc');
    this.valMagmaType = byId('val-magma-type');
    this.valCooling = byId('val-cooling');
    this.valVei = byId('val-vei');

    this.sliderSilica = byId('slider-silica') as HTMLInputElement;
    this.sliderGas = byId('slider-gas') as HTMLInputElement;
    this.sliderGain = byId('slider-gain') as HTMLInputElement;
    this.lblSilica = byId('lbl-silica');
    this.lblGas = byId('lbl-gas');
    this.lblGain = byId('lbl-gain');

    this.btnMute = byId('btn-mute') as HTMLButtonElement;
    this.scenarioBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.scenario-btn'));

    for (const btn of Array.from(document.querySelectorAll<HTMLButtonElement>('.action-btn'))) {
      const id = btn.dataset.action as InterventionId | undefined;
      if (id) this.actionBtns.set(id, btn);
    }

    this.repCooling = byId('rep-cooling');
    this.repVei = byId('rep-vei');
    this.repAsh = byId('rep-ash');
    this.repDays = byId('rep-days');

    this.bindEvents();
    this.syncSlidersFromSim();
    this.updateMuteLabel();
  }

  private bindEvents(): void {
    byId('btn-start').addEventListener('click', () => {
      this.actions.onStart();
    });

    byId('btn-restart-eruption').addEventListener('click', () => {
      this.actions.onReset();
    });

    byId('btn-reset').addEventListener('click', () => {
      this.sound.playSfx('click');
      this.actions.onReset();
    });

    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteLabel();
    });

    for (const btn of this.scenarioBtns) {
      btn.addEventListener('click', () => {
        const scenario = btn.dataset.scenario as ScenarioId;
        if (!scenario) return;
        this.sound.playSfx('click');
        this.actions.onScenario(scenario);
      });
    }

    this.sliderSilica.addEventListener('input', () => {
      this.actions.onParamChange('silicaPct', Number(this.sliderSilica.value));
    });
    this.sliderGas.addEventListener('input', () => {
      this.actions.onParamChange('gasInflowPct', Number(this.sliderGas.value));
    });
    this.sliderGain.addEventListener('input', () => {
      this.actions.onParamChange('sensorGainPct', Number(this.sliderGain.value));
    });

    this.actionBtns.forEach((btn, id) => {
      btn.addEventListener('click', () => {
        this.actions.onIntervention(id);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement && e.key !== 'Enter') return;
      if (e.key === '1') this.actions.onIntervention('cold_water');
      else if (e.key === '2') this.actions.onIntervention('bleed_gas');
      else if (e.key === '3') this.actions.onIntervention('heat_sinks');
      else if (e.key === '4') this.actions.onIntervention('dampeners');
      else if (e.key === '5') this.actions.onIntervention('seismic_charge');
      else if (e.key === 'Enter' || e.key === ' ') {
        if (!this.titleOverlay.classList.contains('hidden')) {
          e.preventDefault();
          this.actions.onStart();
        }
      }
    });
  }

  public syncSlidersFromSim(): void {
    const t = this.sim.telemetry;
    this.sliderSilica.value = String(Math.round(t.silicaPct));
    this.sliderGas.value = String(Math.round(t.gasInflowPct));
    this.sliderGain.value = String(Math.round(t.sensorGainPct));

    for (const btn of this.scenarioBtns) {
      btn.classList.toggle('active', btn.dataset.scenario === t.scenario);
    }
  }

  public setScreen(screen: GameScreen): void {
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.eruptionOverlay.classList.toggle('hidden', screen !== 'gameover');

    if (screen === 'gameover') {
      const t = this.sim.telemetry;
      this.repCooling.textContent = `-${t.projectedCoolingC.toFixed(1)}°C`;
      this.repVei.textContent = `VEI ${t.projectedVEI}`;
      this.repAsh.textContent = `${t.ashVolumeKm3} km³`;
      this.repDays.textContent = `${Math.floor(t.daysElapsed)} d`;
    }
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.sound.isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  public render(): void {
    const t = this.sim.telemetry;

    // Header pill
    this.alertPill.className = `alert-pill ${t.alertLevel}`;
    this.alertPillText.textContent = t.seismicDiagnosis;
    this.seismoDiag.textContent = t.seismicDiagnosis;
    this.seismoDiag.style.color =
      t.alertLevel === 'critical' || t.alertLevel === 'erupting'
        ? 'var(--crimson)'
        : t.alertLevel === 'elevated'
          ? 'var(--amber)'
          : t.alertLevel === 'geyser'
            ? 'var(--cyan)'
            : 'var(--emerald)';

    this.hudDays.textContent = String(Math.floor(t.daysElapsed));
    this.hudScore.textContent = String(Math.floor(t.score));
    this.statusNote.textContent = t.statusNote;

    const riskInt = Math.round(t.eruptionRiskPct);
    this.riskInline.textContent = `RISK ${riskInt}%`;
    this.riskInline.style.color =
      riskInt >= 72 ? 'var(--crimson)' : riskInt >= 45 ? 'var(--amber)' : 'var(--emerald)';

    // Telemetry cards
    this.valTemp.textContent = `${Math.round(t.chamberTempC)}°C`;
    const mushInt = Math.round(t.crystalMushPct);
    this.valMush.textContent = `${mushInt}% Solid Mush`;
    this.barMush.style.width = `${mushInt}%`;
    this.barMush.style.backgroundColor =
      mushInt >= 70 ? 'var(--emerald)' : mushInt >= 50 ? 'var(--amber)' : 'var(--crimson)';

    this.valGas.textContent = `${t.gasPressureMPa} MPa`;
    const gasInt = Math.round(t.gasPressurePct);
    this.valGasPct.textContent = `${gasInt}% Critical`;
    this.barGas.style.width = `${gasInt}%`;
    this.barGas.style.backgroundColor =
      gasInt >= 75 ? 'var(--crimson)' : gasInt >= 50 ? 'var(--amber)' : 'var(--cyan)';

    this.valVisc.textContent = `10^${t.viscosityLog.toFixed(1)} Pa·s`;
    this.valMagmaType.textContent =
      t.silicaPct < 54
        ? 'Basaltic (Runny)'
        : t.silicaPct < 64
          ? 'Andesitic (Medium)'
          : 'Rhyolitic (Thick)';

    this.valCooling.textContent = `-${t.projectedCoolingC.toFixed(1)}°C`;
    this.valCooling.style.color =
      t.projectedCoolingC >= 4.0
        ? 'var(--crimson)'
        : t.projectedCoolingC >= 1.8
          ? 'var(--amber)'
          : 'var(--cyan)';
    this.valVei.textContent = `VEI ${t.projectedVEI} · ${t.ashVolumeKm3} km³`;

    // Slider labels
    this.lblSilica.textContent = `${Math.round(t.silicaPct)}%`;
    this.lblGas.textContent = `${Math.round(t.gasInflowPct)}%`;
    this.lblGain.textContent = `${Math.round(t.sensorGainPct)}%`;

    // Intervention cooldowns & active highlight
    this.actionBtns.forEach((btn, id) => {
      const state = this.sim.interventions[id];
      const onCooldown = state.cooldown > 0 || t.eruptionTriggered;
      btn.disabled = onCooldown;
      btn.classList.toggle('active-effect', state.activeTimer > 0);
      const bar = btn.querySelector<HTMLElement>('.cd-bar');
      if (bar) {
        const pct = state.cooldown > 0 ? (state.cooldown / state.maxCooldown) * 100 : 0;
        bar.style.width = `${pct.toFixed(1)}%`;
      }
    });

    this.drawSeismograph();
  }

  private drawSeismograph(): void {
    const ctx = this.seismoCtx;
    if (!ctx) return;

    const w = this.seismoCanvas.width;
    const h = this.seismoCanvas.height;
    const midY = h * 0.5;
    const history = this.sim.seismoHistory;
    const n = history.length;

    ctx.clearRect(0, 0, w, h);

    // Subtle oscilloscope grid
    ctx.strokeStyle = 'rgba(56, 242, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 32) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    // Sensor filter threshold line (visualizing gain)
    const threshOffset = (0.14 + (1 - this.sim.telemetry.sensorGainPct / 100) * 0.28) * h;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255, 184, 48, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, midY - threshOffset);
    ctx.lineTo(w, midY - threshOffset);
    ctx.moveTo(0, midY + threshOffset);
    ctx.lineTo(w, midY + threshOffset);
    ctx.stroke();
    ctx.restore();

    if (n < 2) return;

    // 1. Surface geyser noise trace (dim amber)
    ctx.strokeStyle = 'rgba(255, 184, 48, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * w;
      const y = midY - history[i].surface * (h * 0.42);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 2. Filtered deep harmonic trace (glowing cyan or crimson on critical)
    const isCrit =
      this.sim.telemetry.alertLevel === 'critical' ||
      this.sim.telemetry.alertLevel === 'erupting';
    ctx.save();
    ctx.strokeStyle = isCrit ? '#ff4757' : '#38f2ff';
    ctx.shadowColor = isCrit ? '#ff4757' : '#38f2ff';
    ctx.shadowBlur = 7;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * w;
      const y = midY - history[i].filtered * (h * 0.44);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // 3. Seismic charge echo trace (bright emerald)
    if (this.sim.telemetry.chargeEcho > 0.02 || history.some((s) => Math.abs(s.charge) > 0.05)) {
      ctx.strokeStyle = '#2ee68a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * w;
        const y = midY - history[i].charge * (h * 0.44);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
}

function byId(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required element #${id}`);
  return el;
}
