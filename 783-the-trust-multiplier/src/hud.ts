import type { PillarType, RoundSummary, SimulationSnapshot } from './types';
import { getTrustLabel, getTrustTier, HOARD_CHUNK, PILLAR_COSTS } from './simulation';

export interface HudCallbacks {
  onStart: () => void;
  onSelectRegion: (regionId: string) => void;
  onInvest: (regionId: string, pillar: PillarType) => void;
  onHoard: () => void;
  onCommitRound: () => void;
  onToggleMute: () => boolean;
  onPlayAgain: () => void;
}

export class HudController {
  private callbacks: HudCallbacks;
  private hudRoot: HTMLElement;
  private titleOverlay: HTMLElement;
  private helpModal: HTMLElement;
  private gameoverModal: HTMLElement;
  private toastStack: HTMLElement;

  private hudRound: HTMLElement;
  private hudMultiplier: HTMLElement;
  private hudProsperity: HTMLElement;
  private hudTrust: HTMLElement;
  private hudBudget: HTMLElement;

  private regionTabs: HTMLElement;
  private selRegionName: HTMLElement;
  private selRegionTrust: HTMLElement;
  private selRegionSpec: HTMLElement;

  private btnWater: HTMLButtonElement;
  private btnMedicine: HTMLButtonElement;
  private btnEducation: HTMLButtonElement;
  private btnHoard: HTMLButtonElement;
  private btnCommit: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnHelp: HTMLButtonElement;
  private btnStart: HTMLButtonElement;
  private btnCloseHelp: HTMLButtonElement;
  private btnPlayAgain: HTMLButtonElement;

  private pipsWater: HTMLElement;
  private pipsMedicine: HTMLElement;
  private pipsEducation: HTMLElement;

  private ascensionList: HTMLElement;
  private chartCanvas: HTMLCanvasElement;
  private chartCtx: CanvasRenderingContext2D;

  private currentSelectedId = 'aquaria';
  private showedFirstRoundTip = false;
  private toastTimeout: number | null = null;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;

    this.hudRoot = document.getElementById('hud-root')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.helpModal = document.getElementById('help-modal')!;
    this.gameoverModal = document.getElementById('gameover-modal')!;
    this.toastStack = document.getElementById('center-toast-stack')!;

    this.hudRound = document.getElementById('hud-round')!;
    this.hudMultiplier = document.getElementById('hud-multiplier')!;
    this.hudProsperity = document.getElementById('hud-prosperity')!;
    this.hudTrust = document.getElementById('hud-trust')!;
    this.hudBudget = document.getElementById('hud-budget')!;

    this.regionTabs = document.getElementById('region-tabs')!;
    this.selRegionName = document.getElementById('sel-region-name')!;
    this.selRegionTrust = document.getElementById('sel-region-trust')!;
    this.selRegionSpec = document.getElementById('sel-region-spec')!;

    this.btnWater = document.getElementById('btn-water') as HTMLButtonElement;
    this.btnMedicine = document.getElementById('btn-medicine') as HTMLButtonElement;
    this.btnEducation = document.getElementById('btn-education') as HTMLButtonElement;
    this.btnHoard = document.getElementById('btn-hoard') as HTMLButtonElement;
    this.btnCommit = document.getElementById('commit-btn') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnCloseHelp = document.getElementById('btn-close-help') as HTMLButtonElement;
    this.btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

    this.pipsWater = document.getElementById('pips-water')!;
    this.pipsMedicine = document.getElementById('pips-medicine')!;
    this.pipsEducation = document.getElementById('pips-education')!;

