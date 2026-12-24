import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  STERILITY_THRESHOLD,
  WARNING_THRESHOLD,
  breedParents,
  checkMilestone,
  computeGenerationScore,
  createInitialPopulation,
  createWildSpecimen
} from './genetics';
import { LabBackgroundCanvas } from './labCanvas';
import { SPECIES_LIST, SPECIES_MAP } from './species';
import { renderEvolutionTree } from './treeView';
import type {
  GameHandle,
  GameStateSnapshot,
  GenerationNode,
  SavedProgress,
  ScreenState,
  SpeciesId,
  Specimen
} from './types';
import { drawSpecimenVector } from './vectorArt';

const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  unlockedMilestones: [],
  bestScore: 0,
  totalGenerationsBred: 0
};

const FEED_CAPACITY = 3; // Supports 2 normal parents (cost 2) or 1 normal + 1 extreme (cost 3), blocks 2 extremes (cost 4)

class WildToTameGame {
  private bgCanvas: LabBackgroundCanvas;
  private audio = createAudio({ bgmVolume: 0.34, sfxVolume: 0.72, muteStorageKey: 'wtt_muted' });
  private audioLoaded = false;
  private audioUnlocked = false;

  private screen: ScreenState = 'title';
  private paused = false;
  private animTime = 0;
  private lastRaf = 0;

  private speciesId: SpeciesId = 'corn';
  private generation = 1;
  private diversity = 88;
  private score = 0;
  private lives = 2; // Emergency Wild Outcross rescues remaining
  private outcrossCooldown = 0;
  private sterilityCrisis = false;
  private milestoneUnlocked: string | null = null;
  private unlockedThisRun = new Set<string>();
  private selectedTreeGen: number | null = null;
  private toastMessage = 'Select 2 parents to breed Gen 2';

  private specimens: Specimen[] = [];
  private history: GenerationNode[] = [];
  private specimenCanvases: Map<string, HTMLCanvasElement> = new Map();
  private titlePreviewCanvases: Map<SpeciesId, HTMLCanvasElement> = new Map();
  private titlePreviewSpecimens: Record<SpeciesId, Specimen>;
  private championSpecimen: Specimen | null = null;

  private save: SavedProgress = { ...DEFAULT_SAVE };

  // DOM references
  private elSpeciesTabs = document.getElementById('species-tabs')!;
  private elHudGen = document.getElementById('hud-gen')!;
  private elHudDiv = document.getElementById('hud-diversity')!;
  private elBarDiv = document.getElementById('bar-diversity')!;
  private elPillDiv = document.getElementById('pill-diversity')!;
  private elHudResLabel = document.getElementById('hud-resource-label')!;
  private elHudFeed = document.getElementById('hud-feed')!;
  private elPillFeed = document.getElementById('pill-feed')!;
  private elHudScore = document.getElementById('hud-score')!;
  private elStatusStrip = document.getElementById('status-strip')!;
  private elStatusLeft = document.getElementById('status-left')!;
  private elToastNote = document.getElementById('toast-note')!;
  private elGrid = document.getElementById('specimen-grid')!;
  private elDockInfo = document.getElementById('dock-info')!;
  private elBtnOutcross = document.getElementById('btn-outcross') as HTMLButtonElement;
  private elBtnBreed = document.getElementById('btn-breed') as HTMLButtonElement;
  private elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private elBtnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private elTreeContainer = document.getElementById('tree-container')!;
  private elTreeInspector = document.getElementById('tree-inspector')!;

  private elOverlayTitle = document.getElementById('overlay-title')!;
  private elTitlePicker = document.getElementById('title-lineage-picker')!;
  private elStartBtn = document.getElementById('start-btn') as HTMLButtonElement;

  private elOverlayMilestone = document.getElementById('overlay-milestone')!;
  private elMsTitle = document.getElementById('ms-title')!;
  private elMsSummary = document.getElementById('ms-summary')!;
  private elMsStats = document.getElementById('ms-stats')!;
  private elMsCanvas = document.getElementById('ms-canvas') as HTMLCanvasElement;

  private elOverlayGameover = document.getElementById('overlay-gameover')!;
  private elGoSummary = document.getElementById('go-summary')!;

