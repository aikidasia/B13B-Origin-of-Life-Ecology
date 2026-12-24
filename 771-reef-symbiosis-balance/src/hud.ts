import { COOL_COST, FISH_COST, PH_COST } from './config';
import { ReefHudSnapshot } from './types';

export interface HudCallbacks {
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onPause: () => void;
  onToggleMute: () => void;
  onCool: () => void;
  onCarbonate: () => void;
  onDeployFish: () => void;
}

export class ReefHudController {
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private overlayTitle = document.getElementById('overlay-title')!;
  private overlayPause = document.getElementById('overlay-pause')!;
  private overlayEnd = document.getElementById('overlay-end')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnResume = document.getElementById('btn-resume') as HTMLButtonElement;
  private btnRestartPause = document.getElementById('btn-restart-pause') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private btnCool = document.getElementById('btn-cool') as HTMLButtonElement;
  private btnPh = document.getElementById('btn-ph') as HTMLButtonElement;
  private btnFish = document.getElementById('btn-fish') as HTMLButtonElement;

  private valHealth = document.getElementById('val-health')!;
  private barHealth = document.getElementById('bar-health')!;
  private valTemp = document.getElementById('val-temp')!;
  private barTemp = document.getElementById('bar-temp')!;
  private valPh = document.getElementById('val-ph')!;
  private barPh = document.getElementById('bar-ph')!;
  private valAlgae = document.getElementById('val-algae')!;
  private barAlgae = document.getElementById('bar-algae')!;

  private fulcrumBeam = document.getElementById('fulcrum-beam')!;
  private valFulcrumStatus = document.getElementById('val-fulcrum-status')!;

  private valPhase = document.getElementById('val-phase')!;
  private valTimer = document.getElementById('val-timer')!;
  private valScore = document.getElementById('val-score')!;

  private valEnergy = document.getElementById('val-energy')!;
  private barEnergy = document.getElementById('bar-energy')!;
  private valFishCount = document.getElementById('val-fish-count')!;
  private valDebris = document.getElementById('val-debris')!;

  private eventBanner = document.getElementById('event-banner')!;
  private titleHighscore = document.getElementById('title-highscore')!;

  private endBadge = document.getElementById('end-badge')!;
  private endTitle = document.getElementById('end-title')!;
  private endDesc = document.getElementById('end-desc')!;
  private endHealth = document.getElementById('end-health')!;
  private endScore = document.getElementById('end-score')!;
  private endBest = document.getElementById('end-best')!;

  private bannerTimeout: number | null = null;
  private isTouchDevice = false;

  constructor(private callbacks: HudCallbacks) {
    this.isTouchDevice =
      window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;

    const debrisCopy = document.getElementById('debris-instruction-copy');
    if (debrisCopy && this.isTouchDevice) {
      debrisCopy.textContent =
        'Tap debris piles blocking currents to restore flow & gain energy.';
    }

    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.btnResume.addEventListener('click', () => this.callbacks.onResume());
    this.btnRestartPause.addEventListener('click', () => this.callbacks.onRestart());
    this.btnReplay.addEventListener('click', () => this.callbacks.onRestart());
    this.btnPause.addEventListener('click', () => this.callbacks.onPause());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());

