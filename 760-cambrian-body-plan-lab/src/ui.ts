import EventEmitter from 'eventemitter3';
import {
  computeOrganismStats,
  EPOCHS,
  formatTime,
  getBudgetMax,
  getBudgetUsed,
  MUTATIONS,
  TRAIT_LIST,
  TRAIT_MAP,
} from './config';
import { drawCreatureCanvas2D } from './creatureRenderer';
import { GameScreen, HudSnapshot, MutationId, RunSummary, SaveData, TraitId } from './types';

export interface UIEvents {
  enterLab: () => void;
  startDive: () => void;
  continueEndless: () => void;
  returnToLab: () => void;
  toggleMute: () => void;
  triggerInk: () => void;
  toggleTuck: (active?: boolean) => void;
  saveChanged: (save: SaveData) => void;
  playClick: () => void;
  playEvolve: () => void;
}

export class UIController extends EventEmitter<UIEvents> {
  private titleOverlay = document.getElementById('title-overlay')!;
  private labOverlay = document.getElementById('lab-overlay')!;
  private hudOverlay = document.getElementById('hud-overlay')!;
  private summaryOverlay = document.getElementById('summary-overlay')!;
  private epochBanner = document.getElementById('epoch-banner')!;

  private titleRecords = document.getElementById('title-records')!;
  private labDnaPill = document.getElementById('lab-dna-pill')!;
  private labBudgetPill = document.getElementById('lab-budget-pill')!;
  private labBudgetLabel = document.getElementById('lab-budget-label')!;
  private labBudgetBar = document.getElementById('lab-budget-bar')!;
  private labTraitsGrid = document.getElementById('lab-traits-grid')!;
  private labMutationsRow = document.getElementById('lab-mutations-row')!;
  private previewCanvas = document.getElementById('lab-preview-canvas') as HTMLCanvasElement;
  private previewCtx = this.previewCanvas.getContext('2d')!;

  private statHp = document.getElementById('stat-hp')!;
  private statArmor = document.getElementById('stat-armor')!;
  private statSpeed = document.getElementById('stat-speed')!;
  private statVision = document.getElementById('stat-vision')!;
  private statTuck = document.getElementById('stat-tuck')!;
  private statDrain = document.getElementById('stat-drain')!;

  private hudEpochName = document.getElementById('hud-epoch-name')!;
  private hudTimer = document.getElementById('hud-timer')!;
  private hudHpFill = document.getElementById('hud-hp-fill')!;
  private hudHpVal = document.getElementById('hud-hp-val')!;
  private hudEngFill = document.getElementById('hud-eng-fill')!;
  private hudEngVal = document.getElementById('hud-eng-val')!;
  private hudDna = document.getElementById('hud-dna')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudHint = document.getElementById('hud-hint')!;

  private btnInk = document.getElementById('btn-ink') as HTMLButtonElement;
  private abInkMeta = document.getElementById('ab-ink-meta')!;
  private abInkCd = document.getElementById('ab-ink-cd')!;
  private btnTuck = document.getElementById('btn-tuck') as HTMLButtonElement;
  private abTuckMeta = document.getElementById('ab-tuck-meta')!;

  private btnLabMute = document.getElementById('btn-lab-mute') as HTMLButtonElement;
  private btnHudMute = document.getElementById('btn-hud-mute') as HTMLButtonElement;

  private bannerKicker = document.getElementById('epoch-banner-kicker')!;
  private bannerTitle = document.getElementById('epoch-banner-title')!;
  private bannerSub = document.getElementById('epoch-banner-sub')!;
  private bannerTimer: number | null = null;

  private sumTag = document.getElementById('summary-tag')!;
  private sumTitle = document.getElementById('summary-title')!;
  private sumSub = document.getElementById('summary-sub')!;
  private sumEpoch = document.getElementById('sum-epoch')!;
  private sumTime = document.getElementById('sum-time')!;
  private sumDna = document.getElementById('sum-dna')!;
  private sumScore = document.getElementById('sum-score')!;
  private btnSumContinue = document.getElementById('btn-sum-continue') as HTMLButtonElement;

