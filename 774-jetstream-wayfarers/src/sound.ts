import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastJetWhooshAt = 0;
  private lastRefuelChimeAt = 0;
  private lastStormWarnAt = 0;
  private lastCityStaticAt = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.72,
      muteStorageKey: 'jetstream_wayfarers_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    try {
      const res = await this.audio.load({
        bgm: 'assets/audio/bgm_migration.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.45, fadeMs: 900 });
    }
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtx(): { ctx: AudioContext; out: GainNode } | null {
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || this.audio.isMuted()) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return { ctx, out };
  }

  public playClick(): void {
    const r = this.getCtx();
    if (!r) return;
    const { ctx, out } = r;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.055);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  public playJetstreamWhoosh(): void {
    const now = performance.now();
    if (now - this.lastJetWhooshAt < 650) return;
    this.lastJetWhooshAt = now;
    const r = this.getCtx();
    if (!r) return;
    const { ctx, out } = r;
    const t = ctx.currentTime;

    // Filtered noise burst for crisp wind rush
    const duration = 0.52;
    const bufLen = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.7;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, t);
    filter.frequency.setValueAtTime(340, t);
    filter.frequency.exponentialRampToValueAtTime(1450, t + 0.22);
    filter.frequency.exponentialRampToValueAtTime(520, t + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(t);
    noise.stop(t + duration);

    // Subtle airy harmonic sheen
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, t);
    osc.frequency.exponentialRampToValueAtTime(783.99, t + 0.3);
    og.gain.setValueAtTime(0.001, t);
    og.gain.linearRampToValueAtTime(0.06, t + 0.08);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    osc.connect(og);
    og.connect(out);
    osc.start(t);
    osc.stop(t + 0.38);
  }

  public playRefuelChime(): void {
    const now = performance.now();
    if (now - this.lastRefuelChimeAt < 550) return;
    this.lastRefuelChimeAt = now;
    const r = this.getCtx();
    if (!r) return;
    const { ctx, out } = r;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  public playScoutPing(): void {
    const r = this.getCtx();
    if (!r) return;
    const { ctx, out } = r;
    const t = ctx.currentTime;

    [880, 1318.5].forEach((freq, idx) => {
      const start = t + idx * 0.1;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, start + 0.35);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  public playSplitFlutter(): void {
    const r = this.getCtx();
    if (!r) return;
    const { ctx, out } = r;
    const t = ctx.currentTime;

    for (let i = 0; i < 4; i++) {
      const start = t + i * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360 + i * 95, start);
      osc.frequency.exponentialRampToValueAtTime(220 + i * 70, start + 0.05);
      gain.gain.setValueAtTime(0.13, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.06);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.065);
    }
  }

  public playStormWarning(): void {
    const now = performance.now();
    if (now - this.lastStormWarnAt < 900) return;
    this.lastStormWarnAt = now;
    const r = this.getCtx();
    if (!r) return;
    const { ctx, out } = r;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(98, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.35);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.2, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  public playCityStatic(): void {
    const now = performance.now();
    if (now - this.lastCityStaticAt < 950) return;
    this.lastCityStaticAt = now;
    const r = this.getCtx();
    if (!r) return;
    const { ctx, out } = r;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(290, t);
    osc.frequency.linearRampToValueAtTime(245, t + 0.14);
    osc.frequency.linearRampToValueAtTime(310, t + 0.26);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  public playGoalFanfare(): void {
    const r = this.getCtx();
    if (!r) return;
    const { ctx, out } = r;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  public playFailTone(): void {
    const r = this.getCtx();
    if (!r) return;
    const { ctx, out } = r;
    const t = ctx.currentTime;
    const notes = [349.23, 311.13, 261.63];
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
