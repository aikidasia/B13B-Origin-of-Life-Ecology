import EventEmitter from 'eventemitter3';
import {
  ERAS,
  REGIONS,
  REGION_ORDER,
  TOTAL_ROOTS,
  getAttestedWord,
  getRegionLawSummary,
} from '../data/linguistics';
import { GameStateSnapshot, RegionId } from '../types';

export interface HudRenderContext {
  state: GameStateSnapshot;
  isCurrentWordSolved: boolean;
  lastFeedback: string | null;
  showHint: boolean;
  isMuted: boolean;
}

export class HudController {
  private bus: EventEmitter;
  private titleOverlay: HTMLElement;
  private btnStart: HTMLButtonElement;
  private uiRoot: HTMLElement;
  private hudEra: HTMLElement;
  private hudPhase: HTMLElement;
  private hudScore: HTMLElement;
  private hudSolved: HTMLElement;
  private btnGuide: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private folioKicker: HTMLElement;
  private folioTitle: HTMLElement;
  private folioBody: HTMLElement;
  private mapToast: HTMLElement;
  private guideModal: HTMLElement;
  private btnCloseGuide: HTMLButtonElement;
  private victoryModal: HTMLElement;
  private statScore: HTMLElement;
  private statRoots: HTMLElement;
  private statAccuracy: HTMLElement;
  private btnReplay: HTMLButtonElement;

  private toastTimer: number | null = null;

  constructor(bus: EventEmitter) {
    this.bus = bus;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.uiRoot = document.getElementById('ui-root')!;
    this.hudEra = document.getElementById('hud-era')!;
    this.hudPhase = document.getElementById('hud-phase')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.hudSolved = document.getElementById('hud-solved')!;
    this.btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.folioKicker = document.getElementById('folio-kicker')!;
    this.folioTitle = document.getElementById('folio-title')!;
    this.folioBody = document.getElementById('folio-body')!;
    this.mapToast = document.getElementById('map-toast')!;
    this.guideModal = document.getElementById('guide-modal')!;
    this.btnCloseGuide = document.getElementById('btn-close-guide') as HTMLButtonElement;
    this.victoryModal = document.getElementById('victory-modal')!;
    this.statScore = document.getElementById('stat-score')!;
    this.statRoots = document.getElementById('stat-roots')!;
    this.statAccuracy = document.getElementById('stat-accuracy')!;
    this.btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

    this.bindStaticControls();
  }

  private bindStaticControls(): void {
    this.btnStart.addEventListener('click', () => {
      this.bus.emit('ui:start');
    });

    this.btnGuide.addEventListener('click', () => {
      this.bus.emit('ui:click');
      this.guideModal.classList.remove('hidden');
    });

    this.btnCloseGuide.addEventListener('click', () => {
      this.bus.emit('ui:click');
      this.guideModal.classList.add('hidden');
    });

    this.guideModal.addEventListener('click', (e) => {
      if (e.target === this.guideModal) {
        this.guideModal.classList.add('hidden');
      }
    });

    this.btnMute.addEventListener('click', () => {
      this.bus.emit('ui:toggle-mute');
    });

    this.btnReplay.addEventListener('click', () => {
      this.victoryModal.classList.add('hidden');
      this.bus.emit('ui:replay');
    });
  }

