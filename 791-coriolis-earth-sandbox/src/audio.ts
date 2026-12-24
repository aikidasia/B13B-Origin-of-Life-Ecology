import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SandboxAudio {
  private audio: AudioManager;
  private initialized = false;
  private bgmLoaded = false;
  private windNodeStarted = false;

  // Procedural continuous sound graph nodes
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private rumbleOsc: OscillatorNode | null = null;
  private rumbleGain: GainNode | null = null;

  private lastSliderTickMs = 0;
  private lastWarningMs = 0;
  private wasInExtreme = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.55,
      muteStorageKey: 'coriolis-earth-muted',
    });
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.ensureUnlocked();
    const muted = this.audio.toggleMute();
    if (!muted && this.bgmLoaded) {
      this.audio.playBgm('space', { loop: true, volume: 0.36, fadeMs: 400 });
    }
    return muted;
  }

  public ensureUnlocked(): void {
    this.audio.unlock();
    if (!this.initialized) {
      this.initialized = true;
      void this.loadBgm();
    }
    if (!this.windNodeStarted && this.audio.context && this.audio.sfxGain) {
      this.setupProceduralWind(this.audio.context, this.audio.sfxGain);
    }
  }

  private async loadBgm(): Promise<void> {
    try {
      const res = await this.audio.load({
        space: 'assets/audio/bgm_space.mp3',
      });
      if (res.loaded.includes('space')) {
        this.bgmLoaded = true;
        if (!this.audio.isMuted()) {
          this.audio.playBgm('space', { loop: true, volume: 0.36, fadeMs: 900 });
        }
      }
    } catch {
      // Non-fatal if browser blocks audio in headless mode
    }
  }

  private setupProceduralWind(ctx: AudioContext, sfxGain: GainNode): void {
    try {
      // Create 2-second looping pink-ish noise buffer for gale wind
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        output[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.08) * 1.8));
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 260;
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.value = 0.0;

      noiseSource.connect(filter);
      filter.connect(gain);
      gain.connect(sfxGain);
      noiseSource.start();

      // Low sub-rumble for extreme 4x atmospheric strip
      const rumble = ctx.createOscillator();
      rumble.type = 'triangle';
      rumble.frequency.value = 46;

      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.value = 95;

      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0.0;

      rumble.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(sfxGain);
      rumble.start();

      this.windFilter = filter;
      this.windGain = gain;
      this.rumbleOsc = rumble;
      this.rumbleGain = rumbleGain;
      this.windNodeStarted = true;
    } catch {
      // Ignore if AudioContext cannot start yet
    }
  }

  /** Updates continuous wind whoosh and extreme-strip rumble to match live omega. */
  public updateContinuous(omega: number, stripFactor: number, active: boolean): void {
    const ctx = this.audio.context;
    if (!ctx || !this.windGain || !this.windFilter || !this.rumbleGain || !this.rumbleOsc) {
      return;
    }

    const now = ctx.currentTime;
    if (!active || this.audio.isMuted()) {
      this.windGain.gain.setTargetAtTime(0, now, 0.12);
      this.rumbleGain.gain.setTargetAtTime(0, now, 0.12);
      return;
    }

    // Wind volume & pitch rise smoothly from 0.5x to 4.0x
    const norm = Math.max(0, Math.min(1, (omega - 0.5) / 3.5));
    const targetWindGain = 0.015 + Math.pow(norm, 1.75) * 0.26;
    const targetWindFreq = 190 + norm * 720 + Math.sin(now * (2.2 + norm * 5)) * (35 + norm * 95);
    const targetQ = 1.2 + norm * 2.4;

    this.windGain.gain.setTargetAtTime(targetWindGain, now, 0.09);
    this.windFilter.frequency.setTargetAtTime(targetWindFreq, now, 0.09);
    this.windFilter.Q.setTargetAtTime(targetQ, now, 0.1);

    // Extreme 4x rumble
    const targetRumbleGain = stripFactor > 0.15 ? (stripFactor - 0.15) * 0.24 : 0;
    this.rumbleGain.gain.setTargetAtTime(targetRumbleGain, now, 0.12);
    this.rumbleOsc.frequency.setTargetAtTime(42 + stripFactor * 16, now, 0.12);

    // Warning chime when entering extreme strip threshold
    const inExtreme = omega >= 3.55;
    if (inExtreme && !this.wasInExtreme) {
      this.playExtremeWarning();
    }
    this.wasInExtreme = inExtreme;
  }

  public playSliderTick(omega: number): void {
    this.ensureUnlocked();
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain || this.audio.isMuted()) return;

    const nowMs = performance.now();
    if (nowMs - this.lastSliderTickMs < 48) return;
    this.lastSliderTickMs = nowMs;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const pitch = 240 + ((omega - 0.5) / 3.5) * 440;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.12, now + 0.035);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);

    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playPresetChime(omega: number): void {
    this.ensureUnlocked();
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain || this.audio.isMuted()) return;

    const now = ctx.currentTime;
    const baseFreq = omega <= 0.6 ? 220 : omega <= 1.1 ? 330 : omega <= 2.2 ? 440 : 587.33;

    [1, 1.5].forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(baseFreq * mult, now + idx * 0.045);

      gain.gain.setValueAtTime(0.001, now + idx * 0.045);
      gain.gain.linearRampToValueAtTime(0.11 / (idx + 1), now + idx * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.22);

      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.24);
    });
  }

  public playExtremeWarning(): void {
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain || this.audio.isMuted()) return;

    const nowMs = performance.now();
    if (nowMs - this.lastWarningMs < 2400) return;
    this.lastWarningMs = nowMs;

    const now = ctx.currentTime;
    // Two-pulse sci-fi atmospheric strip alert chime
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(740, t);
      osc.frequency.exponentialRampToValueAtTime(420, t + 0.12);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1400;

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 0.15);
    }
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
