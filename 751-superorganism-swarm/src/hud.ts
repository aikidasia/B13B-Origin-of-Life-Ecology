import { UPGRADE_COSTS } from './config';
import type { HudSnapshot, SwarmParams } from './types';

export interface HudActions {
  onStart: () => void;
  onRestart: () => void;
  onContinueEndless: () => void;
  onParamChange: (partial: Partial<SwarmParams>) => void;
  onArmorSphere: () => void;
  onBuyUpgrade: (kind: 'nest' | 'speed' | 'scent' | 'gyro' | 'major' | 'spitter') => void;
  onRecenter: () => void;
  onToggleMute: () => boolean;
}

export class HudController {
  private hudRoot = document.getElementById('hud-root')!;
  private titleScreen = document.getElementById('title-screen')!;
  private victoryScreen = document.getElementById('victory-screen')!;
  private gameoverScreen = document.getElementById('gameover-screen')!;
  private antMillBanner = document.getElementById('antmill-banner')!;
  private toastEl = document.getElementById('toast-msg')!;

  private statPop = document.getElementById('stat-pop')!;
  private statBiomass = document.getElementById('stat-biomass')!;
  private statNest = document.getElementById('stat-nest')!;
  private statMill = document.getElementById('stat-mill')!;
  private statDomPct = document.getElementById('stat-dom-pct')!;
  private domBar = document.getElementById('dom-bar')!;
  private statBridges = document.getElementById('stat-bridges')!;
  private statCastes = document.getElementById('stat-castes')!;

  private sliderEvap = document.getElementById('slider-evap') as HTMLInputElement;
  private sliderBranch = document.getElementById('slider-branch') as HTMLInputElement;
  private sliderBridge = document.getElementById('slider-bridge') as HTMLInputElement;
  private valEvap = document.getElementById('val-evap')!;
  private valBranch = document.getElementById('val-branch')!;
  private valBridge = document.getElementById('val-bridge')!;

  private btnSphere = document.getElementById('btn-sphere') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnRecenter = document.getElementById('btn-recenter') as HTMLButtonElement;

  private upgNest = document.getElementById('upg-nest') as HTMLButtonElement;
  private upgSpeed = document.getElementById('upg-speed') as HTMLButtonElement;
  private upgScent = document.getElementById('upg-scent') as HTMLButtonElement;
  private upgGyro = document.getElementById('upg-gyro') as HTMLButtonElement;
  private upgMajor = document.getElementById('upg-major') as HTMLButtonElement;
  private upgSpitter = document.getElementById('upg-spitter') as HTMLButtonElement;

  private toastTimer = 0;

