import {
  GAS_SPECIES,
  GAS_SPECIES_ORDER,
  SHIFTS,
  type GameMode,
  type GasSpeciesId,
  type SimulationState,
} from './types';

export interface UIActions {
  onStart: (mode: GameMode) => void;
  onRestart: () => void;
  onToggleMode: () => void;
  onToggleMute: () => void;
  onStormChange: (val: number) => void;
  onTiltChange: (deg: number) => void;
  onSpeciesSelect: (species: GasSpeciesId) => void;
  onTriggerSandboxEvent: (kind: 'substorm' | 'density_shift' | 'resonance_echo') => void;
}

export class AuroraUI {
  private actions: UIActions;

  // Overlays
  private titleOverlay: HTMLElement;
  private endOverlay: HTMLElement;
  private endTitle: HTMLElement;
  private endSubtitle: HTMLElement;
  private endStats: HTMLElement;
  private hudRoot: HTMLElement;

  // Top HUD readouts
  private shiftBadge: HTMLElement;
  private objectiveText: HTMLElement;
  private shieldFill: HTMLElement;
  private shieldValue: HTMLElement;
  private harmonyFill: HTMLElement;
  private harmonyValue: HTMLElement;
  private scoreValue: HTMLElement;
  private modeBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;

  // Shift banner & active event pill
  private shiftBanner: HTMLElement;
  private eventPill: HTMLElement;

  // Bottom instrument controls
  private stormSlider: HTMLInputElement;
  private stormReadout: HTMLElement;
  private stormTargetTick: HTMLElement;
  private tiltSlider: HTMLInputElement;
  private tiltReadout: HTMLElement;
  private tiltTargetTick: HTMLElement;
  private resonanceReadout: HTMLElement;
  private speciesButtons: Map<GasSpeciesId, HTMLButtonElement> = new Map();
  private sandboxRow: HTMLElement;

  constructor(actions: UIActions) {
    this.actions = actions;

    this.titleOverlay = this.mustGet('title-overlay');
    this.endOverlay = this.mustGet('end-overlay');
    this.endTitle = this.mustGet('end-title');
    this.endSubtitle = this.mustGet('end-subtitle');
    this.endStats = this.mustGet('end-stats');
    this.hudRoot = this.mustGet('hud-root');

    this.shiftBadge = this.mustGet('hud-shift-badge');
    this.objectiveText = this.mustGet('hud-objective');
    this.shieldFill = this.mustGet('shield-fill');
    this.shieldValue = this.mustGet('shield-value');
    this.harmonyFill = this.mustGet('harmony-fill');
    this.harmonyValue = this.mustGet('harmony-value');
    this.scoreValue = this.mustGet('score-value');
    this.modeBtn = this.mustGet('btn-mode') as HTMLButtonElement;
    this.muteBtn = this.mustGet('btn-mute') as HTMLButtonElement;

    this.shiftBanner = this.mustGet('shift-banner');
    this.eventPill = this.mustGet('event-pill');

    this.stormSlider = this.mustGet('slider-storm') as HTMLInputElement;
    this.stormReadout = this.mustGet('readout-storm');
    this.stormTargetTick = this.mustGet('tick-storm-target');
    this.tiltSlider = this.mustGet('slider-tilt') as HTMLInputElement;
    this.tiltReadout = this.mustGet('readout-tilt');
    this.tiltTargetTick = this.mustGet('tick-tilt-target');
    this.resonanceReadout = this.mustGet('readout-resonance');
    this.sandboxRow = this.mustGet('sandbox-events');

    for (const id of GAS_SPECIES_ORDER) {
      const btn = this.mustGet(`btn-species-${id}`) as HTMLButtonElement;
      this.speciesButtons.set(id, btn);
      btn.addEventListener('click', () => {
        this.actions.onSpeciesSelect(id);
      });
    }

    this.bindEvents();
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required UI element #${id}`);
    return el;
  }

