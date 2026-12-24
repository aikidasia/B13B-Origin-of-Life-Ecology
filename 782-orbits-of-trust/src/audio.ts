import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { CheckInActionId, RingId } from './types';

// Warm major pentatonic frequencies (C4, D4, E4, G4, A4, C5, D5, E5, G5)
const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

export class OrbitAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private loadingPromise: Promise<void> | null = null;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.55,
      muteStorageKey: 'orbits_of_trust_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    if (!muted && this.bgmLoaded && !this.bgmStarted) {
      this.startBgm();
    }
    return muted;
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.mgr
        .load({ bgm: 'assets/audio/ambient_orbits.mp3' })
        .then((res) => {
          if (res.loaded.includes('bgm')) {
            this.bgmLoaded = true;
            this.startBgm();
          }
        })
        .catch(() => {
          // Audio load failure should never crash gameplay
        });
    } else if (this.bgmLoaded && !this.bgmStarted) {
      this.startBgm();
    }
  }

  private startBgm(): void {
    if (this.bgmStarted) return;
    this.bgmStarted = true;
    this.mgr.playBgm('bgm', { loop: true, volume: 0.85, fadeMs: 1200 });
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0,
    freqEnd?: number
  ): void {
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || this.mgr.isMuted()) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCheckIn(ring: RingId, action: CheckInActionId): void {
    // Inner rings resonate with higher, warmer pitches
    const baseIdx = Math.max(0, 5 - ring);
    const root = PENTATONIC[baseIdx];

    if (action === 'text') {
      this.playTone(root, 0.28, 'sine', 0.22, 0);
      this.playTone(root * 1.5, 0.22, 'triangle', 0.08, 0.04);
    } else if (action === 'coffee') {
      this.playTone(root, 0.36, 'sine', 0.22, 0);
      this.playTone(PENTATONIC[Math.min(PENTATONIC.length - 1, baseIdx + 2)], 0.38, 'triangle', 0.14, 0.06);
    } else if (action === 'deep') {
      this.playTone(root * 0.5, 0.65, 'sine', 0.18, 0);
      this.playTone(root, 0.55, 'sine', 0.2, 0.04);
      this.playTone(PENTATONIC[Math.min(PENTATONIC.length - 1, baseIdx + 2)], 0.58, 'triangle', 0.14, 0.1);
      this.playTone(PENTATONIC[Math.min(PENTATONIC.length - 1, baseIdx + 3)], 0.62, 'sine', 0.1, 0.16);
    } else {
      // Community gathering — warm gentle strum
      const notes = [PENTATONIC[1], PENTATONIC[3], PENTATONIC[5], PENTATONIC[7]];
      notes.forEach((n, i) => {
        this.playTone(n, 0.52, 'sine', 0.16, i * 0.055);
      });
    }
  }

  public playSocialBloom(): void {
    // Lush ascending Cmaj9 bloom chord
    const chord = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99];
    chord.forEach((freq, idx) => {
      this.playTone(freq, 1.15, 'sine', 0.16, idx * 0.07);
      this.playTone(freq * 2, 0.75, 'triangle', 0.045, idx * 0.07 + 0.03);
    });
  }

  public playFreeze(): void {
    // Frosted descending muted pulse
    this.playTone(320, 0.7, 'sine', 0.2, 0, 145);
    this.playTone(240, 0.85, 'triangle', 0.12, 0.06, 110);
  }

  public playLifeEvent(positive: boolean): void {
    if (positive) {
      this.playTone(392.0, 0.4, 'sine', 0.16, 0);
      this.playTone(523.25, 0.55, 'sine', 0.16, 0.09);
    } else {
      this.playTone(349.23, 0.42, 'triangle', 0.16, 0);
      this.playTone(293.66, 0.52, 'sine', 0.15, 0.11);
    }
  }

  public playWeekAdvance(balanced: boolean): void {
    this.playTone(293.66, 0.3, 'sine', 0.14, 0);
    this.playTone(balanced ? 440.0 : 329.63, 0.42, 'sine', 0.16, 0.07);
    if (balanced) {
      this.playTone(587.33, 0.45, 'triangle', 0.1, 0.14);
    }
  }

  public playUiClick(): void {
    this.playTone(520, 0.08, 'sine', 0.09, 0, 620);
  }

  public dispose(): void {
    this.mgr.dispose();
  }
}
