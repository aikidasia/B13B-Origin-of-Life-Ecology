import Phaser from 'phaser';
import { GameAudio } from './audio';
import { ValleyScene } from './scenes/ValleyScene';
import { SettlementSim } from './sim';
import { BreakthroughId, BuildingId } from './types';
import { UIController } from './ui';

async function bootstrap(): Promise<void> {
  // Ensure offline Spectral font is ready before rendering
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => undefined);
  }

  const sim = new SettlementSim();
  const audio = new GameAudio();
  const valleyScene = new ValleyScene();
  const ui = new UIController(sim, audio, valleyScene);

  valleyScene.bindController(sim, (plotId: number) => {
    ui.handlePlotClick(plotId);
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1b2836',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [valleyScene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic typed handle for playtesting & debugging
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      sim.sim(seconds);
    },
    pause() {
      sim.setSpeed(0);
    },
    resume() {
      sim.setSpeed(1);
    },
    startNewRun() {
      sim.startRun();
    },
    placeBuilding(plotId: number, type: BuildingId) {
      return sim.placeBuilding(plotId, type);
    },
    upgradeBuilding(plotId: number) {
      return sim.upgradeBuilding(plotId);
    },
    unlockBreakthrough(id: BreakthroughId) {
      return sim.unlockBreakthrough(id);
    },
    resolveEvent(choiceIndex: number) {
      return sim.resolveEvent(choiceIndex);
    },
  };
}

bootstrap();
