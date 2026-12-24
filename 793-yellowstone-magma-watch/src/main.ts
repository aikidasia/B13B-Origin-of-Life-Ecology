import Phaser from 'phaser';
import { SoundEngine } from './audio/soundEngine';
import { CrossSectionScene } from './scenes/CrossSectionScene';
import { VolcanoSim } from './sim/volcanoSim';
import { GameScreen, InterventionId, ScenarioId } from './types';
import { ObservatoryHud } from './ui/observatoryHud';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed cleanly if FontFaceSet is unavailable
  }

  let screen: GameScreen = 'title';
  let paused = false;

  const sound = new SoundEngine();
  void sound.preload();

  let hud!: ObservatoryHud;

  const sim = new VolcanoSim({
    onGeyser: () => {
      if (screen === 'playing') {
        sound.playSfx('geyser', { volume: 0.35 });
      }
    },
    onIntervention: (id) => {
      const map: Record<InterventionId, 'water' | 'gas' | 'heatsink' | 'dampener' | 'charge'> = {
        cold_water: 'water',
        bleed_gas: 'gas',
        heat_sinks: 'heatsink',
        dampeners: 'dampener',
        seismic_charge: 'charge',
      };
      sound.playSfx(map[id]);
    },
    onAlertChange: (level) => {
      if (screen === 'playing' && (level === 'elevated' || level === 'critical')) {
        sound.playSfx('alarm', { volume: 0.62 });
      }
    },
    onEruptionStart: () => {
      sound.playSfx('eruption', { volume: 0.9 });
    },
    onEruptionComplete: () => {
      screen = 'gameover';
      hud.setScreen('gameover');
      syncWindowState();
    },
  });

  const startGame = (): void => {
    sound.unlockAndStartBgm();
    sound.playSfx('click');
    screen = 'playing';
    paused = false;
    hud.setScreen('playing');
    syncWindowState();
  };

  const resetGame = (scenario?: ScenarioId): void => {
    sound.unlockAndStartBgm();
    sim.reset(scenario ?? sim.telemetry.scenario);
    screen = 'playing';
    paused = false;
    hud.syncSlidersFromSim();
    hud.setScreen('playing');
    hud.render();
    syncWindowState();
  };

  const loadScenario = (scenario: ScenarioId): void => {
    sim.reset(scenario);
    hud.syncSlidersFromSim();
    if (screen === 'gameover') {
      screen = 'playing';
      hud.setScreen('playing');
    }
    hud.render();
    syncWindowState();
  };

  const triggerIntervention = (id: InterventionId): boolean => {
    if (screen !== 'playing') return false;
    const ok = sim.triggerIntervention(id);
    if (ok) {
      hud.render();
      syncWindowState();
    }
    return ok;
  };

  const setParameter = (
    param: 'silicaPct' | 'gasInflowPct' | 'sensorGainPct',
    value: number
  ): void => {
    sim.setParameter(param, value);
    hud.syncSlidersFromSim();
    hud.render();
    syncWindowState();
  };

  hud = new ObservatoryHud(sim, sound, {
    onStart: startGame,
    onReset: resetGame,
    onScenario: loadScenario,
    onIntervention: triggerIntervention,
    onParamChange: setParameter,
  });
  hud.setScreen('title');

  const scene = new CrossSectionScene();
  scene.bindRuntime(sim, triggerIntervention, () => screen === 'playing');

  const host = document.getElementById('game-canvas-host')!;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: host,
    backgroundColor: '#060a10',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: host.clientWidth || 800,
      height: host.clientHeight || 600,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        paused = true;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        paused = false;
      });
    }
  });

  // Fixed-rate simulation & HUD loop synchronized with animation frames
  let lastTime = performance.now();
  let hudAccum = 0;

  const tick = (now: number): void => {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!paused) {
      sim.step(dt, screen === 'playing');
      hudAccum += dt;
      if (hudAccum >= 1 / 30) {
        hudAccum = 0;
        hud.render();
        syncWindowState();
      }
    }

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const syncWindowState = (): void => {
    if (!window.game) return;
    window.game.state.screen = screen;
    window.game.state.score = Math.floor(sim.telemetry.score);
    window.game.state.lives = sim.telemetry.eruptionTriggered ? 0 : 1;
    window.game.state.telemetry = { ...sim.telemetry };
  };

  window.game = {
    state: {
      screen,
      score: 0,
      lives: 1,
      player: { x: 0.5, y: 0.5 },
      telemetry: { ...sim.telemetry },
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt, screen === 'playing');
      }
      hud.render();
      syncWindowState();
    },
    pause(): void {
      paused = true;
    },
    resume(): void {
      paused = false;
      lastTime = performance.now();
    },
    startGame,
    resetGame,
    triggerIntervention,
    setParameter,
    loadScenario,
  };

  hud.render();
  syncWindowState();
}

void boot();
