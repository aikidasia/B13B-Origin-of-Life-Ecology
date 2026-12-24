import type { BiosphereSimulation } from './simulation';
import type { GameAudio } from './audio';
import type { SectorState, SimEventAlert, SimSnapshot, ToolId } from './types';

export class HudController {
  private sim: BiosphereSimulation;
  private audio: GameAudio;

  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;

  private valRecycling = document.getElementById('val-recycling')!;
  private barRecycling = document.getElementById('bar-recycling')!;
  private valStatus = document.getElementById('val-status')!;
  private valFlux = document.getElementById('val-flux')!;
  private valDeforest = document.getElementById('val-deforest')!;
  private valCarbon = document.getElementById('val-carbon')!;
  private valDust = document.getElementById('val-dust')!;
  private lblSeason = document.getElementById('lbl-season')!;
  private valScore = document.getElementById('val-score')!;

  private valEnergy = document.getElementById('val-energy')!;
  private barEnergy = document.getElementById('bar-energy')!;
  private cdSeeding = document.getElementById('cd-seeding')!;
  private cdSatellite = document.getElementById('cd-satellite')!;
  private metaSatellite = document.getElementById('meta-satellite')!;

  private alertBanner = document.getElementById('alert-banner')!;
  private sectorTooltip = document.getElementById('sector-tooltip')!;

  private btnStart = document.getElementById('btn-start')!;
  private btnRestart = document.getElementById('btn-restart')!;
  private btnPause = document.getElementById('btn-pause')!;
  private btnMute = document.getElementById('btn-mute')!;

  private goYears = document.getElementById('go-years')!;
  private goScore = document.getElementById('go-score')!;
  private goFires = document.getElementById('go-fires')!;
  private goCorridors = document.getElementById('go-corridors')!;

  private toolButtons: Record<ToolId, HTMLButtonElement> = {
    corridor: document.getElementById('tool-corridor') as HTMLButtonElement,
    seeding: document.getElementById('tool-seeding') as HTMLButtonElement,
    satellite: document.getElementById('tool-satellite') as HTMLButtonElement,
  };

  private alertTimeout?: number;

  constructor(sim: BiosphereSimulation, audio: GameAudio) {
    this.sim = sim;
    this.audio = audio;

    this.bindControls();
    this.sim.on('stateChanged', (snap) => this.render(snap));
    this.sim.on('alert', (alert) => this.showAlert(alert));
    this.sim.on('sfx', (key) => this.audio.playSfx(key));

    this.render(this.sim.getSnapshot());
  }

  private bindControls(): void {
    const startAction = () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.startGame();
    };

    this.btnStart.addEventListener('click', startAction);
    this.btnRestart.addEventListener('click', startAction);

