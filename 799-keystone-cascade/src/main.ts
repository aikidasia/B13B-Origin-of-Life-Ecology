import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { BIOME_LEVELS, computeCascadeHighlight } from './levels';
import { BiomeRenderer } from './renderer';
import {
  ACTION_COSTS,
  applyBridgeTile,
  applyPurgeInvasive,
  applyRewild,
  createSimState,
  stepSimulation,
} from './simulation';
import type {
  CascadeHighlight,
  GridTile,
  SaveData,
  SimState,
  SpeciesNode,
  ToolMode,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 2, // All 3 biomes selectable right away, progress tracks best scores & completions
  bestScores: {},
  completedLevels: [],
};

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

class KeystoneCascadeApp {
  private canvas: HTMLCanvasElement;
  private renderer: BiomeRenderer;
  private audio: GameAudio;
  private sim: SimState;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);

  private selectedLevelIndex = 0;
  private speed = 1; // 0 = paused, 1 = 1x, 2 = 2x
  private activeTool: ToolMode = 'inspect';
  private hoveredNodeId: string | null = null;
  private selectedNodeId: string | null = null;
  private hoveredTile: { col: number; row: number } | null = null;
  private selectedTile: { col: number; row: number } | null = null;
  private lastScreen: SimState['screen'] = 'title';
  private lastTimestamp = 0;
  private rafId = 0;

  // Gamepad cursor state
  private gpCooldown = 0;

  // Cached DOM references
  private hudLayer = document.getElementById('hud-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private endOverlay = document.getElementById('end-overlay')!;
  private legendPanel = document.getElementById('legend-panel')!;

  private hudLevelTag = document.getElementById('hud-level-tag')!;
  private hudBiomeName = document.getElementById('hud-biome-name')!;
  private hudBioVal = document.getElementById('hud-bio-val')!;
  private hudBioFill = document.getElementById('hud-bio-fill')!;
  private hudTimeVal = document.getElementById('hud-time-val')!;
  private hudStabFill = document.getElementById('hud-stab-fill')!;
  private eventBanner = document.getElementById('event-banner')!;
  private hudRpVal = document.getElementById('hud-rp-val')!;
  private hudRpFill = document.getElementById('hud-rp-fill')!;

  private inspName = document.getElementById('insp-name')!;
  private inspBadge = document.getElementById('insp-badge')!;
  private inspDesc = document.getElementById('insp-desc')!;
  private inspMetrics = document.getElementById('insp-metrics')!;
  private inspHp = document.getElementById('insp-hp')!;
  private inspFood = document.getElementById('insp-food')!;
  private inspDeps = document.getElementById('insp-deps')!;
  private inspActionBtn = document.getElementById('insp-action-btn') as HTMLButtonElement;

  private btnMute = document.getElementById('btn-mute')!;
  private btnLegend = document.getElementById('btn-legend')!;
  private btnCloseLegend = document.getElementById('btn-close-legend')!;
  private btnStartGame = document.getElementById('btn-start-game')!;
  private btnEndPrimary = document.getElementById('btn-end-primary')!;
  private btnEndMenu = document.getElementById('btn-end-menu')!;

  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endSummary = document.getElementById('end-summary')!;
  private endBio = document.getElementById('end-bio')!;
  private endKeystones = document.getElementById('end-keystones')!;
  private endScore = document.getElementById('end-score')!;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.renderer = new BiomeRenderer(this.canvas);
    this.audio = new GameAudio();
    this.sim = createSimState(0, 'title');

    this.bindEvents();
    this.registerWindowHandle();
  }

  async boot(): Promise<void> {
    this.renderer.resize();
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness fallback
    }
    await this.audio.init();
    this.updateMuteButton();

    try {
      const loaded = await loadState<SaveData>('keystone_cascade_save', DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          bestScores:
            loaded.bestScores && typeof loaded.bestScores === 'object'
              ? { ...loaded.bestScores }
              : {},
          completedLevels: Array.isArray(loaded.completedLevels)
            ? [...loaded.completedLevels]
            : [],
        };
      }
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }

    registerAutoSave(() => ({ keystone_cascade_save: this.saveData }), {
      intervalMs: 15000,
    });

    this.syncHud();
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    // Biome selector on title screen
    const biomeButtons = document.querySelectorAll<HTMLButtonElement>('.biome-choice');
    biomeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('select');
        const lvl = Number(btn.dataset.level ?? 0);
        this.selectedLevelIndex = Math.max(0, Math.min(BIOME_LEVELS.length - 1, lvl));
        biomeButtons.forEach((b) => b.classList.toggle('selected', b === btn));
        // Live preview the selected biome behind the title card
        this.sim = createSimState(this.selectedLevelIndex, 'title');
      });
    });

    // Start CTA
    this.btnStartGame.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('rewild');
      this.startLevel(this.selectedLevelIndex);
    });

    // Speed buttons
    const speedBtns: Array<[string, number]> = [
      ['btn-speed-0', 0],
      ['btn-speed-1', 1],
      ['btn-speed-2', 2],
    ];
    for (const [id, spd] of speedBtns) {
      document.getElementById(id)?.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.setSpeed(spd);
        this.audio.play('select');
      });
    }

    // Mute & Legend
    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    this.btnLegend.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.legendPanel.classList.toggle('open');
      this.btnLegend.classList.toggle('active', this.legendPanel.classList.contains('open'));
      this.audio.play('select');
    });

    this.btnCloseLegend.addEventListener('click', () => {
      this.legendPanel.classList.remove('open');
      this.btnLegend.classList.remove('active');
    });

    // Tool buttons
    const toolBtns = document.querySelectorAll<HTMLButtonElement>('.tool-btn');
    toolBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        const mode = (btn.dataset.tool ?? 'inspect') as ToolMode;
        this.setTool(mode);
        this.audio.play('select');
      });
    });

    // Inspector contextual action button
    this.inspActionBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      if (this.sim.screen !== 'playing') return;
      if (this.selectedNodeId) {
        const node = this.sim.nodes.find((n) => n.id === this.selectedNodeId);
        if (node) {
          if (node.trophic === 'invasive') {
            if (applyPurgeInvasive(this.sim, node.id, { onSfx: (s) => this.audio.play(s) })) {
              this.selectedNodeId = null;
            }
          } else {
            applyRewild(this.sim, node.id, { onSfx: (s) => this.audio.play(s) });
          }
          this.syncHud();
          return;
        }
      }
      if (this.selectedTile) {
        applyBridgeTile(this.sim, this.selectedTile.col, this.selectedTile.row, {
          onSfx: (s) => this.audio.play(s),
        });
        this.syncHud();
      }
    });

    // End Screen buttons
    this.btnEndPrimary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('select');
      if (this.sim.screen === 'victory') {
        const nextIdx = (this.sim.levelIndex + 1) % BIOME_LEVELS.length;
        this.startLevel(nextIdx);
      } else {
        this.startLevel(this.sim.levelIndex);
      }
    });

    this.btnEndMenu.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('select');
      this.showTitle();
    });

    // Canvas pointer interactions
    this.canvas.addEventListener('pointermove', (ev) => {
      if (ev.pointerType === 'touch') return;
      const hit = this.renderer.hitTest(this.sim, ev.clientX, ev.clientY);
      this.hoveredNodeId = hit.node?.id ?? null;
      this.hoveredTile = hit.tile ? { col: hit.tile.col, row: hit.tile.row } : null;
      this.syncInspector();
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredNodeId = null;
      this.hoveredTile = null;
      this.syncInspector();
    });

    this.canvas.addEventListener('pointerdown', (ev) => {
      this.audio.unlockAndStartBgm();
      if (this.sim.screen !== 'playing') return;

      const hit = this.renderer.hitTest(this.sim, ev.clientX, ev.clientY);
      this.handleBoardClick(hit.node, hit.tile);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (ev) => {
      if (ev.repeat) return;
      if (this.sim.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        this.audio.unlockAndStartBgm();
        this.startLevel(this.selectedLevelIndex);
        return;
      }

      if (ev.key === '1') this.setTool('inspect');
      else if (ev.key === '2') this.setTool('rewild');
      else if (ev.key === '3') this.setTool('purge');
      else if (ev.key === '4') this.setTool('bridge');
      else if (ev.key === ' ' && this.sim.screen === 'playing') {
        ev.preventDefault();
        this.setSpeed(this.speed === 0 ? 1 : 0);
      } else if (ev.key.toLowerCase() === 'm') {
        this.audio.toggleMute();
        this.updateMuteButton();
      } else if (ev.key.toLowerCase() === 'h') {
        this.legendPanel.classList.toggle('open');
        this.btnLegend.classList.toggle('active', this.legendPanel.classList.contains('open'));
      }
    });
  }

  private handleBoardClick(node: SpeciesNode | null, tile: GridTile | null): void {
    const sfxCb = { onSfx: (s: Parameters<GameAudio['play']>[0]) => this.audio.play(s) };

    if (this.activeTool === 'rewild' && node && node.trophic !== 'invasive') {
      this.selectedNodeId = node.id;
      this.selectedTile = null;
      applyRewild(this.sim, node.id, sfxCb);
      this.syncHud();
      return;
    }

    if (this.activeTool === 'purge' && node && node.trophic === 'invasive') {
      const cleared = applyPurgeInvasive(this.sim, node.id, sfxCb);
      if (cleared && this.selectedNodeId === node.id) {
        this.selectedNodeId = null;
      }
      this.syncHud();
      return;
    }

    if (this.activeTool === 'bridge' && tile && tile.state !== 'healthy') {
      this.selectedTile = { col: tile.col, row: tile.row };
      this.selectedNodeId = null;
      applyBridgeTile(this.sim, tile.col, tile.row, sfxCb);
      this.syncHud();
      return;
    }

    // Default / Inspect behavior: select node or damaged tile to trace web & show one-tap action
    if (node) {
      this.selectedNodeId = node.id;
      this.selectedTile = null;
      this.audio.play('select');
    } else if (tile) {
      this.selectedNodeId = null;
      this.selectedTile = { col: tile.col, row: tile.row };
      this.audio.play('select');
    } else {
      this.selectedNodeId = null;
      this.selectedTile = null;
    }
    this.syncInspector();
  }

  private setTool(mode: ToolMode): void {
    this.activeTool = mode;
    const toolBtns = document.querySelectorAll<HTMLButtonElement>('.tool-btn');
    toolBtns.forEach((b) => b.classList.toggle('active', b.dataset.tool === mode));
  }

  private setSpeed(spd: number): void {
    this.speed = spd;
    document.getElementById('btn-speed-0')?.classList.toggle('active', spd === 0);
    document.getElementById('btn-speed-1')?.classList.toggle('active', spd === 1);
    document.getElementById('btn-speed-2')?.classList.toggle('active', spd === 2);
  }

  private updateMuteButton(): void {
    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  startLevel(index: number): void {
    this.selectedLevelIndex = Math.max(0, Math.min(BIOME_LEVELS.length - 1, index));
    this.sim = createSimState(this.selectedLevelIndex, 'playing');
    this.lastScreen = 'playing';
    this.selectedNodeId = null;
    this.selectedTile = null;
    this.hoveredNodeId = null;
    this.setSpeed(1);
    this.setTool('inspect');

    this.titleOverlay.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
    this.syncHud();
  }

  private showTitle(): void {
    this.sim = createSimState(this.selectedLevelIndex, 'title');
    this.lastScreen = 'title';
    this.hudLayer.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
    this.legendPanel.classList.remove('open');
    this.titleOverlay.classList.remove('hidden');
  }

  private openEndScreen(): void {
    const isWin = this.sim.screen === 'victory';
    this.endOverlay.classList.remove('hidden');

    const totalKeystones = this.sim.nodes.filter((n) => n.isKeystone).length;
    const livingKeystones = this.sim.nodes.filter((n) => n.isKeystone && !n.collapsed).length;

    if (isWin) {
      this.endKicker.textContent = 'BIOME STABILIZED';
      this.endKicker.style.color = '#2ee6a6';
      this.endTitle.textContent = `${this.sim.level.name} Restored`;
      this.endSummary.textContent =
        'Your keystone reinforcements and habitat corridors held the food web together against trophic collapse.';
      this.btnEndPrimary.textContent =
        this.sim.levelIndex < BIOME_LEVELS.length - 1 ? 'Next Biome' : 'Replay Kelp Cove';

      // Persist victory & best score
      const lvlId = this.sim.level.id;
      this.saveData.bestScores[lvlId] = Math.max(
        this.saveData.bestScores[lvlId] ?? 0,
        this.sim.score,
      );
      if (!this.saveData.completedLevels.includes(lvlId)) {
        this.saveData.completedLevels.push(lvlId);
      }
      void saveState('keystone_cascade_save', this.saveData);
    } else {
      this.endKicker.textContent = 'ECOSYSTEM COLLAPSE';
      this.endKicker.style.color = '#ff3b6b';
      this.endTitle.textContent = 'Trophic Cascade Triggered';
      this.endSummary.textContent = this.sim.collapseReason;
      this.btnEndPrimary.textContent = 'Retry Biome';
    }

    this.endBio.textContent = `${this.sim.biodiversity}%`;
    this.endKeystones.textContent = `${livingKeystones} / ${totalKeystones}`;
    this.endScore.textContent = String(this.sim.score);
  }

  private pollGamepad(dt: number): void {
    if (this.gpCooldown > 0) this.gpCooldown -= dt;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const gp = pads.find((p) => p && p.connected);
    if (!gp || this.gpCooldown > 0) return;

    if (this.sim.screen === 'title' && gp.buttons[0]?.pressed) {
      this.gpCooldown = 0.35;
      this.audio.unlockAndStartBgm();
      this.startLevel(this.selectedLevelIndex);
      return;
    }

    if (this.sim.screen !== 'playing') return;

    if (gp.buttons[2]?.pressed) {
      this.setTool('rewild');
      this.gpCooldown = 0.25;
    } else if (gp.buttons[1]?.pressed) {
      this.setTool('purge');
      this.gpCooldown = 0.25;
    } else if (gp.buttons[3]?.pressed) {
      this.setTool('bridge');
      this.gpCooldown = 0.25;
    }
  }

  private loop(ts: number): void {
    const rawDt = Math.min(0.05, Math.max(0, (ts - this.lastTimestamp) / 1000));
    this.lastTimestamp = ts;

    this.pollGamepad(rawDt);

    const simDt = this.sim.screen === 'playing' ? rawDt * this.speed : rawDt;
    stepSimulation(this.sim, simDt, {
      onSfx: (s) => this.audio.play(s),
    });

    // Detect transition to victory / gameover
    if (this.sim.screen !== this.lastScreen) {
      this.lastScreen = this.sim.screen;
      if (this.sim.screen === 'victory' || this.sim.screen === 'gameover') {
        this.openEndScreen();
      }
    }

    const focusId = this.hoveredNodeId ?? this.selectedNodeId;
    const cascade: CascadeHighlight | null = focusId
      ? computeCascadeHighlight(focusId, this.sim.edges)
      : null;

    this.renderer.render(this.sim, rawDt, {
      hoveredNodeId: this.hoveredNodeId,
      selectedNodeId: this.selectedNodeId,
      hoveredTile: this.hoveredTile,
      activeTool: this.activeTool,
      cascade,
    });

    if (this.sim.screen === 'playing') {
      this.syncHud();
    }

    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private syncHud(): void {
    this.hudLevelTag.textContent = `BIOME ${this.sim.levelIndex + 1} / ${BIOME_LEVELS.length}`;
    this.hudBiomeName.textContent = this.sim.level.name;

    const bio = this.sim.biodiversity;
    this.hudBioVal.textContent = `${bio}%`;
    this.hudBioVal.classList.toggle('warn', bio < 55 && bio >= 42);
    this.hudBioVal.classList.toggle('danger', bio < 42);
    this.hudBioFill.style.width = `${Math.max(0, Math.min(100, bio))}%`;
    this.hudBioFill.style.background =
      bio < 42
        ? 'linear-gradient(90deg, #ff3b6b, #ff7b29)'
        : bio < 55
          ? 'linear-gradient(90deg, #ff9f1c, #ffd166)'
          : 'linear-gradient(90deg, #16c98d, #2ee6a6)';

    const dur = this.sim.level.durationSeconds;
    const pct = Math.min(100, (this.sim.elapsed / dur) * 100);
    this.hudTimeVal.textContent = `${formatClock(this.sim.elapsed)} / ${formatClock(dur)}`;
    this.hudStabFill.style.width = `${pct.toFixed(1)}%`;

    this.hudRpVal.textContent = String(Math.floor(this.sim.rp));
    this.hudRpFill.style.width = `${(this.sim.rp / this.sim.maxRp) * 100}%`;

    if (this.sim.banner) {
      this.eventBanner.textContent = this.sim.banner.text;
      this.eventBanner.className = `visible ${this.sim.banner.tone}`;
    } else {
      this.eventBanner.className = '';
    }

    this.syncInspector();
  }

  private syncInspector(): void {
    const focusId = this.hoveredNodeId ?? this.selectedNodeId;
    const node = focusId ? this.sim.nodes.find((n) => n.id === focusId) : null;

    if (node) {
      const cascade = computeCascadeHighlight(node.id, this.sim.edges);
      this.inspName.textContent = node.isKeystone ? `★ ${node.name}` : node.name;
      this.inspBadge.textContent = node.isKeystone ? 'Keystone' : node.trophic;
      this.inspBadge.className = `trophic-badge ${node.isKeystone ? 'keystone' : node.trophic}`;
      this.inspDesc.textContent = node.description;
      this.inspMetrics.style.display = 'flex';
      this.inspHp.textContent = `HP ${Math.round(node.health)}%`;
      this.inspFood.textContent =
        node.trophic === 'invasive' ? 'Hoarding' : `Food ${Math.round(node.foodSupply)}%`;
      const downCount = cascade.directDownstream.size + cascade.indirectDownstream.size;
      this.inspDeps.textContent = `Links ${cascade.directUpstream.size}→${downCount}`;

      // Contextual action button when selected
      if (this.selectedNodeId === node.id) {
        this.inspActionBtn.style.display = 'block';
        if (node.trophic === 'invasive') {
          this.inspActionBtn.className = 'inspector-action-btn danger';
          this.inspActionBtn.textContent = `Purge Invasive (${ACTION_COSTS.purge} RP)`;
          this.inspActionBtn.disabled = this.sim.rp < ACTION_COSTS.purge;
        } else {
          const cost = node.collapsed ? ACTION_COSTS.revive : ACTION_COSTS.rewild;
          this.inspActionBtn.className = 'inspector-action-btn';
          this.inspActionBtn.textContent = node.collapsed
            ? `Revive Species (${cost} RP)`
            : `Rewild & Boost (${cost} RP)`;
          this.inspActionBtn.disabled = this.sim.rp < cost;
        }
      } else {
        this.inspActionBtn.style.display = 'none';
      }
      return;
    }

    const tileCoords = this.hoveredTile ?? this.selectedTile;
    const tile = tileCoords ? this.sim.tiles[tileCoords.row]?.[tileCoords.col] : null;
    if (tile && tile.state !== 'healthy') {
      const isFire = tile.state === 'wildfire' || tile.state === 'wildfire_warn';
      this.inspName.textContent = isFire ? 'Wildfire Patch' : 'Fragmented Habitat';
      this.inspBadge.textContent = isFire ? 'Hazard' : 'Fragmented';
      this.inspBadge.className = `trophic-badge ${isFire ? 'invasive' : 'pollinator'}`;
      this.inspDesc.textContent = isFire
        ? 'Active burn zone forcing species to migrate and leaving charred scars.'
        : 'Broken ecological corridor weakening food-web flow across this tile.';
      this.inspMetrics.style.display = 'none';

      if (
        this.selectedTile &&
        this.selectedTile.col === tile.col &&
        this.selectedTile.row === tile.row
      ) {
        const cost = isFire ? ACTION_COSTS.douse : ACTION_COSTS.bridge;
        this.inspActionBtn.style.display = 'block';
        this.inspActionBtn.className = 'inspector-action-btn cyan';
        this.inspActionBtn.textContent = isFire
          ? `Douse Wildfire (${cost} RP)`
          : `Bridge Corridor (${cost} RP)`;
        this.inspActionBtn.disabled = this.sim.rp < cost;
      } else {
        this.inspActionBtn.style.display = 'none';
      }
      return;
    }

    this.inspName.textContent = 'Trace the Food Web';
    this.inspBadge.textContent = 'Inspector';
    this.inspBadge.className = 'trophic-badge';
    this.inspDesc.textContent =
      'Hover or tap any glowing species node to trace upstream food sources and downstream trophic cascades.';
    this.inspMetrics.style.display = 'none';
    this.inspActionBtn.style.display = 'none';
  }

  private registerWindowHandle(): void {
    const app = this;
    window.game = {
      get state() {
        return {
          screen: app.sim.screen,
          score: app.sim.score,
          lives: app.sim.nodes.filter((n) => n.isKeystone && !n.collapsed).length,
          biodiversity: app.sim.biodiversity,
          rp: Math.floor(app.sim.rp),
          elapsed: Number(app.sim.elapsed.toFixed(2)),
          levelIndex: app.sim.levelIndex,
          speed: app.speed,
          tool: app.activeTool,
          player: { x: 0, y: 0 },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(app.sim, dt);
        }
        if (app.sim.screen !== app.lastScreen) {
          app.lastScreen = app.sim.screen;
          if (app.sim.screen === 'victory' || app.sim.screen === 'gameover') {
            app.openEndScreen();
          }
        }
        app.syncHud();
      },
      pause() {
        app.setSpeed(0);
      },
      resume() {
        app.setSpeed(1);
      },
      startLevel(index: number) {
        app.startLevel(index);
      },
    };
  }
}

const app = new KeystoneCascadeApp();
void app.boot();
