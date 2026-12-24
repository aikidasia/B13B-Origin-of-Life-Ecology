import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class AudioController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      defaultSfxMinGapMs: 65,
      muteStorageKey: 'strata_survival_muted',
    });
  }

  public async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/bgm_strata.mp3',
        click: 'assets/audio/sfx_click.wav',
        corridor: 'assets/audio/sfx_corridor.wav',
        shock: 'assets/audio/sfx_shock.wav',
        radiation: 'assets/audio/sfx_radiation.wav',
        warning: 'assets/audio/sfx_warning.wav',
        era_clear: 'assets/audio/sfx_era_clear.wav',
      });
    } catch {
      // Audio decode failures should never block gameplay
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 1200 });
    }
  }

  public playSfx(
    key: 'click' | 'corridor' | 'shock' | 'radiation' | 'warning' | 'era_clear',
    volume = 1
  ): void {
    this.audio.unlock();
    this.audio.playSfx(key, { volume, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
