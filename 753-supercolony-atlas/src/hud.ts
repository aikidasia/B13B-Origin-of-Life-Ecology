import { SECTORS } from './maps';
import type { AtlasSimulation } from './simulation';
import type { EvolutionKey, SaveProgress } from './types';

export interface HudCallbacks {
  onStart: (sectorId: string) => void;
  onSelectSector: (sectorId: string) => void;
  onEvolve: (key: EvolutionKey) => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onRestart: () => void;
  onReturnToMenu: () => void;
  onNextSector: () => void;
  onUiClick: () => void;
}

export class AtlasHud {
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private statFood = document.getElementById('stat-food')!;
  private statFoodRate = document.getElementById('stat-food-rate')!;
  private statCoverage = document.getElementById('stat-coverage')!;
  private statSkirmishes = document.getElementById('stat-skirmishes')!;
  private statResistance = document.getElementById('stat-resistance')!;
  private hudSectorName = document.getElementById('hud-sector-name')!;
  private hudSectorHint = document.getElementById('hud-sector-hint')!;
  private alertBanner = document.getElementById('alert-banner')!;

  private overlayTitle = document.getElementById('overlay-title')!;
  private overlayGuide = document.getElementById('overlay-guide')!;
  private overlayPause = document.getElementById('overlay-pause')!;
  private overlayEnd = document.getElementById('overlay-end')!;
  private sectorSelector = document.getElementById('sector-selector')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnTitleGuide = document.getElementById('btn-title-guide') as HTMLButtonElement;
  private btnGuideClose = document.getElementById('btn-guide-close') as HTMLButtonElement;
  private btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnResume = document.getElementById('btn-resume') as HTMLButtonElement;
  private btnRestartPause = document.getElementById('btn-restart-pause') as HTMLButtonElement;
  private btnMenuPause = document.getElementById('btn-menu-pause') as HTMLButtonElement;

  private endEyebrow = document.getElementById('end-eyebrow')!;
  private endTitle = document.getElementById('end-title')!;
  private endSubtitle = document.getElementById('end-subtitle')!;
  private endCoverage = document.getElementById('end-coverage')!;
  private endFood = document.getElementById('end-food')!;
  private endScore = document.getElementById('end-score')!;
  private btnEndPrimary = document.getElementById('btn-end-primary') as HTMLButtonElement;
  private btnEndRetry = document.getElementById('btn-end-retry') as HTMLButtonElement;
  private btnEndMenu = document.getElementById('btn-end-menu') as HTMLButtonElement;

  private evoButtons: Record<EvolutionKey, HTMLButtonElement> = {
    shift: document.getElementById('evo-shift') as HTMLButtonElement,
    mask: document.getElementById('evo-mask') as HTMLButtonElement,
    resilience: document.getElementById('evo-resilience') as HTMLButtonElement,
  };
  private evoCosts: Record<EvolutionKey, HTMLElement> = {
    shift: document.getElementById('evo-shift-cost')!,
    mask: document.getElementById('evo-mask-cost')!,
    resilience: document.getElementById('evo-resilience-cost')!,
  };
  private evoPips: Record<EvolutionKey, HTMLElement> = {
    shift: document.getElementById('evo-shift-pips')!,
    mask: document.getElementById('evo-mask-pips')!,
    resilience: document.getElementById('evo-resilience-pips')!,
  };

  private selectedSectorId = SECTORS[0].id;
  private alertTimer = 0;
  private callbacks: HudCallbacks;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;

    this.btnStart.addEventListener('click', () => {
      callbacks.onUiClick();
      callbacks.onStart(this.selectedSectorId);
    });
    this.btnTitleGuide.addEventListener('click', () => {
      callbacks.onUiClick();
      this.overlayGuide.classList.remove('hidden');
    });
    this.btnHelp.addEventListener('click', () => {
      callbacks.onUiClick();
      this.overlayGuide.classList.remove('hidden');
    });
    this.btnGuideClose.addEventListener('click', () => {
      callbacks.onUiClick();
      this.overlayGuide.classList.add('hidden');
    });
    this.btnMute.addEventListener('click', () => {
      callbacks.onToggleMute();
    });
    this.btnPause.addEventListener('click', () => {
      callbacks.onUiClick();
      callbacks.onTogglePause();
    });
    this.btnResume.addEventListener('click', () => {
      callbacks.onUiClick();
      callbacks.onTogglePause();
    });
    this.btnRestartPause.addEventListener('click', () => {
      callbacks.onUiClick();
      callbacks.onRestart();
    });
    this.btnMenuPause.addEventListener('click', () => {
      callbacks.onUiClick();
      callbacks.onReturnToMenu();
    });
    this.btnEndPrimary.addEventListener('click', () => {
      callbacks.onUiClick();
      callbacks.onNextSector();
    });
    this.btnEndRetry.addEventListener('click', () => {
      callbacks.onUiClick();
      callbacks.onRestart();
    });
    this.btnEndMenu.addEventListener('click', () => {
      callbacks.onUiClick();
      callbacks.onReturnToMenu();
    });

    (['shift', 'mask', 'resilience'] as EvolutionKey[]).forEach((key) => {
      this.evoButtons[key].addEventListener('click', () => {
        callbacks.onEvolve(key);
      });
    });

