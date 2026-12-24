import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_atlas.mp3',
  connect: 'assets/audio/sfx_connect.wav',
  disconnect: 'assets/audio/sfx_disconnect.wav',
  skirmish: 'assets/audio/sfx_skirmish.wav',
  rain: 'assets/audio/sfx_rain.wav',
  pave: 'assets/audio/sfx_pave.wav',
  evolve: 'assets/audio/sfx_evolve.wav',
  capture: 'assets/audio/sfx_capture.wav',
  ui: 'assets/audio/sfx_ui.wav',
  victory: 'assets/audio/sfx_victory.wav',
  defeat: 'assets/audio/sfx_defeat.wav',
};

export class AtlasAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'supercolony_atlas_muted',
      defaultSfxMinGapMs: 75,
    });
  }

  public async unlockAndStartBgm(): Promise<void> {
    this.manager.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.manager.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public playSfx(
    key: Exclude<keyof typeof TRACKS, 'bgm'>,
    opts?: { volume?: number; rate?: number; jitter?: number; minGapMs?: number }
  ): void {
    if (!this.loaded) return;
    this.manager.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
