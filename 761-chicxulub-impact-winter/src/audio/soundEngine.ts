import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'chicxulub_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    try {
      const res = await this.audio.load({
        bgm: 'assets/audio/impact_winter_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtx(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  playUiClick(): void {
    const nodes = this.getCtx();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.055);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playImpactRumble(): void {
    const nodes = this.getCtx();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    // Deep sub-bass impact drop
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(92, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 1.35);
    subGain.gain.setValueAtTime(0.45, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
    sub.connect(subGain);
    subGain.connect(out);
    sub.start(now);
    sub.stop(now + 1.5);

    // Filtered noise blast
    const bufferSize = Math.floor(ctx.sampleRate * 1.1);
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.32));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(75, now + 1.0);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.32, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(out);
    noise.start(now);
  }

  playShockwavePulse(): void {
    const nodes = this.getCtx();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(65, now + 0.55);
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.55);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  playCardDraw(): void {
    const nodes = this.getCtx();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const freqs = [392, 523.25, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.14, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.26);
    });
  }

  playFossilChime(): void {
    const nodes = this.getCtx();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const freqs = [587.33, 880, 1174.66];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.065;
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.16, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
  }

  playExtinctionAlert(): void {
    const nodes = this.getCtx();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    [311.13, 293.66].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(720, now);
      const t0 = now + idx * 0.16;
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.12, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.28);
    });
  }

  playDefenseLaunch(): void {
    const nodes = this.getCtx();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.45);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.52);
  }
}
