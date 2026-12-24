import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { AuroraAudio } from './audio';
import { AuroraRenderer } from './renderer';
import { AuroraSimulation } from './simulation';
import type { GameMode, GasSpeciesId } from './types';
import { AuroraUI } from './ui';

const SAVE_KEY = 'aurora_shield_save_v1';

async function boot(): Promise<void> {
  // Wait briefly for offline @font-face fonts so canvas text is crisp
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed if font loading check rejects
    }
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  const scopeCanvas = document.getElementById('scope-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #game-canvas');
  }

  const audio = new AuroraAudio();

  const sim = new AuroraSimulation({
    onAuroraChime: (species) => audio.playAuroraChime(species),
    onSubstormStart: () => audio.playSubstormAlert(),
    onDensityShiftStart: () => audio.playDensityShift(),
    onEchoSpawn: () => audio.playEchoPulse(),
    onEchoResolve: (success) => audio.playEchoPulse(success),
    onShieldBreach: () => {
      audio.playShieldBreach();
      navigator.vibrate?.(16);
    },
    onShiftComplete: () => {
      audio.playShiftComplete();
      persistBest();
    },
    onGameOver: () => {
      audio.playShieldBreach();
      persistBest();
    },
    onVictory: () => {
      audio.playShiftComplete();
      persistBest();
    },
  });

  const renderer = new AuroraRenderer(canvas, scopeCanvas);

  const persistBest = (): void => {
    void saveState(SAVE_KEY, { bestScore: Math.floor(sim.state.bestScore) });
  };

  // Hydrate saved best score
  void loadState<{ bestScore: number }>(SAVE_KEY, { bestScore: 0 }).then((saved) => {
    if (saved && typeof saved.bestScore === 'number') {
      sim.setBestScore(saved.bestScore);
    }
  });

  const ui = new AuroraUI({
    onStart: (mode: GameMode) => {
      audio.unlockAndStart();
      sim.start(mode);
      ui.setMutedVisual(audio.isMuted());
      ui.sync(sim.state);
    },
    onRestart: () => {
      audio.unlockAndStart();
      sim.start(sim.state.mode);
      ui.sync(sim.state);
    },
    onToggleMode: () => {
      audio.unlockAndStart();
      sim.setMode(sim.state.mode === 'mission' ? 'sandbox' : 'mission');
      ui.sync(sim.state);
    },
    onToggleMute: () => {
      audio.unlockAndStart();
      const muted = audio.toggleMute();
      ui.setMutedVisual(muted);
    },
    onStormChange: (val: number) => {
      audio.unlockAndStart();
      sim.setStormStrength(val);
    },
    onTiltChange: (deg: number) => {
      audio.unlockAndStart();
      sim.setDipoleTilt(deg);
    },
    onSpeciesSelect: (species: GasSpeciesId) => {
      audio.unlockAndStart();
      sim.setSpecies(species);
      audio.playSpeciesSelect(species);
      ui.sync(sim.state);
    },
    onTriggerSandboxEvent: (kind) => {
      audio.unlockAndStart();
      sim.triggerEvent(kind);
    },
  });

  ui.setMutedVisual(audio.isMuted());

  // Direct canvas pointer drag to tilt Earth's magnetosphere dipole
  let isDraggingDipole = false;
  const updateTiltFromPointer = (clientX: number, clientY: number): void => {
    const { earthX, earthY } = renderer.metrics;
    const dx = clientX - earthX;
    const dy = clientY - earthY;
    // Angle relative to north pole (straight up is 0 deg)
    let angleDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
    // If dragging near bottom hemisphere, mirror smoothly so dragging either pole works intuitively
    if (angleDeg > 90) angleDeg = 180 - angleDeg;
    else if (angleDeg < -90) angleDeg = -180 - angleDeg;
    sim.setDipoleTilt(Math.max(-45, Math.min(45, angleDeg)));
  };

  canvas.addEventListener('pointerdown', (e) => {
    audio.unlockAndStart();
    if (sim.state.screen !== 'playing') return;
    isDraggingDipole = true;
    canvas.setPointerCapture(e.pointerId);
    updateTiltFromPointer(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDraggingDipole || sim.state.screen !== 'playing') return;
    updateTiltFromPointer(e.clientX, e.clientY);
  });

  const endDrag = (e: PointerEvent): void => {
    if (!isDraggingDipole) return;
    isDraggingDipole = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Scroll wheel adjusts Solar-Wind Storm Strength
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (sim.state.screen !== 'playing') return;
      e.preventDefault();
      audio.unlockAndStart();
      const delta = e.deltaY > 0 ? -3.5 : 3.5;
      sim.setStormStrength(sim.state.stormStrength + delta);
    },
    { passive: false }
  );

  // Keyboard controls (WASD / Arrow keys for tilt & storm, 1/2/3 for gas species, Space/Enter to start)
  const keysHeld = new Set<string>();
  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'Space') {
      if (sim.state.screen === 'playing') {
        e.preventDefault();
      }
    }
    keysHeld.add(e.code);

    if (sim.state.screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
      audio.unlockAndStart();
      sim.start('mission');
      ui.sync(sim.state);
      return;
    }

    if (sim.state.screen !== 'playing') return;

    if (e.code === 'Digit1') {
      audio.unlockAndStart();
      sim.setSpecies('O_HIGH');
      audio.playSpeciesSelect('O_HIGH');
    } else if (e.code === 'Digit2') {
      audio.unlockAndStart();
      sim.setSpecies('O_MID');
      audio.playSpeciesSelect('O_MID');
    } else if (e.code === 'Digit3') {
      audio.unlockAndStart();
      sim.setSpecies('N2_LOW');
      audio.playSpeciesSelect('N2_LOW');
    } else if (e.code === 'KeyM') {
      audio.unlockAndStart();
      ui.setMutedVisual(audio.toggleMute());
    }
  });

  window.addEventListener('keyup', (e) => {
    keysHeld.delete(e.code);
  });

  // Resize handling
  const onResize = (): void => {
    renderer.resize();
  };
  window.addEventListener('resize', onResize);

  // Hardware gamepad polling helper
  let lastGamepadBtnMask = 0;
  const pollInputs = (dt: number): void => {
    if (sim.state.screen !== 'playing') return;

    const tiltSpeed = 52; // deg/sec
    const stormSpeed = 56; // %/sec
    if (keysHeld.has('ArrowLeft') || keysHeld.has('KeyA')) {
      sim.setDipoleTilt(sim.state.dipoleTilt - tiltSpeed * dt);
    }
    if (keysHeld.has('ArrowRight') || keysHeld.has('KeyD')) {
      sim.setDipoleTilt(sim.state.dipoleTilt + tiltSpeed * dt);
    }
    if (keysHeld.has('ArrowUp') || keysHeld.has('KeyW')) {
      sim.setStormStrength(sim.state.stormStrength + stormSpeed * dt);
    }
    if (keysHeld.has('ArrowDown') || keysHeld.has('KeyS')) {
      sim.setStormStrength(sim.state.stormStrength - stormSpeed * dt);
    }

    const pads = navigator.getGamepads?.();
    const pad = pads?.[0];
    if (pad) {
      const lx = Math.abs(pad.axes[0] || 0) > 0.15 ? pad.axes[0] : 0;
      const ly = Math.abs(pad.axes[1] || 0) > 0.15 ? pad.axes[1] : 0;
      if (lx !== 0) sim.setDipoleTilt(sim.state.dipoleTilt + lx * tiltSpeed * dt);
      if (ly !== 0) sim.setStormStrength(sim.state.stormStrength - ly * stormSpeed * dt);

      const b0 = pad.buttons[0]?.pressed ? 1 : 0;
      const b1 = pad.buttons[1]?.pressed ? 2 : 0;
      const b2 = pad.buttons[2]?.pressed ? 4 : 0;
      const mask = b0 | b1 | b2;
      if ((mask & 1) && !(lastGamepadBtnMask & 1)) {
        sim.setSpecies('O_MID');
        audio.playSpeciesSelect('O_MID');
      } else if ((mask & 2) && !(lastGamepadBtnMask & 2)) {
        sim.setSpecies('O_HIGH');
        audio.playSpeciesSelect('O_HIGH');
      } else if ((mask & 4) && !(lastGamepadBtnMask & 4)) {
        sim.setSpecies('N2_LOW');
        audio.playSpeciesSelect('N2_LOW');
      }
      lastGamepadBtnMask = mask;
    }
  };

  // Register deterministic window.game debug/state handle
  const syncHandleState = (): void => {
    const s = sim.state;
    const activeTargetTilt = s.substorm.active ? s.substorm.currentTilt : s.targetTilt;
    if (!window.game) return;
    window.game.state = {
      screen: s.screen,
      mode: s.mode,
      score: Math.floor(s.score),
      lives: Math.ceil(s.shieldIntegrity / 25),
      shieldIntegrity: Math.round(s.shieldIntegrity),
      harmony: Math.round(s.harmony),
      shiftIndex: s.shiftIndex,
      resonanceQuality: Number(s.resonanceQuality.toFixed(3)),
      player: {
        stormStrength: Math.round(s.stormStrength),
        dipoleTilt: Math.round(s.dipoleTilt),
        species: s.species,
      },
      targets: {
        stormStrength: Math.round(s.targetStrength),
        dipoleTilt: Math.round(activeTargetTilt),
        species: s.targetSpecies,
      },
    };
  };

  window.game = {
    state: {
      screen: 'title',
      mode: 'mission',
      score: 0,
      lives: 4,
      shieldIntegrity: 100,
      harmony: 0,
      shiftIndex: 1,
      resonanceQuality: 0.72,
      player: { stormStrength: 45, dipoleTilt: 6, species: 'O_MID' },
      targets: { stormStrength: 42, dipoleTilt: 8, species: 'O_MID' },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      renderer.render(sim.state);
      ui.sync(sim.state);
      syncHandleState();
    },
    pause() {
      sim.state.paused = true;
    },
    resume() {
      sim.state.paused = false;
    },
    start(mode: GameMode = 'mission') {
      sim.start(mode);
      renderer.render(sim.state);
      ui.sync(sim.state);
      syncHandleState();
    },
    restart() {
      sim.start(sim.state.mode);
      renderer.render(sim.state);
      ui.sync(sim.state);
      syncHandleState();
    },
    setControls(params) {
      if (typeof params.stormStrength === 'number') sim.setStormStrength(params.stormStrength);
      if (typeof params.dipoleTilt === 'number') sim.setDipoleTilt(params.dipoleTilt);
      if (params.species) sim.setSpecies(params.species);
      ui.sync(sim.state);
      syncHandleState();
    },
    triggerEvent(kind) {
      sim.triggerEvent(kind);
      ui.sync(sim.state);
      syncHandleState();
    },
  };

  // Seed initial title-screen solar wind particles
  sim.step(0.016);
  for (let i = 0; i < 45; i++) {
    sim.step(0.032);
  }
  ui.sync(sim.state);
  syncHandleState();

  // Main 60fps loop
  let lastTime = performance.now();
  const frame = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    pollInputs(dt);
    sim.step(dt);
    renderer.render(sim.state);
    ui.sync(sim.state);
    syncHandleState();

    audio.updateContinuous(
      sim.state.screen === 'playing' && !sim.state.paused,
      sim.state.stormStrength,
      sim.state.dipoleTilt,
      sim.state.resonanceQuality,
      sim.state.species
    );

    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void boot();
