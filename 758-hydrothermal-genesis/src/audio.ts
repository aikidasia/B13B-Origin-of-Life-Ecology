import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm_abyss: 'assets/audio/bgm_abyss.mp3',
  sfx_valve: 'assets/audio/sfx_valve.wav',
  sfx_bubble: 'assets/audio/sfx_bubble.wav',
  sfx_rna: 'assets/audio/sfx_rna.wav',
  sfx_encapsulate: 'assets/audio/sfx_encapsulate.wav',
  sfx_pulse: 'assets/audio/sfx_pulse.wav',
  sfx_replicate: 'assets/audio/sfx_replicate.wav',
  sfx_sulfur_warn: 'assets/audio/sfx_sulfur_warn.wav',
  sfx_harden: 'assets/audio/sfx_harden.wav',
  sfx_sulfur_hit: 'assets/audio/sfx_sulfur_hit.wav',
  sfx_milestone: 'assets/audio/sfx_milestone.wav',
};

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'hydrothermal_genesis_mute',
      defaultSfxMinGapMs: 65,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    await this.audio.load(TRACKS);
    this.loaded = true;
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm_abyss', { loop: true, volume: 0.36, fadeMs: 700 });
    }
  }

  public play(key: string, rate = 1.0, jitter = 0.04): void {
    if (!this.loaded) return;
    this.audio.playSfx(key, { rate, jitter });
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
