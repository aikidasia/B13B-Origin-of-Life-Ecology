import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'zoom_in'
  | 'zoom_out'
  | 'deploy'
  | 'pop'
  | 'patch'
  | 'grace_alert'
  | 'ui_click'
  | 'collapse';

class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.58,
      muteStorageKey: 'micron_biosphere_mute',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_biosphere.mp3',
      zoom_in: 'assets/audio/sfx_zoom_in.wav',
      zoom_out: 'assets/audio/sfx_zoom_out.wav',
      deploy: 'assets/audio/sfx_deploy.wav',
      pop: 'assets/audio/sfx_pop.wav',
      patch: 'assets/audio/sfx_patch.wav',
      grace_alert: 'assets/audio/sfx_grace_alert.wav',
      ui_click: 'assets/audio/sfx_ui_click.wav',
      collapse: 'assets/audio/sfx_collapse.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.mgr.unlock();
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.65,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.06,
    });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const gameAudio = new GameAudio();
