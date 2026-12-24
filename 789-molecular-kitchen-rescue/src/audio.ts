import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { AUDIO_TRACKS } from './config';

class LabAudio {
  private mgr: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'mkr_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public preload(): Promise<void> {
    if (this.loaded) return Promise.resolve();
    if (!this.loadingPromise) {
      this.loadingPromise = this.mgr.load(AUDIO_TRACKS).then(() => {
        this.loaded = true;
      });
    }
    return this.loadingPromise;
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    void this.preload().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm_lab', { loop: true, volume: 0.34, fadeMs: 400 });
      }
    });
  }

  public playSfx(key: keyof typeof AUDIO_TRACKS, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.mgr.unlock();
    this.mgr.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    this.mgr.unlock();
    return this.mgr.toggleMute();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const labAudio = new LabAudio();
