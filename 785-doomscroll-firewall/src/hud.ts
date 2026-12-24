import EventEmitter from 'eventemitter3';
import { UPGRADE_DEFS } from './content';
import type { GameScreen, RunStats, UpgradeId } from './types';

export interface HudEvents {
  start: () => void;
  retry: () => void;
  accept: () => void;
  block: () => void;
  shield: () => void;
  toggleMute: () => void;
  selectUpgrade: (id: UpgradeId) => void;
}

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing HUD element #${id}`);
  return node as T;
}

export class HudController extends EventEmitter<HudEvents> {
  private hudTop = el<HTMLDivElement>('hud-top');
  private hudBottom = el<HTMLDivElement>('hud-bottom');
  private overlayTitle = el<HTMLDivElement>('overlay-title');
  private overlayUpgrade = el<HTMLDivElement>('overlay-upgrade');
  private overlayGameover = el<HTMLDivElement>('overlay-gameover');

  private btnStart = el<HTMLButtonElement>('btn-start');
  private btnRetry = el<HTMLButtonElement>('btn-retry');
  private btnAccept = el<HTMLButtonElement>('btn-accept');
  private btnBlock = el<HTMLButtonElement>('btn-block');
  private btnShield = el<HTMLButtonElement>('btn-shield');
  private btnMute = el<HTMLButtonElement>('btn-mute');

  private focusPct = el<HTMLSpanElement>('focus-pct');
  private focusFill = el<HTMLDivElement>('focus-fill');
  private lampStateTag = el<HTMLSpanElement>('lamp-state-tag');
  private queueCount = el<HTMLSpanElement>('queue-count');

  private roundLabel = el<HTMLSpanElement>('round-label');
  private timerLabel = el<HTMLSpanElement>('timer-label');
  private statusPill = el<HTMLDivElement>('status-pill');
  private upgradesStrip = el<HTMLDivElement>('upgrades-strip');

  private scoreVal = el<HTMLSpanElement>('score-val');
  private comboVal = el<HTMLSpanElement>('combo-val');
  private shieldBarFill = el<HTMLDivElement>('shield-bar-fill');
  private hintAccept = el<HTMLSpanElement>('hint-accept');
  private hintBlock = el<HTMLSpanElement>('hint-block');
  private hintShield = el<HTMLSpanElement>('hint-shield');
  private controlTip = el<HTMLDivElement>('control-tip');

  private titleBest = el<HTMLDivElement>('title-best');
  private upgEyebrow = el<HTMLDivElement>('upg-eyebrow');
  private upgradeGrid = el<HTMLDivElement>('upgrade-grid');

  private goScore = el<HTMLDivElement>('go-score');
  private goRound = el<HTMLDivElement>('go-round');
  private goBlocked = el<HTMLDivElement>('go-blocked');
  private goAccepted = el<HTMLDivElement>('go-accepted');
  private goBest = el<HTMLDivElement>('go-best');

  private isTouch = false;
  private lastScreen: GameScreen = 'title';

  constructor() {
    super();
    this.isTouch =
      window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
    this.applyDeviceCopy();
    this.bindEvents();
  }

  private applyDeviceCopy(): void {
    if (this.isTouch) {
      this.hintAccept.textContent = 'TAP OR SWIPE UP';
      this.hintBlock.textContent = 'TAP OR SWIPE DOWN';
      this.controlTip.textContent =
        'Tap buttons or swipe cards Up (Accept) / Down (Block)';
    } else {
      this.hintAccept.textContent = 'A / ← / LEFT-CLICK';
      this.hintBlock.textContent = 'D / → / RIGHT-CLICK';
      this.controlTip.textContent =
        'Audit the highlighted card • A/← or Left-Click = Accept • D/→ or Right-Click = Block • Space = Friction Shield';
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.emit('start'));
    this.btnRetry.addEventListener('click', () => this.emit('retry'));
    this.btnAccept.addEventListener('click', () => this.emit('accept'));
    this.btnBlock.addEventListener('click', () => this.emit('block'));
    this.btnShield.addEventListener('click', () => this.emit('shield'));
    this.btnMute.addEventListener('click', () => this.emit('toggleMute'));

    // Also allow tapping the title backdrop on touch devices to start once ready
    this.overlayTitle.addEventListener('pointerdown', (e) => {
      if (e.target === this.overlayTitle && !this.btnStart.disabled) {
        this.emit('start');
      }
    });
  }

