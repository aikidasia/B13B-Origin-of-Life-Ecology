import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { ReefAudio } from './audio';
import { ReefHudController } from './hud';
import { ReefScene } from './scenes/ReefScene';
import { ReefSimulation } from './simulation';

const HIGH_SCORE_KEY = 'reef_symbiosis_high_score';

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts to register before rendering
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
    ]);
  }

  const sim = new ReefSimulation();
  const audio = new ReefAudio();
  void audio.preload();

  const savedBest = await loadState<number>(HIGH_SCORE_KEY, 0);
  if (Number.isFinite(savedBest) && savedBest > 0) {
    sim.setHighScore(savedBest);
  }

  const syncWindowState = () => {
    const snap = sim.getSnapshot();
    const mappedScreen =
      snap.screen === 'victory'
        ? 'gameover'
        : snap.screen === 'paused'
          ? 'playing'
          : snap.screen;

    if (window.game) {
      window.game.state.screen = mappedScreen;
      window.game.state.score = snap.score;
      window.game.state.lives = Math.max(0, Math.round(snap.reefHealth));
      window.game.state.reefHealth = Math.round(snap.reefHealth);
      window.game.state.tempAnomaly = Number(snap.tempAnomaly.toFixed(2));
      window.game.state.oceanPh = Number(snap.oceanPh.toFixed(2));
      window.game.state.macroalgae = Math.round(snap.avgMacroalgae);
      window.game.state.energy = Math.round(snap.energy);
      window.game.state.phase = snap.phase;
      window.game.state.timeRemaining = Math.round(snap.timeRemaining);
      window.game.state.parrotfishCount = snap.parrotfishCount;
      window.game.state.debrisCount = snap.debrisCount;
      window.game.state.rawScreen = snap.screen;
    }
  };

  let hud!: ReefHudController;

  const startOrRestart = () => {
    audio.unlockAndStartBgm();
    audio.playSfx('click');
    sim.start();
    hud.render(sim.getSnapshot());
    syncWindowState();
  };

  hud = new ReefHudController({
    onStart: startOrRestart,
    onResume: () => {
      audio.playSfx('click');
      if (sim.screen === 'paused') {
        sim.screen = 'playing';
        hud.render(sim.getSnapshot());
        syncWindowState();
      }
    },
    onRestart: startOrRestart,
    onPause: () => {
      audio.playSfx('click');
      if (sim.screen === 'playing') {
        sim.screen = 'paused';
      } else if (sim.screen === 'paused') {
        sim.screen = 'playing';
      }
      hud.render(sim.getSnapshot());
      syncWindowState();
    },
    onToggleMute: () => {
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      hud.setMuted(muted);
    },
    onCool: () => {
      audio.unlockAndStartBgm();
      if (sim.useCool()) {
        hud.render(sim.getSnapshot());
        syncWindowState();
      }
    },
    onCarbonate: () => {
      audio.unlockAndStartBgm();
      if (sim.useCarbonate()) {
        hud.render(sim.getSnapshot());
        syncWindowState();
      }
    },
    onDeployFish: () => {
      audio.unlockAndStartBgm();
      if (sim.deployParrotfish()) {
        hud.render(sim.getSnapshot());
        syncWindowState();
      }
    },
  });

  hud.setMuted(audio.isMuted());

  const reefScene = new ReefScene();
  reefScene.bindExternal(
    sim,
    audio,
    () => {
      // Scene created & ready
      sim.events.on('phaseChanged', (_phase, banner, isDanger) => {
        hud.showBanner(banner, isDanger ? 'danger' : 'info');
      });
      sim.events.on('banner', (text, tone) => {
        hud.showBanner(text, tone);
      });
      sim.events.on('gameEnded', () => {
        const snap = sim.getSnapshot();
        void saveState(HIGH_SCORE_KEY, snap.highScore);
        hud.render(snap);
        syncWindowState();
      });

      hud.setReady();
      hud.render(sim.getSnapshot());
      syncWindowState();
    },
    () => {
      hud.render(sim.getSnapshot());
      syncWindowState();
    },
  );

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: '#062a3a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      maxTextures: 1,
    },
    scene: [reefScene],
  });

  // Guard against WebGL context loss
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.key === '1') {
      audio.unlockAndStartBgm();
      sim.useCool();
      hud.render(sim.getSnapshot());
      syncWindowState();
    } else if (e.key === '2') {
      audio.unlockAndStartBgm();
      sim.useCarbonate();
      hud.render(sim.getSnapshot());
      syncWindowState();
    } else if (e.key === '3') {
      audio.unlockAndStartBgm();
      sim.deployParrotfish();
      hud.render(sim.getSnapshot());
      syncWindowState();
    } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      if (sim.screen === 'playing') {
        sim.screen = 'paused';
        hud.render(sim.getSnapshot());
        syncWindowState();
      } else if (sim.screen === 'paused') {
        sim.screen = 'playing';
        hud.render(sim.getSnapshot());
        syncWindowState();
      }
    } else if (e.key === 'm' || e.key === 'M') {
      audio.unlockAndStartBgm();
      hud.setMuted(audio.toggleMute());
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (sim.screen === 'title' && !document.getElementById('btn-start')?.hasAttribute('disabled')) {
        e.preventDefault();
        startOrRestart();
      }
    }
  });

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 88,
      reefHealth: 88,
      tempAnomaly: 0.45,
      oceanPh: 8.12,
      macroalgae: 10,
      energy: 65,
      phase: 1,
      timeRemaining: 120,
      parrotfishCount: 2,
      debrisCount: 0,
      player: { x: 640, y: 360 },
    },
    sim(seconds: number) {
      reefScene.stepDeterministic(seconds);
    },
    pause() {
      if (sim.screen === 'playing') {
        sim.screen = 'paused';
        hud.render(sim.getSnapshot());
        syncWindowState();
      }
    },
    resume() {
      if (sim.screen === 'paused') {
        sim.screen = 'playing';
        hud.render(sim.getSnapshot());
        syncWindowState();
      }
    },
    startGame() {
      startOrRestart();
    },
    useCool() {
      const ok = sim.useCool();
      hud.render(sim.getSnapshot());
      syncWindowState();
      return ok;
    },
    useCarbonate() {
      const ok = sim.useCarbonate();
      hud.render(sim.getSnapshot());
      syncWindowState();
      return ok;
    },
    deployParrotfish() {
      const ok = sim.deployParrotfish();
      hud.render(sim.getSnapshot());
      syncWindowState();
      return ok;
    },
    clearFirstDebris() {
      const ok = sim.clearFirstDebris();
      hud.render(sim.getSnapshot());
      syncWindowState();
      return ok;
    },
  };
}

void boot();
