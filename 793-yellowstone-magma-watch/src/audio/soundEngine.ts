import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'water'
  | 'gas'
  | 'heatsink'
  | 'dampener'
  | 'charge'
  | 'geyser'
  | 'alarm'
  | 'eruption';

export class SoundEngine {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'yellowstone_magma_watch_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/observatory_ambient.mp3',
      click: 'assets/audio/sfx_click.wav',
      water: 'assets/audio/sfx_water.wav',
      gas: 'assets/audio/sfx_gas.wav',
      heatsink: 'assets/audio/sfx_heatsink.wav',
      dampener: 'assets/audio/sfx_dampener.wav',
      charge: 'assets/audio/sfx_charge.wav',
      geyser: 'assets/audio/sfx_geyser.wav',
      alarm: 'assets/audio/sfx_alarm.wav',
      eruption: 'assets/audio/sfx_eruption.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    this.audio.unlock();
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.78,
      jitter: opts?.jitter ?? 0.04,
      minGapMs: key === 'alarm' ? 1200 : 75,
    });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    return next;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
