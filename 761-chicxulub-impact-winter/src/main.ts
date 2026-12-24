import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio/soundEngine';
import { GlobeRenderer } from './render/globeRenderer';
import { ChicxulubSim } from './sim/simulation';
import type { CladeId, GameHandle } from './types';
import { HudController } from './ui/hudController';

interface LifetimeRecord {
  bestSurvivalPct: number;
  runsCompleted: number;
  deflectionsAchieved: number;
}

const DEFAULT_RECORD: LifetimeRecord = {
  bestSurvivalPct: 0,
  runsCompleted: 0,
  deflectionsAchieved: 0,
};

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const canvas = document.getElementById('globe-canvas') as HTMLCanvasElement;
  if (!canvas) throw new Error('Missing #globe-canvas');

  const sim = new ChicxulubSim();
  const sound = new SoundEngine();
  void sound.preload();

  let hud: HudController | null = null;
  const globe = new GlobeRenderer(canvas, sim, (siteId) => {
    hud?.openFossilSite(siteId);
  });
  hud = new HudController(sim, globe, sound);

  // Hydrate lifetime paleogeophysics records safely
  let record = await loadState<LifetimeRecord>('chicxulub_records', DEFAULT_RECORD).catch(
    () => ({ ...DEFAULT_RECORD }),
  );
  if (!record || typeof record !== 'object') {
    record = { ...DEFAULT_RECORD };
  }

  sim.on('completed', () => {
    record = {
      bestSurvivalPct: Math.max(record.bestSurvivalPct || 0, sim.metrics.biodiversityPct),
      runsCompleted: (record.runsCompleted || 0) + 1,
      deflectionsAchieved:
        (record.deflectionsAchieved || 0) + (sim.deflectionPct >= 100 ? 1 : 0),
    };
    void saveState('chicxulub_records', record).catch(() => {});
  });

  // Responsive resize
  const onResize = () => globe.resize();
  window.addEventListener('resize', onResize);

  // Expose typed window.game handle for deterministic testing and inspection
  const buildState = (): GameHandle['state'] => {
    const clades = {} as Record<CladeId, number>;
    for (const key of Object.keys(sim.clades) as CladeId[]) {
      clades[key] = sim.clades[key].population;
    }
    return {
      screen: sim.screen,
      score: sim.metrics.biodiversityPct,
      lives: Math.max(0, Object.values(sim.clades).filter((c) => !c.extinct).length),
      timeline: Math.round(sim.timeline * 10) / 10,
      phase: sim.getPhaseInfo().id,
      paused: sim.paused,
      speed: sim.speed,
      rp: sim.rp,
      deflectionPct: sim.deflectionPct,
      metrics: { ...sim.metrics },
      clades,
      activeTraits: [...sim.activeTraits],
      discoveredFossils: [...sim.discoveredFossils],
      player: { x: 0, y: 0 },
    };
  };

  window.game = {
    get state() {
      return buildState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
        globe.render(dt);
      }
      hud?.syncAll();
    },
    pause() {
      sim.paused = true;
      hud?.syncAll();
    },
    resume() {
      sim.paused = false;
      hud?.syncAll();
    },
    start() {
      sim.start();
      globe.centerOnCrater();
      hud?.syncAll();
    },
    restart() {
      sim.restart();
      globe.centerOnCrater();
      hud?.syncAll();
    },
    setTimeline(t: number) {
      sim.scrubTo(t);
      hud?.syncAll();
    },
  };

  // Main animation loop
  let lastTime = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    sim.step(dt);
    globe.render(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

void bootstrap();
