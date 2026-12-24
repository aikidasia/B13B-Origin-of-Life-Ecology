import { STAGES, TOOLS, yearToTimelinePercent } from '../config';
import { isAudioMuted, playSfx, toggleAudioMute, unlockAndStartBgm } from '../audio';
import type { EcosystemSim } from '../simulation';
import type { GameSnapshot, StageId, ToolId } from '../types';

export class HudController {
  private sim: EcosystemSim;
  private topHud = document.getElementById('top-hud')!;
  private bottomHud = document.getElementById('bottom-hud')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private summaryOverlay = document.getElementById('summary-overlay')!;
  private stageBanner = document.getElementById('stage-banner')!;
  private stageBannerTitle = document.getElementById('stage-banner-title')!;
  private stageBannerDesc = document.getElementById('stage-banner-desc')!;

  private yearText = document.getElementById('year-text')!;
  private stagePill = document.getElementById('stage-pill')!;
  private timelineFill = document.getElementById('timeline-fill')!;
  private timelinePlayhead = document.getElementById('timeline-playhead')!;

  private carbonText = document.getElementById('carbon-text')!;
  private valFlesh = document.getElementById('val-flesh')!;
  private valLipids = document.getElementById('val-lipids')!;
  private valSulfides = document.getElementById('val-sulfides')!;
  private valHealth = document.getElementById('val-health')!;

  private actionBar = document.getElementById('action-bar')!;
  private actionHint = document.getElementById('action-hint')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private speedButtons: HTMLButtonElement[] = [
    document.getElementById('btn-1x') as HTMLButtonElement,
    document.getElementById('btn-2x') as HTMLButtonElement,
    document.getElementById('btn-4x') as HTMLButtonElement,
  ];

  private summaryGrade = document.getElementById('summary-grade')!;
  private summaryCarbon = document.getElementById('summary-carbon')!;
  private summarySubstat = document.getElementById('summary-substat')!;
  private summaryStages = document.getElementById('summary-stages')!;

  private renderedStageTools: StageId | null = null;
  private bannerTimeout: number | null = null;
  private isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  constructor(sim: EcosystemSim) {
    this.sim = sim;
    this.bindControls();
    this.bindSimEvents();
    this.updateMuteButton();
    this.updateHintCopy();
  }

  markReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Begin Observation';
  }

  private updateHintCopy(): void {
    this.actionHint.textContent = this.isTouch
      ? 'Tap seafloor or carcass to deploy • Drag horizontally to pan'
      : 'Click seafloor or carcass to deploy • Drag or A/D to pan • Keys 1–3 select tools';
  }

  private bindControls(): void {
    const startAction = () => {
      if (this.btnStart.disabled) return;
      unlockAndStartBgm();
      playSfx('ui_click');
      this.startGame();
    };

    this.btnStart.addEventListener('click', startAction);

    this.btnRestart.addEventListener('click', () => {
      unlockAndStartBgm();
      playSfx('ui_click');
      this.startGame();
    });

    this.btnPause.addEventListener('click', () => {
      unlockAndStartBgm();
      playSfx('ui_click');
      this.sim.setPaused(!this.sim.paused);
    });

    for (const btn of this.speedButtons) {
      btn.addEventListener('click', () => {
        unlockAndStartBgm();
        playSfx('ui_click');
        const speed = Number(btn.dataset.speed) as 1 | 2 | 4;
        this.sim.setSpeed(speed);
      });
    }

    this.btnMute.addEventListener('click', () => {
      toggleAudioMute();
      this.updateMuteButton();
    });

    window.addEventListener('keydown', (e) => {
      if (this.sim.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        if (!this.btnStart.disabled) {
          e.preventDefault();
          startAction();
        }
        return;
      }
      if (this.sim.screen !== 'playing') return;

      if (e.code === 'Space') {
        e.preventDefault();
        this.sim.setPaused(!this.sim.paused);
      } else if (e.code === 'KeyM') {
        toggleAudioMute();
        this.updateMuteButton();
      } else if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
        const idx = Number(e.code.replace('Digit', '')) - 1;
        const tools = STAGES[this.sim.stage].tools;
        if (tools[idx]) {
          this.handleToolClick(tools[idx]);
        }
      }
    });
  }

  private bindSimEvents(): void {
    this.sim.on('state', (snap) => this.renderState(snap));
    this.sim.on('stage-change', (stageId) => this.showStageBanner(stageId));
    this.sim.on('sfx', (key) => playSfx(key));
    this.sim.on('gameover', (snap) => this.showSummary(snap));
  }

  startGame(): void {
    this.titleOverlay.classList.add('hud-hidden');
    this.summaryOverlay.classList.add('hud-hidden');
    this.topHud.classList.remove('hud-hidden');
    this.bottomHud.classList.remove('hud-hidden');
    this.renderedStageTools = null;
    this.sim.resetForRun();
  }

  private updateMuteButton(): void {
    const muted = isAudioMuted();
    this.btnMute.textContent = muted ? '🔇' : '🔊';
    this.btnMute.classList.toggle('active', muted);
  }

  private showStageBanner(stageId: StageId): void {
    const def = STAGES[stageId];
    this.stageBannerTitle.textContent = `Stage ${def.roman}: ${def.name} (Years ${def.startYear}–${def.endYear})`;
    this.stageBannerDesc.textContent = def.bannerDesc;
    this.stageBanner.classList.add('visible');
    if (this.bannerTimeout !== null) {
      window.clearTimeout(this.bannerTimeout);
    }
    this.bannerTimeout = window.setTimeout(() => {
      this.stageBanner.classList.remove('visible');
    }, 5200);
  }

  private handleToolClick(toolId: ToolId): void {
    unlockAndStartBgm();
    playSfx('ui_click');
    const def = TOOLS[toolId];
    if (def.placement === 'global') {
      this.sim.selectTool(toolId);
      this.sim.triggerGlobalTool(toolId);
      return;
    }
    if (toolId === 'deter' && this.sim.sharks.some((s) => !s.deterred)) {
      this.sim.selectTool(toolId);
      this.sim.triggerGlobalTool('deter');
      return;
    }
    this.sim.selectTool(toolId);
  }

  private rebuildActionBar(stageId: StageId): void {
    this.renderedStageTools = stageId;
    const tools = STAGES[stageId].tools;
    this.actionBar.innerHTML = '';

    for (const toolId of tools) {
      const def = TOOLS[toolId];
      const btn = document.createElement('button');
      btn.className = 'tool-btn';
      btn.dataset.tool = toolId;

      const costText =
        def.costType === 'free'
          ? 'Free'
          : `${def.costAmount} ${def.costType.charAt(0).toUpperCase() + def.costType.slice(1)}`;

      btn.innerHTML = `
        <div class="tool-top">
          <span class="tool-title">${def.label}</span>
          <span class="tool-cost ${def.costType === 'free' ? 'free' : ''}" data-cost-badge>${costText}</span>
        </div>
        <div class="tool-desc">${def.shortDesc}</div>
      `;

      btn.addEventListener('click', () => this.handleToolClick(toolId));
      this.actionBar.appendChild(btn);
    }
  }

  private renderState(snap: GameSnapshot): void {
    if (snap.screen === 'playing') {
      this.titleOverlay.classList.add('hud-hidden');
      this.summaryOverlay.classList.add('hud-hidden');
      this.topHud.classList.remove('hud-hidden');
      this.bottomHud.classList.remove('hud-hidden');
    }

    // Timeline readout
    this.yearText.textContent = `Year ${snap.year.toFixed(1)} / 50`;
    const def = STAGES[snap.stage];
    this.stagePill.textContent = def.shortName;

    const pct = yearToTimelinePercent(snap.year);
    this.timelineFill.style.width = `${pct.toFixed(2)}%`;
    this.timelinePlayhead.style.left = `${pct.toFixed(2)}%`;

    for (let i = 1; i <= 4; i++) {
      const seg = document.getElementById(`seg-${i}`);
      const lbl = document.getElementById(`lbl-${i}`);
      seg?.classList.toggle('active', i === snap.stage);
      seg?.classList.toggle('done', i < snap.stage);
      lbl?.classList.toggle('current', i === snap.stage);
    }

    // Speed & pause states
    this.btnPause.textContent = snap.paused ? '▶' : '⏸';
    this.btnPause.classList.toggle('active', snap.paused);
    for (const btn of this.speedButtons) {
      const s = Number(btn.dataset.speed);
      btn.classList.toggle('active', !snap.paused && snap.speed === s);
    }

    // Telemetry
    this.carbonText.textContent = `${snap.carbonSequestered.toFixed(1)} t`;
    this.valFlesh.textContent = String(snap.nutrients.flesh);
    this.valLipids.textContent = String(snap.nutrients.lipids);
    this.valSulfides.textContent = String(snap.nutrients.sulfides);
    this.valHealth.textContent = `${snap.ecosystemHealth}%`;

    // Action Bar
    if (this.renderedStageTools !== snap.stage) {
      this.rebuildActionBar(snap.stage);
    }

    const buttons = this.actionBar.querySelectorAll<HTMLButtonElement>('.tool-btn');
    for (const btn of buttons) {
      const toolId = btn.dataset.tool as ToolId;
      const toolDef = TOOLS[toolId];
      const cd = snap.cooldowns[toolId] || 0;
      const affordable =
        toolDef.costType === 'free' || snap.nutrients[toolDef.costType] >= toolDef.costAmount;

      btn.classList.toggle('selected', snap.selectedTool === toolId);
      btn.disabled = cd > 0.05 || !affordable;

      const badge = btn.querySelector('[data-cost-badge]');
      if (badge) {
        if (cd > 0.05) {
          badge.textContent = `${cd.toFixed(1)}s`;
        } else if (toolDef.costType === 'free') {
          badge.textContent = 'Free';
        } else {
          badge.textContent = `${toolDef.costAmount} ${toolDef.costType.charAt(0).toUpperCase() + toolDef.costType.slice(1)}`;
        }
      }
    }
  }

  private showSummary(snap: GameSnapshot): void {
    this.stageBanner.classList.remove('visible');
    this.summaryOverlay.classList.remove('hud-hidden');

    const avgStageScore =
      snap.reports.reduce((acc, r) => acc + r.score, 0) / Math.max(1, snap.reports.length);
    const grade =
      snap.carbonSequestered >= 34 && avgStageScore >= 78
        ? 'S'
        : snap.carbonSequestered >= 24 && avgStageScore >= 62
          ? 'A'
          : snap.carbonSequestered >= 15
            ? 'B'
            : 'C';

    const totalOrgs =
      snap.counts.hagfish + snap.counts.osedax + snap.counts.mats + snap.counts.tubeworms + snap.counts.corals;

    this.summaryGrade.textContent = grade;
    this.summaryCarbon.textContent = `${snap.carbonSequestered.toFixed(1)} tons CO₂e`;
    this.summarySubstat.textContent = `Ecosystem Health: ${snap.ecosystemHealth}% • ${totalOrgs} Colonies Established`;

    this.summaryStages.innerHTML = '';
    for (const r of snap.reports) {
      const card = document.createElement('div');
      card.className = 'summary-stage-card';
      const ratingClass = `rating-${r.rating.toLowerCase()}`;
      card.innerHTML = `
        <div class="summary-stage-top">
          <span class="summary-stage-name">${r.name}</span>
          <span class="rating-chip ${ratingClass}">${r.rating}</span>
        </div>
        <div class="summary-stage-detail">${r.detail}</div>
      `;
      this.summaryStages.appendChild(card);
    }
  }
}
