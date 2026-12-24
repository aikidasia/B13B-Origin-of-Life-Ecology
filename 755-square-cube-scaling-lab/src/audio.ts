import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'tick'
  | 'select'
  | 'whoosh'
  | 'impact_soft'
  | 'impact_heavy'
  | 'bone_creak'
  | 'rain_plop'
  | 'phase'
  | 'discovery';

export class LabAudio {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'square_cube_lab_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/lab_ambient.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      select: 'assets/audio/sfx_select.wav',
      whoosh: 'assets/audio/sfx_drop_whoosh.wav',
      impact_soft: 'assets/audio/sfx_impact_soft.wav',
      impact_heavy: 'assets/audio/sfx_impact_heavy.wav',
      bone_creak: 'assets/audio/sfx_bone_creak.wav',
      rain_plop: 'assets/audio/sfx_rain_plop.wav',
      phase: 'assets/audio/sfx_phase.wav',
      discovery: 'assets/audio/sfx_discovery.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 650 });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number; minGapMs?: number }): void {
    this.manager.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
