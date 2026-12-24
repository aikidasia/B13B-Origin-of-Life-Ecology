import { createAudio } from '@pillowfort/web-kit/audio';
import { OceanMapRenderer } from './renderer';
import { AmocSimulation } from './simulation';
import { GameMode, SimControls } from './types';
import { HudController } from './ui';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const sim = new AmocSimulation();
const renderer = new OceanMapRenderer(canvas);
const audio = createAudio({
  bgmVolume: 0.38,
  sfxVolume: 0.65,
  muteStorageKey: 'abyssal_heat_pump_muted',
  defaultSfxMinGapMs: 70,
});

let audioReady = false;
let bgmStarted = false;

async function ensureAudioUnlocked(): Promise<void> {
  await audio.unlock();
  if (!audioReady) {
    audioReady = true;
    await audio.load({
      bgm: 'assets/audio/abyssal_bgm.mp3',
      click: 'assets/audio/sfx_click.wav',
      slider: 'assets/audio/sfx_slider.wav',
      pulse: 'assets/audio/sfx_pulse.wav',
      warning: 'assets/audio/sfx_warning.wav',
      freeze: 'assets/audio/sfx_freeze.wav',
      restore: 'assets/audio/sfx_restore.wav',
    });
  }
  if (!bgmStarted && !audio.isMuted()) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 1200 });
  }
}

function updateReservedConsoleSpace(): void {
  const open = hud.isConsoleOpen() && sim.state.screen === 'playing';
  if (!open) {
    renderer.setConsoleReservedRight(0);
  } else {
    renderer.setConsoleReservedRight(window.innerWidth <= 900 ? 252 : 300);
  }
}

