import Phaser from 'phaser';
import { LabScene } from './scenes/LabScene';
import { HudOverlay } from './ui/HudOverlay';
import { labAudio } from './audio';
import type { GameHandle } from './types';

async function boot(): Promise<void> {
  // Wait for bundled OFL fonts before booting Phaser canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    } catch {
      // Proceed with fallback fonts if font loading fails
    }
  }

  void labAudio.preload();

  const labScene = new LabScene();

  const hud = new HudOverlay({
    onStart: () => labScene.startNewGame(),
    onNextRound: () => labScene.startNextRound(),
    onRestart: () => labScene.startNewGame(),
    onTogglePause: () => labScene.togglePause(),
    onToggleMute: () => labScene.toggleMute(),
  });

  labScene.setHooks({
    onReady: () => hud.markReady(),
    onStateChange: (snap, roundTitle) => hud.sync(snap, roundTitle),
    onBanner: (msg, variant, durationMs) => hud.showBanner(msg, variant, durationMs),
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#d8f3ee',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [labScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
      });
    }
  });

  // Expose deterministic debug/playtest handle on window.game
  const handle: GameHandle = {
    get state() {
      return labScene.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        labScene.stepSimulation(dt);
      }
    },
    startGame() {
      labScene.startNewGame();
    },
    nextRound() {
      labScene.startNextRound();
    },
    pause() {
      labScene.pauseGame();
    },
    resume() {
      labScene.resumeGame();
    },
    addSalt() {
      labScene.addSalt();
    },
    addSugar() {
      labScene.addSugar();
    },
    rinseBeaker() {
      labScene.rinseBeaker();
    },
    attachSoapAuto() {
      labScene.attachSoapAuto();
    },
    triggerPowerCut(durationSec?: number) {
      labScene.triggerPowerCut(durationSec);
    },
  };

  window.game = handle;
}

void boot();
