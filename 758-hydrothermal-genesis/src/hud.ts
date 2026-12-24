import { SIM_CONFIG } from './config';
import type { HydrothermalSim } from './sim';

export interface HudCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onContinue: () => void;
  onToggleMute: () => boolean;
  onAdjustAlkaline: (delta: number) => void;
  onAdjustSeawater: (delta: number) => void;
  onCycleFocus: () => void;
  onHarden: () => void;
}

export class HudController {
  private hudTop: HTMLElement;
  private hudBottom: HTMLElement;
  private titleScreen: HTMLElement;
  private victoryScreen: HTMLElement;
  private gameoverScreen: HTMLElement;
  private startBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;

  private phValue: HTMLElement;
  private phBar: HTMLElement;
  private integrityValue: HTMLElement;
  private integrityBar: HTMLElement;
  private atpValue: HTMLElement;
  private repValue: HTMLElement;
  private sulfurBanner: HTMLElement;
  private sulfurTimer: HTMLElement;
  private msCount: HTMLElement;
  private msList: HTMLElement;

  private alkVal: HTMLElement;
  private acidVal: HTMLElement;
  private focusVal: HTMLElement;
  private hardenBtn: HTMLButtonElement;

  private winTime: HTMLElement;
  private winReps: HTMLElement;
  private winDeflects: HTMLElement;
  private loseMs: HTMLElement;
  private loseRna: HTMLElement;
  private loseReps: HTMLElement;

  private lastScreen = '';

  constructor(callbacks: HudCallbacks) {
    this.hudTop = document.getElementById('hud-top')!;
    this.hudBottom = document.getElementById('hud-bottom')!;
    this.titleScreen = document.getElementById('title-screen')!;
    this.victoryScreen = document.getElementById('victory-screen')!;
    this.gameoverScreen = document.getElementById('gameover-screen')!;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

    this.phValue = document.getElementById('ph-value')!;
    this.phBar = document.getElementById('ph-bar')!;
    this.integrityValue = document.getElementById('integrity-value')!;
    this.integrityBar = document.getElementById('integrity-bar')!;
    this.atpValue = document.getElementById('atp-value')!;
    this.repValue = document.getElementById('rep-value')!;
    this.sulfurBanner = document.getElementById('sulfur-banner')!;
    this.sulfurTimer = document.getElementById('sulfur-timer')!;
    this.msCount = document.getElementById('ms-count')!;
    this.msList = document.getElementById('milestone-list')!;

    this.alkVal = document.getElementById('alk-val')!;
    this.acidVal = document.getElementById('acid-val')!;
    this.focusVal = document.getElementById('focus-val')!;
    this.hardenBtn = document.getElementById('harden-btn') as HTMLButtonElement;

    this.winTime = document.getElementById('win-time')!;
    this.winReps = document.getElementById('win-reps')!;
    this.winDeflects = document.getElementById('win-deflects')!;
    this.loseMs = document.getElementById('lose-ms')!;
    this.loseRna = document.getElementById('lose-rna')!;
    this.loseReps = document.getElementById('lose-reps')!;

    // Update control hint for touch devices
    const hintEl = document.getElementById('control-hint');
    if (hintEl && window.matchMedia?.('(pointer: coarse)').matches) {
      hintEl.textContent = 'Tap chimney valves, lipid bubbles, and pulsing protocells · Tap HARDEN to block sulfur';
    }

    this.startBtn.addEventListener('click', () => callbacks.onStart());
    document.getElementById('reset-btn')?.addEventListener('click', () => callbacks.onRestart());
    document.getElementById('win-replay-btn')?.addEventListener('click', () => callbacks.onRestart());
    document.getElementById('retry-btn')?.addEventListener('click', () => callbacks.onRestart());
    document.getElementById('continue-btn')?.addEventListener('click', () => callbacks.onContinue());

    this.muteBtn.addEventListener('click', () => {
      const muted = callbacks.onToggleMute();
      this.setMutedVisual(muted);
    });

    document.getElementById('alk-dec')?.addEventListener('click', () => callbacks.onAdjustAlkaline(-0.1));
    document.getElementById('alk-inc')?.addEventListener('click', () => callbacks.onAdjustAlkaline(0.1));
    document.getElementById('acid-dec')?.addEventListener('click', () => callbacks.onAdjustSeawater(-0.1));
    document.getElementById('acid-inc')?.addEventListener('click', () => callbacks.onAdjustSeawater(0.1));
    document.getElementById('focus-cycle')?.addEventListener('click', () => callbacks.onCycleFocus());
    this.hardenBtn.addEventListener('click', () => callbacks.onHarden());
  }

  public setReady(): void {
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'IGNITE EXPERIMENT';
  }

  public setMutedVisual(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇 MUTED' : '🔊 AUDIO';
  }

