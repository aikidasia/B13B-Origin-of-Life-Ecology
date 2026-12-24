import { GameAudio } from './audio';
import {
  BREAKTHROUGHS,
  BUILDING_MAP,
  BUILDINGS,
  ERAS,
  TARGET_POPULATION,
} from './data';
import { ValleyScene } from './scenes/ValleyScene';
import { SettlementSim } from './sim';
import { BuildingId, SimulationSnapshot } from './types';

function formatNum(n: number): string {
  return Math.floor(n).toLocaleString('en-US');
}

function formatDelta(v: number): string {
  const sign = v >= 0 ? '+' : '';
  return `${sign}${v.toFixed(1)}/s`;
}

export class UIController {
  private sim: SettlementSim;
  private audio: GameAudio;
  private scene: ValleyScene;

  private selectedBuildType: BuildingId | null = null;
  private selectedPlotId: number | null = null;
  private buildTrayOpen = false;
  private lastEventId: string | null = null;

  // Cached DOM references
  private titleScreen = document.getElementById('title-screen')!;
  private uiRoot = document.getElementById('ui-root')!;
  private btnStart = document.getElementById('btn-start')!;

  private valPop = document.getElementById('val-pop')!;
  private valCap = document.getElementById('val-cap')!;
  private barPop = document.getElementById('bar-pop')!;
  private valFood = document.getElementById('val-food')!;
  private deltaFood = document.getElementById('delta-food')!;
  private valCohesion = document.getElementById('val-cohesion')!;
  private deltaCohesion = document.getElementById('delta-cohesion')!;
  private barCohesion = document.getElementById('bar-cohesion')!;
  private valTokens = document.getElementById('val-tokens')!;
  private deltaTokens = document.getElementById('delta-tokens')!;
  private valEraKicker = document.getElementById('val-era-kicker')!;
  private valEraName = document.getElementById('val-era-name')!;

  private btnPause = document.getElementById('btn-pause')!;
  private btnSpeed1 = document.getElementById('btn-speed-1')!;
  private btnSpeed2 = document.getElementById('btn-speed-2')!;
  private btnMute = document.getElementById('btn-mute')!;

  private alertBanner = document.getElementById('alert-banner')!;
  private buildTray = document.getElementById('build-tray')!;
  private btnBuild = document.getElementById('btn-build')!;
  private btnTech = document.getElementById('btn-tech')!;
  private techBadge = document.getElementById('tech-badge')!;

  private inspectorBar = document.getElementById('inspector-bar')!;
  private inspTitle = document.getElementById('insp-title')!;
  private inspSub = document.getElementById('insp-sub')!;
  private btnUpgrade = document.getElementById('btn-upgrade')!;
  private btnDemolish = document.getElementById('btn-demolish')!;
  private btnInspClose = document.getElementById('btn-insp-close')!;

  private modalTech = document.getElementById('modal-tech')!;
  private techGrid = document.getElementById('tech-grid')!;
  private btnTechClose = document.getElementById('btn-tech-close')!;

  private modalEvent = document.getElementById('modal-event')!;
  private eventKicker = document.getElementById('event-kicker')!;
  private eventTitle = document.getElementById('event-title')!;
  private eventBody = document.getElementById('event-body')!;
  private eventChoices = document.getElementById('event-choices')!;

  private modalEnd = document.getElementById('modal-end')!;
  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endBody = document.getElementById('end-body')!;
  private endPop = document.getElementById('end-pop')!;
  private endTechs = document.getElementById('end-techs')!;
  private endEra = document.getElementById('end-era')!;
  private btnRetry = document.getElementById('btn-retry')!;

  constructor(sim: SettlementSim, audio: GameAudio, scene: ValleyScene) {
    this.sim = sim;
    this.audio = audio;
    this.scene = scene;

    this.bindEvents();
    this.renderBuildTray();
    this.render(this.sim.getSnapshot());
  }

  public handlePlotClick(plotId: number): void {
    if (this.sim.screen !== 'playing') return;
    this.audio.unlockAndStart();

    const existing = this.sim.buildings.get(plotId);
    if (existing) {
      // Inspect existing building
      this.selectedBuildType = null;
      this.selectedPlotId = plotId;
      this.scene.setSelectedBuildType(null);
      this.scene.setSelectedPlot(plotId);
      this.audio.playSfx('click');
      this.renderInspector();
      this.renderBuildTray();
      return;
    }

    // Empty plot: place selected building if in build mode
    if (this.selectedBuildType) {
      const ok = this.sim.placeBuilding(plotId, this.selectedBuildType);
      if (ok) {
        this.audio.playSfx('build');
        this.selectedPlotId = plotId;
        this.scene.setSelectedPlot(plotId);
        this.renderInspector();
      } else {
        this.audio.playSfx('warn');
      }
      this.renderBuildTray();
    } else {
      // Open build tray to help player place a structure
      this.buildTrayOpen = true;
      this.selectedBuildType = 'foraging_camp';
      this.scene.setSelectedBuildType('foraging_camp');
      this.audio.playSfx('click');
      this.renderBuildTray();
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playSfx('breakthrough');
      this.sim.startRun();
    });

