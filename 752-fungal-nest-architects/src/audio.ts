import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'dig'
  | 'snip'
  | 'chirp'
  | 'bio'
  | 'mold'
  | 'swat'
  | 'hatch'
  | 'click'
  | 'victory'
  | 'gameover';

export class NestAudio {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastPlayed: Record<string, number> = {};

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.55,
      muteStorageKey: 'fungal_nest_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async init(): Promise<void> {
    try {
      const res = await this.audio.load({ bgm: 'assets/audio/bgm_nest.mp3' });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 700 });
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  public playSfx(name: SfxName): void {
    if (this.audio.isMuted()) return;
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest || ctx.state !== 'running') return;

    const nowMs = performance.now();
    const minGap = name === 'snip' || name === 'chirp' || name === 'bio' ? 280 : 90;
    if (nowMs - (this.lastPlayed[name] ?? 0) < minGap) return;
    this.lastPlayed[name] = nowMs;

    const t = ctx.currentTime;

    switch (name) {
      case 'click':
        this.tone(ctx, dest, 540, 680, 0.055, 'triangle', 0.14, t);
        break;
      case 'dig':
        this.noiseBurst(ctx, dest, 0.16, 420, 1.4, 0.28, t);
        this.tone(ctx, dest, 150, 78, 0.15, 'sine', 0.22, t);
        break;
      case 'snip':
        this.noiseBurst(ctx, dest, 0.045, 2200, 3.0, 0.12, t);
        this.tone(ctx, dest, 920, 620, 0.05, 'triangle', 0.09, t);
        break;
      case 'chirp':
        this.tone(ctx, dest, 1280, 1620, 0.06, 'sine', 0.07, t);
        break;
      case 'bio':
        this.tone(ctx, dest, 660, 990, 0.16, 'sine', 0.11, t);
        this.tone(ctx, dest, 990, 1320, 0.18, 'sine', 0.07, t + 0.05);
        break;
      case 'mold':
        this.tone(ctx, dest, 310, 210, 0.26, 'sawtooth', 0.12, t);
        this.tone(ctx, dest, 240, 165, 0.26, 'triangle', 0.14, t + 0.12);
        break;
      case 'swat':
        this.noiseBurst(ctx, dest, 0.07, 1400, 1.8, 0.18, t);
        this.tone(ctx, dest, 460, 260, 0.09, 'square', 0.1, t);
        break;
      case 'hatch':
        this.tone(ctx, dest, 523.25, 659.25, 0.12, 'triangle', 0.14, t);
        this.tone(ctx, dest, 783.99, 1046.5, 0.18, 'sine', 0.12, t + 0.07);
        break;
      case 'victory': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => {
          this.tone(ctx, dest, n, n * 1.01, 0.28, 'triangle', 0.18, t + i * 0.11);
        });
        break;
      }
      case 'gameover': {
        const notes = [392, 349.23, 311.13, 261.63];
        notes.forEach((n, i) => {
          this.tone(ctx, dest, n, n * 0.98, 0.28, 'sine', 0.16, t + i * 0.14);
        });
        break;
      }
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
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), startTime + dur);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + Math.min(0.015, dur * 0.25));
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
    filterFreq: number,
    q: number,
    vol: number,
    startTime: number,
  ): void {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(startTime);
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
