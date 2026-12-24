import Phaser from 'phaser';
import { initAudioAssets } from './audio';
import { AbyssScene } from './scenes/AbyssScene';
import { EcosystemSim } from './simulation';
import type { ToolId } from './types';
import { HudController } from './ui/HudController';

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

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  void initAudioAssets();

  const sim = new EcosystemSim();
  const hud = new HudController(sim);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#050a18',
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
    scene: [AbyssScene],
  });

  // Start AbyssScene with shared simulation instance
  game.scene.start('AbyssScene', {
    sim,
    onReady: () => {
      hud.markReady();
      // Handle WebGL context loss gracefully
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          sim.setPaused(true);
        });
      }
    },
  });

  // Expose deterministic debug/playtest handle on window.game
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        sim.step(step);
      }
      sim.emit('state', sim.getSnapshot());
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    setSpeed(s: 1 | 2 | 4) {
      sim.setSpeed(s);
    },
    selectTool(tool: ToolId) {
      sim.selectTool(tool);
    },
    startGame() {
      hud.startGame();
    },
    restartGame() {
      hud.startGame();
    },
    triggerActionAt(worldX: number, worldY: number) {
      return sim.triggerActionAt(worldX, worldY);
    },
  };
}

void boot();
