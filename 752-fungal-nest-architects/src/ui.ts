import type { ColonySimulation } from './simulation';
import type { CasteId, Chamber, ToolMode } from './types';

export interface UiCallbacks {
  onStart: () => void;
  onRetry: () => void;
  onContinueEndless: () => void;
  onAllocateCaste: (caste: CasteId, delta: number) => void;
  onSelectTool: (tool: ToolMode) => void;
  onToggleSpeed: () => void;
  onToggleMute: () => void;
  onCloseInspector: () => void;
  onDigShaftForSelected: () => void;
}

export class NestUi {
  private topBar = document.getElementById('top-bar')!;
  private bottomDock = document.getElementById('bottom-dock')!;
  private titleModal = document.getElementById('title-modal')!;
  private endModal = document.getElementById('end-modal')!;
  private inspectorCard = document.getElementById('inspector-card')!;
  private toastArea = document.getElementById('toast-area')!;

  private hudAnts = document.getElementById('hud-ants')!;
  private hudGardens = document.getElementById('hud-gardens')!;
  private hudBiomass = document.getElementById('hud-biomass')!;
  private hudCo2 = document.getElementById('hud-co2')!;
  private hudMold = document.getElementById('hud-mold')!;

  private cntCutters = document.getElementById('cnt-cutters')!;
  private cntGuards = document.getElementById('cnt-guards')!;
  private cntGardeners = document.getElementById('cnt-gardeners')!;
  private cntTrash = document.getElementById('cnt-trash')!;

  private btnSpeed = document.getElementById('btn-speed')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnStart = document.getElementById('btn-start')!;
  private btnRetry = document.getElementById('btn-retry')!;
  private btnContinue = document.getElementById('btn-continue')!;

  private inspName = document.getElementById('insp-name')!;
  private inspBody = document.getElementById('insp-body')!;
  private inspClose = document.getElementById('insp-close')!;
  private inspDigShaft = document.getElementById('insp-dig-shaft')!;

  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endSubtitle = document.getElementById('end-subtitle')!;
  private endAnts = document.getElementById('end-ants')!;
  private endGardens = document.getElementById('end-gardens')!;
  private endShafts = document.getElementById('end-shafts')!;
  private endScore = document.getElementById('end-score')!;

  private toolButtons: HTMLButtonElement[] = [];
  private lastScreen = '';