    this.ascensionList = document.getElementById('ascension-list')!;
    this.chartCanvas = document.getElementById('prosperity-chart') as HTMLCanvasElement;
    this.chartCtx = this.chartCanvas.getContext('2d')!;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onStart();
    });
    // Allow tapping anywhere on the title overlay to start cleanly on mobile
    this.titleOverlay.addEventListener('click', () => {
      this.callbacks.onStart();
    });

    this.btnWater.addEventListener('click', () => {
      this.callbacks.onInvest(this.currentSelectedId, 'water');
    });
    this.btnMedicine.addEventListener('click', () => {
      this.callbacks.onInvest(this.currentSelectedId, 'medicine');
    });
    this.btnEducation.addEventListener('click', () => {
      this.callbacks.onInvest(this.currentSelectedId, 'education');
    });
    this.btnHoard.addEventListener('click', () => {
      this.callbacks.onHoard();
    });
    this.btnCommit.addEventListener('click', () => {
      this.callbacks.onCommitRound();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMutedIcon(muted);
    });

    this.btnHelp.addEventListener('click', () => {
      this.helpModal.classList.remove('hidden');
    });
    this.btnCloseHelp.addEventListener('click', () => {
      this.helpModal.classList.add('hidden');
    });
    this.helpModal.addEventListener('click', (e) => {
      if (e.target === this.helpModal) {
        this.helpModal.classList.add('hidden');
      }
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.callbacks.onPlayAgain();
    });
  }

  public setMutedIcon(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public closeHelpIfOpen(): void {
    this.helpModal.classList.add('hidden');
  }

  public render(snap: SimulationSnapshot): void {
    this.currentSelectedId = snap.selectedRegionId;

    // Screen visibility
    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    this.hudRoot.classList.toggle('hidden', snap.screen === 'title');
    this.gameoverModal.classList.toggle('hidden', snap.screen !== 'gameover');

    if (snap.screen === 'playing' && snap.round === 1 && !this.showedFirstRoundTip) {
      this.showedFirstRoundTip = true;
      this.showToast(
        'info',
        'Round 1 Tip: Invest in a neighbor’s Water, Medicine, or Education—or Hoard locally—then click Commit Round!'
      );
    }

    if (snap.screen === 'title') {
      this.showedFirstRoundTip = false;
      this.toastStack.innerHTML = '';
      return;
    }

    // Top stats
    this.hudRound.textContent = `${snap.round} / ${snap.maxRounds}`;
    this.hudMultiplier.textContent = `${snap.globalMultiplier.toFixed(2)}×`;
    this.hudProsperity.textContent = `${snap.prosperity.toLocaleString()}`;
    this.hudTrust.textContent = `${snap.globalTrust}%`;
    this.hudBudget.textContent = `${snap.budget} CR`;

    // Region tabs
    const neighbors = snap.regions.filter((r) => !r.isPlayer);
    this.regionTabs.innerHTML = '';
    for (const r of neighbors) {
      const btn = document.createElement('button');
      const isDisgruntled = r.trust < 35;
      btn.className = `region-tab${r.id === snap.selectedRegionId ? ' active' : ''}${isDisgruntled ? ' disgruntled' : ''}`;
      btn.textContent = r.name.slice(0, 4);
      btn.title = `${r.name} (${r.trust}% Trust)`;
      btn.addEventListener('click', () => this.callbacks.onSelectRegion(r.id));
      this.regionTabs.appendChild(btn);
    }

    // Selected region details
    const sel = neighbors.find((r) => r.id === snap.selectedRegionId) || neighbors[0];
    if (sel) {
      this.selRegionName.textContent = sel.name;
      this.selRegionName.style.color = sel.colorHex;
      const tier = getTrustTier(sel.trust);
      this.selRegionTrust.textContent = `${sel.trust}% ${getTrustLabel(sel.trust)}`;
      this.selRegionTrust.className = `trust-badge trust-${tier}`;
      this.selRegionSpec.textContent = sel.specialty;

      this.renderPips(this.pipsWater, sel.water, 'water');
      this.renderPips(this.pipsMedicine, sel.medicine, 'medicine');
      this.renderPips(this.pipsEducation, sel.education, 'education');

      this.btnWater.disabled = snap.budget < PILLAR_COSTS.water || sel.water >= 3;
      this.btnMedicine.disabled = snap.budget < PILLAR_COSTS.medicine || sel.medicine >= 3;
      this.btnEducation.disabled = snap.budget < PILLAR_COSTS.education || sel.education >= 3;
      this.btnHoard.disabled = snap.budget < HOARD_CHUNK;
    }

    // Commit button copy
    this.btnCommit.textContent =
      snap.round >= snap.maxRounds ? 'Commit Final Round ▶' : `Commit Round ${snap.round} ▶`;

    // Ascension milestones strip
    this.ascensionList.innerHTML = '';
    for (const m of snap.milestones) {
      const chip = document.createElement('div');
      chip.className = `milestone-chip${m.unlocked ? ' unlocked' : ''}`;
      chip.innerHTML = `<span class="m-name">${m.shortName}</span><span class="m-req">${m.unlocked ? 'ONLINE' : `${m.reqMultiplier.toFixed(1)}×`}</span>`;
      this.ascensionList.appendChild(chip);
    }

    // Shared-Prosperity Curve chart
    this.drawProsperityChart(snap.prosperityHistory, snap.baselineHistory);

    // Game Over report
    if (snap.screen === 'gameover') {
      this.renderGameOver(snap);
    }
  }

  private renderPips(container: HTMLElement, filled: number, pillar: PillarType): void {
    container.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const pip = document.createElement('span');
      pip.className = `tier-pip${i < filled ? ` filled-${pillar}` : ''}`;
      container.appendChild(pip);
    }
  }

  public showRoundSummary(summary: RoundSummary): void {
    const primary = summary.events[0];
    if (!primary) return;
    const extra = summary.events.length > 1 ? ` • ${summary.events[1].headline}` : '';
    this.showToast(primary.type, `${primary.headline} — ${primary.detail}${extra}`);
  }

  public showToast(type: 'positive' | 'warning' | 'ascend' | 'info', message: string): void {
    this.toastStack.innerHTML = '';
    const el = document.createElement('div');
    const cls =
      type === 'positive'
        ? ' event-positive'
        : type === 'warning'
          ? ' event-warning'
          : type === 'ascend'
            ? ' event-ascend'
            : '';
    el.className = `toast-banner${cls}`;
    el.innerHTML = `<span>${message}</span><button class="toast-close" aria-label="Dismiss">OK</button>`;
    const closeBtn = el.querySelector('.toast-close') as HTMLButtonElement;
    closeBtn.addEventListener('click', () => {
      el.remove();
    });
    this.toastStack.appendChild(el);

    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 6500);
  }

  private drawProsperityChart(coop: number[], baseline: number[]): void {
    const canvas = this.chartCanvas;
    const ctx = this.chartCtx;
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    const padL = 10;
    const padR = 14;
    const padT = 14;
    const padB = 16;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxVal = Math.max(220, ...coop, ...baseline) * 1.1;
    const minVal = 80;
    const points = Math.max(2, coop.length);

    // Subtle horizontal grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = padT + (plotH * i) / 3;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
    }

    const toX = (idx: number) =>
      coop.length <= 1 ? padL : padL + (idx / (points - 1)) * plotW;
    const toY = (val: number) =>
      padT + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;

    // 1. Zero-Sum Hoarding Baseline (dashed coral line)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2;
    ctx.beginPath();
    baseline.forEach((v, i) => {
      const x = toX(i);
      const y = toY(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();

    // 2. Cooperative Curve Filled Area
    const grad = ctx.createLinearGradient(0, padT, 0, h - padB);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.36)');
    grad.addColorStop(1, 'rgba(34, 211, 238, 0.02)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    coop.forEach((v, i) => {
      const x = toX(i);
      const y = toY(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(toX(coop.length - 1), h - padB);
    ctx.lineTo(toX(0), h - padB);
    ctx.closePath();
    ctx.fill();

    // 3. Cooperative Curve Bright Stroke
    const strokeGrad = ctx.createLinearGradient(padL, 0, w - padR, 0);
    strokeGrad.addColorStop(0, '#22d3ee');
    strokeGrad.addColorStop(0.6, '#34d399');
    strokeGrad.addColorStop(1, '#fbbf24');
    ctx.strokeStyle = strokeGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    coop.forEach((v, i) => {
      const x = toX(i);
      const y = toY(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // End dots
    const lastX = toX(coop.length - 1);
    const lastY = toY(coop[coop.length - 1]);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Axis label
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 9px "Space Mono", monospace';
    ctx.fillText(`R${coop.length - 1}`, w - 26, h - 4);
    ctx.fillStyle = '#22d3ee';
    ctx.fillText(`${coop[coop.length - 1]}`, padL + 2, 11);
  }

  private renderGameOver(snap: SimulationSnapshot): void {
    const unlockedCount = snap.milestones.filter((m) => m.unlocked).length;
    const ratio = (snap.prosperity / Math.max(1, snap.zeroSumBaseline)).toFixed(2);

    const titleEl = document.getElementById('go-title')!;
    const subEl = document.getElementById('go-subtitle')!;
    if (unlockedCount === 3) {
      titleEl.textContent = 'Planetary Ascension Achieved!';
      subEl.textContent = `Egoistic altruism triumphed! Your cooperative world generated ${ratio}× more prosperity than zero-sum hoarding.`;
    } else if (snap.prosperity > snap.zeroSumBaseline * 1.35) {
      titleEl.textContent = 'Non-Zero-Sum Breakthrough!';
      subEl.textContent = `Reciprocal trust outperformed hoarding by ${ratio}×. Invest even earlier in Education & Water to unlock all 3 Interstellar Milestones!`;
    } else {
      titleEl.textContent = 'Zero-Sum Stagnation';
      subEl.textContent = `Hoarding kept your multiplier flat (${ratio}× vs baseline). Try investing in neighbors' Clean Water, Medicine, and Education to watch global innovation explode!`;
    }

    document.getElementById('go-prosperity')!.textContent = snap.prosperity.toLocaleString();
    document.getElementById('go-baseline')!.textContent = snap.zeroSumBaseline.toLocaleString();
    document.getElementById('go-multiplier')!.textContent = `${snap.peakMultiplier.toFixed(2)}×`;
    document.getElementById('go-trust')!.textContent = `${snap.globalTrust}% / ${snap.disastersRecovered} Shocks`;

    const ascSummary = document.getElementById('go-ascension-summary')!;
    const names = snap.milestones.filter((m) => m.unlocked).map((m) => m.name);
    ascSummary.textContent =
      names.length > 0
        ? `Interstellar Goals Unlocked (${names.length}/3): ${names.join(' • ')}`
        : 'Interstellar Goals Unlocked: 0/3 — Build reciprocal trust to launch orbital projects!';
  }
}
