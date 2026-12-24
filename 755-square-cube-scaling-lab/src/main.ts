import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import { LabHud } from './hud';
import { LabScene } from './scenes/LabScene';
import type { DiscoveryId, OrganismId, SavedLabData } from './types';

const SAVE_KEY = 'square_cube_lab_v1';

async function bootstrap(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed cleanly if fonts API is unavailable
  }

  const saved = await loadState<SavedLabData>(SAVE_KEY, {
    discoveries: [],
    bestScore: 0,
  });

  const audio = new LabAudio();
  void audio.preload();

  const labScene = new LabScene();

  const hud = new LabHud({
    onStart: () => {
      labScene.startGame();
      hud.setTitleVisible(false);
    },
    onSelectOrganism: (id: OrganismId) => {
      audio.unlockAndStartBgm();
      labScene.selectOrganism(id);
    },
    onScaleLogChange: (logVal: number) => {
      audio.unlockAndStartBgm();
      labScene.setScaleLog(logVal);
    },
    onDropTest: () => {
      audio.unlockAndStartBgm();
      labScene.triggerDrop();
    },
    onToggleRain: () => {
      audio.unlockAndStartBgm();
      labScene.toggleRain();
    },
    onToggleBarrier: () => {
      audio.unlockAndStartBgm();
      labScene.toggleBarrier();
    },
    onSnapBaseline: () => {
      audio.unlockAndStartBgm();
      labScene.snapToBaseline();
    },
    onToggleMute: () => {
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      hud.setMuted(muted);
    },
    onReset: () => {
      audio.unlockAndStartBgm();
      labScene.resetLab();
      void saveState<SavedLabData>(SAVE_KEY, { discoveries: [], bestScore: saved.bestScore });
    },
  });

  hud.setMuted(audio.isMuted());

  labScene.configure(
    audio,
    {
      onStateChange: (snapshot, extras) => {
        hud.update(snapshot, extras);
        syncWindowHandle();
      },
      onDiscoveryUnlocked: (_id: DiscoveryId, title: string, points: number) => {
        hud.showToast(`Lab Discovery (+${points})`, title);
        const nextBest = Math.max(saved.bestScore, labScene.score);
        saved.bestScore = nextBest;
        void saveState<SavedLabData>(SAVE_KEY, {
          discoveries: [...labScene.discoveries],
          bestScore: nextBest,
        });
      },
    },
    saved.discoveries,
  );

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b1224',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [labScene],
  });

  // Allow Enter / Space to dismiss title overlay cleanly
  window.addEventListener('keydown', (e) => {
    if (labScene.screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      labScene.startGame();
      hud.setTitleVisible(false);
    }
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  function syncWindowHandle(): void {
    if (!window.game) return;
    window.game.state = {
      screen: labScene.screen,
      score: labScene.score,
      lives: 1,
      organism: labScene.organismId,
      sizeMeters: labScene.sizeMeters,
      rainActive: labScene.rainActive,
      barrierActive: labScene.barrierActive,
      trappedInWater: labScene.trappedInWater,
      dropping: labScene.dropping,
      discoveries: [...labScene.discoveries],
      player: {
        x: labScene.orgX,
        y: labScene.orgY,
        vx: labScene.orgVx,
        vy: labScene.orgVy,
      },
      physics: labScene.physicsSnapshot,
    };
  }

  window.game = {
    state: {
      screen: labScene.screen,
      score: labScene.score,
      lives: 1,
      organism: labScene.organismId,
      sizeMeters: labScene.sizeMeters,
      rainActive: labScene.rainActive,
      barrierActive: labScene.barrierActive,
      trappedInWater: labScene.trappedInWater,
      dropping: labScene.dropping,
      discoveries: [...labScene.discoveries],
      player: { x: labScene.orgX, y: labScene.orgY, vx: 0, vy: 0 },
      physics: labScene.physicsSnapshot,
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        labScene.stepSimulation(dt);
      }
      syncWindowHandle();
    },
    pause(): void {
      game.scene.pause('LabScene');
    },
    resume(): void {
      game.scene.resume('LabScene');
    },
    startGame(): void {
      labScene.startGame();
      hud.setTitleVisible(false);
      syncWindowHandle();
    },
    selectOrganism(id: OrganismId): void {
      labScene.selectOrganism(id);
      syncWindowHandle();
    },
    setScaleMeters(meters: number): void {
      labScene.setScaleMeters(meters);
      syncWindowHandle();
    },
    triggerDrop(): void {
      labScene.triggerDrop();
      syncWindowHandle();
    },
    toggleRain(force?: boolean): void {
      labScene.toggleRain(force);
      syncWindowHandle();
    },
    toggleBarrier(force?: boolean): void {
      labScene.toggleBarrier(force);
      syncWindowHandle();
    },
  };
}

void bootstrap();
