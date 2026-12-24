import Phaser from 'phaser';
import { AudioController } from './audio';
import { OceanScene } from './renderer';
import { BiosphereSim } from './simulation';
import { GameHandle, MicrobeType, MutationId, ToolId } from './types';
import { GameUI } from './ui';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed even if font readiness API is unavailable
  }

  const sim = new BiosphereSim();
  const audio = new AudioController();
  void audio.preload();

  const ui = new GameUI(sim, audio);

  sim.on('sfx', (name) => {
    audio.play(name);
  });
  sim.on('stateChanged', () => {
    ui.sync(true);
  });

  const container = document.getElementById('game-container');
  if (!container) throw new Error('#game-container missing');

  const scene = new OceanScene();
  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#281209',
    antialias: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  phaserGame.scene.start('OceanScene', {
    sim,
    onUiSync: () => ui.sync(false),
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    sim.paused = true;
    ui.sync(true);
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing') {
      if (sim.screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        audio.unlockAndStartBgm();
        audio.play('mutate');
        sim.reset(true);
        ui.sync(true);
      }
      return;
    }

    const keyToolMap: Record<string, ToolId> = {
      Digit1: 'cyanobacteria',
      Digit2: 'methanogen',
      Digit3: 'iron_oxidizer',
      Digit4: 'aerobe',
      Digit5: 'symbiosis',
      Digit6: 'nurture',
      Digit7: 'cull',
    };

    if (keyToolMap[e.code]) {
      const t = keyToolMap[e.code];
      if (t !== 'aerobe' || sim.unlockedMutations.has('aerobic_respiration')) {
        sim.selectedTool = t;
        audio.play('click');
        ui.sync(true);
      }
    } else if (e.code === 'Space') {
      e.preventDefault();
      sim.paused = !sim.paused;
      audio.play('click');
      ui.sync(true);
    } else if (e.code === 'KeyF') {
      sim.speed = sim.speed === 1 ? 2 : 1;
      audio.play('click');
      ui.sync(true);
    } else if (e.code === 'KeyM') {
      audio.toggleMute();
      ui.sync(true);
    }
  });

  // Deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      ui.sync(true);
    },
    pause() {
      sim.paused = true;
      ui.sync(true);
    },
    resume() {
      sim.paused = false;
      ui.sync(true);
    },
    start() {
      sim.reset(true);
      ui.sync(true);
    },
    restart() {
      sim.reset(true);
      ui.sync(true);
    },
    selectTool(tool: ToolId) {
      sim.selectedTool = tool;
      ui.sync(true);
    },
    placeColony(type: MicrobeType, nx: number, ny: number) {
      const ok = sim.placeColony(type, nx, ny);
      ui.sync(true);
      return ok;
    },
    buyMutation(id: MutationId) {
      const ok = sim.buyMutation(id);
      ui.sync(true);
      return ok;
    },
    setSpeed(speed: 1 | 2) {
      sim.speed = speed;
      ui.sync(true);
    },
  };

  window.game = handle;
}

void boot();
