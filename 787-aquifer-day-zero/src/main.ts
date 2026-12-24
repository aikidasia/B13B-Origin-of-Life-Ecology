import Phaser from 'phaser';
import { AudioController } from './audio';
import { MapScene } from './scenes/MapScene';
import { WatershedSim } from './sim';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  // Ensure offline fonts are ready before Phaser renders canvas labels
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }

  const sim = new WatershedSim();
  const audio = new AudioController();
  void audio.init();

  const hud = new HudController(sim, audio);

  const btnStart = document.getElementById('btn-start') as HTMLButtonElement | null;
  if (btnStart) btnStart.disabled = true;

  const mapScene = new MapScene(sim, () => {
    if (btnStart) btnStart.disabled = false;
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0D3550',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [mapScene],
  });

  // Fallback unlock in case create fired before listener
  window.setTimeout(() => {
    if (btnStart && btnStart.disabled) btnStart.disabled = false;
  }, 500);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (sim.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      audio.unlockAndStartBgm();
      sim.start();
      return;
    }
    if (sim.screen !== 'playing') return;

    if (e.code === 'Space') {
      e.preventDefault();
      sim.togglePause();
    } else if (e.key === '1') {
      sim.setSpeed(1);
    } else if (e.key === '2') {
      sim.setSpeed(2);
    } else if (e.key === 'Escape') {
      sim.select(null);
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
      hud.updateMuteLabel();
    } else if (e.key.toLowerCase() === 'r' && sim.selection) {
      if (sim.selection.kind === 'pipe') {
        sim.repairPipe(sim.selection.id);
      } else {
        sim.repairDistrictMains(sim.selection.id);
      }
    }
  });

  // Expose deterministic debug/playtest handle on window.game
  const buildPublicState = () => {
    const snap = sim.getSnapshot();
    const mappedScreen = snap.screen === 'victory' ? 'gameover' : snap.screen;
    return {
      screen: mappedScreen,
      rawScreen: snap.screen,
      score: snap.score,
      lives: snap.districtsOnline,
      day: snap.day,
      budget: snap.budget,
      aquiferPct: snap.aquiferPct,
      reservoirPct: snap.reservoirPct,
      weather: snap.weather,
      districtsOnline: snap.districtsOnline,
      player: { x: 640, y: 360 },
    };
  };

  window.game = {
    get state() {
      return buildPublicState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
    },
    pause() {
      sim.setSpeed(0);
    },
    resume() {
      sim.setSpeed(1);
    },
    start() {
      sim.start();
    },
    restart() {
      sim.reset('playing');
    },
    selectNode(id: string | null) {
      sim.select(id ? { kind: 'node', id } : null);
    },
    getSnapshot() {
      return sim.getSnapshot();
    },
  };
}

void bootstrap();
