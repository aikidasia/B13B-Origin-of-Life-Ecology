import {
  AUDIT_COST,
  DESAL_BUILD_COSTS,
  DISTRICT_REPAIR_COST,
  GRAYWATER_COSTS,
  GRAYWATER_RECLAIM,
  PIPE_REPAIR_COST,
  SOLAR_EXPAND_COST,
  SOLAR_EXPAND_KW,
  SWITCH_CROP_COST,
  WEATHER_CONFIG,
} from '../config';
import type { AudioController } from '../audio';
import type { WatershedSim } from '../sim';
import type { MapNode, PipeEdge, SimSnapshot } from '../types';

export class HudController {
  private sim: WatershedSim;
  private audio: AudioController;
  private alertTimer: number | null = null;

  // Cached DOM refs
  private topBar = document.getElementById('top-bar')!;
  private midRow = document.getElementById('mid-row')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private endOverlay = document.getElementById('end-overlay')!;
  private alertBanner = document.getElementById('alert-banner')!;
  private hintPill = document.getElementById('hint-pill')!;

  private hudDay = document.getElementById('hud-day')!;
  private hudWeather = document.getElementById('hud-weather')!;
  private hudBudget = document.getElementById('hud-budget')!;
  private hudWorkforce = document.getElementById('hud-workforce')!;
  private hudEnergy = document.getElementById('hud-energy')!;

  private aquiferFill = document.getElementById('aquifer-fill')!;
  private hudAquiferPct = document.getElementById('hud-aquifer-pct')!;
  private hudNetBadge = document.getElementById('hud-net-badge')!;
  private hudRecharge = document.getElementById('hud-recharge')!;
  private hudExtract = document.getElementById('hud-extract')!;
  private hudResPct = document.getElementById('hud-res-pct')!;
  private hudResBar = document.getElementById('hud-res-bar')!;
  private hudDistrictsOk = document.getElementById('hud-districts-ok')!;
  private hudLeaksLoss = document.getElementById('hud-leaks-loss')!;

  private inspectorCard = document.getElementById('inspector-card')!;
  private inspType = document.getElementById('insp-type')!;
  private inspTitle = document.getElementById('insp-title')!;
  private inspStatus = document.getElementById('insp-status')!;
  private inspMetrics = document.getElementById('insp-metrics')!;
  private inspNote = document.getElementById('insp-note')!;
  private inspActions = document.getElementById('insp-actions')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btn1x = document.getElementById('btn-1x') as HTMLButtonElement;
  private btn2x = document.getElementById('btn-2x') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private btnCloseInsp = document.getElementById('insp-close') as HTMLButtonElement;
  private btnEndless = document.getElementById('btn-endless') as HTMLButtonElement;
  private btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endDesc = document.getElementById('end-desc')!;
  private endStats = document.getElementById('end-stats')!;

  constructor(sim: WatershedSim, audio: AudioController) {
    this.sim = sim;
    this.audio = audio;

    this.bindControls();

    this.sim.on('state', (snap) => this.render(snap));
    this.sim.on('alert', (payload) => this.showAlert(payload.text, payload.tone));
    this.sim.on('sfx', (name) => {
      switch (name) {
        case 'click': this.audio.playClick(); break;
        case 'repair': this.audio.playRepair(); break;
        case 'upgrade': this.audio.playUpgrade(); break;
        case 'audit': this.audio.playAudit(); break;
        case 'desal': this.audio.playDesal(); break;
        case 'alert': this.audio.playAlert(); break;
        case 'victory': this.audio.playVictory(); break;
        case 'gameover': this.audio.playGameOver(); break;
      }
    });

    this.updateMuteLabel();
    this.render(this.sim.getSnapshot());
  }

