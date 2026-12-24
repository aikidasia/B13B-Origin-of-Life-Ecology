import Phaser from 'phaser';
import { GameAudio } from './audio';
import { ReefScene } from './scenes/ReefScene';
import { bindAutoSave, loadProgression, persistProgression } from './storage';
import { UIController } from './ui';
import { SaveData } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function bootstrap(): Promise<void> {
  // Wait for offline Chakra Petch font before rendering canvas/HUD
  try {
    await document.fonts.ready;
  } catch {
    // Proceed cleanly
  }

  const audio = new GameAudio();
  void audio.preload();

  let save: SaveData = await loadProgression();
  const ui = new UIController(save);
  ui.setMuted(audio.isMuted());

  const reefScene = new ReefScene();
  reefScene.configure(audio, save);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#06212a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [reefScene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Auto-save lifecycle
  bindAutoSave(() => save);

  // Wire UI -> Scene & Audio
  const openLab = () => {
    audio.unlockAndStartBgm();
    reefScene.syncSave(save);
    reefScene.setModeScreen('lab');
    ui.updateSave(save);
    ui.setScreen('lab');
  };

  const startDive = () => {
    audio.unlockAndStartBgm();
    reefScene.syncSave(save);
    ui.setScreen('playing');
    reefScene.startNewDive();
  };

  ui.on('enterLab', openLab);
  ui.on('startDive', startDive);
  ui.on('returnToLab', () => {
    // Bank any DNA earned mid-run if returning from pause/HUD
    if (reefScene.screen === 'playing' && reefScene.dnaRun > 0) {
      save.dnaBank += reefScene.dnaRun;
      save.highScore = Math.max(save.highScore, Math.floor(reefScene.score));
      save.bestTimeSec = Math.max(save.bestTimeSec, reefScene.survivalSec);
      save.bestEpochIndex = Math.max(save.bestEpochIndex, reefScene.epochIndex);
      reefScene.dnaRun = 0;
      void persistProgression(save);
    }
    openLab();
  });
  ui.on('continueEndless', () => {
    ui.setScreen('playing');
    reefScene.continueEndless();
  });
  ui.on('toggleMute', () => {
    const muted = audio.toggleMute();
    ui.setMuted(muted);
  });
  ui.on('triggerInk', () => reefScene.triggerInkCloud());
  ui.on('toggleTuck', (active) => reefScene.toggleShellTuck(active));
  ui.on('playClick', () => audio.play('ui_click', 0.65, 0.08));
  ui.on('playEvolve', () => audio.play('evolve', 0.78, 0.04));
  ui.on('saveChanged', (nextSave) => {
    save = nextSave;
    reefScene.syncSave(save);
    void persistProgression(save);
  });

  // Wire Scene -> UI & Storage
  reefScene.bus.on('hudUpdate', (snap) => ui.updateHud(snap));
  reefScene.bus.on('epochBanner', (kicker, title, sub) => ui.showEpochBanner(kicker, title, sub));
  reefScene.bus.on('dnaBanked', (amount, score, survivalSec, epochIndex) => {
    save.dnaBank += amount;
    save.highScore = Math.max(save.highScore, score);
    save.bestTimeSec = Math.max(save.bestTimeSec, survivalSec);
    save.bestEpochIndex = Math.max(save.bestEpochIndex, epochIndex);
    ui.updateSave(save);
    void persistProgression(save);
  });
  reefScene.bus.on('runEnded', (summary) => ui.showSummary(summary));

  // Expose typed window.game handle for deterministic playtesting
  window.game = {
    get state() {
      return reefScene.getDebugState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        reefScene.stepSimulation(dt);
      }
    },
    pause() {
      reefScene.setPaused(true);
    },
    resume() {
      reefScene.setPaused(false);
    },
    openLab,
    startDive,
  };
}

void bootstrap();
