import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private filterNode: BiquadFilterNode | null = null;
  private staticGain: GainNode | null = null;
  private staticSource: AudioBufferSourceNode | null = null;
  private bgmEl: HTMLAudioElement | null = null;
  private bgmMediaSource: MediaElementAudioSourceNode | null = null;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.45,
      sfxVolume: 0.72,
      muteStorageKey: 'doomscroll_firewall_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      accept: 'assets/audio/sfx_accept.wav',
      block: 'assets/audio/sfx_block.wav',
      trap_hit: 'assets/audio/sfx_trap_hit.wav',
      wrong_block: 'assets/audio/sfx_wrong_block.wav',
      shield: 'assets/audio/sfx_shield.wav',
      surge: 'assets/audio/sfx_surge.wav',
      upgrade: 'assets/audio/sfx_upgrade.wav',
      round_clear: 'assets/audio/sfx_round_clear.wav',
      click: 'assets/audio/sfx_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmStarted) {
      if (this.bgmEl && this.bgmEl.paused && !this.audio.isMuted()) {
        this.bgmEl.play().catch(() => {});
      }
      return;
    }
    this.bgmStarted = true;

    const ctx = this.audio.context;
    const bgmGain = this.audio.bgmGain;
    if (!ctx || !bgmGain) {
      // Fallback to built-in playBgm if WebAudio context isn't ready
      this.audio.playBgm('assets/audio/lofi_focus_bgm.mp3', { loop: true, volume: 0.55, fadeMs: 600 });
      return;
    }

    try {
      // Route looping lofi BGM through a dynamic lowpass filter so the soundscape
      // literally clears up and opens into warm crystalline fidelity as focus rises.
      const el = new Audio('assets/audio/lofi_focus_bgm.mp3');
      el.loop = true;
      el.crossOrigin = 'anonymous';
      this.bgmEl = el;

      const src = ctx.createMediaElementSource(el);
      this.bgmMediaSource = src;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 3200;
      filter.Q.value = 0.8;
      this.filterNode = filter;

      src.connect(filter);
      filter.connect(bgmGain);

      // Subtle filtered pink-ish distraction static that fades to 0 when calm
      const bufLen = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < bufLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.96 * b0 + white * 0.04;
        data[i] = b0 * 0.5;
      }
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = 950;
      noiseFilter.Q.value = 1.2;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.0;

      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(bgmGain);
      noiseSrc.start();

      this.staticSource = noiseSrc;
      this.staticGain = noiseGain;

      el.play().catch(() => {});
    } catch {
      this.audio.playBgm('assets/audio/lofi_focus_bgm.mp3', { loop: true, volume: 0.55, fadeMs: 600 });
    }
  }

  /**
   * Modulate ambient lofi clarity based on current focus (0..1) and active threats.
   * High focus + low threats => open, crisp, warm lofi (14kHz cutoff, zero static).
   * Low focus / surge => muffled, tense lo-fi (900Hz cutoff, subtle anxious static).
   */
  updateAmbience(focusRatio: number, activeTraps: number, surgeActive: boolean): void {
    const ctx = this.audio.context;
    if (!ctx) return;
    const now = ctx.currentTime;
    const threat = Math.min(1, activeTraps * 0.16 + (surgeActive ? 0.35 : 0));
    const clarity = Math.max(0, Math.min(1, focusRatio * 0.8 + (1 - threat) * 0.25));

    if (this.filterNode) {
      const targetHz = 750 + Math.pow(clarity, 1.6) * 14500;
      this.filterNode.frequency.setTargetAtTime(targetHz, now, 0.25);
    }
    if (this.staticGain) {
      const targetStatic = Math.max(0, (1 - clarity) * 0.085);
      this.staticGain.gain.setTargetAtTime(targetStatic, now, 0.25);
    }
  }

  play(
    key:
      | 'accept'
      | 'block'
      | 'trap_hit'
      | 'wrong_block'
      | 'shield'
      | 'surge'
      | 'upgrade'
      | 'round_clear'
      | 'click',
    opts?: { rate?: number; volume?: number; jitter?: number },
  ): void {
    this.audio.playSfx(key, opts);
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted && this.bgmEl && this.bgmEl.paused) {
      this.bgmEl.play().catch(() => {});
    }
    return muted;
  }

  dispose(): void {
    try {
      this.staticSource?.stop();
      this.bgmEl?.pause();
      this.bgmMediaSource?.disconnect();
    } catch {
      // ignore teardown audio errors
    }
    this.audio.dispose();
  }
}
