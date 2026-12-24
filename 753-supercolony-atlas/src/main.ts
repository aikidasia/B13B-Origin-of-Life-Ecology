import { AtlasAudio } from './audio';
import { AtlasHud } from './hud';
import { SECTORS } from './maps';
import { AtlasRenderer, type InteractionPreview } from './renderer';
import { AtlasSimulation } from './simulation';
import { bindAutoSave, loadProgress, persistProgress } from './storage';
import type { EvolutionKey, GameHandle, SaveProgress } from './types';

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const renderer = new AtlasRenderer(canvas);
  const audio = new AtlasAudio();
  const sim = new AtlasSimulation(SECTORS[0].id);

  let progress: SaveProgress = await loadProgress();
  sim.loadSector(progress.selectedSectorId, 'title');

  const preview: InteractionPreview = {
    fromNodeId: null,
    hoverNodeId: null,
    hoverCorridorId: null,
    pointerWorld: null,
    dragging: false,
  };

  let pointerDownNodeId: string | null = null;
  let pointerDownPos = { x: 0, y: 0 };
  let didDrag = false;
  let timeSec = 0;
  let lastFrameMs = performance.now();

  const unlockAudio = () => {
    void audio.unlockAndStartBgm();
  };

  const startSector = (sectorId: string) => {
    unlockAudio();
    progress.selectedSectorId = sectorId;
    sim.loadSector(sectorId, 'playing');
    preview.fromNodeId = null;
    preview.hoverNodeId = null;
    preview.hoverCorridorId = null;
    preview.dragging = false;
    hud.showAlert(`${sim.sector.name} — Link resource nodes to reach ${sim.sector.targetCoverage}% coverage`, 'info', 4.5);
    void persistProgress(progress);
  };

  const triggerEvolve = (key: EvolutionKey): boolean => {
    unlockAudio();
    const ok = sim.evolve(key);
    if (ok) {
      audio.playSfx('evolve', { volume: 0.72 });
      processSimEvents();
    }
    return ok;
  };

  const hud = new AtlasHud({
    onStart: (sectorId) => startSector(sectorId),
    onSelectSector: (sectorId) => {
      progress.selectedSectorId = sectorId;
      sim.loadSector(sectorId, 'title');
    },
    onEvolve: (key) => {
      triggerEvolve(key);
    },
    onTogglePause: () => {
      if (sim.screen === 'playing') sim.screen = 'paused';
      else if (sim.screen === 'paused') sim.screen = 'playing';
    },
    onToggleMute: () => {
      unlockAudio();
      const muted = audio.toggleMute();
      hud.updateMuteLabel(muted);
    },
    onRestart: () => {
      startSector(sim.sector.id);
    },
    onReturnToMenu: () => {
      sim.loadSector(progress.selectedSectorId, 'title');
      hud.renderSectorSelector(progress);
    },
    onNextSector: () => {
      const nextIdx = Math.min(SECTORS.length - 1, sim.sector.index + 1);
      startSector(SECTORS[nextIdx].id);
    },
    onUiClick: () => {
      unlockAudio();
      audio.playSfx('ui', { volume: 0.5 });
    },
  });

  hud.renderSectorSelector(progress);
  hud.updateMuteLabel(audio.isMuted());

  const processSimEvents = () => {
    const events = sim.drainEvents();
    for (const ev of events) {
      if (ev.type === 'connect') {
        audio.playSfx('connect', { volume: 0.7, jitter: 0.08 });
      } else if (ev.type === 'disconnect') {
        audio.playSfx('disconnect', { volume: 0.65 });
        if (ev.message) hud.showAlert(ev.message, ev.tone ?? 'info', 3.6);
      } else if (ev.type === 'capture') {
        audio.playSfx('capture', { volume: 0.65 });
        if (ev.message) hud.showAlert(ev.message, 'info', 3.2);
      } else if (ev.type === 'skirmish') {
        audio.playSfx('skirmish', { volume: 0.55, jitter: 0.12, minGapMs: 850 });
      } else if (ev.type === 'rain_start') {
        audio.playSfx('rain', { volume: 0.6 });
        if (ev.message) hud.showAlert(ev.message, 'rain', 4.5);
      } else if (ev.type === 'pave_warn') {
        audio.playSfx('ui', { volume: 0.65, rate: 0.85 });
        if (ev.message) hud.showAlert(ev.message, 'danger', 5.0);
      } else if (ev.type === 'pave_complete') {
        audio.playSfx('pave', { volume: 0.75 });
        if (ev.message) hud.showAlert(ev.message, 'danger', 4.5);
      } else if (ev.type === 'evolve') {
        if (ev.message) hud.showAlert(ev.message, 'info', 3.4);
      } else if (ev.type === 'victory') {
        audio.playSfx('victory', { volume: 0.78 });
        if (!progress.clearedSectors.includes(sim.sector.id)) {
          progress.clearedSectors.push(sim.sector.id);
        }
        const prevBest = progress.bestScores[sim.sector.id] ?? 0;
        progress.bestScores[sim.sector.id] = Math.max(prevBest, Math.round(sim.score));
        hud.renderSectorSelector(progress);
        void persistProgress(progress);
      } else if (ev.type === 'gameover') {
        audio.playSfx('defeat', { volume: 0.75 });
        const prevBest = progress.bestScores[sim.sector.id] ?? 0;
        progress.bestScores[sim.sector.id] = Math.max(prevBest, Math.round(sim.score));
        void persistProgress(progress);
      }
    }
  };

  // Pointer interactions (supports both drag-to-connect and tap-to-connect + tap-to-prune)
  const getPointerWorld = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return renderer.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
  };

  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    if (sim.screen !== 'playing' || hud.isGuideOpen()) return;
    const world = getPointerWorld(e);
    preview.pointerWorld = world;
    pointerDownPos = { x: e.clientX, y: e.clientY };
    didDrag = false;

    const hitNode = renderer.findNodeAt(sim, world, 28);
    if (hitNode && hitNode.kind !== 'paved') {
      pointerDownNodeId = hitNode.id;
      if (hitNode.colonized >= 0.99 || hitNode.kind === 'hub') {
        // Start potential drag from colonized node (unless completing a tap-to-connect)
        if (preview.fromNodeId && preview.fromNodeId !== hitNode.id) {
          const check = sim.canConnect(preview.fromNodeId, hitNode.id);
          if (check.ok) {
            sim.connectNodes(preview.fromNodeId, hitNode.id);
            processSimEvents();
            preview.fromNodeId = null;
            pointerDownNodeId = null;
            return;
          }
        }
        preview.fromNodeId = hitNode.id;
        preview.dragging = true;
      } else if (preview.fromNodeId) {
        // Completing tap-to-connect onto an uncolonized target node
        const ok = sim.connectNodes(preview.fromNodeId, hitNode.id);
        processSimEvents();
        if (ok) {
          preview.fromNodeId = null;
          pointerDownNodeId = null;
        } else {
          const check = sim.canConnect(preview.fromNodeId, hitNode.id);
          if (check.reason) hud.showAlert(check.reason, 'info', 2.2);
        }
      } else {
        hud.showAlert('Start corridors from a colonized amber node or the Hub', 'info', 2.4);
      }
      return;
    }

    // Check if tapping a corridor to prune it
    const hitCorridor = renderer.findCorridorAt(sim, world, 14);
    if (hitCorridor) {
      sim.severCorridor(hitCorridor.id);
      processSimEvents();
      preview.fromNodeId = null;
      return;
    }

    // Clicked empty space: clear selection
    preview.fromNodeId = null;
    preview.dragging = false;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (sim.screen !== 'playing') return;
    const world = getPointerWorld(e);
    preview.pointerWorld = world;

    if (preview.dragging && Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 10) {
      didDrag = true;
    }

    const hitNode = renderer.findNodeAt(sim, world, 28);
    preview.hoverNodeId = hitNode ? hitNode.id : null;
    preview.hoverCorridorId =
      !preview.dragging && !hitNode ? (renderer.findCorridorAt(sim, world, 13)?.id ?? null) : null;
  });

  canvas.addEventListener('pointerup', (e) => {
    if (sim.screen !== 'playing') return;
    const world = getPointerWorld(e);
    preview.pointerWorld = world;

    if (preview.dragging && preview.fromNodeId) {
      const target = renderer.findNodeAt(sim, world, 30);
      if (target && target.id !== preview.fromNodeId) {
        const ok = sim.connectNodes(preview.fromNodeId, target.id);
        processSimEvents();
        if (!ok) {
          const check = sim.canConnect(preview.fromNodeId, target.id);
          if (check.reason) hud.showAlert(check.reason, 'info', 2.2);
        }
        preview.fromNodeId = null;
      } else if (didDrag) {
        // Released drag in empty space -> cancel
        preview.fromNodeId = null;
      } else if (pointerDownNodeId === preview.fromNodeId) {
        // Simple tap on colonized node -> keep selected for tap-to-connect!
      }
    }

    preview.dragging = false;
    pointerDownNodeId = null;
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (e.key === 'Escape') {
      if (hud.isGuideOpen()) {
        hud.closeGuide();
      } else if (preview.fromNodeId) {
        preview.fromNodeId = null;
        preview.dragging = false;
      } else if (sim.screen === 'playing') {
        sim.screen = 'paused';
      } else if (sim.screen === 'paused') {
        sim.screen = 'playing';
      }
    } else if (e.key.toLowerCase() === 'p' && (sim.screen === 'playing' || sim.screen === 'paused')) {
      sim.screen = sim.screen === 'playing' ? 'paused' : 'playing';
    } else if (e.key === '1') {
      triggerEvolve('shift');
    } else if (e.key === '2') {
      triggerEvolve('mask');
    } else if (e.key === '3') {
      triggerEvolve('resilience');
    } else if (e.key.toLowerCase() === 'm') {
      const muted = audio.toggleMute();
      hud.updateMuteLabel(muted);
    }
  });

  // Hardware gamepad polling (left stick moves cursor in atlas space, A selects/connects, X/Y/B evolve)
  let gamepadCursor = { x: 500, y: 300 };
  let prevButtons: boolean[] = [];
  const pollGamepad = (dt: number) => {
    if (sim.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads?.[0];
    if (!gp) return;

    const ax = Math.abs(gp.axes[0] ?? 0) > 0.2 ? gp.axes[0] : 0;
    const ay = Math.abs(gp.axes[1] ?? 0) > 0.2 ? gp.axes[1] : 0;
    if (ax !== 0 || ay !== 0) {
      gamepadCursor.x = Math.max(20, Math.min(980, gamepadCursor.x + ax * 420 * dt));
      gamepadCursor.y = Math.max(20, Math.min(580, gamepadCursor.y + ay * 420 * dt));
      preview.pointerWorld = { ...gamepadCursor };
      const hit = renderer.findNodeAt(sim, gamepadCursor, 30);
      preview.hoverNodeId = hit ? hit.id : null;
    }

    const pressed = (idx: number) => Boolean(gp.buttons[idx]?.pressed) && !prevButtons[idx];
    if (pressed(0)) {
      const hit = renderer.findNodeAt(sim, gamepadCursor, 32);
      if (hit) {
        if (!preview.fromNodeId && (hit.colonized >= 0.99 || hit.kind === 'hub')) {
          preview.fromNodeId = hit.id;
        } else if (preview.fromNodeId && preview.fromNodeId !== hit.id) {
          sim.connectNodes(preview.fromNodeId, hit.id);
          processSimEvents();
          preview.fromNodeId = null;
        }
      }
    }
    if (pressed(2)) triggerEvolve('shift');
    if (pressed(3)) triggerEvolve('mask');
    if (pressed(1)) triggerEvolve('resilience');
    if (pressed(9)) sim.screen = 'paused';

    prevButtons = gp.buttons.map((b) => b.pressed);
  };

  // Resize listener
  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);

  // Auto-save binding
  const unbindAutoSave = bindAutoSave(() => progress);

  // Expose typed window.game handle for deterministic testing & debugging
  const getHubPos = () => {
    const hub = sim.nodes.find((n) => n.kind === 'hub');
    return hub ? { x: hub.x, y: hub.y } : { x: 500, y: 300 };
  };

  const gameHandle: GameHandle = {
    get state() {
      const mappedScreen: 'title' | 'playing' | 'gameover' =
        sim.screen === 'title'
          ? 'title'
          : sim.screen === 'victory' || sim.screen === 'gameover'
            ? 'gameover'
            : 'playing';
      return {
        screen: mappedScreen,
        modeScreen: sim.screen,
        sectorId: sim.sector.id,
        score: Math.round(sim.score),
        lives: sim.screen === 'gameover' ? 0 : 1,
        food: Math.round(sim.food * 10) / 10,
        coverage: Math.round(sim.coverage * 10) / 10,
        targetCoverage: sim.sector.targetCoverage,
        skirmishes: sim.activeSkirmishes,
        resistance: Math.round(sim.resistance * 10) / 10,
        corridors: sim.corridors.length,
        evolutions: { ...sim.evolutions },
        player: getHubPos(),
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
        processSimEvents();
      }
      hud.sync(sim, seconds);
      renderer.render(sim, preview, timeSec);
    },
    pause() {
      if (sim.screen === 'playing') sim.screen = 'paused';
    },
    resume() {
      if (sim.screen === 'paused') sim.screen = 'playing';
    },
    startSector(sectorId?: string) {
      startSector(sectorId ?? progress.selectedSectorId);
    },
    connectNodes(fromId: string, toId: string) {
      const ok = sim.connectNodes(fromId, toId);
      processSimEvents();
      return ok;
    },
    evolve(key: EvolutionKey) {
      return triggerEvolve(key);
    },
  };
  window.game = gameHandle;

  // Wait briefly for offline OFL fonts before first paint
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  // Main animation loop
  const frame = (nowMs: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;
    timeSec += dt;

    pollGamepad(dt);
    sim.step(dt);
    processSimEvents();
    hud.sync(sim, dt);
    renderer.render(sim, preview, timeSec);

    requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);

  window.addEventListener('beforeunload', () => {
    window.removeEventListener('resize', onResize);
    unbindAutoSave();
    audio.dispose();
  });
}

void bootstrap();
