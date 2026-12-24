import { LevelConfig, SimState, ToolMode } from './types';

export interface UiHandlers {
  onStart: () => void;
  onSelectTool: (tool: ToolMode) => void;
  onReset: () => void;
  onToggleMute: () => void;
  onNextLevel: () => void;
  onReplayLevel: () => void;
}

export class HudController {
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private resultOverlay = document.getElementById('result-overlay')!;

  private caseBadge = document.getElementById('hud-case-badge')!;
  private caseTitle = document.getElementById('hud-case-title')!;
  private caseSub = document.getElementById('hud-case-sub')!;

  private eqQc = document.getElementById('eq-qc')!;
  private eqW = document.getElementById('eq-w')!;
  private eqQh = document.getElementById('eq-qh')!;
  private hudTemp = document.getElementById('hud-temp')!;
  private hudTarget = document.getElementById('hud-target')!;

  private btnRotate = document.getElementById('tool-rotate')!;
  private btnShield = document.getElementById('tool-shield')!;
  private btnWeld = document.getElementById('tool-weld')!;
  private countShield = document.getElementById('count-shield')!;
  private countCoolant = document.getElementById('count-coolant')!;

  private stabLabel = document.getElementById('stab-label')!;
  private stabPct = document.getElementById('stab-pct')!;
  private stabFill = document.getElementById('stab-fill')!;
  private hudHint = document.getElementById('hud-hint')!;

  private btnMute = document.getElementById('btn-mute')!;
  private btnReset = document.getElementById('btn-reset')!;
  private btnStart = document.getElementById('btn-start')!;

  private resImg = document.getElementById('result-img') as HTMLImageElement;
  private resKicker = document.getElementById('result-kicker')!;
  private resTitle = document.getElementById('result-title')!;
  private resFinding = document.getElementById('result-finding')!;
  private resTemp = document.getElementById('res-temp')!;
  private resNet = document.getElementById('res-net')!;
  private resScore = document.getElementById('res-score')!;
  private btnResPrimary = document.getElementById('btn-result-primary')!;
  private btnResSecondary = document.getElementById('btn-result-secondary')!;

  private resultAction: 'next' | 'retry' | 'restart_all' = 'next';

  constructor(private handlers: UiHandlers) {
    this.btnStart.addEventListener('click', () => this.handlers.onStart());
    this.btnReset.addEventListener('click', () => this.handlers.onReset());
    this.btnMute.addEventListener('click', () => this.handlers.onToggleMute());

    this.btnRotate.addEventListener('click', () => this.handlers.onSelectTool('ROTATE'));
    this.btnShield.addEventListener('click', () => this.handlers.onSelectTool('SHIELD'));
    this.btnWeld.addEventListener('click', () => this.handlers.onSelectTool('WELD'));

    this.btnResPrimary.addEventListener('click', () => {
      if (this.resultAction === 'retry') {
        this.handlers.onReplayLevel();
      } else {
        this.handlers.onNextLevel();
      }
    });
    this.btnResSecondary.addEventListener('click', () => this.handlers.onReplayLevel());
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.resultOverlay.classList.add('hidden');
    this.hudTop.classList.remove('visible');
    this.hudBottom.classList.remove('visible');
  }

