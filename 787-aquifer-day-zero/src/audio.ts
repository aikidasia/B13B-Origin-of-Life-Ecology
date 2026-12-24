import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class AudioController {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.7,
      muteStorageKey: 'aquifer_day_zero_muted',
      defaultSfxMinGapMs: 50,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load({
        bgm: 'assets/audio/bgm_watershed.mp3',
        click: 'assets/audio/sfx_click.wav',
        repair: 'assets/audio/sfx_repair.wav',
        upgrade: 'assets/audio/sfx_upgrade.wav',
        audit: 'assets/audio/sfx_audit.wav',
        desal: 'assets/audio/sfx_desal.wav',
        alert: 'assets/audio/sfx_alert.wav',
        victory: 'assets/audio/sfx_victory.wav',
        gameover: 'assets/audio/sfx_gameover.wav',
      });
    } catch {
      // Non-fatal in headless or restricted audio environments
    }
  }

  unlockAndStartBgm(): void {
    void this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.55, jitter: 0.05 });
  }

  playRepair(): void {
    this.mgr.playSfx('repair', { volume: 0.72, jitter: 0.04 });
  }

  playUpgrade(): void {
    this.mgr.playSfx('upgrade', { volume: 0.75 });
  }

  playAudit(): void {
    this.mgr.playSfx('audit', { volume: 0.72 });
  }

  playDesal(): void {
    this.mgr.playSfx('desal', { volume: 0.65 });
  }

  playAlert(): void {
    this.mgr.playSfx('alert', { volume: 0.85, minGapMs: 400 });
  }

  playVictory(): void {
    this.mgr.playSfx('victory', { volume: 0.85 });
  }

  playGameOver(): void {
    this.mgr.playSfx('gameover', { volume: 0.85 });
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
