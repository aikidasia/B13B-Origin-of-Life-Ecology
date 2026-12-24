import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { LoomAudio } from './audio';
import { LEVELS, MODALITY_COLORS, MODULE_COLORS } from './levels';
import { LoomRenderer, RenderInteractionState } from './renderer';
import { LoomSimulation } from './simulation';
import { GameHandle, Modality, ModuleKind, SaveData, ToolId } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedLevels: [],
  lastLevelIndex: 0,
  bestCoherence: 0,
};

interface ToolMeta {
  id: ToolId;
  label: string;
  accent: string;
  swatchClass: string;
  tooltip: string;
  sandboxOnly?: boolean;
  inventoryKey?: 'memory' | 'attention' | 'relay';
  placeKind?: ModuleKind;
  placeModality?: Modality;
}

const TOOL_CATALOG: ToolMeta[] = [
  {
    id: 'wire',
    label: 'Wire',
    accent: '#66d9ff',
    swatchClass: 'wire',
    tooltip: 'Drag between any two modules (or click source then target) to weave a directional synaptic path.',
  },
  {
    id: 'memory',
    label: 'Memory',
    accent: MODULE_COLORS.memory,
    swatchClass: 'hex',
    inventoryKey: 'memory',
    placeKind: 'memory',
    tooltip: 'Memory-Prediction: Stores signal echoes. Wire a feedback loop back to an upstream node to stabilize error.',
  },
  {
    id: 'attention',
    label: 'Attention',
    accent: MODULE_COLORS.attention,
    swatchClass: '',
    inventoryKey: 'attention',
    placeKind: 'attention',
    tooltip: 'Attention-Spotlight: Binds and amplifies incoming streams, boosting signal clarity for higher layers.',
  },
  {
    id: 'relay',
    label: 'Relay',
    accent: MODULE_COLORS.relay,
    swatchClass: '',
    inventoryKey: 'relay',
    placeKind: 'relay',
    tooltip: 'Prism Relay: Routes, merges, or splits signals cleanly around prism barriers.',
  },
  {
    id: 'sensory_color',
    label: 'Color',
    accent: MODALITY_COLORS.color,
    swatchClass: '',
    sandboxOnly: true,
    placeKind: 'sensory',
    placeModality: 'color',
    tooltip: 'Sensory Emitter (Color): Emits raw coral-pink color pulses into the network.',
  },
  {
    id: 'sensory_shape',
    label: 'Shape',
    accent: MODALITY_COLORS.shape,
    swatchClass: '',
    sandboxOnly: true,
    placeKind: 'sensory',
    placeModality: 'shape',
    tooltip: 'Sensory Emitter (Shape): Emits raw mint geometric-shape pulses into the network.',
  },
  {
    id: 'sensory_motion',
    label: 'Motion',
    accent: MODALITY_COLORS.motion,
    swatchClass: '',
    sandboxOnly: true,
    placeKind: 'sensory',
    placeModality: 'motion',
    tooltip: 'Sensory Emitter (Motion): Emits raw sky-cyan motion pulses into the network.',
  },
  {
    id: 'core',
    label: 'Core',
    accent: MODULE_COLORS.core,
    swatchClass: 'hex',
    sandboxOnly: true,
    placeKind: 'core',
    tooltip: 'Awareness Core: Integrates incoming streams and measures emergent coherence.',
  },
  {
    id: 'erase',
    label: 'Erase',
    accent: '#ff6b8b',
    swatchClass: 'erase',
    tooltip: 'Click or tap any wire or placed module to remove it (right-click also erases anytime).',
  },
];

class SynapseLoomApp {
  private canvas: HTMLCanvasElement;
  private renderer: LoomRenderer;
  private sim: LoomSimulation;
  private audio: LoomAudio;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private lastTime = 0;
  private rafId = 0;
  private hudSyncTimer = 0;
  private unsubscribeAutoSave: (() => void) | null = null;

  private uiState: RenderInteractionState = {
    hoverCell: null,
    hoverNodeId: null,
    hoverWireId: null,
    selectedTool: 'wire',
    wireStartNodeId: null,
    pointerX: 0,
    pointerY: 0,
    isDraggingWire: false,
  };

