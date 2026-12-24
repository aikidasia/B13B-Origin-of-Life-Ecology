import Phaser from 'phaser';
import { SoundController } from './audio';
import { HudController } from './hud';
import { EcosystemScene } from './scenes/EcosystemScene';
import { EcosystemSimulation } from './simulation';
import { EventType, ToolId } from './types';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed if fonts API is unavailable
  }

  const sim = new EcosystemSimulation();
  const sound = new SoundController();
  void sound.preload();

  const hud = new HudController(sim, sound);

  const container = document.getElementById('game-container')!;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2c1e14',
    antialias: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [EcosystemScene],
  });

  // Start main cross-section scene with shared sim + sound references
  game.scene.start('EcosystemScene', { sim, sound });

  // Periodically sync HUD at ~10Hz for crisp, zero-jank DOM updates
  window.setInterval(() => {
    hud.syncUI();
  }, 100);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        sim.paused = true;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sim.paused = false;
      });
    }
  });

  // Expose deterministic window.game handle for pf-inspect & pf-playtest
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      hud.syncUI();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startGame() {
      sim.startNewRun();
      hud.syncUI();
    },
    restartGame() {
      sim.startNewRun();
      hud.syncUI();
    },
    applyTool(tool: ToolId) {
      const ok = sim.applyTool(tool);
      hud.syncUI();
      return ok;
    },
    triggerEvent(type: EventType) {
      sim.triggerEvent(type);
      hud.syncUI();
    },
  };
}

void boot();
