import {
  DISCOVERIES,
  MAX_LOG_SIZE,
  MIN_LOG_SIZE,
  ORGANISMS,
  ORGANISM_MAP,
  formatMass,
  formatMultiplier,
  formatSize,
} from './physics';
import type { DiscoveryId, OrganismId, PhysicsSnapshot } from './types';

export interface HudCallbacks {
  onStart: () => void;
  onSelectOrganism: (id: OrganismId) => void;
  onScaleLogChange: (logVal: number) => void;
  onDropTest: () => void;
  onToggleRain: () => void;
  onToggleBarrier: () => void;
  onSnapBaseline: () => void;
  onToggleMute: () => void;
  onReset: () => void;
}

export class LabHud {
  private readonly callbacks: HudCallbacks;
  private readonly titleOverlay: HTMLElement;
  private readonly hudLayer: HTMLElement;
  private readonly btnStart: HTMLButtonElement;
  private readonly btnDiscoveries: HTMLButtonElement;
  private readonly btnMute: HTMLButtonElement;
  private readonly btnReset: HTMLButtonElement;
  private readonly btnDrop: HTMLButtonElement;
  private readonly btnRain: HTMLButtonElement;
  private readonly btnBarrier: HTMLButtonElement;
  private readonly btnBaseline: HTMLButtonElement;
  private readonly btnCloseModal: HTMLButtonElement;
  private readonly modalEl: HTMLElement;
  private readonly discListEl: HTMLElement;
  private readonly discCountEl: HTMLElement;
  private readonly organismBarEl: HTMLElement;
  private readonly scaleSlider: HTMLInputElement;
  private readonly baselineMarker: HTMLElement;
  private readonly rulerTicksEl: HTMLElement;
  private readonly toastBanner: HTMLElement;
  private readonly toastKicker: HTMLElement;
  private readonly toastText: HTMLElement;

  private readonly teleOrganism: HTMLElement;
  private readonly teleMass: HTMLElement;
  private readonly valL: HTMLElement;
  private readonly valL2: HTMLElement;
  private readonly valL3: HTMLElement;
  private readonly valVt: HTMLElement;
  private readonly barVt: HTMLElement;
  private readonly valBone: HTMLElement;
  private readonly barBone: HTMLElement;
  private readonly valThermal: HTMLElement;
  private readonly needleThermal: HTMLElement;
  private readonly statusTags: HTMLElement;
  private readonly valSize: HTMLElement;

  private readonly orgButtons = new Map<OrganismId, HTMLButtonElement>();
  private toastTimer: number | null = null;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudLayer = document.getElementById('hud-layer')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnDiscoveries = document.getElementById('btn-discoveries') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
    this.btnDrop = document.getElementById('btn-drop') as HTMLButtonElement;
    this.btnRain = document.getElementById('btn-rain') as HTMLButtonElement;
    this.btnBarrier = document.getElementById('btn-barrier') as HTMLButtonElement;
    this.btnBaseline = document.getElementById('btn-baseline') as HTMLButtonElement;
    this.btnCloseModal = document.getElementById('btn-close-modal') as HTMLButtonElement;
    this.modalEl = document.getElementById('discoveries-modal')!;
    this.discListEl = document.getElementById('disc-list')!;
    this.discCountEl = document.getElementById('disc-count')!;
    this.organismBarEl = document.getElementById('organism-bar')!;
    this.scaleSlider = document.getElementById('scale-slider') as HTMLInputElement;
    this.baselineMarker = document.getElementById('baseline-marker')!;
    this.rulerTicksEl = document.getElementById('ruler-ticks')!;
    this.toastBanner = document.getElementById('toast-banner')!;
    this.toastKicker = document.getElementById('toast-kicker')!;
    this.toastText = document.getElementById('toast-text')!;

    this.teleOrganism = document.getElementById('tele-organism')!;
    this.teleMass = document.getElementById('tele-mass')!;
    this.valL = document.getElementById('val-l')!;
    this.valL2 = document.getElementById('val-l2')!;
    this.valL3 = document.getElementById('val-l3')!;
    this.valVt = document.getElementById('val-vt')!;
    this.barVt = document.getElementById('bar-vt')!;
    this.valBone = document.getElementById('val-bone')!;
    this.barBone = document.getElementById('bar-bone')!;
    this.valThermal = document.getElementById('val-thermal')!;
    this.needleThermal = document.getElementById('needle-thermal')!;
    this.statusTags = document.getElementById('status-tags')!;
    this.valSize = document.getElementById('val-size')!;