  private pointerDownNodeId: string | null = null;
  private pointerDownPos: { x: number; y: number } | null = null;

  // DOM elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private titleControlsHint = document.getElementById('title-controls-hint')!;
  private startBtn = document.getElementById('start-btn')!;
  private uiLayer = document.getElementById('ui-layer')!;
  private hudLevelName = document.getElementById('hud-level-name')!;
  private hudLevelSub = document.getElementById('hud-level-sub')!;
  private goalChips = document.getElementById('goal-chips')!;
  private coherenceReadout = document.getElementById('coherence-readout')!;
  private tooltipBar = document.getElementById('tooltip-bar')!;
  private paletteDock = document.getElementById('palette-dock')!;
  private levelSelectBtn = document.getElementById('level-select-btn')!;
  private hintBtn = document.getElementById('hint-btn')!;
  private clearBtn = document.getElementById('clear-btn')!;
  private muteBtn = document.getElementById('mute-btn')!;

  private completeModal = document.getElementById('complete-modal')!;
  private completeBadge = document.getElementById('complete-badge')!;
  private completeTitle = document.getElementById('complete-title')!;
  private completeInsight = document.getElementById('complete-insight')!;
  private stayBtn = document.getElementById('stay-btn')!;
  private nextLevelBtn = document.getElementById('next-level-btn')!;

  private levelsModal = document.getElementById('levels-modal')!;
  private levelGrid = document.getElementById('level-grid')!;
  private closeLevelsBtn = document.getElementById('close-levels-btn')!;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.renderer = new LoomRenderer(this.canvas);
    this.audio = new LoomAudio();

