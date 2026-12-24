import Phaser from 'phaser';
import { EcosystemScene } from './scenes/EcosystemScene';
import { AudioController } from './systems/AudioController';
import { SimulationEngine } from './systems/SimulationEngine';
import { BiomeId, EraId } from './types';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline @font-face fonts so Phaser canvas text uses ChakraPetch/SpaceMono
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const sim = new SimulationEngine();
  const audio = new AudioController();
  void audio.init();

  const hud = new HudController(sim, audio);
  const scene = new EcosystemScene();
  scene.attachSimulation(sim);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0d1117',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // Expose deterministic window.game handle for automated verification & tuning
  window.game = {
    get state() {
      const alive = sim.getAliveSpecies();
      const first = alive[0];
      return {
        screen: sim.screen,
        score: sim.totalScore,
        lives: alive.length,
        era: sim.currentEra.id,
        phase: sim.phase,
        biodiversity: sim.biodiversity,
        survivalRate: sim.survivalRate,
        activeLineages: alive.length,
        radiationReady: sim.radiationReady,
        corridors: sim.corridors.length,
        player: first ? { x: Math.round(first.x * 1000), y: Math.round(first.y * 1000) } : { x: 0, y: 0 },
      };
    },
    sim(seconds: number) {
      const stepDt = 1 / 30;
      const steps = Math.max(1, Math.round(seconds / stepDt));
      for (let i = 0; i < steps; i++) {
        sim.step(stepDt);
      }
      hud.updateAll();
    },
    pause() {
      sim.paused = true;
      hud.updateAll();
    },
    resume() {
      sim.paused = false;
      hud.updateAll();
    },
    startGame() {
      sim.startGame();
      hud.updateAll();
    },
    triggerShock() {
      sim.triggerShock();
      hud.updateAll();
    },
    triggerRadiation() {
      sim.triggerAdaptiveRadiation();
      hud.updateAll();
    },
    selectEra(eraId: EraId) {
      sim.selectEra(eraId);
      hud.updateAll();
    },
    createCorridor(from: BiomeId, to: BiomeId) {
      sim.addMigrationCorridor(from, to);
      hud.updateAll();
    },
  };
}

void bootstrap();