  public setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Begin Expedition';
  }

  public showToast(html: string, durationMs = 3600): void {
    this.mapToast.innerHTML = html;
    this.mapToast.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.mapToast.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  public render(ctx: HudRenderContext): void {
    const { state, isCurrentWordSolved, showHint, isMuted } = ctx;
    const era = ERAS[state.eraIndex] ?? ERAS[0];

    this.btnMute.textContent = isMuted ? '✕ Muted' : '♪ Sound';

    if (state.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.uiRoot.classList.add('hidden');
      this.victoryModal.classList.add('hidden');
      return;
    }

    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');

    if (state.screen === 'gameover') {
      const accuracy =
        state.attempts > 0
          ? Math.round(((state.attempts - state.mistakes) / state.attempts) * 100)
          : 100;
      this.statScore.textContent = `${state.score}`;
      this.statRoots.textContent = `${state.solvedCount}/${TOTAL_ROOTS}`;
      this.statAccuracy.textContent = `${Math.max(0, Math.min(100, accuracy))}%`;
      this.victoryModal.classList.remove('hidden');
    } else {
      this.victoryModal.classList.add('hidden');
    }

    this.hudEra.textContent = `Era ${era.roman} · ${era.name}`;
    this.hudScore.textContent = `${state.score} PTS`;
    this.hudSolved.textContent = `${state.solvedCount}/${TOTAL_ROOTS} Roots`;

    if (state.phase === 'evolution') {
      this.hudPhase.textContent = 'Phase 1 · Evolution';
      this.hudPhase.classList.remove('reconstruct');
      this.renderEvolutionFolio(state);
    } else if (state.phase === 'reconstruction') {
      this.hudPhase.textContent = `Phase 2 · Root ${state.wordIndex + 1}/${era.words.length}`;
      this.hudPhase.classList.add('reconstruct');
      this.renderReconstructionFolio(state, isCurrentWordSolved, showHint);
    } else {
      this.hudPhase.textContent = 'Era Complete';
      this.hudPhase.classList.add('reconstruct');
      this.renderEraCompleteFolio(state);
    }
  }

  private renderEvolutionFolio(state: GameStateSnapshot): void {
    const era = ERAS[state.eraIndex];
    const appliedSet = new Set(state.appliedRuleIds);
    const allRulesApplied = era.rules.every((r) => appliedSet.has(r.id));

    this.folioKicker.textContent = `Era ${era.roman} · Sound-Shift Evolution`;
    this.folioTitle.textContent = era.name;

    const lexiconHtml = era.words
      .map(
        (w) =>
          `<span class="proto-chip"><strong>*${w.root}</strong> (${w.meaning})</span>`
      )
      .join('');

    const rulesHtml = era.rules
      .map((rule) => {
        const applied = appliedSet.has(rule.id);
        const region = REGIONS[rule.regionId];
        return `
          <button class="rule-card ${applied ? 'applied' : ''}" data-rule-id="${rule.id}" ${
          applied ? 'disabled' : ''
        }>
            <div>
              <div class="rule-region">${region.name} (${region.dialect})</div>
              <div class="rule-desc">${rule.title}</div>
            </div>
            <span class="rule-formula">${applied ? '✓ ' : ''}${rule.from} → ${rule.to}</span>
          </button>
        `;
      })
      .join('');

    let actionHtml = '';
    if (!allRulesApplied) {
      actionHtml = `
        <div class="action-row">
          <button id="btn-apply-next" class="btn-primary">Apply Next Shift</button>
        </div>
      `;
    } else if (!state.tradeApplied) {
      actionHtml = `
        <div class="hint-box">
          All sound laws applied! Now watch neighboring dialects engage in <strong>trade borrowing</strong> across mountains and straits.
        </div>
        <button id="btn-trigger-trade" class="btn-primary">Simulate Trade Borrowing</button>
      `;
    } else {
      actionHtml = `
        <div class="hint-box">
          <strong>Trade complete!</strong> Borrowed words have disrupted clean sound laws. Put on your linguist's spectacles to reconstruct the lost proto-roots.
        </div>
        <button id="btn-begin-recon" class="btn-primary">Begin Reconstruction →</button>
      `;
    }

    this.folioBody.innerHTML = `
      <p class="folio-subtitle">${era.subtitle}</p>
      <div>
        <div class="step-label">Ancestral Proto-Lexicon</div>
        <div class="lexicon-strip">${lexiconHtml}</div>
      </div>
      <div>
        <div class="step-label">Click Shift Laws to Evolve Dialects (${state.appliedRuleIds.length}/${era.rules.length})</div>
        <div class="rule-list">${rulesHtml}</div>
      </div>
      ${actionHtml}
    `;

    this.folioBody.querySelectorAll<HTMLButtonElement>('.rule-card:not(:disabled)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ruleId = btn.dataset.ruleId;
        if (ruleId) this.bus.emit('ui:apply-rule', ruleId);
      });
    });

    const nextBtn = this.folioBody.querySelector<HTMLButtonElement>('#btn-apply-next');
    nextBtn?.addEventListener('click', () => this.bus.emit('ui:apply-next-rule'));

    const tradeBtn = this.folioBody.querySelector<HTMLButtonElement>('#btn-trigger-trade');
    tradeBtn?.addEventListener('click', () => this.bus.emit('ui:trigger-trade'));

    const beginBtn = this.folioBody.querySelector<HTMLButtonElement>('#btn-begin-recon');
    beginBtn?.addEventListener('click', () => this.bus.emit('ui:begin-reconstruction'));
  }

  private renderReconstructionFolio(
    state: GameStateSnapshot,
    isSolved: boolean,
    showHint: boolean
  ): void {
    const era = ERAS[state.eraIndex];
    const word = era.words[state.wordIndex];
    const appliedSet = new Set(state.appliedRuleIds);
    const borrowing = era.borrowings.find((b) => b.wordIndex === state.wordIndex) ?? null;

    this.folioKicker.textContent = `Era ${era.roman} · Historical Reconstruction`;
    this.folioTitle.textContent = `Concept ${state.wordIndex + 1} of ${era.words.length}`;

    const dialectRowsHtml = REGION_ORDER.map((rid) => {
      const info = REGIONS[rid];
      const law = getRegionLawSummary(era, rid);
      const attested = getAttestedWord(era, state.wordIndex, rid, appliedSet, true);
      const isFlagged = state.flaggedRegion === rid;

      let rowClass = '';
      let badgeHtml = '';
      if (isSolved) {
        if (attested.isLoanword) {
          rowClass = 'solved-loanword';
          badgeHtml = `<span class="dialect-badge loan">Loanword</span>`;
        } else {
          rowClass = 'solved-cognate';
          badgeHtml = `<span class="dialect-badge cog">Cognate</span>`;
        }
      } else if (isFlagged) {
        rowClass = 'flagged';
        badgeHtml = `<span class="dialect-badge loan">Flagged Loan</span>`;
      }

      return `
        <button class="dialect-row ${rowClass}" data-region="${rid}" ${isSolved ? 'disabled' : ''}>
          <div class="dialect-left">
            <span class="dialect-name">${info.name}</span>
            <span class="dialect-law">Law: ${law}</span>
          </div>
          <div class="dialect-right">
            <span class="dialect-word">${attested.word}</span>
            ${badgeHtml}
          </div>
        </button>
      `;
    }).join('');

    const step1Text = borrowing
      ? '1. Flag the 1 Loanword (click map pin or dialect below)'
      : '1. Pure Cognates — no trade borrowing on this word!';

    const candidatesHtml = word.candidates
      .map((cand) => {
        const isSelected = state.selectedCandidate === cand;
        let cls = isSelected ? 'selected' : '';
        if (isSolved && cand === word.root) cls = 'correct';
        return `
          <button class="candidate-btn ${cls}" data-candidate="${cand}" ${isSolved ? 'disabled' : ''}>
            *${cand}
          </button>
        `;
      })
      .join('');

    const treeNodesHtml = era.words
      .map((w, idx) => {
        const isDone = idx < state.wordIndex || (idx === state.wordIndex && isSolved);
        const isActive = idx === state.wordIndex && !isSolved;
        return `<span class="tree-node ${isDone ? 'done' : isActive ? 'active' : ''}">${
          isDone ? `*${w.root}` : `#${idx + 1}`
        }</span>`;
      })
      .join('');

    const bottomActions = isSolved
      ? `
        <div class="hint-box" style="border-left-color:#c58d1c;background:rgba(229,179,67,0.18);">
          <strong>*${word.root}</strong> ("${word.meaning}") reconstructed! Golden cognate threads now link the ancestral family tree.
        </div>
        <button id="btn-next-word" class="btn-primary">
          ${state.wordIndex + 1 < era.words.length ? 'Next Concept →' : 'Complete Era →'}
        </button>
      `
      : `
        ${showHint ? `<div class="hint-box"><strong>Linguist Clue:</strong> ${word.hint}</div>` : ''}
        <div class="action-row">
          <button id="btn-hint" class="btn-secondary">Clue</button>
          <button id="btn-verify" class="btn-primary" ${
            !state.selectedCandidate ? 'disabled' : ''
          }>Reconstruct Root</button>
        </div>
      `;

    this.folioBody.innerHTML = `
      <div class="proto-banner">
        <div>
          <div class="proto-meaning">Meaning: "${word.meaning}"</div>
          <div style="font-size:12px;color:#d6e4ea;">Ancestral Proto-Root</div>
        </div>
        <div class="proto-root-display">${isSolved ? `*${word.root}` : '*?????'}</div>
      </div>

      <div>
        <div class="step-label">${step1Text}</div>
        <div class="dialect-list">${dialectRowsHtml}</div>
      </div>

      <div>
        <div class="step-label">2. Select the Original Proto-Root</div>
        <div class="candidate-grid">${candidatesHtml}</div>
      </div>

      ${bottomActions}

      <div class="tree-strip">
        <span style="font-size:11px;font-family:'SpaceMono',monospace;color:#614b38;">TREE:</span>
        ${treeNodesHtml}
      </div>
    `;

    if (!isSolved) {
      this.folioBody.querySelectorAll<HTMLButtonElement>('.dialect-row').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rid = btn.dataset.region as RegionId;
          if (rid) this.bus.emit('ui:toggle-flag-region', rid);
        });
      });

      this.folioBody.querySelectorAll<HTMLButtonElement>('.candidate-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cand = btn.dataset.candidate;
          if (cand) this.bus.emit('ui:select-candidate', cand);
        });
      });

      this.folioBody.querySelector<HTMLButtonElement>('#btn-hint')?.addEventListener('click', () => {
        this.bus.emit('ui:request-hint');
      });

      this.folioBody.querySelector<HTMLButtonElement>('#btn-verify')?.addEventListener('click', () => {
        this.bus.emit('ui:submit-reconstruction');
      });
    } else {
      this.folioBody
        .querySelector<HTMLButtonElement>('#btn-next-word')
        ?.addEventListener('click', () => {
          this.bus.emit('ui:next-word');
        });
    }
  }

  private renderEraCompleteFolio(state: GameStateSnapshot): void {
    const era = ERAS[state.eraIndex];
    const hasNext = state.eraIndex + 1 < ERAS.length;
    this.folioKicker.textContent = `Era ${era.roman} Complete`;
    this.folioTitle.textContent = `${era.name} Mapped`;

    const rootsHtml = era.words
      .map(
        (w) =>
          `<span class="proto-chip" style="border-color:#c58d1c;background:rgba(229,179,67,0.22);"><strong>*${w.root}</strong> — "${w.meaning}"</span>`
      )
      .join('');

    this.folioBody.innerHTML = `
      <p class="folio-subtitle">Every ancestral root from <strong>${era.name}</strong> has been reconstructed and linked across the atlas.</p>
      <div class="lexicon-strip">${rootsHtml}</div>
      <div style="margin-top:8px;">
        <button id="btn-next-era" class="btn-primary">
          ${hasNext ? `Advance to Era ${ERAS[state.eraIndex + 1].roman} →` : 'View Grand Etymology Tree →'}
        </button>
      </div>
    `;

    this.folioBody.querySelector<HTMLButtonElement>('#btn-next-era')?.addEventListener('click', () => {
      this.bus.emit('ui:next-era');
    });
  }
}
