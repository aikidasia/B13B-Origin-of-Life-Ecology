import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { NetworkScene } from './scenes/NetworkScene';
import { ForestNetworkSim } from './simulation';
import type { SeasonEventKind, ToolMode } from './types';
import { GameUI } from './ui';

async function bootstrap(): Promise<void> {
  // Wait for bundled offline fonts before rendering text
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const sim = new ForestNetworkSim();
  const audio = new GameAudio();
  void audio.preload();

  // Hydrate persistent lifetime best score
  const savedBest = await loadState<number>('best_symbiosis', 0);
  if (Number.isFinite(savedBest) && savedBest > 0) {
    sim.bestScore = savedBest;
  }

  const ui = new GameUI(
    {
      onStart: () => {
        audio.unlockAndStartBgm();
        audio.playSfx('click');
        sim.resetWorld('playing');
      },
      onRestart: () => {
        audio.unlockAndStartBgm();
        audio.playSfx('click');
        sim.resetWorld('playing');
      },
      onContinueEndless: () => {
        audio.unlockAndStartBgm();
        audio.playSfx('click');
        sim.endless = true;
        sim.screen = 'playing';
        sim.emit('stateChanged', sim.getSnapshot());
      },
      onSelectMode: (mode: ToolMode) => {
        audio.unlockAndStartBgm();
        sim.setMode(mode);
      },
      onToggleMute: () => {
        audio.unlockAndStartBgm();
        return audio.toggleMute();
      },
      onToggleHelp: (open: boolean) => {
        audio.unlockAndStartBgm();
        audio.playSfx('click');
        sim.paused = open;
      },
    },
    audio.isMuted()
  );

  // Sync simulation events -> Audio & UI
  let lastSavedBest = sim.bestScore;
  sim.on('sfx', (name) => audio.playSfx(name));
  sim.on('eventBanner', (text, kind) => ui.showBanner(text, kind));
  sim.on('stateChanged', (snap) => {
    ui.render(snap);
    if (snap.bestScore > lastSavedBest + 20 || snap.screen === 'victory' || snap.screen === 'gameover') {
      lastSavedBest = snap.bestScore;
      void saveState('best_symbiosis', lastSavedBest);
    }
  });

  // Tab-close auto-save for best score
  registerAutoSave(() => ({ best_symbiosis: Math.floor(sim.bestScore) }), {
    intervalMs: 15000,
  });

  // Keyboard mute toggle
  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      const muted = audio.toggleMute();
      ui.updateMuteIcon(muted);
    }
  });

  // Initial UI render
  ui.render(sim.getSnapshot());

  // Launch Phaser 4 game with mipmapping and responsive RESIZE scaling
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1b1109',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [NetworkScene],
  };

  const phaserGame = new Phaser.Game(config);
  phaserGame.scene.start('NetworkScene', {
    sim,
    onFirstGesture: () => audio.unlockAndStartBgm(),
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    sim.paused = true;
  });
  phaserGame.canvas?.addEventListener('webglcontextrestored', () => {
    sim.paused = false;
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startGame() {
      sim.resetWorld('playing');
    },
    restartGame() {
      sim.resetWorld('playing');
    },
    setMode(mode: ToolMode) {
      sim.setMode(mode);
    },
    spawnOrchidNow() {
      sim.spawnOrchid();
    },
    triggerEventNow(kind: SeasonEventKind) {
      sim.triggerEvent(kind);
    },
  };
}

void bootstrap();