    // Allow tapping anywhere on the title backdrop to start seamlessly on mobile
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        startAction();
      }
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.togglePause();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? '✕' : '♪';
      this.btnMute.style.opacity = muted ? '0.6' : '1';
    });

    (Object.keys(this.toolButtons) as ToolId[]).forEach((toolId) => {
      this.toolButtons[toolId].addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.sim.selectTool(toolId);
      });
    });

    // Update initial mute glyph
    const initialMuted = this.audio.isMuted();
    this.btnMute.textContent = initialMuted ? '✕' : '♪';
    this.btnMute.style.opacity = initialMuted ? '0.6' : '1';
  }

  public showAlert(alert: SimEventAlert): void {
    this.alertBanner.textContent = alert.text;
    this.alertBanner.className = `alert-banner visible ${alert.kind}`;
    if (this.alertTimeout) {
      window.clearTimeout(this.alertTimeout);
    }
    this.alertTimeout = window.setTimeout(() => {
      this.alertBanner.classList.remove('visible');
    }, Math.max(1800, alert.duration * 1000));
  }

  public updateHoveredSector(sector: SectorState | null): void {
    const snap = this.sim.getSnapshot();
    if (!sector || snap.screen !== 'playing') {
      this.sectorTooltip.classList.remove('visible');
      return;
    }

    const fireTxt =
      sector.fire > 5
        ? `<span style="color:#ff5a67">FIRESTORM ${Math.round(sector.fire)}%</span>`
        : snap.satelliteActiveTimer > 0 && sector.droughtRisk >= 42
        ? `<span style="color:#ffb84d">DROUGHT RISK ${Math.round(sector.droughtRisk)}%</span>`
        : `<span style="color:#34e89e">BUFFER ${Math.round(sector.buffer)}%</span>`;

    this.sectorTooltip.innerHTML = `
      <div class="tt-title">${sector.name}</div>
      <div>CANOPY ${Math.round(sector.canopy)}% · MOISTURE ${Math.round(sector.moisture)}%</div>
      <div>${fireTxt}</div>
    `;
    this.sectorTooltip.classList.add('visible');
  }

  public render(snap: SimSnapshot): void {
    const isPlaying = snap.screen === 'playing';
    const isTitle = snap.screen === 'title';
    const isGameOver = snap.screen === 'gameover';

    this.hudTop.classList.toggle('hud-hidden', !isPlaying);
    this.hudBottom.classList.toggle('hud-hidden', !isPlaying);
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.gameoverOverlay.classList.toggle('hidden', !isGameOver);

    if (isGameOver) {
      this.goYears.textContent = `${snap.yearsSustained.toFixed(1)} yrs`;
      this.goScore.textContent = `${snap.score.toLocaleString()}`;
      this.goFires.textContent = `${snap.firesDoused}`;
      this.goCorridors.textContent = `${snap.corridorsPlanted}`;
      this.sectorTooltip.classList.remove('visible');
      return;
    }

    if (!isPlaying) return;

    // Moisture Recycling % & Tipping Threshold
    this.valRecycling.textContent = `${snap.moistureRecyclingPct}%`;
    this.barRecycling.style.width = `${snap.moistureRecyclingPct}%`;

    this.barRecycling.classList.remove('warn', 'danger');
    this.valRecycling.classList.remove('cyan', 'amber', 'crimson');

    if (snap.inTippingDanger) {
      this.barRecycling.classList.add('danger');
      this.valRecycling.classList.add('crimson');
      this.valStatus.textContent = `STALLING (${snap.lives}%)`;
      this.valStatus.style.color = '#ff5a67';
    } else if (snap.moistureRecyclingPct < 60) {
      this.barRecycling.classList.add('warn');
      this.valRecycling.classList.add('amber');
      this.valStatus.textContent = 'STRESSED';
      this.valStatus.style.color = '#ffb84d';
    } else {
      this.valRecycling.classList.add('cyan');
      this.valStatus.textContent = 'ENGINE STABLE';
      this.valStatus.style.color = '#34e89e';
    }

    // Evapotranspiration Flux
    this.valFlux.textContent = `${snap.fluxBillionTons.toFixed(1)} Bt/d`;

    // Deforestation %
    this.valDeforest.textContent = `${snap.deforestationPct.toFixed(1)}%`;
    this.valDeforest.classList.remove('emerald', 'amber', 'crimson');
    this.valDeforest.classList.add(
      snap.deforestationPct > 35 ? 'crimson' : snap.deforestationPct > 22 ? 'amber' : 'emerald'
    );

    // Carbon Output
    this.valCarbon.textContent = `${snap.carbonOutputMt} Mt`;
    this.valCarbon.classList.remove('amber', 'crimson');
    if (snap.carbonOutputMt > 380) this.valCarbon.classList.add('crimson');
    else if (snap.carbonOutputMt > 240) this.valCarbon.classList.add('amber');

    // Saharan Dust Pulse
    if (snap.dust.active) {
      this.valDust.textContent = 'ACTIVE +P';
    } else {
      this.valDust.textContent = `IN ${Math.max(1, Math.ceil(snap.dust.nextPulseIn))}s`;
    }

    // Year / Season & Score
    this.lblSeason.textContent = `${snap.year} · ${snap.season}`;
    this.valScore.textContent = `${snap.score} PTS`;

    // Pause glyph
    this.btnPause.textContent = snap.paused ? '▶' : 'II';

    // Energy & Tool buttons
    this.valEnergy.textContent = `${snap.energy}`;
    this.barEnergy.style.width = `${(snap.energy / snap.maxEnergy) * 100}%`;

    (Object.keys(this.toolButtons) as ToolId[]).forEach((t) => {
      const btn = this.toolButtons[t];
      btn.classList.toggle('active', snap.activeTool === t);
    });

    this.toolButtons.corridor.classList.toggle('disabled', snap.energy < 12);
    this.toolButtons.seeding.classList.toggle('disabled', snap.energy < 22 || snap.seedingCooldown > 0);
    this.toolButtons.satellite.classList.toggle('disabled', snap.energy < 15 || snap.satelliteCooldown > 0);

    const seedPct = snap.seedingMaxCooldown > 0 ? (snap.seedingCooldown / snap.seedingMaxCooldown) * 100 : 0;
    this.cdSeeding.style.width = `${seedPct}%`;

    const satPct = snap.satelliteMaxCooldown > 0 ? (snap.satelliteCooldown / snap.satelliteMaxCooldown) * 100 : 0;
    this.cdSatellite.style.width = `${satPct}%`;

    this.metaSatellite.textContent =
      snap.satelliteActiveTimer > 0
        ? `ACTIVE ${snap.satelliteActiveTimer.toFixed(0)}s`
        : '15E · Predict risk';
  }
}