  public sync(sim: HydrothermalSim): void {
    if (this.lastScreen !== sim.screen) {
      this.lastScreen = sim.screen;
      this.titleScreen.classList.toggle('hidden', sim.screen !== 'title');
      this.victoryScreen.classList.toggle('hidden', sim.screen !== 'victory');
      this.gameoverScreen.classList.toggle('hidden', sim.screen !== 'gameover');
      const showHud = sim.screen === 'playing';
      this.hudTop.classList.toggle('hidden', !showHud);
      this.hudBottom.classList.toggle('hidden', !showHud);

      if (sim.screen === 'victory') {
        const mins = Math.floor(sim.elapsed / 60);
        const secs = Math.floor(sim.elapsed % 60).toString().padStart(2, '0');
        this.winTime.textContent = `${mins}:${secs}`;
        this.winReps.textContent = `${sim.replications}`;
        this.winDeflects.textContent = `${sim.spikesDeflected}`;
      } else if (sim.screen === 'gameover') {
        this.loseMs.textContent = `${sim.milestonesDoneCount} / 5`;
        this.loseRna.textContent = `${sim.rnaSynthesized}`;
        this.loseReps.textContent = `${sim.replications}`;
      }
    }

    if (sim.screen !== 'playing') return;

    // Delta pH readout
    const phState = sim.gradientOptimal
      ? 'OPTIMAL'
      : sim.deltaPh < SIM_CONFIG.OPTIMAL_DELTA_MIN
        ? 'LOW'
        : 'HIGH';
    this.phValue.textContent = `${sim.deltaPh.toFixed(1)} · ${phState}`;
    this.phValue.className = `stat-value ${sim.gradientOptimal ? 'optimal' : 'warn'}`;
    const phPct = Math.min(100, Math.max(0, (sim.deltaPh / SIM_CONFIG.MAX_DELTA_PH) * 100));
    this.phBar.style.width = `${phPct.toFixed(1)}%`;

    // Integrity readout
    const integ = Math.round(sim.integrity);
    if (sim.hardenTimer > 0) {
      this.integrityValue.textContent = `${integ}% · SHIELD ${sim.hardenTimer.toFixed(1)}s`;
      this.integrityValue.className = 'stat-value gold';
      this.integrityBar.className = 'bar-fill hardened';
    } else {
      this.integrityValue.textContent = `${integ}%`;
      this.integrityValue.className = `stat-value ${integ <= 35 ? 'danger' : ''}`;
      this.integrityBar.className = `bar-fill ${integ <= 35 ? 'low' : ''}`;
    }
    this.integrityBar.style.width = `${integ}%`;

    this.atpValue.textContent = `${Math.floor(sim.atp)}`;
    this.repValue.textContent = sim.endlessMode
      ? `${sim.replications} ∞`
      : `${sim.replications} / ${SIM_CONFIG.MS_REPLICATE_COUNT}`;

    // Valve readouts
    this.alkVal.textContent = `pH ${sim.alkalinePh.toFixed(1)}`;
    this.acidVal.textContent = `pH ${sim.seawaterPh.toFixed(1)}`;
    this.focusVal.textContent =
      sim.flowFocus === 'rna' ? 'RNA' : sim.flowFocus === 'protocell' ? 'CELL CORE' : 'BALANCED';

    // Harden button state
    const canHarden = sim.atp >= SIM_CONFIG.HARDEN_COST && sim.hardenTimer <= 0.25;
    this.hardenBtn.disabled = !canHarden;
    const urgent = sim.sulfur.phase === 'warning' && sim.hardenTimer <= 0.25;
    this.hardenBtn.classList.toggle('urgent', urgent);
    this.hardenBtn.textContent =
      sim.hardenTimer > 0.25
        ? `🛡 HARDENED (${sim.hardenTimer.toFixed(1)}s)`
        : `🛡 HARDEN (${SIM_CONFIG.HARDEN_COST} ATP)`;

    // Sulfur banner
    const showSulfur = sim.sulfur.phase === 'warning' || sim.sulfur.phase === 'erupting';
    this.sulfurBanner.classList.toggle('hidden', !showSulfur);
    if (showSulfur) {
      const titleEl = document.getElementById('sulfur-banner-title');
      if (titleEl) {
        titleEl.textContent =
          sim.sulfur.phase === 'warning'
            ? '⚠ TOXIC SULFUR SPIKE INCOMING'
            : sim.sulfur.deflectedCurrent
              ? '🛡 SULFUR SPIKE DEFLECTED!'
              : '☠ CORROSIVE SULFUR ERUPTION!';
      }
      this.sulfurTimer.textContent = `${Math.max(0, sim.sulfur.timer).toFixed(1)}s`;
    }

    // Milestones
    const milestones = sim.getMilestones();
    this.msCount.textContent = `${sim.milestonesDoneCount} / ${milestones.length}`;
    let foundActive = false;
    let html = '';
    for (const m of milestones) {
      const isActive = !m.done && !foundActive;
      if (isActive) foundActive = true;
      const cls = m.done ? 'done' : isActive ? 'active' : '';
      html += `<div class="ms-item ${cls}"><span class="ms-dot"></span><span>${m.label}</span><span class="ms-prog">${m.progressText}</span></div>`;
    }
    this.msList.innerHTML = html;
  }
}
