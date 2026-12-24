import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'place'
  | 'cull'
  | 'mutate'
  | 'symbiosis'
  | 'rift'
  | 'thaw'
  | 'frost'
  | 'click'
  | 'victory'
  | 'collapse';

const SFX_PATHS: Record<SfxKey, string> = {
  place: 'assets/audio/place_microbe.wav',
  cull: 'assets/audio/cull_microbe.wav',
  mutate: 'assets/audio/mutate.wav',
  symbiosis: 'assets/audio/symbiosis.wav',
  rift: 'assets/audio/rift_open.wav',
  thaw: 'assets/audio/methane_thaw.wav',
  frost: 'assets/audio/frost_warn.wav',
  click: 'assets/audio/ui_click.wav',
  victory: 'assets/audio/victory.wav',
  collapse: 'assets/audio/collapse.wav',
};

const BGM_KEY = 'bgm';
const BGM_PATH = 'assets/audio/deep_time_bgm.mp3';

export class AudioController {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'dawn_of_oxygen_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        [BGM_KEY]: BGM_PATH,
        ...SFX_PATHS,
      });
    } catch {
      // Ignore audio load failures in headless/offline environments
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm(BGM_KEY, { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (this.manager.isMuted()) return;
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.65,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.05,
    });
  }

  toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
