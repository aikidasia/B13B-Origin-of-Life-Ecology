import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'solar_hive_quorum_mute',
      defaultSfxMinGapMs: 70,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_quorum.mp3',
      buzz: 'assets/audio/sfx_buzz.wav',
      lock: 'assets/audio/sfx_lock.wav',
      boost: 'assets/audio/sfx_boost.wav',
      quorum: 'assets/audio/sfx_quorum.wav',
      storm: 'assets/audio/sfx_storm.wav',
      polarize: 'assets/audio/sfx_polarize.wav',
      landing: 'assets/audio/sfx_landing.wav',
      click: 'assets/audio/sfx_click.wav',
      split: 'assets/audio/sfx_split.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: 'buzz' | 'lock' | 'boost' | 'quorum' | 'storm' | 'polarize' | 'landing' | 'click' | 'split', volume = 0.75, jitter = 0.06): void {
    this.mgr.playSfx(key, { volume, jitter });
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
