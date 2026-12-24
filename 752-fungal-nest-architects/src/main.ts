import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { NestAudio } from './audio';
import { ColonySimulation } from './simulation';
import { NestScene } from './scenes/NestScene';
import { NestUi } from './ui';
import type { CasteId, ToolMode } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (name: string) => any } })?.renderNodes;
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
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with fallback if font check fails
    }
  }

  const sim = new ColonySimulation();
  const audio = new NestAudio();
  void audio.init();

  const savedHigh = await loadState<number>('fungal_nest_high_score', 0);
  if (Number.isFinite(savedHigh) && savedHigh > 0) {
    sim.highScore = savedHigh;
  }

  const ui = new NestUi({
    onStart: () => {
      audio.unlockAndStartBgm();
      audio.playSfx('click');
      sim.start();
      ui.sync(sim, audio.isMuted());
    },
    onRetry: () => {
      audio.unlockAndStartBgm();
      audio.playSfx('click');
      sim.reset('playing');
      ui.sync(sim, audio.isMuted());
    },
    onContinueEndless: () => {
      audio.playSfx('click');
      sim.endlessMode = true;
      sim.screen = 'playing';
      ui.showToast('Endless Supercolony mode active! Expand freely.', 'good');
      ui.sync(sim, audio.isMuted());
    },
    onAllocateCaste: (caste: CasteId, delta: number) => {
      audio.unlockAndStartBgm();
      sim.allocateCaste(caste, delta);
      ui.sync(sim, audio.isMuted());
    },
    onSelectTool: (tool: ToolMode) => {
      audio.unlockAndStartBgm();
      audio.playSfx('click');
      sim.toolMode = tool;
      ui.sync(sim, audio.isMuted());
    },
    onToggleSpeed: () => {
      audio.playSfx('click');
      sim.simSpeed = sim.simSpeed === 1 ? 2 : 1;
      ui.sync(sim, audio.isMuted());
    },
    onToggleMute: () => {
      const muted = audio.toggleMute();
      ui.setMutedLabel(muted);
    },
    onCloseInspector: () => {
      sim.selectedChamberId = null;
      ui.sync(sim, audio.isMuted());
    },
    onDigShaftForSelected: () => {
      if (sim.selectedChamberId) {
        sim.digAirShaftForChamber(sim.selectedChamberId);
        ui.sync(sim, audio.isMuted());
      }
    },
  });

  // Keyboard shortcuts for desktop ergonomics
  window.addEventListener('keydown', (e) => {
    if (sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      audio.unlockAndStartBgm();
      sim.start();
      ui.sync(sim, audio.isMuted());
      return;
    }
    if (sim.screen !== 'playing') return;
    if (e.key === '1') sim.toolMode = 'inspect';
    else if (e.key === '2') sim.toolMode = 'shaft';
    else if (e.key === '3') sim.toolMode = 'garden';
    else if (e.key === '4') sim.toolMode = 'waste';
    else if (e.key === 'Escape') {
      sim.toolMode = 'inspect';
      sim.selectedChamberId = null;
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
    }
    ui.sync(sim, audio.isMuted());
  });

  const nestScene = new NestScene();
  nestScene.sim = sim;
  nestScene.audio = audio;
  nestScene.ui = ui;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#f4e2c7',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [nestScene],
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // Auto-save high score cleanly
  registerAutoSave(
    () => {
      const score = sim.getScore();
      if (score > sim.highScore) sim.highScore = score;
      return { fungal_nest_high_score: sim.highScore };
    },
    { intervalMs: 12000 },
  );

  let paused = false;
  const buildStateProxy = () => {
    const snap = sim.getSnapshot();
    const brood = sim.chambers.find((c) => c.type === 'brood');
    return {
      screen: snap.screen,
      score: snap.score,
      lives: sim.chambers.filter((c) => c.type === 'garden' && c.fungus > 0).length,
      player: { x: brood?.x ?? 700, y: brood?.y ?? 348 },
      ants: snap.totalAnts,
      biomass: snap.biomass,
      avgCo2: snap.avgCo2,
      maxMold: snap.maxMold,
      thrivingGardens: snap.thrivingGardens,
      chambers: sim.chambers.length,
      shafts: sim.shafts.length,
      castes: snap.castes,
    };
  };

  window.game = {
    get state() {
      return buildStateProxy();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      ui.sync(sim, audio.isMuted());
      if (sim.getScore() > sim.highScore) {
        sim.highScore = sim.getScore();
        void saveState('fungal_nest_high_score', sim.highScore);
      }
    },
    pause() {
      paused = true;
      game.loop.sleep();
    },
    resume() {
      if (!paused) return;
      paused = false;
      game.loop.wake();
    },
    start() {
      sim.start();
      ui.sync(sim, audio.isMuted());
    },
    allocateCaste(caste: CasteId, delta: number) {
      const ok = sim.allocateCaste(caste, delta);
      ui.sync(sim, audio.isMuted());
      return ok;
    },
    digAirShaft(chamberId?: string) {
      const targetId =
        chamberId ??
        sim.chambers.find((c) => c.type === 'garden' && !c.hasShaft)?.id ??
        sim.chambers[0]?.id;
      if (!targetId) return false;
      const ok = sim.digAirShaftForChamber(targetId);
      ui.sync(sim, audio.isMuted());
      return ok;
    },
    digChamber(type: 'garden' | 'waste', x: number, y: number) {
      const ok = sim.digChamber(type, x, y);
      ui.sync(sim, audio.isMuted());
      return ok;
    },
  };

  ui.sync(sim, audio.isMuted());
}

void bootstrap();
