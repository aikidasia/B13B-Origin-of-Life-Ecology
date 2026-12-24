import Phaser from 'phaser';
import { ThermalPuzzleScene } from './gameScene';

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading timeout
    }
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#08101c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [ThermalPuzzleScene],
  };

  const game = new Phaser.Game(config);

  // Guard against WebGL context loss
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });
}

boot();
