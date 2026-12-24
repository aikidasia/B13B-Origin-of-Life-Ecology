import EventEmitter from 'eventemitter3';
import { MAX_DSUP_LEVEL, SHOCK_INFO } from '../game/constants';
import type { HudSnapshot } from '../types';

export type HudActionEvent =
  | 'start'
  | 'restart'
  | 'toggle-tun-all'
  | 'hatch'
  | 'expand-moss'
  | 'upgrade-dsup'
  | 'toggle-mute';

export class HudController extends EventEmitter<{ action: (action: HudActionEvent) => void }> {
  private uiLayer: HTMLElement;
  private titleOverlay: HTMLElement;
  private gameoverOverlay: HTMLElement;

  private btnStart: HTMLButtonElement;
  private btnRestart: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private muteLabel: HTMLElement;

  private hudWater: HTMLElement;
  private hudMoss: HTMLElement;
  private hudPop: HTMLElement;
  private hudCycle: HTMLElement;

  private shockBanner: HTMLElement;
  private shockTitle: HTMLElement;
  private shockTimer: HTMLElement;
  private shockBarFill: HTMLElement;
  private shockSub: HTMLElement;

  private btnTunAll: HTMLButtonElement;
  private tunAllLabel: HTMLElement;
  private tunAllSub: HTMLElement;

  private btnHatch: HTMLButtonElement;
  private costHatch: HTMLElement;

  private btnMoss: HTMLButtonElement;
  private costMoss: HTMLElement;

  private btnDsup: HTMLButtonElement;
  private labelDsup: HTMLElement;
  private costDsup: HTMLElement;

  private titleRecord: HTMLElement;
  private goCycles: HTMLElement;
  private goScore: HTMLElement;
  private goPeak: HTMLElement;
  private goBest: HTMLElement;

  private lastScreen: string = '';

