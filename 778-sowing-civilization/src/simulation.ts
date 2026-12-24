import EventEmitter from 'eventemitter3';
import {
  BUILDINGS,
  ERA_NAMES,
  SEASON_DURATION_SEC,
  SEASONS,
  createInitialPlots,
} from './config';
import type { ActiveEvent, BuildingType, PlotSlot, SimState } from './types';

export interface SimEvents {
  stateChanged: (state: SimState) => void;
  seasonTick: (payload: {
    grainDelta: number;
    popDelta: number;
    plotYields: Array<{ plotId: string; amount: number }>;
  }) => void;
  buildingChanged: (plot: PlotSlot, action: 'build' | 'upgrade' | 'clear') => void;
  eventTriggered: (evt: ActiveEvent) => void;
  policyTriggered: (kind: 'laws_on' | 'laws_off' | 'dance') => void;
  eraAdvanced: (era: number) => void;
  gameEnded: (victory: boolean, reason: string) => void;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export class SettlementSim {
  public readonly events = new EventEmitter<SimEvents>();
  public state: SimState;
  private seasonElapsed = 0;

  constructor() {
    this.state = this.createInitialState();
  }

  public createInitialState(): SimState {
    const plots = createInitialPlots();
    const state: SimState = {
      screen: 'title',
      year: 1,
      seasonIndex: 0,
      season: 'Spring',
      seasonProgress: 0,
      era: 1,
      eraName: ERA_NAMES[1],
      score: 120,

      grain: 55,
      maxGrain: 120,
      lastGrainDelta: 12,
      population: 12,
      laborUsed: 7,
      laborCapacity: 12,

      sanitation: 84,
      health: 82,
      diversity: 74,
      morale: 76,
      unrest: 8,

      strictLaws: false,
      harvestDanceSeasons: 0,
      harvestDanceCooldown: 0,
      droughtActive: false,
      floodActive: false,
      outbreakActive: false,

      plots,
      selectedBuild: 'wheat_plot',
      selectedPlotId: null,
      activeEvent: null,
      endReason: '',
      sandboxContinued: false,

      speed: 1,
      paused: false,
    };
    this.recomputeCapacities(state);
    return state;
  }

  public reset(startImmediately = false): void {
    this.seasonElapsed = 0;
    this.state = this.createInitialState();
    if (startImmediately) {
      this.state.screen = 'playing';
    }
    this.events.emit('stateChanged', this.state);
  }

  public startGame(): void {
    if (this.state.screen === 'title') {
      this.state.screen = 'playing';
      this.events.emit('stateChanged', this.state);
    }
  }

  public continueSandbox(): void {
    if (this.state.screen === 'victory') {
      this.state.screen = 'playing';
      this.state.sandboxContinued = true;
      this.events.emit('stateChanged', this.state);
    }
  }

  public togglePause(): void {
    this.state.paused = !this.state.paused;
    this.events.emit('stateChanged', this.state);
  }

  public toggleSpeed(): void {
    this.state.speed = this.state.speed === 1 ? 2 : 1;
    this.events.emit('stateChanged', this.state);
  }

  public selectBuild(type: BuildingType | null): void {
    this.state.selectedBuild = this.state.selectedBuild === type ? null : type;
    if (this.state.selectedBuild) {
      this.state.selectedPlotId = null;
    }
    this.events.emit('stateChanged', this.state);
  }

  public selectPlot(plotId: string | null): void {
    this.state.selectedPlotId = plotId;
    this.events.emit('stateChanged', this.state);
  }

  public countBuildings(type: BuildingType): number {
    return this.state.plots.reduce((acc, p) => acc + (p.building === type ? p.level : 0), 0);
  }

  public countPlotType(type: BuildingType): number {
    return this.state.plots.filter((p) => p.building === type).length;
  }

  public buildOnPlot(plotId: string, type: BuildingType): boolean {
    if (this.state.screen !== 'playing') return false;
    const plot = this.state.plots.find((p) => p.id === plotId);
    if (!plot || plot.building !== null) return false;
    const def = BUILDINGS[type];
    if (this.state.grain < def.cost) return false;

    this.state.grain -= def.cost;
    plot.building = type;
    plot.level = 1;
    this.recomputeCapacities(this.state);
    this.checkEraProgress();
    this.events.emit('buildingChanged', plot, 'build');
    this.events.emit('stateChanged', this.state);
    return true;
  }

  public upgradePlot(plotId: string): boolean {
    if (this.state.screen !== 'playing') return false;
    const plot = this.state.plots.find((p) => p.id === plotId);
    if (!plot || !plot.building || plot.level >= 2) return false;
    const def = BUILDINGS[plot.building];
    if (this.state.grain < def.upgradeCost) return false;

    this.state.grain -= def.upgradeCost;
    plot.level = 2;
    this.recomputeCapacities(this.state);
    this.checkEraProgress();
    this.events.emit('buildingChanged', plot, 'upgrade');
    this.events.emit('stateChanged', this.state);
    return true;
  }

  public clearPlot(plotId: string): boolean {
    if (this.state.screen !== 'playing') return false;
    const plot = this.state.plots.find((p) => p.id === plotId);
    if (!plot || !plot.building) return false;
    const def = BUILDINGS[plot.building];
    this.state.grain = Math.min(this.state.maxGrain, this.state.grain + Math.round(def.cost * 0.5));
    plot.building = null;
    plot.level = 1;
    this.state.selectedPlotId = null;
    this.recomputeCapacities(this.state);
    this.events.emit('buildingChanged', plot, 'clear');
    this.events.emit('stateChanged', this.state);
    return true;
  }

  public toggleStrictLaws(): void {
    if (this.state.screen !== 'playing') return;
    this.state.strictLaws = !this.state.strictLaws;
    this.events.emit('policyTriggered', this.state.strictLaws ? 'laws_on' : 'laws_off');
    this.events.emit('stateChanged', this.state);
  }

  public triggerHarvestDance(): boolean {
    if (this.state.screen !== 'playing') return false;
    if (this.state.harvestDanceCooldown > 0 || this.state.grain < 22) return false;

    this.state.grain -= 22;
    this.state.harvestDanceSeasons = 2;
    this.state.harvestDanceCooldown = 3;
    this.state.unrest = clamp(this.state.unrest - 25, 0, 100);
    this.state.morale = clamp(this.state.morale + 20, 0, 100);
    const evt: ActiveEvent = {
      type: 'dance',
      title: 'Harvest Dance!',
      message: 'Drums & autumn fires lift spirits! -25% Unrest, +25% work speed for 2 seasons.',
      remainingSeasons: 2,
    };
    this.state.activeEvent = evt;
    this.events.emit('policyTriggered', 'dance');
    this.events.emit('eventTriggered', evt);
    this.events.emit('stateChanged', this.state);
    return true;
  }

  public step(dtSeconds: number): void {
    if (this.state.screen !== 'playing' || this.state.paused) return;
    const scaled = dtSeconds * this.state.speed;
    this.seasonElapsed += scaled;
    while (this.seasonElapsed >= SEASON_DURATION_SEC) {
      this.seasonElapsed -= SEASON_DURATION_SEC;
      this.advanceSeason();
      if (this.state.screen !== 'playing') break;
    }
    this.state.seasonProgress = clamp(this.seasonElapsed / SEASON_DURATION_SEC, 0, 1);
  }

  private recomputeCapacities(s: SimState): void {
    const kilns = s.plots.reduce((acc, p) => acc + (p.building === 'pottery_kiln' ? p.level : 0), 0);
    s.maxGrain = 120 + kilns * 120;
    s.grain = clamp(s.grain, 0, s.maxGrain);
    s.laborCapacity = Math.max(8, Math.floor(s.population));
    s.laborUsed = s.plots.reduce((acc, p) => {
      if (!p.building) return acc;
      return acc + BUILDINGS[p.building].labor + (p.level > 1 ? 2 : 0);
    }, 0);
  }

  private advanceSeason(): void {
    const s = this.state;
    s.seasonIndex = (s.seasonIndex + 1) % 4;
    if (s.seasonIndex === 0) {
      s.year += 1;
    }
    s.season = SEASONS[s.seasonIndex];

    // Decrement timers
    if (s.harvestDanceSeasons > 0) s.harvestDanceSeasons -= 1;
    if (s.harvestDanceCooldown > 0) s.harvestDanceCooldown -= 1;
    if (s.activeEvent) {
      s.activeEvent.remainingSeasons -= 1;
      if (s.activeEvent.remainingSeasons <= 0) {
        s.activeEvent = null;
      }
    }
    s.floodActive = false;
    s.droughtActive = false;

    // Seasonal environmental events (deterministic-friendly cadence + variety)
    if (s.season === 'Spring' && s.year >= 2 && s.year % 2 === 0) {
      s.floodActive = true;
      for (const p of s.plots) {
        if (p.affinity === 'riverbank') {
          p.enrichedSeasons = 3;
        }
      }
      const evt: ActiveEvent = {
        type: 'flood',
        title: 'River Flood!',
        message: 'Rising waters wash unprotected riverbank crops (-40% now), but enrich silt (+40% for 3 seasons)!',
        remainingSeasons: 1,
      };
      s.activeEvent = evt;
      this.events.emit('eventTriggered', evt);
    } else if (s.season === 'Summer' && s.year >= 2 && s.year % 2 === 1) {
      s.droughtActive = true;
      const evt: ActiveEvent = {
        type: 'drought',
        title: 'Prolonged Drought!',
        message: 'Parched summer winds wither un-irrigated farms (-70%). Irrigation Canals protect crops!',
        remainingSeasons: 1,
      };
      s.activeEvent = evt;
      this.events.emit('eventTriggered', evt);
    }

    // Recompute capacities & labor efficiency
    this.recomputeCapacities(s);
    const laborEff = s.laborUsed > 0 ? clamp(s.laborCapacity / s.laborUsed, 0.45, 1.0) : 1.0;

    // Count structures
    const wheatPower = this.countBuildings('wheat_plot');
    const foragePower = this.countBuildings('foraging_grove');
    const kilnPower = this.countBuildings('pottery_kiln');
    const canalPower = this.countBuildings('irrigation_canal');
    const wellPower = this.countBuildings('sanitation_well');

    // Global work speed multiplier
    let workMult = laborEff;
    if (s.strictLaws) workMult *= 1.35;
    if (s.harvestDanceSeasons > 0) workMult *= 1.25;
    if (s.morale < 35) workMult *= 0.8;
    if (s.outbreakActive) workMult *= 0.78;

    const canalBoost = 1 + Math.min(0.4, canalPower * 0.18);
    let irrigatedSlotsLeft = canalPower * 2;

    let totalProduced = 0;
    const plotYields: Array<{ plotId: string; amount: number }> = [];

    for (const plot of s.plots) {
      if (plot.building === 'wheat_plot') {
        let y = 18 * (plot.level === 2 ? 1.55 : 1);
        if (plot.affinity === 'riverbank') y *= 1.25;
        if (plot.enrichedSeasons > 0) y *= 1.4;
        y *= canalBoost;

        const isIrrigated = irrigatedSlotsLeft > 0;
        if (isIrrigated) irrigatedSlotsLeft -= 1;

        if (s.floodActive && plot.affinity === 'riverbank') {
          y *= isIrrigated ? 0.8 : 0.6;
        }
        if (s.droughtActive) {
          y *= isIrrigated ? 0.9 : 0.3;
        }
        if (s.season === 'Winter') y *= 0.65;
        if (s.season === 'Autumn') y *= 1.15;

        const finalYield = Math.round(y * workMult);
        totalProduced += finalYield;
        plotYields.push({ plotId: plot.id, amount: finalYield });
      } else if (plot.building === 'foraging_grove') {
        let y = 8.5 * (plot.level === 2 ? 1.45 : 1);
        if (plot.affinity === 'outskirts') y *= 1.25;
        if (s.season === 'Winter') y *= 0.8;
        const finalYield = Math.round(y * workMult);
        totalProduced += finalYield;
        plotYields.push({ plotId: plot.id, amount: finalYield });
      }

      if (plot.enrichedSeasons > 0) {
        plot.enrichedSeasons -= 1;
      }
    }

    // Consumption & Spoilage
    const consumption = Math.round(s.population * 0.85);
    const spoilageRate = clamp(0.16 - kilnPower * 0.06, 0.02, 0.16);
    const spoilage = Math.round(s.grain * spoilageRate);

    const prevGrain = s.grain;
    s.grain = clamp(s.grain + totalProduced - consumption - spoilage, 0, s.maxGrain);
    s.lastGrainDelta = Math.round(s.grain - prevGrain);

    const starving = s.grain <= 0 && totalProduced < consumption;

    // Nutritional Diversity (0..100)
    const diversityTarget = clamp(
      48 + foragePower * 17 + kilnPower * 6 - wheatPower * 7,
      12,
      100
    );
    s.diversity = Math.round(s.diversity + (diversityTarget - s.diversity) * 0.45);

    // Sanitation & Health (0..100)
    const crowdStrain = s.population * 0.92 + wheatPower * 3.5;
    const sanitationTarget = clamp(92 - crowdStrain + wellPower * 24, 5, 100);
    s.sanitation = Math.round(s.sanitation + (sanitationTarget - s.sanitation) * 0.45);

    let healthTarget = s.sanitation * 0.56 + s.diversity * 0.44;
    if (starving) healthTarget -= 30;
    s.health = Math.round(clamp(s.health + (healthTarget - s.health) * 0.4, 0, 100));

    // Disease Outbreak check
    if (s.health < 40) {
      if (!s.outbreakActive) {
        s.outbreakActive = true;
        const evt: ActiveEvent = {
          type: 'outbreak',
          title: 'Zoonotic Outbreak!',
          message: 'Overcrowding & poor sanitation sparked illness! Build Clean Wells & Foraging Groves.',
          remainingSeasons: 2,
        };
        s.activeEvent = evt;
        this.events.emit('eventTriggered', evt);
      }
    } else if (s.health >= 52) {
      s.outbreakActive = false;
    }

    // Morale & Secret Unrest
    let moraleTarget =
      74 -
      wheatPower * 3.2 +
      foragePower * 4 +
      (s.harvestDanceSeasons > 0 ? 22 : 0) -
      (s.strictLaws ? 18 : 0) -
      (starving ? 28 : 0) -
      (s.outbreakActive ? 14 : 0);
    moraleTarget = clamp(moraleTarget, 5, 100);
    s.morale = Math.round(s.morale + (moraleTarget - s.morale) * 0.45);

    if (s.strictLaws) {
      s.unrest = clamp(s.unrest + (s.morale < 50 ? 11 : 7), 0, 100);
    } else if (s.morale < 35) {
      s.unrest = clamp(s.unrest + 6, 0, 100);
    } else {
      s.unrest = clamp(s.unrest - 4, 0, 100);
    }

    if (s.unrest >= 68 && (!s.activeEvent || s.activeEvent.type !== 'unrest')) {
      const evt: ActiveEvent = {
        type: 'unrest',
        title: 'Secret Unrest Rising!',
        message: 'Whispered anger spreads under harsh burdens. Ease Strict Laws or host a Harvest Dance!',
        remainingSeasons: 1,
      };
      s.activeEvent = evt;
      this.events.emit('eventTriggered', evt);
    }

    // Population growth or loss
    let popDelta = 0;
    if (starving) {
      popDelta = -Math.max(2, Math.round(s.population * 0.14));
    } else if (s.outbreakActive) {
      popDelta = -Math.max(1, Math.round(s.population * 0.08));
    } else if (s.grain >= 18 && s.health >= 48) {
      const surplusBonus = s.grain >= 60 ? 4 : s.grain >= 32 ? 3 : 2;
      popDelta = surplusBonus + (s.harvestDanceSeasons > 0 ? 1 : 0);
    }
    s.population = Math.max(0, s.population + popDelta);

    // Score
    s.score = Math.round(
      s.population * 12 +
        s.grain * 0.8 +
        s.health * 1.5 +
        s.diversity * 1.2 +
        s.era * 100
    );

    this.recomputeCapacities(s);
    this.events.emit('seasonTick', { grainDelta: s.lastGrainDelta, popDelta, plotYields });

    // Check Loss Conditions
    if (s.population <= 0) {
      s.screen = 'gameover';
      s.endReason = starving
        ? 'Famine emptied the granaries and scattered the valley settlement.'
        : 'Crowd-borne plague overwhelmed the village before sanitation could be built.';
      this.events.emit('gameEnded', false, s.endReason);
      this.events.emit('stateChanged', s);
      return;
    }

    if (s.unrest >= 100) {
      s.screen = 'gameover';
      s.endReason = 'Secret unrest boiled into open rebellion against harsh laws and heavy labor.';
      this.events.emit('gameEnded', false, s.endReason);
      this.events.emit('stateChanged', s);
      return;
    }

    this.checkEraProgress();
    this.events.emit('stateChanged', s);
  }

  private checkEraProgress(): void {
    const s = this.state;
    const kilns = this.countPlotType('pottery_kiln');
    const canals = this.countPlotType('irrigation_canal');
    const wells = this.countPlotType('sanitation_well');

    if (s.era === 1 && s.population >= 20 && kilns >= 1) {
      s.era = 2;
      s.eraName = ERA_NAMES[2];
      this.emitEraBanner(2, 'Clay granaries secure your surplus! Prepare Irrigation & Clean Wells.');
    } else if (s.era === 2 && s.population >= 35 && canals >= 1 && wells >= 1) {
      s.era = 3;
      s.eraName = ERA_NAMES[3];
      this.emitEraBanner(3, 'Your village thrives! Balance Health, Diet & Surplus to unlock Science & Art.');
    } else if (
      s.era === 3 &&
      !s.sandboxContinued &&
      s.population >= 55 &&
      s.grain >= 100 &&
      s.health >= 60 &&
      s.diversity >= 55 &&
      s.unrest < 45
    ) {
      s.era = 4;
      s.eraName = ERA_NAMES[4];
      s.screen = 'victory';
      s.endReason =
        'Your balanced surplus sustained a healthy, harmonious settlement—freeing minds for astronomy, carved T-pillars, and early science & art!';
      this.events.emit('eraAdvanced', 4);
      this.events.emit('gameEnded', true, s.endReason);
    }
  }

  private emitEraBanner(era: number, message: string): void {
    const evt: ActiveEvent = {
      type: 'era',
      title: ERA_NAMES[era],
      message,
      remainingSeasons: 2,
    };
    this.state.activeEvent = evt;
    this.events.emit('eraAdvanced', era);
    this.events.emit('eventTriggered', evt);
  }

  public getGoalText(): string {
    const s = this.state;
    if (s.era === 1) {
      return `<strong>Era II Goal:</strong> Reach 20 Pop (${s.population}/20) &amp; build 1 Pottery Kiln`;
    }
    if (s.era === 2) {
      return `<strong>Era III Goal:</strong> Reach 35 Pop (${s.population}/35), 1 Canal &amp; 1 Clean Well`;
    }
    if (s.era === 3) {
      return `<strong>Civilization Goal:</strong> 55 Pop (${s.population}/55), 100 Grain, Health &ge; 60%, Diet &ge; 55%`;
    }
    return `<strong>Thriving Civilization:</strong> Science &amp; Art flourished across the river valley!`;
  }
}
