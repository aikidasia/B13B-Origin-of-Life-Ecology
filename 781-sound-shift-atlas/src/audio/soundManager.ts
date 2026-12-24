import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'sound_shift_atlas_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/atlas_bgm.mp3',
      click: 'assets/audio/sfx_click.wav',
      shift: 'assets/audio/sfx_shift.wav',
      trade: 'assets/audio/sfx_trade.wav',
      cognate: 'assets/audio/sfx_cognate.wav',
      wrong: 'assets/audio/sfx_wrong.wav',
      fanfare: 'assets/audio/sfx_fanfare.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  playClick(): void {
    this.audio.unlock();
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.06 });
  }

  playShift(): void {
    this.audio.unlock();
    this.audio.playSfx('shift', { volume: 0.72, jitter: 0.05 });
  }

  playTrade(): void {
    this.audio.unlock();
    this.audio.playSfx('trade', { volume: 0.75 });
  }

  playCognate(): void {
    this.audio.unlock();
    this.audio.playSfx('cognate', { volume: 0.85 });
  }

  playWrong(): void {
    this.audio.unlock();
    this.audio.playSfx('wrong', { volume: 0.65 });
  }

  playFanfare(): void {
    this.audio.unlock();
    this.audio.playSfx('fanfare', { volume: 0.85 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
