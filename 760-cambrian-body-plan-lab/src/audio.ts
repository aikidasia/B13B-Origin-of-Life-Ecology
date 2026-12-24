import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'ui_click'
  | 'evolve'
  | 'graze'
  | 'dna_pickup'
  | 'ink_cloud'
  | 'shell_tuck'
  | 'fin_swish'
  | 'hit'
  | 'epoch';

const TRACKS: Record<string, string> = {
  bgm_reef: 'assets/audio/cambrian_reef_bgm.mp3',
  ui_click: 'assets/audio/sfx_ui_click.wav',
  evolve: 'assets/audio/sfx_evolve.wav',
  graze: 'assets/audio/sfx_graze.wav',
  dna_pickup: 'assets/audio/sfx_dna_pickup.wav',
  ink_cloud: 'assets/audio/sfx_ink_cloud.wav',
  shell_tuck: 'assets/audio/sfx_shell_tuck.wav',
  fin_swish: 'assets/audio/sfx_fin_swish.wav',
  hit: 'assets/audio/sfx_hit.wav',
  epoch: 'assets/audio/sfx_epoch.wav',
};

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'cambrian_lab_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load(TRACKS);
    } catch {
      // Non-fatal if headless or offline audio decode fails
    }
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm_reef', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, volume = 0.75, jitter = 0.08): void {
    this.mgr.unlock();
    this.mgr.playSfx(key, { volume, jitter });
  }

  public toggleMute(): boolean {
    const next = !this.mgr.isMuted();
    this.mgr.setMuted(next);
    return next;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
