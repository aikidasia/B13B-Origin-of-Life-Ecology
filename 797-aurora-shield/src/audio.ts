import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import type { GasSpeciesId } from './types';

export class AuroraAudio {
  private manager: AudioManager;
  private initialized = false;
  private loaded = false;

  // Continuous reactive synth nodes (attached to manager.context -> manager.sfxGain)
  private windNoiseGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private harmonicOsc: OscillatorNode | null = null;
  private harmonicGain: GainNode | null = null;

  private lastChimeTime = 0;
  private lastDeflectTime = 0;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.65,
      muteStorageKey: 'aurora_shield_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    const next = this.manager.toggleMute();
    if (!next && this.initialized) {
      this.ensureBgmPlaying();
    }
    return next;
  }

  public unlockAndStart(): void {
    this.manager.unlock();
    if (!this.initialized) {
      this.initialized = true;
      this.setupReactiveSynths();
      void this.loadBgm();
    } else {
      this.ensureBgmPlaying();
    }
  }

  private async loadBgm(): Promise<void> {
    try {
      const result = await this.manager.load({
        bgm: 'assets/audio/aurora_bgm.mp3',
      });
      if (result.loaded.includes('bgm')) {
        this.loaded = true;
        this.ensureBgmPlaying();
      }
    } catch {
      // Fallback gracefully to procedural synths if audio decode fails
    }
  }

  private ensureBgmPlaying(): void {
    if (this.loaded && !this.manager.isMuted()) {
      this.manager.playBgm('bgm', { loop: true, volume: 0.45, fadeMs: 1200 });
    }
  }

  private setupReactiveSynths(): void {
    const ctx = this.manager.context;
    const sfxGain = this.manager.sfxGain;
    if (!ctx || !sfxGain) return;

    try {
      // 1. Solar wind filtered pink-ish noise hum
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.015) * 0.6;
      }

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      noiseSrc.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 220;
      filter.Q.value = 1.6;

      const windGain = ctx.createGain();
      windGain.gain.value = 0.0;

      noiseSrc.connect(filter);
      filter.connect(windGain);
      windGain.connect(sfxGain);
      noiseSrc.start();

      this.windFilter = filter;
      this.windNoiseGain = windGain;

      // 2. Dipole magnetic resonance hum
      const drone = ctx.createOscillator();
      drone.type = 'sine';
      drone.frequency.value = 110;
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.0;
      drone.connect(droneGain);
      droneGain.connect(sfxGain);
      drone.start();

      this.droneOsc = drone;
      this.droneGain = droneGain;

      // 3. Aurora harmonic shimmer overtone
      const harmonic = ctx.createOscillator();
      harmonic.type = 'triangle';
      harmonic.frequency.value = 330;
      const harmonicGain = ctx.createGain();
      harmonicGain.gain.value = 0.0;
      harmonic.connect(harmonicGain);
      harmonicGain.connect(sfxGain);
      harmonic.start();

      this.harmonicOsc = harmonic;
      this.harmonicGain = harmonicGain;
    } catch {
      // Ignore if AudioContext is restricted
    }
  }

  public updateContinuous(
    active: boolean,
    stormStrength: number,
    dipoleTilt: number,
    resonanceQuality: number,
    species: GasSpeciesId
  ): void {
    const ctx = this.manager.context;
    if (!ctx || !this.windNoiseGain || !this.windFilter || !this.droneOsc || !this.droneGain || !this.harmonicOsc || !this.harmonicGain) {
      return;
    }

    const now = ctx.currentTime;
    const normStorm = Math.max(0, Math.min(1, stormStrength / 100));

    if (!active || this.manager.isMuted()) {
      this.windNoiseGain.gain.setTargetAtTime(0, now, 0.15);
      this.droneGain.gain.setTargetAtTime(0, now, 0.15);
      this.harmonicGain.gain.setTargetAtTime(0, now, 0.15);
      return;
    }

    // Solar wind hum scales with storm strength
    this.windFilter.frequency.setTargetAtTime(160 + normStorm * 620, now, 0.12);
    this.windNoiseGain.gain.setTargetAtTime(0.025 + normStorm * 0.09, now, 0.12);

    // Dipole resonance pitch bends subtly with tilt
    const baseFreq = species === 'O_HIGH' ? 146.83 : species === 'O_MID' ? 130.81 : 164.81; // D3 / C3 / E3
    const tiltFactor = 1 + (dipoleTilt / 45) * 0.12;
    this.droneOsc.frequency.setTargetAtTime(baseFreq * tiltFactor, now, 0.08);
    this.droneGain.gain.setTargetAtTime(0.025 + resonanceQuality * 0.045, now, 0.1);

    // Crystalline fifth overtone blooms when well-tuned
    this.harmonicOsc.frequency.setTargetAtTime(baseFreq * 2.996 * tiltFactor, now, 0.08);
    this.harmonicGain.gain.setTargetAtTime(Math.max(0, resonanceQuality - 0.35) * 0.055, now, 0.12);
  }

  public playSpeciesSelect(species: GasSpeciesId): void {
    const ctx = this.manager.context;
    const sfxGain = this.manager.sfxGain;
    if (!ctx || !sfxGain || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const freqs =
      species === 'O_HIGH'
        ? [587.33, 880.0] // D5 -> A5
        : species === 'O_MID'
          ? [523.25, 783.99] // C5 -> G5
          : [659.25, 987.77]; // E5 -> B5

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.055 + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.38);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.4);
    });
  }

  public playAuroraChime(species: GasSpeciesId): void {
    const ctx = this.manager.context;
    const sfxGain = this.manager.sfxGain;
    if (!ctx || !sfxGain || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    if (now - this.lastChimeTime < 0.35) return;
    this.lastChimeTime = now;

    const scale =
      species === 'O_HIGH'
        ? [587.33, 739.99, 880, 1174.66]
        : species === 'O_MID'
          ? [523.25, 659.25, 783.99, 1046.5]
          : [659.25, 783.99, 987.77, 1318.51];
    const freq = scale[Math.floor(Math.random() * scale.length)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.55);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.68);
  }

  public playSubstormAlert(): void {
    const ctx = this.manager.context;
    const sfxGain = this.manager.sfxGain;
    if (!ctx || !sfxGain || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(660, t + 0.12);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 0.16);
    }
  }

  public playDensityShift(): void {
    const ctx = this.manager.context;
    const sfxGain = this.manager.sfxGain;
    if (!ctx || !sfxGain || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.5);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  public playEchoPulse(success?: boolean): void {
    const ctx = this.manager.context;
    const sfxGain = this.manager.sfxGain;
    if (!ctx || !sfxGain || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = success === false ? 'sawtooth' : 'sine';
    const startFreq = success === true ? 740 : success === false ? 190 : 480;
    const endFreq = success === true ? 1108.73 : success === false ? 110 : 320;

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.28);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(success === false ? 0.12 : 0.1, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  public playShieldBreach(): void {
    const ctx = this.manager.context;
    const sfxGain = this.manager.sfxGain;
    if (!ctx || !sfxGain || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    if (now - this.lastDeflectTime < 0.22) return;
    this.lastDeflectTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.18);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playShiftComplete(): void {
    const ctx = this.manager.context;
    const sfxGain = this.manager.sfxGain;
    if (!ctx || !sfxGain || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, i) => {
      const t = now + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.11, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