  private bindControls(): void {
    const startAction = () => {
      this.audio.unlockAndStartBgm();
      this.sim.start();
    };
    this.btnStart.addEventListener('click', startAction);

    // Allow tapping anywhere on title backdrop to start on mobile/desktop
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) startAction();
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.togglePause();
    });
    this.btn1x.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setSpeed(1);
    });
    this.btn2x.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setSpeed(2);
    });
    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });
    this.btnRestart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.reset('playing');
      this.showAlert('Watershed simulation restarted.', '');
    });
    this.btnCloseInsp.addEventListener('click', () => this.sim.select(null));
    this.btnEndless.addEventListener('click', () => this.sim.continueEndless());
    this.btnPlayAgain.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.reset('playing');
    });
  }

  updateMuteLabel(): void {
    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    this.btnMute.classList.toggle('active', muted);
  }

  private showAlert(text: string, tone: 'good' | 'warn' | 'danger' | ''): void {
    this.alertBanner.textContent = text;
    this.alertBanner.className = `alert-banner ${tone}`.trim();
    this.alertBanner.classList.remove('hidden');

    if (this.alertTimer !== null) {
      window.clearTimeout(this.alertTimer);
    }
    this.alertTimer = window.setTimeout(() => {
      this.alertBanner.classList.add('hidden');
      this.alertTimer = null;
    }, 4600);
  }

  render(snap: SimSnapshot): void {
    const isTitle = snap.screen === 'title';
    const isEnd = snap.screen === 'victory' || snap.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topBar.classList.toggle('hidden', isTitle);
    this.midRow.classList.toggle('hidden', isTitle);
    this.endOverlay.classList.toggle('hidden', !isEnd);

    if (isEnd) {
      this.renderEndModal(snap);
    }
    if (isTitle) return;

    // Top bar stats
    const seasonShort = snap.season.slice(0, 3).toUpperCase();
    const goalStr = snap.endless ? 'ENDLESS' : `/ ${snap.targetDays}`;
    this.hudDay.textContent = `Day ${snap.day} ${goalStr} · ${seasonShort}`;

    const wp = WEATHER_CONFIG[snap.weather];
    this.hudWeather.textContent = `${wp.label} (${snap.weatherDaysLeft}d)`;
    this.hudWeather.className = `weather-badge ${snap.weather === 'normal' ? '' : snap.weather}`.trim();

    this.hudBudget.textContent = `$${snap.budget}`;
    this.hudBudget.className = `stat-val ${snap.budget < 120 ? 'warn' : ''}`.trim();

    this.hudWorkforce.textContent = `${snap.workforceAvailable} / ${snap.workforceTotal}`;
    this.hudWorkforce.className = `stat-val ${snap.workforceTotal < 10 ? 'danger' : ''}`.trim();

    this.hudEnergy.textContent = `${snap.energyUsed} / ${snap.energyCapacity} kW`;
    this.hudEnergy.className = `stat-val ${snap.energyUsed >= snap.energyCapacity ? 'warn' : ''}`.trim();

    // Speed buttons
    this.btnPause.classList.toggle('active', snap.speed === 0);
    this.btn1x.classList.toggle('active', snap.speed === 1);
    this.btn2x.classList.toggle('active', snap.speed === 2);

    // Aquifer & Reservoir Hydrological Panel
    this.aquiferFill.style.height = `${Math.max(2, Math.min(100, snap.aquiferPct))}%`;
    this.aquiferFill.classList.toggle('critical', snap.aquiferPct < 25);
    this.hudAquiferPct.textContent = `${snap.aquiferPct.toFixed(1)}%`;

    const netPrefix = snap.netAquiferRate >= 0 ? '+' : '';
    this.hudNetBadge.textContent = `${netPrefix}${snap.netAquiferRate} ML/d`;
    this.hudNetBadge.style.color = snap.netAquiferRate >= 0 ? '#138A63' : '#C9302C';

    this.hudRecharge.textContent = `+${snap.rechargeRate} ML/d`;
    this.hudExtract.textContent = `-${snap.extractionRate} ML/d`;

    this.hudResPct.textContent = `${snap.reservoirPct}% (-${snap.evaporationRate} evap)`;
    this.hudResBar.style.width = `${Math.max(0, Math.min(100, snap.reservoirPct))}%`;
    this.hudResBar.className = `bar-fill ${snap.reservoirPct < 20 ? 'danger' : snap.reservoirPct < 45 ? 'warn' : ''}`.trim();

    this.hudDistrictsOk.textContent = `Districts Online: ${snap.districtsOnline}/${snap.districtsTotal}`;
    this.hudLeaksLoss.textContent = `Leaks: ${snap.totalLeakLoss.toFixed(1)} ML/d`;

    // Selection Inspector vs bottom hint
    if (!snap.selection) {
      this.inspectorCard.classList.add('hidden');
      this.hintPill.classList.remove('hidden');
    } else {
      this.inspectorCard.classList.remove('hidden');
      this.hintPill.classList.add('hidden');
      if (snap.selection.kind === 'node') {
        const node = snap.nodes.find((n) => n.id === snap.selection?.id);
        if (node) this.renderNodeInspector(node, snap);
      } else {
        const pipe = snap.pipes.find((p) => p.id === snap.selection?.id);
        if (pipe) this.renderPipeInspector(pipe, snap);
      }
    }
  }

  private renderNodeInspector(node: MapNode, snap: SimSnapshot): void {
    this.inspTitle.textContent = node.name;
    this.inspActions.innerHTML = '';

    if (node.kind === 'district') {
      this.inspType.textContent = 'URBAN DISTRICT';
      const status = node.panicked ? 'DAY ZERO PANIC' : node.supplyRatio < 0.6 ? 'WATER STRESS' : 'STABLE';
      this.inspStatus.textContent = status;
      this.inspStatus.className = `insp-status ${node.panicked ? 'danger' : node.supplyRatio < 0.6 ? 'warn' : 'good'}`;

      const reclaimPct = Math.round((GRAYWATER_RECLAIM[node.graywaterLevel] ?? 0) * 100);
      const dailyTax = Math.round(node.population * node.taxPerPop * (node.panicked ? 0.35 : 0.5 + 0.5 * node.supplyRatio));

      this.inspMetrics.innerHTML = `
        <div class="metric-cell"><div class="m-lbl">Water Supply</div><div class="m-val">${Math.round(node.supplyRatio * 100)}%</div></div>
        <div class="metric-cell"><div class="m-lbl">Pipe Health</div><div class="m-val">${Math.round(node.pipeHealth)}%</div></div>
        <div class="metric-cell"><div class="m-lbl">Workforce / Tax</div><div class="m-val">${Math.round(node.population)} · $${dailyTax}/d</div></div>
        <div class="metric-cell"><div class="m-lbl">Graywater Loop</div><div class="m-val">Lv.${node.graywaterLevel} (${reclaimPct}%)</div></div>
      `;

      this.inspNote.className = `insp-note ${node.panicked ? 'danger' : ''}`.trim();
      this.inspNote.textContent = node.panicked
        ? 'Public panic! Citizens are leaving and abandoned mains are cracking nearby pipes. Repair mains and restore supply immediately.'
        : 'Graywater recycling reclaims household water before it leaves the district, permanently lowering aquifer draw.';

      // Repair mains button
      const needsRepair = node.pipeHealth < 98;
      this.addActionBtn(
        needsRepair ? 'Repair District Mains' : 'District Mains Intact',
        needsRepair ? `$${DISTRICT_REPAIR_COST} · 1 Crew` : '100%',
        'amber',
        !needsRepair || snap.budget < DISTRICT_REPAIR_COST || snap.workforceAvailable < 1,
        () => this.sim.repairDistrictMains(node.id)
      );

      // Graywater button
      if (node.graywaterLevel < 3) {
        const nextLv = node.graywaterLevel + 1;
        const cost = GRAYWATER_COSTS[nextLv] ?? 440;
        const nextPct = Math.round((GRAYWATER_RECLAIM[nextLv] ?? 0) * 100);
        this.addActionBtn(
          node.graywaterLevel === 0 ? `Build Graywater Plant (${nextPct}%)` : `Upgrade Graywater Lv.${nextLv} (${nextPct}%)`,
          `$${cost}`,
          '',
          snap.budget < cost,
          () => this.sim.upgradeGraywater(node.id)
        );
      } else {
        this.addActionBtn('Graywater Recycling Maxed', '55% Reclaim', 'emerald', true, () => {});
      }
    } else if (node.kind === 'agri') {
      this.inspType.textContent = 'AGRICULTURAL / GOODS ZONE';
      const status = !node.audited ? 'UNAUDITED' : node.efficient ? 'WATER-WISE' : 'HIGH VIRTUAL WATER';
      this.inspStatus.textContent = status;
      this.inspStatus.className = `insp-status ${!node.audited ? 'warn' : node.efficient ? 'good' : 'danger'}`;

      const waterVal = !node.audited ? '??? (Hidden)' : `${node.efficient ? node.efficientWater : node.hiddenVirtualWater} ML/d`;
      const revVal = `$${node.efficient ? node.efficientRevenue : node.exportRevenue}/d`;

      this.inspMetrics.innerHTML = `
        <div class="metric-cell"><div class="m-lbl">Virtual Water</div><div class="m-val">${waterVal}</div></div>
        <div class="metric-cell"><div class="m-lbl">Export Revenue</div><div class="m-val">${revVal}</div></div>
        <div class="metric-cell" style="grid-column:span 2"><div class="m-lbl">Current Production</div><div class="m-val">${node.audited ? (node.efficient ? node.efficientLabel : node.cropLabel) : 'Export Commodity (Audit Required)'}</div></div>
      `;

      this.inspNote.className = `insp-note ${node.audited && !node.efficient ? 'danger' : ''}`.trim();
      this.inspNote.textContent = !node.audited
        ? 'Export crops and textiles often embed massive hidden "virtual water" pumped straight from underground aquifers. Audit to reveal true usage.'
        : !node.efficient
        ? `Switching to ${node.efficientLabel} cuts aquifer draw from ${node.hiddenVirtualWater} to ${node.efficientWater} ML/d (-${node.hiddenVirtualWater - node.efficientWater} ML/d), trading $${node.exportRevenue - node.efficientRevenue}/d in export tax.`
        : `Water-efficient ${node.efficientLabel} is actively preserving ${node.hiddenVirtualWater - node.efficientWater} ML/day of aquifer water.`;

      if (!node.audited) {
        this.addActionBtn(
          'Run Virtual Water Audit',
          `$${AUDIT_COST} · 1 Crew`,
          'amber',
          snap.budget < AUDIT_COST || snap.workforceAvailable < 1,
          () => this.sim.auditAgriZone(node.id)
        );
      } else if (!node.efficient) {
        this.addActionBtn(
          `Switch to ${node.efficientLabel}`,
          `$${SWITCH_CROP_COST}`,
          'emerald',
          snap.budget < SWITCH_CROP_COST,
          () => this.sim.switchAgriEfficient(node.id)
        );
      } else {
        this.addActionBtn('Water-Wise Yield Active', 'Optimized', 'emerald', true, () => {});
      }
    } else if (node.kind === 'desal') {
      this.inspType.textContent = 'COASTAL SOLAR DESALINATION';
      const status = node.desalLevel === 0 ? 'UNBUILT SITE' : node.desalActive ? 'ONLINE' : 'STANDBY';
      this.inspStatus.textContent = status;
      this.inspStatus.className = `insp-status ${node.desalActive ? 'good' : ''}`;

      const outMl = node.desalLevel * node.desalOutputPerLevel;
      const kwUse = node.desalLevel * node.desalEnergyPerLevel;

      this.inspMetrics.innerHTML = `
        <div class="metric-cell"><div class="m-lbl">Freshwater Output</div><div class="m-val">+${outMl} ML/d</div></div>
        <div class="metric-cell"><div class="m-lbl">Power Draw</div><div class="m-val">${kwUse} kW</div></div>
        <div class="metric-cell"><div class="m-lbl">Plant Tier</div><div class="m-val">Lv.${node.desalLevel} / 2</div></div>
        <div class="metric-cell"><div class="m-lbl">Grid Free</div><div class="m-val">${Math.max(0, snap.energyCapacity - snap.energyUsed)} kW</div></div>
      `;

      this.inspNote.className = 'insp-note';
      this.inspNote.textContent =
        'Solar desalination converts seawater into freshwater without draining the aquifer, but is strictly capped by your regional solar kW budget.';

      if (node.desalLevel > 0) {
        this.addActionBtn(
          node.desalActive ? 'Pause Desalination Unit' : `Activate Desalination (${kwUse} kW)`,
          node.desalActive ? 'Turn OFF' : 'Turn ON',
          node.desalActive ? 'secondary' : 'emerald',
          false,
          () => this.sim.toggleDesal(node.id)
        );
      }

      if (node.desalLevel < 2) {
        const nextLv = node.desalLevel + 1;
        const cost = DESAL_BUILD_COSTS[nextLv] ?? 360;
        this.addActionBtn(
          node.desalLevel === 0 ? 'Build Solar Desalination' : 'Upgrade to Tier 2 (+16 ML/d)',
          `$${cost}`,
          '',
          snap.budget < cost,
          () => this.sim.buildOrUpgradeDesal(node.id)
        );
      }

      this.addActionBtn(
        `Expand Solar Grid (+${SOLAR_EXPAND_KW} kW)`,
        `$${SOLAR_EXPAND_COST}`,
        'secondary',
        snap.budget < SOLAR_EXPAND_COST,
        () => this.sim.expandSolarGrid()
      );
    } else if (node.kind === 'reservoir') {
      this.inspType.textContent = 'SURFACE RESERVOIR & DAM';
      this.inspStatus.textContent = snap.reservoirPct < 25 ? 'LOW STORAGE' : 'SUPPLYING';
      this.inspStatus.className = `insp-status ${snap.reservoirPct < 25 ? 'warn' : 'good'}`;

      this.inspMetrics.innerHTML = `
        <div class="metric-cell"><div class="m-lbl">Storage Level</div><div class="m-val">${snap.reservoirPct}% (${snap.reservoir} ML)</div></div>
        <div class="metric-cell"><div class="m-lbl">Evaporation</div><div class="m-val">-${snap.evaporationRate} ML/d</div></div>
      `;

      this.inspNote.className = 'insp-note';
      this.inspNote.textContent =
        'Surface reservoirs buffer the underground aquifer, but lose water rapidly to surface evaporation during Dry Spells and Heatwaves.';

      this.addActionBtn(
        `Expand Regional Solar Grid (+${SOLAR_EXPAND_KW} kW)`,
        `$${SOLAR_EXPAND_COST}`,
        'secondary',
        snap.budget < SOLAR_EXPAND_COST,
        () => this.sim.expandSolarGrid()
      );
    }
  }

  private renderPipeInspector(pipe: PipeEdge, snap: SimSnapshot): void {
    const a = snap.nodes.find((n) => n.id === pipe.from);
    const b = snap.nodes.find((n) => n.id === pipe.to);
    this.inspType.textContent = 'WATER MAIN SEGMENT';
    this.inspTitle.textContent = `${a?.name ?? pipe.from} → ${b?.name ?? pipe.to}`;

    const isRepairing = pipe.repairingTimer > 0;
    const status = isRepairing ? 'REPAIRING...' : pipe.health < 45 ? 'SEVERE LEAK' : pipe.health < 75 ? 'LEAKING' : 'INTACT';
    this.inspStatus.textContent = status;
    this.inspStatus.className = `insp-status ${isRepairing ? 'good' : pipe.health < 45 ? 'danger' : pipe.health < 75 ? 'warn' : 'good'}`;

    this.inspMetrics.innerHTML = `
      <div class="metric-cell"><div class="m-lbl">Pipe Integrity</div><div class="m-val">${Math.round(pipe.health)}%</div></div>
      <div class="metric-cell"><div class="m-lbl">Water Loss</div><div class="m-val">-${pipe.leakRate.toFixed(1)} ML/d</div></div>
    `;

    this.inspNote.className = `insp-note ${pipe.health < 45 ? 'danger' : ''}`.trim();
    this.inspNote.textContent =
      'Old water mains crack faster under heatwave thermal stress and when connected districts fall into Day Zero panic. Patch leaks early to save aquifer reserves.';

    this.inspActions.innerHTML = '';
    const needsRepair = pipe.health < 98 && !isRepairing;
    this.addActionBtn(
      isRepairing ? 'Repair Crew On Site...' : needsRepair ? 'Dispatch Pipe Repair Crew' : 'Pipe Segment Intact',
      needsRepair ? `$${PIPE_REPAIR_COST} · 2 Crew` : isRepairing ? 'Working' : '100%',
      'amber',
      !needsRepair || snap.budget < PIPE_REPAIR_COST || snap.workforceAvailable < 2,
      () => this.sim.repairPipe(pipe.id)
    );
  }

  private addActionBtn(
    label: string,
    costText: string,
    variant: '' | 'secondary' | 'amber' | 'emerald',
    disabled: boolean,
    onClick: () => void
  ): void {
    const btn = document.createElement('button');
    btn.className = `action-btn ${variant}`.trim();
    btn.disabled = disabled;
    btn.innerHTML = `<span>${label}</span><span class="action-cost">${costText}</span>`;
    btn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      onClick();
    });
    this.inspActions.appendChild(btn);
  }

  private renderEndModal(snap: SimSnapshot): void {
    const won = snap.screen === 'victory';
    this.endKicker.textContent = won ? '4-Season Watershed Milestone' : 'Regional Hydrological Collapse';
    this.endTitle.textContent = won ? 'DAY ZERO AVERTED' : 'DAY ZERO REACHED';
    this.endDesc.textContent = won
      ? `You guided the watershed through all ${snap.targetDays} days across four seasons while sustaining the ancient underground aquifer at ${snap.aquiferPct.toFixed(1)}%.`
      : snap.lossReason;

    this.endStats.innerHTML = `
      <div class="metric-cell"><div class="m-lbl">Days Survived</div><div class="m-val">${snap.day}</div></div>
      <div class="metric-cell"><div class="m-lbl">Final Aquifer</div><div class="m-val">${snap.aquiferPct.toFixed(1)}%</div></div>
      <div class="metric-cell"><div class="m-lbl">Virtual Water Saved</div><div class="m-val">${snap.stats.virtualWaterSavedTotal} ML</div></div>
      <div class="metric-cell"><div class="m-lbl">Leaks Repaired</div><div class="m-val">${snap.stats.leaksRepaired}</div></div>
    `;

    this.btnEndless.classList.toggle('hidden', !won);
  }
}
