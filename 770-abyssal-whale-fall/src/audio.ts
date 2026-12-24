import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.42,
  sfxVolume: 0.65,
  muteStorageKey: 'abyssal_whale_fall_muted',
  defaultSfxMinGapMs: 60,
});

let loaded = false;
let bgmStarted = false;

export async function initAudioAssets(): Promise<void> {
  if (loaded) return;
  loaded = true;
  await audio.load({
    bgm: 'assets/audio/abyss_bgm.mp3',
    deploy: 'assets/audio/deploy.wav',
    bloom: 'assets/audio/bloom.wav',
    mat_spread: 'assets/audio/mat_spread.wav',
    sonar_deter: 'assets/audio/sonar_deter.wav',
    stage_shift: 'assets/audio/stage_shift.wav',
    shark_alert: 'assets/audio/shark_alert.wav',
    ui_click: 'assets/audio/ui_click.wav',
  });
}

export function unlockAndStartBgm(): void {
  audio.unlock();
  if (!bgmStarted) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 900 });
  }
}

export function playSfx(
  key: 'deploy' | 'bloom' | 'mat_spread' | 'sonar_deter' | 'stage_shift' | 'shark_alert' | 'ui_click',
  opts?: { volume?: number; rate?: number; jitter?: number }
): void {
  audio.playSfx(key, opts);
}

export function toggleAudioMute(): boolean {
  audio.unlock();
  return audio.toggleMute();
}

export function isAudioMuted(): boolean {
  return audio.isMuted();
}
