import { CLADES, DEFENSE_PROJECTS, TRAITS } from '../data/simulationData';
import { FOSSIL_SITES } from '../data/worldGeo';
import type { SoundEngine } from '../audio/soundEngine';
import type { GlobeRenderer } from '../render/globeRenderer';
import type { ChicxulubSim } from '../sim/simulation';
import type { PanelTab } from '../types';

export class HudController {
  private sim: ChicxulubSim;
  private globe: GlobeRenderer;
  private sound: SoundEngine;

  private activeTab: PanelTab = 'traits';
  private lastPanelFingerprint = '';
  private lastDominoFingerprint = '';
  private isScrubbing = false;

  // Cached DOM references
  private elTemp = document.getElementById('m-temp')!;
  private elSun = document.getElementById('m-sun')!;
  private elSulfate = document.getElementById('m-sulfate')!;
  private elBio = document.getElementById('m-bio')!;
  private elRp = document.getElementById('m-rp')!;

  private elPhaseKicker = document.getElementById('phase-kicker')!;
  private elPhaseName = document.getElementById('phase-name')!;
  private elPhaseDesc = document.getElementById('phase-desc')!;

  private elDominoFeed = document.getElementById('domino-feed')!;
  private elSciencePanel = document.getElementById('science-panel')!;
  private elPanelBody = document.getElementById('panel-body')!;

  private elPlayBtn = document.getElementById('btn-play')!;
  private elTimeReadout = document.getElementById('time-readout')!;
  private elSlider = document.getElementById('timeline-slider') as HTMLInputElement;
  private elReportBtn = document.getElementById('btn-report')!;
  private elMuteBtn = document.getElementById('btn-mute')!;

  private elTitleModal = document.getElementById('title-modal')!;
  private elReportModal = document.getElementById('report-modal')!;

  private elFossilCallout = document.getElementById('fossil-callout')!;
  private elFcTitle = document.getElementById('fc-title')!;
  private elFcBody = document.getElementById('fc-body')!;
  private elFcReward = document.getElementById('fc-reward')!;

  constructor(sim: ChicxulubSim, globe: GlobeRenderer, sound: SoundEngine) {
    this.sim = sim;
    this.globe = globe;
    this.sound = sound;

    this.adaptTouchCopy();
    this.bindEvents();
    this.syncAll();
  }

  private adaptTouchCopy(): void {
    const hint = document.getElementById('title-hint');
    if (hint && window.matchMedia('(pointer: coarse)').matches) {
      hint.textContent = 'Drag globe to spin · Tap golden diamonds for fossils · Use LAB drawer';
    }
    // Start with drawer collapsed on compact landscape phones so globe stays clear
    if (window.innerHeight <= 440) {
      this.elSciencePanel.classList.add('collapsed');
    }
  }

