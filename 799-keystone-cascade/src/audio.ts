import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'select'
  | 'rewild'
  | 'purge'
  | 'bridge'
  | 'cascade'
  | 'collapse'
  | 'wildfire'
  | 'migration'
  | 'victory'
  | 'defeat'
  | 'error';

export class GameAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastPlayed: Record<string, number> = {};

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'keystone_cascade_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/bgm_biome.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  play(name: SfxName): void {
    if (this.manager.isMuted()) return;
    const ctx = this.manager.context;
    const dest = this.manager.sfxGain;
    if (!ctx || !dest) return;

    const nowMs = performance.now();
    const minGap = name === 'cascade' ? 1400 : name === 'wildfire' ? 800 : 60;
    if (this.lastPlayed[name] && nowMs - this.lastPlayed[name] < minGap) {
      return;
    }
    this.lastPlayed[name] = nowMs;

    const t = ctx.currentTime;
    switch (name) {
      case 'select':
        this.tone(ctx, dest, 520, 680, 0.06, 'sine', 0.14, t);
        break;
      case 'rewild':
        this.tone(ctx, dest, 330, 495, 0.18, 'triangle', 0.22, t);
        this.tone(ctx, dest, 495, 660, 0.24, 'sine', 0.18, t + 0.07);
        this.tone(ctx, dest, 660, 990, 0.26, 'sine', 0.12, t + 0.14);
        break;
      case 'purge':
        this.tone(ctx, dest, 440, 140, 0.18, 'sawtooth', 0.18, t);
        this.noiseBurst(ctx, dest, 0.14, 1400, 0.16, t);
        break;
      case 'bridge':
        this.tone(ctx, dest, 293.66, 440, 0.14, 'triangle', 0.2, t);
        this.tone(ctx, dest, 440, 587.33, 0.22, 'sine', 0.18, t + 0.08);
        break;
      case 'cascade':
        this.tone(ctx, dest, 220, 155, 0.28, 'sawtooth', 0.16, t);
        this.tone(ctx, dest, 185, 130, 0.3, 'triangle', 0.18, t + 0.16);
        break;
      case 'collapse':
        this.tone(ctx, dest, 196, 72, 0.52, 'sawtooth', 0.22, t);
        this.tone(ctx, dest, 146, 58, 0.55, 'triangle', 0.2, t + 0.06);
        break;
      case 'wildfire':
        this.noiseBurst(ctx, dest, 0.35, 950, 0.22, t);
        this.tone(ctx, dest, 160, 95, 0.3, 'sawtooth', 0.12, t);
        break;
      case 'migration':
        this.noiseBurst(ctx, dest, 0.28, 1800, 0.14, t);
        this.tone(ctx, dest, 340, 560, 0.26, 'sine', 0.14, t);
        break;
      case 'victory': {
        const notes = [392, 493.88, 587.33, 783.99];
        notes.forEach((f, idx) => {
          this.tone(ctx, dest, f, f * 1.005, 0.34, 'triangle', 0.2, t + idx * 0.1);
        });
        break;
      }
      case 'defeat': {
        const notes = [293.66, 261.63, 220, 164.81];
        notes.forEach((f, idx) => {
          this.tone(ctx, dest, f, f * 0.98, 0.4, 'sawtooth', 0.16, t + idx * 0.13);
        });
        break;
      }
      case 'error':
        this.tone(ctx, dest, 180, 140, 0.1, 'square', 0.1, t);
        break;
    }
  }

  private tone(
    ctx: AudioContext,
    dest: AudioNode,
    f0: number,
    f1: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    startTime: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), startTime + dur);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + Math.min(0.02, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  private noiseBurst(
    ctx: AudioContext,
    dest: AudioNode,
    dur: number,
    cutoffHz: number,
    vol: number,
    startTime: number,
  ): void {
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoffHz, startTime);
    filter.Q.setValueAtTime(1.4, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(startTime);
    src.stop(startTime + dur + 0.02);
  }
}
