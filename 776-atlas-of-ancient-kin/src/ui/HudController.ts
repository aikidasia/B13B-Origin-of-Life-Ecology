import { AtlasAudio } from '../audio';
import { ERAS, REGIONS, SPECIES, TARGET_HEARTHS, TOOLS, TRAITS } from '../data';
import { TOOL_ICONS, TRAIT_ICONS, UI_ICONS } from '../icons';
import { GameSimulation } from '../simulation';
import { GameState, RegionId } from '../types';

export class HudController {
  private sim: GameSimulation;
  private audio: AtlasAudio;
  private toastTimer: number | null = null;
  private journalOpen = false;

  private elTitle: HTMLElement;
  private elUiRoot: HTMLElement;
  private elVitalityFill: HTMLElement;
  private elVitalityVal: HTMLElement;
  private elGroupVal: HTMLElement;
  private elHearthVal: HTMLElement;
  private elScoreVal: HTMLElement;
  private elCrisisEraTag: HTMLElement;
  private elCrisisTitleText: HTMLElement;
  private elTimelineTrack: HTMLElement;
  private elActionsVal: HTMLElement;
  private elBtnNextEra: HTMLButtonElement;
  private elBtnJournal: HTMLButtonElement;
  private elBtnMute: HTMLButtonElement;
  private elTutorialTip: HTMLElement;
  private elTutorialText: HTMLElement;
  private elTraceBanner: HTMLElement;
  private elTraceBannerText: HTMLElement;
  private elInspector: HTMLElement;
  private elModalRoot: HTMLElement;
  private elToast: HTMLElement;

  constructor(sim: GameSimulation, audio: AtlasAudio) {
    this.sim = sim;
    this.audio = audio;

    this.elTitle = document.getElementById('title-overlay')!;
    this.elUiRoot = document.getElementById('ui-root')!;
    this.elVitalityFill = document.getElementById('vitality-fill')!;
    this.elVitalityVal = document.getElementById('vitality-val')!;
    this.elGroupVal = document.getElementById('group-val')!;
    this.elHearthVal = document.getElementById('hearth-val')!;
    this.elScoreVal = document.getElementById('score-val')!;
    this.elCrisisEraTag = document.getElementById('crisis-era-tag')!;
    this.elCrisisTitleText = document.getElementById('crisis-title-text')!;
    this.elTimelineTrack = document.getElementById('timeline-track')!;
    this.elActionsVal = document.getElementById('actions-val')!;
    this.elBtnNextEra = document.getElementById('btn-next-era') as HTMLButtonElement;
    this.elBtnJournal = document.getElementById('btn-journal') as HTMLButtonElement;
    this.elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.elTutorialTip = document.getElementById('tutorial-tip')!;
    this.elTutorialText = document.getElementById('tutorial-text')!;
    this.elTraceBanner = document.getElementById('trace-banner')!;
    this.elTraceBannerText = document.getElementById('trace-banner-text')!;
    this.elInspector = document.getElementById('inspector-panel')!;
    this.elModalRoot = document.getElementById('modal-root')!;
    this.elToast = document.getElementById('toast-box')!;

    this.bindStaticControls();
    this.bindSimEvents();
    this.updateMuteLabel();
    this.render(this.sim.state);
  }

