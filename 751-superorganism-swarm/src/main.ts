import Phaser from 'phaser';
import { NEST_X, NEST_Y } from './config';
import { SwarmAudio } from './audio';
import { HudController } from './hud';
import { SwarmScene } from './scenes/SwarmScene';
import { SwarmSimulation } from './simulation';
import type { GameHandle } from './types';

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

function boot(): void {
  const audio = new SwarmAudio();
  void audio.init();

  let hud: HudController;
  let handle: GameHandle | null = null;
  const scene = new SwarmScene();

  const sim = new SwarmSimulation({
    onBridgeLock: () => audio.playBridge(),
    onPreyHit: () => audio.playHit(),
    onPreyDefeat: () => audio.playPreyDefeat(),
    onAcidFire: () => audio.playAcid(),
    onAntMillWarn: () => audio.playAntMillWarn(),
    onUpgrade: () => audio.playUpgrade(),
    onArmorSphere: () => audio.playSphere(),
    onToast: (msg) => hud?.showToast(msg),
    onScreenChange: () => {
      syncWindowGame();
      hud?.render(sim.getHudSnapshot());
    },
  });

  hud = new HudController({
    onStart: () => {
      audio.unlockAndStartBgm();
      audio.playClick();
      sim.startPlaying();
      hud.render(sim.getHudSnapshot());
      syncWindowGame();
    },
    onRestart: () => {
      audio.unlockAndStartBgm();
      audio.playClick();
      sim.reset('playing');
      scene.recenterOnNest();
      hud.render(sim.getHudSnapshot());
      syncWindowGame();
    },
    onContinueEndless: () => {
      audio.unlockAndStartBgm();
      audio.playUpgrade();
      sim.continueEndless();
      hud.render(sim.getHudSnapshot());
      syncWindowGame();
    },
    onParamChange: (partial) => {
      audio.unlockAndStartBgm();
      audio.playClick();
      sim.setParams(partial);
      hud.render(sim.getHudSnapshot());
      syncWindowGame();
    },
    onArmorSphere: () => {
      audio.unlockAndStartBgm();
      sim.triggerArmorSphere();
      hud.render(sim.getHudSnapshot());
      syncWindowGame();
    },
    onBuyUpgrade: (kind) => {
      audio.unlockAndStartBgm();
      sim.buyUpgrade(kind);
      hud.render(sim.getHudSnapshot());
      syncWindowGame();
    },
    onRecenter: () => {
      audio.playClick();
      scene.recenterOnNest();
    },
    onToggleMute: () => {
      audio.unlockAndStartBgm();
      return audio.toggleMute();
    },
  });

  hud.syncMuteLabel(audio.isMuted());

  function syncWindowGame(): void {
    if (!handle) return;
    handle.state.screen = sim.screen;
    handle.state.score = Math.round(sim.totalBiomassCollected + sim.preyDefeated * 50);
    handle.state.lives = sim.ants.length > 0 ? 1 : 0;
    handle.state.biomass = sim.biomass;
    handle.state.population = sim.ants.length;
    handle.state.nestLevel = sim.upgrades.nestLevel;
    handle.state.dominance = Math.round(sim.dominance);
    handle.state.antMillActive = sim.antMill !== null;
  }

  handle = {
    state: {
      screen: sim.screen,
      score: 0,
      lives: 1,
      biomass: sim.biomass,
      population: sim.ants.length,
      nestLevel: sim.upgrades.nestLevel,
      dominance: sim.dominance,
      antMillActive: false,
      player: { x: NEST_X, y: NEST_Y },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      syncWindowGame();
      hud.render(sim.getHudSnapshot());
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    start() {
      sim.startPlaying();
      syncWindowGame();
      hud.render(sim.getHudSnapshot());
    },
    restart() {
      sim.reset('playing');
      syncWindowGame();
      hud.render(sim.getHudSnapshot());
    },
    setParams(partial) {
      sim.setParams(partial);
      syncWindowGame();
      hud.render(sim.getHudSnapshot());
    },
    triggerArmorSphere() {
      const ok = sim.triggerArmorSphere();
      syncWindowGame();
      hud.render(sim.getHudSnapshot());
      return ok;
    },
    buyUpgrade(kind) {
      const ok = sim.buyUpgrade(kind);
      syncWindowGame();
      hud.render(sim.getHudSnapshot());
      return ok;
    },
  };

  window.game = handle;

  scene.bindSimulation(sim, () => {
    syncWindowGame();
    hud.render(sim.getHudSnapshot());
  });

  // Throttle HUD DOM updates to 10Hz for silky 60fps gameplay
  window.setInterval(() => {
    syncWindowGame();
    hud.render(sim.getHudSnapshot());
  }, 100);

  // Unlock WebAudio on first pointer gesture anywhere
  window.addEventListener(
    'pointerdown',
    () => {
      if (sim.screen === 'playing') {
        audio.unlockAndStartBgm();
      }
    },
    { passive: true }
  );

  // Handle WebGL context loss gracefully
  const container = document.getElementById('game-container')!;
  container.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    sim.paused = true;
  });
  container.addEventListener('webglcontextrestored', () => {
    sim.paused = false;
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0b1f18',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [scene],
  };

  new Phaser.Game(config);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
