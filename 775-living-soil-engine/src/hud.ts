import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { DEFAULT_SAVE, EVENTS, TOOL_ORDER, TOOLS } from './config';
import { EcosystemSimulation } from './simulation';
import { SoundController } from './audio';
import { SaveRecord, ScienceInsight, ToolId } from './types';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export class HudController {
  private sim: EcosystemSimulation;
  private sound: SoundController;
  private saveRecord: SaveRecord = { ...DEFAULT_SAVE };

  private topHud = document.getElementById('top-hud')!;
  private bottomHud = document.getElementById('bottom-hud')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private victoryModal = document.getElementById('victory-modal')!;
  private gameoverModal = document.getElementById('gameover-modal')!;
  private guideModal = document.getElementById('guide-modal')!;

  private valHealth = document.getElementById('val-health')!;
  private barHealth = document.getElementById('bar-health')!;
  private valWood = document.getElementById('val-wood')!;
  private valCarbon = document.getElementById('val-carbon')!;
  private valTopsoil = document.getElementById('val-topsoil')!;
  private pillTopsoil = document.getElementById('pill-topsoil')!;
  private valEnergy = document.getElementById('val-energy')!;

  private eventBanner = document.getElementById('event-banner')!;
  private eventIcon = document.getElementById('event-icon')!;
  private eventTitle = document.getElementById('event-title')!;
  private eventHint = document.getElementById('event-hint')!;
  private eventTimerFill = document.getElementById('event-timer-fill')!;

  private scienceToast = document.getElementById('science-toast')!;
  private toolTooltip = document.getElementById('tool-tooltip')!;
  private titleBestRecord = document.getElementById('title-best-record')!;

  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnSandbox = document.getElementById('btn-sandbox') as HTMLButtonElement;
  private btnWinRestart = document.getElementById('btn-win-restart') as HTMLButtonElement;
  private btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;
  private btnGuideClose = document.getElementById('btn-guide-close') as HTMLButtonElement;

  private toastTimeout: number | null = null;
  private unsubAutoSave?: () => void;

  constructor(sim: EcosystemSimulation, sound: SoundController) {
    this.sim = sim;
    this.sound = sound;
    this.bindDomEvents();
    this.bindSimEvents();
    void this.hydrateSave();
    this.syncUI();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<SaveRecord>('living_soil_records', DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.saveRecord = {
          ...DEFAULT_SAVE,
          ...loaded,
          bestSoilHealthPct: Number.isFinite(loaded.bestSoilHealthPct) ? loaded.bestSoilHealthPct : 0,
          maxWoodMassKg: Number.isFinite(loaded.maxWoodMassKg) ? loaded.maxWoodMassKg : 0,
          restorationsCompleted: Number.isFinite(loaded.restorationsCompleted) ? loaded.restorationsCompleted : 0,
        };
      }
      this.renderBestRecord();
    } catch {
      // Ignore storage errors
    }

    this.unsubAutoSave = registerAutoSave(
      () => {
        this.updateRecordsFromCurrentRun(false);
        return { living_soil_records: this.saveRecord };
      },
      { intervalMs: 12000 }
    );
  }

  private updateRecordsFromCurrentRun(won: boolean): void {
    const snap = this.sim.getSnapshot();
    this.saveRecord.bestSoilHealthPct = Math.max(
      this.saveRecord.bestSoilHealthPct,
      snap.peakSoilHealthPct
    );
    this.saveRecord.maxWoodMassKg = Math.max(
      this.saveRecord.maxWoodMassKg,
      snap.woodMassKg
    );
    if (won) {
      this.saveRecord.restorationsCompleted += 1;
      if (
        this.saveRecord.fastestWinSec === null ||
        snap.elapsedSec < this.saveRecord.fastestWinSec
      ) {
        this.saveRecord.fastestWinSec = Math.round(snap.elapsedSec);
      }
    }
  }

  private renderBestRecord(): void {
    if (this.saveRecord.bestSoilHealthPct > 15 || this.saveRecord.restorationsCompleted > 0) {
      const parts = [
        `Best Living Soil: ${this.saveRecord.bestSoilHealthPct}%`,
        `Max Wood: ${this.saveRecord.maxWoodMassKg} kg`,
      ];
      if (this.saveRecord.fastestWinSec !== null) {
        parts.push(`Fastest Restore: ${formatTime(this.saveRecord.fastestWinSec)}`);
      }
      this.titleBestRecord.textContent = parts.join('  •  ');
      this.titleBestRecord.classList.remove('hidden');
    }
  }

  private bindDomEvents(): void {
    const startAction = () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.sim.startNewRun();
      this.syncUI();
    };

    this.btnStart.addEventListener('click', startAction);

    this.btnSandbox.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.enterSandbox();
      this.syncUI();
    });

    this.btnWinRestart.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.startNewRun();
      this.syncUI();
    });

    this.btnRetry.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.startNewRun();
      this.syncUI();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.btnMute.textContent = muted ? '🔇' : '🔊';
    });

    this.btnGuide.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.paused = true;
      this.guideModal.classList.remove('hidden');
    });

    this.btnGuideClose.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.paused = false;
      this.guideModal.classList.add('hidden');
    });

    // Tool buttons
    for (const toolId of TOOL_ORDER) {
      const btn = document.getElementById(`tool-${toolId}`) as HTMLButtonElement | null;
      if (!btn) continue;
      btn.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        const ok = this.sim.applyTool(toolId);
        if (ok) {
          this.sound.playTool(toolId);
        } else {
          this.sound.playClick();
        }
        this.toolTooltip.textContent = TOOLS[toolId].tooltip;
        this.syncUI();
      });
      btn.addEventListener('mouseenter', () => {
        this.toolTooltip.textContent = TOOLS[toolId].tooltip;
      });
    }

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (this.sim.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        startAction();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? '🔇' : '🔊';
        return;
      }
      if (e.key === '?' || e.key === 'h' || e.key === 'H') {
        if (this.sim.screen === 'playing') {
          this.sim.paused = !this.sim.paused;
          this.guideModal.classList.toggle('hidden', !this.sim.paused);
        }
        return;
      }
      if (e.key === 'Escape' && !this.guideModal.classList.contains('hidden')) {
        this.sim.paused = false;
        this.guideModal.classList.add('hidden');
        return;
      }
      if (this.sim.screen === 'playing' && !this.sim.paused) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < TOOL_ORDER.length) {
          const toolId = TOOL_ORDER[idx];
          this.sound.unlockAndStartBgm();
          if (this.sim.applyTool(toolId)) {
            this.sound.playTool(toolId);
            this.toolTooltip.textContent = TOOLS[toolId].tooltip;
            this.syncUI();
          }
        }
      }
    });
  }

  private bindSimEvents(): void {
    this.sim.on('insightUnlocked', (insight: ScienceInsight) => {
      this.showScienceToast(insight.title, insight.body);
    });

    this.sim.on('milestone', () => {
      this.sound.playMilestone();
    });

    this.sim.on('eventWarning', () => {
      this.sound.playEventAlert();
    });

    this.sim.on('victory', (snap) => {
      this.sound.playMilestone();
      this.updateRecordsFromCurrentRun(true);
      void saveState('living_soil_records', this.saveRecord);
      document.getElementById('win-wood')!.textContent = `${snap.woodMassKg} kg`;
      document.getElementById('win-carbon')!.textContent = `${snap.soilCarbonPct.toFixed(1)}%`;
      document.getElementById('win-topsoil')!.textContent = `${snap.topsoilDepthCm.toFixed(1)} cm`;
      document.getElementById('win-time')!.textContent = formatTime(snap.elapsedSec);
      this.syncUI();
    });

    this.sim.on('gameover', (snap) => {
      this.sound.playEventAlert();
      this.updateRecordsFromCurrentRun(false);
      void saveState('living_soil_records', this.saveRecord);
      document.getElementById('gameover-title')!.textContent =
        snap.topsoilDepthCm <= 0.1 ? 'Topsoil Eroded' : 'Tree Vitality Lost';
      document.getElementById('gameover-reason')!.textContent = snap.gameoverReason;
      document.getElementById('lose-health')!.textContent = `${snap.peakSoilHealthPct}%`;
      document.getElementById('lose-wood')!.textContent = `${snap.woodMassKg} kg`;
      this.syncUI();
    });
  }

  private showScienceToast(title: string, body: string): void {
    this.scienceToast.innerHTML = `<strong>${title}:</strong> ${body}`;
    this.scienceToast.classList.remove('hidden');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.scienceToast.classList.add('hidden');
    }, 6200);
  }

  public syncUI(): void {
    const snap = this.sim.getSnapshot();
    const isPlaying = snap.screen === 'playing';

    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    this.victoryModal.classList.toggle('hidden', snap.screen !== 'victory');
    this.gameoverModal.classList.toggle('hidden', snap.screen !== 'gameover');
    this.topHud.classList.toggle('hidden', !isPlaying);
    this.bottomHud.classList.toggle('hidden', !isPlaying);

    this.btnMute.textContent = this.sound.isMuted() ? '🔇' : '🔊';

    if (!isPlaying) {
      this.eventBanner.classList.add('hidden');
      this.renderBestRecord();
      return;
    }

    // Update top HUD metrics
    this.valHealth.textContent = `${snap.soilHealthPct}%`;
    this.barHealth.style.width = `${Math.max(4, snap.soilHealthPct)}%`;
    this.valWood.textContent = `${snap.woodMassKg} kg`;
    this.valCarbon.textContent = `${snap.soilCarbonPct.toFixed(1)}%`;
    this.valTopsoil.textContent = `${snap.topsoilDepthCm.toFixed(1)} cm`;
    this.valEnergy.textContent = `${snap.bioEnergy}`;

    this.pillTopsoil.classList.toggle('danger-pulse', snap.topsoilDepthCm < 5.5 || snap.erosionRate > 0.35);

    // Update event banner
    const ev = snap.activeEvent;
    if (ev) {
      const cfg = EVENTS[ev.type];
      this.eventBanner.classList.remove('hidden', 'event-monsoon', 'event-blight', 'event-drought');
      this.eventBanner.classList.add(`event-${ev.type}`);
      this.eventIcon.textContent = cfg.icon;
      this.eventTitle.textContent =
        ev.phase === 'warning'
          ? `${cfg.name} Incoming (${Math.ceil(ev.remainingSec)}s)`
          : `${cfg.name} Active (${Math.ceil(ev.remainingSec)}s)`;
      this.eventHint.textContent = ev.phase === 'warning' ? cfg.warningHint : cfg.activeHint;
      const pct = Math.max(0, Math.min(100, (ev.remainingSec / ev.totalSec) * 100));
      this.eventTimerFill.style.width = `${pct}%`;
    } else {
      this.eventBanner.classList.add('hidden');
    }

    // Update toolbar buttons
    const recTools = ev ? EVENTS[ev.type].recommendedTools : [];
    for (const toolId of TOOL_ORDER) {
      const btn = document.getElementById(`tool-${toolId}`) as HTMLButtonElement | null;
      const costEl = document.getElementById(`cost-${toolId}`);
      const lvlEl = document.getElementById(`lvl-${toolId}`);
      if (!btn || !costEl || !lvlEl) continue;

      const lvl = this.sim.getToolLevel(toolId);
      const cost = this.sim.getToolCost(toolId);
      const cfg = TOOLS[toolId];
      const maxed = lvl >= cfg.maxLevel && toolId !== 'mulch' && toolId !== 'microbes';
      const affordable = this.sim.canAfford(toolId);

      costEl.textContent = maxed ? 'MAX' : `${cost}☀️`;
      lvlEl.textContent = toolId === 'worms' ? `${lvl}` : `Lv ${lvl}`;
      btn.classList.toggle('cannot-afford', !affordable);
      btn.classList.toggle('recommended', recTools.includes(toolId) && affordable);
      btn.disabled = maxed;
    }
  }

  public dispose(): void {
    this.unsubAutoSave?.();
  }
}