    this.btnRetry.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playSfx('click');
      this.selectedBuildType = null;
      this.selectedPlotId = null;
      this.buildTrayOpen = false;
      this.scene.setSelectedBuildType(null);
      this.scene.setSelectedPlot(null);
      this.sim.startRun();
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playSfx('click');
      this.sim.setSpeed(this.sim.speed === 0 ? 1 : 0);
    });

    this.btnSpeed1.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playSfx('click');
      this.sim.setSpeed(1);
    });

    this.btnSpeed2.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playSfx('click');
      this.sim.setSpeed(2);
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStart();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
      this.btnMute.classList.toggle('active', !muted);
    });

    this.btnBuild.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playSfx('click');
      this.buildTrayOpen = !this.buildTrayOpen;
      if (this.buildTrayOpen) {
        this.selectedPlotId = null;
        this.scene.setSelectedPlot(null);
        if (!this.selectedBuildType) {
          this.selectedBuildType = 'foraging_camp';
        }
        this.scene.setSelectedBuildType(this.selectedBuildType);
      } else {
        this.selectedBuildType = null;
        this.scene.setSelectedBuildType(null);
      }
      this.renderInspector();
      this.renderBuildTray();
    });

    this.btnTech.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playSfx('click');
      this.openTechModal();
    });

    this.alertBanner.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playSfx('click');
      this.openTechModal();
    });

    this.btnTechClose.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.modalTech.classList.add('hidden');
    });

    this.modalTech.addEventListener('click', (e) => {
      if (e.target === this.modalTech) {
        this.modalTech.classList.add('hidden');
      }
    });

    this.btnUpgrade.addEventListener('click', () => {
      if (this.selectedPlotId === null) return;
      const ok = this.sim.upgradeBuilding(this.selectedPlotId);
      this.audio.playSfx(ok ? 'upgrade' : 'warn');
      this.renderInspector();
    });

    this.btnDemolish.addEventListener('click', () => {
      if (this.selectedPlotId === null) return;
      const ok = this.sim.removeBuilding(this.selectedPlotId);
      if (ok) {
        this.audio.playSfx('click');
        this.selectedPlotId = null;
        this.scene.setSelectedPlot(null);
      } else {
        this.audio.playSfx('warn');
      }
      this.renderInspector();
    });

    this.btnInspClose.addEventListener('click', () => {
      this.selectedPlotId = null;
      this.scene.setSelectedPlot(null);
      this.renderInspector();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen !== 'playing') return;
      if (e.code === 'Space') {
        e.preventDefault();
        this.sim.setSpeed(this.sim.speed === 0 ? 1 : 0);
      } else if (e.key === '1') {
        this.sim.setSpeed(1);
      } else if (e.key === '2') {
        this.sim.setSpeed(2);
      } else if (e.key.toLowerCase() === 'b') {
        this.btnBuild.click();
      } else if (e.key.toLowerCase() === 't') {
        if (this.modalTech.classList.contains('hidden')) {
          this.openTechModal();
        } else {
          this.modalTech.classList.add('hidden');
        }
      } else if (e.code === 'Escape') {
        this.modalTech.classList.add('hidden');
        this.buildTrayOpen = false;
        this.selectedBuildType = null;
        this.selectedPlotId = null;
        this.scene.setSelectedBuildType(null);
        this.scene.setSelectedPlot(null);
        this.renderBuildTray();
        this.renderInspector();
      }
    });

    // Listen to simulation state & audio triggers
    this.sim.on('state', (snap: SimulationSnapshot) => {
      this.render(snap);
      this.audio.updateEraAmbience(snap.population);
    });
    this.sim.on('breakthrough-unlocked', () => {
      this.audio.playSfx('breakthrough');
      this.renderBuildTray();
      if (!this.modalTech.classList.contains('hidden')) {
        this.renderTechModal();
      }
    });
    this.sim.on('event-triggered', () => {
      this.audio.playSfx('event');
    });
    this.sim.on('friction-started', () => {
      this.audio.playSfx('warn');
    });
    this.sim.on('era-changed', () => {
      this.audio.playSfx('breakthrough');
    });
    this.sim.on('end', (outcome: string) => {
      this.audio.playSfx(outcome === 'victory' ? 'victory' : 'warn');
    });
  }

  private openTechModal(): void {
    this.renderTechModal();
    this.modalTech.classList.remove('hidden');
  }

  private renderBuildTray(): void {
    this.buildTray.classList.toggle('hidden', !this.buildTrayOpen);
    this.btnBuild.classList.toggle('active', this.buildTrayOpen);

    this.buildTray.innerHTML = '';
    for (const b of BUILDINGS) {
      const unlocked = this.sim.isBuildingUnlocked(b.id);
      const affordable = this.sim.canAfford(b.foodCost, b.tokenCost);
      const selected = this.selectedBuildType === b.id;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `build-card${selected ? ' selected' : ''}${!unlocked ? ' locked' : ''}`;
      card.innerHTML = `
        <img src="${b.spritePath}" alt="${b.name}" />
        <div class="build-card-name">${b.name}</div>
        <div class="build-card-cost" style="color:${affordable || !unlocked ? '#6b4934' : '#c73626'}">${b.foodCost}F · ${b.tokenCost}T</div>
        <div class="build-card-yield">${unlocked ? b.summary : 'Locked'}</div>
      `;

      card.addEventListener('click', () => {
        if (!unlocked) {
          this.audio.playSfx('warn');
          return;
        }
        this.audio.playSfx('click');
        this.selectedBuildType = b.id;
        this.scene.setSelectedBuildType(b.id);
        this.renderBuildTray();
      });

      this.buildTray.appendChild(card);
    }
  }

  private renderInspector(): void {
    if (this.selectedPlotId === null) {
      this.inspectorBar.classList.add('hidden');
      return;
    }
    const placed = this.sim.buildings.get(this.selectedPlotId);
    if (!placed) {
      this.inspectorBar.classList.add('hidden');
      return;
    }
    const def = BUILDING_MAP[placed.type];
    this.inspTitle.textContent = `${def.name} (Lv ${placed.level})`;
    this.inspSub.textContent = def.summary;

    if (placed.level >= 3) {
      this.btnUpgrade.textContent = 'Max Level';
      (this.btnUpgrade as HTMLButtonElement).disabled = true;
    } else {
      const cost = this.sim.getUpgradeCost(placed);
      this.btnUpgrade.textContent = `Upgrade (${cost.food}F · ${cost.tokens}T)`;
      (this.btnUpgrade as HTMLButtonElement).disabled = !this.sim.canAfford(cost.food, cost.tokens);
    }
    this.inspectorBar.classList.remove('hidden');
  }

  private renderTechModal(): void {
    this.techGrid.innerHTML = '';
    for (const tech of BREAKTHROUGHS) {
      const isUnlocked = this.sim.unlocked.has(tech.id);
      const check = this.sim.canUnlockBreakthrough(tech.id);
      const card = document.createElement('div');
      card.className = `tech-card ${isUnlocked ? 'unlocked' : check.ok ? 'available' : 'locked'}`;

      card.innerHTML = `
        <div>
          <div class="tech-top">
            <span class="tech-name">${tech.name}</span>
            <span class="tech-cap">Cap ${formatNum(tech.newCap)}</span>
          </div>
          <p class="tech-desc" style="margin:6px 0 4px;">${tech.summary}</p>
          <div style="font-size:12px;font-weight:700;color:#1b4375;">${tech.unlocksText}</div>
        </div>
        <div class="tech-footer">
          <span class="tech-cost">${isUnlocked ? 'Unlocked' : `${tech.foodCost} Food · ${tech.tokenCost} Tokens`}</span>
        </div>
      `;

      if (!isUnlocked) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = check.ok ? 'action-btn' : 'ctrl-btn';
        btn.style.minHeight = '36px';
        btn.style.padding = '6px 12px';
        btn.style.fontSize = '13px';
        btn.textContent = check.ok ? 'Unlock' : (check.reason ?? 'Locked');
        btn.disabled = !check.ok;
        btn.addEventListener('click', () => {
          this.sim.unlockBreakthrough(tech.id);
        });
        card.querySelector('.tech-footer')!.appendChild(btn);
      }

      this.techGrid.appendChild(card);
    }
  }

  private renderEventModal(snap: SimulationSnapshot): void {
    const ev = snap.activeEvent;
    if (!ev) {
      this.modalEvent.classList.add('hidden');
      this.lastEventId = null;
      return;
    }
    if (this.lastEventId === ev.id) return;
    this.lastEventId = ev.id;

    this.eventKicker.textContent = ev.kicker;
    this.eventTitle.textContent = ev.title;
    this.eventBody.textContent = ev.body;
    this.eventChoices.innerHTML = '';

    ev.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.innerHTML = `
        <span class="choice-title">${choice.label}</span>
        <span class="choice-effect">${choice.effectSummary}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.playSfx('click');
        this.sim.resolveEvent(idx);
      });
      this.eventChoices.appendChild(btn);
    });

    this.modalEvent.classList.remove('hidden');
  }

  private renderEndModal(snap: SimulationSnapshot): void {
    const isEnd = snap.screen === 'victory' || snap.screen === 'gameover';
    this.modalEnd.classList.toggle('hidden', !isEnd);
    if (!isEnd) return;

    const eraDef = ERAS[snap.era] ?? ERAS[0];
    this.endPop.textContent = formatNum(snap.peakPopulation);
    this.endTechs.textContent = `${snap.unlockedBreakthroughs.length} / ${BREAKTHROUGHS.length}`;
    this.endEra.textContent = eraDef.name;

    if (snap.screen === 'victory') {
      this.endKicker.textContent = 'Chronicle Complete';
      this.endTitle.textContent = 'Sunlit Metropolis of 50,000';
      this.endBody.textContent =
        'Through shared myths, calendars, tokens, and civic laws, a small prehistoric foraging band scaled peaceful cooperation into a thriving river metropolis.';
    } else {
      this.endKicker.textContent = 'Band Fractured';
      this.endTitle.textContent = 'Cohesion Collapsed';
      this.endBody.textContent =
        'Social friction outpaced your shared coordination tools, causing the settlement to splinter into rival bands. Unlock breakthroughs before hitting cooperation caps.';
    }
  }

  private render(snap: SimulationSnapshot): void {
    // Screen visibility
    const isTitle = snap.screen === 'title';
    this.titleScreen.classList.toggle('hidden', !isTitle);
    this.uiRoot.classList.toggle('hidden', isTitle);

    // Stats
    this.valPop.textContent = formatNum(snap.population);
    this.valCap.textContent = `/ ${formatNum(snap.cooperationCap)}`;
    this.valCap.classList.toggle('neg', snap.frictionActive);

    const logPct = Math.min(
      100,
      Math.max(4, (Math.log10(Math.max(10, snap.population) / 30) / Math.log10(TARGET_POPULATION / 30)) * 100)
    );
    this.barPop.style.width = `${logPct.toFixed(1)}%`;

    this.valFood.textContent = formatNum(snap.food);
    this.deltaFood.textContent = formatDelta(snap.foodRate);
    this.deltaFood.classList.toggle('neg', snap.foodRate < 0);

    this.valCohesion.textContent = `${snap.cohesion}%`;
    this.deltaCohesion.textContent = formatDelta(snap.cohesionRate);
    this.deltaCohesion.classList.toggle('neg', snap.cohesionRate < 0);
    this.barCohesion.style.width = `${snap.cohesion}%`;
    this.barCohesion.classList.toggle('warn', snap.cohesion < 50 && snap.cohesion >= 25);
    this.barCohesion.classList.toggle('danger', snap.cohesion < 25);

    this.valTokens.textContent = formatNum(snap.tokens);
    this.deltaTokens.textContent = formatDelta(snap.tokenRate);
    this.deltaTokens.classList.toggle('neg', snap.tokenRate < 0);

    // Era
    const eraDef = ERAS[snap.era] ?? ERAS[0];
    this.valEraKicker.textContent = eraDef.kicker;
    this.valEraName.textContent = eraDef.name;

    // Speed controls
    this.btnPause.classList.toggle('active', snap.speed === 0);
    this.btnSpeed1.classList.toggle('active', snap.speed === 1);
    this.btnSpeed2.classList.toggle('active', snap.speed === 2);

    // Breakthrough affordable badge
    const canUnlock = this.sim.hasAffordableBreakthrough();
    this.techBadge.classList.toggle('hidden', !canUnlock);

    // Friction / guidance alert banner
    if (snap.frictionActive) {
      this.alertBanner.textContent = `Cooperation Cap (${formatNum(snap.cooperationCap)}) Reached! Cohesion draining — Unlock a Breakthrough.`;
      this.alertBanner.classList.remove('hidden', 'info');
    } else if (snap.frictionWarning && canUnlock) {
      this.alertBanner.textContent = `Breakthrough Ready! Open Breakthroughs to scale past ${formatNum(snap.cooperationCap)} residents.`;
      this.alertBanner.classList.remove('hidden');
      this.alertBanner.classList.add('info');
    } else {
      this.alertBanner.classList.add('hidden');
    }

    // Refresh open inspector or build tray costs
    if (this.selectedPlotId !== null) {
      this.renderInspector();
    }
    if (this.buildTrayOpen) {
      this.renderBuildTray();
    }

    // Modals
    this.renderEventModal(snap);
    this.renderEndModal(snap);
  }
}
