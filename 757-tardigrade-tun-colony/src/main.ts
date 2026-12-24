import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio/SoundEngine';
import { ColonyScene } from './scenes/ColonyScene';
import { HudController } from './ui/HudController';
import type { SavedRecords } from './types';

const DEFAULT_RECORDS: SavedRecords = {
  schemaVersion: 1,
  bestCycles: 0,
  bestScore: 0,
};

async function waitForFonts(): Promise<void> {
  if (!document.fonts?.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise<void>((resolve) => setTimeout(resolve, 1200)),
  ]);
}

async function boot(): Promise<void> {
  await waitForFonts();

  const saved = await loadState<SavedRecords>('tardigrade_records', DEFAULT_RECORDS);
  let bestCycles = Number.isFinite(saved?.bestCycles) ? saved.bestCycles : 0;
  let bestScore = Number.isFinite(saved?.bestScore) ? saved.bestScore : 0;

  const sound = new SoundEngine();
  void sound.preload();

  const hud = new HudController();
  hud.setMuted(sound.isMuted());

  const scene = new ColonyScene();
  scene.configure(sound, bestCycles, bestScore);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#eef4f0',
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
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  scene.eventsBus.on('ready', () => {
    hud.setReady(bestCycles);
  });

  scene.eventsBus.on('hud', (snap) => {
    hud.render(snap);
  });

  scene.eventsBus.on('record', (cycles, score) => {
    const nextBestCycles = Math.max(bestCycles, cycles);
    const nextBestScore = Math.max(bestScore, score);
    if (nextBestCycles !== bestCycles || nextBestScore !== bestScore) {
      bestCycles = nextBestCycles;
      bestScore = nextBestScore;
      scene.updateBestRecords(bestCycles, bestScore);
      void saveState('tardigrade_records', {
        schemaVersion: 1,
        bestCycles,
        bestScore,
      });
    }
  });

  hud.on('action', (action) => {
    if (action === 'start' || action === 'restart') {
      scene.startNewGame();
    } else if (action === 'toggle-tun-all') {
      scene.toggleAllTun();
    } else if (action === 'hatch') {
      scene.hatchTardigrade();
    } else if (action === 'expand-moss') {
      scene.expandMoss();
    } else if (action === 'upgrade-dsup') {
      scene.upgradeDsup();
    } else if (action === 'toggle-mute') {
      hud.setMuted(sound.toggleMute());
    }
  });

  registerAutoSave(
    () => ({
      tardigrade_records: {
        schemaVersion: 1,
        bestCycles,
        bestScore,
      },
    }),
    { intervalMs: 15000 },
  );

  // Register deterministic window.game handle
  window.game = {
    get state() {
      return scene.getGameState();
    },
    sim(seconds: number) {
      scene.sim(seconds);
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    toggleAllTun() {
      scene.toggleAllTun();
    },
    startGame() {
      scene.startNewGame();
    },
    restartGame() {
      scene.startNewGame();
    },
  };
}

void boot();
