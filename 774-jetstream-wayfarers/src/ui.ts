import type { HudSnapshot, SaveData, SpeciesId } from './types';

export interface UICallbacks {
  onStartCampaign: (species: SpeciesId) => void;
  onSplitFlock: () => void;
  onSendScout: () => void;
  onToggleMute: () => boolean;
  onOpenMenu: () => void;
  onModalPrimary: () => void;
  onModalSecondary: () => void;
}

export class UIController {
  private titleOverlay: HTMLElement;
  private hudLayer: HTMLElement;
  private modalOverlay: HTMLElement;
  private modalCard: HTMLElement;

  private bestTernEl: HTMLElement;
  private bestMonarchEl: HTMLElement;
  private controlsStripEl: HTMLElement;

  private hudSpeciesEl: HTMLElement;
  private hudGenPillEl: HTMLElement;
  private hudLegNameEl: HTMLElement;
  private hudDistanceEl: HTMLElement;
  private hudProgressFillEl: HTMLElement;
  private hudFatValEl: HTMLElement;
  private hudFatFillEl: HTMLElement;
  private hudFlockValEl: HTMLElement;
  private hudScoreValEl: HTMLElement;
  private hudSeasonEl: HTMLElement;
  private hudSunAngleEl: HTMLElement;
  private sunNeedleEl: Element | null;
  private statusPillEl: HTMLElement;

  private btnSplit: HTMLButtonElement;
  private subSplitEl: HTMLElement;
  private keySplitEl: HTMLElement;
  private btnScout: HTMLButtonElement;
  private subScoutEl: HTMLElement;
  private keyScoutEl: HTMLElement;
  private iconSoundOn: HTMLElement;
  private iconSoundOff: HTMLElement;

  private modalKickerEl: HTMLElement;
  private modalTitleEl: HTMLElement;
  private modalBodyEl: HTMLElement;
  private modalStat1El: HTMLElement;
  private modalLbl1El: HTMLElement;
  private modalStat2El: HTMLElement;
  private modalLbl2El: HTMLElement;
  private modalStat3El: HTMLElement;
  private modalLbl3El: HTMLElement;
  private btnModalPrimary: HTMLButtonElement;
  private btnModalSecondary: HTMLButtonElement;

  private isCoarsePointer: boolean;

  constructor(private callbacks: UICallbacks) {
    this.titleOverlay = this.req('title-overlay');
    this.hudLayer = this.req('hud-layer');
    this.modalOverlay = this.req('modal-overlay');
    this.modalCard = this.req('modal-card');

    this.bestTernEl = this.req('best-tern');
    this.bestMonarchEl = this.req('best-monarch');
    this.controlsStripEl = this.req('controls-strip');

    this.hudSpeciesEl = this.req('hud-species');
    this.hudGenPillEl = this.req('hud-gen-pill');
    this.hudLegNameEl = this.req('hud-leg-name');
    this.hudDistanceEl = this.req('hud-distance');
    this.hudProgressFillEl = this.req('hud-progress-fill');
    this.hudFatValEl = this.req('hud-fat-val');
    this.hudFatFillEl = this.req('hud-fat-fill');
    this.hudFlockValEl = this.req('hud-flock-val');
    this.hudScoreValEl = this.req('hud-score-val');
    this.hudSeasonEl = this.req('hud-season');
    this.hudSunAngleEl = this.req('hud-sun-angle');
    this.sunNeedleEl = document.getElementById('sun-needle');
    this.statusPillEl = this.req('status-pill');

    this.btnSplit = this.req('btn-split') as HTMLButtonElement;
    this.subSplitEl = this.req('sub-split');
    this.keySplitEl = this.req('key-split');
    this.btnScout = this.req('btn-scout') as HTMLButtonElement;
    this.subScoutEl = this.req('sub-scout');
    this.keyScoutEl = this.req('key-scout');
    this.iconSoundOn = this.req('icon-sound-on');
    this.iconSoundOff = this.req('icon-sound-off');

    this.modalKickerEl = this.req('modal-kicker');
    this.modalTitleEl = this.req('modal-title');
    this.modalBodyEl = this.req('modal-body');
    this.modalStat1El = this.req('modal-stat-1');
    this.modalLbl1El = this.req('modal-lbl-1');
    this.modalStat2El = this.req('modal-stat-2');
    this.modalLbl2El = this.req('modal-lbl-2');
    this.modalStat3El = this.req('modal-stat-3');
    this.modalLbl3El = this.req('modal-lbl-3');
    this.btnModalPrimary = this.req('btn-modal-primary') as HTMLButtonElement;
    this.btnModalSecondary = this.req('btn-modal-secondary') as HTMLButtonElement;

    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.applyPointerCopy();
    this.bindEvents();
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing UI element #${id}`);
    return el;
  }