    this.btnCool.addEventListener('click', () => this.callbacks.onCool());
    this.btnPh.addEventListener('click', () => this.callbacks.onCarbonate());
    this.btnFish.addEventListener('click', () => this.callbacks.onDeployFish());
  }

  public setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Rescue';
  }

  public setMuted(muted: boolean): void {
    this.btnMute.innerHTML = muted
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  }

  public showBanner(text: string, tone: 'info' | 'danger' | 'positive' = 'info'): void {
    this.eventBanner.textContent = text;
    this.eventBanner.classList.remove('danger', 'positive', 'visible');
    if (tone === 'danger') this.eventBanner.classList.add('danger');
    if (tone === 'positive') this.eventBanner.classList.add('positive');
    this.eventBanner.classList.add('visible');

    if (this.bannerTimeout !== null) {
      window.clearTimeout(this.bannerTimeout);
    }
    this.bannerTimeout = window.setTimeout(() => {
      this.eventBanner.classList.remove('visible');
    }, 4500);
  }

  public render(snap: ReefHudSnapshot): void {
    // Screen visibility
    const showHud = snap.screen === 'playing' || snap.screen === 'paused';
    this.hudTop.classList.toggle('hud-hidden', !showHud);
    this.hudBottom.classList.toggle('hud-hidden', !showHud);

    this.overlayTitle.classList.toggle('hidden', snap.screen !== 'title');
    this.overlayPause.classList.toggle('hidden', snap.screen !== 'paused');
    this.overlayEnd.classList.toggle(
      'hidden',
      snap.screen !== 'victory' && snap.screen !== 'gameover',
    );

    if (snap.screen === 'title' && snap.highScore > 0) {
      this.titleHighscore.textContent = `Best Conservation Score: ${snap.highScore}`;
    }

    if (snap.screen === 'victory' || snap.screen === 'gameover') {
      const won = snap.screen === 'victory';
      this.endBadge.textContent = won ? 'Reef Saved' : 'Reef Collapsed';
      this.endTitle.textContent = won ? 'Symbiosis Restored!' : 'Reef Bleached';
      this.endDesc.textContent = snap.endReason;
      this.endHealth.textContent = `${Math.round(snap.reefHealth)}%`;
      this.endScore.textContent = `${snap.score}`;
      this.endBest.textContent = `${snap.highScore}`;
    }

    // Metrics
    const healthPct = Math.round(snap.reefHealth);
    this.valHealth.textContent = `${healthPct}%`;
    this.barHealth.style.width = `${healthPct}%`;
    const healthColor =
      healthPct >= 65 ? '#2dd4bf' : healthPct >= 35 ? '#fbbf24' : '#fb7185';
    this.valHealth.style.color = healthColor;
    this.barHealth.style.backgroundColor = healthColor;

    this.valTemp.textContent = `+${snap.tempAnomaly.toFixed(1)}°C`;
    const tempPct = Math.min(100, Math.round((snap.tempAnomaly / 3.5) * 100));
    this.barTemp.style.width = `${tempPct}%`;
    const tempColor =
      snap.tempAnomaly <= 1.1 ? '#38bdf8' : snap.tempAnomaly <= 1.8 ? '#fbbf24' : '#fb7185';
    this.valTemp.style.color = tempColor;
    this.barTemp.style.backgroundColor = tempColor;

    this.valPh.textContent = snap.oceanPh.toFixed(2);
    const phPct = Math.min(100, Math.max(0, Math.round(((snap.oceanPh - 7.6) / 0.6) * 100)));
    this.barPh.style.width = `${phPct}%`;
    const phColor =
      snap.oceanPh >= 8.0 ? '#c084fc' : snap.oceanPh >= 7.85 ? '#fbbf24' : '#fb7185';
    this.valPh.style.color = phColor;
    this.barPh.style.backgroundColor = phColor;

    const algaePct = Math.round(snap.avgMacroalgae);
    this.valAlgae.textContent = `${algaePct}%`;
    this.barAlgae.style.width = `${algaePct}%`;
    const algaeColor =
      algaePct <= 30 ? '#84cc16' : algaePct <= 60 ? '#fbbf24' : '#fb7185';
    this.valAlgae.style.color = algaeColor;
    this.barAlgae.style.backgroundColor = algaeColor;

    // Balance Scale Fulcrum rotation (-18deg = stress tipping left, +18deg = symbiosis right)
    const angleDeg = (snap.fulcrumTilt * 16).toFixed(1);
    this.fulcrumBeam.setAttribute('transform', `rotate(${angleDeg} 92 15)`);
    if (snap.fulcrumTilt >= 0.25) {
      this.valFulcrumStatus.textContent = 'Thriving';
      this.valFulcrumStatus.style.color = '#2dd4bf';
    } else if (snap.fulcrumTilt >= -0.18) {
      this.valFulcrumStatus.textContent = 'Balanced';
      this.valFulcrumStatus.style.color = '#fde68a';
    } else {
      this.valFulcrumStatus.textContent = 'Bleaching!';
      this.valFulcrumStatus.style.color = '#fb7185';
    }

    // Phase, timer, score
    this.valPhase.textContent = `Phase ${snap.phase} / ${snap.totalPhases}`;
    const totalSec = Math.ceil(snap.timeRemaining);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    this.valTimer.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    this.valScore.textContent = `${snap.score}`;

    // Energy & tool states
    const energyInt = Math.floor(snap.energy);
    this.valEnergy.textContent = `${energyInt}`;
    this.barEnergy.style.width = `${Math.round((snap.energy / snap.maxEnergy) * 100)}%`;

    this.btnCool.disabled = snap.energy < COOL_COST || snap.coolCooldown > 0;
    this.btnPh.disabled = snap.energy < PH_COST || snap.phCooldown > 0;
    this.btnFish.disabled =
      snap.energy < FISH_COST ||
      snap.fishCooldown > 0 ||
      snap.parrotfishCount >= snap.maxParrotfish;

    this.valFishCount.textContent = `(${snap.parrotfishCount}/${snap.maxParrotfish})`;

    if (snap.debrisCount === 0) {
      this.valDebris.textContent = 'Currents Clear';
      this.valDebris.style.color = '#5eead4';
    } else {
      this.valDebris.textContent = `${snap.debrisCount} Blocking!`;
      this.valDebris.style.color = '#fb7185';
    }
  }
}
