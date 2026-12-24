import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import type { CyclePhase, ShockType } from '../types';

export class SoundEngine {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private pulseTimer = 0;
  private pulseStep = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'tardigrade_tun_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    try {
      const result = await this.audio.load({
        bgm: 'assets/audio/bgm_microscope.mp3',
      });
      this.bgmLoaded = result.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted) {
      this.unlockAndStartBgm();
      this.playUiClick();
    }
    return muted;
  }

  public updateMood(phase: CyclePhase, shockType: ShockType, dt: number): void {
    const ctx = this.audio.context;
    const bgmGain = this.audio.bgmGain;
    if (!ctx || !bgmGain || this.audio.isMuted()) return;

    if (phase === 'warning') {
      this.pulseTimer += dt;
      if (this.pulseTimer >= 0.85) {
        this.pulseTimer = 0;
        this.playWarningPulse(shockType, this.pulseStep++);
      }
    } else if (phase === 'shock') {
      this.pulseTimer += dt;
      if (this.pulseTimer >= 1.15) {
        this.pulseTimer = 0;
        this.playShockAmbientPulse(shockType, this.pulseStep++);
      }
    } else {
      this.pulseTimer = 0;
      this.pulseStep = 0;
    }
  }

  private getSfxBus(): { ctx: AudioContext; out: GainNode } | null {
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || this.audio.isMuted() || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  public playForagePop(isWater: boolean): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isWater ? 'sine' : 'triangle';

    const base = isWater ? 480 + Math.random() * 120 : 340 + Math.random() * 90;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * (isWater ? 1.85 : 1.45), now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playTunGlass(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const notes = [1046.5, 1318.5, 1567.98];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.032;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11 - i * 0.02, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playRehydrateSplash(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const freqs = [392, 523.25, 659.25];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.04;
      osc.frequency.setValueAtTime(freq * 0.85, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.11);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  public playWarningPulse(shockType: ShockType, step: number): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (shockType === 'desiccation') {
      osc.type = 'triangle';
      const f = step % 2 === 0 ? 293.66 : 329.63;
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 1.06, now + 0.22);
    } else if (shockType === 'freeze') {
      osc.type = 'sine';
      const f = step % 2 === 0 ? 880 : 1174.66;
      osc.frequency.setValueAtTime(f, now);
    } else {
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);
      const f = step % 2 === 0 ? 440 : 554.37;
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  private playShockAmbientPulse(shockType: ShockType, step: number): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = shockType === 'uv' ? 'triangle' : 'sine';
    const base =
      shockType === 'desiccation'
        ? 146.83
        : shockType === 'freeze'
          ? 783.99
          : 220;
    osc.frequency.setValueAtTime(base * (step % 2 === 0 ? 1 : 1.12), now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  public playShockStart(shockType: ShockType): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = shockType === 'uv' ? 'sawtooth' : 'triangle';

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(shockType === 'freeze' ? 2200 : 900, now);

    const startF = shockType === 'freeze' ? 980 : shockType === 'uv' ? 520 : 260;
    const endF = shockType === 'freeze' ? 320 : shockType === 'uv' ? 140 : 110;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.45);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.52);
  }

  public playRecoveryChime(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playCraft(kind: 'hatch' | 'moss' | 'dsup'): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const seq =
      kind === 'hatch'
        ? [440, 554.37, 659.25]
        : kind === 'moss'
          ? [329.63, 440, 523.25]
          : [587.33, 880, 1174.66];
    seq.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'dsup' ? 'sine' : 'triangle';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playHurt(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playUiClick(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
