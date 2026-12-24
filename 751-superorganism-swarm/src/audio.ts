import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SwarmAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'superorganism_swarm_muted',
      defaultSfxMinGapMs: 65,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_jungle_pulse.mp3',
      click: 'assets/audio/sfx_click.wav',
      bridge: 'assets/audio/sfx_bridge.wav',
      sphere: 'assets/audio/sfx_sphere.wav',
      hit: 'assets/audio/sfx_hit.wav',
      preyDefeat: 'assets/audio/sfx_prey_defeat.wav',
      upgrade: 'assets/audio/sfx_upgrade.wav',
      antMill: 'assets/audio/sfx_antmill_warn.wav',
      acid: 'assets/audio/sfx_acid.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.45, jitter: 0.08, minGapMs: 55 });
  }

  playBridge(): void {
    this.mgr.playSfx('bridge', { volume: 0.42, jitter: 0.1, minGapMs: 240 });
  }

  playSphere(): void {
    this.mgr.playSfx('sphere', { volume: 0.72, minGapMs: 400 });
  }

  playHit(): void {
    this.mgr.playSfx('hit', { volume: 0.58, jitter: 0.08, minGapMs: 180 });
  }

  playPreyDefeat(): void {
    this.mgr.playSfx('preyDefeat', { volume: 0.75, minGapMs: 200 });
  }

  playUpgrade(): void {
    this.mgr.playSfx('upgrade', { volume: 0.72, minGapMs: 120 });
  }

  playAntMillWarn(): void {
    this.mgr.playSfx('antMill', { volume: 0.62, minGapMs: 2400 });
  }

  playAcid(): void {
    this.mgr.playSfx('acid', { volume: 0.32, jitter: 0.14, minGapMs: 160 });
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
