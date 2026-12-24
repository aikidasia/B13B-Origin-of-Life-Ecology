import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'trust_multiplier_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_prosperity.mp3',
      click: 'assets/audio/sfx_click.wav',
      invest: 'assets/audio/sfx_invest.wav',
      hoard: 'assets/audio/sfx_hoard.wav',
      commit: 'assets/audio/sfx_commit.wav',
      trustUp: 'assets/audio/sfx_trust_up.wav',
      siphon: 'assets/audio/sfx_siphon.wav',
      shield: 'assets/audio/sfx_shield.wav',
      ascend: 'assets/audio/sfx_ascend.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public play(
    sfx: 'click' | 'invest' | 'hoard' | 'commit' | 'trustUp' | 'siphon' | 'shield' | 'ascend',
    rate = 1.0
  ): void {
    this.audio.playSfx(sfx, { rate, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
