import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

export class LoomAudio {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastPulseSfxTime = 0;

  // Gentle feedback-loop harmonic hum
  private humGain: GainNode | null = null;
  private humOscA: OscillatorNode | null = null;
  private humOscB: OscillatorNode | null = null;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'synapse_loom_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async preload(): Promise<void> {
    try {
      const res = await this.audio.load({ bgm: 'assets/audio/ambient_loom.mp3' });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStart(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
    this.ensureHumNodes();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
    return muted;
  }

  private ensureHumNodes(): void {
    const ctx = this.audio.context;
    const sfxOut = this.audio.sfxGain;
    if (!ctx || !sfxOut || this.humGain) return;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 130.81; // C3

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.value = 196.0; // G3

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(sfxOut);

    oscA.start();
    oscB.start();

    this.humGain = gain;
    this.humOscA = oscA;
    this.humOscB = oscB;
  }

  updateFeedbackHum(activeLoopCount: number): void {
    const ctx = this.audio.context;
    if (!ctx || !this.humGain) return;
    const target = activeLoopCount > 0 && !this.audio.isMuted()
      ? Math.min(0.055, 0.025 + activeLoopCount * 0.012)
      : 0.0001;
    this.humGain.gain.setTargetAtTime(target, ctx.currentTime, 0.25);
  }

  private playTone(
    freq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    delay = 0,
    detune = 0
  ): void {
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || this.audio.isMuted()) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (detune !== 0) osc.detune.setValueAtTime(detune, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playUiClick(): void {
    this.unlockAndStart();
    this.playTone(587.33, 0.09, 0.08, 'sine');
    this.playTone(880, 0.07, 0.04, 'triangle', 0.02);
  }

  playPlace(rowNorm: number): void {
    this.unlockAndStart();
    const idx = Math.max(0, Math.min(PENTATONIC_HZ.length - 1, Math.round((1 - rowNorm) * (PENTATONIC_HZ.length - 2))));
    const base = PENTATONIC_HZ[idx];
    this.playTone(base, 0.34, 0.14, 'sine');
    this.playTone(base * 1.5, 0.28, 0.06, 'triangle', 0.03);
  }

  playWire(rowNorm: number): void {
    this.unlockAndStart();
    const idx = Math.max(0, Math.min(PENTATONIC_HZ.length - 2, Math.round((1 - rowNorm) * (PENTATONIC_HZ.length - 3))));
    const n1 = PENTATONIC_HZ[idx];
    const n2 = PENTATONIC_HZ[idx + 1];
    this.playTone(n1, 0.24, 0.11, 'sine');
    this.playTone(n2, 0.32, 0.12, 'triangle', 0.06);
  }

  playRemove(): void {
    this.unlockAndStart();
    this.playTone(329.63, 0.12, 0.09, 'triangle');
    this.playTone(220.0, 0.15, 0.08, 'sine', 0.045);
  }

  playPulseArrive(stabilized: boolean, amplified: boolean): void {
    const ctx = this.audio.context;
    if (!ctx || this.audio.isMuted()) return;
    const now = ctx.currentTime;
    if (now - this.lastPulseSfxTime < 0.28) return;
    this.lastPulseSfxTime = now;

    const base = amplified ? 659.25 : stabilized ? 523.25 : 440.0;
    this.playTone(base, 0.22, 0.045, 'sine');
    if (stabilized) {
      this.playTone(base * 1.5, 0.26, 0.03, 'triangle', 0.04);
    }
  }

  playLoopStabilize(): void {
    this.unlockAndStart();
    const chord = [261.63, 329.63, 392.0, 523.25];
    chord.forEach((hz, i) => {
      this.playTone(hz, 0.78, 0.09, i % 2 === 0 ? 'sine' : 'triangle', i * 0.055);
    });
  }

  playLevelComplete(): void {
    this.unlockAndStart();
    // Radiant Lydian chord swell
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33, 739.99, 783.99];
    notes.forEach((hz, i) => {
      this.playTone(hz, 1.35, 0.095, i < 3 ? 'sine' : 'triangle', i * 0.075);
    });
  }

  dispose(): void {
    try {
      this.humOscA?.stop();
      this.humOscB?.stop();
    } catch {
      // ignore
    }
    this.audio.dispose();
  }
}
