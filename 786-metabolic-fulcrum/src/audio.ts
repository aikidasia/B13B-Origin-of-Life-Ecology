import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private lastSirenTime = 0;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'metabolic_fulcrum_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_metabolic.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      click: 'assets/audio/sfx_click.wav',
      surge: 'assets/audio/sfx_surge.wav',
      siren: 'assets/audio/sfx_siren.wav',
      dayComplete: 'assets/audio/sfx_day_complete.wav',
      upgrade: 'assets/audio/sfx_upgrade.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      void this.init().then(() => {
        this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      });
    }
  }

  playTick(): void {
    this.mgr.playSfx('tick', { volume: 0.42, jitter: 0.06, minGapMs: 55 });
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.55, jitter: 0.04, minGapMs: 60 });
  }

  playSurge(): void {
    this.mgr.playSfx('surge', { volume: 0.68, minGapMs: 300 });
  }

  playSiren(nowMs: number): void {
    if (nowMs - this.lastSirenTime < 1350) return;
    this.lastSirenTime = nowMs;
    this.mgr.playSfx('siren', { volume: 0.48, minGapMs: 900 });
  }

  playDayComplete(): void {
    this.mgr.playSfx('dayComplete', { volume: 0.72, minGapMs: 400 });
  }

  playUpgrade(): void {
    this.mgr.playSfx('upgrade', { volume: 0.72, minGapMs: 200 });
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