const hud = new HudController({
  onStart: (mode: GameMode) => {
    void ensureAudioUnlocked().then(() => audio.playSfx('click', { volume: 0.55 }));
    startSimulation(mode);
  },
  onControlChange: (partial: Partial<SimControls>, fromSlider?: boolean) => {
    sim.setControls(partial);
    if (audioReady) {
      if (fromSlider) {
        audio.playSfx('slider', { volume: 0.35, jitter: 0.08, minGapMs: 95 });
      } else {
        audio.playSfx('click', { volume: 0.45 });
      }
    }
    hud.sync(sim.state, sim.controls);
  },
  onPulse: () => {
    if (sim.triggerSalinityPulse()) {
      renderer.spawnRipple(-8.5, 69.2);
      if (audioReady) audio.playSfx('pulse', { volume: 0.72 });
      navigator.vibrate?.(15);
    }
  },
  onReset: () => {
    sim.resetToBaseline();
    if (audioReady) audio.playSfx('click', { volume: 0.55 });
    hud.sync(sim.state, sim.controls);
  },
  onToggleMute: () => {
    const muted = audio.toggleMute();
    if (!muted && !bgmStarted && audioReady) {
      bgmStarted = true;
      audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
    return muted;
  },
  onSwitchMode: (mode: GameMode) => {
    sim.setMode(mode);
    if (audioReady) audio.playSfx('click', { volume: 0.5 });
    hud.sync(sim.state, sim.controls);
  },
  onConsoleToggle: () => {
    updateReservedConsoleSpace();
  },
  getProbeCopy: (regionId: string) => sim.getRegionProbeCopy(regionId),
});

function startSimulation(mode: GameMode = 'sandbox'): void {
  sim.start(mode);
  hud.showGameplay(window.innerWidth <= 900 || window.innerHeight <= 500);
  updateReservedConsoleSpace();
  hud.sync(sim.state, sim.controls);
}

// Simulation audio & modal events
sim.on('statusChange', (status, prev) => {
  if (!audioReady) return;
  if (status === 'collapsed') {
    audio.playSfx('freeze', { volume: 0.85 });
    navigator.vibrate?.(35);
  } else if (prev === 'collapsed') {
    audio.playSfx('restore', { volume: 0.75 });
  } else if (status === 'weakening') {
    audio.playSfx('warning', { volume: 0.65 });
  }
});

sim.on('challengeComplete', (score, amocSv, collapses) => {
  if (audioReady) {
    audio.playSfx(amocSv >= 6.5 ? 'restore' : 'freeze', { volume: 0.75 });
  }
  hud.showSummary(score, amocSv, collapses);
});

// Direct map canvas interaction (select telemetry beacons or pulse GIN Seas downwelling)
canvas.addEventListener('pointerdown', (e) => {
  if (sim.state.screen !== 'playing') return;
  void ensureAudioUnlocked();
  const rect = canvas.getBoundingClientRect();
  const hit = renderer.hitTestMap(e.clientX - rect.left, e.clientY - rect.top);
  if (hit.stationId) {
    sim.selectRegion(hit.stationId);
    if (hit.isSink && sim.triggerSalinityPulse()) {
      renderer.spawnRipple(-8.5, 69.2);
      if (audioReady) audio.playSfx('pulse', { volume: 0.72 });
      navigator.vibrate?.(15);
    } else if (audioReady) {
      audio.playSfx('click', { volume: 0.4 });
    }
    hud.sync(sim.state, sim.controls);
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (sim.state.screen !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  const hit = renderer.hitTestMap(e.clientX - rect.left, e.clientY - rect.top);
  renderer.setHoveredStation(hit.stationId ?? null);
  canvas.style.cursor = hit.stationId ? 'pointer' : 'crosshair';
});

// Keyboard shortcuts (Space: pulse/start, R: reset, P: pause, 1/2: speed, M: mute)
window.addEventListener('keydown', (e) => {
  if (sim.state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    void ensureAudioUnlocked();
    startSimulation('sandbox');
    return;
  }
  if (sim.state.screen !== 'playing') return;
  if (e.key === ' ') {
    e.preventDefault();
    if (sim.triggerSalinityPulse()) {
      renderer.spawnRipple(-8.5, 69.2);
      if (audioReady) audio.playSfx('pulse', { volume: 0.72 });
    }
  } else if (e.key === 'r' || e.key === 'R') {
    sim.resetToBaseline();
  } else if (e.key === 'p' || e.key === 'P') {
    sim.setControls({ timeSpeed: sim.controls.timeSpeed === 0 ? 1 : 0 });
  } else if (e.key === 'ArrowUp') {
    sim.setControls({ polarSalinity: sim.controls.polarSalinity + 0.2 });
  } else if (e.key === 'ArrowDown') {
    sim.setControls({ polarSalinity: sim.controls.polarSalinity - 0.2 });
  } else if (e.key === 'ArrowRight') {
    sim.setControls({ iceMelt: sim.controls.iceMelt + 0.02 });
  } else if (e.key === 'ArrowLeft') {
    sim.setControls({ iceMelt: sim.controls.iceMelt - 0.02 });
  }
});

// Hardware gamepad polling (left stick adjusts Salinity & Ice-Melt, A button fires Salinity Pulse)
let prevGamepadA = false;
function pollGamepad(dt: number): void {
  if (sim.state.screen !== 'playing' || !navigator.getGamepads) return;
  const pads = navigator.getGamepads();
  const pad = pads?.[0];
  if (!pad) return;

  const axX = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
  const axY = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
  if (axX !== 0 || axY !== 0) {
    sim.setControls({
      iceMelt: sim.controls.iceMelt + axX * 0.16 * dt,
      polarSalinity: sim.controls.polarSalinity - axY * 1.4 * dt,
    });
  }
  const btnA = Boolean(pad.buttons[0]?.pressed);
  if (btnA && !prevGamepadA) {
    if (sim.triggerSalinityPulse()) {
      renderer.spawnRipple(-8.5, 69.2);
      if (audioReady) audio.playSfx('pulse', { volume: 0.72 });
    }
  }
  prevGamepadA = btnA;
}

function handleResize(): void {
  renderer.resize();
  updateReservedConsoleSpace();
}
window.addEventListener('resize', handleResize);

// Expose deterministic window.game handle for inspection & playtesting
function syncWindowHandle(): void {
  if (!window.game) return;
  const s = sim.state;
  window.game.state = {
    screen: s.screen,
    mode: s.mode,
    score: s.score,
    lives: Math.max(0, 3 - s.collapseCount),
    player: { x: -8.5, y: 69.2 },
    amocSv: Number(s.amocSv.toFixed(2)),
    europeTempC: Number(s.europeTempC.toFixed(2)),
    polarDensity: Number(s.polarDensity.toFixed(2)),
    freezeLevel: Number(s.freezeLevel.toFixed(2)),
    status: s.status,
    simYears: Number(s.simYears.toFixed(2)),
    controls: { ...sim.controls },
  };
}

window.game = {
  state: {
    screen: 'title',
    mode: 'sandbox',
    score: 0,
    lives: 3,
    player: { x: -8.5, y: 69.2 },
    amocSv: 18.2,
    europeTempC: 9.5,
    polarDensity: 1027.65,
    freezeLevel: 0,
    status: 'nominal',
    simYears: 0,
    controls: { ...sim.controls },
  },
  sim(seconds: number) {
    const steps = Math.max(1, Math.ceil(seconds / 0.05));
    const stepDt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      sim.step(stepDt);
    }
    hud.sync(sim.state, sim.controls);
    renderer.render(stepDt, sim.state, sim.controls);
    syncWindowHandle();
  },
  pause() {
    sim.setControls({ timeSpeed: 0 });
    hud.sync(sim.state, sim.controls);
    syncWindowHandle();
  },
  resume() {
    sim.setControls({ timeSpeed: 1 });
    hud.sync(sim.state, sim.controls);
    syncWindowHandle();
  },
  start(mode: GameMode = 'sandbox') {
    startSimulation(mode);
    syncWindowHandle();
  },
  setControls(partial: Partial<SimControls>) {
    sim.setControls(partial);
    hud.sync(sim.state, sim.controls);
    syncWindowHandle();
  },
  triggerPulse() {
    if (sim.triggerSalinityPulse()) {
      renderer.spawnRipple(-8.5, 69.2);
    }
    hud.sync(sim.state, sim.controls);
    syncWindowHandle();
  },
};

// Main animation loop
let lastTime = performance.now();
let uiAccum = 0;

function loop(now: number): void {
  const dt = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  pollGamepad(dt);
  sim.step(dt);
  renderer.render(dt, sim.state, sim.controls);

  uiAccum += dt;
  if (uiAccum >= 0.08) {
    uiAccum = 0;
    hud.sync(sim.state, sim.controls);
    syncWindowHandle();
  }

  requestAnimationFrame(loop);
}

// Start loop after fonts are ready (with fast fallback)
Promise.race([
  document.fonts.ready,
  new Promise((resolve) => setTimeout(resolve, 600)),
]).finally(() => {
  handleResize();
  hud.sync(sim.state, sim.controls);
  syncWindowHandle();
  requestAnimationFrame(loop);
});
