import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS = {
  bgm: 'assets/audio/bgm_biosphere.mp3',
  plant: 'assets/audio/sfx_plant.wav',
  rain: 'assets/audio/sfx_rain.wav',
  scan: 'assets/audio/sfx_scan.wav',
  fire: 'assets/audio/sfx_fire_alert.wav',
  tipping: 'assets/audio/sfx_tipping_warn.wav',
  dust: 'assets/audio/sfx_dust.wav',
  milestone: 'assets/audio/sfx_milestone.wav',
  click: 'assets/audio/sfx_click.wav',
} as const;

export type SfxKey = Exclude<keyof typeof TRACKS, 'bgm'>;

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.68,
      muteStorageKey: 'flying_rivers_mute_v1',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load(TRACKS);
    } catch {
      // Ignore audio preload errors on headless/restricted environments
    }
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.72,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.05,
    });
  }

  public toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public dispose(): void {
    this.mgr.dispose();
  }
}