  private bindStaticControls(): void {
    const startBtn = document.getElementById('btn-start')!;
    startBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('era');
      this.sim.start();
    });

    document.getElementById('btn-dismiss-tip')!.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.dismissTutorial();
    });

    document.getElementById('btn-cancel-trace')!.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.cancelTrace();
    });

    this.elBtnNextEra.addEventListener('click', () => {
      this.audio.play('era');
      this.sim.advanceEra();
    });

    this.elBtnJournal.addEventListener('click', () => {
      this.audio.play('click');
      this.journalOpen = !this.journalOpen;
      this.render(this.sim.state);
    });

    this.elBtnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    window.addEventListener('keydown', (e) => {
      const st = this.sim.state;
      if (st.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.audio.play('era');
        this.sim.start();
        return;
      }
      if (st.screen !== 'playing') return;

      if (e.key === 'Escape') {
        if (this.journalOpen) {
          this.journalOpen = false;
          this.render(st);
        } else if (st.tracingFromRegionId) {
          this.sim.cancelTrace();
        } else if (st.selectedRegionId) {
          this.sim.selectRegion(null);
        }
        return;
      }

      if (st.pendingEncounter || st.pendingHearthRegionId || this.journalOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.cycleRegion(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.cycleRegion(-1);
      }
    });
  }

  private cycleRegion(delta: number): void {
    const order: RegionId[] = ['africa', 'levant', 'europe', 'east_asia', 'tibet', 'flores'];
    const cur = this.sim.state.selectedRegionId;
    const idx = cur ? order.indexOf(cur) : -1;
    const nextIdx = (idx + delta + order.length) % order.length;
    this.audio.play('click');
    this.sim.selectRegion(order[nextIdx]);
  }

  private bindSimEvents(): void {
    this.sim.on('stateChanged', (st) => this.render(st));
    this.sim.on('corridorTraced', () => this.audio.play('migrate'));
    this.sim.on('encounterStarted', () => this.audio.play('encounter'));
    this.sim.on('encounterResolved', () => this.audio.play('trade'));
    this.sim.on('hearthDiscovered', () => this.audio.play('hearth'));
    this.sim.on('eraChanged', (eraIdx, viewIdx) => {
      if (eraIdx === viewIdx && eraIdx >= 3) {
        this.audio.play('crisis');
      }
    });
    this.sim.on('gameEnded', (victory) => {
      this.audio.play(victory ? 'victory' : 'crisis');
    });
    this.sim.on('toast', (msg) => this.showToast(msg));
  }

  private updateMuteLabel(): void {
    const muted = this.audio.isMuted();
    this.elBtnMute.innerHTML = `${muted ? UI_ICONS.soundOff : UI_ICONS.soundOn}<span>${muted ? 'Muted' : 'Sound'}</span>`;
  }

  private showToast(msg: string): void {
    this.elToast.textContent = msg;
    this.elToast.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.elToast.classList.remove('visible');
    }, 3400);
  }

  private render(st: GameState): void {
    const isTitle = st.screen === 'title';
    this.elTitle.classList.toggle('hidden', !isTitle);
    this.elUiRoot.classList.toggle('hidden', isTitle);

    if (isTitle) {
      this.elModalRoot.classList.add('hidden');
      return;
    }

    // Top stats
    const vitPct = Math.max(0, Math.min(100, (st.vitality / st.maxVitality) * 100));
    this.elVitalityFill.style.width = `${vitPct}%`;
    this.elVitalityVal.textContent = `${st.vitality}`;
    this.elGroupVal.textContent = `${st.sapiensGroupSize}`;
    this.elHearthVal.textContent = `${st.player.hearthsFound} / ${TARGET_HEARTHS}`;
    this.elScoreVal.textContent = `${st.score}`;
    this.elBtnJournal.innerHTML = `${UI_ICONS.journal}<span>Journal (${st.journal.length})</span>`;

    // Active/viewing era banner
    const viewEra = ERAS[st.viewingEraIndex];
    const viewingPast = st.viewingEraIndex < st.eraIndex;
    this.elCrisisEraTag.textContent = viewingPast ? `${viewEra.kyaLabel} (ARCHIVED)` : viewEra.kyaLabel;
    this.elCrisisTitleText.textContent = viewEra.crisisName;

    // Tutorial tip
    if (st.tutorialStep >= 2 || st.screen === 'gameover') {
      this.elTutorialTip.classList.add('hidden');
    } else {
      this.elTutorialTip.classList.remove('hidden');
      this.elTutorialText.innerHTML =
        st.tutorialStep === 0
          ? 'Tap <strong>Africa</strong> or any region to compare hominids, trace a glowing migration corridor, or excavate ancient hearth remains.'
          : 'Great! Resolve encounters to gain <strong>cold/high-altitude traits</strong> &amp; alliances, then click <strong>Advance Era</strong> to progress the crisis timeline.';
    }

    // Trace mode banner
    if (st.tracingFromRegionId) {
      this.elTraceBanner.classList.remove('hidden');
      this.elTraceBannerText.textContent = `Tracing from ${REGIONS[st.tracingFromRegionId].shortName}: tap a glowing destination`;
    } else {
      this.elTraceBanner.classList.add('hidden');
    }

    // Bottom timeline scrubber
    this.renderTimeline(st);

    // Actions & Advance Era button
    this.elActionsVal.textContent = `${st.actionsLeft} / ${st.maxActionsPerEra}`;
    const isFinalEra = st.eraIndex >= ERAS.length - 1;
    this.elBtnNextEra.textContent = isFinalEra ? 'Complete Atlas →' : 'Advance Era →';
    this.elBtnNextEra.disabled = Boolean(st.pendingEncounter || st.pendingHearthRegionId || st.screen !== 'playing');

    // Inspector drawer
    this.renderInspector(st);

    // Modals priority: Gameover > Encounter > Hearth > Journal
    if (st.screen === 'gameover') {
      this.renderGameOverModal(st);
    } else if (st.pendingEncounter) {
      this.renderEncounterModal(st);
    } else if (st.pendingHearthRegionId) {
      this.renderHearthModal(st.pendingHearthRegionId);
    } else if (this.journalOpen) {
      this.renderJournalModal(st);
    } else {
      this.elModalRoot.classList.add('hidden');
      this.elModalRoot.innerHTML = '';
    }
  }

  private renderTimeline(st: GameState): void {
    this.elTimelineTrack.innerHTML = '';
    for (const era of ERAS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'era-node';
      if (era.index === st.viewingEraIndex) {
        btn.classList.add('active');
      } else if (era.index <= st.eraIndex) {
        btn.classList.add('past');
      } else {
        btn.classList.add('locked');
      }
      btn.innerHTML = `<span class="era-kya">${era.kyaLabel}</span><span class="era-label">${era.shortTitle}</span>`;
      if (era.index <= st.eraIndex) {
        btn.addEventListener('click', () => {
          this.audio.play('click');
          this.sim.scrubToEra(era.index);
        });
      }
      this.elTimelineTrack.appendChild(btn);
    }
  }

  private renderInspector(st: GameState): void {
    if (!st.selectedRegionId || st.screen !== 'playing') {
      this.elInspector.classList.add('hidden');
      return;
    }

    const id = st.selectedRegionId;
    const def = REGIONS[id];
    const rState = st.regions[id];
    const nativeSp = SPECIES[def.nativeSpecies];
    const sapiensSp = SPECIES.sapiens;

    this.elInspector.classList.remove('hidden');

    const hazardHtml = def.hazard
      ? `<span class="chip hazard">${TRAIT_ICONS[def.hazard]} ${def.hazardLabel}</span>`
      : '';
    const allianceHtml =
      rState.allied && def.nativeSpecies !== 'sapiens'
        ? `<span class="chip alliance">${UI_ICONS.song} Allied</span>`
        : '';
    const hearthBadge = rState.hearthDiscovered
      ? `<span class="chip trait">${UI_ICONS.hearth} Hearth Documented</span>`
      : '';

    const nativeToolsHtml = nativeSp.tools
      .map((t) => `<span class="chip">${TOOL_ICONS[t]} ${TOOLS[t].name}</span>`)
      .join('');
    const nativeTraitsHtml = nativeSp.traits
      .map((tr) => `<span class="chip trait">${TRAIT_ICONS[tr]} ${TRAITS[tr].name}</span>`)
      .join('');

    const sapiensToolsHtml = st.tools
      .map((t) => `<span class="chip">${TOOL_ICONS[t]} ${TOOLS[t].name}</span>`)
      .join('');
    const sapiensTraitsHtml = st.traits
      .map((tr) => `<span class="chip trait">${TRAIT_ICONS[tr]} ${TRAITS[tr].name}</span>`)
      .join('');

    const reachableFromHere = this.sim.getReachableNeighbors(id);
    const incomingFrom = this.sim.findIncomingOrigin(id);

    let actionsHtml = '';
    if (rState.sapiensPresent) {
      if (reachableFromHere.length > 0) {
        actionsHtml += `
          <button id="btn-trace-from" class="action-btn" type="button" ${st.actionsLeft <= 0 ? 'disabled' : ''}>
            <span>${UI_ICONS.route} Trace Migration Corridor</span>
            <span class="action-hint">1 Action</span>
          </button>`;
      }
      if (!rState.hearthDiscovered) {
        actionsHtml += `
          <button id="btn-explore-hearth" class="action-btn hearth-btn" type="button" ${st.actionsLeft <= 0 ? 'disabled' : ''}>
            <span>${UI_ICONS.hearth} Excavate Hearth Remains</span>
            <span class="action-hint">1 Action</span>
          </button>`;
      }
    } else if (incomingFrom) {
      actionsHtml += `
        <button id="btn-migrate-into" class="action-btn" type="button" ${st.actionsLeft <= 0 ? 'disabled' : ''}>
          <span>${UI_ICONS.route} Migrate from ${REGIONS[incomingFrom].shortName}</span>
          <span class="action-hint">1 Action</span>
        </button>`;
    } else {
      actionsHtml += `<div class="action-hint" style="padding:4px 2px;">Corridor locked or unreachable yet. Advance Era or settle a neighboring region first.</div>`;
    }

    this.elInspector.innerHTML = `
      <div class="inspector-header">
        <div>
          <h3 class="inspector-title">${def.name}</h3>
          <div class="inspector-subtitle">${def.description}</div>
        </div>
        <button id="btn-close-inspector" class="close-x" type="button" aria-label="Close">×</button>
      </div>
      <div class="badge-row" style="margin-bottom:9px;">
        ${hazardHtml}
        ${allianceHtml}
        ${hearthBadge}
      </div>

      <div class="species-row">
        <img src="${nativeSp.spritePath}" alt="${nativeSp.name}">
        <div class="species-meta">
          <div class="species-name">${nativeSp.name} ${def.nativeSpecies === 'sapiens' ? '(Your Kin)' : '(Local Kin)'}</div>
          <div class="species-group-size">Group Size: ${def.nativeSpecies === 'sapiens' ? st.sapiensGroupSize : nativeSp.baseGroupSize} · <em>${nativeSp.scientificName}</em></div>
          <div class="badge-row">${def.nativeSpecies === 'sapiens' ? sapiensToolsHtml + sapiensTraitsHtml : nativeToolsHtml + nativeTraitsHtml}</div>
        </div>
      </div>

      ${
        def.nativeSpecies !== 'sapiens'
          ? `
        <div class="species-row" style="opacity:0.92;">
          <img src="${sapiensSp.spritePath}" alt="${sapiensSp.name}">
          <div class="species-meta">
            <div class="species-name">Your Homo sapiens (${rState.sapiensPresent ? 'Present' : 'Compare'})</div>
            <div class="species-group-size">Cooperative Group: ${st.sapiensGroupSize}</div>
            <div class="badge-row">${sapiensToolsHtml}${sapiensTraitsHtml}</div>
          </div>
        </div>`
          : ''
      }

      <div class="inspector-actions">${actionsHtml}</div>
    `;

    document.getElementById('btn-close-inspector')?.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.selectRegion(null);
    });

    document.getElementById('btn-trace-from')?.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.beginTrace(id);
    });

    document.getElementById('btn-explore-hearth')?.addEventListener('click', () => {
      this.sim.exploreHearth(id);
    });

    document.getElementById('btn-migrate-into')?.addEventListener('click', () => {
      if (incomingFrom) {
        this.sim.traceCorridor(incomingFrom, id);
      }
    });
  }

  private renderEncounterModal(st: GameState): void {
    const enc = st.pendingEncounter!;
    const region = REGIONS[enc.regionId];
    const other = SPECIES[enc.otherSpecies];
    const sap = SPECIES.sapiens;

    this.elModalRoot.classList.remove('hidden');
    this.elModalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-eyebrow">Cross-Species Encounter · ${region.name} · ${enc.scarcityLevel}</div>
            <h2 class="modal-title">Meeting ${other.name}</h2>
          </div>
        </div>
        <p style="margin:0 0 12px; font-size:14.5px; color:var(--parchment-dim); line-height:1.45;">
          Climate pressures have brought your migrating <em>Homo sapiens</em> band face-to-face with
          <strong>${other.name}</strong> over scarce foraging grounds. Compare toolkits and choose how to engage:
        </p>

        <div class="compare-grid">
          <div class="compare-box">
            <div class="species-row" style="margin:0; border:none; padding:0; background:none;">
              <img src="${sap.spritePath}" alt="${sap.name}">
              <div class="species-meta">
                <div class="species-name">Homo sapiens (You)</div>
                <div class="species-group-size">Cooperative Group: ${st.sapiensGroupSize}</div>
                <div class="badge-row">
                  ${st.tools.map((t) => `<span class="chip">${TOOL_ICONS[t]} ${TOOLS[t].name}</span>`).join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="compare-box">
            <div class="species-row" style="margin:0; border:none; padding:0; background:none;">
              <img src="${other.spritePath}" alt="${other.name}">
              <div class="species-meta">
                <div class="species-name">${other.name}</div>
                <div class="species-group-size">Group Size: ${other.baseGroupSize} · <em>${other.scientificName}</em></div>
                <div class="badge-row">
                  ${other.tools.map((t) => `<span class="chip">${TOOL_ICONS[t]} ${TOOLS[t].name}</span>`).join('')}
                  ${other.traits.map((tr) => `<span class="chip trait">${TRAIT_ICONS[tr]} ${TRAITS[tr].name}</span>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="choice-grid">
          <button class="choice-card" data-choice="trade" type="button">
            <div>
              <div class="choice-title">${TOOL_ICONS[other.signatureTool]} Diplomacy &amp; Tool Trade</div>
              <div class="choice-desc">Negotiate fire-making techniques and stone-knapping craft across campfires.</div>
            </div>
            <div class="choice-effect">Gain ${TOOLS[other.signatureTool].name} · +130 Score</div>
          </button>

          <button class="choice-card" data-choice="genetic" type="button">
            <div>
              <div class="choice-title">${UI_ICONS.dna} Genetic Exchange</div>
              <div class="choice-desc">Intermarriage weaves resilient local genes into your lineage for harsh biomes.</div>
            </div>
            <div class="choice-effect">Gain ${TRAITS[other.signatureTrait].name} · +10 Vitality · +160 Score</div>
          </button>

          <button class="choice-card" data-choice="cultural" type="button">
            <div>
              <div class="choice-title">${UI_ICONS.song} Cultural Exchange</div>
              <div class="choice-desc">${other.culturalLore}</div>
            </div>
            <div class="choice-effect">Forge Alliance · +25 Kin · +14 Vitality · +150 Score</div>
          </button>
        </div>
      </div>
    `;

    this.elModalRoot.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.choice as 'trade' | 'genetic' | 'cultural';
        this.sim.resolveEncounter(c);
      });
    });
  }

  private renderHearthModal(regionId: RegionId): void {
    const region = REGIONS[regionId];
    const h = region.hearth;

    this.elModalRoot.classList.remove('hidden');
    this.elModalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-eyebrow">Ultimate Discovery Milestone · ${region.name}</div>
            <h2 class="modal-title">${h.siteName}</h2>
          </div>
        </div>
        <div class="hearth-showcase">
          <img src="assets/sprites/hearth_remains.png" alt="Ancient Hearth Remains">
          <div>
            <div style="font-size:13px; color:var(--ochre-gold); text-transform:uppercase; letter-spacing:0.1em; margin-bottom:4px;">
              ${h.eraNote} · +250 Score · +12 Vitality
            </div>
            <p style="margin:0 0 8px; font-size:15px; line-height:1.45; color:var(--parchment);">
              ${h.journalEntry}
            </p>
            <div style="font-size:13.5px; color:var(--parchment-dim);">
              <div><strong>Charred Bones:</strong> ${h.charredBones}</div>
              <div><strong>Forgotten Seeds:</strong> ${h.roastedSeeds}</div>
            </div>
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button id="btn-close-hearth" class="btn-primary" type="button">Record in Journal</button>
        </div>
      </div>
    `;

    document.getElementById('btn-close-hearth')?.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.closeHearthModal();
    });
  }

  private renderJournalModal(st: GameState): void {
    this.elModalRoot.classList.remove('hidden');
    const entriesHtml =
      st.journal.length === 0
        ? `<p style="color:var(--parchment-dim); font-size:14px;">No ancient hearths excavated yet. Select a settled region and click <strong>Excavate Hearth Remains</strong> to uncover charred bones and seeds from forgotten meals.</p>`
        : st.journal
            .map(
              (e) => `
          <div class="journal-entry">
            <h4>${UI_ICONS.hearth} ${e.siteName} <span style="font-size:12.5px; color:var(--parchment-dim); font-weight:400;">(${REGIONS[e.regionId].shortName} · ${e.eraLabel})</span></h4>
            <p style="margin-bottom:5px;">${e.entryText}</p>
            <p style="font-size:12.5px; color:var(--ochre-gold);">Bones: ${e.charredBones} · Seeds: ${e.roastedSeeds}</p>
          </div>`,
            )
            .join('');

    this.elModalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-eyebrow">Cartographer's Field Archive</div>
            <h2 class="modal-title">Atlas Journal (${st.player.hearthsFound} / ${TARGET_HEARTHS} Hearths)</h2>
          </div>
          <button id="btn-close-journal" class="close-x" type="button" aria-label="Close">×</button>
        </div>

        <div style="margin-bottom:12px;">
          <div class="stat-label" style="margin-bottom:5px;">Toolkit &amp; Genetic Adaptations</div>
          <div class="badge-row">
            ${st.tools.map((t) => `<span class="chip">${TOOL_ICONS[t]} ${TOOLS[t].name}</span>`).join('')}
            ${st.traits.map((tr) => `<span class="chip trait">${TRAIT_ICONS[tr]} ${TRAITS[tr].name}</span>`).join('')}
            ${st.alliances.map((sp) => `<span class="chip alliance">${UI_ICONS.song} Allied: ${SPECIES[sp].name}</span>`).join('')}
          </div>
        </div>

        <div class="stat-label">Excavated Hearth Remains</div>
        <div class="journal-list">${entriesHtml}</div>
      </div>
    `;

    document.getElementById('btn-close-journal')?.addEventListener('click', () => {
      this.audio.play('click');
      this.journalOpen = false;
      this.render(this.sim.state);
    });
  }

  private renderGameOverModal(st: GameState): void {
    this.elModalRoot.classList.remove('hidden');
    this.elModalRoot.innerHTML = `
      <div class="modal-card" style="text-align:center; max-width:560px;">
        <div class="modal-eyebrow">${st.victory ? 'Expedition Complete · 30,000 YA' : 'Expedition Ended'}</div>
        <h2 class="modal-title" style="font-size:30px; margin-bottom:10px; color:${st.victory ? 'var(--ochre-bright)' : 'var(--ember-red)'};">
          ${st.victory ? 'Atlas of Ancient Kin Completed' : 'Migration Line Faltered'}
        </h2>
        <p style="margin:0 0 18px; font-size:15.5px; line-height:1.48; color:var(--parchment-dim);">
          ${st.endReason}
        </p>

        <div class="title-pillars" style="margin-bottom:20px; text-align:center;">
          <div class="pillar-chip">
            <strong>Final Score</strong>
            ${st.score}
          </div>
          <div class="pillar-chip">
            <strong>Hearths Found</strong>
            ${st.player.hearthsFound} / ${TARGET_HEARTHS}
          </div>
          <div class="pillar-chip">
            <strong>Alliances &amp; Kin</strong>
            ${st.alliances.length} Allies · ${st.sapiensGroupSize} Kin
          </div>
        </div>

        <button id="btn-restart" class="btn-primary" type="button">New Expedition</button>
      </div>
    `;

    document.getElementById('btn-restart')?.addEventListener('click', () => {
      this.audio.play('era');
      this.journalOpen = false;
      this.sim.restart();
    });
  }
}
