import { GAUGE_BOUNDS, type BiosphereSim } from '../simulation';
import type { AudioController } from '../audio';
import type { CollapseInfo, EcosystemState, GaugeBounds, GaugeZone } from '../types';

const RING_RADIUS = 24;
const RING_CIRC = 2 * Math.PI * RING_RADIUS;

function zoneLabel(z: GaugeZone): string {
  if (z === 'ok') return 'Balanced';
  if (z === 'warn') return 'Warning';
  return 'Critical!';
}

function zoneStroke(z: GaugeZone): string {
  if (z === 'ok') return '#34a862';
  if (z === 'warn') return '#d9822b';
  return '#d14343';
}

export class HudController {
  private sim: BiosphereSim;
  private audio: AudioController;

  // DOM references
  private hudRoot = document.getElementById('hud-root')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private guideOverlay = document.getElementById('guide-overlay')!;
  private endOverlay = document.getElementById('end-overlay')!;
  private eqPulse = document.getElementById('eq-pulse')!;
  private toastEl = document.getElementById('status-toast')!;
  private tooltipEl = document.getElementById('tooltip-box')!;

  private dayEl = document.getElementById('hud-day')!;
  private seasonEl = document.getElementById('hud-season')!;
  private cycleIconEl = document.getElementById('hud-cycle-icon')!;
  private cycleMarkerEl = document.getElementById('hud-cycle-marker')!;

  private sliderLight = document.getElementById('slider-light') as HTMLInputElement;
  private sliderCond = document.getElementById('slider-cond') as HTMLInputElement;
  private lblLight = document.getElementById('lbl-light')!;
  private lblCond = document.getElementById('lbl-cond')!;
  private lblGraze = document.getElementById('lbl-graze')!;
  private btnGrazeNudge = document.getElementById('btn-graze-nudge')!;
  private btnMute = document.getElementById('btn-mute')!;

  private speedBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.speed-btn'));
  private modeChips = Array.from(document.querySelectorAll<HTMLButtonElement>('.mode-chip'));

  private toastTimeout: number | null = null;
  private pulseTimeout: number | null = null;
  private lastRenderMs = 0;

  constructor(sim: BiosphereSim, audio: AudioController) {
    this.sim = sim;
    this.audio = audio;

    this.initRingGaugeSvgs();
    this.bindControls();
    this.bindTooltips();
    this.bindSimEvents();
    this.updateMuteIcon();
    this.render(this.sim.state, true);
  }

  private initRingGaugeSvgs(): void {
    const configs: Array<{ id: string; bounds: GaugeBounds; label: string }> = [
      { id: 'svg-o2', bounds: GAUGE_BOUNDS.o2, label: 'O₂' },
      { id: 'svg-co2', bounds: GAUGE_BOUNDS.co2, label: 'CO₂' },
      { id: 'svg-n2', bounds: GAUGE_BOUNDS.n2, label: 'N₂' },
    ];

    for (const cfg of configs) {
      const svg = document.getElementById(cfg.id);
      if (!svg) continue;

      const safeStart = (cfg.bounds.safeMin / 100) * RING_CIRC;
      const safeLen = ((cfg.bounds.safeMax - cfg.bounds.safeMin) / 100) * RING_CIRC;

      svg.innerHTML = `
        <circle cx="32" cy="32" r="${RING_RADIUS}" fill="none" stroke="rgba(59,45,34,0.12)" stroke-width="7" />
        <circle cx="32" cy="32" r="${RING_RADIUS}" fill="none" stroke="rgba(52,168,98,0.28)" stroke-width="7"
          stroke-dasharray="${safeLen.toFixed(2)} ${RING_CIRC.toFixed(2)}"
          stroke-dashoffset="${(-safeStart).toFixed(2)}"
          transform="rotate(-90 32 32)" />
        <circle class="ring-progress" cx="32" cy="32" r="${RING_RADIUS}" fill="none" stroke="#34a862" stroke-width="5.5"
          stroke-linecap="round"
          stroke-dasharray="${RING_CIRC.toFixed(2)}"
          stroke-dashoffset="${(RING_CIRC * 0.5).toFixed(2)}"
          transform="rotate(-90 32 32)" />
        <text x="32" y="36" text-anchor="middle" font-family="LilitaOne, sans-serif" font-size="13" fill="#3b2d22">${cfg.label}</text>
      `;
    }
  }

