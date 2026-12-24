import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'build'
  | 'upgrade'
  | 'breakthrough'
  | 'event'
  | 'warn'
  | 'victory';

const AUDIO_TRACKS: Record<string, string> = {
  bgm_valley: 'assets/audio/bgm_valley.mp3',
  click: 'assets/audio/sfx_click.wav',
  build: 'assets/audio/sfx_build.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
  breakthrough: 'assets/audio/sfx_breakthrough.wav',
  event: 'assets/audio/sfx_event.wav',
  warn: 'assets/audio/sfx_warn.wav',
  victory: 'assets/audio/sfx_victory.wav',
};

export class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private murmurGain: GainNode | null = null;
  private murmurFilter: BiquadFilterNode | null = null;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.65,
      muteStorageKey: 'myths_of_scale_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public unlockAndStart(): void {
    this.manager.unlock();
    if (!this.loaded) {
      this.loaded = true;
      this.manager.load(AUDIO_TRACKS).then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm('bgm_valley', { loop: true, volume: 0.42, fadeMs: 900 });
        }
        this.initCrowdAmbience();
      });
    } else if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm_valley', { loop: true, volume: 0.42, fadeMs: 600 });
      this.initCrowdAmbience();
    }
  }

  /**
   * Subtle procedural warm crowd murmur + river breeze layered onto the shared
   * AudioContext/bgmGain so mute & unlock work seamlessly.
   */
  private initCrowdAmbience(): void {
    if (this.murmurGain || !this.manager.context || !this.manager.bgmGain) return;
    try {
      const ctx = this.manager.context;
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const out = noiseBuffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.03 * white) / 1.03;
        out[i] = last * 3.2;
      }

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.value = 0.015;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.manager.bgmGain);
      source.start();

      this.murmurFilter = filter;
      this.murmurGain = gain;
    } catch {
      // Non-fatal if browser audio node creation is restricted
    }
  }

  public updateEraAmbience(population: number): void {
    if (!this.murmurGain || !this.murmurFilter || !this.manager.context) return;
    const t = Math.min(1, Math.log10(Math.max(10, population) / 30) / 3.25);
    const now = this.manager.context.currentTime;
    this.murmurGain.gain.setTargetAtTime(0.014 + t * 0.055, now, 0.4);
    this.murmurFilter.frequency.setTargetAtTime(300 + t * 240, now, 0.4);
  }

  public playSfx(key: SfxKey): void {
    this.manager.playSfx(key, { jitter: 0.04 });
  }

  public toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
