import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_deep_earth.mp3',
  pulse: 'assets/audio/sfx_pulse.wav',
  pulse_heavy: 'assets/audio/sfx_pulse_heavy.wav',
  refract: 'assets/audio/sfx_refract.wav',
  shadow: 'assets/audio/sfx_shadow.wav',
  coolant: 'assets/audio/sfx_coolant.wav',
  shatter: 'assets/audio/sfx_shatter.wav',
  heat_warn: 'assets/audio/sfx_heat_warn.wav',
  dock: 'assets/audio/sfx_dock.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
  damage: 'assets/audio/sfx_damage.wav',
  scan_complete: 'assets/audio/sfx_scan_complete.wav',
};

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: 'seismic_core_probe_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    try {
      await this.mgr.load(TRACKS);
      this.loaded = true;
    } catch {
      // Audio decode can fail in headless/offline contexts; fail gracefully.
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  playPulse(heavy: boolean): void {
    this.mgr.playSfx(heavy ? 'pulse_heavy' : 'pulse', {
      volume: heavy ? 0.72 : 0.56,
      jitter: 0.06,
      minGapMs: 120,
    });
  }

  playRefract(): void {
    this.mgr.playSfx('refract', { volume: 0.52, jitter: 0.1, minGapMs: 180 });
  }

  playShadowZone(): void {
    this.mgr.playSfx('shadow', { volume: 0.62, minGapMs: 700 });
  }

  playCoolant(): void {
    this.mgr.playSfx('coolant', { volume: 0.65, jitter: 0.05, minGapMs: 150 });
  }

  playShatter(): void {
    this.mgr.playSfx('shatter', { volume: 0.72, jitter: 0.08, minGapMs: 140 });
  }

  playHeatWarn(): void {
    this.mgr.playSfx('heat_warn', { volume: 0.42, minGapMs: 1100 });
  }

  playDock(): void {
    this.mgr.playSfx('dock', { volume: 0.6, minGapMs: 400 });
  }

  playUpgrade(): void {
    this.mgr.playSfx('upgrade', { volume: 0.68, minGapMs: 120 });
  }

  playDamage(): void {
    this.mgr.playSfx('damage', { volume: 0.65, jitter: 0.08, minGapMs: 260 });
  }

  playScanComplete(): void {
    this.mgr.playSfx('scan_complete', { volume: 0.62, jitter: 0.05, minGapMs: 140 });
  }
}
