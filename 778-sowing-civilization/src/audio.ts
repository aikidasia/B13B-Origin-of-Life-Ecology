import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'build'
  | 'harvest'
  | 'pottery'
  | 'flood'
  | 'drought'
  | 'law'
  | 'dance'
  | 'warning'
  | 'victory';

export class GameAudio {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: 'sowing_civilization_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_neolithic.mp3',
      click: 'assets/audio/click.wav',
      build: 'assets/audio/build.wav',
      harvest: 'assets/audio/harvest.wav',
      pottery: 'assets/audio/pottery.wav',
      flood: 'assets/audio/flood.wav',
      drought: 'assets/audio/drought.wav',
      law: 'assets/audio/law.wav',
      dance: 'assets/audio/dance.wav',
      warning: 'assets/audio/warning.wav',
      victory: 'assets/audio/victory.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playSfx(key: SfxKey, volume = 0.7): void {
    this.manager.unlock();
    this.manager.playSfx(key, { volume, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
