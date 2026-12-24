import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { AtmosphericAudio } from './audio';
import { PlanetaryRenderer, type DragPreview } from './renderer';
import { AerosolSimulation } from './simulation';
import type { GameHandle, HudSnapshot } from './types';

const HIGH_SCORE_KEY = 'aerosol_atlas_high_score';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const hudLayer = document.getElementById('hud-layer') as HTMLElement;
const titleOverlay = document.getElementById('title-overlay') as HTMLElement;
const endOverlay = document.getElementById('end-overlay') as HTMLElement;

const elEqVal = document.getElementById('val-eq') as HTMLElement;
const elEqBar = document.getElementById('bar-eq') as HTMLElement;
const elBioVal = document.getElementById('val-bio') as HTMLElement;
const elBioBar = document.getElementById('bar-bio') as HTMLElement;
const elAqiVal = document.getElementById('val-aqi') as HTMLElement;
const elAqiBar = document.getElementById('bar-aqi') as HTMLElement;
const elCycle = document.getElementById('val-cycle') as HTMLElement;
const elEnergy = document.getElementById('val-energy') as HTMLElement;
const elScore = document.getElementById('val-score') as HTMLElement;
const elNodes = document.getElementById('val-nodes') as HTMLElement;
const elHint = document.getElementById('hint-pill') as HTMLElement;
const elThermalLegend = document.getElementById('thermal-legend') as HTMLElement;
const elTitleBest = document.getElementById('title-best') as HTMLElement;

const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
const btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
const btnThermal = document.getElementById('btn-thermal') as HTMLButtonElement;
const btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
const btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
const btnDelNode = document.getElementById('btn-del-node') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

const elEndEyebrow = document.getElementById('end-eyebrow') as HTMLElement;
const elEndTitle = document.getElementById('end-title') as HTMLElement;
const elEndReason = document.getElementById('end-reason') as HTMLElement;
const elStatScore = document.getElementById('stat-score') as HTMLElement;
const elStatBest = document.getElementById('stat-best') as HTMLElement;
const elStatAmazon = document.getElementById('stat-amazon') as HTMLElement;
const elStatBlooms = document.getElementById('stat-blooms') as HTMLElement;
const elStatClouds = document.getElementById('stat-clouds') as HTMLElement;
const elStatAsh = document.getElementById('stat-ash') as HTMLElement;

const audio = new AtmosphericAudio();
const sim = new AerosolSimulation(audio);
const renderer = new PlanetaryRenderer(canvas);

let dragPreview: DragPreview | null = null;
let dragNodeId: number | null = null;
let pointerWorld = { x: 0.5, y: 0.5 };
let lastSavedHigh = 0;
let lastScreen = sim.screen;

