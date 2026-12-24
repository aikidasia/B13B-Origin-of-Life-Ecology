import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';

async function bootGame(): Promise<void> {
  // Ensure curated offline OFL fonts are loaded before Phaser draws text
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    } catch {
      // Proceed even if font promise rejects
    }
  }

  const container = document.getElementById('game-container');
  const width = container?.clientWidth || window.innerWidth || 1280;
  const height = container?.clientHeight || window.innerHeight || 720;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width,
    height,
    backgroundColor: '#0d2b1d',
    antialias: true,
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    scene: [GameScene],
  };

  const game = new Phaser.Game(config);

  // Guard against WebGL context loss
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
}

void bootGame();
