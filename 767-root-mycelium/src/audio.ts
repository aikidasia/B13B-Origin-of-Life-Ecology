import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'root_mycelium_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_forest_network.mp3',
      connect: 'assets/audio/sfx_connect.wav',
      sever: 'assets/audio/sfx_sever.wav',
      hub: 'assets/audio/sfx_hub.wav',
      trade: 'assets/audio/sfx_trade.wav',
      relay: 'assets/audio/sfx_relay.wav',
      alert: 'assets/audio/sfx_alert.wav',
      click: 'assets/audio/sfx_click.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public playSfx(name: 'connect' | 'sever' | 'hub' | 'trade' | 'relay' | 'alert' | 'click'): void {
    const jitter = name === 'trade' ? 0.08 : 0.04;
    const minGapMs = name === 'trade' ? 180 : 60;
    this.audio.playSfx(name, { jitter, minGapMs });
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
