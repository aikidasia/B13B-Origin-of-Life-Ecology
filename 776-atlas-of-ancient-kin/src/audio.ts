import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'migrate'
  | 'encounter'
  | 'trade'
  | 'hearth'
  | 'crisis'
  | 'era'
  | 'victory';

export class AtlasAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.65,
      muteStorageKey: 'atlas_ancient_kin_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        bgm: 'assets/audio/atlas_ambient.mp3',
        click: 'assets/audio/click.wav',
        migrate: 'assets/audio/migrate.wav',
        encounter: 'assets/audio/encounter.wav',
        trade: 'assets/audio/trade.wav',
        hearth: 'assets/audio/hearth.wav',
        crisis: 'assets/audio/crisis.wav',
        era: 'assets/audio/era.wav',
        victory: 'assets/audio/victory.wav',
      });
    } catch {
      // Ignore audio preload errors in restricted headless environments
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  public play(key: SfxKey, rate = 1.0): void {
    this.manager.unlock();
    this.manager.playSfx(key, { rate, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