    // Touch-aware control hint
    if (window.matchMedia('(pointer: coarse)').matches) {
      this.hudSectorHint.textContent = 'Tap or drag between nodes to link scent corridors. Tap a trail to prune.';
    }
  }

  public renderSectorSelector(progress: SaveProgress): void {
    this.selectedSectorId = progress.selectedSectorId;
    this.sectorSelector.innerHTML = '';

    for (const s of SECTORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sector-opt${s.id === this.selectedSectorId ? ' selected' : ''}`;
      const cleared = progress.clearedSectors.includes(s.id);
      const best = progress.bestScores[s.id];

      btn.innerHTML = `
        <div class="sector-opt-name">
          <span>${s.name.replace(/^Sector [IVX]+ · /, '')}</span>
          ${cleared ? '<span class="sector-cleared">CLEARED</span>' : ''}
        </div>
        <div class="sector-opt-meta">
          Target: ${s.endless ? 'Endless' : `${s.targetCoverage}%`}${best ? ` · Best ${best}` : ''}
        </div>
      `;

      btn.addEventListener('click', () => {
        this.callbacks.onUiClick();
        this.selectedSectorId = s.id;
        this.callbacks.onSelectSector(s.id);
        this.renderSectorSelector({ ...progress, selectedSectorId: s.id });
      });

      this.sectorSelector.appendChild(btn);
    }
  }

  public showAlert(message: string, tone: 'info' | 'danger' | 'rain' = 'info', duration = 4.2): void {
    this.alertBanner.textContent = message;
    this.alertBanner.classList.remove('danger', 'rain');
    if (tone === 'danger') this.alertBanner.classList.add('danger');
    if (tone === 'rain') this.alertBanner.classList.add('rain');
    this.alertBanner.classList.add('visible');
    this.alertTimer = duration;
  }

  public updateMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
  }

  public isGuideOpen(): boolean {
    return !this.overlayGuide.classList.contains('hidden');
  }

  public closeGuide(): void {
    this.overlayGuide.classList.add('hidden');
  }

  public sync(sim: AtlasSimulation, dt: number): void {
    if (this.alertTimer > 0) {
      this.alertTimer -= dt;
      if (this.alertTimer <= 0) {
        this.alertBanner.classList.remove('visible');
      }
    }

    const inGame = sim.screen === 'playing';
    this.hudTop.classList.toggle('hud-hidden', !inGame);
    this.hudBottom.classList.toggle('hud-hidden', !inGame);

    this.overlayTitle.classList.toggle('hidden', sim.screen !== 'title');
    this.overlayPause.classList.toggle('hidden', sim.screen !== 'paused');

    const isEnd = sim.screen === 'victory' || sim.screen === 'gameover';
    this.overlayEnd.classList.toggle('hidden', !isEnd);

    if (isEnd) {
      if (sim.screen === 'victory') {
        this.endEyebrow.textContent = 'Sector Unified';
        this.endTitle.textContent = 'Mega-Colony Unity';
        this.endSubtitle.textContent = `Scent-signature cohesion reached across ${sim.sector.name}.`;
        this.btnEndPrimary.style.display = '';
        const hasNext = sim.sector.index < SECTORS.length - 1;
        this.btnEndPrimary.textContent = hasNext ? 'Next Sector' : 'Endless Atlas';
      } else {
        this.endEyebrow.textContent = 'Logistics Collapsed';
        this.endTitle.textContent = 'Colony Fragmented';
        this.endSubtitle.textContent =
          sim.resistance >= 100
            ? 'Native biodiversity defenses sealed the corridor network before unity was achieved.'
            : 'Food reserves ran dry under corridor upkeep and border skirmishes.';
        this.btnEndPrimary.style.display = 'none';
      }
      this.endCoverage.textContent = `${Math.round(sim.coverage)}%`;
      this.endFood.textContent = `${Math.round(sim.food)}`;
      this.endScore.textContent = `${Math.round(sim.score)}`;
    }

    if (!inGame) return;

    this.statFood.textContent = `${Math.floor(sim.food)}`;
    const rate = sim.foodNetRate;
    this.statFoodRate.textContent = `${rate >= 0 ? '+' : ''}${rate.toFixed(1)}/s`;
    this.statFoodRate.classList.toggle('neg', rate < -0.05);

    this.statCoverage.textContent = sim.sector.endless
      ? `${Math.round(sim.coverage)}%`
      : `${Math.round(sim.coverage)}% / ${sim.sector.targetCoverage}%`;

    this.statSkirmishes.textContent = `${sim.activeSkirmishes}`;
    this.statSkirmishes.classList.toggle('coral', sim.activeSkirmishes > 0);
    this.statResistance.textContent = `${Math.round(sim.resistance)}%`;
    this.hudSectorName.textContent = sim.sector.name;

    (['shift', 'mask', 'resilience'] as EvolutionKey[]).forEach((key) => {
      const lv = sim.evolutions[key];
      const cost = sim.getEvolutionCost(key);
      const btn = this.evoButtons[key];
      const costEl = this.evoCosts[key];
      const pipsEl = this.evoPips[key];

      if (cost === null) {
        costEl.textContent = 'MAX';
        btn.disabled = true;
        btn.classList.remove('ready');
        btn.classList.add('maxed');
      } else {
        costEl.textContent = `${cost} F`;
        const canAfford = sim.food >= cost;
        btn.disabled = !canAfford;
        btn.classList.toggle('ready', canAfford);
        btn.classList.remove('maxed');
      }

      const pips = pipsEl.querySelectorAll('.evo-pip');
      pips.forEach((pip, idx) => {
        pip.classList.toggle('filled', idx < lv);
      });
    });
  }
}