  private bindEvents(): void {
    // Title Start CTA
    const startBtn = document.getElementById('btn-start')!;
    const triggerStart = () => {
      if (this.sim.screen !== 'title') return;
      this.sound.unlockAndStartBgm();
      this.sound.playImpactRumble();
      this.elTitleModal.classList.add('hidden');
      this.sim.start();
      this.globe.centerOnCrater();
      this.syncAll();
    };
    startBtn.addEventListener('click', triggerStart);

    // Top bar actions
    document.getElementById('btn-panel-toggle')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.elSciencePanel.classList.toggle('collapsed');
    });

    this.elMuteBtn.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.elMuteBtn.textContent = muted ? 'MUTED' : 'SFX ON';
      this.elMuteBtn.classList.toggle('active', muted);
    });

    document.getElementById('btn-reset')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playImpactRumble();
      this.elReportModal.classList.add('hidden');
      this.elFossilCallout.classList.remove('visible');
      this.sim.restart();
      this.globe.centerOnCrater();
      this.lastPanelFingerprint = '';
      this.lastDominoFingerprint = '';
      this.syncAll();
    });

    // Panel tabs
    document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.activeTab = (btn.dataset.tab as PanelTab) || 'traits';
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.lastPanelFingerprint = '';
        this.renderActiveTab();
      });
    });

    // Playback controls
    this.elPlayBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      if (this.sim.timeline >= 100) {
        this.sim.scrubTo(0);
        this.sim.paused = false;
        this.sound.playImpactRumble();
      } else {
        this.sim.togglePause();
      }
      this.syncAll();
    });

    document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        const spd = Number(btn.dataset.speed || 1);
        this.sim.setSpeed(spd);
        document.querySelectorAll('[data-speed]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    document.getElementById('btn-center')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.globe.centerOnCrater();
    });

    this.elReportBtn.addEventListener('click', () => {
      this.sound.playUiClick();
      this.showReportModal();
    });

    // Scrubber
    this.elSlider.addEventListener('pointerdown', () => {
      this.isScrubbing = true;
    });
    this.elSlider.addEventListener('input', () => {
      this.sound.unlockAndStartBgm();
      this.sim.scrubTo(Number(this.elSlider.value));
    });
    const endScrub = () => {
      this.isScrubbing = false;
    };
    this.elSlider.addEventListener('pointerup', endScrub);
    this.elSlider.addEventListener('change', endScrub);

    // Phase tick jump buttons
    document.querySelectorAll<HTMLElement>('.phase-tick').forEach((tick) => {
      tick.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        this.sound.playShockwavePulse();
        const target = Number(tick.dataset.jump || 0);
        this.sim.scrubTo(target);
      });
    });

    // Fossil callout close
    document.getElementById('fc-close')!.addEventListener('click', () => {
      this.elFossilCallout.classList.remove('visible');
    });

    // Report modal actions
    document.getElementById('btn-rep-inspect')!.addEventListener('click', () => {
      this.sound.playUiClick();
      this.elReportModal.classList.add('hidden');
    });
    document.getElementById('btn-rep-restart')!.addEventListener('click', () => {
      this.sound.playImpactRumble();
      this.elReportModal.classList.add('hidden');
      this.sim.restart();
      this.globe.centerOnCrater();
      this.lastPanelFingerprint = '';
      this.lastDominoFingerprint = '';
      this.syncAll();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (this.sim.screen === 'title') {
          triggerStart();
        } else {
          this.sound.unlockAndStartBgm();
          this.sound.playUiClick();
          this.sim.togglePause();
        }
      } else if (e.code === 'Enter' && this.sim.screen === 'title') {
        triggerStart();
      } else if (e.key === '1') {
        this.sim.setSpeed(1);
      } else if (e.key === '2') {
        this.sim.setSpeed(2);
      } else if (e.key === '4') {
        this.sim.setSpeed(4);
      }
    });

    // Sim event listeners
    this.sim.on('stateChange', () => this.syncAll());
    this.sim.on('phaseChange', () => this.sound.playShockwavePulse());
    this.sim.on('dominoTriggered', () => this.sound.playExtinctionAlert());
    this.sim.on('completed', () => this.showReportModal());
  }

  openFossilSite(siteId: string): void {
    const site = FOSSIL_SITES.find((s) => s.id === siteId);
    if (!site) return;
    this.sound.unlockAndStartBgm();
    const newlyFound = this.sim.discoverFossil(siteId);
    if (newlyFound) {
      this.sound.playFossilChime();
    } else {
      this.sound.playUiClick();
    }
    this.globe.focusOnCoord(site.lat, site.lon);
    this.elFcTitle.textContent = `${site.name} (${site.region})`;
    this.elFcBody.textContent = `${site.clue} ${site.scienceNote}`;
    this.elFcReward.textContent = newlyFound
      ? `NEW DISCOVERY · +${site.rewardRp} RESEARCH POINTS`
      : 'SITE ANALYZED · RECORD LOGGED';
    this.elFossilCallout.classList.add('visible');
    this.lastPanelFingerprint = '';
    this.renderActiveTab();
  }

  syncAll(): void {
    const m = this.sim.metrics;
    const tempSign = m.surfaceTempC >= 0 ? '+' : '';
    this.elTemp.textContent = `${tempSign}${m.surfaceTempC.toFixed(1)}°C`;
    this.elTemp.className = `metric-val ${
      m.surfaceTempC <= 2 ? 'crit' : m.surfaceTempC >= 28 ? 'warn' : ''
    }`;

    this.elSun.textContent = `${m.sunlightPct}%`;
    this.elSun.className = `metric-val ${
      m.sunlightPct <= 25 ? 'crit' : m.sunlightPct <= 60 ? 'warn' : ''
    }`;

    this.elSulfate.textContent = `${m.sulfateIndex}%`;
    this.elSulfate.className = `metric-val ${
      m.sulfateIndex >= 65 ? 'crit' : m.sulfateIndex >= 30 ? 'warn' : ''
    }`;

    this.elBio.textContent = `${m.biodiversityPct}%`;
    this.elBio.className = `metric-val ${
      m.biodiversityPct >= 55 ? 'good' : m.biodiversityPct >= 30 ? 'warn' : 'crit'
    }`;

    this.elRp.textContent = `RP: ${this.sim.rp}`;

    // Phase banner
    const phase = this.sim.getPhaseInfo();
    this.elPhaseKicker.textContent = phase.kicker;
    this.elPhaseName.textContent =
      this.sim.deflectionPct >= 100 ? 'Timeline Fractured · Safe Pass' : phase.name;
    this.elPhaseDesc.textContent =
      this.sim.deflectionPct >= 100
        ? 'Planetary defense deflected the 10 km asteroid clear of Earth. Late Cretaceous ecosystems thrive.'
        : phase.description;

    // Timeline bar
    this.elTimeReadout.textContent = this.sim.formatTimeline();
    if (!this.isScrubbing) {
      this.elSlider.value = this.sim.timeline.toFixed(1);
    }
    this.elPlayBtn.textContent = this.sim.timeline >= 100
      ? 'REPLAY'
      : this.sim.paused
        ? 'PLAY'
        : 'PAUSE';

    this.elReportBtn.style.display = this.sim.timeline >= 99.5 ? 'inline-flex' : 'none';

    // Highlight active phase tick
    const ticks = document.querySelectorAll<HTMLElement>('.phase-tick');
    const phaseIdx = phase.id === 'minutes' ? 0 : phase.id === 'hours' ? 1 : phase.id === 'months' ? 2 : 3;
    ticks.forEach((el, i) => el.classList.toggle('active', i === phaseIdx));

    // Title modal & HUD visibility sync
    const isTitle = this.sim.screen === 'title';
    this.elTitleModal.classList.toggle('hidden', !isTitle);
    const hudRoot = document.getElementById('hud-root');
    if (hudRoot) hudRoot.classList.toggle('hud-hidden', isTitle);

    // Domino feed
    this.renderDominoFeed();

    // Active science panel tab (only re-render when data fingerprint changes)
    this.renderActiveTab();
  }

  private renderDominoFeed(): void {
    const fp = this.sim.dominoes.map((d) => d.id).join('|');
    if (fp === this.lastDominoFingerprint) return;
    this.lastDominoFingerprint = fp;

    this.elDominoFeed.innerHTML = '';
    for (const d of this.sim.dominoes.slice(0, 4)) {
      const div = document.createElement('div');
      div.className = `domino-pill${d.isFracture ? ' fracture' : d.mitigated ? ' mitigated' : ''}`;
      div.innerHTML = `<strong>${d.title}</strong>${d.detail}`;
      this.elDominoFeed.appendChild(div);
    }
  }

  private renderActiveTab(): void {
    const cladeFp = CLADES.map((c) => this.sim.clades[c.id].population).join(',');
    const fp = `${this.activeTab}|${this.sim.rp}|${cladeFp}|${[...this.sim.activeTraits].join(',')}|${this.sim.hand.map((h) => h.id).join(',')}|${this.sim.discoveredFossils.size}|${this.sim.deflectionPct}|${Math.floor(this.sim.timeline / 5)}`;
    if (fp === this.lastPanelFingerprint) return;
    this.lastPanelFingerprint = fp;

    this.elPanelBody.innerHTML = '';

    if (this.activeTab === 'traits') {
      this.renderTraitsAndClades();
    } else if (this.activeTab === 'insights') {
      this.renderInsightDeck();
    } else if (this.activeTab === 'fossils') {
      this.renderFossilList();
    } else {
      this.renderFracturePanel();
    }
  }

  private renderTraitsAndClades(): void {
    const h1 = document.createElement('div');
    h1.className = 'section-heading';
    h1.innerHTML = '<span>CLADE SURVIVAL</span><span>POP %</span>';
    this.elPanelBody.appendChild(h1);

    for (const cfg of CLADES) {
      const st = this.sim.clades[cfg.id];
      const row = document.createElement('div');
      row.className = 'clade-row';
      row.innerHTML = `
        <div class="clade-head">
          <span>${cfg.shortName}</span>
          <span class="clade-pct" style="color:${st.extinct ? '#ef4444' : cfg.color}">
            ${st.extinct ? 'EXTINCT' : `${st.population}%`}
          </span>
        </div>
        <div class="clade-bar-bg">
          <div class="clade-bar-fill" style="width:${st.population}%; background:${cfg.color};"></div>
        </div>
        <div class="clade-meta"><span>${cfg.role}</span></div>
      `;
      this.elPanelBody.appendChild(row);
    }

    const h2 = document.createElement('div');
    h2.className = 'section-heading';
    h2.style.marginTop = '6px';
    h2.innerHTML = '<span>SURVIVAL TRAITS</span><span>TOGGLE</span>';
    this.elPanelBody.appendChild(h2);

    for (const tr of TRAITS) {
      const active = this.sim.activeTraits.has(tr.id);
      const btn = document.createElement('button');
      btn.className = `trait-card${active ? ' active' : ''}`;
      btn.innerHTML = `
        <div class="trait-info">
          <div class="trait-name">${tr.name}</div>
          <div class="trait-desc">${tr.description}</div>
        </div>
        <span class="trait-pill">${active ? 'ACTIVE' : `${tr.cost} RP`}</span>
      `;
      btn.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        const ok = this.sim.toggleTrait(tr.id);
        if (ok) this.sound.playUiClick();
      });
      this.elPanelBody.appendChild(btn);
    }
  }

  private renderInsightDeck(): void {
    const h = document.createElement('div');
    h.className = 'section-heading';
    h.innerHTML = `<span>INSIGHT DECK</span><span>${this.sim.playedInsights.size} APPLIED</span>`;
    this.elPanelBody.appendChild(h);

    const redrawBtn = document.createElement('button');
    redrawBtn.className = 'action-btn';
    redrawBtn.textContent = 'DRAW NEW HAND (10 RP)';
    redrawBtn.disabled = this.sim.rp < 10;
    redrawBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      if (this.sim.dealFreshHand(10)) {
        this.sound.playCardDraw();
      }
    });
    this.elPanelBody.appendChild(redrawBtn);

    if (this.sim.hand.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'trait-desc';
      empty.textContent = 'All scientific breakthroughs have been integrated into this model.';
      this.elPanelBody.appendChild(empty);
      return;
    }

    for (const card of this.sim.hand) {
      const el = document.createElement('div');
      el.className = 'insight-card';
      el.innerHTML = `
        <div class="insight-card-head">
          <div class="insight-title">${card.title}</div>
          <div class="insight-cost">${card.cost} RP</div>
        </div>
        <div class="insight-desc">${card.description}</div>
        <div class="insight-effect">${card.effectText}</div>
      `;
      const playBtn = document.createElement('button');
      playBtn.className = 'action-btn';
      playBtn.textContent = 'APPLY INSIGHT';
      playBtn.disabled = this.sim.rp < card.cost;
      playBtn.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        if (this.sim.playInsight(card.id)) {
          this.sound.playCardDraw();
        }
      });
      el.appendChild(playBtn);
      this.elPanelBody.appendChild(el);
    }
  }

  private renderFossilList(): void {
    const h = document.createElement('div');
    h.className = 'section-heading';
    h.innerHTML = `<span>BOUNDARY SITES</span><span>${this.sim.discoveredFossils.size}/${FOSSIL_SITES.length}</span>`;
    this.elPanelBody.appendChild(h);

    for (const site of FOSSIL_SITES) {
      const unlocked = this.sim.timeline >= site.unlockT || this.sim.discoveredFossils.has(site.id);
      const discovered = this.sim.discoveredFossils.has(site.id);
      const btn = document.createElement('button');
      btn.className = `fossil-item${discovered ? ' discovered' : ''}`;
      btn.disabled = !unlocked;
      btn.style.opacity = unlocked ? '1' : '0.45';
      btn.innerHTML = `
        <div class="fossil-item-head">
          <span>${site.name}</span>
          <span style="color:${discovered ? '#34d399' : '#fbbf24'}">
            ${discovered ? 'LOGGED' : unlocked ? `+${site.rewardRp} RP` : `T>${site.unlockT}%`}
          </span>
        </div>
        <div class="fossil-item-loc">${site.region}</div>
      `;
      btn.addEventListener('click', () => {
        if (!unlocked) return;
        this.openFossilSite(site.id);
      });
      this.elPanelBody.appendChild(btn);
    }
  }

  private renderFracturePanel(): void {
    const h = document.createElement('div');
    h.className = 'section-heading';
    h.innerHTML = '<span>TIMELINE FRACTURE</span><span>DEFENSE</span>';
    this.elPanelBody.appendChild(h);

    const meter = document.createElement('div');
    meter.className = 'fracture-meter-box';
    const statusDesc =
      this.sim.deflectionPct >= 100
        ? 'Bolide deflected clear of Earth! Impact Winter averted.'
        : this.sim.deflectionPct >= 38
          ? 'Strike shifted off Yucatan gypsum shelf—sulfate winter severely blunted.'
          : 'Divert research into alternate pre-impact planetary defense to fracture the K–Pg timeline.';
    meter.innerHTML = `
      <div class="fracture-meter-head">
        <span>DEFLECTION DELTA-V</span>
        <span>${this.sim.deflectionPct}%</span>
      </div>
      <div class="fracture-bar-bg">
        <div class="fracture-bar-fill" style="width:${this.sim.deflectionPct}%"></div>
      </div>
      <div class="fracture-status">${statusDesc}</div>
    `;
    this.elPanelBody.appendChild(meter);

    for (const proj of DEFENSE_PROJECTS) {
      const funded = this.sim.fundedDefenses.has(proj.id);
      const card = document.createElement('div');
      card.className = 'insight-card';
      card.style.borderColor = funded ? 'rgba(56, 189, 248, 0.7)' : 'rgba(56, 189, 248, 0.35)';
      card.innerHTML = `
        <div class="insight-card-head">
          <div class="insight-title" style="color:#bae6fd">${proj.name}</div>
          <div class="insight-cost" style="color:#38bdf8">${funded ? 'ACTIVE' : `${proj.cost} RP`}</div>
        </div>
        <div class="insight-desc">${proj.description}</div>
        <div class="insight-effect" style="color:#38bdf8">+${proj.deflectionGain}% Deflection · -${proj.sulfateCut}% Sulfate</div>
      `;
      if (!funded) {
        const btn = document.createElement('button');
        btn.className = 'action-btn';
        btn.style.borderColor = '#38bdf8';
        btn.style.color = '#bae6fd';
        btn.textContent = 'DIVERT RESEARCH FUNDS';
        btn.disabled = this.sim.rp < proj.cost;
        btn.addEventListener('click', () => {
          this.sound.unlockAndStartBgm();
          if (this.sim.fundDefense(proj.id)) {
            this.sound.playDefenseLaunch();
          }
        });
        card.appendChild(btn);
      }
      this.elPanelBody.appendChild(card);
    }
  }

  private showReportModal(): void {
    const status = this.sim.getTimelineStatusLabel();
    document.getElementById('rep-kicker')!.textContent = `K–PG BOUNDARY REPORT · ${status}`;
    document.getElementById('rep-title')!.textContent =
      this.sim.deflectionPct >= 100
        ? 'TIMELINE FRACTURED: IMPACT AVERTED'
        : 'IMPACT WINTER SIMULATION COMPLETE';

    document.getElementById('rep-summary')!.textContent =
      this.sim.deflectionPct >= 100
        ? 'Planetary defense redirected the Chicxulub asteroid safely past Earth. Non-avian dinosaurs continue their Mesozoic reign across a sunlit planet.'
        : `Across 10 years of modeled shockwaves, rock-rain, and sulfate darkness, global biodiversity settled at ${this.sim.metrics.biodiversityPct}%. Small burrowing mammals, beaked avian theropods, and pioneer ferns proved most resilient.`;

    document.getElementById('rep-bio')!.textContent = `${this.sim.metrics.biodiversityPct}%`;
    document.getElementById('rep-temp')!.textContent = `${this.sim.metrics.minTempC.toFixed(1)}°C`;
    document.getElementById('rep-fossils')!.textContent = `${this.sim.discoveredFossils.size} / ${FOSSIL_SITES.length}`;
    document.getElementById('rep-status')!.textContent = status;

    const list = document.getElementById('rep-clades')!;
    list.innerHTML = '';
    for (const cfg of CLADES) {
      const st = this.sim.clades[cfg.id];
      const line = document.createElement('div');
      line.className = 'report-clade-line';
      line.innerHTML = `
        <span>${cfg.name}</span>
        <span class="${st.extinct ? 'badge-extinct' : 'badge-survived'}">
          ${st.extinct ? 'EXTINCT (0%)' : `SURVIVED (${st.population}%)`}
        </span>
      `;
      list.appendChild(line);
    }

    this.elReportModal.classList.remove('hidden');
  }
}
