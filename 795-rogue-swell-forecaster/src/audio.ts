import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class ForecasterAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastDialSfxMs = 0;
  private lastCreakSfxMs = 0;
  private lastAlarmSfxMs = 0;

  constructor(initialMuted = false) {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muted: initialMuted,
      muteStorageKey: 'rogue_swell_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async preload(): Promise<void> {
    try {
      const res = await this.mgr.load({
        bgm: 'assets/audio/bgm_abyss.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted && this.bgmLoaded) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  public toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  public setMuted(muted: boolean): void {
    this.mgr.setMuted(muted);
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  private getSynthBus(): { ctx: AudioContext; out: GainNode } | null {
    if (this.mgr.isMuted()) return null;
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  /** Crisp mechanical oscilloscope dial click */
  public playDialClick(pitchNorm = 0.5): void {
    const nowMs = performance.now();
    if (nowMs - this.lastDialSfxMs < 55) return;
    this.lastDialSfxMs = nowMs;

    const bus = this.getSynthBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 520 + pitchNorm * 420;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, t + 0.032);

    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.04);
  }

  /** Harmonic lock ping when oscilloscope syncs with ocean buoys */
  public playSyncLock(): void {
    const bus = this.getSynthBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;

    [660, 990].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.06);
      gain.gain.setValueAtTime(0.001, t + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.14, t + idx * 0.06 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.28);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t + idx * 0.06);
      osc.stop(t + idx * 0.06 + 0.3);
    });
  }

  /** Sonar blip when placing/moving a ship waypoint */
  public playWaypointPing(): void {
    const bus = this.getSynthBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, t);
    osc.frequency.exponentialRampToValueAtTime(840, t + 0.11);

    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  /** Low metallic hull creak + sonar caution when entering >23m waves */
  public playHullCreak(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastCreakSfxMs < 550) return;
    this.lastCreakSfxMs = nowMs;

    const bus = this.getSynthBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, t);
    osc.frequency.linearRampToValueAtTime(78, t + 0.22);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(240, t);
    filter.Q.setValueAtTime(4.5, t);

    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.27);
  }

  /** Urgent sonar warning pulse when rogue wave looms near a ship */
  public playRogueWarning(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastAlarmSfxMs < 950) return;
    this.lastAlarmSfxMs = nowMs;

    const bus = this.getSynthBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;

    for (let i = 0; i < 2; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const st = t + i * 0.11;
      osc.frequency.setValueAtTime(740, st);
      gain.gain.setValueAtTime(0.075, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.08);
      osc.connect(gain);
      gain.connect(out);
      osc.start(st);
      osc.stop(st + 0.09);
    }
  }

  /** Dramatic hull fracture crunch + sub-bass wave impact */
  public playHullFracture(): void {
    const bus = this.getSynthBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;

    // Sub-bass impact drop
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(120, t);
    sub.frequency.exponentialRampToValueAtTime(28, t + 0.55);
    subGain.gain.setValueAtTime(0.38, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
    sub.connect(subGain);
    subGain.connect(out);
    sub.start(t);
    sub.stop(t + 0.65);

    // Filtered noise metallic shatter
    const bufLen = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(680, t);
    bp.frequency.exponentialRampToValueAtTime(160, t + 0.42);
    bp.Q.setValueAtTime(1.8, t);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.34, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.44);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(out);
    noise.start(t);
  }

  /** Storm surge squall sweep */
  public playStormSurge(): void {
    const bus = this.getSynthBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;

    const bufLen = Math.floor(ctx.sampleRate * 1.1);
    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(220, t);
    filter.frequency.exponentialRampToValueAtTime(920, t + 0.55);
    filter.frequency.exponentialRampToValueAtTime(280, t + 1.05);
    filter.Q.setValueAtTime(3.2, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.22, t + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(t);
  }

  /** Crisp maritime safe-arrival harmonic chime */
  public playSafeArrival(): void {
    const bus = this.getSynthBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const st = t + idx * 0.065;
      osc.frequency.setValueAtTime(freq, st);
      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(0.13, st + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.38);
      osc.connect(gain);
      gain.connect(out);
      osc.start(st);
      osc.stop(st + 0.42);
    });
  }

  public dispose(): void {
    this.mgr.dispose();
  }
}
