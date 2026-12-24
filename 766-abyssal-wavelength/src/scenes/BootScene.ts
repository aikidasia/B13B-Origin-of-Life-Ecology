import Phaser from 'phaser';
import { gameAudio } from '../audio';

export const ANIM_PACKS = [
  'sub_swim',
  'lanternfish_swim',
  'hatchetfish_swim',
  'viperfish_swim',
  'viperfish_lunge',
  'squid_swim',
  'siphonophore_drift',
] as const;

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    // Backgrounds
    this.load.image('ocean_bg', 'assets/backgrounds/ocean_bg.png');
    this.load.image('ocean_mid_layer', 'assets/backgrounds/ocean_mid_layer.png');

    // Static pickups & fallback sprites
    this.load.image('bio_gel', 'assets/sprites/bio_gel.png');
    this.load.image('plankton_bloom', 'assets/sprites/plankton_bloom.png');
    this.load.image('submersible_idle', 'assets/submersible_idle.png');
    this.load.image('lanternfish_idle', 'assets/lanternfish_idle.png');
    this.load.image('hatchetfish_idle', 'assets/hatchetfish_idle.png');
    this.load.image('viperfish_idle', 'assets/viperfish_idle.png');
    this.load.image('squid_idle', 'assets/squid_idle.png');
    this.load.image('siphonophore_idle', 'assets/siphonophore_idle.png');

    // Video-generated sprite animation packs
    for (const anim of ANIM_PACKS) {
      this.load.pack(`${anim}_pack`, `assets/${anim}/pack.json`);
    }

    // Kick off audio preload concurrently
    void gameAudio.preload();
  }

  public create(): void {
    // Create subtle procedural radial glow texture for marine snow & optics particles
    if (!this.textures.exists('soft_dot')) {
      const tex = this.textures.createCanvas('soft_dot', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.4, 'rgba(180,245,255,0.65)');
        grad.addColorStop(1, 'rgba(56,232,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }

    // Ensure fonts are loaded before entering GameScene
    const startGameScene = () => {
      this.scene.start('GameScene');
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startGameScene, startGameScene);
    } else {
      startGameScene();
    }
  }
}
