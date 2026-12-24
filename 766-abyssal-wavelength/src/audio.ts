import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/abyssal_bgm.mp3',
  tune: 'assets/audio/sfx_tune.wav',
  flash: 'assets/audio/sfx_flash.wav',
  pickup: 'assets/audio/sfx_pickup.wav',
  repair: 'assets/audio/sfx_repair.wav',
  damage: 'assets/audio/sfx_damage.wav',
  pressure: 'assets/audio/sfx_pressure.wav',
  surge: 'assets/audio/sfx_surge.wav',
  zone: 'assets/audio/sfx_zone.wav',
};

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private lastTuneSynthMs = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.65,
      muteStorageKey: 'abyssal_wavelength_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(TRACKS);
    } catch {
      // Non-fatal if audio decoding fails in headless environment
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public playTune(nm: number): void {
    const rate = 0.78 + ((nm - 450) / 250) * 0.55;
    this.audio.playSfx('tune', { volume: 0.36, rate, minGapMs: 85 });

    // Subtle procedural oscilloscope sine blip through shared sfxGain
    const nowMs = performance.now();
    if (nowMs - this.lastTuneSynthMs < 85) return;
    this.lastTuneSynthMs = nowMs;

    const ctx = this.audio.context;
    const gainBus = this.audio.sfxGain;
    if (!ctx || !gainBus || this.audio.isMuted()) return;

    try {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      // Higher wavelength (red) -> lower frequency, shorter wavelength (blue) -> higher pitch
      const freq = 640 - ((nm - 450) / 250) * 320;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      env.gain.setValueAtTime(0.0001, ctx.currentTime);
      env.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.11);
      osc.connect(env);
      env.connect(gainBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch {
      // Ignore WebAudio scheduling errors
    }
  }

  public playFlash(): void {
    this.audio.playSfx('flash', { volume: 0.72, jitter: 0.04, minGapMs: 250 });
  }

  public playPickup(): void {
    this.audio.playSfx('pickup', { volume: 0.58, jitter: 0.06, minGapMs: 90 });
  }

  public playRepair(): void {
    this.audio.playSfx('repair', { volume: 0.62, jitter: 0.04, minGapMs: 120 });
  }

  public playDamage(): void {
    this.audio.playSfx('damage', { volume: 0.75, jitter: 0.05, minGapMs: 180 });
  }

  public playPressureCreak(): void {
    this.audio.playSfx('pressure', { volume: 0.45, jitter: 0.08, minGapMs: 900 });
  }

  public playSurge(): void {
    this.audio.playSfx('surge', { volume: 0.6, jitter: 0.05, minGapMs: 800 });
  }

  public playZonePing(): void {
    this.audio.playSfx('zone', { volume: 0.58, minGapMs: 500 });
  }
}

export const gameAudio = new GameAudio();