  public showGameplay(level: LevelConfig): void {
    this.titleOverlay.classList.add('hidden');
    this.resultOverlay.classList.add('hidden');
    this.hudTop.classList.add('visible');
    this.hudBottom.classList.add('visible');

    this.caseBadge.textContent = level.code;
    this.caseTitle.textContent = level.title;
    this.caseSub.textContent = level.subtitle;
    this.hudTarget.textContent = `→ ${level.targetTemp.toFixed(1)}°C`;
    this.hudHint.textContent = level.hint;
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  public sync(state: SimState, level: LevelConfig, anyDanger: boolean): void {
    const qc = state.qCoolActive > 0 ? state.qCoolActive : level.qCool;
    const w = state.workActive > 0 ? state.workActive : level.work;
    const qh = state.qHotActive > 0 ? state.qHotActive : level.qHot;

    this.eqQc.textContent = `Qc ${qc}J`;
    this.eqW.textContent = `W ${w}J`;
    this.eqQh.textContent = `Qh ${qh}J`;
    this.hudTemp.textContent = `${state.roomTemp.toFixed(1)}°C`;

    if (state.roomTemp > level.startTemp + 0.5) {
      this.hudTemp.style.color = '#ff7043';
    } else if (state.roomTemp < level.startTemp - 0.5) {
      this.hudTemp.style.color = '#00e5ff';
    } else {
      this.hudTemp.style.color = '#ffffff';
    }

    this.countShield.textContent = String(state.shieldsLeft);
    this.countCoolant.textContent = String(state.coolantCount);

    this.btnRotate.classList.toggle('active', state.tool === 'ROTATE');
    this.btnShield.classList.toggle('active', state.tool === 'SHIELD');
    this.btnWeld.classList.toggle('active', state.tool === 'WELD');

    const pct = Math.round(state.stabilizePct);
    this.stabPct.textContent = `${pct}%`;
    this.stabFill.style.width = `${pct}%`;

    if (anyDanger) {
      this.stabLabel.textContent = '⚠ SHIELD FRAGILE ZONE!';
      this.stabLabel.style.color = '#ff7043';
    } else if (state.activeLeaks > 0) {
      this.stabLabel.textContent = '⚠ WELD STEAM LEAK!';
      this.stabLabel.style.color = '#ffb300';
    } else if (state.circuitConnected) {
      this.stabLabel.textContent = 'STABILIZING CYCLE...';
      this.stabLabel.style.color = '#7ee787';
    } else {
      this.stabLabel.textContent = 'ROUTE HEAT CIRCUIT';
      this.stabLabel.style.color = '#a8cce8';
    }
  }

  public showLevelComplete(level: LevelConfig, state: SimState, isFinal: boolean): void {
    this.resultOverlay.classList.remove('hidden');
    this.resImg.src = isFinal
      ? 'assets/sprites/detective_badge.png'
      : 'assets/sprites/fridge_unit.png';
    this.resKicker.textContent = isFinal ? 'ALL CASES SOLVED' : `${level.code} SOLVED`;
    this.resKicker.style.color = '#7ee787';
    this.resTitle.textContent = level.findingTitle;
    this.resFinding.className = 'finding-box';
    this.resFinding.textContent = level.findingText;

    this.resTemp.textContent = `${level.startTemp.toFixed(1)}° → ${level.targetTemp.toFixed(1)}°C`;
    const sign = state.netIndoorHeat > 0 ? '+' : '';
    this.resNet.textContent = `${sign}${state.netIndoorHeat} J/s`;
    this.resScore.textContent = String(state.score);

    this.resultAction = isFinal ? 'restart_all' : 'next';
    this.btnResPrimary.textContent = isFinal ? 'Play Again (Case 1)' : 'Next Case →';
    this.btnResSecondary.textContent = 'Replay Case';
  }

  public showOverheat(level: LevelConfig, state: SimState, reason: string): void {
    this.resultOverlay.classList.remove('hidden');
    this.resImg.src = 'assets/sprites/thermal_shield.png';
    this.resKicker.textContent = 'THERMAL OVERLOAD';
    this.resKicker.style.color = '#ff7043';
    this.resTitle.textContent = 'Fragile Zone Overheated';
    this.resFinding.className = 'finding-box warn';
    this.resFinding.textContent = reason;

    this.resTemp.textContent = `${state.roomTemp.toFixed(1)}°C`;
    this.resNet.textContent = `${state.activeLeaks} Leak(s)`;
    this.resScore.textContent = String(state.score);

    this.resultAction = 'retry';
    this.btnResPrimary.textContent = 'Retry Case ↺';
    this.btnResSecondary.textContent = 'Reset';
  }
}
