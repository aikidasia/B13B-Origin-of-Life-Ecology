import Phaser from 'phaser';
import { BiosphereSim } from './simulation';
import { AudioController } from './audio';
import { TerrariumScene } from './scenes/TerrariumScene';
import { HudController } from './ui/HudController';
import type { ControlSettings, GameHandle } from './types';

async function bootstrap(): Promise<void> {
  // Wait for local offline OFL fonts before rendering canvas/HUD text
  try {
    await document.fonts.ready;
  } catch {
    // Proceed gracefully if fonts API rejects
  }

  const sim = new BiosphereSim();
  const audio = new AudioController();
  void audio.preload();

  const hud = new HudController(sim, audio);
  const scene = new TerrariumScene();
  scene.bindSystems(sim, audio);

  const container = document.getElementById('game-container')!;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#e6dcc7',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // First-gesture audio unlock anywhere
  const unlockOnce = () => {
    audio.unlockAndStartBgm();
  };
  window.addEventListener('pointerdown', unlockOnce, { once: true });
  window.addEventListener('keydown', unlockOnce, { once: true });

  // Keyboard shortcuts for snappy desktop play
  window.addEventListener('keydown', (e) => {
    if (sim.state.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      audio.unlockAndStartBgm();
      audio.playSfx('click');
      sim.start();
      return;
    }
    if (sim.state.screen !== 'playing') return;

    if (e.code === 'Space') {
      e.preventDefault();
      sim.setSpeed(sim.state.speed === 0 ? 1 : 0);
    } else if (e.key === '1') {
      sim.setSpeed(1);
    } else if (e.key === '2') {
      sim.setSpeed(2);
    } else if (e.key === '3' || e.key === '4') {
      sim.setSpeed(4);
    } else if (e.key === 'g' || e.key === 'G') {
      sim.nudgeGrazers();
    } else if (e.key === 'm' || e.key === 'M') {
      audio.toggleMute();
      hud.updateMuteIcon();
    }
  });

  // Expose deterministic window.game handle for playtesting & debugging
  const handle: GameHandle = {
    get state() {
      const s = sim.state;
      return {
        screen: s.screen,
        score: s.day,
        lives: s.screen === 'gameover' ? 0 : 1,
        day: s.day,
        o2: Math.round(s.o2 * 10) / 10,
        co2: Math.round(s.co2 * 10) / 10,
        n2: Math.round(s.n2 * 10) / 10,
        producers: Math.round(s.producers * 10) / 10,
        algae: Math.round(s.algae * 10) / 10,
        microbes: Math.round(s.microbes * 10) / 10,
        moisture: Math.round(s.moisture * 10) / 10,
        speed: s.speed,
        hasLeak: s.fracture !== null,
        leaksPatched: s.leaksPatched,
        stabilisations: s.stabilisations,
        player: {
          light: s.controls.light,
          condensation: s.controls.condensation,
          grazePace: s.controls.grazePace,
        },
      };
    },
    sim(seconds: number) {
      sim.step(seconds, true);
      hud.render(sim.state, true);
    },
    pause() {
      sim.setSpeed(0);
    },
    resume() {
      if (sim.state.speed === 0) sim.setSpeed(1);
    },
    start() {
      sim.start();
    },
    restart() {
      sim.reset('playing');
    },
    setControl(key: keyof ControlSettings, value: number) {
      sim.setControl(key, value);
    },
    nudgeGrazers() {
      sim.nudgeGrazers();
    },
    patchLeak() {
      return sim.patchLeak();
    },
    spawnTestLeak() {
      sim.spawnFracture();
    },
  };

  window.game = handle;
}

void bootstrap();