  constructor() {
    super();

    this.uiLayer = this.mustGet('ui-layer');
    this.titleOverlay = this.mustGet('title-overlay');
    this.gameoverOverlay = this.mustGet('gameover-overlay');

    this.btnStart = this.mustGet('btn-start') as HTMLButtonElement;
    this.btnRestart = this.mustGet('btn-restart') as HTMLButtonElement;
    this.btnMute = this.mustGet('btn-mute') as HTMLButtonElement;
    this.muteLabel = this.mustGet('mute-label');

    this.hudWater = this.mustGet('hud-water');
    this.hudMoss = this.mustGet('hud-moss');
    this.hudPop = this.mustGet('hud-pop');
    this.hudCycle = this.mustGet('hud-cycle');

    this.shockBanner = this.mustGet('shock-banner');
    this.shockTitle = this.mustGet('shock-title');
    this.shockTimer = this.mustGet('shock-timer');
    this.shockBarFill = this.mustGet('shock-bar-fill');
    this.shockSub = this.mustGet('shock-sub');

    this.btnTunAll = this.mustGet('btn-tun-all') as HTMLButtonElement;
    this.tunAllLabel = this.mustGet('tun-all-label');
    this.tunAllSub = this.mustGet('tun-all-sub');

    this.btnHatch = this.mustGet('btn-hatch') as HTMLButtonElement;
    this.costHatch = this.mustGet('cost-hatch');

    this.btnMoss = this.mustGet('btn-moss') as HTMLButtonElement;
    this.costMoss = this.mustGet('cost-moss');

    this.btnDsup = this.mustGet('btn-dsup') as HTMLButtonElement;
    this.labelDsup = this.mustGet('label-dsup');
    this.costDsup = this.mustGet('cost-dsup');

    this.titleRecord = this.mustGet('title-record');
    this.goCycles = this.mustGet('go-cycles');
    this.goScore = this.mustGet('go-score');
    this.goPeak = this.mustGet('go-peak');
    this.goBest = this.mustGet('go-best');

    this.bindEvents();
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing HUD element: #${id}`);
    return el;
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (!this.btnStart.disabled) {
        this.emit('action', 'start');
      }
    });

    this.btnRestart.addEventListener('click', () => {
      this.emit('action', 'restart');
    });

    this.btnTunAll.addEventListener('click', () => {
      this.emit('action', 'toggle-tun-all');
    });

    this.btnHatch.addEventListener('click', () => {
      this.emit('action', 'hatch');
    });

    this.btnMoss.addEventListener('click', () => {
      this.emit('action', 'expand-moss');
    });

    this.btnDsup.addEventListener('click', () => {
      this.emit('action', 'upgrade-dsup');
    });

    this.btnMute.addEventListener('click', () => {
      this.emit('action', 'toggle-mute');
    });
  }

  public setReady(bestCycles: number): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'START COLONY';
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    const controlHint = isTouch
      ? 'Tap water bears or use TUN ALL to shelter'
      : 'Click water bears or press SPACE to toggle Tun State';
    this.titleRecord.textContent =
      bestCycles > 0 ? `Best Survival: ${bestCycles} Cycles • ${controlHint}` : controlHint;
  }

  public setMuted(muted: boolean): void {
    this.muteLabel.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  public render(snap: HudSnapshot): void {
    if (snap.screen !== this.lastScreen) {
      this.lastScreen = snap.screen;
      this.titleOverlay.classList.toggle('hud-hidden', snap.screen !== 'title');
      this.uiLayer.classList.toggle('hud-hidden', snap.screen !== 'playing');
      this.gameoverOverlay.classList.toggle('hud-hidden', snap.screen !== 'gameover');

      if (snap.screen === 'gameover') {
        this.goCycles.textContent = String(Math.max(0, snap.cycle - 1));
        this.goScore.textContent = String(Math.floor(snap.score));
        this.goPeak.textContent = String(snap.peakPopulation);
        this.goBest.textContent = String(snap.bestCycles);
      }
    }

    if (snap.screen !== 'playing') return;

    this.hudWater.textContent = String(Math.floor(snap.water));
    this.hudMoss.textContent = String(Math.floor(snap.moss));
    this.hudPop.textContent = `${snap.population} / ${snap.maxPopulation}`;
    this.hudCycle.textContent = String(snap.cycle);

    const shockMeta = SHOCK_INFO[snap.nextShock];
    const pct = Math.max(
      0,
      Math.min(100, (snap.phaseTimeLeft / Math.max(0.1, snap.phaseDuration)) * 100),
    );
    this.shockTimer.textContent = `${Math.max(0, snap.phaseTimeLeft).toFixed(1)}s`;
    this.shockBarFill.style.width = `${pct.toFixed(1)}%`;

    this.shockBanner.className = 'shock-banner';
    if (snap.phase === 'calm') {
      this.shockBanner.classList.add('phase-calm');
      this.shockTitle.textContent = `CALM HABITAT • Next: ${shockMeta.shortName}`;
      this.shockSub.textContent = 'Water bears are foraging moss spores & droplets';
      this.shockBarFill.style.background = '#4ea568';
    } else if (snap.phase === 'warning') {
      this.shockBanner.classList.add('phase-warning');
      this.shockTitle.textContent = `INCOMING ${shockMeta.name}!`;
      this.shockSub.textContent = shockMeta.warningTip;
      this.shockBarFill.style.background = shockMeta.colorHex;
    } else if (snap.phase === 'shock') {
      this.shockBanner.classList.add(`phase-shock-${snap.nextShock}`);
      this.shockTitle.textContent = `${shockMeta.name} ACTIVE`;
      this.shockSub.textContent = shockMeta.activeTip;
      this.shockBarFill.style.background = shockMeta.colorHex;
    } else {
      this.shockBanner.classList.add('phase-recovery');
      this.shockTitle.textContent = 'RECOVERY • FRESH WATER RETURNING';
      this.shockSub.textContent = 'Rehydrate your glass tuns to forage & grow!';
      this.shockBarFill.style.background = '#3bb6c4';
    }

    // Colony Tun / Rehydrate toggle
    this.btnTunAll.classList.toggle('is-tunned', snap.allTunned);
    if (snap.allTunned) {
      this.tunAllLabel.textContent = 'REHYDRATE ALL';
      this.tunAllSub.textContent =
        snap.phase === 'shock'
          ? 'Wait for shock to clear!'
          : `Wake ${snap.tunCount} glass tun${snap.tunCount === 1 ? '' : 's'}`;
    } else {
      this.tunAllLabel.textContent = 'TUN ALL';
      this.tunAllSub.textContent = `Shield ${snap.activeCount} active bear${snap.activeCount === 1 ? '' : 's'}`;
    }

    // Hatch button
    this.btnHatch.disabled = !snap.costs.hatch.canAfford || snap.costs.hatch.atCap;
    this.costHatch.textContent = snap.costs.hatch.atCap
      ? 'Expand Moss for space'
      : `${snap.costs.hatch.water} Water • ${snap.costs.hatch.moss} Moss`;

    // Expand Moss button
    this.btnMoss.disabled = !snap.costs.moss.canAfford || snap.costs.moss.atCap;
    this.costMoss.textContent = snap.costs.moss.atCap
      ? 'Max Moss Reached'
      : `${snap.costs.moss.water} Water • ${snap.costs.moss.moss} Moss`;

    // Upgrade DSUP button
    this.btnDsup.disabled = !snap.costs.dsup.canAfford || snap.costs.dsup.atMax;
    this.labelDsup.textContent =
      snap.dsupLevel >= MAX_DSUP_LEVEL
        ? `DSUP MAX (Lv.${snap.dsupLevel})`
        : `DSUP GLASS Lv.${snap.dsupLevel}`;
    this.costDsup.textContent = snap.costs.dsup.atMax
      ? 'Max Glass Resilience'
      : `${snap.costs.dsup.water} Water • ${snap.costs.dsup.moss} Moss`;
  }
}
