import { UPGRADES } from '../config/layers';
import { GameStateSnapshot, UpgradeId } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onToggleReel: () => void;
  onOpenUpgrades: () => void;
  onCloseUpgrades: () => void;
  onBuyUpgrade: (id: UpgradeId) => void;
  onToggleMute: () => boolean;
  onRedeploy: () => void;
  onNewSurvey: () => void;
  onKeepExploring: () => void;
  onTouchPulseStart: () => void;
  onTouchPulseEnd: () => void;
}

export class HudController {
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudDepth = document.getElementById('hud-depth')!;
  private hudLayer = document.getElementById('hud-layer')!;
  private hullFill = document.getElementById('hull-fill')!;
  private hullNum = document.getElementById('hull-num')!;
  private heatFill = document.getElementById('heat-fill')!;
  private heatNum = document.getElementById('heat-num')!;
  private hudData = document.getElementById('hud-data')!;
  private hudMap = document.getElementById('hud-map')!;
  private btnUpgrades = document.getElementById('btn-upgrades') as HTMLButtonElement;
  private btnReel = document.getElementById('btn-reel') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private toastEl = document.getElementById('telemetry-toast')!;

  private modalTitle = document.getElementById('modal-title')!;
  private modalUpgrades = document.getElementById('modal-upgrades')!;
  private modalGameover = document.getElementById('modal-gameover')!;
  private modalVictory = document.getElementById('modal-victory')!;

  private upgradeBankVal = document.getElementById('upgrade-bank-val')!;
  private upgradeList = document.getElementById('upgrade-list')!;

  private goDepth = document.getElementById('go-depth')!;
  private goMap = document.getElementById('go-map')!;
  private goData = document.getElementById('go-data')!;

  private vicDepth = document.getElementById('vic-depth')!;
  private vicData = document.getElementById('vic-data')!;
  private vicNodes = document.getElementById('vic-nodes')!;

  private toastTimer: number | null = null;
  private lastScreen = '';
  private lastUpgradesOpen = false;
  private lastBankedForUpgrades = -1;
  private lastUpgradeSignature = '';
  private callbacks: HudCallbacks;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;

    // Detect coarse pointer / touch devices for adaptive copy & touch buttons
    const isCoarse =
      window.matchMedia?.('(pointer: coarse)').matches ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0;
    if (isCoarse) {
      document.body.classList.add('is-touch');
      const moveKey = document.getElementById('ctrl-move-key');
      const pulseKey = document.getElementById('ctrl-pulse-key');
      const reelKey = document.getElementById('ctrl-reel-key');
      if (moveKey) moveKey.textContent = 'DRAG SCREEN';
      if (pulseKey) pulseKey.textContent = 'PULSE BUTTON';
      if (reelKey) reelKey.textContent = 'REEL BUTTON';
    }

