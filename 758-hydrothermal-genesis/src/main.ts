import Phaser from 'phaser';
import { SoundController } from './audio';
import { HudController } from './hud';
import { AbyssScene } from './scenes/AbyssScene';
import { HydrothermalSim } from './sim';
import type { FlowFocus, GameHandle } from './types';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback font if font readiness rejects
    }
  }

  const sim = new HydrothermalSim();
  const soundCtrl = new SoundController();
  void soundCtrl.preload();

  const startExperiment = () => {
    soundCtrl.unlockAndStartBgm();
    sim.startNewExperiment();
    hud.sync(sim);
  };

  const hud = new HudController({
    onStart: startExperiment,
    onRestart: startExperiment,
    onContinue: () => {
      soundCtrl.unlockAndStartBgm();
      sim.continueEndless();
      hud.sync(sim);
    },
    onToggleMute: () => soundCtrl.toggleMute(),
    onAdjustAlkaline: (delta) => {
      soundCtrl.unlockAndStartBgm();
      sim.adjustAlkaline(delta);
    },
    onAdjustSeawater: (delta) => {
      soundCtrl.unlockAndStartBgm();
      sim.adjustSeawater(delta);
    },
    onCycleFocus: () => {
      soundCtrl.unlockAndStartBgm();
      sim.cycleFocus();
    },
    onHarden: () => {
      soundCtrl.unlockAndStartBgm();
      sim.hardenMembrane();
    },
  });
  hud.setMutedVisual(soundCtrl.isMuted());

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#050a1c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [AbyssScene],
  };

  const game = new Phaser.Game(config);
  game.scene.start('AbyssScene', {
    sim,
    soundCtrl,
    hud,
    onReady: () => {
      hud.setReady();
      hud.sync(sim);
    },
  });

  // WebGL context loss resilience
  game.events.once('ready', () => {
    game.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (sim.screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      startExperiment();
      return;
    }
    if (sim.screen !== 'playing') return;

    switch (e.code) {
      case 'KeyA':
      case 'ArrowLeft':
        soundCtrl.unlockAndStartBgm();
        sim.adjustAlkaline(-0.1);
        break;
      case 'KeyD':
      case 'ArrowRight':
        soundCtrl.unlockAndStartBgm();
        sim.adjustAlkaline(0.1);
        break;
      case 'KeyQ':
        soundCtrl.unlockAndStartBgm();
        sim.adjustSeawater(-0.1);
        break;
      case 'KeyE':
        soundCtrl.unlockAndStartBgm();
        sim.adjustSeawater(0.1);
        break;
      case 'KeyW':
      case 'Digit3':
        soundCtrl.unlockAndStartBgm();
        sim.cycleFocus();
        break;
      case 'Space':
        e.preventDefault();
        soundCtrl.unlockAndStartBgm();
        sim.hardenMembrane();
        break;
      case 'KeyM':
        hud.setMutedVisual(soundCtrl.toggleMute());
        break;
      case 'KeyR':
        startExperiment();
        break;
    }
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      return {
        screen: sim.screen,
        score: sim.score,
        lives: Math.ceil(sim.integrity / 25),
        atp: Math.floor(sim.atp),
        deltaPh: Number(sim.deltaPh.toFixed(2)),
        integrity: Math.round(sim.integrity),
        replications: sim.replications,
        milestonesDone: sim.milestonesDoneCount,
        hardened: sim.hardenTimer > 0,
        sulfurPhase: sim.sulfur.phase,
        endlessMode: sim.endlessMode,
        player: {
          alkalineValve: sim.alkalineValve,
          seawaterValve: sim.seawaterValve,
          flowFocus: sim.flowFocus,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const stepDt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(stepDt);
      }
      hud.sync(sim);
    },
    pause() {
      game.scene.pause('AbyssScene');
    },
    resume() {
      game.scene.resume('AbyssScene');
    },
    startGame: startExperiment,
    restartGame: startExperiment,
    setValves(alkaline: number, seawater: number, focus?: FlowFocus) {
      sim.setValves(alkaline, seawater, focus);
      hud.sync(sim);
    },
    hardenMembrane() {
      const ok = sim.hardenMembrane();
      hud.sync(sim);
      return ok;
    },
    triggerSulfurNow() {
      sim.triggerSulfurNow();
    },
  };

  window.game = handle;
}

void bootstrap();
