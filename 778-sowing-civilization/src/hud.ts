import { BUILDINGS } from './config';
import type { GameAudio } from './audio';
import type { SettlementSim } from './simulation';
import type { BuildingType, SimState } from './types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing HUD element #${id}`);
  return el as T;
}

export class HudController {
  private readonly sim: SettlementSim;
  private readonly audio: GameAudio;

  private readonly hudLayer = byId<HTMLDivElement>('hud-layer');
  private readonly titleOverlay = byId<HTMLDivElement>('title-overlay');
  private readonly endOverlay = byId<HTMLDivElement>('end-overlay');
  private readonly btnStart = byId<HTMLButtonElement>('btn-start');
  private readonly btnRestart = byId<HTMLButtonElement>('btn-restart');
  private readonly btnContinue = byId<HTMLButtonElement>('btn-continue');

  private readonly valGrain = byId<HTMLSpanElement>('val-grain');
  private readonly barGrain = byId<HTMLDivElement>('bar-grain');
  private readonly gaugeGrain = byId<HTMLDivElement>('gauge-grain');

  private readonly valPop = byId<HTMLSpanElement>('val-pop');
  private readonly barPop = byId<HTMLDivElement>('bar-pop');

  private readonly valHealth = byId<HTMLSpanElement>('val-health');
  private readonly barHealth = byId<HTMLDivElement>('bar-health');
  private readonly gaugeHealth = byId<HTMLDivElement>('gauge-health');

  private readonly valDiversity = byId<HTMLSpanElement>('val-diversity');
  private readonly barDiversity = byId<HTMLDivElement>('bar-diversity');
  private readonly gaugeDiversity = byId<HTMLDivElement>('gauge-diversity');

  private readonly valMorale = byId<HTMLSpanElement>('val-morale');
  private readonly barMorale = byId<HTMLDivElement>('bar-morale');

  private readonly valUnrest = byId<HTMLSpanElement>('val-unrest');
  private readonly barUnrest = byId<HTMLDivElement>('bar-unrest');
  private readonly gaugeUnrest = byId<HTMLDivElement>('gauge-unrest');

  private readonly valEra = byId<HTMLDivElement>('val-era');
  private readonly valSeason = byId<HTMLSpanElement>('val-season');
  private readonly barSeason = byId<HTMLDivElement>('bar-season');
  private readonly valGoal = byId<HTMLDivElement>('val-goal');

  private readonly eventBanner = byId<HTMLDivElement>('event-banner');
  private readonly eventText = byId<HTMLSpanElement>('event-text');

  private readonly btnSpeed = byId<HTMLButtonElement>('btn-speed');
  private readonly btnPause = byId<HTMLButtonElement>('btn-pause');
  private readonly btnMute = byId<HTMLButtonElement>('btn-mute');

  private readonly btnStrictLaws = byId<HTMLButtonElement>('btn-strict-laws');
  private readonly labelStrictLaws = byId<HTMLSpanElement>('label-strict-laws');
  private readonly btnHarvestDance = byId<HTMLButtonElement>('btn-harvest-dance');
  private readonly labelHarvestDance = byId<HTMLSpanElement>('label-harvest-dance');

  private readonly plotCard = byId<HTMLDivElement>('plot-card');
  private readonly plotCardTitle = byId<HTMLDivElement>('plot-card-title');
  private readonly plotCardDesc = byId<HTMLDivElement>('plot-card-desc');
  private readonly btnPlotUpgrade = byId<HTMLButtonElement>('btn-plot-upgrade');
  private readonly btnPlotClear = byId<HTMLButtonElement>('btn-plot-clear');
  private readonly btnPlotClose = byId<HTMLButtonElement>('btn-plot-close');

  private readonly endKicker = byId<HTMLDivElement>('end-kicker');
  private readonly endTitle = byId<HTMLHeadingElement>('end-title');
  private readonly endDesc = byId<HTMLParagraphElement>('end-desc');

  private readonly buildButtons: HTMLButtonElement[];
  private sceneReady = false;

  constructor(sim: SettlementSim, audio: GameAudio) {
    this.sim = sim;
    this.audio = audio;
    this.buildButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.build-btn'));
    this.bindEvents();
    this.render(this.sim.state);
  }