    document.getElementById('btn-start')!.addEventListener('click', () => this.callbacks.onStart());
    this.btnReel.addEventListener('click', () => this.callbacks.onToggleReel());
    this.btnUpgrades.addEventListener('click', () => this.callbacks.onOpenUpgrades());
    document.getElementById('btn-close-upgrades')!.addEventListener('click', () => this.callbacks.onCloseUpgrades());
    document.getElementById('btn-redeploy')!.addEventListener('click', () => this.callbacks.onRedeploy());
    document.getElementById('btn-new-survey')!.addEventListener('click', () => this.callbacks.onNewSurvey());
    document.getElementById('btn-keep-exploring')!.addEventListener('click', () => this.callbacks.onKeepExploring());
    document.getElementById('btn-restart-victory')!.addEventListener('click', () => this.callbacks.onNewSurvey());

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMutedLabel(muted);
    });

    // Touch controls
    const touchReel = document.getElementById('touch-reel')!;
    const touchPulse = document.getElementById('touch-pulse')!;

    touchReel.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.callbacks.onToggleReel();
    });

    touchPulse.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      touchPulse.classList.add('pressed');
      this.callbacks.onTouchPulseStart();
    });

    const endPulse = (e: Event) => {
      e.stopPropagation();
      if (touchPulse.classList.contains('pressed')) {
        touchPulse.classList.remove('pressed');
        this.callbacks.onTouchPulseEnd();
      }
    };
    touchPulse.addEventListener('pointerup', endPulse);
    touchPulse.addEventListener('pointercancel', endPulse);
    touchPulse.addEventListener('pointerleave', endPulse);
  }

  setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
  }

  showToast(message: string, color = '#9beeff', durationMs = 2600): void {
    this.toastEl.textContent = message;
    this.toastEl.style.color = color;
    this.toastEl.style.borderColor = color;
    this.toastEl.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  sync(state: GameStateSnapshot): void {
    // Toggle screen modals only when screen changes
    if (state.screen !== this.lastScreen) {
      this.lastScreen = state.screen;
      this.modalTitle.classList.toggle('hidden', state.screen !== 'title');
      this.modalGameover.classList.toggle('hidden', state.screen !== 'gameover');
      this.modalVictory.classList.toggle('hidden', state.screen !== 'victory');
      const showHud = state.screen === 'playing';
      this.hudTop.classList.toggle('hidden', !showHud);
      this.hudBottom.classList.toggle('hidden', !showHud);

      if (state.screen === 'gameover') {
        this.goDepth.textContent = `${state.maxDepthKm.toLocaleString()} km`;
        this.goMap.textContent = `${state.mapPercent}%`;
        this.goData.textContent = `${state.bankedData}`;
      } else if (state.screen === 'victory') {
        this.vicDepth.textContent = `${state.maxDepthKm.toLocaleString()} km`;
        this.vicData.textContent = `${state.bankedData + state.carriedData}`;
        this.vicNodes.textContent = `${state.scannedCount}/${state.totalScanCount}`;
      }
    }

    if (state.upgradesOpen !== this.lastUpgradesOpen) {
      this.lastUpgradesOpen = state.upgradesOpen;
      this.modalUpgrades.classList.toggle('hidden', !state.upgradesOpen);
    }

    if (state.screen !== 'playing') return;

    this.hudDepth.textContent = `${state.depthKm.toLocaleString()} km`;
    this.hudLayer.textContent = state.layerName;

    const hullPct = Math.max(0, Math.min(100, Math.round((state.hull / state.maxHull) * 100)));
    const heatPct = Math.max(0, Math.min(100, Math.round((state.heat / state.maxHeat) * 100)));

    this.hullFill.style.width = `${hullPct}%`;
    this.hullFill.style.background =
      hullPct < 30
        ? 'linear-gradient(90deg, #ff3b30, #ff7a45)'
        : 'linear-gradient(90deg, #21b8ff, #63f5ff)';
    this.hullNum.textContent = `${hullPct}%`;

    this.heatFill.style.width = `${heatPct}%`;
    this.heatNum.textContent = `${heatPct}%`;
    this.heatNum.style.color = heatPct >= 80 ? '#ff5545' : '#eef7ff';

    this.hudData.textContent =
      state.carriedData > 0
        ? `${state.bankedData} (+${state.carriedData})`
        : `${state.bankedData}`;
    this.hudMap.textContent = `${state.mapPercent}%`;

    this.btnUpgrades.classList.toggle('hidden', !state.docked);
    this.btnReel.classList.toggle('active-reel', state.reeling);
    this.btnReel.textContent = state.reeling ? 'Reeling...' : 'Reel Up';

    if (state.upgradesOpen) {
      const sig = `${state.upgrades.cooling}-${state.upgrades.pulse}-${state.upgrades.hull}-${state.upgrades.engine}`;
      if (state.bankedData !== this.lastBankedForUpgrades || sig !== this.lastUpgradeSignature) {
        this.lastBankedForUpgrades = state.bankedData;
        this.lastUpgradeSignature = sig;
        this.renderUpgradeCards(state);
      }
    }
  }

  private renderUpgradeCards(state: GameStateSnapshot): void {
    this.upgradeBankVal.textContent = `DATA: ${state.bankedData}`;
    this.upgradeList.innerHTML = '';

    for (const def of UPGRADES) {
      const lvl = state.upgrades[def.id];
      const maxed = lvl >= def.maxLevel;
      const cost = maxed ? 0 : def.costs[lvl];
      const canAfford = !maxed && state.bankedData >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-item';

      const pipsHtml = Array.from({ length: def.maxLevel }, (_, i) =>
        `<div class="pip ${i < lvl ? 'filled' : ''}"></div>`
      ).join('');

      card.innerHTML = `
        <div>
          <div class="upgrade-name">${def.name} <span style="color:#ffd447;font-size:12px;">LVL ${lvl}/${def.maxLevel}</span></div>
          <div class="upgrade-desc">${def.desc}</div>
        </div>
        <div class="upgrade-pips">${pipsHtml}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgrade-buy';
      btn.disabled = !canAfford;
      btn.textContent = maxed ? 'MAXED OUT' : `UPGRADE · ${cost} DATA`;
      btn.addEventListener('click', () => this.callbacks.onBuyUpgrade(def.id));
      card.appendChild(btn);

      this.upgradeList.appendChild(card);
    }
  }
}
