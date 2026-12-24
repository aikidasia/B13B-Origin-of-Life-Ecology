import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { ToolId } from './types';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.62,
      muteStorageKey: 'living_soil_engine_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/woodland_bgm.mp3',
        carbon: 'assets/audio/sfx_carbon.wav',
        root: 'assets/audio/sfx_root.wav',
        worm: 'assets/audio/sfx_worm.wav',
        microbe: 'assets/audio/sfx_microbe.wav',
        water: 'assets/audio/sfx_water.wav',
        milestone: 'assets/audio/sfx_milestone.wav',
        alert: 'assets/audio/sfx_event_alert.wav',
        rain: 'assets/audio/sfx_rain.wav',
        click: 'assets/audio/sfx_click.wav',
      });
    } catch {
      // Non-fatal if audio fails in headless environment
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  public playTool(tool: ToolId): void {
    this.audio.unlock();
    const map: Record<ToolId, string> = {
      canopy: 'carbon',
      roots: 'root',
      worms: 'worm',
      microbes: 'microbe',
      mulch: 'water',
    };
    this.audio.playSfx(map[tool], { volume: 0.65, jitter: 0.08 });
  }

  public playCarbonTap(): void {
    this.audio.unlock();
    this.audio.playSfx('carbon', { volume: 0.42, rate: 1.15, jitter: 0.12 });
  }

  public playSoilTap(): void {
    this.audio.unlock();
    this.audio.playSfx('root', { volume: 0.38, rate: 1.1, jitter: 0.1 });
  }

  public playMilestone(): void {
    this.audio.unlock();
    this.audio.playSfx('milestone', { volume: 0.72 });
  }

  public playEventAlert(): void {
    this.audio.unlock();
    this.audio.playSfx('alert', { volume: 0.62 });
  }

  public playRain(): void {
    this.audio.unlock();
    this.audio.playSfx('rain', { volume: 0.48, minGapMs: 700 });
  }

  public playClick(): void {
    this.audio.unlock();
    this.audio.playSfx('click', { volume: 0.45, jitter: 0.06 });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
