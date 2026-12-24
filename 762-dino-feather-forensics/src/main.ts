import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { StudioAudio } from './audio';
import { CASES } from './cases';
import { StudioRenderer } from './renderer';
import type { CaseDef, GameHandle, SaveData, ToolType, ZoneRuntimeState } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  solvedCases: [],
  highScore: 0,
  currentCaseIndex: 0,
};

class DinoForensicsGame {
  private canvas: HTMLCanvasElement;
  private renderer: StudioRenderer;
  private audio: StudioAudio;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private time = 0;
  private lastRaf = 0;

  private caseIndex = 0;
  private solvedCases = new Set<string>();
  private score = 0;
  private highScore = 0;

  private uvOn = false;
  private activeTool: ToolType = 'microscope';
  private selectedZoneId: string | null = null;
  private hoveredZoneId: string | null = null;
  private pointerX = 0;
  private pointerY = 0;

  private zoneStates: Record<string, ZoneRuntimeState> = {};
  private caseComplete = false;
  private completeAnim = 0;
  private spectroAnim = 1;

  // DOM elements
  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private caseTabsEl: HTMLElement;
  private zonesValEl: HTMLElement;
  private scoreValEl: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private guideBtn: HTMLButtonElement;
  private guideModal: HTMLElement;
  private closeGuideBtn: HTMLButtonElement;

  private uvBtn: HTMLButtonElement;
  private microBtn: HTMLButtonElement;
  private spectroBtn: HTMLButtonElement;
  private quillBtn: HTMLButtonElement;

  private drawerTitleEl: HTMLElement;
  private scanPillsEl: HTMLElement;
  private clueNoteEl: HTMLElement;
  private diagGridEl: HTMLElement;
  private completeBarEl: HTMLElement;
  private completeCopyEl: HTMLElement;
  private nextCaseBtn: HTMLButtonElement;

  constructor() {
    this.canvas = document.getElementById('studio-canvas') as HTMLCanvasElement;
    this.renderer = new StudioRenderer(this.canvas);
    this.audio = new StudioAudio();

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.caseTabsEl = document.getElementById('case-tabs')!;
    this.zonesValEl = document.getElementById('zones-val')!;
    this.scoreValEl = document.getElementById('score-val')!;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
    this.guideBtn = document.getElementById('guide-btn') as HTMLButtonElement;
    this.guideModal = document.getElementById('guide-modal')!;
    this.closeGuideBtn = document.getElementById('close-guide-btn') as HTMLButtonElement;

    this.uvBtn = document.getElementById('tool-uv') as HTMLButtonElement;
    this.microBtn = document.getElementById('tool-microscope') as HTMLButtonElement;
    this.spectroBtn = document.getElementById('tool-spectroscope') as HTMLButtonElement;
    this.quillBtn = document.getElementById('tool-quill') as HTMLButtonElement;

    this.drawerTitleEl = document.getElementById('drawer-title')!;
    this.scanPillsEl = document.getElementById('scan-pills')!;
    this.clueNoteEl = document.getElementById('clue-note')!;
    this.diagGridEl = document.getElementById('diagnosis-grid')!;
    this.completeBarEl = document.getElementById('case-complete-bar')!;
    this.completeCopyEl = document.getElementById('case-complete-copy')!;
    this.nextCaseBtn = document.getElementById('next-case-btn') as HTMLButtonElement;

    this.initCaseState(0);
    this.bindEvents();
    this.exposeWindowHandle();
  }

