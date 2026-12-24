import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio';
import { HudController } from './hud';
import { FirewallScene } from './scenes/FirewallScene';
import type { UpgradeId } from './types';

interface SavedRecords {
  highScore: number;
  bestRound: number;
}

const DEFAULT_RECORDS: SavedRecords = { highScore: 0, bestRound: 0 };

async function boot(): Promise<void> {
  // Ensure offline @font-face typography is loaded before canvas text renders
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const rawSaved = await loadState<Partial<SavedRecords>>(
    'doomscroll_firewall_records',
    DEFAULT_RECORDS,
  );
  const records: SavedRecords = {
    highScore: Number.isFinite(rawSaved?.highScore) ? Number(rawSaved.highScore) : 0,
    bestRound: Number.isFinite(rawSaved?.bestRound) ? Number(rawSaved.bestRound) : 0,
  };

  const soundEngine = new SoundEngine();
  soundEngine.preload().catch(() => {});

  const hud = new HudController();
  hud.setMuted(soundEngine.isMuted());

  const scene = new FirewallScene();
  scene.configure(
    soundEngine,
    {
      onReady: () => {
        hud.setReady(records.highScore, records.bestRound);
      },
      onScreenChange: (screen, stats) => {
        hud.setScreen(screen, stats);
      },
      onStatsChange: (stats) => {
        hud.updateStats(stats);
      },
      onSaveRecords: (highScore, bestRound) => {
        records.highScore = highScore;
        records.bestRound = bestRound;
        saveState('doomscroll_firewall_records', records).catch(() => {});
      },
    },
    records,
  );

  hud.on('start', () => scene.startNewRun());
  hud.on('retry', () => scene.startNewRun());
  hud.on('accept', () => scene.acceptLeadCard());
  hud.on('block', () => scene.blockLeadCard());
  hud.on('shield', () => scene.triggerFrictionShield());
  hud.on('selectUpgrade', (id: UpgradeId) => scene.chooseUpgrade(id));
  hud.on('toggleMute', () => {
    const muted = soundEngine.toggleMute();
    hud.setMuted(muted);
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0b1020',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'high-performance',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        scene.pauseSim();
      });
      canvas.addEventListener('webglcontextrestored', () => {
        scene.resumeSim();
      });
    }
  });

  // Auto-save records on tab close / periodic tick
  registerAutoSave(() => ({ doomscroll_firewall_records: records }), {
    intervalMs: 15000,
  });

  // Expose deterministic window.game handle for testing & inspection
  window.game = {
    get state() {
      return scene.getGameStateSnapshot();
    },
    sim(seconds: number) {
      scene.sim(seconds);
    },
    pause() {
      scene.pauseSim();
    },
    resume() {
      scene.resumeSim();
    },
    start() {
      scene.startNewRun();
    },
    acceptLead() {
      return scene.acceptLeadCard();
    },
    blockLead() {
      return scene.blockLeadCard();
    },
    triggerShield() {
      return scene.triggerFrictionShield();
    },
    chooseUpgrade(id: UpgradeId) {
      scene.chooseUpgrade(id);
    },
  };
}

boot().catch((err) => {
  console.error('Failed to boot Doomscroll Firewall:', err);
});