    this.sim = new LoomSimulation({
      onFeedbackLoopFormed: () => {
        this.audio.playLoopStabilize();
        navigator.vibrate?.(15);
      },
      onPulseArriveCore: (stabilized, amplified) => {
        this.audio.playPulseArrive(stabilized, amplified);
      },
      onLevelComplete: (level) => {
        this.audio.playLevelComplete();
        navigator.vibrate?.([18, 40, 24]);
        if (!this.saveData.completedLevels.includes(level.id)) {
          this.saveData.completedLevels.push(level.id);
          void saveState('synapse_loom_save', this.saveData);
        }
        this.showCompleteModal();
      },
      onTopologyChanged: () => {
        this.rebuildPalette();
        this.syncGoalHud();
      },
    });
  }

  async init(): Promise<void> {
    // Wait for OFL fonts before first canvas text draw
    try {
      await document.fonts.ready;
    } catch {
      // continue if fonts API unavailable
    }

    // Touch-aware control hint on title screen
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      this.titleControlsHint.textContent = 'Drag between modules to wire • Tap a tool, then tap the grid';
    }

    // Hydrate saved progression defensively
    try {
      const raw = await loadState<Partial<SaveData>>('synapse_loom_save', DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          completedLevels: Array.isArray(raw.completedLevels) ? raw.completedLevels : [],
          lastLevelIndex:
            Number.isFinite(raw.lastLevelIndex) &&
            (raw.lastLevelIndex as number) >= 0 &&
            (raw.lastLevelIndex as number) < LEVELS.length
              ? (raw.lastLevelIndex as number)
              : 0,
          bestCoherence: Number.isFinite(raw.bestCoherence) ? (raw.bestCoherence as number) : 0,
        };
      }
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({ synapse_loom_save: this.saveData }),
      { intervalMs: 12000 }
    );

    void this.audio.preload();
    this.updateMuteLabel();

    // Start live attract network on title screen
    this.sim.loadAttractDemo();
    this.renderer.resize(this.sim.level.cols, this.sim.level.rows);

    this.bindEvents();
    this.exposeGameHandle();

    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);

    // Title CTA (button + tapping card backdrop starts smoothly)
    this.startBtn.addEventListener('click', () => this.startGame());
    this.titleOverlay.addEventListener('pointerdown', (e) => {
      if (e.target === this.titleOverlay) {
        this.startGame();
      }
    });

    // Top HUD controls
    this.levelSelectBtn.addEventListener('click', () => {
      this.audio.playUiClick();
      this.openLevelsModal();
    });
    this.hintBtn.addEventListener('click', () => {
      this.audio.playUiClick();
      this.setTooltip('Hint', this.sim.level.hint);
    });
    this.clearBtn.addEventListener('click', () => {
      this.audio.playRemove();
      this.sim.clearUserEdits();
      this.uiState.wireStartNodeId = null;
      this.setTooltip('Cleared', 'Network reset. Ready to weave a fresh topology.');
    });
    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    // Modals
    this.stayBtn.addEventListener('click', () => {
      this.audio.playUiClick();
      this.completeModal.classList.add('hidden');
    });
    this.nextLevelBtn.addEventListener('click', () => {
      this.audio.playUiClick();
      this.completeModal.classList.add('hidden');
      const nextIdx = (this.sim.level.index + 1) % LEVELS.length;
      this.loadLevel(nextIdx);
    });
    this.closeLevelsBtn.addEventListener('click', () => {
      this.audio.playUiClick();
      this.levelsModal.classList.add('hidden');
    });
    this.levelsModal.addEventListener('click', (e) => {
      if (e.target === this.levelsModal) {
        this.levelsModal.classList.add('hidden');
      }
    });

    // Canvas pointer interactions (unified mouse + touch)
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
  }

  private onResize = (): void => {
    this.renderer.resize(this.sim.level.cols, this.sim.level.rows);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.startGame();
      }
      return;
    }

    if (e.key === 'Escape') {
      this.uiState.wireStartNodeId = null;
      this.uiState.isDraggingWire = false;
      this.levelsModal.classList.add('hidden');
      this.completeModal.classList.add('hidden');
    } else if (e.key === '1') {
      this.selectTool('wire');
    } else if (e.key === '2') {
      this.selectTool('memory');
    } else if (e.key === '3') {
      this.selectTool('attention');
    } else if (e.key === '4') {
      this.selectTool('relay');
    } else if (e.key.toLowerCase() === 'e' || e.key.toLowerCase() === 'x') {
      this.selectTool('erase');
    } else if (e.key.toLowerCase() === 'm') {
      this.audio.toggleMute();
      this.updateMuteLabel();
    }
  };

  startGame(): void {
    if (this.screen === 'playing') return;
    this.audio.unlockAndStart();
    this.audio.playUiClick();
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
    this.loadLevel(this.saveData.lastLevelIndex);
  }

  loadLevel(index: number): void {
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.sim.loadLevel(clamped);
    this.saveData.lastLevelIndex = clamped;
    void saveState('synapse_loom_save', this.saveData);

    this.uiState.wireStartNodeId = null;
    this.uiState.isDraggingWire = false;
    this.uiState.selectedTool = 'wire';
    this.completeModal.classList.add('hidden');
    this.levelsModal.classList.add('hidden');

    this.renderer.resize(this.sim.level.cols, this.sim.level.rows);
    this.hudLevelName.textContent = this.sim.level.name;
    this.hudLevelSub.textContent = this.sim.level.subtitle;
    this.rebuildPalette();
    this.syncGoalHud();
    this.setTooltip(this.sim.level.subtitle, this.sim.level.hint);
  }

  private selectTool(tool: ToolId): void {
    this.audio.playUiClick();
    this.uiState.selectedTool = tool;
    this.uiState.wireStartNodeId = null;
    this.uiState.isDraggingWire = false;
    this.rebuildPalette();
    const meta = TOOL_CATALOG.find((t) => t.id === tool);
    if (meta) {
      this.setTooltip(meta.label, meta.tooltip);
    }
  }

  private setTooltip(title: string, body: string): void {
    this.tooltipBar.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = title;
    this.tooltipBar.appendChild(strong);
    this.tooltipBar.appendChild(document.createTextNode(body));
  }

  private rebuildPalette(): void {
    this.paletteDock.innerHTML = '';
    const isSandbox = Boolean(this.sim.level.isSandbox);

    for (const tool of TOOL_CATALOG) {
      if (tool.sandboxOnly && !isSandbox) continue;
      if (tool.inventoryKey && !isSandbox && this.sim.level.inventory[tool.inventoryKey] <= 0) {
        continue;
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-btn';
      btn.style.setProperty('--accent', tool.accent);
      if (this.uiState.selectedTool === tool.id) btn.classList.add('active');

      const swatch = document.createElement('span');
      swatch.className = `tool-swatch ${tool.swatchClass}`.trim();
      btn.appendChild(swatch);

      const label = document.createElement('span');
      label.textContent = tool.label;
      btn.appendChild(label);

      if (tool.inventoryKey) {
        const rem = this.sim.getRemainingCount(tool.inventoryKey);
        const count = document.createElement('span');
        count.className = 'tool-count';
        count.textContent = isSandbox ? '∞' : String(rem);
        btn.appendChild(count);
        if (!isSandbox && rem <= 0) btn.classList.add('depleted');
      }

      btn.addEventListener('click', () => this.selectTool(tool.id));
      btn.addEventListener('pointerenter', () => this.setTooltip(tool.label, tool.tooltip));
      this.paletteDock.appendChild(btn);
    }
  }

  private syncGoalHud(): void {
    const core = this.sim.getPrimaryCore();
    const goal = this.sim.level.goal;
    this.goalChips.innerHTML = '';

    const addChip = (label: string, color: string, met: boolean) => {
      const chip = document.createElement('span');
      chip.className = `goal-chip${met ? ' met' : ''}`;
      chip.style.color = met ? '#eafff8' : color;
      const dot = document.createElement('span');
      dot.className = 'dot';
      dot.style.background = color;
      chip.appendChild(dot);
      chip.appendChild(document.createTextNode(met ? `${label} ✓` : label));
      this.goalChips.appendChild(chip);
    };

    for (const mod of goal.modalities) {
      const met = Boolean(core?.satisfiedModalities.includes(mod));
      const text = mod === 'color' ? 'Color' : mod === 'shape' ? 'Shape' : 'Motion';
      addChip(text, MODALITY_COLORS[mod], met);
    }
    if (goal.requireStabilized) {
      addChip('Loop', MODULE_COLORS.memory, Boolean(core?.satisfiedStabilized));
    }
    if (goal.requireAmplified) {
      addChip('Focus', MODULE_COLORS.attention, Boolean(core?.satisfiedAmplified));
    }

    const coh = this.sim.getActiveCoherence();
    this.coherenceReadout.textContent = `${coh}% Aware`;
    if (coh > this.saveData.bestCoherence) {
      this.saveData.bestCoherence = coh;
    }
  }

  private showCompleteModal(): void {
    const lv = this.sim.level;
    this.completeBadge.textContent = `${lv.name} — Stabilized`;
    this.completeTitle.textContent = lv.perceptTitle;
    this.completeInsight.textContent = lv.perceptInsight;
    this.nextLevelBtn.textContent = lv.index === LEVELS.length - 2 ? 'OPEN SANDBOX' : 'NEXT LAYER';
    this.completeModal.classList.remove('hidden');
  }

  private openLevelsModal(): void {
    this.levelGrid.innerHTML = '';
    for (const lv of LEVELS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `level-option${lv.index === this.sim.level.index ? ' current' : ''}`;
      const solved = this.saveData.completedLevels.includes(lv.id);

      const top = document.createElement('div');
      top.className = 'lv-top';
      top.innerHTML = `<span>${lv.isSandbox ? 'SANDBOX' : `LAYER ${lv.index + 1}`}</span>${
        solved ? '<span class="solved-tag">✓ Solved</span>' : ''
      }`;

      const name = document.createElement('div');
      name.className = 'lv-name';
      name.textContent = lv.name.replace(/^Layer \d+:\s*/, '');

      const sub = document.createElement('div');
      sub.className = 'lv-sub';
      sub.textContent = lv.subtitle;

      btn.append(top, name, sub);
      btn.addEventListener('click', () => {
        this.audio.playUiClick();
        this.loadLevel(lv.index);
      });
      this.levelGrid.appendChild(btn);
    }
    this.levelsModal.classList.remove('hidden');
  }

  private updateMuteLabel(): void {
    this.muteBtn.textContent = this.audio.isMuted() ? 'Sound: Off' : 'Sound: On';
  }

  private getCanvasPos(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStart();

    const pos = this.getCanvasPos(e);
    this.uiState.pointerX = pos.x;
    this.uiState.pointerY = pos.y;

    const hitNode = this.renderer.hitTestNode(this.sim, pos.x, pos.y);
    const hitWire = hitNode ? null : this.renderer.hitTestWire(this.sim, pos.x, pos.y);

    // Right-click or Erase tool removes wire or placed module
    if (e.button === 2 || this.uiState.selectedTool === 'erase') {
      if (hitNode) {
        if (this.sim.removeNode(hitNode.id)) {
          this.audio.playRemove();
          this.uiState.wireStartNodeId = null;
        }
      } else if (hitWire) {
        if (this.sim.removeWire(hitWire.id)) {
          this.audio.playRemove();
        }
      }
      return;
    }

    // If clicking/dragging on an existing node, allow direct wiring regardless of active placement tool!
    if (hitNode) {
      // If we already have a click-to-connect source node selected, connect it!
      if (this.uiState.wireStartNodeId && this.uiState.wireStartNodeId !== hitNode.id) {
        const created = this.sim.connectNodes(this.uiState.wireStartNodeId, hitNode.id);
        if (created) {
          this.audio.playWire(hitNode.row / Math.max(1, this.sim.level.rows - 1));
          this.sim.spawnParticles(hitNode.col, hitNode.row, '#66d9ff', 6);
        }
        this.uiState.wireStartNodeId = null;
        this.uiState.isDraggingWire = false;
        this.pointerDownNodeId = null;
        return;
      }

      this.pointerDownNodeId = hitNode.id;
      this.pointerDownPos = pos;
      this.uiState.wireStartNodeId = hitNode.id;
      this.uiState.isDraggingWire = true;
      return;
    }

    // Clicking empty space cancels pending click-to-connect
    this.uiState.wireStartNodeId = null;
    this.uiState.isDraggingWire = false;

    // Place selected module onto empty grid cell
    const meta = TOOL_CATALOG.find((t) => t.id === this.uiState.selectedTool);
    if (meta?.placeKind) {
      const cell = this.renderer.screenToCell(pos.x, pos.y, this.sim.level.cols, this.sim.level.rows);
      if (cell) {
        const placed = this.sim.placeNode(meta.placeKind, cell.col, cell.row, meta.placeModality);
        if (placed) {
          this.audio.playPlace(cell.row / Math.max(1, this.sim.level.rows - 1));
          this.sim.spawnParticles(cell.col, cell.row, meta.accent, 8);
          navigator.vibrate?.(10);
        }
      }
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.screen !== 'playing') return;
    const pos = this.getCanvasPos(e);
    this.uiState.pointerX = pos.x;
    this.uiState.pointerY = pos.y;

    this.uiState.hoverCell = this.renderer.screenToCell(
      pos.x,
      pos.y,
      this.sim.level.cols,
      this.sim.level.rows
    );
    const hitNode = this.renderer.hitTestNode(this.sim, pos.x, pos.y);
    this.uiState.hoverNodeId = hitNode?.id ?? null;
    this.uiState.hoverWireId = hitNode ? null : (this.renderer.hitTestWire(this.sim, pos.x, pos.y)?.id ?? null);

    // Dynamic hover tooltip for modules on the grid
    if (hitNode && !this.uiState.isDraggingWire) {
      if (hitNode.kind === 'sensory') {
        this.setTooltip(
          `Sensory: ${hitNode.label ?? 'Input'}`,
          hitNode.inFeedbackLoop
            ? 'Receiving predictive feedback — emitting STABILIZED signals!'
            : 'Emits raw sensory pulses. Loop Memory back here to cancel prediction error.'
        );
      } else if (hitNode.kind === 'memory') {
        this.setTooltip(
          'Memory-Prediction',
          hitNode.inFeedbackLoop
            ? 'Feedback loop active! Canceling prediction error and stabilizing signals.'
            : 'Wire a return path to an upstream node to form a stabilizing feedback loop.'
        );
      } else if (hitNode.kind === 'attention') {
        this.setTooltip(
          'Attention-Spotlight',
          'Binds multiple inputs and amplifies signal clarity for the Awareness Core.'
        );
      } else if (hitNode.kind === 'relay') {
        this.setTooltip('Prism Relay', 'Cleanly routes, merges, or splits synaptic signal paths.');
      } else if (hitNode.kind === 'core') {
        this.setTooltip(
          hitNode.label ?? 'Awareness Core',
          `Coherence: ${Math.round(hitNode.coherence)}%. Deliver all required signals to stabilize awareness.`
        );
      }
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (this.screen !== 'playing' || !this.uiState.isDraggingWire) return;
    const pos = this.getCanvasPos(e);
    const targetNode = this.renderer.hitTestNode(this.sim, pos.x, pos.y);

    if (this.pointerDownNodeId && targetNode && targetNode.id !== this.pointerDownNodeId) {
      const created = this.sim.connectNodes(this.pointerDownNodeId, targetNode.id);
      if (created) {
        this.audio.playWire(targetNode.row / Math.max(1, this.sim.level.rows - 1));
        this.sim.spawnParticles(targetNode.col, targetNode.row, '#66d9ff', 6);
        navigator.vibrate?.(12);
      }
      this.uiState.wireStartNodeId = null;
      this.uiState.isDraggingWire = false;
      this.pointerDownNodeId = null;
      this.pointerDownPos = null;
      return;
    }

    // If user simply clicked a node without dragging far, keep it selected as click-to-connect source!
    const dist = this.pointerDownPos
      ? Math.hypot(pos.x - this.pointerDownPos.x, pos.y - this.pointerDownPos.y)
      : 999;
    if (dist < 12 && this.pointerDownNodeId) {
      this.uiState.isDraggingWire = false;
      // keep uiState.wireStartNodeId active so next click on another node wires them
    } else {
      this.uiState.wireStartNodeId = null;
      this.uiState.isDraggingWire = false;
    }
    this.pointerDownNodeId = null;
    this.pointerDownPos = null;
  };

  private loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (!this.paused) {
      this.sim.step(dt);
      this.audio.updateFeedbackHum(this.screen === 'playing' ? this.sim.loopClusters.length : 0);

      this.hudSyncTimer += dt;
      if (this.screen === 'playing' && this.hudSyncTimer >= 0.14) {
        this.hudSyncTimer = 0;
        this.syncGoalHud();
      }
    }

    this.renderer.render(this.sim, this.uiState);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private exposeGameHandle(): void {
    const app = this;
    const handle: GameHandle = {
      get state() {
        const core = app.sim.getPrimaryCore();
        const center = core
          ? app.renderer.cellToScreen(core.col, core.row)
          : { x: app.renderer.layout.width / 2, y: app.renderer.layout.height / 2 };
        return {
          screen: app.screen,
          score: app.sim.score,
          lives: 1,
          levelIndex: app.sim.level.index,
          levelId: app.sim.level.id,
          coherence: app.sim.getActiveCoherence(),
          activeLoops: app.sim.loopClusters.length,
          nodeCount: app.sim.nodes.length,
          wireCount: app.sim.wires.length,
          levelComplete: app.sim.levelComplete,
          completedLevels: [...app.saveData.completedLevels],
          selectedTool: app.uiState.selectedTool,
          player: { x: Math.round(center.x), y: Math.round(center.y) },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          app.sim.step(dt);
        }
        if (app.screen === 'playing') {
          app.syncGoalHud();
        }
        app.renderer.render(app.sim, app.uiState);
      },
      pause() {
        app.paused = true;
      },
      resume() {
        app.paused = false;
        app.lastTime = performance.now();
      },
      startGame() {
        app.startGame();
      },
      loadLevel(index: number) {
        if (app.screen === 'title') app.startGame();
        app.loadLevel(index);
      },
      placeModuleAt(kind: ModuleKind, col: number, row: number, modality?: Modality) {
        return Boolean(app.sim.placeNode(kind, col, row, modality));
      },
      connectNodes(fromId: string, toId: string) {
        return Boolean(app.sim.connectNodes(fromId, toId));
      },
    };
    window.game = handle;
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.unsubscribeAutoSave?.();
    this.audio.dispose();
  }
}

const app = new SynapseLoomApp();
void app.init();
