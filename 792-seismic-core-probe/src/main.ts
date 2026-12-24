import Phaser from 'phaser';
import { ProbeScene } from './scenes/ProbeScene';
import { GameAudio } from './systems/audio';
import { HudController } from './ui/hud';
import { GameHandle } from './types';

async function waitForFonts(): Promise<void> {
  if (!document.fonts?.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise<void>((resolve) => window.setTimeout(resolve, 1500)),
  ]);
}

async function bootstrap(): Promise<void> {
  await waitForFonts();

  const audio = new GameAudio();
  void audio.preload();

  let sceneRef: ProbeScene | null = null;

  const hud = new HudController({
    onStart: () => sceneRef?.startGame(),
    onToggleReel: () => sceneRef?.toggleReel(),
    onOpenUpgrades: () => sceneRef?.setUpgradesOpen(true),
    onCloseUpgrades: () => sceneRef?.setUpgradesOpen(false),
    onBuyUpgrade: (id) => sceneRef?.buyUpgrade(id),
    onToggleMute: () => audio.toggleMute(),
    onRedeploy: () => sceneRef?.redeployAtSurface(),
    onNewSurvey: () => {
      void sceneRef?.startNewSurvey();
    },
    onKeepExploring: () => sceneRef?.keepExploring(),
    onTouchPulseStart: () => sceneRef?.startPulseCharge(),
    onTouchPulseEnd: () => sceneRef?.releasePulseCharge(),
  });
  hud.setMutedLabel(audio.isMuted());

  const probeScene = new ProbeScene();
  sceneRef = probeScene;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050c1d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [],
  };

  const game = new Phaser.Game(config);
  game.scene.add('ProbeScene', probeScene, true, { audio, hud });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        sceneRef?.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sceneRef?.setPaused(false);
      });
    }
  });

  // Expose deterministic handle for automated verification & inspection
  const handle: GameHandle = {
    get state() {
      return (
        sceneRef?.getSnapshot() ?? {
          screen: 'title',
          score: 0,
          lives: 3,
          depthKm: 0,
          maxDepthKm: 0,
          layerId: 'surface',
          layerName: 'SURFACE STATION',
          hull: 100,
          maxHull: 100,
          heat: 0,
          maxHeat: 100,
          bankedData: 0,
          carriedData: 0,
          mapPercent: 0,
          scannedCount: 0,
          totalScanCount: 25,
          reeling: false,
          docked: true,
          upgradesOpen: false,
          upgrades: { cooling: 0, pulse: 0, hull: 0, engine: 0 },
          player: { x: 700, y: 210, vx: 0, vy: 0 },
        }
      );
    },
    sim(seconds: number) {
      sceneRef?.sim(seconds);
    },
    pause() {
      sceneRef?.setPaused(true);
    },
    resume() {
      sceneRef?.setPaused(false);
    },
    startNewRun() {
      sceneRef?.startGame();
    },
    triggerPulse(heavy = false) {
      sceneRef?.fireSeismicPulse(heavy);
    },
    toggleReel() {
      sceneRef?.toggleReel();
    },
  };

  window.game = handle;
}

void bootstrap();