function handleResize(): void {
  renderer.resize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', handleResize);
handleResize();

// Ensure custom OFL fonts are loaded before first cached map text draw
document.fonts?.ready.then(() => {
  handleResize();
});

// Hydrate lifetime high score from Pillowfort platform storage
loadState<number>(HIGH_SCORE_KEY, 0).then((saved) => {
  if (Number.isFinite(saved) && saved > 0) {
    sim.highScore = Math.max(sim.highScore, saved);
    lastSavedHigh = sim.highScore;
    elTitleBest.textContent = `BEST RECORD: ${Math.round(sim.highScore)} PTS`;
  }
});

function startRun(): void {
  void audio.initAndUnlock();
  sim.startGame();
  syncHud(sim.getHudSnapshot());
}

btnStart.addEventListener('click', startRun);
btnRestart.addEventListener('click', startRun);

btnThermal.addEventListener('click', () => {
  void audio.initAndUnlock();
  sim.toggleSatellite();
});

btnSpeed.addEventListener('click', () => {
  void audio.initAndUnlock();
  sim.toggleSpeed();
});

btnPause.addEventListener('click', () => {
  void audio.initAndUnlock();
  sim.togglePause();
});

btnDelNode.addEventListener('click', () => {
  if (sim.selectedNodeId !== null) {
    sim.removeNode(sim.selectedNodeId);
  }
});

btnMute.addEventListener('click', () => {
  void audio.initAndUnlock();
  audio.toggleMute();
});

// Direct pointer / touch interaction on the planetary map
function getPointerPos(ev: PointerEvent): { sx: number; sy: number; wx: number; wy: number } {
  const rect = canvas.getBoundingClientRect();
  const sx = ev.clientX - rect.left;
  const sy = ev.clientY - rect.top;
  const world = renderer.screenToWorld(sx, sy);
  return { sx, sy, wx: world.x, wy: world.y };
}

canvas.addEventListener('contextmenu', (ev) => {
  ev.preventDefault();
  if (sim.screen !== 'playing') return;
  const { sx, sy } = getPointerPos(ev as unknown as PointerEvent);
  for (const node of sim.nodes) {
    const pos = renderer.worldToScreen(node.x, node.y);
    if (Math.hypot(sx - pos.x, sy - pos.y) <= 28) {
      sim.removeNode(node.id);
      return;
    }
  }
});

canvas.addEventListener('pointerdown', (ev) => {
  if (ev.button === 2) return;
  void audio.initAndUnlock();

  if (sim.screen !== 'playing') return;
  canvas.setPointerCapture(ev.pointerId);

  const { sx, sy, wx, wy } = getPointerPos(ev);
  pointerWorld = { x: wx, y: wy };

  // 1. Check if grabbing an existing Wind Node's aim handle or center
  for (const node of sim.nodes) {
    const pos = renderer.worldToScreen(node.x, node.y);
    const hx = pos.x + Math.cos(node.angle) * 30;
    const hy = pos.y + Math.sin(node.angle) * 30;
    if (Math.hypot(sx - hx, sy - hy) <= 20) {
      sim.selectedNodeId = node.id;
      dragNodeId = node.id;
      dragPreview = { active: true, mode: 'rotate', x: node.x, y: node.y, angle: node.angle };
      return;
    }
    if (Math.hypot(sx - pos.x, sy - pos.y) <= 22) {
      sim.selectedNodeId = node.id;
      dragNodeId = node.id;
      dragPreview = { active: true, mode: 'move', x: node.x, y: node.y, angle: node.angle };
      return;
    }
  }

  // 2. Check if tapping an Urban Center to upgrade/scrub its PM2.5 Air Filter
  for (const city of sim.cities) {
    if (city.activeFromCycle > sim.cycle) continue;
    const pos = renderer.worldToScreen(city.x, city.y);
    if (Math.hypot(sx - pos.x, sy - pos.y) <= 26) {
      sim.upgradeOrScrubCity(city.id);
      return;
    }
  }

  // 3. Check if tapping Volcanic Ash to trigger Ion Dispersal
  if (sim.tryDisperseAshAt(wx, wy)) {
    return;
  }

  // 4. Otherwise start placing & aiming a new Wind Deflector Node
  sim.selectedNodeId = null;
  dragNodeId = null;
  dragPreview = {
    active: true,
    mode: 'create',
    x: wx,
    y: wy,
    angle: Math.PI * 0.92,
  };
});

canvas.addEventListener('pointermove', (ev) => {
  const { sx, sy, wx, wy } = getPointerPos(ev);
  pointerWorld = { x: wx, y: wy };
  if (!dragPreview || !dragPreview.active) return;

  if (dragPreview.mode === 'create') {
    const origin = renderer.worldToScreen(dragPreview.x, dragPreview.y);
    const dx = sx - origin.x;
    const dy = sy - origin.y;
    if (Math.hypot(dx, dy) > 10) {
      dragPreview.angle = Math.atan2(dy, dx);
    }
  } else if (dragPreview.mode === 'rotate' && dragNodeId !== null) {
    const node = sim.nodes.find((n) => n.id === dragNodeId);
    if (node) {
      const origin = renderer.worldToScreen(node.x, node.y);
      node.angle = Math.atan2(sy - origin.y, sx - origin.x);
      dragPreview.angle = node.angle;
    }
  } else if (dragPreview.mode === 'move' && dragNodeId !== null) {
    const node = sim.nodes.find((n) => n.id === dragNodeId);
    if (node) {
      node.x = Math.max(0.05, Math.min(0.95, wx));
      node.y = Math.max(0.10, Math.min(0.90, wy));
      dragPreview.x = node.x;
      dragPreview.y = node.y;
    }
  }
});

function finishDrag(): void {
  if (!dragPreview || !dragPreview.active) return;
  if (dragPreview.mode === 'create') {
    sim.placeNode(dragPreview.x, dragPreview.y, dragPreview.angle);
  }
  dragPreview = null;
  dragNodeId = null;
}

canvas.addEventListener('pointerup', finishDrag);
canvas.addEventListener('pointercancel', finishDrag);

// Keyboard shortcuts
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' || ev.key === ' ') {
    if (sim.screen === 'title' || sim.screen === 'victory' || sim.screen === 'gameover') {
      ev.preventDefault();
      startRun();
      return;
    }
    if (ev.key === ' ' && sim.screen === 'playing') {
      ev.preventDefault();
      sim.togglePause();
    }
  } else if (ev.key === 't' || ev.key === 'T') {
    if (sim.screen === 'playing') sim.toggleSatellite();
  } else if (ev.key === 'm' || ev.key === 'M') {
    void audio.initAndUnlock();
    audio.toggleMute();
  } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
    if (sim.screen === 'playing' && sim.selectedNodeId !== null) {
      sim.removeNode(sim.selectedNodeId);
    }
  }
});

