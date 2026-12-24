import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class AtmosphericAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastSfxTime = new Map<string, number>();

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'aerosol_atlas_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async initAndUnlock(): Promise<void> {
    this.manager.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      try {
        await this.manager.load({
          bgm: 'assets/audio/ambient_atmosphere.mp3',
        });
      } catch {
        // Continue gracefully with procedural SFX if BGM fails to decode
      }
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 1200 });
    }
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  private canPlay(key: string, gapMs: number): boolean {
    if (this.manager.isMuted()) return false;
    const ctx = this.manager.context;
    if (!ctx || ctx.state !== 'running') return false;
    const now = performance.now();
    const prev = this.lastSfxTime.get(key) ?? 0;
    if (now - prev < gapMs) return false;
    this.lastSfxTime.set(key, now);
    return true;
  }

  private getBus(): { ctx: AudioContext; out: GainNode } | null {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || ctx.state !== 'running' || this.manager.isMuted()) {
      return null;
    }
    return { ctx, out };
  }

  playNodePlace(): void {
    if (!this.canPlay('nodePlace', 80)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;

    // Resonant wind-chime fifth
    [523.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t + 0.28 + i * 0.04);
      gain.gain.setValueAtTime(0.001, t + i * 0.04);
      gain.gain.linearRampToValueAtTime(0.14 - i * 0.03, t + 0.02 + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.34 + i * 0.04);
      osc.connect(gain).connect(out);
      osc.start(t + i * 0.04);
      osc.stop(t + 0.38 + i * 0.04);
    });
  }

  playNodeRemove(): void {
    if (!this.canPlay('nodeRemove', 80)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(210, t + 0.16);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  playAmazonFertilize(): void {
    if (!this.canPlay('amazon', 260)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33]; // G4, B4, D5 warm lush triad
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.045);
      gain.gain.setValueAtTime(0.001, t + idx * 0.045);
      gain.gain.linearRampToValueAtTime(0.09, t + idx * 0.045 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + idx * 0.045 + 0.36);
      osc.connect(gain).connect(out);
      osc.start(t + idx * 0.045);
      osc.stop(t + idx * 0.045 + 0.4);
    });
  }

  playAlgalBloom(): void {
    if (!this.canPlay('bloom', 320)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    // Shimmering bioluminescent aquatic arpeggio
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      const start = t + idx * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.085, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.48);
      osc.connect(gain).connect(out);
      osc.start(start);
      osc.stop(start + 0.52);
    });
  }

  playRainSeed(): void {
    if (!this.canPlay('rain', 350)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    [659.25, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.06);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t + 0.25 + i * 0.06);
      gain.gain.setValueAtTime(0.001, t + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.02 + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.3 + i * 0.06);
      osc.connect(gain).connect(out);
      osc.start(t + i * 0.06);
      osc.stop(t + 0.34 + i * 0.06);
    });
  }

  playCityFilter(): void {
    if (!this.canPlay('filter', 120)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.16);
    gain.gain.setValueAtTime(0.13, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  playCityAlert(): void {
    if (!this.canPlay('cityAlert', 1800)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(310, t + offset);
      gain.gain.setValueAtTime(0.001, t + offset);
      gain.gain.linearRampToValueAtTime(0.09, t + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + offset + 0.11);
      osc.connect(gain).connect(out);
      osc.start(t + offset);
      osc.stop(t + offset + 0.13);
    });
  }

  playVolcanoErupt(): void {
    if (!this.canPlay('volcano', 500)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;

    // Deep filtered rumble using brown-ish noise buffer
    const duration = 0.7;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.05 * white) / 1.05;
      data[i] = last * 3.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, t);
    filter.frequency.exponentialRampToValueAtTime(75, t + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.26, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    noise.connect(filter).connect(gain).connect(out);
    noise.start(t);
    noise.stop(t + duration);
  }

  playAshDisperse(): void {
    if (!this.canPlay('disperse', 100)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(280, t + 0.22);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.27);
  }

  playStardust(): void {
    if (!this.canPlay('stardust', 400)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    [1046.5, 1318.5, 1567.98].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.05);
      gain.gain.setValueAtTime(0.001, t + i * 0.05);
      gain.gain.linearRampToValueAtTime(0.075, t + i * 0.05 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.05 + 0.42);
      osc.connect(gain).connect(out);
      osc.start(t + i * 0.05);
      osc.stop(t + i * 0.05 + 0.45);
    });
  }

  playSatelliteToggle(enabled: boolean): void {
    if (!this.canPlay('sat', 90)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(enabled ? 480 : 720, t);
    osc.frequency.exponentialRampToValueAtTime(enabled ? 860 : 420, t + 0.14);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  playCycleComplete(): void {
    if (!this.canPlay('cycle', 400)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const st = t + i * 0.08;
      osc.frequency.setValueAtTime(freq, st);
      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(0.12, st + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, st + 0.55);
      osc.connect(gain).connect(out);
      osc.start(st);
      osc.stop(st + 0.58);
    });
  }

  playGameOver(): void {
    if (!this.canPlay('gameover', 400)) return;
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const t = ctx.currentTime;
    [392, 349.23, 293.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 600;
      const st = t + i * 0.16;
      osc.frequency.setValueAtTime(freq, st);
      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(0.09, st + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, st + 0.5);
      osc.connect(filter).connect(gain).connect(out);
      osc.start(st);
      osc.stop(st + 0.55);
    });
  }
}