  private bindEvents(): void {
    this.mustGet('btn-start-mission').addEventListener('click', () => {
      this.actions.onStart('mission');
    });
    this.mustGet('btn-start-sandbox').addEventListener('click', () => {
      this.actions.onStart('sandbox');
    });
    this.mustGet('btn-restart').addEventListener('click', () => {
      this.actions.onRestart();
    });
    this.mustGet('btn-end-sandbox').addEventListener('click', () => {
      this.actions.onStart('sandbox');
    });
    this.mustGet('btn-hud-restart').addEventListener('click', () => {
      this.actions.onRestart();
    });

    this.modeBtn.addEventListener('click', () => {
      this.actions.onToggleMode();
    });
    this.muteBtn.addEventListener('click', () => {
      this.actions.onToggleMute();
    });

    this.stormSlider.addEventListener('input', () => {
      this.actions.onStormChange(Number(this.stormSlider.value));
    });
    this.tiltSlider.addEventListener('input', () => {
      this.actions.onTiltChange(Number(this.tiltSlider.value));
    });

    this.mustGet('btn-trig-substorm').addEventListener('click', () => {
      this.actions.onTriggerSandboxEvent('substorm');
    });
    this.mustGet('btn-trig-density').addEventListener('click', () => {
      this.actions.onTriggerSandboxEvent('density_shift');
    });
    this.mustGet('btn-trig-echo').addEventListener('click', () => {
      this.actions.onTriggerSandboxEvent('resonance_echo');
    });

    // Update control hints for coarse pointer (touch) devices
    const hintEl = document.getElementById('title-control-hint');
    if (hintEl && window.matchMedia?.('(pointer: coarse)').matches) {
      hintEl.textContent = 'Drag Earth to tilt dipole · Slide storm flux · Tap gas bands';
    }
  }

  public setMutedVisual(muted: boolean): void {
    this.muteBtn.textContent = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
    this.muteBtn.classList.toggle('is-muted', muted);
  }