  private bindControls(): void {
    const btnStart = document.getElementById('btn-start')!;
    const btnRestart = document.getElementById('btn-restart')!;
    const btnGuide = document.getElementById('btn-guide')!;
    const btnGuideClose = document.getElementById('btn-guide-close')!;

    btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.start();
    });

    btnRestart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.reset('playing');
    });

    btnGuide.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.guideOverlay.classList.remove('hidden');
    });

    btnGuideClose.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.guideOverlay.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteIcon();
    });

    // Speed buttons
    for (const btn of this.speedBtns) {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click', { volume: 0.45 });
        const spd = Number(btn.dataset.speed) as 0 | 1 | 2 | 4;
        this.sim.setSpeed(spd);
      });
    }

    // Light controls
    this.sliderLight.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setControl('light', Number(this.sliderLight.value));
    });
    document.getElementById('btn-light-dec')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click', { volume: 0.45 });
      this.sim.setControl('light', this.sim.state.controls.light - 10);
    });
    document.getElementById('btn-light-inc')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click', { volume: 0.45 });
      this.sim.setControl('light', this.sim.state.controls.light + 10);
    });

    // Condensation controls
    this.sliderCond.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setControl('condensation', Number(this.sliderCond.value));
    });
    document.getElementById('btn-cond-dec')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click', { volume: 0.45 });
      this.sim.setControl('condensation', this.sim.state.controls.condensation - 10);
    });
    document.getElementById('btn-cond-inc')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click', { volume: 0.45 });
      this.sim.setControl('condensation', this.sim.state.controls.condensation + 10);
    });

    // Grazer nudge button & pace chips
    this.btnGrazeNudge.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.nudgeGrazers();
    });

    for (const chip of this.modeChips) {
      chip.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click', { volume: 0.45 });
        this.sim.setControl('grazePace', Number(chip.dataset.graze));
      });
    }

    // Clicking the leak toast banner also reminds/helps patch if needed
    this.toastEl.addEventListener('click', () => {
      if (this.sim.state.fracture && this.sim.state.screen === 'playing') {
        this.audio.unlockAndStartBgm();
        this.sim.patchLeak();
      }
    });
  }

  private bindTooltips(): void {
    const elements = document.querySelectorAll<HTMLElement>('[data-tip]');
    elements.forEach((el) => {
      const show = (ev: MouseEvent) => {
        const tip = el.dataset.tip;
        if (!tip) return;
        this.tooltipEl.textContent = tip;
        this.tooltipEl.classList.add('show');
        this.positionTooltip(ev.clientX, ev.clientY);
      };
      const move = (ev: MouseEvent) => {
        if (this.tooltipEl.classList.contains('show')) {
          this.positionTooltip(ev.clientX, ev.clientY);
        }
      };
      const hide = () => {
        this.tooltipEl.classList.remove('show');
      };
      el.addEventListener('mouseenter', show);
      el.addEventListener('mousemove', move);
      el.addEventListener('mouseleave', hide);
    });
  }

  private positionTooltip(x: number, y: number): void {
    const pad = 14;
    const rect = this.tooltipEl.getBoundingClientRect();
    let left = x + pad;
    let top = y + pad;
    if (left + rect.width > window.innerWidth - 10) {
      left = Math.max(10, x - rect.width - pad);
    }
    if (top + rect.height > window.innerHeight - 10) {
      top = Math.max(10, y - rect.height - pad);
    }
    this.tooltipEl.style.left = `${left}px`;
    this.tooltipEl.style.top = `${top}px`;
  }

  private bindSimEvents(): void {
    this.sim.on('state-changed', (state) => {
      const now = performance.now();
      if (state.screen !== 'playing' || now - this.lastRenderMs > 50) {
        this.lastRenderMs = now;
        this.render(state, false);
      }
    });

    this.sim.on('equilibrium-restored', (metric) => {
      this.audio.playSfx('equilibrium', { volume: 0.78 });
      this.triggerEquilibriumPulse();
      const label = metric === 'o2' ? 'O₂' : metric === 'co2' ? 'CO₂' : 'N₂';
      this.showToast(`✨ Equilibrium Restored! ${label} back in safe zone`, 'eq', 2600);
    });

    this.sim.on('leak-spawned', () => {
      this.audio.playSfx('leak', { volume: 0.8 });
      this.showToast('⚠️ Micro-Fracture Leak! Tap the glowing crack on the glass to patch O₂', 'leak', 0);
    });

    this.sim.on('leak-patched', () => {
      this.audio.playSfx('patch', { volume: 0.8 });
      this.showToast('🩹 Glass Sealed! Oxygen leak stopped', 'eq', 2200);
    });

    this.sim.on('grazers-nudged', () => {
      this.audio.playSfx('graze', { volume: 0.72 });
    });

    this.sim.on('warning-entered', (metric) => {
      this.audio.playSfx('warning', { volume: 0.65 });
      const label = metric === 'o2' ? 'O₂' : metric === 'co2' ? 'CO₂' : 'N₂';
      if (!this.sim.state.fracture) {
        this.showToast(`⚠️ ${label} Critical! Adjust dome controls to stabilize`, 'info', 2800);
      }
    });

    this.sim.on('game-over', (collapse) => {
      this.audio.playSfx('collapse', { volume: 0.85 });
      this.showEndModal(false, collapse);
    });

    this.sim.on('victory', () => {
      this.audio.playSfx('victory', { volume: 0.85 });
      this.triggerEquilibriumPulse();
      this.showEndModal(true, null);
    });
  }

  public triggerEquilibriumPulse(): void {
    this.eqPulse.classList.remove('active');
    // Force reflow so rapid consecutive stabilizations replay cleanly
    void this.eqPulse.offsetWidth;
    this.eqPulse.classList.add('active');
    if (this.pulseTimeout !== null) window.clearTimeout(this.pulseTimeout);
    this.pulseTimeout = window.setTimeout(() => {
      this.eqPulse.classList.remove('active');
    }, 1400);
  }

  public showToast(msg: string, kind: 'eq' | 'leak' | 'info', durationMs: number): void {
    this.toastEl.textContent = msg;
    this.toastEl.className = `status-toast visible ${kind}`;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
    if (durationMs > 0) {
      this.toastTimeout = window.setTimeout(() => {
        if (this.sim.state.fracture) {
          // Keep persistent leak reminder if leak is still active
          this.showToast('⚠️ Micro-Fracture Leak! Tap the glowing crack on the glass to patch O₂', 'leak', 0);
        } else {
          this.toastEl.classList.remove('visible');
        }
      }, durationMs);
    }
  }

  private showEndModal(victory: boolean, collapse: CollapseInfo | null): void {
    const s = this.sim.state;
    const eyebrow = document.getElementById('end-eyebrow')!;
    const title = document.getElementById('end-title')!;
    const desc = document.getElementById('end-desc')!;

    if (victory) {
      eyebrow.textContent = '365 Days Sealed!';
      title.textContent = 'Biosphere Mastered!';
      desc.textContent =
        'Your sealed glass dome thrived through all four seasons without opening the lid once. Earth’s living equilibrium, bottled!';
    } else if (collapse) {
      eyebrow.textContent = `Collapsed on Day ${s.day}`;
      title.textContent = collapse.title;
      desc.textContent = `${collapse.reason} ${collapse.detail}`;
    }

    document.getElementById('stat-days')!.textContent = String(s.day);
    document.getElementById('stat-leaks')!.textContent = String(s.leaksPatched);
    document.getElementById('stat-eq')!.textContent = String(s.stabilisations);
    this.endOverlay.classList.remove('hidden');
  }

  public updateMuteIcon(): void {
    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  public render(s: EcosystemState, force: boolean): void {
    const isTitle = s.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudRoot.classList.toggle('hidden-hud', isTitle);
    if (s.screen === 'playing') {
      this.endOverlay.classList.add('hidden');
    }

    // Day, Season, Light Cycle
    this.dayEl.textContent = `Day ${s.day}`;
    this.seasonEl.textContent = s.season;
    this.cycleIconEl.textContent = s.dayProgress < 0.65 ? '☀️' : '🌙';
    this.cycleMarkerEl.style.left = `${(s.dayProgress * 100).toFixed(1)}%`;

    // Speed buttons
    for (const btn of this.speedBtns) {
      btn.classList.toggle('active', Number(btn.dataset.speed) === s.speed);
    }

    // Ring Gauges
    this.updateRing('o2', s.o2, s.zones.o2);
    this.updateRing('co2', s.co2, s.zones.co2);
    this.updateRing('n2', s.n2, s.zones.n2);

    // Mini Stocks
    this.updateStock('plants', s.producers, s.plantHealth < 0.55 ? '#c49b38' : '#3fa662');
    this.updateStock('microbes', s.microbes, '#c99634');
    this.updateStock('moisture', s.moisture, '#3194b8');
    this.updateStock('algae', s.algae, s.algae > 60 ? '#d14343' : '#5fb567');

    // Controls sync
    if (force || document.activeElement !== this.sliderLight) {
      this.sliderLight.value = String(s.controls.light);
    }
    if (force || document.activeElement !== this.sliderCond) {
      this.sliderCond.value = String(s.controls.condensation);
    }
    this.lblLight.textContent = `${s.controls.light}%`;
    this.lblCond.textContent = `${s.controls.condensation}%`;

    const paceText =
      s.grazeBoostDays > 0
        ? 'Grazing!'
        : s.controls.grazePace < 0.75
          ? 'Calm'
          : s.controls.grazePace > 1.3
            ? 'Active'
            : 'Balanced';
    this.lblGraze.textContent = paceText;
    this.btnGrazeNudge.classList.toggle('active-grazing', s.grazeBoostDays > 0);
    this.btnGrazeNudge.textContent =
      s.grazeBoostDays > 0 ? '🐌 Grazers Munching…' : '🐌 Nudge Grazers';

    for (const chip of this.modeChips) {
      const val = Number(chip.dataset.graze);
      chip.classList.toggle('active', Math.abs(val - s.controls.grazePace) < 0.12);
    }
  }

  private updateRing(key: 'o2' | 'co2' | 'n2', value: number, zone: GaugeZone): void {
    const row = document.getElementById(`gauge-${key}`);
    const valEl = document.getElementById(`val-${key}`);
    const stEl = document.getElementById(`st-${key}`);
    const svg = document.getElementById(`svg-${key}`);
    if (!row || !valEl || !stEl || !svg) return;

    row.dataset.zone = zone;
    valEl.textContent = `${Math.round(value)}%`;
    stEl.textContent = zoneLabel(zone);
    stEl.className = `ring-status ${zone}`;

    const prog = svg.querySelector<SVGCircleElement>('.ring-progress');
    if (prog) {
      const frac = Math.max(0.02, Math.min(1, value / 100));
      prog.setAttribute('stroke-dashoffset', (RING_CIRC * (1 - frac)).toFixed(2));
      prog.setAttribute('stroke', zoneStroke(zone));
    }
  }

  private updateStock(key: string, value: number, color: string): void {
    const vEl = document.getElementById(`val-${key}`);
    const bEl = document.getElementById(`bar-${key}`);
    if (vEl) vEl.textContent = `${Math.round(value)}%`;
    if (bEl) {
      bEl.style.width = `${Math.max(2, Math.min(100, Math.round(value)))}%`;
      bEl.style.background = color;
    }
  }
}
