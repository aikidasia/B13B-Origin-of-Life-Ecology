import Phaser from 'phaser';
import { AtlasAudio } from './audio';
import { AtlasScene } from './scenes/AtlasScene';
import { GameSimulation } from './simulation';
import { EncounterChoiceType, RegionId } from './types';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback if font loading promise rejects
    }
  }

  const audio = new AtlasAudio();
  void audio.preload();

  const sim = new GameSimulation();
  const atlasScene = new AtlasScene();
  atlasScene.bindSimulation(sim);

  new HudController(sim, audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0f1b2e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [atlasScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        sim.pause();
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sim.resume();
      });
    }
  });

  window.game = {
    get state() {
      return sim.state;
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        if (atlasScene.scene.isActive()) {
          atlasScene.stepSimulation(dt);
        }
      }
    },
    pause() {
      sim.pause();
    },
    resume() {
      sim.resume();
    },
    start() {
      audio.unlockAndStartBgm();
      sim.start();
    },
    restart() {
      sim.restart();
    },
    selectRegion(regionId: RegionId | null) {
      sim.selectRegion(regionId);
    },
    traceCorridor(from: RegionId, to: RegionId) {
      return sim.traceCorridor(from, to);
    },
    exploreHearth(regionId: RegionId) {
      return sim.exploreHearth(regionId);
    },
    resolveEncounter(choice: EncounterChoiceType) {
      return sim.resolveEncounter(choice);
    },
    advanceEra() {
      return sim.advanceEra();
    },
  };
}

void bootstrap();