  constructor(private callbacks: UiCallbacks) {
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.btnRetry.addEventListener('click', () => this.callbacks.onRetry());
    this.btnContinue.addEventListener('click', () => this.callbacks.onContinueEndless());
    this.btnSpeed.addEventListener('click', () => this.callbacks.onToggleSpeed());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
    this.inspClose.addEventListener('click', () => this.callbacks.onCloseInspector());
    this.inspDigShaft.addEventListener('click', () => this.callbacks.onDigShaftForSelected());

    document.querySelectorAll<HTMLButtonElement>('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const caste = btn.dataset.caste as CasteId;
        const delta = Number(btn.dataset.delta);
        if (caste && Number.isFinite(delta)) {
          this.callbacks.onAllocateCaste(caste, delta);
        }
      });
    });

    this.toolButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tool-btn'));
    for (const btn of this.toolButtons) {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.tool as ToolMode;
        if (tool) this.callbacks.onSelectTool(tool);
      });
    }
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'Sound On';
    this.btnMute.classList.toggle('active', !muted);
  }

  public showToast(message: string, tone: 'info' | 'warn' | 'good' = 'info'): void {
    // Keep at most 2 toasts stacked cleanly
    while (this.toastArea.children.length >= 2) {
      this.toastArea.removeChild(this.toastArea.firstChild!);
    }
    const el = document.createElement('div');
    el.className = `toast-pill ${tone === 'warn' ? 'warn' : tone === 'good' ? 'good' : ''}`;
    el.textContent = message;
    this.toastArea.appendChild(el);
    window.setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3600);
  }

  public sync(sim: ColonySimulation, muted: boolean): void {
    const snap = sim.getSnapshot();

    if (snap.screen !== this.lastScreen) {
      this.lastScreen = snap.screen;
      const isTitle = snap.screen === 'title';
      const isPlaying = snap.screen === 'playing';
      const isEnd = snap.screen === 'victory' || snap.screen === 'gameover';

      this.titleModal.classList.toggle('hidden', !isTitle);
      this.topBar.classList.toggle('hidden', isTitle);
      this.bottomDock.classList.toggle('hidden', !isPlaying);
      this.endModal.classList.toggle('hidden', !isEnd);

      if (isEnd) {
        const won = snap.screen === 'victory';
        this.endKicker.textContent = won ? '50-Million-Year Triumph' : 'Colony Collapsed';
        this.endTitle.textContent = won ? 'Thriving Supercolony!' : 'The Gardens Faded';
        this.endSubtitle.textContent = won
          ? 'Your leafcutter colony reached 50 workers and 3 flourishing bioluminescent fungus gardens with balanced airflow and mold defense.'
          : snap.lossReason || 'Keep CO2 low with convection Air Shafts and balance Gardeners & Trash Crew to suppress Escovopsis mold.';
        this.endAnts.textContent = String(snap.totalAnts);
        this.endGardens.textContent = String(snap.thrivingGardens);
        this.endShafts.textContent = String(snap.shaftsDug);
        this.endScore.textContent = String(snap.score);
        this.btnContinue.classList.toggle('hidden', !won);
      }
    }

    this.hudAnts.textContent = `${snap.totalAnts} / ${snap.targetAnts}`;
    this.hudGardens.textContent = `${snap.thrivingGardens} / ${snap.targetGardens}`;
    this.hudBiomass.textContent = String(snap.biomass);

    this.hudCo2.textContent = `${snap.avgCo2}%`;
    this.hudCo2.className = `stat-value ${snap.avgCo2 >= 65 ? 'danger' : snap.avgCo2 >= 45 ? 'ochre' : 'sage'}`;

    this.hudMold.textContent = `${snap.maxMold}%`;
    this.hudMold.className = `stat-value ${snap.maxMold >= 25 ? 'danger' : snap.maxMold > 0 ? 'mold' : 'sage'}`;

    this.cntCutters.textContent = String(snap.castes.cutters);
    this.cntGuards.textContent = String(snap.castes.guards);
    this.cntGardeners.textContent = String(snap.castes.gardeners);
    this.cntTrash.textContent = String(snap.castes.trash);

    this.btnSpeed.textContent = `${snap.simSpeed}x`;
    this.btnSpeed.classList.toggle('active', snap.simSpeed === 2);
    this.setMutedLabel(muted);

    for (const btn of this.toolButtons) {
      btn.classList.toggle('active', btn.dataset.tool === snap.toolMode);
    }

    // Chamber Inspector
    const selected = snap.selectedChamberId
      ? sim.chambers.find((c) => c.id === snap.selectedChamberId) ?? null
      : null;

    if (selected && snap.screen === 'playing') {
      this.inspectorCard.classList.remove('hidden');
      this.renderInspector(selected);
    } else {
      this.inspectorCard.classList.add('hidden');
    }
  }

  private renderInspector(c: Chamber): void {
    this.inspName.textContent = c.name;
    const rows: string[] = [];

    const meter = (label: string, val: number, color: string) => {
      const pct = Math.max(0, Math.min(100, Math.round(val)));
      return `
        <div class="insp-row"><span>${label}</span><span>${pct}%</span></div>
        <div class="meter-track"><div class="meter-fill" style="width:${pct}%;background:${color}"></div></div>
      `;
    };

    if (c.type === 'garden') {
      rows.push(meter('Fungus Crop', c.fungus, '#6ef3d6'));
      rows.push(meter('Leaf Compost', c.compost, '#8bc48a'));
      rows.push(meter('CO2 Level', c.co2, c.co2 > 60 ? '#f26464' : '#efb85c'));
      rows.push(meter('Spent Waste', c.waste, '#d6976c'));
      rows.push(meter('Escovopsis Mold', c.mold, '#d95ce0'));
    } else if (c.type === 'brood') {
      rows.push(meter('CO2 Level', c.co2, c.co2 > 60 ? '#f26464' : '#efb85c'));
      rows.push(meter('Airflow Vent', Math.min(100, c.airflow * 60), '#7be3ff'));
    } else {
      rows.push(meter('Waste Fill', c.waste, '#d6976c'));
      rows.push(meter('CO2 Level', c.co2, c.co2 > 60 ? '#f26464' : '#efb85c'));
    }

    this.inspBody.innerHTML = rows.join('');
    this.inspDigShaft.classList.toggle('hidden', c.hasShaft && c.airflow > 1.2);
  }
}
