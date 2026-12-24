import Phaser from 'phaser';
import { GameAudio } from './audio';
import { HudController } from './hud';
import { SettlementScene } from './scenes/SettlementScene';
import { SettlementSim } from './simulation';
import type { BuildingType, GameHandle } from './types';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const sim = new SettlementSim();
  const audio = new GameAudio();
  void audio.preload();
  const hud = new HudController(sim, audio);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#2A1A12',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [SettlementScene],
  };

  const phaserGame = new Phaser.Game(config);
  phaserGame.scene.start('SettlementScene', { sim, audio, hud });

  // WebGL context loss recovery
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    get state() {
      const s = sim.state;
      return {
        screen: s.screen === 'victory' ? 'gameover' : s.screen,
        score: s.score,
        lives: s.population,
        player: {
          population: s.population,
          grain: s.grain,
          health: s.health,
          diversity: s.diversity,
          morale: s.morale,
          unrest: s.unrest,
          era: s.era,
        },
        sim: s,
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      hud.render(sim.state);
    },
    pause() {
      if (!sim.state.paused) sim.togglePause();
    },
    resume() {
      if (sim.state.paused) sim.togglePause();
    },
    startGame() {
      sim.startGame();
    },
    restart() {
      sim.reset(true);
    },
    buildOnPlot(plotId: string, type: BuildingType) {
      return sim.buildOnPlot(plotId, type);
    },
    toggleStrictLaws() {
      sim.toggleStrictLaws();
    },
    triggerHarvestDance() {
      return sim.triggerHarvestDance();
    },
  };

  window.game = handle;
}

void boot();
