import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class BioAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastColonizeMs = 0;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.65,
      muteStorageKey: 'slime_mold_transit_muted',
    });
    this.preload();
  }

  private async preload(): Promise<void> {
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/biolab_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
      if (this.bgmLoaded && this.bgmStarted && !this.manager.isMuted()) {
        this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
      }
    } catch {
      // Ignore audio preload errors in headless browsers
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      if (this.bgmLoaded) {
        this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (!muted && this.bgmLoaded && this.bgmStarted) {
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 400 });
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  private synthTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0,
  ): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playPlaceOat(): void {
    this.synthTone(340, 520, 0.12, 'triangle', 0.22);
    this.synthTone(680, 760, 0.09, 'sine', 0.1, 0.03);
  }

  public playPlaceHazard(): void {
    this.synthTone(980, 1480, 0.14, 'sine', 0.16);
    this.synthTone(1320, 1760, 0.11, 'triangle', 0.1, 0.02);
  }

  public playPlaceInhibitor(): void {
    this.synthTone(440, 210, 0.18, 'sine', 0.2);
    this.synthTone(280, 150, 0.14, 'triangle', 0.12, 0.04);
  }

  public playErase(): void {
    this.synthTone(320, 140, 0.1, 'sine', 0.14);
  }

  public playColonize(): void {
    const now = performance.now();
    if (now - this.lastColonizeMs < 180) return;
    this.lastColonizeMs = now;
    this.synthTone(523.25, 659.25, 0.16, 'sine', 0.15);
    this.synthTone(783.99, 1046.5, 0.2, 'triangle', 0.11, 0.06);
  }

  public playDormancy(dormant: boolean): void {
    if (dormant) {
      this.synthTone(440, 220, 0.24, 'sine', 0.16);
    } else {
      this.synthTone(260, 520, 0.24, 'triangle', 0.18);
    }
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.synthTone(f, f * 1.005, 0.32, 'triangle', 0.16, i * 0.09);
    });
  }

  public playClick(): void {
    this.synthTone(620, 500, 0.05, 'sine', 0.1);
  }
}
