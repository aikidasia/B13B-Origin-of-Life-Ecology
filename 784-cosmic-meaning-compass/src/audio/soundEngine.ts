import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const BGM_KEY = 'cosmic_ambient';
const BGM_URL = 'assets/audio/cosmic_ambient.mp3';

// Warm D-major9 / pentatonic notes (Hz)
const ZOOM_SCALE = [220.0, 246.94, 293.66, 329.63, 369.99, 440.0, 493.88, 587.33];

export class SoundEngine {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastZoomChimeTime = 0;
  private lastZoomBucket = -1;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.65,
      muteStorageKey: 'cosmic_meaning_compass_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preload(): Promise<void> {
    try {
      const res = await this.audio.load({ [BGM_KEY]: BGM_URL });
      this.bgmLoaded = res.loaded.includes(BGM_KEY);
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted && this.bgmLoaded) {
      this.bgmStarted = true;
      this.audio.playBgm(BGM_KEY, { loop: true, volume: 0.85, fadeMs: 1400 });
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted && this.bgmLoaded) {
      this.bgmStarted = true;
      this.audio.playBgm(BGM_KEY, { loop: true, volume: 0.85, fadeMs: 900 });
    }
    return muted;
  }

  /** Soft harmonic chime as perspective zoom crosses smooth intervals */
  public playZoomChime(zoom: number): void {
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || this.audio.isMuted()) return;

    const bucket = Math.min(ZOOM_SCALE.length - 1, Math.max(0, Math.floor(zoom * ZOOM_SCALE.length)));
    const nowMs = performance.now();
    if (bucket === this.lastZoomBucket && nowMs - this.lastZoomChimeTime < 220) return;
    if (nowMs - this.lastZoomChimeTime < 90) return;

    this.lastZoomBucket = bucket;
    this.lastZoomChimeTime = nowMs;

    const freq = ZOOM_SCALE[bucket];
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const hGain = ctx.createGain();
    hGain.gain.setValueAtTime(0.08 + zoom * 0.08, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(out);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 0.7);
    harmonic.stop(now + 0.7);
  }

  /** Lush warm sunrise chord when a dilemma is rewritten and resolved */
  public playResolutionChord(): void {
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || this.audio.isMuted()) return;

    const now = ctx.currentTime;
    // Dmaj9 arpeggio: D4, F#4, A4, C#5, E5, A5
    const notes = [293.66, 369.99, 440.0, 554.37, 659.25, 880.0];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      const peak = idx === 0 ? 0.14 : 0.095;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.85);

      osc.connect(gain);
      gain.connect(out);

      osc.start(start);
      osc.stop(start + 1.9);
    });
  }

  /** Delicate glockenspiel sparkle when catching a Starlight Drift */
  public playStarlightSparkle(): void {
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || this.audio.isMuted()) return;

    const now = ctx.currentTime;
    const freqs = [783.99, 1046.5, 1318.51, 1567.98];

    freqs.forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);

      osc.connect(gain);
      gain.connect(out);

      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  /** Subtle resonant chime when entering the golden alignment zone */
  public playResonantLock(): void {
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || this.audio.isMuted()) return;

    const now = ctx.currentTime;
    [440.0, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      gain.gain.setValueAtTime(0.0001, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.04 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.04 + 0.7);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.75);
    });
  }

  /** Soft tactile glass click for UI buttons */
  public playUiClick(): void {
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || this.audio.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
