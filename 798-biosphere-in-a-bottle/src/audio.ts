import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'patch'
  | 'graze'
  | 'equilibrium'
  | 'warning'
  | 'leak'
  | 'victory'
  | 'collapse';

export class AudioController {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'biosphere_bottle_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/ambient_bgm.mp3',
      click: 'assets/audio/sfx_click.wav',
      patch: 'assets/audio/sfx_patch.wav',
      graze: 'assets/audio/sfx_graze.wav',
      equilibrium: 'assets/audio/sfx_equilibrium.wav',
      warning: 'assets/audio/sfx_warning.wav',
      leak: 'assets/audio/sfx_leak.wav',
      victory: 'assets/audio/sfx_victory.wav',
      collapse: 'assets/audio/sfx_collapse.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.72,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