  private save: SaveData;
  private screen: GameScreen = 'title';
  private previewRaf: number | null = null;
  private previewPhase = 0;
  private isCoarse = false;

  constructor(initialSave: SaveData) {
    super();
    this.save = initialSave;
    this.isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.bindEvents();
    this.updateDeviceHints();
    this.renderTitleRecords();
  }

  private bindEvents(): void {
    document.getElementById('btn-enter-lab')?.addEventListener('click', () => {
      this.emit('playClick');
      this.emit('enterLab');
    });
    document.getElementById('btn-quick-dive')?.addEventListener('click', () => {
      this.emit('playClick');
      this.emit('startDive');
    });
    document.getElementById('btn-launch-dive')?.addEventListener('click', () => {
      this.emit('playClick');
      this.emit('startDive');
    });
    document.getElementById('btn-hud-lab')?.addEventListener('click', () => {
      this.emit('playClick');
      this.emit('returnToLab');
    });
    document.getElementById('btn-sum-lab')?.addEventListener('click', () => {
      this.emit('playClick');
      this.emit('returnToLab');
    });
    document.getElementById('btn-sum-retry')?.addEventListener('click', () => {
      this.emit('playClick');
      this.emit('startDive');
    });
    document.getElementById('btn-sum-continue')?.addEventListener('click', () => {
      this.emit('playClick');
      this.emit('continueEndless');
    });

    const onMute = () => this.emit('toggleMute');
    this.btnLabMute.addEventListener('click', onMute);
    this.btnHudMute.addEventListener('click', onMute);

    // Ability buttons (work cleanly on both mouse click and touch tap)
    this.btnInk.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.emit('triggerInk');
    });
    this.btnTuck.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.emit('toggleTuck');
    });

    window.addEventListener('touchstart', () => {
      if (!this.isCoarse) {
        this.isCoarse = true;
        this.updateDeviceHints();
      }
    }, { passive: true, once: true });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (this.screen === 'title') {
          this.emit('playClick');
          this.emit('enterLab');
        } else if (this.screen === 'lab') {
          this.emit('playClick');
          this.emit('startDive');
        }
      }
    });
  }

  private updateDeviceHints(): void {
    if (this.isCoarse) {
      this.hudHint.textContent = 'Drag Reef: Swim • Tap Buttons: Ink Cloud & Shell Tuck';
      this.abInkMeta.textContent = 'Tap • 18 ENG';
      this.abTuckMeta.textContent = 'Tap Toggle';
    } else {
      this.hudHint.textContent = 'WASD / Arrows: Swim • Q / Space: Ink Cloud • E / Shift: Shell Tuck';
      this.abInkMeta.textContent = '[Q / Space] 18 ENG';
      this.abTuckMeta.textContent = '[E / Shift] Hold/Tap';
    }
  }

  public setMuted(muted: boolean): void {
    const label = muted ? 'SFX OFF' : 'SFX ON';
    this.btnLabMute.textContent = label;
    this.btnHudMute.textContent = label;
  }

  public updateSave(save: SaveData): void {
    this.save = save;
    this.renderTitleRecords();
    if (this.screen === 'lab') {
      this.renderLab();
    }
  }

  public setScreen(screen: GameScreen): void {
    this.screen = screen;
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.labOverlay.classList.toggle('hidden', screen !== 'lab');
    this.hudOverlay.classList.toggle('hidden', screen !== 'playing');
    this.summaryOverlay.classList.toggle('hidden', screen !== 'gameover' && screen !== 'milestone');

    if (screen === 'title') {
      this.renderTitleRecords();
    }
    if (screen === 'lab') {
      this.renderLab();
      this.startPreviewLoop();
    } else {
      this.stopPreviewLoop();
    }
  }

  private renderTitleRecords(): void {
    if (this.save.bestTimeSec > 0 || this.save.highScore > 0) {
      const epochName = EPOCHS[this.save.bestEpochIndex]?.shortName ?? 'Epoch I';
      this.titleRecords.innerHTML = `
        <span>Best Survival: <strong>${formatTime(this.save.bestTimeSec)}</strong> (${epochName})</span>
        <span>High Score: <strong>${this.save.highScore}</strong></span>
        <span>DNA Bank: <strong>${this.save.dnaBank}</strong></span>
      `;
    } else {
      this.titleRecords.innerHTML = `<span>DNA Bank: <strong>${this.save.dnaBank}</strong> &bull; Ready to Evolve</span>`;
    }
  }

  public renderLab(): void {
    const budgetMax = getBudgetMax(this.save);
    const budgetUsed = getBudgetUsed(this.save.equipped);
    const stats = computeOrganismStats(this.save.equipped, this.save);

    this.labDnaPill.textContent = `DNA: ${this.save.dnaBank}`;
    this.labBudgetPill.textContent = `Budget: ${budgetUsed} / ${budgetMax} E`;
    this.labBudgetPill.classList.toggle('over', budgetUsed > budgetMax);
    this.labBudgetLabel.textContent = `${budgetUsed} / ${budgetMax} E`;

    const pct = Math.min(100, (budgetUsed / Math.max(1, budgetMax)) * 100);
    this.labBudgetBar.style.width = `${pct}%`;
    this.labBudgetBar.style.background =
      budgetUsed > budgetMax ? '#ff6b4a' : pct > 85 ? '#f5b942' : '#7bf1a8';

    this.statHp.textContent = `${stats.maxHp}`;
    this.statArmor.textContent = `${Math.round(stats.armorReduction * 100)}%`;
    this.statSpeed.textContent = `${Math.round(stats.moveSpeed)}`;
    this.statVision.textContent = `${(1 / stats.visionZoom).toFixed(2)}x`;
    this.statTuck.textContent = `${Math.round(stats.tuckDamageReduction * 100)}%`;
    this.statDrain.textContent =
      stats.moveDrainPerSec < 2.3 ? 'Low' : stats.moveDrainPerSec < 3.4 ? 'Balanced' : 'High';

    // Render 4 trait cards
    this.labTraitsGrid.innerHTML = '';
    for (const def of TRAIT_LIST) {
      const id = def.id;
      const eq = this.save.equipped[id];
      const unlocked = this.save.unlockedTiers[id];
      const curCost = def.tierEnergyCost[eq];
      const nextEqCost = eq < unlocked ? def.tierEnergyCost[eq + 1] - curCost : 0;
      const canInc = eq < unlocked && budgetUsed + nextEqCost <= budgetMax;
      const canDec = eq > 0;

      const nextUnlockTier = unlocked + 1;
      const unlockCost = nextUnlockTier <= 3 ? def.unlockDnaCost[nextUnlockTier] : 0;
      const canUnlock = nextUnlockTier <= 3 && this.save.dnaBank >= unlockCost;

      const card = document.createElement('div');
      card.className = `trait-card${eq > 0 ? ' active' : ''}`;
      card.innerHTML = `
        <div class="trait-top">
          <span class="trait-name" style="color:${def.accentColor}">${def.name}</span>
          <span class="trait-cost">${curCost} E</span>
        </div>
        <div class="trait-desc">${def.shortDesc}</div>
        <div class="trait-controls">
          <div class="tier-stepper">
            <button class="btn-step" data-act="dec" data-trait="${id}" ${canDec ? '' : 'disabled'}>-</button>
            <span class="tier-badge">T${eq} / T${unlocked}</span>
            <button class="btn-step" data-act="inc" data-trait="${id}" ${canInc ? '' : 'disabled'}>+</button>
          </div>
          ${
            nextUnlockTier <= 3
              ? `<button class="btn-unlock" data-act="unlock" data-trait="${id}" ${canUnlock ? '' : 'disabled'}>Unlock T${nextUnlockTier} (${unlockCost} DNA)</button>`
              : `<span class="tier-badge" style="color:#7bf1a8">MAXED</span>`
          }
        </div>
      `;
      this.labTraitsGrid.appendChild(card);
    }

    // Bind trait buttons
    this.labTraitsGrid.querySelectorAll('button[data-trait]').forEach((el) => {
      el.addEventListener('click', () => {
        const btn = el as HTMLButtonElement;
        const trait = btn.dataset.trait as TraitId;
        const act = btn.dataset.act;
        if (act === 'inc') this.adjustTrait(trait, 1);
        else if (act === 'dec') this.adjustTrait(trait, -1);
        else if (act === 'unlock') this.unlockTrait(trait);
      });
    });

    // Render 2 mutation cards
    this.labMutationsRow.innerHTML = '';
    for (const mut of MUTATIONS) {
      const lvl = this.save.mutations[mut.id];
      const maxed = lvl >= mut.maxLevel;
      const cost = maxed ? 0 : mut.dnaCosts[lvl];
      const canBuy = !maxed && this.save.dnaBank >= cost;
      const mCard = document.createElement('div');
      mCard.className = 'mutation-card';
      mCard.innerHTML = `
        <div class="mutation-info">
          <strong>${mut.name} (Lv ${lvl}/${mut.maxLevel})</strong>
          <span>${mut.desc}</span>
        </div>
        ${
          maxed
            ? `<span class="tier-badge" style="color:#7bf1a8">MAX</span>`
            : `<button class="btn-unlock" data-mut="${mut.id}" ${canBuy ? '' : 'disabled'}>Evolve (${cost} DNA)</button>`
        }
      `;
      this.labMutationsRow.appendChild(mCard);
    }

    this.labMutationsRow.querySelectorAll('button[data-mut]').forEach((el) => {
      el.addEventListener('click', () => {
        const mutId = (el as HTMLButtonElement).dataset.mut as MutationId;
        this.buyMutation(mutId);
      });
    });
  }

  private adjustTrait(id: TraitId, delta: number): void {
    const next = this.save.equipped[id] + delta;
    if (next < 0 || next > this.save.unlockedTiers[id]) return;
    const candidate = { ...this.save.equipped, [id]: next };
    if (getBudgetUsed(candidate) > getBudgetMax(this.save)) return;
    this.save.equipped = candidate;
    this.emit('playClick');
    this.emit('saveChanged', this.save);
    this.renderLab();
  }

  private unlockTrait(id: TraitId): void {
    const unlocked = this.save.unlockedTiers[id];
    if (unlocked >= 3) return;
    const nextTier = unlocked + 1;
    const cost = TRAIT_MAP[id].unlockDnaCost[nextTier];
    if (this.save.dnaBank < cost) return;
    this.save.dnaBank -= cost;
    this.save.unlockedTiers[id] = nextTier;
    // Auto-equip if it fits in the remaining budget
    const candidate = { ...this.save.equipped, [id]: nextTier };
    if (getBudgetUsed(candidate) <= getBudgetMax(this.save)) {
      this.save.equipped = candidate;
    }
    this.emit('playEvolve');
    this.emit('saveChanged', this.save);
    this.renderLab();
  }

  private buyMutation(id: MutationId): void {
    const mut = MUTATIONS.find((m) => m.id === id);
    if (!mut) return;
    const lvl = this.save.mutations[id];
    if (lvl >= mut.maxLevel) return;
    const cost = mut.dnaCosts[lvl];
    if (this.save.dnaBank < cost) return;
    this.save.dnaBank -= cost;
    this.save.mutations[id] = lvl + 1;
    this.emit('playEvolve');
    this.emit('saveChanged', this.save);
    this.renderLab();
  }

  private startPreviewLoop(): void {
    if (this.previewRaf !== null) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.previewPhase += dt;
      this.drawPreview();
      this.previewRaf = requestAnimationFrame(tick);
    };
    this.previewRaf = requestAnimationFrame(tick);
  }

  private stopPreviewLoop(): void {
    if (this.previewRaf !== null) {
      cancelAnimationFrame(this.previewRaf);
      this.previewRaf = null;
    }
  }

  private drawPreview(): void {
    const ctx = this.previewCtx;
    const w = this.previewCanvas.width;
    const h = this.previewCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle geometric lab grid rings
    ctx.strokeStyle = 'rgba(72, 219, 212, 0.14)';
    ctx.lineWidth = 1;
    for (const r of [36, 62, 86]) {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawCreatureCanvas2D(ctx, w / 2, h / 2 + 4, {
      plan: this.save.equipped,
      phase: this.previewPhase,
      speedRatio: 0.55,
      tucked: false,
      hurtFlash: 0,
      scale: 1.55,
    });
  }

  public updateHud(snap: HudSnapshot): void {
    this.hudEpochName.textContent = snap.epochName;
    this.hudTimer.textContent = formatTime(snap.survivalSec);

    const hpPct = Math.max(0, Math.min(100, (snap.hp / Math.max(1, snap.maxHp)) * 100));
    this.hudHpFill.style.width = `${hpPct}%`;
    this.hudHpFill.style.background = hpPct > 45 ? '#ff6b4a' : '#ff3b30';
    this.hudHpVal.textContent = `${Math.ceil(snap.hp)}/${snap.maxHp}`;

    const engPct = Math.max(0, Math.min(100, (snap.energy / Math.max(1, snap.maxEnergy)) * 100));
    this.hudEngFill.style.width = `${engPct}%`;
    this.hudEngFill.style.background = engPct > 30 ? '#7bf1a8' : '#f5b942';
    this.hudEngVal.textContent = `${Math.ceil(snap.energy)}/${snap.maxEnergy}`;

    this.hudDna.textContent = `DNA: +${snap.dnaRun}`;
    this.hudScore.textContent = `SCORE: ${Math.floor(snap.score)}`;

    const readyPct = Math.round((1 - Math.max(0, Math.min(1, snap.inkCooldownRatio))) * 100);
    this.abInkCd.style.width = `${readyPct}%`;
    this.abInkCd.style.background = snap.inkReady ? '#c57bff' : '#6c5a8a';
    this.btnInk.style.opacity = snap.inkReady ? '1' : '0.68';

    this.btnTuck.classList.toggle('active', snap.tucked);
    if (!this.isCoarse) {
      this.abTuckMeta.textContent = snap.tucked
        ? 'TUCKED! [Release]'
        : snap.hasShell
        ? '[E / Shift] Armor Tuck'
        : '[E / Shift] Flat Crouch';
    } else {
      this.abTuckMeta.textContent = snap.tucked ? 'TUCKED (Tap)' : snap.hasShell ? 'Tap Armor Tuck' : 'Tap Crouch';
    }
  }

  public showEpochBanner(kicker: string, title: string, subtitle: string): void {
    this.bannerKicker.textContent = kicker;
    this.bannerTitle.textContent = title;
    this.bannerSub.textContent = subtitle;
    this.epochBanner.classList.add('visible');
    if (this.bannerTimer !== null) {
      window.clearTimeout(this.bannerTimer);
    }
    this.bannerTimer = window.setTimeout(() => {
      this.epochBanner.classList.remove('visible');
    }, 3600);
  }

  public showSummary(summary: RunSummary): void {
    this.sumTag.textContent = summary.victory ? 'CAMBRIAN MILESTONE REACHED' : 'SPECIMEN EXTINCT';
    this.sumTitle.textContent = summary.victory ? 'Apex Survivor!' : 'Dive Complete';
    this.sumSub.textContent = summary.victory
      ? 'You survived the entire Cambrian Explosion arms race! Continue endless or refine your body plan.'
      : 'Your collected DNA shards are banked. Adapt your body plan in the Lab and dive again!';
    this.sumEpoch.textContent = summary.epochName;
    this.sumTime.textContent = formatTime(summary.survivalSec);
    this.sumDna.textContent = `+${summary.dnaEarned}`;
    this.sumScore.textContent = `${Math.floor(summary.score)}`;
    this.btnSumContinue.classList.toggle('hidden', !summary.victory);
    this.setScreen(summary.victory ? 'milestone' : 'gameover');
  }
}