// Hardware gamepad support (optional cursor & quick actions)
let prevGamepadA = false;
let prevGamepadY = false;
function pollGamepad(dt: number): void {
  const pads = navigator.getGamepads?.();
  if (!pads) return;
  const pad = pads[0];
  if (!pad) return;
  const ax = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
  const ay = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
  pointerWorld.x = Math.max(0.05, Math.min(0.95, pointerWorld.x + ax * dt * 0.45));
  pointerWorld.y = Math.max(0.10, Math.min(0.90, pointerWorld.y + ay * dt * 0.45));

  const btnA = Boolean(pad.buttons[0]?.pressed);
  const btnY = Boolean(pad.buttons[3]?.pressed);
  if (btnA && !prevGamepadA) {
    if (sim.screen !== 'playing') startRun();
    else sim.placeNode(pointerWorld.x, pointerWorld.y, Math.PI * 0.9);
  }
  if (btnY && !prevGamepadY && sim.screen === 'playing') {
    sim.toggleSatellite();
  }
  prevGamepadA = btnA;
  prevGamepadY = btnY;
}

function syncHud(snap: HudSnapshot): void {
  titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
  hudLayer.classList.toggle('hidden', snap.screen !== 'playing');
  endOverlay.classList.toggle('hidden', snap.screen !== 'victory' && snap.screen !== 'gameover');

  if (snap.screen === 'playing') {
    elEqVal.textContent = `${snap.equilibrium}%`;
    elEqBar.style.width = `${snap.equilibrium}%`;
    elBioVal.textContent = `${snap.biosphere}%`;
    elBioBar.style.width = `${snap.biosphere}%`;
    elBioBar.classList.toggle('danger', snap.biosphere < 30);
    elAqiVal.textContent = `${snap.airQuality}%`;
    elAqiBar.style.width = `${snap.airQuality}%`;
    elAqiBar.classList.toggle('danger', snap.airQuality < 35);

    elCycle.textContent = `CYCLE ${snap.cycle}/${snap.maxCycles}`;
    elEnergy.textContent = `⚡ ${snap.energy}`;
    elScore.textContent = `${snap.score} PTS`;
    elNodes.textContent = `NODES ${snap.nodeCount}/${snap.maxNodes}`;
    elHint.textContent = snap.hintText;

    btnThermal.classList.toggle('active', snap.satelliteView);
    elThermalLegend.classList.toggle('visible', snap.satelliteView);
    btnSpeed.textContent = `${snap.speed}X`;
    btnPause.textContent = snap.paused ? 'RESUME' : 'PAUSE';
    btnDelNode.disabled = snap.selectedNodeId === null;
    btnMute.textContent = snap.muted ? 'MUTED' : 'AUDIO ON';
  }

  if ((snap.screen === 'victory' || snap.screen === 'gameover') && lastScreen !== snap.screen) {
    elEndEyebrow.textContent = snap.screen === 'victory' ? 'Planetary Equilibrium' : 'Atmospheric Alert';
    elEndTitle.textContent = snap.screen === 'victory' ? 'ATLAS COMPLETE' : 'ECOSYSTEM COLLAPSE';
    elEndReason.textContent = snap.endReason;
    elStatScore.textContent = `${snap.score}`;
    elStatBest.textContent = `${snap.highScore}`;
    elStatAmazon.textContent = `${snap.stats.amazonDeliveries}`;
    elStatBlooms.textContent = `${snap.stats.algalBlooms}`;
    elStatClouds.textContent = `${snap.stats.cloudsSeeded}`;
    elStatAsh.textContent = `${snap.stats.ashDispersed}`;

    if (snap.highScore > lastSavedHigh) {
      lastSavedHigh = snap.highScore;
      void saveState(HIGH_SCORE_KEY, lastSavedHigh);
    }
  }
  lastScreen = snap.screen;
}

// Expose deterministic window.game handle for pf-inspect & pf-playtest
const gameHandle: GameHandle = {
  get state() {
    const snap = sim.getHudSnapshot();
    return {
      screen: snap.screen,
      score: snap.score,
      lives: Math.max(0, Math.ceil(snap.biosphere / 34)),
      equilibrium: snap.equilibrium,
      biosphere: snap.biosphere,
      airQuality: snap.airQuality,
      energy: snap.energy,
      cycle: snap.cycle,
      nodeCount: snap.nodeCount,
      satelliteView: snap.satelliteView,
      paused: snap.paused,
      player: { x: Math.round(pointerWorld.x * 1000) / 1000, y: Math.round(pointerWorld.y * 1000) / 1000 },
    };
  },
  sim(seconds: number) {
    sim.simSeconds(seconds);
    renderer.render(sim, dragPreview);
    syncHud(sim.getHudSnapshot());
  },
  pause() {
    sim.paused = true;
    syncHud(sim.getHudSnapshot());
  },
  resume() {
    sim.paused = false;
    syncHud(sim.getHudSnapshot());
  },
  toggleSatellite() {
    sim.toggleSatellite();
    renderer.render(sim, dragPreview);
    syncHud(sim.getHudSnapshot());
  },
  startGame() {
    startRun();
  },
};
window.game = gameHandle;

// Main 60Hz animation loop
let lastTime = performance.now();
function loop(now: number): void {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  pollGamepad(dt);
  sim.step(dt);
  renderer.render(sim, dragPreview);
  syncHud(sim.getHudSnapshot());

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
