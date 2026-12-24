import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'place'
  | 'rotate'
  | 'rod'
  | 'discharge'
  | 'faraday'
  | 'vent'
  | 'surge'
  | 'lockout'
  | 'damage'
  | 'wave';

class StormAudio {
  private manager: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'thunderhead_circuit_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public preload(): Promise<void> {
    if (this.loaded) return Promise.resolve();
    if (this.loadingPromise) return this.loadingPromise;
    this.loadingPromise = this.manager
      .load({
        bgm: 'assets/audio/bgm_storm.mp3',
        place: 'assets/audio/sfx_place.wav',
        rotate: 'assets/audio/sfx_rotate.wav',
        rod: 'assets/audio/sfx_rod.wav',
        discharge: 'assets/audio/sfx_discharge.wav',
        faraday: 'assets/audio/sfx_faraday.wav',
        vent: 'assets/audio/sfx_vent.wav',
        surge: 'assets/audio/sfx_surge.wav',
        lockout: 'assets/audio/sfx_lockout.wav',
        damage: 'assets/audio/sfx_damage.wav',
        wave: 'assets/audio/sfx_wave.wav',
      })
      .then(() => {
        this.loaded = true;
      })
      .catch(() => {
        this.loaded = true;
      });
    return this.loadingPromise;
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    void this.preload().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
      }
    });
  }

  public play(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    if (!this.loaded) return;
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.78,
      jitter: opts?.jitter ?? 0.06,
    });
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}

export const stormAudio = new StormAudio();
