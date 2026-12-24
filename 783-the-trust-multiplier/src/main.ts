import Phaser from 'phaser';
import { GameAudio } from './audio';
import { GlobeScene } from './GlobeScene';
import { HudController } from './hud';
import { TrustSimulation } from './simulation';
import type { GameHandle, PillarType, RoundSummary } from './types';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const sim = new TrustSimulation();
  const audio = new GameAudio();
  const scene = new GlobeScene();

  // Preload audio buffers in background (playback unlocks on first gesture)
  void audio.preload();

  let phaserGame: Phaser.Game | null = null;
  let hud: HudController;

  const syncAll = () => {
    const snap = sim.getSnapshot();
    hud.render(snap);
    scene.syncState(snap);
    syncWindowHandle();
  };

  const handleStart = () => {
    if (sim.screen === 'playing') return;
    audio.unlockAndStartBgm();
    audio.play('trustUp');
    sim.reset('playing');
    syncAll();
  };

  const handleSelectRegion = (regionId: string) => {
    audio.unlockAndStartBgm();
    audio.play('click');
    sim.selectRegion(regionId);
    syncAll();
  };

  const handleInvest = (regionId: string, pillar: PillarType): boolean => {
    audio.unlockAndStartBgm();
    const ok = sim.invest(regionId, pillar);
    if (ok) {
      const rate = pillar === 'water' ? 1.0 : pillar === 'medicine' ? 1.12 : 1.25;
      audio.play('invest', rate);
      scene.triggerInvestFx(regionId, pillar);
      syncAll();
    }
    return ok;
  };

  const handleHoard = (): boolean => {
    audio.unlockAndStartBgm();
    const ok = sim.hoard();
    if (ok) {
      audio.play('hoard');
      scene.triggerHoardFx();
      syncAll();
    }
    return ok;
  };

  const handleCommitRound = (): RoundSummary | null => {
    audio.unlockAndStartBgm();
    const summary = sim.commitRound();
    if (!summary) return null;

    if (summary.newlyUnlockedMilestones.length > 0) {
      audio.play('ascend');
    } else if (summary.disasterPrevented) {
      audio.play('shield');
    } else if (summary.siphonLoss > 0) {
      audio.play('siphon');
    } else {
      audio.play('commit');
    }

    syncAll();
    scene.triggerRoundCommitFx(summary);
    hud.showRoundSummary(summary);
    return summary;
  };

  hud = new HudController({
    onStart: handleStart,
    onSelectRegion: handleSelectRegion,
    onInvest: handleInvest,
    onHoard: handleHoard,
    onCommitRound: handleCommitRound,
    onToggleMute: () => audio.toggleMute(),
    onPlayAgain: () => {
      audio.unlockAndStartBgm();
      audio.play('trustUp');
      sim.reset('playing');
      syncAll();
    },
  });

  hud.setMutedIcon(audio.isMuted());

  scene.bindCallbacks(
    (regionId) => handleSelectRegion(regionId),
    () => {
      syncAll();
    }
  );

  // Keyboard shortcuts for snappy desktop play
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hud.closeHelpIfOpen();
      return;
    }
    if (sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      handleStart();
      return;
    }
    if (sim.screen !== 'playing') return;

    const neighborIds = ['aquaria', 'verdantia', 'aurelia', 'borealis', 'helios'];
    const num = Number(e.key);
    if (num >= 1 && num <= 5) {
      handleSelectRegion(neighborIds[num - 1]);
      return;
    }

    const k = e.key.toLowerCase();
    if (k === 'w') handleInvest(sim.selectedRegionId, 'water');
    else if (k === 'm') handleInvest(sim.selectedRegionId, 'medicine');
    else if (k === 'e') handleInvest(sim.selectedRegionId, 'education');
    else if (k === 'h') handleHoard();
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCommitRound();
    }
  });

  // Expose typed window.game handle for deterministic verification & playtesting
  const handle: GameHandle = {
    state: {
      screen: sim.screen,
      score: sim.prosperity,
      lives: 3,
      round: sim.round,
      globalMultiplier: sim.globalMultiplier,
      globalTrust: sim.getGlobalTrust(),
      budget: sim.budget,
      ascensionCount: 0,
      player: { x: 0, y: 0, prosperity: sim.prosperity },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulationVisuals(dt);
      }
      syncWindowHandle();
    },
    pause() {
      if (phaserGame?.scene.isActive('GlobeScene')) {
        phaserGame.scene.pause('GlobeScene');
      }
    },
    resume() {
      if (phaserGame?.scene.isPaused('GlobeScene')) {
        phaserGame.scene.resume('GlobeScene');
      }
    },
    startNewGame() {
      handleStart();
    },
    invest(regionId: string, pillar: PillarType) {
      return handleInvest(regionId, pillar);
    },
    hoard() {
      return handleHoard();
    },
    commitRound() {
      return handleCommitRound();
    },
  };

  function syncWindowHandle(): void {
    handle.state.screen = sim.screen;
    handle.state.score = sim.prosperity;
    handle.state.round = sim.round;
    handle.state.globalMultiplier = sim.globalMultiplier;
    handle.state.globalTrust = sim.getGlobalTrust();
    handle.state.budget = sim.budget;
    handle.state.ascensionCount = sim.milestones.filter((m) => m.unlocked).length;
    handle.state.player = { x: 0, y: 0, prosperity: sim.prosperity };
  }

  window.game = handle;

  // Initialize Phaser 4 Game
  phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#070d24',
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

  // Graceful WebGL context loss handling
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame?.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
      });
    }
  });
}

void bootstrap();