  setReady(highScore: number, bestRound: number): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Firewall';
    this.titleBest.textContent = `HIGH SCORE: ${highScore.toLocaleString()} • BEST ROUND: ${bestRound}`;
  }

  setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
    this.btnMute.style.borderColor = muted
      ? 'rgba(255, 78, 110, 0.55)'
      : 'rgba(130, 224, 255, 0.35)';
  }

  setScreen(screen: GameScreen, stats?: RunStats): void {
    this.lastScreen = screen;
    this.overlayTitle.classList.toggle('hidden', screen !== 'title');
    this.overlayUpgrade.classList.toggle('hidden', screen !== 'upgrade');
    this.overlayGameover.classList.toggle('hidden', screen !== 'gameover');

    const showHud = screen === 'playing' || screen === 'upgrade';
    this.hudTop.classList.toggle('hidden', !showHud);
    this.hudBottom.classList.toggle('hidden', screen !== 'playing');

    if (stats) {
      if (screen === 'title') {
        this.titleBest.textContent = `HIGH SCORE: ${stats.highScore.toLocaleString()} • BEST ROUND: ${stats.bestRound}`;
      } else if (screen === 'upgrade') {
        this.renderUpgrades(stats);
      } else if (screen === 'gameover') {
        this.goScore.textContent = stats.score.toLocaleString();
        this.goRound.textContent = String(stats.round);
        this.goBlocked.textContent = String(stats.trapsBlocked);
        this.goAccepted.textContent = String(stats.curiosityAccepted);
        this.goBest.textContent = `HIGH SCORE: ${stats.highScore.toLocaleString()} • BEST ROUND: ${stats.bestRound}`;
      }
    }
  }

  private renderUpgrades(stats: RunStats): void {
    this.upgEyebrow.textContent = `ROUND ${stats.round} CLEARED • FOCUS RESTORED`;
    this.upgradeGrid.innerHTML = '';

    for (const def of UPGRADE_DEFS) {
      const level = stats.upgrades[def.id];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div>
          <span class="upg-badge">${def.tag} • LV ${level} → ${level + 1}</span>
          <h3 class="upg-title">${def.name}</h3>
          <p class="upg-desc">${def.description}</p>
        </div>
        <span class="upg-action">Install Module →</span>
      `;
      card.addEventListener('click', () => {
        this.emit('selectUpgrade', def.id);
      });
      this.upgradeGrid.appendChild(card);
    }
  }

  updateStats(stats: RunStats): void {
    if (this.lastScreen === 'title') return;

    const pct = Math.max(0, Math.min(100, Math.round((stats.focus / stats.maxFocus) * 100)));
    this.focusPct.textContent = `${pct}%`;
    this.focusFill.style.width = `${pct}%`;

    if (pct >= 65) {
      this.focusFill.style.background = 'linear-gradient(90deg, #42e8d8, #8cf7c8)';
      this.focusFill.style.boxShadow = '0 0 12px rgba(114, 242, 228, 0.55)';
      this.focusPct.style.color = '#72f2e4';
      this.lampStateTag.textContent = 'LAMP: CALM BLUE';
      this.lampStateTag.style.color = '#72f2e4';
    } else if (pct >= 35) {
      this.focusFill.style.background = 'linear-gradient(90deg, #ffb347, #ffe07d)';
      this.focusFill.style.boxShadow = '0 0 12px rgba(255, 179, 71, 0.55)';
      this.focusPct.style.color = '#ffd275';
      this.lampStateTag.textContent = 'LAMP: TENSE AMBER';
      this.lampStateTag.style.color = '#ffb347';
    } else {
      this.focusFill.style.background = 'linear-gradient(90deg, #ff2e55, #ff5e8a)';
      this.focusFill.style.boxShadow = '0 0 14px rgba(255, 46, 85, 0.75)';
      this.focusPct.style.color = '#ff6b8b';
      this.lampStateTag.textContent = 'LAMP: ANXIOUS RED';
      this.lampStateTag.style.color = '#ff5477';
    }

    this.queueCount.textContent = `Queued: ${stats.curiosityAccepted}`;
    this.roundLabel.textContent = `ROUND ${stats.round}`;

    const secs = Math.max(0, Math.ceil(stats.timeRemaining));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    this.timerLabel.textContent = `${mm}:${ss}`;

    this.statusPill.classList.remove('surge', 'mutation');
    if (stats.surgeActive) {
      this.statusPill.textContent = 'NOTIFICATION SURGE!';
      this.statusPill.classList.add('surge');
    } else if (stats.mutationActive) {
      this.statusPill.textContent = 'ALGO MUTATION ACTIVE';
      this.statusPill.classList.add('mutation');
    } else {
      this.statusPill.textContent = 'FEED CALM';
    }

    this.scoreVal.textContent = stats.score.toLocaleString();
    const mult = 1 + Math.floor(stats.combo / 4);
    this.comboVal.textContent = stats.combo > 0 ? `x${mult} (${stats.combo})` : 'x1';

    // Shield button
    const charge = Math.max(0, Math.min(100, Math.round(stats.shieldCharge)));
    this.shieldBarFill.style.width = `${charge}%`;
    const ready = charge >= 100;
    this.btnShield.classList.toggle('ready', ready);
    this.hintShield.textContent = ready
      ? this.isTouch
        ? 'TAP • READY!'
        : 'SPACE • READY!'
      : `CHARGING ${charge}%`;

    // Active upgrades chips
    const chips: string[] = [];
    for (const def of UPGRADE_DEFS) {
      const lv = stats.upgrades[def.id];
      if (lv > 0) {
        chips.push(`<span class="upg-chip">${def.shortName} Lv${lv}</span>`);
      }
    }
    const html = chips.join('');
    if (this.upgradesStrip.innerHTML !== html) {
      this.upgradesStrip.innerHTML = html;
    }
  }
}
