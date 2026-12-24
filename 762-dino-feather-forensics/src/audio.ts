import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'uv_toggle'
  | 'microscope'
  | 'spectroscope'
  | 'quill_check'
  | 'brush_paint'
  | 'mixup_buzz'
  | 'case_complete'
  | 'ui_click';

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/studio_bgm.mp3',
  uv_toggle: 'assets/audio/sfx_uv_toggle.wav',
  microscope: 'assets/audio/sfx_microscope.wav',
  spectroscope: 'assets/audio/sfx_spectroscope.wav',
  quill_check: 'assets/audio/sfx_quill_check.wav',
  brush_paint: 'assets/audio/sfx_brush_paint.wav',
  mixup_buzz: 'assets/audio/sfx_mixup_buzz.wav',
  case_complete: 'assets/audio/sfx_case_complete.wav',
  ui_click: 'assets/audio/sfx_ui_click.wav',
};

export class StudioAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'dino_forensics_mute_v1',
      defaultSfxMinGapMs: 45,
    });
  }

  async initOnGesture(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load(AUDIO_TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  playSfx(name: SfxName, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (!this.loaded) return;
    this.mgr.playSfx(name, {
      volume: opts?.volume ?? 0.75,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
