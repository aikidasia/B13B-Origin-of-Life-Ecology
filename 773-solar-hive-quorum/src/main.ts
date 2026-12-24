import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { RadarScene } from './scenes/RadarScene';
import type { GameHandle, HudSnapshot } from './types';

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
      f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font promise rejects
    }
  }

  const audio = new GameAudio();
  void audio.preload();

  const savedBest = await loadState<number>('solar_hive_quorum_best', 0);

  const radarScene = new RadarScene();
  radarScene.bindAudio(audio);
  radarScene.setBestScore(savedBest);

  // DOM references
  const hudEl = document.getElementById('hud')!;
  const overlayTitle = document.getElementById('overlay-title')!;
  const overlayRound = document.getElementById('overlay-round')!;
  const overlayEnd = document.getElementById('overlay-end')!;

  const hudRound = document.getElementById('hud-round')!;
  const hudDusk = document.getElementById('hud-dusk')!;
  const hudQuorum = document.getElementById('hud-quorum')!;
  const hudSwarm = document.getElementById('hud-swarm')!;
  const hudScore = document.getElementById('hud-score')!;
  const phaseBanner = document.getElementById('phase-banner')!;
  const telemetryText = document.getElementById('telemetry-text')!;

  const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  const btnNextRound = document.getElementById('btn-next-round') as HTMLButtonElement;
  const btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  const btnPolarize = document.getElementById('btn-polarize') as HTMLButtonElement;
  const polarizeCd = document.getElementById('polarize-cd')!;
  const titleBest = document.getElementById('title-best')!;

  const roundSite = document.getElementById('round-site')!;
  const roundBonus = document.getElementById('round-bonus')!;
  const endEyebrow = document.getElementById('end-eyebrow')!;
  const endTitle = document.getElementById('end-title')!;
  const endDesc = document.getElementById('end-desc')!;
  const endScore = document.getElementById('end-score')!;
  const endBest = document.getElementById('end-best')!;

  titleBest.textContent = `BEST SCORE: ${savedBest}`;
  btnMute.textContent = audio.isMuted() ? 'SFX OFF' : 'SFX ON';

  // Touch-friendly telemetry copy
  const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  const renderHud = (snap: HudSnapshot): void => {
    hudEl.classList.toggle('visible', snap.screen === 'playing');
    overlayTitle.classList.toggle('active', snap.screen === 'title');
    overlayRound.classList.toggle('active', snap.screen === 'roundclear');
    overlayEnd.classList.toggle('active', snap.screen === 'gameover' || snap.screen === 'victory');

    hudRound.textContent = `${snap.round} / ${snap.totalRounds}`;
    hudDusk.textContent = `${Math.ceil(snap.duskRemaining)}s`;
    hudDusk.classList.toggle('urgent', snap.duskRemaining <= 20);
    hudQuorum.textContent = `${snap.topQuorum}%`;
    hudQuorum.classList.toggle('optimal', snap.topQuorum >= 85);
    hudSwarm.textContent = `${snap.swarmCohesion}%`;
    hudSwarm.classList.toggle('urgent', snap.splitActive);
    hudScore.textContent = String(snap.score);
    titleBest.textContent = `BEST SCORE: ${snap.bestScore}`;

    phaseBanner.textContent = snap.bannerText;
    phaseBanner.className = '';
    if (snap.bannerMode === 'split') phaseBanner.classList.add('alert-split');
    else if (snap.bannerMode === 'storm') phaseBanner.classList.add('alert-storm');
    else if (snap.bannerMode === 'landing') phaseBanner.classList.add('alert-landing');

    if (isCoarse && snap.phase === 'landing') {
      telemetryText.innerHTML = '<strong>Landing:</strong> Drag anywhere to escort the Queen into the green hollow.';
    } else {
      telemetryText.innerHTML = snap.telemetryText;
    }

    // Polarize button state
    btnPolarize.style.display = snap.phase === 'voting' ? 'inline-flex' : 'none';
    btnPolarize.classList.remove('polarize-ready', 'polarize-active');
    if (snap.polarizeActive) {
      btnPolarize.disabled = true;
      btnPolarize.classList.add('polarize-active');
      polarizeCd.textContent = 'ACTIVE';
    } else if (snap.polarizeCooldown > 0) {
      btnPolarize.disabled = true;
      polarizeCd.textContent = `${Math.ceil(snap.polarizeCooldown)}s`;
    } else {
      btnPolarize.disabled = false;
      if (snap.stormActive) btnPolarize.classList.add('polarize-ready');
      polarizeCd.textContent = isCoarse ? 'TAP' : '[P]';
    }

    if (snap.screen === 'roundclear') {
      roundSite.textContent = snap.winningSiteGrade ?? 'SETTLED';
      roundBonus.textContent = `+${snap.roundBonus ?? 0}`;
    } else if (snap.screen === 'gameover') {
      endEyebrow.textContent = 'NIGHTFALL OVERTAKES THE SWARM';
      endTitle.textContent = 'DUSK FELL';
      endDesc.textContent = 'The colony could not settle inside a new cavity before sunset. Decode faster and amplify the best site!';
      endScore.textContent = String(snap.score);
      endBest.textContent = String(snap.bestScore);
    } else if (snap.screen === 'victory') {
      endEyebrow.textContent = 'ALL MIGRATIONS COMPLETE';
      endTitle.textContent = 'COLONY THRIVING';
      endDesc.textContent = 'Your swarm-democracy analysis guided the Queen across three seasons into optimal golden hives!';
      endScore.textContent = String(snap.score);
      endBest.textContent = String(snap.bestScore);
    }
  };

  radarScene.eventsBus.on('hud', renderHud);
  radarScene.eventsBus.on('best-score', (best: number) => {
    void saveState('solar_hive_quorum_best', best);
  });
  radarScene.eventsBus.once('ready', () => {
    btnStart.disabled = false;
  });

  // Button listeners
  btnStart.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    audio.play('click', 0.7);
    radarScene.startNewGame();
  });

  btnNextRound.addEventListener('click', () => {
    audio.play('click', 0.7);
    radarScene.startNextRound();
  });

  btnReplay.addEventListener('click', () => {
    audio.play('click', 0.7);
    radarScene.startNewGame();
  });

  btnPolarize.addEventListener('click', () => {
    radarScene.triggerPolarize();
  });

  btnMute.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    const muted = audio.toggleMute();
    btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  });

  // Boot Phaser 4 Game
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#120d08',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (g: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(g);
        const canvas = g.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            radarScene.pauseSim();
          });
          canvas.addEventListener('webglcontextrestored', () => {
            radarScene.resumeSim();
          });
        }
      },
    },
    scene: [radarScene],
  });

  // Expose typed window.game handle for deterministic testing & debugging
  const handle: GameHandle = {
    get state() {
      const snap = radarScene.getSnapshot();
      return {
        screen: snap.screen,
        phase: snap.phase,
        score: snap.score,
        bestScore: snap.bestScore,
        lives: snap.screen === 'gameover' ? 0 : 1,
        round: snap.round,
        duskRemaining: Number(snap.duskRemaining.toFixed(1)),
        topQuorum: snap.topQuorum,
        discoveredCount: snap.discoveredCount,
        totalCavities: snap.totalCavities,
        stormActive: snap.stormActive,
        polarizeActive: snap.polarizeActive,
        splitActive: snap.splitActive,
        player: radarScene.getPlayerDebug(),
      };
    },
    sim(seconds: number) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0.0001) {
        const dt = Math.min(step, remaining);
        radarScene.stepSimulation(dt);
        remaining -= dt;
      }
    },
    pause() {
      radarScene.pauseSim();
    },
    resume() {
      radarScene.resumeSim();
    },
    start() {
      radarScene.startNewGame();
    },
    triggerPolarize() {
      radarScene.triggerPolarize();
    },
  };

  window.game = handle;
  void game;
}

void bootstrap();
