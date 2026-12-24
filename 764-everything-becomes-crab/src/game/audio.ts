import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'pickup'
  | 'snap'
  | 'converge'
  | 'extinct'
  | 'wave'
  | 'tick'
  | 'ui';

class LabAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'ebc_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_lab.mp3',
      pickup: 'assets/audio/sfx_pickup.wav',
      snap: 'assets/audio/sfx_snap.wav',
      converge: 'assets/audio/sfx_converge.wav',
      extinct: 'assets/audio/sfx_extinct.wav',
      wave: 'assets/audio/sfx_wave.wav',
      tick: 'assets/audio/sfx_tick.wav',
      ui: 'assets/audio/sfx_ui.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(name: SfxName, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.mgr.unlock();
    this.mgr.playSfx(name, {
      volume: opts?.volume ?? 0.72,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}

export const labAudio = new LabAudio();
