import Phaser from 'phaser';
import { GameAudio } from './audio';
import { HudController } from './hud';
import { BiosphereScene } from './scenes/BiosphereScene';
import { BiosphereSimulation } from './simulation';
import type { GameHandle, ToolId } from './types';

async function boot(): Promise<void> {
  // Wait for offline OFL fonts before creating canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const audio = new GameAudio();
  void audio.preload();

  const sim = new BiosphereSimulation();
  const hud = new HudController(sim, audio);
  const scene = new BiosphereScene();
  scene.bindContext(
    sim,
    (sector) => hud.updateHoveredSector(sector),
    () => audio.unlockAndStartBgm()
  );

  const container = document.getElementById('game-container')!;

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    backgroundColor: '#06141e',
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
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Keyboard shortcuts: 1/2/3 tools, P pause, M mute, Enter/Space to start/restart
  window.addEventListener('keydown', (e) => {
    const snap = sim.getSnapshot();
    if (e.key === '1') {
      audio.unlockAndStartBgm();
      sim.selectTool('corridor');
    } else if (e.key === '2') {
      audio.unlockAndStartBgm();
      sim.selectTool('seeding');
    } else if (e.key === '3') {
      audio.unlockAndStartBgm();
      sim.selectTool('satellite');
    } else if (e.key === 'p' || e.key === 'P') {
      sim.togglePause();
    } else if (e.key === 'm' || e.key === 'M') {
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      const btnMute = document.getElementById('btn-mute');
      if (btnMute) {
        btnMute.textContent = muted ? '✕' : '♪';
        btnMute.style.opacity = muted ? '0.6' : '1';
      }
    } else if ((e.key === 'Enter' || e.key === ' ') && snap.screen !== 'playing') {
      e.preventDefault();
      audio.unlockAndStartBgm();
      audio.playSfx('click');
      sim.startGame();
    }
  });

  // Basic hardware gamepad polling for tool switching / start
  let lastGamepadButtons: boolean[] = [];
  const pollGamepad = () => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed && !lastGamepadButtons[idx]);
      if (pressed(0) || pressed(9)) {
        const snap = sim.getSnapshot();
        if (snap.screen !== 'playing') {
          audio.unlockAndStartBgm();
          sim.startGame();
        }
      }
      if (pressed(2)) sim.selectTool('corridor');
      if (pressed(1)) sim.selectTool('seeding');
      if (pressed(3)) sim.selectTool('satellite');
      lastGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    requestAnimationFrame(pollGamepad);
  };
  requestAnimationFrame(pollGamepad);

  // Register deterministic window.game handle for playtesting & debugging
  const handle: GameHandle = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    startGame() {
      sim.startGame();
    },
    restart() {
      sim.startGame();
    },
    selectTool(tool: ToolId) {
      sim.selectTool(tool);
    },
    triggerSatellite() {
      return sim.triggerSatellite();
    },
    applyToolAtSector(sectorId: number, tool?: ToolId) {
      return sim.applyToolAtSector(sectorId, tool);
    },
    getSectors() {
      return sim.sectors;
    },
  };

  window.game = handle;
}

void boot();