    this.buildOrganismButtons();
    this.buildRulerTicks();
    this.bindEvents();
  }

  private buildOrganismButtons(): void {
    this.organismBarEl.innerHTML = '';
    for (const org of ORGANISMS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'org-btn';
      btn.dataset.org = org.id;
      btn.innerHTML = `<span class="org-dot" style="background:${org.accentHex}"></span><span>${org.name}</span><span class="org-base">${formatSize(org.naturalSizeMeters)}</span>`;
      btn.addEventListener('click', () => this.callbacks.onSelectOrganism(org.id));
      this.organismBarEl.appendChild(btn);
      this.orgButtons.set(org.id, btn);
    }
  }

  private buildRulerTicks(): void {
    const ticks: Array<{ label: string; meters: number }> = [
      { label: '1 mm', meters: 0.001 },
      { label: '1 cm', meters: 0.01 },
      { label: '10 cm', meters: 0.1 },
      { label: '1 m', meters: 1.0 },
      { label: '10 m', meters: 10.0 },
      { label: '30 m', meters: 30.0 },
    ];
    this.rulerTicksEl.innerHTML = '';
    for (const t of ticks) {
      const pct = ((Math.log10(t.meters) - MIN_LOG_SIZE) / (MAX_LOG_SIZE - MIN_LOG_SIZE)) * 100;
      const el = document.createElement('span');
      el.className = 'ruler-tick';
      el.style.left = `${pct.toFixed(2)}%`;
      el.textContent = t.label;
      this.rulerTicksEl.appendChild(el);
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.callbacks.onStart();
      }
    });

    this.scaleSlider.addEventListener('input', () => {
      this.callbacks.onScaleLogChange(parseFloat(this.scaleSlider.value));
    });

    this.btnDrop.addEventListener('click', () => this.callbacks.onDropTest());
    this.btnRain.addEventListener('click', () => this.callbacks.onToggleRain());
    this.btnBarrier.addEventListener('click', () => this.callbacks.onToggleBarrier());
    this.btnBaseline.addEventListener('click', () => this.callbacks.onSnapBaseline());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
    this.btnReset.addEventListener('click', () => this.callbacks.onReset());

    this.btnDiscoveries.addEventListener('click', () => {
      this.modalEl.classList.add('open');
    });
    this.btnCloseModal.addEventListener('click', () => {
      this.modalEl.classList.remove('open');
    });
    this.modalEl.addEventListener('click', (e) => {
      if (e.target === this.modalEl) {
        this.modalEl.classList.remove('open');
      }
    });
  }

  public setTitleVisible(visible: boolean): void {
    this.titleOverlay.classList.toggle('hidden', !visible);
    this.hudLayer.classList.toggle('visible', !visible);
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
  }

  public update(
    snapshot: PhysicsSnapshot,
    opts: {
      rainActive: boolean;
      barrierActive: boolean;
      trappedInWater: boolean;
      discoveries: DiscoveryId[];
    },
  ): void {
    const org = ORGANISM_MAP[snapshot.organismId];

    // Active organism button
    for (const [id, btn] of this.orgButtons) {
      btn.classList.toggle('active', id === snapshot.organismId);
    }

    // Slider value & baseline marker
    this.scaleSlider.value = snapshot.logSize.toFixed(4);
    const basePct =
      ((Math.log10(org.naturalSizeMeters) - MIN_LOG_SIZE) / (MAX_LOG_SIZE - MIN_LOG_SIZE)) * 100;
    this.baselineMarker.style.left = `${basePct.toFixed(2)}%`;

    this.valSize.textContent = formatSize(snapshot.sizeMeters);
    this.teleOrganism.textContent = org.name;
    this.teleOrganism.style.color = org.accentHex;
    this.teleMass.textContent = formatMass(snapshot.massKg);

    this.valL.textContent = formatMultiplier(snapshot.L);
    this.valL2.textContent = formatMultiplier(snapshot.L2);
    this.valL3.textContent = formatMultiplier(snapshot.L3);

    // Terminal velocity gauge
    this.valVt.textContent = `${snapshot.terminalVelocityMs.toFixed(1)} m/s`;
    this.barVt.style.width = `${Math.max(4, Math.min(100, snapshot.terminalVelocityRatio * 100)).toFixed(1)}%`;
    this.barVt.style.backgroundColor =
      snapshot.terminalVelocityMs < 12
        ? '#2dd4bf'
        : snapshot.terminalVelocityMs < 45
          ? '#fbbf24'
          : '#fb7185';

    // Bone-crush load gauge
    const bonePct = Math.round(snapshot.boneLoadRatio * 100);
    this.valBone.textContent = bonePct > 999 ? `${(bonePct / 100).toFixed(0)}× LIMIT` : `${bonePct}%`;
    this.barBone.style.width = `${Math.max(4, Math.min(100, snapshot.boneLoadRatio * 75)).toFixed(1)}%`;
    this.barBone.style.backgroundColor =
      snapshot.boneState === 'collapse'
        ? '#fb7185'
        : snapshot.boneState === 'strain'
          ? '#fbbf24'
          : '#2dd4bf';

    // Thermal balance needle
    const thermalPct = 50 + snapshot.thermalBalance * 46;
    this.needleThermal.style.left = `${thermalPct.toFixed(1)}%`;
    this.valThermal.textContent =
      snapshot.thermalState === 'hypothermia'
        ? 'Hypothermia'
        : snapshot.thermalState === 'overheat'
          ? 'Overheating'
          : 'Optimal';
    this.valThermal.style.color =
      snapshot.thermalState === 'hypothermia'
        ? '#38bdf8'
        : snapshot.thermalState === 'overheat'
          ? '#fb7185'
          : '#2dd4bf';

    // Status pills
    const pills: string[] = [];
    if (snapshot.boneState === 'collapse') {
      pills.push('<span class="status-pill danger">Bone Collapse</span>');
    } else if (snapshot.boneState === 'strain') {
      pills.push('<span class="status-pill warn">Structural Strain</span>');
    }
    if (snapshot.thermalState === 'hypothermia') {
      pills.push('<span class="status-pill cold">Rapid Heat Loss</span>');
    } else if (snapshot.thermalState === 'overheat') {
      pills.push('<span class="status-pill danger">Thermal Overload</span>');
    }
    if (opts.trappedInWater) {
      pills.push('<span class="status-pill cold">Water Trap!</span>');
    } else if (snapshot.surfaceTensionHazard) {
      pills.push('<span class="status-pill cold">Surface Tension Risk</span>');
    }
    if (snapshot.quantumPhaseActive) {
      pills.push('<span class="status-pill quantum">Quantum Phase Limit</span>');
    }
    if (pills.length === 0) {
      pills.push('<span class="status-pill">Stable Biophysics</span>');
    }
    this.statusTags.innerHTML = pills.join('');

    // Toggle button states
    this.btnRain.classList.toggle('toggled', opts.rainActive);
    this.btnRain.textContent = opts.rainActive ? 'Rainstorm: ON' : 'Rainstorm';

    this.btnBarrier.classList.toggle('toggled-violet', opts.barrierActive);
    this.btnBarrier.textContent = opts.barrierActive ? 'Barrier: ON' : 'Barrier';

    // Discoveries count & list
    this.discCountEl.textContent = `${opts.discoveries.length}/${DISCOVERIES.length}`;
    this.renderDiscoveriesList(opts.discoveries);
  }

  private renderDiscoveriesList(unlocked: DiscoveryId[]): void {
    const unlockedSet = new Set(unlocked);
    this.discListEl.innerHTML = DISCOVERIES.map((d) => {
      const done = unlockedSet.has(d.id);
      return `
        <div class="disc-item ${done ? 'done' : ''}">
          <div>
            <div class="disc-name">${d.title}</div>
            <div class="disc-hint">${d.hint}</div>
          </div>
          <div class="disc-status">${done ? 'UNLOCKED' : `+${d.points}`}</div>
        </div>
      `;
    }).join('');
  }

  public showToast(kicker: string, text: string): void {
    this.toastKicker.textContent = kicker;
    this.toastText.textContent = text;
    this.toastBanner.classList.add('show');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('show');
      this.toastTimer = null;
    }, 3200);
  }
}