  public sync(state: SimulationState): void {
    const isTitle = state.screen === 'title';
    const isPlaying = state.screen === 'playing';
    const isEnd = state.screen === 'gameover' || state.screen === 'victory';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudRoot.classList.toggle('hidden', !isPlaying);
    this.endOverlay.classList.toggle('hidden', !isEnd);

    if (isEnd) {
      if (state.screen === 'victory') {
        this.endTitle.textContent = 'POLAR SYMPHONY COMPLETE';
        this.endSubtitle.textContent =
          'Earth’s magnetosphere held firm through the Carrington-class superstorm.';
      } else {
        this.endTitle.textContent = 'MAGNETOPAUSE BREACHED';
        this.endSubtitle.textContent =
          'Solar-wind plasma overwhelmed Earth’s shield. Re-calibrate dipole alignment.';
      }
      this.endStats.innerHTML = `
        <div class="stat-box"><span>SCORE</span><strong>${Math.floor(state.score)}</strong></div>
        <div class="stat-box"><span>BEST</span><strong>${Math.floor(state.bestScore)}</strong></div>
        <div class="stat-box"><span>SHIFT</span><strong>${state.shiftIndex} / ${SHIFTS.length}</strong></div>
        <div class="stat-box"><span>DEFLECTED</span><strong>${state.deflectedCount}</strong></div>
      `;
      return;
    }

    if (!isPlaying) return;

    // Top HUD
    const shift = SHIFTS[Math.max(0, Math.min(SHIFTS.length - 1, state.shiftIndex - 1))];
    this.shiftBadge.textContent =
      state.mode === 'sandbox' ? 'SANDBOX' : `SHIFT ${state.shiftIndex}/${SHIFTS.length}`;

    const targetSpec = GAS_SPECIES[state.targetSpecies];
    const activeTargetTilt = Math.round(
      state.substorm.active ? state.substorm.currentTilt : state.targetTilt
    );
    const tiltSign = activeTargetTilt >= 0 ? '+' : '';
    this.objectiveText.textContent =
      state.mode === 'sandbox'
        ? `Free Tune · Active: ${GAS_SPECIES[state.species].name} (${GAS_SPECIES[state.species].altitudeLabel})`
        : `Match ${targetSpec.shortLabel} (${targetSpec.altitudeLabel}) · Target Tilt ${tiltSign}${activeTargetTilt}°`;

    const shieldPct = Math.round(state.shieldIntegrity);
    this.shieldFill.style.width = `${shieldPct}%`;
    this.shieldFill.classList.toggle('is-low', shieldPct < 35);
    this.shieldValue.textContent = `${shieldPct}%`;

    const harmonyPct = Math.min(100, Math.round((state.harmony / state.harmonyGoal) * 100));
    this.harmonyFill.style.width = `${harmonyPct}%`;
    this.harmonyValue.textContent = `${harmonyPct}%`;

    this.scoreValue.textContent = `${Math.floor(state.score)}`;
    this.modeBtn.textContent = state.mode === 'sandbox' ? 'MISSION' : 'SANDBOX';
    this.sandboxRow.classList.toggle('hidden', state.mode !== 'sandbox');

    // Shift banner
    if (state.shiftBannerTimer > 0) {
      this.shiftBanner.textContent = state.shiftBannerText || shift.title;
      this.shiftBanner.classList.remove('hidden');
    } else {
      this.shiftBanner.classList.add('hidden');
    }

    // Active space-weather alert pill
    const activeEcho = state.echoes.find((e) => !e.resolved);
    if (state.substorm.active) {
      this.eventPill.textContent = `⚡ SUBSTORM SPIKE · TRACK ${tiltSign}${activeTargetTilt}°`;
      this.eventPill.className = 'event-pill is-substorm';
    } else if (activeEcho) {
      const esign = activeEcho.targetTilt >= 0 ? '+' : '';
      this.eventPill.textContent = `◎ RESONANCE ECHO · COUNTER-TUNE ${esign}${activeEcho.targetTilt}° / ${activeEcho.targetStrength}%`;
      this.eventPill.className = 'event-pill is-echo';
    } else if (state.densityShift.active) {
      this.eventPill.textContent = `〰 DENSITY SHIFT · SWITCH TO ${targetSpec.shortLabel}`;
      this.eventPill.className = 'event-pill is-density';
    } else {
      this.eventPill.className = 'event-pill hidden';
    }

    // Sliders & target ticks
    if (document.activeElement !== this.stormSlider) {
      this.stormSlider.value = String(Math.round(state.stormStrength));
    }
    this.stormReadout.textContent = `${Math.round(state.stormStrength)}%`;
    this.stormTargetTick.style.left = `${Math.max(0, Math.min(100, state.targetStrength))}%`;
    this.stormTargetTick.classList.toggle('hidden', state.mode === 'sandbox');

    if (document.activeElement !== this.tiltSlider) {
      this.tiltSlider.value = String(Math.round(state.dipoleTilt));
    }
    const pTilt = Math.round(state.dipoleTilt);
    this.tiltReadout.textContent = `${pTilt > 0 ? '+' : ''}${pTilt}°`;
    const targetTiltPct = ((activeTargetTilt + 45) / 90) * 100;
    this.tiltTargetTick.style.left = `${Math.max(0, Math.min(100, targetTiltPct))}%`;
    this.tiltTargetTick.classList.toggle('hidden', state.mode === 'sandbox');

    // Resonance quality readout
    const resPct = Math.round(state.resonanceQuality * 100);
    this.resonanceReadout.textContent = `RESONANCE ${resPct}%`;
    this.resonanceReadout.classList.toggle('is-locked', resPct >= 75);

    // Species buttons
    for (const id of GAS_SPECIES_ORDER) {
      const btn = this.speciesButtons.get(id);
      if (!btn) continue;
      btn.classList.toggle('is-active', state.species === id);
      btn.classList.toggle(
        'is-target',
        state.mode === 'mission' && state.targetSpecies === id
      );
    }
  }
}
