import Phaser from 'phaser';
import { gameAudio } from './audio';
import { BiosphereScene } from './scenes/BiosphereScene';
import { BiosphereSim, PANELS } from './sim/BiosphereSim';
import { attachAutoSave, loadProgress, persistProgress } from './storage';
import type { GameMode, SavedProgress, ScaleId, ViewMode } from './types';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  // Wait for local offline fonts before initializing Canvas/WebGL text
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font load errors in headless environments
    }
  }

  const progress: SavedProgress = await loadProgress();
  void gameAudio.preload();

  const sim = new BiosphereSim();
  let sceneRef: BiosphereScene | null = null;

  const hud = new HudController({
    onStartMode: (mode: GameMode) => {
      sceneRef?.startMode(mode);
    },
    onSelectView: (view: ViewMode) => {
      sceneRef?.setView(view);
    },
    onTogglePause: () => {
      sceneRef?.togglePause();
    },
    onToggleMute: () => gameAudio.toggleMute(),
  });

  hud.updateBest(progress);

  const saveProgress = (next: SavedProgress) => {
    void persistProgress(next);
  };

  attachAutoSave(() => ({ ...progress }));

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#071120',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [BiosphereScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  game.scene.start('BiosphereScene', {
    sim,
    hud,
    progress,
    onSaveProgress: saveProgress,
    onSceneReady: () => {
      sceneRef = game.scene.getScene('BiosphereScene') as BiosphereScene;
      hud.setReady(gameAudio.isMuted());
      hud.sync(sim, sceneRef.view, progress);
    },
  });

  // Expose deterministic window.game handle for automated playtests and inspection
  window.game = {
    get state() {
      const view = sceneRef?.view ?? 'overview';
      const activePanel = view === 'overview' ? PANELS.cell : PANELS[view];
      return {
        screen: sim.screen,
        mode: sim.mode,
        view,
        score: Math.floor(sim.score),
        lives: sim.screen === 'gameover' ? 0 : 1,
        elapsed: Number(sim.elapsed.toFixed(2)),
        paused: sim.paused,
        graceActive: sim.graceActive,
        graceScale: sim.graceScale,
        graceRemaining: Number(sim.graceRemaining.toFixed(2)),
        synergyActive: sim.synergyActive,
        scales: {
          cell: { ...sim.scales.cell },
          ant: { ...sim.scales.ant },
          forest: { ...sim.scales.forest },
          earth: { ...sim.scales.earth },
        },
        player: {
          x: activePanel.x + activePanel.w / 2,
          y: activePanel.y + activePanel.h / 2,
          activeView: view,
        },
      };
    },
    sim(seconds: number) {
      const stepDt = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / stepDt));
      for (let i = 0; i < steps; i++) {
        sim.step(stepDt);
      }
      if (sceneRef) {
        hud.sync(sim, sceneRef.view, progress);
      }
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    setView(view: ViewMode) {
      sceneRef?.setView(view);
    },
    startMode(mode: GameMode) {
      sceneRef?.startMode(mode);
    },
    triggerCriticalTest(scale: ScaleId) {
      sim.triggerCriticalTest(scale);
    },
  };
}

void bootstrap();
