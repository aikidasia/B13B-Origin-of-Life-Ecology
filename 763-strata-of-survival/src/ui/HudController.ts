import { ERAS, GUILDS } from '../data/eras';
import { AudioController } from '../systems/AudioController';
import { SimulationEngine } from '../systems/SimulationEngine';
import { EraId, GuildId } from '../types';
import { WaveChartRenderer } from './WaveChartRenderer';

const DISPLAY_GUILDS: GuildId[] = ['generalist', 'apex_giant', 'herbivore_spec', 'marine_fauna'];

export class HudController {
  private sim: SimulationEngine;
  private audio: AudioController;
  private waveChart: WaveChartRenderer;

  private titleOverlay: HTMLElement;
  private hudOverlay: HTMLElement;
  private summaryOverlay: HTMLElement;
  private eraStepper: HTMLElement;
  private guildGrid: HTMLElement;

  private kpiBiodiv: HTMLElement;
  private kpiSurvival: HTMLElement;
  private kpiLineages: HTMLElement;
  private envTemp: HTMLElement;
  private envO2: HTMLElement;
  private envCanopy: HTMLElement;
  private envSun: HTMLElement;

  private crisisBanner: HTMLElement;
  private crisisTitle: HTMLElement;
  private crisisDesc: HTMLElement;
  private corridorHint: HTMLElement;

  private btnStart: HTMLButtonElement;
  private btnRestart: HTMLButtonElement;
  private btnPlayPause: HTMLButtonElement;
  private btnSpeed: HTMLButtonElement;
  private btnShock: HTMLButtonElement;
  private btnClearPaths: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnRadiation: HTMLButtonElement;

  private eraButtons = new Map<EraId, HTMLButtonElement>();
  private guildCards = new Map<
    GuildId,
    { card: HTMLElement; count: HTMLElement; status: HTMLElement; bar: HTMLElement }
  >();

  constructor(sim: SimulationEngine, audio: AudioController) {
    this.sim = sim;
    this.audio = audio;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudOverlay = document.getElementById('hud-overlay')!;
    this.summaryOverlay = document.getElementById('summary-overlay')!;
    this.eraStepper = document.getElementById('era-stepper')!;
    this.guildGrid = document.getElementById('guild-grid')!;

    this.kpiBiodiv = document.getElementById('kpi-biodiversity')!;
    this.kpiSurvival = document.getElementById('kpi-survival')!;
    this.kpiLineages = document.getElementById('kpi-lineages')!;
    this.envTemp = document.getElementById('env-temp')!;
    this.envO2 = document.getElementById('env-o2')!;
    this.envCanopy = document.getElementById('env-canopy')!;
    this.envSun = document.getElementById('env-sun')!;

    this.crisisBanner = document.getElementById('crisis-banner')!;
    this.crisisTitle = document.getElementById('crisis-title')!;
    this.crisisDesc = document.getElementById('crisis-desc')!;
    this.corridorHint = document.getElementById('corridor-hint')!;

    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
    this.btnPlayPause = document.getElementById('btn-playpause') as HTMLButtonElement;
    this.btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
    this.btnShock = document.getElementById('btn-shock') as HTMLButtonElement;
    this.btnClearPaths = document.getElementById('btn-clear-paths') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnRadiation = document.getElementById('btn-radiation') as HTMLButtonElement;

    const waveCanvas = document.getElementById('wave-chart') as HTMLCanvasElement;
    this.waveChart = new WaveChartRenderer(waveCanvas);

    this.buildEraStepper();
    this.buildGuildInspector();
    this.bindEvents();
    this.updateAll();
  }

