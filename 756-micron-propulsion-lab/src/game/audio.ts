import { createAudio } from '@pillowfort/web-kit/audio';
import type { PropulsionType } from '../types';

export class LabAudio {
  private audio = createAudio({
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    muteStorageKey: 'micron_propulsion_lab_muted',
    defaultSfxMinGapMs: 65,
  });

  private loaded = false;
  private bgmStarted = false;

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/lab_ambient.mp3',
      swap: 'assets/audio/sfx_swap.wav',
      scallop: 'assets/audio/sfx_scallop.wav',
      whip: 'assets/audio/sfx_whip.wav',
      corkscrew: 'assets/audio/sfx_corkscrew.wav',
      burst: 'assets/audio/sfx_burst.wav',
      debris: 'assets/audio/sfx_debris.wav',
      stage: 'assets/audio/sfx_stage.wav',
      gameover: 'assets/audio/sfx_gameover.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
    }
  }

  playSwap(): void {
    this.audio.playSfx('swap', { volume: 0.55, jitter: 0.05 });
  }

  playStroke(type: PropulsionType): void {
    if (type === 'scallop') {
      this.audio.playSfx('scallop', { volume: 0.42, jitter: 0.07, minGapMs: 180 });
    } else if (type === 'whip') {
      this.audio.playSfx('whip', { volume: 0.34, jitter: 0.08, minGapMs: 210 });
    } else {
      this.audio.playSfx('corkscrew', { volume: 0.36, jitter: 0.04, minGapMs: 220 });
    }
  }

  playBurst(): void {
    this.audio.playSfx('burst', { volume: 0.8, jitter: 0.05 });
  }

  playDebrisHit(): void {
    this.audio.playSfx('debris', { volume: 0.65, jitter: 0.08, minGapMs: 140 });
  }

  playStageClear(): void {
    this.audio.playSfx('stage', { volume: 0.72 });
  }

  playGameOver(): void {
    this.audio.playSfx('gameover', { volume: 0.7 });
  }

  toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