  public setSceneReady(): void {
    this.sceneReady = true;
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Begin Settlement';
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (!this.sceneReady) return;
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.startGame();
    });

    // Also allow tapping the title backdrop on mobile/desktop to start once ready
    this.titleOverlay.addEventListener('click', (e) => {
      if (!this.sceneReady) return;
      if (e.target === this.titleOverlay) {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click');
        this.sim.startGame();
      }
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.reset(true);
    });

    this.btnContinue.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.continueSandbox();
    });

    this.btnSpeed.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.toggleSpeed();
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.togglePause();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
      this.btnMute.classList.toggle('active', muted);
    });

    for (const btn of this.buildButtons) {
      btn.addEventListener('click', () => {
        const type = btn.dataset.build as BuildingType | undefined;
        if (!type) return;
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click');
        this.sim.selectBuild(type);
      });
    }

    this.btnStrictLaws.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.toggleStrictLaws();
    });

    this.btnHarvestDance.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.triggerHarvestDance();
    });

    this.btnPlotUpgrade.addEventListener('click', () => {
      const id = this.sim.state.selectedPlotId;
      if (!id) return;
      if (this.sim.upgradePlot(id)) {
        this.audio.playSfx('build');
      } else {
        this.audio.playSfx('warning', 0.45);
      }
    });

    this.btnPlotClear.addEventListener('click', () => {
      const id = this.sim.state.selectedPlotId;
      if (!id) return;
      if (this.sim.clearPlot(id)) {
        this.audio.playSfx('click');
      }
    });

    this.btnPlotClose.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.selectPlot(null);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.sim.state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        if (this.sceneReady) {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx('click');
          this.sim.startGame();
        }
        return;
      }
      if (this.sim.state.screen !== 'playing') return;

      const buildOrder: BuildingType[] = [
        'wheat_plot',
        'foraging_grove',
        'pottery_kiln',
        'irrigation_canal',
        'sanitation_well',
      ];
      if (e.key >= '1' && e.key <= '5') {
        const idx = Number(e.key) - 1;
        this.audio.playSfx('click');
        this.sim.selectBuild(buildOrder[idx]);
      } else if (e.key === ' ') {
        e.preventDefault();
        this.sim.togglePause();
      } else if (e.key.toLowerCase() === 'l') {
        this.sim.toggleStrictLaws();
      } else if (e.key.toLowerCase() === 'h') {
        this.sim.triggerHarvestDance();
      } else if (e.key.toLowerCase() === 'm') {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
        this.btnMute.classList.toggle('active', muted);
      } else if (e.key === 'Escape') {
        this.sim.selectPlot(null);
        this.sim.selectBuild(null);
      }
    });

    this.sim.events.on('stateChanged', (state) => this.render(state));
  }

  public updateSeasonBar(progress: number): void {
    this.barSeason.style.width = `${Math.round(progress * 100)}%`;
  }

  public render(s: SimState): void {
    // Screen overlays
    this.titleOverlay.classList.toggle('hidden', s.screen !== 'title');
    this.hudLayer.classList.toggle('hidden', s.screen === 'title');

    const isEnd = s.screen === 'victory' || s.screen === 'gameover';
    this.endOverlay.classList.toggle('hidden', !isEnd);
    if (isEnd) {
      if (s.screen === 'victory') {
        this.endKicker.textContent = 'Era IV Achieved';
        this.endTitle.textContent = 'Science & Art Unlocked!';
        this.endDesc.textContent = s.endReason;
        this.btnContinue.classList.remove('hidden');
      } else {
        this.endKicker.textContent = `Year ${s.year} · ${s.season}`;
        this.endTitle.textContent = 'Settlement Collapsed';
        this.endDesc.textContent = s.endReason;
        this.btnContinue.classList.add('hidden');
      }
    }

    // Gauges
    const deltaSign = s.lastGrainDelta >= 0 ? `+${s.lastGrainDelta}` : `${s.lastGrainDelta}`;
    this.valGrain.textContent = `${Math.round(s.grain)}/${s.maxGrain} (${deltaSign})`;
    this.barGrain.style.width = `${Math.min(100, Math.round((s.grain / Math.max(1, s.maxGrain)) * 100))}%`;
    this.gaugeGrain.classList.toggle('alert', s.grain < 18);

    this.valPop.textContent = `${s.population} (${s.laborUsed}/${s.laborCapacity} Lab)`;
    this.barPop.style.width = `${Math.min(100, Math.round((s.population / 55) * 100))}%`;

    this.valHealth.textContent = `${s.health}%`;
    this.barHealth.style.width = `${s.health}%`;
    this.barHealth.style.background = s.health < 45 ? '#D94B3D' : s.health < 65 ? '#D99B43' : '#6E8B4E';
    this.gaugeHealth.classList.toggle('alert', s.health < 42 || s.outbreakActive);

    this.valDiversity.textContent = `${s.diversity}%`;
    this.barDiversity.style.width = `${s.diversity}%`;
    this.barDiversity.style.background = s.diversity < 45 ? '#D94B3D' : '#5EA37A';
    this.gaugeDiversity.classList.toggle('alert', s.diversity < 40);

    this.valMorale.textContent = `${s.morale}%`;
    this.barMorale.style.width = `${s.morale}%`;
    this.barMorale.style.background = s.morale < 42 ? '#D94B3D' : '#E08A4B';

    this.valUnrest.textContent = `${s.unrest}%`;
    this.barUnrest.style.width = `${s.unrest}%`;
    this.gaugeUnrest.classList.toggle('alert', s.unrest >= 60);

    // Era & Time
    this.valEra.textContent = s.eraName;
    this.valSeason.textContent = `Yr ${s.year} · ${s.season}`;
    this.barSeason.style.width = `${Math.round(s.seasonProgress * 100)}%`;
    this.valGoal.innerHTML = this.sim.getGoalText();

    this.btnSpeed.textContent = `${s.speed}x`;
    this.btnSpeed.classList.toggle('active', s.speed === 2);
    this.btnPause.textContent = s.paused ? 'PLAY' : '||';
    this.btnPause.classList.toggle('active', s.paused);

    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    this.btnMute.classList.toggle('active', muted);

    // Event banner
    if (s.activeEvent) {
      this.eventBanner.className = 'event-banner visible';
      if (s.activeEvent.type === 'flood') this.eventBanner.classList.add('flood');
      else if (s.activeEvent.type === 'drought') this.eventBanner.classList.add('drought');
      else if (s.activeEvent.type === 'dance') this.eventBanner.classList.add('dance');
      else if (s.activeEvent.type === 'outbreak' || s.activeEvent.type === 'unrest') {
        this.eventBanner.classList.add('danger');
      }
      this.eventText.innerHTML = `<strong>${s.activeEvent.title}</strong> — ${s.activeEvent.message}`;
    } else {
      this.eventBanner.className = 'event-banner';
    }

    // Build Dock
    for (const btn of this.buildButtons) {
      const type = btn.dataset.build as BuildingType;
      const def = BUILDINGS[type];
      btn.classList.toggle('selected', s.selectedBuild === type);
      btn.classList.toggle('disabled', s.grain < def.cost);
    }

    // Policies
    this.btnStrictLaws.classList.toggle('active', s.strictLaws);
    this.labelStrictLaws.textContent = s.strictLaws ? 'Strict Laws: ON' : 'Strict Laws: OFF';

    const danceBlocked = s.harvestDanceCooldown > 0 || s.grain < 22;
    this.btnHarvestDance.classList.toggle('disabled', danceBlocked);
    if (s.harvestDanceSeasons > 0) {
      this.labelHarvestDance.textContent = `Active (${s.harvestDanceSeasons} szn left)`;
    } else if (s.harvestDanceCooldown > 0) {
      this.labelHarvestDance.textContent = `Ready in ${s.harvestDanceCooldown} szn`;
    } else {
      this.labelHarvestDance.textContent =
        s.season === 'Autumn' ? 'Autumn Bonus! 22 Grain' : '22 Grain · -25% Unrest';
    }

    // Selected Plot Inspector
    const selectedPlot = s.selectedPlotId
      ? s.plots.find((p) => p.id === s.selectedPlotId) ?? null
      : null;

    if (selectedPlot && selectedPlot.building) {
      const def = BUILDINGS[selectedPlot.building];
      this.plotCard.classList.add('visible');
      this.plotCardTitle.textContent = `${def.shortName} Lv.${selectedPlot.level}`;
      const siltNote = selectedPlot.enrichedSeasons > 0 ? ' · Rich Silt (+40%)' : '';
      const affNote =
        def.affinityBonus === selectedPlot.affinity ? ' · Ideal Terrain (+25%)' : '';
      this.plotCardDesc.textContent = `${def.description}${affNote}${siltNote}`;

      if (selectedPlot.level >= 2) {
        this.btnPlotUpgrade.textContent = 'Max Lv';
        this.btnPlotUpgrade.disabled = true;
      } else {
        this.btnPlotUpgrade.textContent = `Up (${def.upgradeCost}g)`;
        this.btnPlotUpgrade.disabled = s.grain < def.upgradeCost;
      }
    } else {
      this.plotCard.classList.remove('visible');
    }
  }
}
