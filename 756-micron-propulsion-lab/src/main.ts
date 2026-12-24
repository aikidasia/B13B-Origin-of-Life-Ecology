import Phaser from 'phaser';
import { LabScene } from './game/LabScene';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed cleanly if Font Loading API is unavailable
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#041820',
    antialias: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [LabScene],
  };

  const game = new Phaser.Game(config);

  // Graceful WebGL context loss handler
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (!canvas) return;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      window.game?.pause();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      window.game?.resume();
    });
  });
}

void boot();
