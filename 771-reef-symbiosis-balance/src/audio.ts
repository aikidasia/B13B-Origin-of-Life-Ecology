import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/reef_bgm.mp3',
  cool: 'assets/audio/sfx_cool.wav',
  carbonate: 'assets/audio/sfx_carbonate.wav',
  parrotfish: 'assets/audio/sfx_parrotfish.wav',
  debris_clear: 'assets/audio/sfx_debris_clear.wav',
  heatwave: 'assets/audio/sfx_heatwave.wav',
  recover: 'assets/audio/sfx_recover.wav',
  win: 'assets/audio/sfx_win.wav',
  lose: 'assets/audio/sfx_lose.wav',
  click: 'assets/audio/sfx_click.wav',
};

export class ReefAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'reef_symbiosis_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load(AUDIO_TRACKS);
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playSfx(
    key: keyof typeof AUDIO_TRACKS,
    opts?: { volume?: number; rate?: number; jitter?: number },
  ): void {
    this.manager.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    const next = !this.manager.isMuted();
    this.manager.setMuted(next);
    return next;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