  constructor(actions: HudActions) {
    // Device-aware control hint for mobile/coarse pointers
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    const hintEl = document.getElementById('title-controls-hint');
    if (hintEl && isCoarse) {
      hintEl.textContent = 'Tap floor to pulse pheromone · Drag to pan · Use sliders & Armor Sphere button';
    }
    if (isCoarse) {
      this.btnSphere.textContent = 'ARMOR SPHERE';
    }

    // Modal buttons + tap-anywhere title dismissal
    document.getElementById('btn-start')!.addEventListener('click', (e) => {
      e.stopPropagation();
      actions.onStart();
    });
    this.titleScreen.addEventListener('click', () => {
      if (!this.titleScreen.classList.contains('hidden')) {
        actions.onStart();
      }
    });
    window.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !this.titleScreen.classList.contains('hidden')) {
        e.preventDefault();
        actions.onStart();
      }
    });
    document.getElementById('btn-endless')!.addEventListener('click', () => actions.onContinueEndless());
    document.getElementById('btn-victory-restart')!.addEventListener('click', () => actions.onRestart());
    document.getElementById('btn-gameover-restart')!.addEventListener('click', () => actions.onRestart());

    // Top bar actions
    this.btnRecenter.addEventListener('click', () => actions.onRecenter());
    this.btnMute.addEventListener('click', () => {
      const muted = actions.onToggleMute();
      this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
    });

    // Swarm tuning sliders
    this.sliderEvap.addEventListener('input', () => {
      const pct = Number(this.sliderEvap.value);
      this.valEvap.textContent = `${pct}%`;
      actions.onParamChange({ evaporationRate: pct / 100 });
    });
    this.sliderBranch.addEventListener('input', () => {
      const pct = Number(this.sliderBranch.value);
      this.valBranch.textContent = `${pct}%`;
      actions.onParamChange({ branchingThreshold: pct / 100 });
    });
    this.sliderBridge.addEventListener('input', () => {
      const pct = Number(this.sliderBridge.value);
      this.valBridge.textContent = `${pct}%`;
      actions.onParamChange({ bridgeRatio: pct / 100 });
    });

    // Armor Sphere & Upgrades
    this.btnSphere.addEventListener('click', () => actions.onArmorSphere());
    this.upgNest.addEventListener('click', () => actions.onBuyUpgrade('nest'));
    this.upgSpeed.addEventListener('click', () => actions.onBuyUpgrade('speed'));
    this.upgScent.addEventListener('click', () => actions.onBuyUpgrade('scent'));
    this.upgGyro.addEventListener('click', () => actions.onBuyUpgrade('gyro'));
    this.upgMajor.addEventListener('click', () => actions.onBuyUpgrade('major'));
    this.upgSpitter.addEventListener('click', () => actions.onBuyUpgrade('spitter'));
  }

  public showToast(msg: string): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
    }, 2800);
  }

  public syncMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  public render(snap: HudSnapshot): void {
    // Screen visibility
    this.titleScreen.classList.toggle('hidden', snap.screen !== 'title');
    this.victoryScreen.classList.toggle('hidden', snap.screen !== 'victory');
    this.gameoverScreen.classList.toggle('hidden', snap.screen !== 'gameover');
    this.hudRoot.classList.toggle('hidden', snap.screen === 'title');

    if (snap.screen === 'victory') {
      const el = document.getElementById('victory-summary');
      if (el) {
        el.textContent = `Swarm Population: ${snap.population} · Giant Prey Overwhelmed: ${snap.preyDefeated} · Nest Level ${snap.nestLevel}. Ready to push deeper into the rainforest?`;
      }
    }

    // Telemetry stats
    this.statPop.textContent = `${snap.population} / ${snap.maxPopulation}`;
    this.statBiomass.textContent = `${snap.biomass}`;
    this.statNest.textContent = `LV ${snap.nestLevel}`;
    this.statDomPct.textContent = `${snap.dominance}%`;
    this.domBar.style.width = `${snap.dominance}%`;
    this.statBridges.textContent = `${snap.bridgingCount} Bridges`;
    this.statCastes.textContent = `${snap.majors} Maj · ${snap.spitters} Spit`;

    // Ant Mill Risk indicator
    if (snap.antMillActive) {
      this.statMill.textContent = 'VORTEX!';
      this.statMill.className = 'stat-val danger';
      this.antMillBanner.classList.add('active');
    } else if (snap.antMillRisk > 0.48) {
      this.statMill.textContent = 'HIGH';
      this.statMill.className = 'stat-val amber';
      this.antMillBanner.classList.remove('active');
    } else if (snap.antMillRisk > 0.25) {
      this.statMill.textContent = 'MED';
      this.statMill.className = 'stat-val amber';
      this.antMillBanner.classList.remove('active');
    } else {
      this.statMill.textContent = 'LOW';
      this.statMill.className = 'stat-val emerald';
      this.antMillBanner.classList.remove('active');
    }

    // Sync sliders if changed programmatically (e.g. reset or window.game.setParams)
    const evapPct = Math.round(snap.params.evaporationRate * 100);
    const branchPct = Math.round(snap.params.branchingThreshold * 100);
    const bridgePct = Math.round(snap.params.bridgeRatio * 100);
    if (Number(this.sliderEvap.value) !== evapPct) {
      this.sliderEvap.value = String(evapPct);
      this.valEvap.textContent = `${evapPct}%`;
    }
    if (Number(this.sliderBranch.value) !== branchPct) {
      this.sliderBranch.value = String(branchPct);
      this.valBranch.textContent = `${branchPct}%`;
    }
    if (Number(this.sliderBridge.value) !== bridgePct) {
      this.sliderBridge.value = String(bridgePct);
      this.valBridge.textContent = `${bridgePct}%`;
    }

    // Armor Sphere button state
    if (snap.armorSphereActive) {
      this.btnSphere.disabled = true;
      this.btnSphere.classList.add('active');
      this.btnSphere.textContent = `ARMOR SPHERE ${snap.armorSphereRemaining.toFixed(1)}s`;
    } else if (snap.armorSphereCooldown > 0) {
      this.btnSphere.disabled = true;
      this.btnSphere.classList.remove('active');
      this.btnSphere.textContent = `SPHERE CD ${Math.ceil(snap.armorSphereCooldown)}s`;
    } else {
      this.btnSphere.disabled = false;
      this.btnSphere.classList.remove('active');
      const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
      this.btnSphere.textContent = isCoarse ? 'ARMOR SPHERE' : 'ARMOR SPHERE [SPACE]';
    }

    // Upgrades & Castes button states
    const setBtn = (
      btn: HTMLButtonElement,
      name: string,
      costText: string,
      disabled: boolean,
      owned = false
    ) => {
      btn.querySelector('.upg-name')!.textContent = name;
      btn.querySelector('.upg-cost')!.textContent = costText;
      btn.disabled = disabled;
      btn.classList.toggle('owned', owned);
    };

    if (snap.nestUpgradeCost === null) {
      setBtn(this.upgNest, 'Bivouac Nest MAX', 'LV 5 Complete', true, true);
    } else {
      setBtn(
        this.upgNest,
        `Grow Nest (Lv ${snap.nestLevel + 1})`,
        `${snap.nestUpgradeCost} Biomass`,
        snap.biomass < snap.nestUpgradeCost
      );
    }

    setBtn(
      this.upgSpeed,
      'Hyper-Gait Formula',
      snap.upgrades.hyperGait ? 'ACTIVE (+65% Spd)' : `${UPGRADE_COSTS.speed} Biomass`,
      snap.upgrades.hyperGait || snap.biomass < UPGRADE_COSTS.speed,
      snap.upgrades.hyperGait
    );

    setBtn(
      this.upgScent,
      'Long-Wave Scent',
      snap.upgrades.longWaveScent ? 'ACTIVE (2× Range)' : `${UPGRADE_COSTS.scent} Biomass`,
      snap.upgrades.longWaveScent || snap.biomass < UPGRADE_COSTS.scent,
      snap.upgrades.longWaveScent
    );

    setBtn(
      this.upgGyro,
      'Gyro-Compass Enzyme',
      snap.upgrades.gyroCompass ? 'ACTIVE (Anti-Mill)' : `${UPGRADE_COSTS.gyro} Biomass`,
      snap.upgrades.gyroCompass || snap.biomass < UPGRADE_COSTS.gyro,
      snap.upgrades.gyroCompass
    );

    const atCap = snap.population >= snap.maxPopulation;
    setBtn(
      this.upgMajor,
      'Heavy Majors (×3)',
      atCap ? 'Nest Full' : `${UPGRADE_COSTS.major} Biomass`,
      atCap || snap.biomass < UPGRADE_COSTS.major
    );

    setBtn(
      this.upgSpitter,
      'Acid Spitters (×3)',
      atCap ? 'Nest Full' : `${UPGRADE_COSTS.spitter} Biomass`,
      atCap || snap.biomass < UPGRADE_COSTS.spitter
    );
  }
}