  private applyPointerCopy(): void {
    if (this.isCoarsePointer) {
      this.controlsStripEl.innerHTML =
        '<span><strong>Steer:</strong> Touch & Drag anywhere</span>' +
        '<span><strong>Split Flock:</strong> Tap Split button</span>' +
        '<span><strong>Send Scout:</strong> Tap Scout at sanctuaries</span>';
      this.keySplitEl.classList.add('hidden');
      this.keyScoutEl.classList.add('hidden');
    }
  }

  private bindEvents(): void {
    this.req('btn-start-tern').addEventListener('click', () => {
      this.callbacks.onStartCampaign('tern');
    });
    this.req('btn-start-monarch').addEventListener('click', () => {
      this.callbacks.onStartCampaign('monarch');
    });
    this.btnSplit.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onSplitFlock();
    });
    this.btnScout.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onSendScout();
    });
    this.req('btn-mute').addEventListener('click', (e) => {
      e.stopPropagation();
      const muted = this.callbacks.onToggleMute();
      this.setMutedVisual(muted);
    });
    this.req('btn-menu').addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onOpenMenu();
    });
    this.btnModalPrimary.addEventListener('click', () => {
      this.callbacks.onModalPrimary();
    });
    this.btnModalSecondary.addEventListener('click', () => {
      this.callbacks.onModalSecondary();
    });
  }

  public setMutedVisual(muted: boolean): void {
    this.iconSoundOn.classList.toggle('hidden', muted);
    this.iconSoundOff.classList.toggle('hidden', !muted);
  }

  public updateSaveBadges(save: SaveData): void {
    this.bestTernEl.textContent = save.completedTern
      ? `Cleared · ${save.bestScoreTern.toLocaleString()}`
      : `Best: ${save.bestScoreTern.toLocaleString()}`;
    this.bestMonarchEl.textContent = save.completedMonarch
      ? `Cleared · ${save.bestScoreMonarch.toLocaleString()}`
      : `Best: ${save.bestScoreMonarch.toLocaleString()}`;
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudLayer.classList.add('hidden');
    this.modalOverlay.classList.add('hidden');
  }

  public showHud(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
    this.modalOverlay.classList.add('hidden');
  }

  public showModal(opts: {
    kicker: string;
    title: string;
    body: string;
    stats: Array<{ value: string; label: string }>;
    primaryLabel: string;
    secondaryLabel: string;
    isFailure?: boolean;
  }): void {
    this.modalCard.classList.toggle('fail', Boolean(opts.isFailure));
    this.modalKickerEl.textContent = opts.kicker;
    this.modalTitleEl.textContent = opts.title;
    this.modalBodyEl.textContent = opts.body;

    const s0 = opts.stats[0] ?? { value: '-', label: '' };
    const s1 = opts.stats[1] ?? { value: '-', label: '' };
    const s2 = opts.stats[2] ?? { value: '-', label: '' };
    this.modalStat1El.textContent = s0.value;
    this.modalLbl1El.textContent = s0.label;
    this.modalStat2El.textContent = s1.value;
    this.modalLbl2El.textContent = s1.label;
    this.modalStat3El.textContent = s2.value;
    this.modalLbl3El.textContent = s2.label;

    this.btnModalPrimary.textContent = opts.primaryLabel;
    this.btnModalSecondary.textContent = opts.secondaryLabel;
    this.modalOverlay.classList.remove('hidden');
  }

  public hideModal(): void {
    this.modalOverlay.classList.add('hidden');
  }

  public updateHud(h: HudSnapshot): void {
    this.hudSpeciesEl.textContent = h.speciesName;
    this.hudSpeciesEl.classList.toggle('monarch', h.species === 'monarch');
    this.hudGenPillEl.textContent = h.legBadge;
    this.hudLegNameEl.textContent = h.legName;
    this.hudDistanceEl.textContent = `${Math.max(0, Math.round(h.distanceRemainingKm)).toLocaleString()} km`;
    this.hudProgressFillEl.style.width = `${Math.round(Math.max(0, Math.min(1, h.progress01)) * 100)}%`;

    const fat = Math.max(0, Math.min(100, Math.round(h.fatPct)));
    this.hudFatValEl.textContent = `${fat}%`;
    this.hudFatFillEl.style.width = `${fat}%`;
    if (fat > 55) {
      this.hudFatFillEl.style.backgroundColor = '#3ef29b';
    } else if (fat > 26) {
      this.hudFatFillEl.style.backgroundColor = '#ffb84d';
    } else {
      this.hudFatFillEl.style.backgroundColor = '#ff5c7a';
    }

    this.hudFlockValEl.textContent = `${h.flockSize}/${h.maxFlockSize}`;
    this.hudScoreValEl.textContent = Math.round(h.score).toLocaleString();
    this.hudSeasonEl.textContent = h.season;
    const normAngle = ((Math.round(h.sunAngleDeg) % 360) + 360) % 360;
    this.hudSunAngleEl.textContent = `SUN ${normAngle}°`;
    if (this.sunNeedleEl) {
      this.sunNeedleEl.setAttribute('transform', `rotate(${normAngle} 20 20)`);
    }

    // Split button state
    this.btnSplit.classList.toggle('active', h.isSplit);
    if (h.isSplit) {
      this.btnSplit.disabled = false;
      this.subSplitEl.textContent = `Active · ${h.splitTimeLeft.toFixed(1)}s left`;
    } else if (h.splitCooldown > 0.05) {
      this.btnSplit.disabled = true;
      this.subSplitEl.textContent = `Regrouping · ${h.splitCooldown.toFixed(1)}s`;
    } else if (h.fatPct < 10) {
      this.btnSplit.disabled = true;
      this.subSplitEl.textContent = 'Need 10% fat reserves';
    } else {
      this.btnSplit.disabled = false;
      this.subSplitEl.textContent = 'Dodge hazards · -8% fat';
    }

    // Scout button state
    const scoutReady = h.scoutCooldown <= 0.05 || h.inStopover;
    this.btnScout.disabled = !scoutReady && !h.scoutActive;
    this.btnScout.classList.toggle('scout-ready', h.inStopover && !h.scoutActive);
    this.btnScout.classList.toggle('active', h.scoutActive);
    if (h.scoutActive) {
      this.subScoutEl.textContent = 'Recon active · paths lit';
    } else if (h.inStopover) {
      this.subScoutEl.textContent = 'Stopover Ready! Send ahead';
    } else if (h.scoutCooldown > 0.05) {
      this.subScoutEl.textContent = `Ready in ${Math.ceil(h.scoutCooldown)}s (or stopover)`;
    } else {
      this.subScoutEl.textContent = 'Reveal tailwinds & storms';
    }

    // Status pill
    if (h.statusMessage) {
      this.statusPillEl.textContent = h.statusMessage;
      this.statusPillEl.className = `visible ${h.statusTone}`;
    } else {
      this.statusPillEl.className = '';
    }
  }
}