  private buildEraStepper(): void {
    this.eraStepper.innerHTML = '';
    for (const era of ERAS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'era-pill';
      btn.innerHTML = `<span>${era.shortName}</span><span class="era-ma">${era.ma}</span>`;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click');
        this.sim.selectEra(era.id);
      });
      this.eraStepper.appendChild(btn);
      this.eraButtons.set(era.id, btn);
    }
  }

  private buildGuildInspector(): void {
    this.guildGrid.innerHTML = '';
    for (const guildId of DISPLAY_GUILDS) {
      const meta = GUILDS[guildId];
      const card = document.createElement('div');
      card.className = 'guild-card';
      card.innerHTML = `
        <div class="guild-top">
          <span class="guild-name" style="color:${meta.colorHex}">${meta.name}</span>
          <span class="guild-count">0</span>
        </div>
        <div class="guild-meta">
          <span>Spec: ${Math.round(meta.specialization * 100)}%</span>
          <span class="guild-status">Stable</span>
        </div>
        <div class="guild-bar-bg">
          <div class="guild-bar-fill" style="width:100%; background:${meta.colorHex}"></div>
        </div>
      `;
      this.guildGrid.appendChild(card);
      this.guildCards.set(guildId, {
        card,
        count: card.querySelector('.guild-count') as HTMLElement,
        status: card.querySelector('.guild-status') as HTMLElement,
        bar: card.querySelector('.guild-bar-fill') as HTMLElement,
      });
    }
  }

  private bindEvents(): void {
    const startAction = () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.startGame();
    };

    this.btnStart.addEventListener('click', startAction);
    this.titleOverlay.addEventListener('click', (ev) => {
      if (ev.target === this.titleOverlay) startAction();
    });

    window.addEventListener('keydown', (ev) => {
      if (this.sim.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        startAction();
      } else if (this.sim.screen === 'playing') {
        if (ev.key === ' ') {
          ev.preventDefault();
          this.togglePause();
        } else if (ev.key.toLowerCase() === 'r' && this.sim.radiationReady) {
          this.triggerRadiation();
        }
      }
    });

    this.btnPlayPause.addEventListener('click', () => this.togglePause());

    this.btnSpeed.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.simSpeed = this.sim.simSpeed === 1 ? 2 : 1;
      this.updateAll();
    });

    this.btnShock.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      if (this.sim.phase === 'stable') {
        this.audio.playSfx('shock', 0.9);
      } else {
        this.audio.playSfx('click');
      }
      this.sim.triggerShock();
    });

    this.btnClearPaths.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.clearCorridors();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
      this.btnMute.classList.toggle('active', !muted);
    });

    this.btnRadiation.addEventListener('click', () => this.triggerRadiation());

    this.btnRestart.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.resetEcosystem();
      this.sim.startGame();
    });

    // Listen to simulation events
    this.sim.on('state-changed', () => this.updateAll());
    this.sim.on('screen-changed', () => this.updateAll());
    this.sim.on('shock-started', () => {
      this.audio.playSfx('shock', 0.85);
      this.updateAll();
    });
    this.sim.on('shock-ended', () => {
      this.audio.playSfx('era_clear', 0.8);
      this.updateAll();
    });
    this.sim.on('corridor-created', () => {
      this.audio.playSfx('corridor', 0.75);
      this.updateAll();
    });
    this.sim.on('species-extinct', () => {
      this.audio.playSfx('warning', 0.45);
    });
    this.sim.on('radiation-burst', () => {
      this.audio.playSfx('radiation', 0.9);
      this.updateAll();
    });

    // Touch-aware corridor hint
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    this.corridorHint.textContent = isCoarse
      ? 'Swipe biome → refuge'
      : 'Drag biome → refuge';
  }

  private togglePause(): void {
    this.audio.playSfx('click');
    this.sim.paused = !this.sim.paused;
    this.updateAll();
  }

  private triggerRadiation(): void {
    this.audio.unlockAndStartBgm();
    this.sim.triggerAdaptiveRadiation();
  }

  public updateAll(): void {
    // Screen visibility
    this.titleOverlay.classList.toggle('hidden', this.sim.screen !== 'title');
    this.hudOverlay.classList.toggle('visible', this.sim.screen === 'playing');
    this.summaryOverlay.classList.toggle('visible', this.sim.screen === 'gameover');

    if (this.sim.screen === 'gameover') {
      this.renderSummary();
    }

    const era = this.sim.currentEra;

    // Era stepper pills
    for (const e of ERAS) {
      const btn = this.eraButtons.get(e.id);
      if (!btn) continue;
      const isCurrent = e.id === era.id;
      const isCompleted = this.sim.completedEras.has(e.id);
      btn.classList.toggle('active', isCurrent && this.sim.phase !== 'shock');
      btn.classList.toggle('shocking', isCurrent && this.sim.phase === 'shock');
      btn.classList.toggle('completed', isCompleted && !isCurrent);
    }

    // KPIs
    const alive = this.sim.getAliveSpecies();
    this.kpiBiodiv.textContent = `${this.sim.biodiversity}%`;
    this.kpiBiodiv.className = `kpi-value ${
      this.sim.biodiversity < 35 ? 'danger' : this.sim.biodiversity < 65 ? 'warn' : ''
    }`;

    this.kpiSurvival.textContent = `${this.sim.survivalRate}%`;
    this.kpiSurvival.className = `kpi-value ${
      this.sim.survivalRate < 45 ? 'danger' : this.sim.survivalRate < 75 ? 'warn' : 'good'
    }`;
    this.kpiLineages.textContent = String(alive.length);

    // Environment telemetry
    const tempVal = Math.round(this.sim.env.tempC);
    this.envTemp.textContent = `${tempVal >= 0 ? '+' : ''}${tempVal}°C`;
    this.envTemp.style.color = tempVal > 25 ? '#fb7185' : tempVal < 10 ? '#38bdf8' : '#e6edf3';

    const o2Val = Math.round(this.sim.env.oceanO2);
    this.envO2.textContent = `${o2Val}%`;
    this.envO2.style.color = o2Val < 45 ? '#a78bfa' : '#e6edf3';

    const canopyVal = Math.round(this.sim.env.canopyLeaves);
    this.envCanopy.textContent = `${canopyVal}%`;
    this.envCanopy.style.color = canopyVal < 45 ? '#fbbf24' : '#34d399';

    const sunVal = Math.round(this.sim.env.sunlight);
    this.envSun.textContent = `${sunVal}%`;
    this.envSun.style.color = sunVal < 50 ? '#e879f9' : '#e6edf3';

    // Controls
    this.btnPlayPause.textContent = this.sim.paused ? 'PLAY' : 'PAUSE';
    this.btnSpeed.textContent = `${this.sim.simSpeed}x`;
    this.btnMute.textContent = this.audio.isMuted() ? 'MUTED' : 'SFX ON';

    if (this.sim.phase === 'stable') {
      this.btnShock.textContent = 'TRIGGER SHOCK';
      this.btnShock.disabled = false;
    } else if (this.sim.phase === 'shock') {
      const rem = Math.max(1, Math.ceil(era.shockDurationSec - this.sim.phaseTimer));
      this.btnShock.textContent = `SHOCK ${rem}s`;
      this.btnShock.disabled = true;
    } else {
      this.btnShock.textContent =
        this.sim.currentEraIndex < ERAS.length - 1 ? 'NEXT ERA →' : 'VIEW REPORT';
      this.btnShock.disabled = false;
    }

    // Crisis banner
    this.crisisBanner.classList.remove('alert', 'recovery');
    if (this.sim.phase === 'shock') {
      this.crisisBanner.classList.add('alert');
      this.crisisTitle.textContent = era.shockTitle;
      this.crisisDesc.textContent = era.shockSummary;
    } else if (this.sim.phase === 'recovery') {
      this.crisisBanner.classList.add('recovery');
      this.crisisTitle.textContent = `${era.name.toUpperCase()} BOTTLENECK SURVIVED`;
      this.crisisDesc.textContent = this.sim.radiationReady
        ? 'Empty niches detected! Trigger an Adaptive Radiation Burst so surviving generalists diversify into new lineages.'
        : 'New specialized lineages are radiating across the continents. Advance to the next geological era when ready.';
    } else {
      this.crisisTitle.textContent = `${era.name.toUpperCase()} (${era.ma}) — PREPARE`;
      this.crisisDesc.textContent = `Draw glowing migration corridors toward ${
        era.safeRefuge === 'highland_refuge' ? 'Highland Refuge' : 'Lush Canopy'
      }, then click TRIGGER SHOCK.`;
    }

    // Ecological Niche Inspector cards
    const counts = this.sim.getGuildCounts();
    for (const guildId of DISPLAY_GUILDS) {
      const ui = this.guildCards.get(guildId);
      if (!ui) continue;
      const nodes = alive.filter((s) => s.guild === guildId);
      const avgHealth =
        nodes.length > 0
          ? nodes.reduce((a, n) => a + n.health, 0) / nodes.length
          : 0;
      const anyPivoting = nodes.some((n) => n.pivotedToRoots);
      const anyStressed = nodes.some((n) => n.stressed);
      const stressNote = nodes.find((n) => n.stressed)?.stressReason ?? '';

      ui.count.textContent = `${counts[guildId]} herds`;
      ui.bar.style.width = `${Math.round(avgHealth)}%`;

      ui.card.classList.toggle('stressed', anyStressed);
      ui.card.classList.toggle('pivoting', anyPivoting && !anyStressed);

      if (nodes.length === 0) {
        ui.status.textContent = 'EXTINCT';
        ui.status.style.color = '#fb7185';
      } else if (anyPivoting) {
        ui.status.textContent = 'Pivoting: Roots/Bark';
        ui.status.style.color = '#22d3ee';
      } else if (anyStressed) {
        ui.status.textContent = stressNote || 'Collapsing';
        ui.status.style.color = '#fb7185';
      } else {
        ui.status.textContent = 'Thriving';
        ui.status.style.color = '#34d399';
      }
    }

    // Adaptive Radiation button
    this.btnRadiation.disabled = !this.sim.radiationReady;
    this.btnRadiation.classList.toggle('ready', this.sim.radiationReady);
    this.btnRadiation.textContent = this.sim.radiationReady
      ? '✦ TRIGGER ADAPTIVE RADIATION BURST'
      : this.sim.radiationTriggeredInEra
      ? 'RADIATION COMPLETE — ADVANCE ERA'
      : 'ADAPTIVE RADIATION (SURVIVE SHOCK)';

    // Wave chart
    this.waveChart.render(this.sim.waveHistory);
  }

  private renderSummary(): void {
    const alive = this.sim.getAliveSpecies().length;
    const titleEl = document.getElementById('summary-title')!;
    const subEl = document.getElementById('summary-subtitle')!;
    const biodivEl = document.getElementById('sum-biodiv')!;
    const genEl = document.getElementById('sum-gen-rate')!;
    const specEl = document.getElementById('sum-spec-rate')!;
    const listEl = document.getElementById('era-report-list')!;

    titleEl.textContent =
      alive > 0 ? 'BIG FIVE STRATA ANALYSIS COMPLETE' : 'TOTAL BIOSPHERE COLLAPSE';
    subEl.textContent =
      alive > 0
        ? 'Across five global extinction bottlenecks, adaptable generalists consistently outlasted hyper-specialized apex giants and seeded each subsequent adaptive radiation.'
        : 'All lineages perished before reaching the Cenozoic. Draw migration corridors early to guide vulnerable herds into Highland Refuge.';

    biodivEl.textContent = `${this.sim.biodiversity}%`;
    const genPct = Math.min(
      100,
      Math.round(
        (this.sim.totalGeneralistSurvivals / Math.max(1, this.sim.totalGeneralistStart)) * 100
      )
    );
    const specPct = Math.min(
      100,
      Math.round(
        (this.sim.totalSpecialistSurvivals / Math.max(1, this.sim.totalSpecialistStart)) * 100
      )
    );
    genEl.textContent = `${genPct}%`;
    specEl.textContent = `${specPct}%`;

    listEl.innerHTML = '';
    for (const r of this.sim.eraReports) {
      const row = document.createElement('div');
      row.className = 'era-report-row';
      row.innerHTML = `
        <span><strong>${r.eraName}</strong> (${r.ma})</span>
        <span>Survival: <strong style="color:#34d399">${r.survivalRate}%</strong> • Gen: ${r.generalistSurvived} | Spec: ${r.specialistSurvived}</span>
      `;
      listEl.appendChild(row);
    }
  }
}
