import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { OrbitAudio } from './audio';
import { ACTIONS, MAX_ENERGY, MAX_LIVES, RINGS } from './config';
import { OrbitRenderer } from './renderer';
import { OrbitSimulation } from './simulation';
import { CheckInActionId } from './types';

const HIGH_SCORE_KEY = 'orbits_of_trust_high_score';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing DOM element #${id}`);
  return el as T;
}

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas text draws crisply
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 400)),
    ]);
  }

  const canvas = byId<HTMLCanvasElement>('game-canvas');
  const hud = byId<HTMLDivElement>('hud');
  const titleOverlay = byId<HTMLDivElement>('title-overlay');
  const gameoverOverlay = byId<HTMLDivElement>('gameover-overlay');
  const btnStart = byId<HTMLButtonElement>('btn-start');
  const btnRestart = byId<HTMLButtonElement>('btn-restart');
  const btnEndWeek = byId<HTMLButtonElement>('btn-end-week');
  const btnMute = byId<HTMLButtonElement>('btn-mute');
  const muteLabel = byId<HTMLSpanElement>('mute-label');
  const hudWeek = byId<HTMLSpanElement>('hud-week');
  const hudEnergy = byId<HTMLSpanElement>('hud-energy');
  const hudEnergyPips = byId<HTMLDivElement>('hud-energy-pips');
  const hudScrollFill = byId<HTMLDivElement>('hud-scroll-fill');
  const hudScore = byId<HTMLSpanElement>('hud-score');
  const hudHearts = byId<HTMLDivElement>('hud-hearts');
  const nodeInspector = byId<HTMLDivElement>('node-inspector');
  const inspectorDot = byId<HTMLSpanElement>('inspector-dot');
  const inspectorText = byId<HTMLSpanElement>('inspector-text');
  const eventBanner = byId<HTMLDivElement>('event-banner');
  const bannerCard = byId<HTMLDivElement>('banner-card');
  const bannerTitle = byId<HTMLDivElement>('banner-title');
  const bannerDesc = byId<HTMLDivElement>('banner-desc');
  const titleBestScore = byId<HTMLDivElement>('title-best-score');
  const goScore = byId<HTMLDivElement>('go-score');
  const goWeeks = byId<HTMLDivElement>('go-weeks');
  const goBlooms = byId<HTMLDivElement>('go-blooms');
  const goBestScore = byId<HTMLDivElement>('go-best-score');
  const gameoverReason = byId<HTMLParagraphElement>('gameover-reason');
  const controlVerb = byId<HTMLSpanElement>('control-verb');
  const actionButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.action-btn'));

  // Device-aware prompt copy
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
    controlVerb.textContent = 'Tap';
  }

  // Build energy pips once
  const pipEls: HTMLSpanElement[] = [];
  for (let i = 0; i < MAX_ENERGY; i++) {
    const pip = document.createElement('span');
    pip.className = i === 0 ? 'energy-pip active boundary' : 'energy-pip active';
    hudEnergyPips.appendChild(pip);
    pipEls.push(pip);
  }
  const heartEls = Array.from(hudHearts.querySelectorAll<HTMLSpanElement>('.heart-dot'));

  const audio = new OrbitAudio();
  const renderer = new OrbitRenderer(canvas);

  const sim = new OrbitSimulation({
    onCheckIn: (ring, action) => {
      audio.playCheckIn(ring, action);
      navigator.vibrate?.(12);
    },
    onSocialBloom: () => {
      audio.playSocialBloom();
      navigator.vibrate?.([15, 40, 20]);
    },
    onFreeze: () => {
      audio.playFreeze();
      navigator.vibrate?.(35);
    },
    onLifeEvent: (positive) => {
      audio.playLifeEvent(positive);
    },
    onWeekAdvance: (balanced) => {
      audio.playWeekAdvance(balanced);
    },
    onHighScore: (newBest) => {
      saveState(HIGH_SCORE_KEY, newBest).catch(() => {});
    },
    onStateChange: () => {
      syncDom();
    },
  });

  // Load persisted high score safely
  const savedBest = await loadState<number>(HIGH_SCORE_KEY, 0);
  if (Number.isFinite(savedBest) && savedBest > 0) {
    sim.setHighScore(savedBest);
  }

  let lastScrollWidth = -1;

  function syncMuteLabel(): void {
    muteLabel.textContent = audio.isMuted() ? 'Muted' : 'Sound On';
  }

  function syncDom(): void {
    const snap = sim.getSnapshot();

    // Screen visibility
    const isPlaying = snap.screen === 'playing';
    hud.classList.toggle('hidden', !isPlaying);
    titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    gameoverOverlay.classList.toggle('hidden', snap.screen !== 'gameover');

    if (snap.highScore > 0) {
      titleBestScore.textContent = `Best Trust Score: ${snap.highScore}`;
      goBestScore.textContent = `Best Trust Score: ${snap.highScore}`;
    } else {
      titleBestScore.textContent = '';
      goBestScore.textContent = '';
    }

    if (snap.screen === 'gameover') {
      goScore.textContent = String(snap.score);
      goWeeks.textContent = String(snap.week);
      goBlooms.textContent = String(snap.blooms);
      gameoverReason.textContent = snap.gameOverReason;
    }

    hudWeek.textContent = String(snap.week);
    hudEnergy.textContent = `${snap.energy}/${snap.maxEnergy}`;
    hudScore.textContent = String(snap.score);

    for (let i = 0; i < pipEls.length; i++) {
      pipEls[i].classList.toggle('active', i < snap.energy);
    }

    for (let i = 0; i < MAX_LIVES; i++) {
      if (heartEls[i]) {
        heartEls[i].classList.toggle('lost', i >= snap.lives);
      }
    }

    // Action button selection & affordability
    for (const btn of actionButtons) {
      const id = btn.dataset.action as CheckInActionId;
      const cfg = ACTIONS[id];
      btn.classList.toggle('selected', id === snap.selectedAction);
      btn.classList.toggle('disabled', snap.energy < cfg.cost || snap.frozenSeconds > 0);
    }

    // Banner state
    if (sim.banner) {
      bannerTitle.textContent = sim.banner.title;
      bannerDesc.textContent = sim.banner.desc;
      bannerCard.className = `banner-card ${sim.banner.tone}`;
      eventBanner.classList.add('visible');
    } else {
      eventBanner.classList.remove('visible');
    }

    // Inspector pill
    const inspectId = sim.hoveredNodeId ?? sim.focusedNodeId;
    const inspected = inspectId !== null ? sim.friends.find((f) => f.id === inspectId) : null;
    if (inspected && isPlaying) {
      const ringCfg = RINGS[inspected.ring];
      inspectorDot.style.background = ringCfg.color;
      const status = inspected.urgentShock
        ? 'Needs support (1.5x)'
        : inspected.checkedInThisWeek
          ? 'Nurtured this week'
          : `-${ringCfg.weeklyDecay} if neglected`;
      inspectorText.textContent = `${inspected.name} · ${inspected.archetype} · ${Math.round(inspected.trust)}% Trust · ${status}`;
      nodeInspector.classList.add('visible');
    } else {
      nodeInspector.classList.remove('visible');
    }

    syncMuteLabel();
  }

  function startRun(): void {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    sim.startNewRun();
    syncDom();
  }

  // Primary CTA buttons
  btnStart.addEventListener('click', () => startRun());
  btnRestart.addEventListener('click', () => startRun());

  btnEndWeek.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    sim.endWeek();
  });

  btnMute.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    audio.toggleMute();
    syncMuteLabel();
  });

  for (const btn of actionButtons) {
    btn.addEventListener('click', () => {
      audio.unlockAndStartBgm();
      audio.playUiClick();
      const id = btn.dataset.action as CheckInActionId;
      sim.selectAction(id);
    });
  }

  // Canvas pointer interaction (mouse & touch)
  canvas.addEventListener('pointermove', (e) => {
    if (sim.screen !== 'playing') return;
    const hit = renderer.hitTestNode(sim, e.clientX, e.clientY);
    const nextHover = hit ? hit.id : null;
    if (nextHover !== sim.hoveredNodeId) {
      sim.hoveredNodeId = nextHover;
      canvas.style.cursor = nextHover !== null ? 'pointer' : 'default';
      syncDom();
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    audio.unlockAndStartBgm();
    if (sim.screen !== 'playing') return;

    const hit = renderer.hitTestNode(sim, e.clientX, e.clientY);
    if (hit) {
      sim.performCheckIn(hit.id);
      return;
    }

    // If Gathering action is selected, tapping anywhere on a ring nurtures that entire ring!
    if (sim.selectedAction === 'gather') {
      const ringId = renderer.hitTestRing(e.clientX, e.clientY);
      if (ringId !== null) {
        const ringFriend = sim.friends.find((f) => f.ring === ringId);
        if (ringFriend) {
          sim.performCheckIn(ringFriend.id, 'gather');
        }
      }
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      startRun();
      return;
    }
    if (sim.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      startRun();
      return;
    }
    if (sim.screen !== 'playing') return;

    if (e.key === '1') {
      audio.playUiClick();
      sim.selectAction('text');
    } else if (e.key === '2') {
      audio.playUiClick();
      sim.selectAction('coffee');
    } else if (e.key === '3') {
      audio.playUiClick();
      sim.selectAction('deep');
    } else if (e.key === '4') {
      audio.playUiClick();
      sim.selectAction('gather');
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      sim.endWeek();
    } else if (e.key === 'm' || e.key === 'M') {
      audio.toggleMute();
      syncMuteLabel();
    }
  });

  // Hardware gamepad polling (optional gentle support: D-pad cycles actions, A checks in focused/lowest trust friend, Start/B ends week)
  let prevButtons: boolean[] = [];
  function pollGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;
    const pressed = (idx: number): boolean =>
      Boolean(pad.buttons[idx]?.pressed) && !prevButtons[idx];

    if (sim.screen === 'title' && (pressed(0) || pressed(9))) {
      startRun();
    } else if (sim.screen === 'gameover' && (pressed(0) || pressed(9))) {
      startRun();
    } else if (sim.screen === 'playing') {
      const order: CheckInActionId[] = ['text', 'coffee', 'deep', 'gather'];
      const curIdx = order.indexOf(sim.selectedAction);
      if (pressed(14)) sim.selectAction(order[(curIdx + 3) % 4]);
      if (pressed(15)) sim.selectAction(order[(curIdx + 1) % 4]);
      if (pressed(0)) {
        // Check in on lowest-trust unchecked friend (or urgent friend)
        const target =
          sim.friends.find((f) => f.urgentShock) ??
          [...sim.friends].sort((a, b) => a.trust - b.trust)[0];
        if (target) sim.performCheckIn(target.id);
      }
      if (pressed(1) || pressed(9)) {
        sim.endWeek();
      }
    }
    prevButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  // Responsive resize
  const onResize = (): void => {
    renderer.resize();
    renderer.render(sim);
  };
  window.addEventListener('resize', onResize);

  // Expose deterministic handle for playtesting & debugging
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      syncDom();
      renderer.render(sim);
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startGame() {
      startRun();
    },
    restartGame() {
      startRun();
    },
    selectAction(action: CheckInActionId) {
      sim.selectAction(action);
    },
    performCheckIn(nodeId: number, action?: CheckInActionId) {
      return sim.performCheckIn(nodeId, action);
    },
    endWeek() {
      sim.endWeek();
    },
  };

  syncDom();

  // Main requestAnimationFrame loop
  let lastTs = performance.now();
  function frame(ts: number): void {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    pollGamepad();
    sim.step(dt);

    // Lightweight continuous scroll-drift bar update without touching full DOM
    const scrollPct = Math.round(sim.scrollDrift);
    if (scrollPct !== lastScrollWidth) {
      lastScrollWidth = scrollPct;
      hudScrollFill.style.width = `${scrollPct}%`;
    }

    renderer.render(sim);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

boot().catch((err) => {
  console.error('Failed to boot Orbits of Trust:', err);
});