  async boot(): Promise<void> {
    await Promise.all([
      document.fonts.ready.catch(() => undefined),
      this.renderer.loadAssets(),
      this.hydrateSave(),
    ]);

    this.renderCaseTabs();
    this.syncHud();
    this.syncWindowHandle();

    this.lastRaf = performance.now();
    requestAnimationFrame((now) => this.loop(now));
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<SaveData>('dino_forensics_save_v1', DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        if (Array.isArray(raw.solvedCases)) {
          raw.solvedCases.forEach((id) => this.solvedCases.add(id));
        }
        if (Number.isFinite(raw.highScore)) {
          this.highScore = Math.max(0, raw.highScore);
        }
        if (
          Number.isFinite(raw.currentCaseIndex) &&
          raw.currentCaseIndex >= 0 &&
          raw.currentCaseIndex < CASES.length
        ) {
          this.initCaseState(raw.currentCaseIndex);
        }
      }
      registerAutoSave(
        () => ({
          schemaVersion: 1,
          solvedCases: Array.from(this.solvedCases),
          highScore: Math.max(this.highScore, this.score),
          currentCaseIndex: this.caseIndex,
        }),
        { intervalMs: 12000, key: 'dino_forensics_save_v1' },
      );
    } catch {
      // Non-fatal fallback
    }
  }

  private get currentCase(): CaseDef {
    return CASES[this.caseIndex];
  }

  private initCaseState(index: number): void {
    this.caseIndex = Math.max(0, Math.min(CASES.length - 1, index));
    this.zoneStates = {};
    for (const z of this.currentCase.zones) {
      this.zoneStates[z.id] = {
        status: 'unscanned',
        uvScanned: false,
        microScanned: false,
        spectroScanned: false,
        quillScanned: false,
        chosenOptionId: null,
        mixupStyle: null,
        mixupNote: null,
        revealProgress: 0,
        lastScanTime: 0,
      };
    }
    this.caseComplete = false;
    this.completeAnim = 0;
    this.uvOn = false;
    this.activeTool = 'microscope';
    // Auto-select Zone 1 so the player immediately sees the microscope inset & diagnosis cards!
    const firstZone = this.currentCase.zones[0];
    this.selectedZoneId = firstZone.id;
    this.zoneStates[firstZone.id].microScanned = true;
    this.spectroAnim = 1;
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    // Start CTA (also accepts click anywhere on title overlay button)
    this.startBtn.addEventListener('click', () => this.startPlaying());

    // Canvas pointer interaction (mouse + touch unified)
    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointerX = e.clientX - rect.left;
      this.pointerY = e.clientY - rect.top;
      this.hoveredZoneId = this.renderer.hitTestZone(this.pointerX, this.pointerY);
      this.canvas.style.cursor = this.hoveredZoneId ? 'pointer' : this.uvOn ? 'crosshair' : 'default';

      // If UV lamp is ON and user sweeps over a zone, mark UV scanned!
      if (this.screen === 'playing' && this.uvOn && this.hoveredZoneId) {
        const zs = this.zoneStates[this.hoveredZoneId];
        if (zs && !zs.uvScanned) {
          zs.uvScanned = true;
          this.score += 25;
          const zDef = this.currentCase.zones.find((z) => z.id === this.hoveredZoneId);
          if (zDef) this.renderer.spawnZoneParticles(zDef, 'sparkle', false);
          this.audio.playSfx('microscope', { volume: 0.45, rate: 1.25 });
          this.syncHud();
        }
      }
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.initOnGesture();
      if (this.screen === 'title') return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointerX = e.clientX - rect.left;
      this.pointerY = e.clientY - rect.top;

      const hitZoneId = this.renderer.hitTestZone(this.pointerX, this.pointerY);
      if (hitZoneId) {
        this.selectZone(hitZoneId);
      }
    });

    // Forensic Tool buttons
    this.uvBtn.addEventListener('click', () => {
      this.audio.initOnGesture();
      this.toggleUv();
    });
    this.microBtn.addEventListener('click', () => {
      this.audio.initOnGesture();
      this.setTool('microscope');
    });
    this.spectroBtn.addEventListener('click', () => {
      this.audio.initOnGesture();
      this.setTool('spectroscope');
    });
    this.quillBtn.addEventListener('click', () => {
      this.audio.initOnGesture();
      this.setTool('quill');
    });

    // Next Specimen button
    this.nextCaseBtn.addEventListener('click', () => {
      this.audio.initOnGesture();
      this.audio.playSfx('ui_click');
      const nextIdx = (this.caseIndex + 1) % CASES.length;
      this.selectCase(nextIdx);
    });

    // Mute & Guide buttons
    this.muteBtn.addEventListener('click', () => {
      this.audio.initOnGesture();
      const muted = this.audio.toggleMute();
      this.muteBtn.textContent = muted ? '🔇' : '🔊';
    });

    this.guideBtn.addEventListener('click', () => {
      this.audio.initOnGesture();
      this.audio.playSfx('ui_click');
      this.guideModal.classList.remove('hidden');
    });
    this.closeGuideBtn.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.guideModal.classList.add('hidden');
    });
    this.guideModal.addEventListener('click', (e) => {
      if (e.target === this.guideModal) this.guideModal.classList.add('hidden');
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startPlaying();
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.code === 'Escape') {
        this.guideModal.classList.add('hidden');
        return;
      }
      if (e.key === 'u' || e.key === 'U') this.toggleUv();
      else if (e.key === 'm' || e.key === 'M') this.setTool('microscope');
      else if (e.key === 's' || e.key === 'S') this.setTool('spectroscope');
      else if (e.key === 'q' || e.key === 'Q') this.setTool('quill');
      else if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        const z = this.currentCase.zones[idx];
        if (z) this.selectZone(z.id);
      }
    });
  }

  public startPlaying(): void {
    if (this.screen === 'playing') return;
    this.audio.initOnGesture();
    this.audio.playSfx('ui_click');
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    document.getElementById('hud-layer')?.classList.remove('hidden');
    this.syncHud();
    this.syncWindowHandle();
  }

  public selectCase(index: number): void {
    this.initCaseState(index);
    this.renderCaseTabs();
    this.syncHud();
    this.syncWindowHandle();
  }

  public toggleUv(): void {
    this.uvOn = !this.uvOn;
    this.audio.playSfx('uv_toggle');
    if (this.uvOn && this.selectedZoneId) {
      const zs = this.zoneStates[this.selectedZoneId];
      if (zs && !zs.uvScanned) {
        zs.uvScanned = true;
        this.score += 25;
        const zDef = this.currentCase.zones.find((z) => z.id === this.selectedZoneId);
        if (zDef) this.renderer.spawnZoneParticles(zDef, 'sparkle', false);
      }
    }
    this.syncHud();
    this.syncWindowHandle();
  }

  public setTool(tool: ToolType): void {
    this.activeTool = tool;
    if (this.selectedZoneId) {
      this.applyActiveToolToZone(this.selectedZoneId);
    } else {
      this.audio.playSfx('ui_click');
    }
    this.syncHud();
    this.syncWindowHandle();
  }

  public selectZone(zoneId: string): void {
    const zDef = this.currentCase.zones.find((z) => z.id === zoneId);
    if (!zDef) return;
    this.selectedZoneId = zoneId;
    this.applyActiveToolToZone(zoneId);
    this.syncHud();
    this.syncWindowHandle();
  }

  private applyActiveToolToZone(zoneId: string): void {
    const zs = this.zoneStates[zoneId];
    const zDef = this.currentCase.zones.find((z) => z.id === zoneId);
    if (!zs || !zDef) return;

    zs.lastScanTime = this.time;

    if (this.uvOn && !zs.uvScanned) {
      zs.uvScanned = true;
      this.score += 25;
      this.renderer.spawnZoneParticles(zDef, 'sparkle', false);
    }

    if (this.activeTool === 'microscope') {
      if (!zs.microScanned) {
        zs.microScanned = true;
        this.score += 20;
      }
      this.audio.playSfx('microscope');
    } else if (this.activeTool === 'spectroscope') {
      if (!zs.spectroScanned) {
        zs.spectroScanned = true;
        this.score += 25;
      }
      this.spectroAnim = 0;
      this.audio.playSfx('spectroscope');
    } else if (this.activeTool === 'quill') {
      if (!zs.quillScanned) {
        zs.quillScanned = true;
        this.score += 20;
      }
      this.audio.playSfx('quill_check');
    }
  }

  public submitDiagnosis(optionId: string): void {
    if (!this.selectedZoneId || this.caseComplete) return;
    const zDef = this.currentCase.zones.find((z) => z.id === this.selectedZoneId);
    const zs = this.zoneStates[this.selectedZoneId];
    const opt = this.currentCase.options.find((o) => o.id === optionId);
    if (!zDef || !zs || !opt) return;

    this.audio.initOnGesture();
    zs.chosenOptionId = optionId;

    if (optionId === zDef.correctOptionId) {
      const wasVerified = zs.status === 'verified';
      zs.status = 'verified';
      zs.mixupStyle = null;
      zs.mixupNote = null;
      zs.revealProgress = 0.2;
      if (!wasVerified) {
        this.score += 150;
      }
      this.audio.playSfx('brush_paint');
      this.renderer.spawnZoneParticles(zDef, 'brush', true);

      // Check if all 4 zones are verified
      const allDone = this.currentCase.zones.every(
        (z) => this.zoneStates[z.id]?.status === 'verified',
      );
      if (allDone) {
        this.caseComplete = true;
        this.completeAnim = 0.01;
        this.solvedCases.add(this.currentCase.id);
        this.score += 300;
        this.highScore = Math.max(this.highScore, this.score);
        this.audio.playSfx('case_complete');
        this.renderCaseTabs();
        saveState('dino_forensics_save_v1', {
          schemaVersion: 1,
          solvedCases: Array.from(this.solvedCases),
          highScore: this.highScore,
          currentCaseIndex: this.caseIndex,
        }).catch(() => undefined);
      } else {
        // Gently advance selection to next unverified zone after a short visual beat? Keep current so user reads verified note, they can click next pin or press 1-4
      }
    } else {
      // Creative Mixup! Paint bizarre hybrid markings on the dinosaur portrait!
      zs.status = 'mixup';
      zs.mixupStyle = opt.mixupStyle;
      zs.mixupNote = opt.mixupNote;
      this.score = Math.max(0, this.score - 15);
      this.audio.playSfx('mixup_buzz');
      this.renderer.spawnZoneParticles(zDef, 'mixup', true);
    }

    this.syncHud();
    this.syncWindowHandle();
  }

  private renderCaseTabs(): void {
    this.caseTabsEl.innerHTML = '';
    CASES.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.className = `case-tab${idx === this.caseIndex ? ' active' : ''}`;
      btn.type = 'button';
      const solved = this.solvedCases.has(c.id);
      btn.innerHTML = `<span>${c.caseNumber}. ${c.shortName}</span>${solved ? '<span class="badge-done">✓</span>' : ''}`;
      btn.addEventListener('click', () => {
        this.audio.initOnGesture();
        this.audio.playSfx('ui_click');
        this.selectCase(idx);
      });
      this.caseTabsEl.appendChild(btn);
    });
  }

  private syncHud(): void {
    const verifiedCount = this.currentCase.zones.filter(
      (z) => this.zoneStates[z.id]?.status === 'verified',
    ).length;
    this.zonesValEl.textContent = `${verifiedCount}/${this.currentCase.zones.length}`;
    this.scoreValEl.textContent = String(this.score);

    // Update tool button states
    this.uvBtn.classList.toggle('uv-on', this.uvOn);
    this.microBtn.classList.toggle('active', this.activeTool === 'microscope');
    this.spectroBtn.classList.toggle('active', this.activeTool === 'spectroscope');
    this.quillBtn.classList.toggle('active', this.activeTool === 'quill');

    const zDef = this.currentCase.zones.find((z) => z.id === this.selectedZoneId) ?? null;
    const zs = zDef ? this.zoneStates[zDef.id] : null;

    if (this.caseComplete) {
      this.drawerTitleEl.textContent = `Plate Complete: ${this.currentCase.scientificName}`;
      this.scanPillsEl.innerHTML = '<span class="scan-pill done">ALL 4 ZONES VERIFIED ✓</span>';
      this.clueNoteEl.className = 'clue-note verified-note';
      this.clueNoteEl.textContent = this.currentCase.completionFact;
      this.diagGridEl.style.display = 'none';
      this.completeBarEl.style.display = 'flex';
      const allSolved = this.solvedCases.size >= CASES.length;
      this.completeCopyEl.textContent = allSolved
        ? 'All 3 museum dinosaur plates verified! Explore any specimen or replay.'
        : 'Filtered jungle light reveals the true feathered plumage!';
      this.nextCaseBtn.textContent =
        this.caseIndex < CASES.length - 1 ? 'NEXT SPECIMEN →' : 'BACK TO CASE 1 →';
      return;
    }

    this.completeBarEl.style.display = 'none';
    this.diagGridEl.style.display = 'grid';

    if (!zDef || !zs) {
      this.drawerTitleEl.textContent = 'Select a Fossil Sample Zone';
      this.scanPillsEl.innerHTML = '';
      this.clueNoteEl.className = 'clue-note';
      this.clueNoteEl.textContent =
        'Tap any numbered pin on the fossil slab to scan melanosomes, run spectroscope tests, or toggle the UV Lamp.';
      this.diagGridEl.innerHTML = '';
      return;
    }

    this.drawerTitleEl.textContent = `Zone ${zDef.index}: ${zDef.name}`;

    // Scan progress pills
    this.scanPillsEl.innerHTML = `
      <span class="scan-pill ${zs.uvScanned ? 'uv-done' : ''}">UV ${zs.uvScanned ? '✓' : '·'}</span>
      <span class="scan-pill ${zs.microScanned ? 'done' : ''}">SEM ${zs.microScanned ? '✓' : '·'}</span>
      <span class="scan-pill ${zs.spectroScanned ? 'done' : ''}">SPEC ${zs.spectroScanned ? '✓' : '·'}</span>
      <span class="scan-pill ${zs.quillScanned ? 'done' : ''}">QUILL ${zs.quillScanned ? '✓' : '·'}</span>
    `;

    // Contextual forensic clue note
    if (zs.status === 'mixup' && zs.mixupNote) {
      this.clueNoteEl.className = 'clue-note mixup-alert';
      this.clueNoteEl.textContent = zs.mixupNote;
    } else if (zs.status === 'verified') {
      this.clueNoteEl.className = 'clue-note verified-note';
      this.clueNoteEl.textContent = zDef.verifiedNote;
    } else {
      this.clueNoteEl.className = 'clue-note';
      if (this.uvOn) {
        this.clueNoteEl.textContent = `UV Lamp: ${zDef.uvRevealHint}`;
      } else if (this.activeTool === 'spectroscope') {
        this.clueNoteEl.textContent = `Spectroscope: ${zDef.spectroNote}`;
      } else if (this.activeTool === 'quill') {
        this.clueNoteEl.textContent = `Quill Caliper: ${zDef.quillNote}`;
      } else {
        this.clueNoteEl.textContent = `Microscope: ${zDef.microscopeNote}`;
      }
    }

    // Render 4 Diagnosis Option Cards
    this.diagGridEl.innerHTML = '';
    for (const opt of this.currentCase.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'diag-card';
      if (zs.chosenOptionId === opt.id) {
        btn.classList.add(zs.status === 'verified' ? 'selected-correct' : 'selected-mixup');
      }
      btn.innerHTML = `
        <div class="diag-card-top">
          <span class="diag-swatch" style="background:${opt.swatch};"></span>
          <span>${opt.label}</span>
        </div>
        <div class="diag-sub">${opt.sublabel}</div>
      `;
      btn.addEventListener('click', () => this.submitDiagnosis(opt.id));
      this.diagGridEl.appendChild(btn);
    }
  }

  private step(dt: number): void {
    this.time += dt;
    if (this.spectroAnim < 1) {
      this.spectroAnim = Math.min(1, this.spectroAnim + dt * 2.2);
    }
    if (this.caseComplete && this.completeAnim < 1) {
      this.completeAnim = Math.min(1, this.completeAnim + dt * 1.4);
    }
    for (const zs of Object.values(this.zoneStates)) {
      if (zs.status === 'verified' && zs.revealProgress < 1) {
        zs.revealProgress = Math.min(1, zs.revealProgress + dt * 2.4);
      }
    }
    this.renderer.updateParticles(dt, this.caseComplete);
  }

  private loop(now: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastRaf) / 1000));
    this.lastRaf = now;

    if (!this.paused) {
      this.step(dt);
    }

    this.renderer.render({
      caseDef: this.currentCase,
      zoneStates: this.zoneStates,
      selectedZoneId: this.selectedZoneId,
      hoveredZoneId: this.hoveredZoneId,
      uvOn: this.uvOn,
      activeTool: this.activeTool,
      pointerX: this.pointerX,
      pointerY: this.pointerY,
      time: this.time,
      caseComplete: this.caseComplete,
      completeAnim: this.completeAnim,
      spectroAnim: this.spectroAnim,
      screen: this.screen,
    });

    requestAnimationFrame((t) => this.loop(t));
  }

  private exposeWindowHandle(): void {
    const handle: GameHandle = {
      state: {
        screen: this.screen,
        score: this.score,
        lives: 3,
        caseId: this.currentCase.id,
        caseIndex: this.caseIndex,
        uvOn: this.uvOn,
        activeTool: this.activeTool,
        selectedZoneId: this.selectedZoneId,
        verifiedCount: 0,
        totalZones: this.currentCase.zones.length,
        mixupCount: 0,
        caseComplete: this.caseComplete,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) this.step(dt);
        this.renderer.render({
          caseDef: this.currentCase,
          zoneStates: this.zoneStates,
          selectedZoneId: this.selectedZoneId,
          hoveredZoneId: this.hoveredZoneId,
          uvOn: this.uvOn,
          activeTool: this.activeTool,
          pointerX: this.pointerX,
          pointerY: this.pointerY,
          time: this.time,
          caseComplete: this.caseComplete,
          completeAnim: this.completeAnim,
          spectroAnim: this.spectroAnim,
          screen: this.screen,
        });
        this.syncWindowHandle();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      selectZone: (id) => this.selectZone(id),
      submitDiagnosis: (optId) => this.submitDiagnosis(optId),
      toggleUv: () => this.toggleUv(),
      setTool: (tool) => this.setTool(tool),
      selectCase: (idx) => this.selectCase(idx),
    };
    window.game = handle;
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    const verifiedCount = this.currentCase.zones.filter(
      (z) => this.zoneStates[z.id]?.status === 'verified',
    ).length;
    const mixupCount = this.currentCase.zones.filter(
      (z) => this.zoneStates[z.id]?.status === 'mixup',
    ).length;

    window.game.state = {
      screen: this.screen,
      score: this.score,
      lives: 3,
      caseId: this.currentCase.id,
      caseIndex: this.caseIndex,
      uvOn: this.uvOn,
      activeTool: this.activeTool,
      selectedZoneId: this.selectedZoneId,
      verifiedCount,
      totalZones: this.currentCase.zones.length,
      mixupCount,
      caseComplete: this.caseComplete,
      player: { x: Math.round(this.pointerX), y: Math.round(this.pointerY) },
    };
  }
}

const app = new DinoForensicsGame();
app.boot();