  constructor() {
    const canvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    this.bgCanvas = new LabBackgroundCanvas(canvas);

    // Pre-build showcase specimens for the title lineage picker
    this.titlePreviewSpecimens = {
      corn: { ...createWildSpecimen('corn', 1, 0), traits: [76, 78, 82], code: 'CORN' },
      dog: { ...createWildSpecimen('dog', 1, 0), traits: [80, 76, 74], code: 'DOG' },
      brassica: { ...createWildSpecimen('brassica', 1, 0), traits: [35, 82, 32], code: 'BRAS' }
    };

    this.initAudio();
    this.bindEvents();
    this.initLineage('corn');
    this.renderTitlePicker();
    this.hydrateSave();
    this.exposeHandle();

    this.lastRaf = performance.now();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<SavedProgress>('wtt_progress_v1', DEFAULT_SAVE);
      this.save = {
        ...DEFAULT_SAVE,
        ...loaded,
        unlockedMilestones: Array.isArray(loaded.unlockedMilestones) ? loaded.unlockedMilestones : [],
        bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
        totalGenerationsBred: Number.isFinite(loaded.totalGenerationsBred) ? loaded.totalGenerationsBred : 0
      };
      this.renderSpeciesTabs();
    } catch {
      // ignore storage failure
    }
  }

  private async persistSave(): Promise<void> {
    try {
      await saveState('wtt_progress_v1', this.save);
    } catch {
      // ignore
    }
  }

  private initAudio(): void {
    this.audio
      .load({
        bgm: 'assets/audio/bgm_lab.mp3',
        select: 'assets/audio/select.wav',
        cull: 'assets/audio/cull.wav',
        breed: 'assets/audio/breed.wav',
        outcross: 'assets/audio/outcross.wav',
        milestone: 'assets/audio/milestone.wav',
        warning: 'assets/audio/warning.wav',
        extreme: 'assets/audio/extreme.wav'
      })
      .then(() => {
        this.audioLoaded = true;
        if (this.audioUnlocked && !this.audio.isMuted()) {
          this.audio.playBgm('bgm', { loop: true, volume: 0.45, fadeMs: 600 });
        }
      })
      .catch(() => {
        // non-fatal if offline or muted
      });
    this.updateMuteIcon();
  }

  private unlockAudio(): void {
    if (this.audioUnlocked) return;
    this.audioUnlocked = true;
    this.audio.unlock();
    if (this.audioLoaded && !this.audio.isMuted()) {
      this.audio.playBgm('bgm', { loop: true, volume: 0.45, fadeMs: 500 });
    }
  }

  private playSfx(key: string): void {
    if (!this.audioUnlocked) this.unlockAudio();
    if (this.audioLoaded) {
      this.audio.playSfx(key, { jitter: 0.04 });
    }
  }

  private updateMuteIcon(): void {
    this.elBtnMute.innerHTML = this.audio.isMuted()
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.bgCanvas.resize());

    // First-gesture audio unlock
    const onFirstGesture = () => this.unlockAudio();
    window.addEventListener('pointerdown', onFirstGesture, { once: true });

    this.elStartBtn.addEventListener('click', () => {
      this.unlockAudio();
      this.startGame(this.speciesId);
    });

    this.elBtnMute.addEventListener('click', () => {
      this.unlockAudio();
      this.audio.toggleMute();
      this.updateMuteIcon();
    });

    this.elBtnReset.addEventListener('click', () => {
      this.unlockAudio();
      this.playSfx('cull');
      this.initLineage(this.speciesId);
    });

    this.elBtnBreed.addEventListener('click', () => {
      this.unlockAudio();
      this.breedNextGeneration();
    });

    this.elBtnOutcross.addEventListener('click', () => {
      this.unlockAudio();
      this.introduceOutcross();
    });

    // Milestone modal buttons
    document.getElementById('ms-continue')!.addEventListener('click', () => {
      this.elOverlayMilestone.classList.add('hidden');
      this.toastMessage = 'Endless mode: keep refining or try another branch!';
      this.renderUI();
    });
    document.getElementById('ms-switch')!.addEventListener('click', () => {
      this.elOverlayMilestone.classList.add('hidden');
      this.switchToNextSpecies();
    });
    document.getElementById('ms-new')!.addEventListener('click', () => {
      this.elOverlayMilestone.classList.add('hidden');
      this.initLineage(this.speciesId);
    });

    // Gameover modal buttons
    document.getElementById('go-retry')!.addEventListener('click', () => {
      this.elOverlayGameover.classList.add('hidden');
      this.screen = 'playing';
      this.initLineage(this.speciesId);
    });
    document.getElementById('go-switch')!.addEventListener('click', () => {
      this.elOverlayGameover.classList.add('hidden');
      this.screen = 'playing';
      this.switchToNextSpecies();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.unlockAudio();
          this.startGame(this.speciesId);
        }
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        this.selectParent(idx);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.breedNextGeneration();
      } else if (e.key.toLowerCase() === 'o') {
        this.introduceOutcross();
      } else if (e.key.toLowerCase() === 'm') {
        this.audio.toggleMute();
        this.updateMuteIcon();
      }
    });
  }

  private renderTitlePicker(): void {
    this.elTitlePicker.innerHTML = '';
    this.titlePreviewCanvases.clear();

    for (const sp of SPECIES_LIST) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `lineage-option${sp.id === this.speciesId ? ' active' : ''}`;
      card.dataset.species = sp.id;

      const canvas = document.createElement('canvas');
      canvas.className = 'lineage-preview-canvas';
      canvas.width = 192;
      canvas.height = 164;
      this.titlePreviewCanvases.set(sp.id, canvas);

      const h3 = document.createElement('h3');
      h3.textContent = sp.shortTitle;

      const p = document.createElement('p');
      p.textContent = sp.tagline;

      card.append(canvas, h3, p);
      card.addEventListener('click', () => {
        this.speciesId = sp.id;
        this.initLineage(sp.id);
        this.elTitlePicker.querySelectorAll('.lineage-option').forEach((el) => {
          el.classList.toggle('active', (el as HTMLElement).dataset.species === sp.id);
        });
      });

      this.elTitlePicker.appendChild(card);
    }
  }

  private switchToNextSpecies(): void {
    const order: SpeciesId[] = ['corn', 'dog', 'brassica'];
    const next = order[(order.indexOf(this.speciesId) + 1) % order.length];
    this.initLineage(next);
  }

  startGame(id?: SpeciesId): void {
    if (id && id !== this.speciesId) {
      this.initLineage(id);
    }
    this.screen = 'playing';
    this.elOverlayTitle.classList.add('hidden');
    this.elOverlayGameover.classList.add('hidden');
    this.elOverlayMilestone.classList.add('hidden');
    this.playSfx('breed');
    this.bgCanvas.spawnBreedWave(SPECIES_MAP[this.speciesId].accentColor);
    this.renderUI();
  }

  initLineage(id: SpeciesId): void {
    this.speciesId = id;
    this.generation = 1;
    this.diversity = 88;
    this.score = 0;
    this.lives = 2;
    this.outcrossCooldown = 0;
    this.sterilityCrisis = false;
    this.milestoneUnlocked = null;
    this.unlockedThisRun.clear();
    this.selectedTreeGen = null;
    this.specimens = createInitialPopulation(id);
    this.toastMessage = `Select 2 parents to breed Gen 2`;

    const avg = this.computeAverageTraits(this.specimens);
    this.history = [
      {
        generation: 1,
        avgTraits: avg,
        bestTraits: this.computeBestTraits(this.specimens),
        diversity: this.diversity,
        culledCount: 0,
        selectedCodes: [],
        hadOutcross: false,
        hadExtreme: false,
        hadSterility: false,
        milestoneId: null,
        milestoneName: null
      }
    ];

    this.renderUI();
  }

  private computeAverageTraits(list: Specimen[]): [number, number, number] {
    const active = list.filter((s) => !s.culled);
    if (active.length === 0) return [0, 0, 0];
    const sum: [number, number, number] = [0, 0, 0];
    for (const s of active) {
      sum[0] += s.traits[0];
      sum[1] += s.traits[1];
      sum[2] += s.traits[2];
    }
    return [
      Math.round(sum[0] / active.length),
      Math.round(sum[1] / active.length),
      Math.round(sum[2] / active.length)
    ];
  }

  private computeBestTraits(list: Specimen[]): [number, number, number] {
    const best: [number, number, number] = [0, 0, 0];
    for (const s of list) {
      if (s.culled) continue;
      best[0] = Math.max(best[0], s.traits[0]);
      best[1] = Math.max(best[1], s.traits[1]);
      best[2] = Math.max(best[2], s.traits[2]);
    }
    return best;
  }

  selectParent(index: number): void {
    const sp = this.specimens[index];
    if (!sp || sp.culled || sp.sterile) return;

    if (sp.selected) {
      sp.selected = false;
      this.playSfx('select');
    } else {
      const currentlySelected = this.specimens.filter((s) => s.selected);
      if (currentlySelected.length >= 2) {
        // Deselect the oldest selected parent so toggling feels smooth
        currentlySelected[0].selected = false;
      }
      sp.selected = true;
      this.playSfx('select');
      navigator.vibrate?.(10);
    }

    this.renderUI();
  }

  cullSpecimen(index: number): void {
    const sp = this.specimens[index];
    if (!sp || sp.culled) return;

    const remainingActive = this.specimens.filter((s) => !s.culled && !s.sterile);
    if (!sp.sterile && remainingActive.length <= 2) {
      this.toastMessage = 'Keep at least 2 viable specimens to breed!';
      this.renderUI();
      return;
    }

    sp.culled = true;
    sp.selected = false;
    this.playSfx('cull');
    navigator.vibrate?.(14);
    this.toastMessage = `Culled ${sp.code} to conserve ${SPECIES_MAP[this.speciesId].resourceName}.`;
    this.renderUI();
  }

  introduceOutcross(): boolean {
    if (!this.sterilityCrisis && this.outcrossCooldown > 0) {
      this.toastMessage = `Wild Outcross ready in ${this.outcrossCooldown} gen.`;
      this.renderUI();
      return false;
    }

    if (this.sterilityCrisis) {
      if (this.lives <= 0) {
        this.triggerCollapse();
        return false;
      }
      this.lives -= 1;
      this.sterilityCrisis = false;
      this.diversity = Math.max(this.diversity + 22, 38);
      // Replace 2 sterile slots with 2 fresh viable wild/hybrid rescue specimens
      for (let i = 0; i < Math.min(2, this.specimens.length); i++) {
        this.specimens[i] = createWildSpecimen(this.speciesId, this.generation, i, true);
        this.specimens[i].selected = true;
      }
      this.outcrossCooldown = 2;
      this.playSfx('outcross');
      this.bgCanvas.spawnBreedWave('#35606C');
      this.toastMessage = `Wild Outcross rescue! Diversity restored to ${this.diversity}% (${this.lives} rescues left).`;
      this.renderUI();
      return true;
    }

    // Normal outcross: replace a culled or lowest-average unselected specimen with a fresh wild ancestor
    let targetIdx = this.specimens.findIndex((s) => s.culled);
    if (targetIdx === -1) {
      let minScore = Infinity;
      for (let i = 0; i < this.specimens.length; i++) {
        if (this.specimens[i].selected) continue;
        const avg = (this.specimens[i].traits[0] + this.specimens[i].traits[1] + this.specimens[i].traits[2]) / 3;
        if (avg < minScore) {
          minScore = avg;
          targetIdx = i;
        }
      }
    }
    if (targetIdx === -1) targetIdx = this.specimens.length - 1;

    this.specimens[targetIdx] = createWildSpecimen(this.speciesId, this.generation, targetIdx, true);
    this.outcrossCooldown = 2;
    this.playSfx('outcross');
    this.bgCanvas.spawnBreedWave('#35606C');
    this.toastMessage = `Introduced Wild Outcross (${this.specimens[targetIdx].code}) — breed it to boost Diversity!`;
    this.renderUI();
    return true;
  }

  breedNextGeneration(): boolean {
    if (this.sterilityCrisis) {
      this.toastMessage = 'Sterility Wall active! Use Wild Outcross to rescue the lineage.';
      this.playSfx('warning');
      this.renderUI();
      return false;
    }

    const parents = this.specimens.filter((s) => s.selected && !s.culled && !s.sterile);
    if (parents.length !== 2) {
      this.toastMessage = 'Select exactly 2 viable parents first.';
      this.renderUI();
      return false;
    }

    const selectedFeedCost = parents[0].feedCost + parents[1].feedCost;
    if (selectedFeedCost > FEED_CAPACITY) {
      const res = SPECIES_MAP[this.speciesId].resourceName;
      this.toastMessage = `Over ${res} budget (${selectedFeedCost}/${FEED_CAPACITY})! Pair an Extreme with a balanced parent.`;
      this.playSfx('warning');
      this.renderUI();
      return false;
    }

    // Record how many were culled in the departing generation
    const culledCount = this.specimens.length - 2;
    const prevNode = this.history[this.history.length - 1];
    if (prevNode) {
      prevNode.culledCount = culledCount;
      prevNode.selectedCodes = [parents[0].code, parents[1].code];
    }

    // Advance generation
    this.generation += 1;
    if (this.outcrossCooldown > 0) this.outcrossCooldown -= 1;

    const result = breedParents(this.speciesId, this.generation, parents[0], parents[1], this.diversity);
    this.specimens = result.offspring;
    this.diversity = result.newDiversity;
    this.sterilityCrisis = result.sterilityCrisis;
    this.score = Math.max(this.score, computeGenerationScore(this.specimens, this.diversity, this.generation));
    this.save.totalGenerationsBred += 1;
    this.save.bestScore = Math.max(this.save.bestScore, this.score);

    // Check milestones
    let newMilestone: { id: string; name: string } | null = null;
    const hit = checkMilestone(this.speciesId, this.specimens, this.diversity);
    if (hit && !this.unlockedThisRun.has(hit.cultivar.id)) {
      this.unlockedThisRun.add(hit.cultivar.id);
      this.milestoneUnlocked = hit.cultivar.id;
      this.championSpecimen = hit.champion;
      newMilestone = { id: hit.cultivar.id, name: hit.cultivar.name };

      if (!this.save.unlockedMilestones.includes(hit.cultivar.id)) {
        this.save.unlockedMilestones.push(hit.cultivar.id);
      }
      this.score += 350;
      this.save.bestScore = Math.max(this.save.bestScore, this.score);
      this.persistSave();
    }

    this.history.push({
      generation: this.generation,
      avgTraits: this.computeAverageTraits(this.specimens),
      bestTraits: this.computeBestTraits(this.specimens),
      diversity: this.diversity,
      culledCount: 0,
      selectedCodes: [],
      hadOutcross: result.hadOutcross,
      hadExtreme: result.hadExtreme,
      hadSterility: result.sterilityCrisis,
      milestoneId: newMilestone?.id ?? null,
      milestoneName: newMilestone?.name ?? null
    });
    this.selectedTreeGen = null;

    // Feedback audio & particles
    if (newMilestone && hit) {
      this.playSfx('milestone');
      this.bgCanvas.spawnMilestoneCelebration();
      this.showMilestoneModal(hit.cultivar.name, hit.cultivar.scientificName, hit.cultivar.summary, hit.champion);
      this.toastMessage = `Milestone Unlocked: ${hit.cultivar.name}!`;
    } else if (result.sterilityCrisis) {
      this.playSfx('warning');
      if (this.lives <= 0) {
        this.triggerCollapse();
      } else {
        this.toastMessage = `STERILITY WALL! Diversity dropped to ${this.diversity}%. Rescue with Wild Outcross!`;
      }
    } else if (result.hadExtreme) {
      this.playSfx('extreme');
      this.bgCanvas.spawnBreedWave('#B5332A');
      this.toastMessage = `Gen ${this.generation}: Over-Correction Extreme appeared! Watch trait balance.`;
    } else {
      this.playSfx('breed');
      this.bgCanvas.spawnBreedWave(SPECIES_MAP[this.speciesId].accentColor);
      const sign = result.diversityDelta >= 0 ? '+' : '';
      this.toastMessage = `Bred Gen ${this.generation} (Diversity ${sign}${result.diversityDelta}%). Select 2 parents.`;
    }

    this.renderUI();
    return true;
  }

  private triggerCollapse(): void {
    this.screen = 'gameover';
    this.playSfx('warning');
    this.elGoSummary.textContent = `At Generation ${this.generation}, ${SPECIES_MAP[this.speciesId].shortTitle} hit a terminal genetic bottleneck (${this.diversity}% diversity) with no wild rescues remaining. Peak Score: ${this.score}.`;
    this.elOverlayGameover.classList.remove('hidden');
    this.renderUI();
  }

  private showMilestoneModal(name: string, sciName: string, summary: string, champion: Specimen): void {
    this.elMsTitle.textContent = name;
    this.elMsSummary.textContent = `${sciName} — ${summary}`;
    const sp = SPECIES_MAP[this.speciesId];
    this.elMsStats.innerHTML =
      `<div><strong>Generation:</strong> ${this.generation}</div>` +
      `<div><strong>Genetic Diversity:</strong> ${this.diversity}%</div>` +
      `<div><strong>${sp.traits[0].shortLabel}:</strong> ${champion.traits[0]} &middot; <strong>${sp.traits[1].shortLabel}:</strong> ${champion.traits[1]} &middot; <strong>${sp.traits[2].shortLabel}:</strong> ${champion.traits[2]}</div>` +
      `<div><strong>Lab Score:</strong> ${this.score}</div>`;
    this.elOverlayMilestone.classList.remove('hidden');
    const ctx = this.elMsCanvas.getContext('2d');
    if (ctx) {
      drawSpecimenVector(ctx, this.elMsCanvas.width, this.elMsCanvas.height, this.speciesId, champion, this.animTime);
    }
  }

  private renderSpeciesTabs(): void {
    this.elSpeciesTabs.innerHTML = '';
    for (const sp of SPECIES_LIST) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `species-tab${sp.id === this.speciesId ? ' active' : ''}`;
      const unlocked = sp.cultivars.some((c) => this.save.unlockedMilestones.includes(c.id));
      btn.innerHTML = `${sp.shortTitle}${unlocked ? ' <span class="star-pip">&#9733;</span>' : ''}`;
      btn.addEventListener('click', () => {
        this.unlockAudio();
        this.playSfx('select');
        this.initLineage(sp.id);
      });
      this.elSpeciesTabs.appendChild(btn);
    }
  }

  private renderUI(): void {
    const species = SPECIES_MAP[this.speciesId];
    this.renderSpeciesTabs();

    // Top HUD values
    this.elHudGen.textContent = String(this.generation);
    this.elHudDiv.textContent = `${this.diversity}%`;
    this.elBarDiv.style.width = `${this.diversity}%`;

    this.elPillDiv.classList.remove('warn', 'danger');
    if (this.diversity < STERILITY_THRESHOLD) {
      this.elBarDiv.style.backgroundColor = '#B5332A';
      this.elPillDiv.classList.add('danger');
    } else if (this.diversity < WARNING_THRESHOLD) {
      this.elBarDiv.style.backgroundColor = '#D99B26';
      this.elPillDiv.classList.add('warn');
    } else {
      this.elBarDiv.style.backgroundColor = '#2D6A4F';
    }

    const activeSpecimens = this.specimens.filter((s) => !s.culled);
    const totalActiveFeed = activeSpecimens.reduce((acc, s) => acc + s.feedCost, 0);
    const selectedParents = this.specimens.filter((s) => s.selected && !s.culled && !s.sterile);
    const selectedFeed = selectedParents.reduce((acc, s) => acc + s.feedCost, 0);

    this.elHudResLabel.textContent = species.resourceName;
    this.elHudFeed.textContent = `${totalActiveFeed} / ${FEED_CAPACITY}`;
    this.elPillFeed.classList.toggle('warn', totalActiveFeed > FEED_CAPACITY);
    this.elHudScore.textContent = String(this.score);

    // Goal / Crisis strip
    this.elStatusStrip.classList.remove('crisis', 'warning');
    if (this.sterilityCrisis) {
      this.elStatusStrip.classList.add('crisis');
      this.elStatusLeft.innerHTML =
        `<span class="crisis-badge">STERILITY WALL</span>` +
        `<span>Diversity &lt; 20% — offspring are non-viable! Introduce a Wild Outcross to rescue (${this.lives} left).</span>`;
    } else if (this.diversity < WARNING_THRESHOLD) {
      this.elStatusStrip.classList.add('warning');
      this.elStatusLeft.innerHTML =
        `<span class="crisis-badge" style="background:#D99B26;color:#1C2B22;">BOTTLENECK</span>` +
        `<span>Diversity is low (${this.diversity}%). Cross diverse parents or add a Wild Outcross before hitting 20%.</span>`;
    } else {
      this.elStatusLeft.innerHTML =
        `<span class="goal-badge">TARGET</span>` +
        `<span>${species.goalHint}</span>`;
    }
    this.elToastNote.textContent = this.toastMessage;

    // Specimen cards
    this.elGrid.innerHTML = '';
    this.specimenCanvases.clear();

    this.specimens.forEach((sp, idx) => {
      const card = document.createElement('div');
      card.className = 'specimen-card';
      if (sp.selected) card.classList.add('selected');
      if (sp.culled) card.classList.add('culled');
      if (sp.sterile) card.classList.add('sterile');
      card.dataset.index = String(idx);

      // Header
      const head = document.createElement('div');
      head.className = 'card-head';
      head.innerHTML =
        `<span class="card-code">${sp.code}</span>` +
        `<span class="card-tag tag-${sp.tag}">${sp.tag}</span>`;

      // Art canvas
      const artWrap = document.createElement('div');
      artWrap.className = 'specimen-art-wrap';

      const canvas = document.createElement('canvas');
      canvas.className = 'specimen-canvas';
      canvas.width = 272;
      canvas.height = 236;
      this.specimenCanvases.set(sp.id, canvas);
      artWrap.appendChild(canvas);

      if (sp.selected) {
        const pBadge = document.createElement('span');
        pBadge.className = 'parent-badge';
        const pNum = selectedParents.indexOf(sp) + 1;
        pBadge.textContent = `PARENT ${pNum}`;
        artWrap.appendChild(pBadge);
      }

      const costBadge = document.createElement('span');
      costBadge.className = `cost-badge${sp.feedCost > 1 ? ' heavy' : ''}`;
      costBadge.textContent = `${sp.feedCost} ${species.resourceName}`;
      artWrap.appendChild(costBadge);

      // Traits
      const traitsList = document.createElement('div');
      traitsList.className = 'traits-list';
      for (let t = 0; t < 3; t++) {
        const tDef = species.traits[t];
        const val = sp.traits[t];
        const isExtreme = val > tDef.extremeThreshold;
        const row = document.createElement('div');
        row.className = 'trait-row';
        row.innerHTML =
          `<div class="trait-meta"><span>${tDef.shortLabel}</span><strong style="color:${isExtreme ? '#B5332A' : '#1C2B22'}">${val}</strong></div>` +
          `<div class="trait-bar-bg">` +
            `<div class="trait-bar-fill" style="width:${val}%;background:${isExtreme ? '#B5332A' : tDef.color};"></div>` +
            `<div class="trait-tick" style="left:${tDef.targetMin}%" title="Target ${tDef.targetMin}"></div>` +
            `<div class="trait-tick extreme-tick" style="left:${tDef.extremeThreshold}%" title="Extreme ${tDef.extremeThreshold}"></div>` +
          `</div>`;
        traitsList.appendChild(row);
      }

      card.append(head, artWrap, traitsList);

      // Extreme callout if present
      if (sp.extremes.length > 0) {
        const ex = document.createElement('div');
        ex.className = 'extreme-pill';
        ex.textContent = `! ${sp.extremes[0].name}`;
        ex.title = sp.extremes[0].penaltyText;
        card.appendChild(ex);
      }

      // Footer
      const foot = document.createElement('div');
      foot.className = 'card-foot';

      const hint = document.createElement('span');
      hint.className = 'select-hint';
      if (sp.culled) {
        hint.textContent = 'Culled';
        hint.style.color = '#7E766B';
      } else if (sp.sterile) {
        hint.textContent = 'Non-Viable';
        hint.style.color = '#B5332A';
      } else if (sp.selected) {
        hint.textContent = 'Selected';
        hint.style.color = '#B87B12';
      } else {
        hint.textContent = 'Tap to Select';
      }

      const cullBtn = document.createElement('button');
      cullBtn.type = 'button';
      cullBtn.className = 'cull-btn';
      cullBtn.textContent = sp.culled ? 'Culled' : 'Cull';
      cullBtn.disabled = sp.culled;
      cullBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.unlockAudio();
        this.cullSpecimen(idx);
      });

      foot.append(hint, cullBtn);
      card.appendChild(foot);

      card.addEventListener('click', () => {
        this.unlockAudio();
        this.selectParent(idx);
      });

      this.elGrid.appendChild(card);
    });

    // Action dock
    const unculledNonParents = this.specimens.filter((s) => !s.culled && !s.selected).length;
    if (this.sterilityCrisis) {
      this.elDockInfo.textContent = `Sterility Crisis: 0 viable pairs. Rescue with a Wild Outcross (${this.lives} rescues left).`;
      this.elBtnOutcross.disabled = false;
      this.elBtnOutcross.className = 'btn btn-danger';
      this.elBtnOutcross.textContent = this.lives > 0 ? 'Rescue with Wild Outcross' : 'Accept Collapse';
      this.elBtnBreed.disabled = true;
      this.elBtnBreed.textContent = 'Reproduction Blocked';
    } else {
      this.elBtnOutcross.className = 'btn btn-secondary';
      this.elBtnOutcross.disabled = this.outcrossCooldown > 0;
      this.elBtnOutcross.textContent =
        this.outcrossCooldown > 0
          ? `Wild Outcross (${this.outcrossCooldown}g)`
          : 'Introduce Wild Outcross';

      if (selectedParents.length === 2) {
        const overBudget = selectedFeed > FEED_CAPACITY;
        this.elBtnBreed.disabled = overBudget;
        if (overBudget) {
          this.elBtnBreed.textContent = `Over ${species.resourceName} Budget (${selectedFeed}/${FEED_CAPACITY})`;
          this.elDockInfo.textContent = `2 Extreme parents cost ${selectedFeed} ${species.resourceName} (max ${FEED_CAPACITY}). Pick 1 balanced parent.`;
        } else {
          this.elBtnBreed.textContent =
            unculledNonParents > 0
              ? `Cull ${unculledNonParents} & Breed Gen ${this.generation + 1}`
              : `Breed Gen ${this.generation + 1}`;
          this.elDockInfo.textContent = `Ready: ${parentsLabel(selectedParents)} (${selectedFeed}/${FEED_CAPACITY} ${species.resourceName})`;
        }
      } else {
        this.elBtnBreed.disabled = true;
        this.elBtnBreed.textContent = `Select 2 Parents (${selectedParents.length}/2)`;
        this.elDockInfo.textContent = `Sustaining ${activeSpecimens.length} specimens (${totalActiveFeed}/${FEED_CAPACITY} ${species.resourceName}) · Select 2 parents`;
      }
    }

    // Evolution Tree
    renderEvolutionTree(
      this.elTreeContainer,
      this.history,
      species,
      this.selectedTreeGen,
      (gen) => {
        this.selectedTreeGen = gen;
        this.renderUI();
      }
    );

    const inspected =
      this.history.find((n) => n.generation === this.selectedTreeGen) ??
      this.history[this.history.length - 1];
    if (inspected) {
      const t = species.traits;
      this.elTreeInspector.textContent =
        `Gen ${inspected.generation} · Avg ${t[0].shortLabel} ${inspected.avgTraits[0]} / ${t[1].shortLabel} ${inspected.avgTraits[1]} / ${t[2].shortLabel} ${inspected.avgTraits[2]} · Div ${inspected.diversity}%` +
        (inspected.milestoneName ? ` · ★ ${inspected.milestoneName}` : '');
    }

    // Immediate vector draw so first frame is crisp
    this.drawAllSpecimenCanvases();
  }

  private drawAllSpecimenCanvases(): void {
    for (const sp of this.specimens) {
      const canvas = this.specimenCanvases.get(sp.id);
      if (!canvas) continue;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawSpecimenVector(ctx, canvas.width, canvas.height, this.speciesId, sp, this.animTime);
      }
    }

    if (this.screen === 'title') {
      for (const sp of SPECIES_LIST) {
        const canvas = this.titlePreviewCanvases.get(sp.id);
        if (!canvas) continue;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawSpecimenVector(
            ctx,
            canvas.width,
            canvas.height,
            sp.id,
            this.titlePreviewSpecimens[sp.id],
            this.animTime
          );
        }
      }
    }

    if (!this.elOverlayMilestone.classList.contains('hidden') && this.championSpecimen) {
      const ctx = this.elMsCanvas.getContext('2d');
      if (ctx) {
        drawSpecimenVector(
          ctx,
          this.elMsCanvas.width,
          this.elMsCanvas.height,
          this.speciesId,
          this.championSpecimen,
          this.animTime
        );
      }
    }
  }

  private step(dt: number): void {
    if (this.paused) return;
    this.animTime += dt;
    this.bgCanvas.update(dt);
    this.bgCanvas.render();
    this.drawAllSpecimenCanvases();
  }

  private loop(now: number): void {
    const dt = Math.min((now - this.lastRaf) / 1000, 0.1);
    this.lastRaf = now;
    this.step(dt);
    requestAnimationFrame((ts) => this.loop(ts));
  }

  private getStateSnapshot(): GameStateSnapshot {
    const active = this.specimens.filter((s) => !s.culled);
    const viable = active.filter((s) => !s.sterile);
    const selected = viable.filter((s) => s.selected);
    const avg = this.computeAverageTraits(this.specimens);
    const avgAll = Math.round((avg[0] + avg[1] + avg[2]) / 3);

    return {
      screen: this.screen,
      speciesId: this.speciesId,
      generation: this.generation,
      score: this.score,
      lives: this.lives,
      diversity: this.diversity,
      feedUsed: active.reduce((acc, s) => acc + s.feedCost, 0),
      feedCapacity: FEED_CAPACITY,
      selectedCount: selected.length,
      viableCount: viable.length,
      sterilityCrisis: this.sterilityCrisis,
      milestoneUnlocked: this.milestoneUnlocked,
      player: {
        species: this.speciesId,
        generation: this.generation,
        diversity: this.diversity,
        avgTrait: avgAll
      }
    };
  }

  private exposeHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      selectSpecies(id: SpeciesId) {
        self.initLineage(id);
      },
      startGame(id?: SpeciesId) {
        self.startGame(id);
      },
      selectParent(index: number) {
        self.selectParent(index);
      },
      cullSpecimen(index: number) {
        self.cullSpecimen(index);
      },
      breedNextGeneration() {
        return self.breedNextGeneration();
      },
      introduceOutcross() {
        return self.introduceOutcross();
      }
    };
    window.game = handle;
  }
}

function parentsLabel(parents: Specimen[]): string {
  return `${parents[0].code} x ${parents[1].code}`;
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // proceed with fallback font
  }
  new WildToTameGame();
}

boot();
