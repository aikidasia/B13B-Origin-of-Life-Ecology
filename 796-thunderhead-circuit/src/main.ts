import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import type { ToolMode } from './types';

function bootGame(): void {
  const container = document.getElementById('game-container');
  if (!container) return;

  const scene = new GameScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#070b1a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose deterministic window.game handle for playtesting & state inspection
  window.game = {
    get state() {
      return scene.sim
        ? scene.sim.getSnapshot()
        : {
            screen: 'title' as const,
            wave: 1,
            waveDischarges: 0,
            waveTarget: 5,
            score: 0,
            integrity: 100,
            surgeMeter: 0,
            lockoutTimer: 0,
            rodsAvailable: 3,
            selectedTool: 'wire' as const,
            groundedCount: 0,
            faradayCount: 0,
            readyDischarges: 0,
            lives: 5,
            player: { col: 4, row: 3 },
          };
    },
    sim(seconds: number) {
      if (scene.sim) {
        scene.stepSimulation(seconds);
      }
    },
    pause() {
      if (scene.sim) scene.sim.paused = true;
    },
    resume() {
      if (scene.sim) scene.sim.paused = false;
    },
    startGame() {
      scene.startGame();
    },
    restartGame() {
      scene.restartGame();
    },
    selectTool(tool: ToolMode) {
      scene.selectTool(tool);
    },
  };
}

// Wait briefly for ChakraPetch fonts to be ready before booting Phaser
const fontReady =
  document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();
const timeout = new Promise<void>((resolve) => setTimeout(resolve, 600));
Promise.race([fontReady, timeout]).then(bootGame);
