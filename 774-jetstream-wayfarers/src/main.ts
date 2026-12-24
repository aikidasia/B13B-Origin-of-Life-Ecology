import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { MigrationScene } from './scenes/MigrationScene';
import { SoundEngine } from './sound';
import { UIController } from './ui';
import type { SaveData, SpeciesId } from './types';

const SAVE_KEY = 'jetstream_wayfarers_save_v1';
const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScoreTern: 0,
  bestScoreMonarch: 0,
  completedTern: false,
  completedMonarch: false,
};

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const rawSave = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  const saveData: SaveData = {
    schemaVersion: 1,
    bestScoreTern: Number.isFinite(rawSave?.bestScoreTern) ? Number(rawSave.bestScoreTern) : 0,
    bestScoreMonarch: Number.isFinite(rawSave?.bestScoreMonarch)
      ? Number(rawSave.bestScoreMonarch)
      : 0,
    completedTern: Boolean(rawSave?.completedTern),
    completedMonarch: Boolean(rawSave?.completedMonarch),
  };

  const sound = new SoundEngine();
  void sound.preload();

  let modalAction: 'next' | 'retry' | 'menu' = 'menu';
  const scene = new MigrationScene();

  const ui = new UIController({
    onStartCampaign: (species: SpeciesId) => {
      ui.showHud();
      scene.startCampaign(species);
    },
    onSplitFlock: () => {
      scene.triggerSplitFlock();
    },
    onSendScout: () => {
      scene.triggerSendScout();
    },
    onToggleMute: () => sound.toggleMute(),
    onOpenMenu: () => {
      sound.playClick();
      scene.returnToTitle();
      ui.updateSaveBadges(saveData);
      ui.showTitle();
    },
    onModalPrimary: () => {
      ui.hideModal();
      if (modalAction === 'next') {
        scene.startNextLeg();
      } else if (modalAction === 'retry') {
        scene.retryCurrentLeg();
      } else {
        scene.returnToTitle();
        ui.updateSaveBadges(saveData);
        ui.showTitle();
      }
    },
    onModalSecondary: () => {
      sound.playClick();
      ui.hideModal();
      scene.returnToTitle();
      ui.updateSaveBadges(saveData);
      ui.showTitle();
    },
  });

  ui.setMutedVisual(sound.isMuted());
  ui.updateSaveBadges(saveData);

  const persistProgress = async (species: SpeciesId, score: number, completed: boolean) => {
    if (species === 'tern') {
      saveData.bestScoreTern = Math.max(saveData.bestScoreTern, score);
      if (completed) saveData.completedTern = true;
    } else {
      saveData.bestScoreMonarch = Math.max(saveData.bestScoreMonarch, score);
      if (completed) saveData.completedMonarch = true;
    }
    ui.updateSaveBadges(saveData);
    await saveState(SAVE_KEY, saveData);
  };

  scene.configure(sound, {
    onHudUpdate: (hud) => ui.updateHud(hud),
    onLegComplete: (summary) => {
      void persistProgress(summary.species, summary.score, summary.isFinalLeg);
      if (summary.isFinalLeg) {
        modalAction = 'menu';
        ui.showModal({
          kicker: summary.species === 'tern' ? '70,000 KM COMPLETE' : '4 GENERATIONS COMPLETE',
          title: 'Migration Triumph',
          body: `Your ${summary.species === 'tern' ? 'Arctic Tern flock' : 'Monarch Super Generation'} reached ${summary.goalName} and completed the full seasonal cycle!`,
          stats: [
            { value: `${summary.distanceKm.toLocaleString()} km`, label: 'Final Leg' },
            { value: `${summary.fatPct}%`, label: 'Fat Left' },
            { value: summary.score.toLocaleString(), label: 'Final Score' },
          ],
          primaryLabel: 'Campaign Select',
          secondaryLabel: 'Replay',
          isFailure: false,
        });
      } else {
        modalAction = 'next';
        ui.showModal({
          kicker: summary.species === 'tern' ? 'Leg Complete' : 'Generation Complete',
          title: summary.goalName,
          body: `Reached ${summary.goalName} with ${summary.fatPct}% fat reserves and ${summary.flockSize} flock members ready for the next leg.`,
          stats: [
            { value: `${summary.distanceKm.toLocaleString()} km`, label: 'Flown' },
            { value: `${summary.fatPct}%`, label: 'Fat Left' },
            { value: `${summary.flockSize}`, label: 'Flock Size' },
          ],
          primaryLabel: summary.species === 'tern' ? 'Next Leg' : 'Next Generation',
          secondaryLabel: 'Campaigns',
          isFailure: false,
        });
      }
    },
    onGameOver: (summary) => {
      void persistProgress(summary.species, summary.score, false);
      modalAction = 'retry';
      ui.showModal({
        kicker: 'Migration Halted',
        title: 'Flock Stranded',
        body: summary.reason,
        stats: [
          { value: `${summary.distanceFlownKm.toLocaleString()} km`, label: 'Flown' },
          { value: `${summary.fatPct}%`, label: 'Fat Left' },
          { value: `${summary.flockSize}`, label: 'Flock Size' },
        ],
        primaryLabel: 'Retry Leg',
        secondaryLabel: 'Campaigns',
        isFailure: true,
      });
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#061120',
    antialias: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    scene: [scene],
  });

  // WebGL context loss resilience
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    scene.setPaused(true);
  });
  game.canvas?.addEventListener('webglcontextrestored', () => {
    scene.setPaused(false);
  });

  // Expose deterministic handle for automated playtesting & inspection
  window.game = {
    get state() {
      return scene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startCampaign(species: SpeciesId) {
      ui.showHud();
      scene.startCampaign(species);
    },
  };
}

void bootstrap();
