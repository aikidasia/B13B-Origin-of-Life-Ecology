import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { CHANNEL_ORDER, CHANNELS, UPGRADES } from './data';
import { InfographicRenderer } from './renderer';
import { MetabolicSim } from './sim';
import type { ChannelId, GameHandle, UpgradeId } from './types';

interface SavedRecords {
  highScore: number;
  bestDay: number;
}

const DEFAULT_RECORDS: SavedRecords = {
  highScore: 0,
  bestDay: 1,
};

async function boot(): Promise<void> {
  // Wait for local offline fonts before rendering canvas text
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const renderer = new InfographicRenderer(canvas);
  const audio = new GameAudio();

  // DOM references
  const hudLayer = document.getElementById('hud-layer')!;
  const overlayTitle = document.getElementById('overlay-title')!;
  const overlaySummary = document.getElementById('overlay-summary')!;
  const overlayGameover = document.getElementById('overlay-gameover')!;

  const hudDay = document.getElementById('hud-day')!;
  const hudTimer = document.getElementById('hud-timer')!;
  const hudHealth = document.getElementById('hud-health')!;
  const hudHealthBar = document.getElementById('hud-health-bar')!;
  const hudWeight = document.getElementById('hud-weight')!;
  const hudScore = document.getElementById('hud-score')!;
  const hudInsight = document.getElementById('hud-insight')!;

  const bannerWarning = document.getElementById('banner-warning')!;
  const bannerWarningTitle = document.getElementById('banner-warning-title')!;
  const bannerWarningSub = document.getElementById('banner-warning-sub')!;
  const bannerEvent = document.getElementById('banner-event')!;
  const bannerEventTitle = document.getElementById('banner-event-title')!;
  const bannerEventSub = document.getElementById('banner-event-sub')!;

  const dockCap = document.getElementById('dock-cap')!;
  const channelControlsRoot = document.getElementById('channel-controls')!;
  const sliderNutrition = document.getElementById('slider-nutrition') as HTMLInputElement;
  const valNutrition = document.getElementById('val-nutrition')!;
  const btnNutMinus = document.getElementById('btn-nut-minus')!;
  const btnNutPlus = document.getElementById('btn-nut-plus')!;

  const btnStart = document.getElementById('btn-start')!;
  const btnNextDay = document.getElementById('btn-next-day')!;
  const btnRestart = document.getElementById('btn-restart')!;
  const btnPause = document.getElementById('btn-pause')!;
  const btnMute = document.getElementById('btn-mute')!;
  const btnEndDay = document.getElementById('btn-end-day')!;

  const titleControlsHint = document.getElementById('title-controls-hint')!;
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
    titleControlsHint.textContent = 'Drag sliders or tap the 4 glowing nodes to rebalance energy';
  }

  // Build channel slider rows once
  const channelRowEls: Record<
    ChannelId,
    { row: HTMLDivElement; slider: HTMLInputElement; valEl: HTMLSpanElement }
  > = {} as Record<ChannelId, { row: HTMLDivElement; slider: HTMLInputElement; valEl: HTMLSpanElement }>;

  const sim = new MetabolicSim({
    onSurge: () => {
      audio.playSurge();
    },
    onDayComplete: () => {
      audio.playDayComplete();
      void persistRecords();
      renderSummaryModal();
      syncScreenVisibility();
    },
    onGameOver: () => {
      audio.playSiren(performance.now());
      void persistRecords();
      renderGameOverModal();
      syncScreenVisibility();
    },
  });

  // Load persisted high score
  const saved = await loadState<SavedRecords>('metabolic_records', DEFAULT_RECORDS);
  sim.setRecords(
    Number.isFinite(saved.highScore) ? saved.highScore : 0,
    Number.isFinite(saved.bestDay) ? saved.bestDay : 1
  );

  async function persistRecords(): Promise<void> {
    await saveState('metabolic_records', {
      highScore: sim.state.highScore,
      bestDay: sim.state.bestDay,
    });
  }

  registerAutoSave(
    () => ({
      metabolic_records: {
        highScore: sim.state.highScore,
        bestDay: sim.state.bestDay,
      },
    }),
    { intervalMs: 15000 }
  );

  for (const id of CHANNEL_ORDER) {
    const meta = CHANNELS[id];
    const row = document.createElement('div');
    row.className = 'channel-row';
    row.dataset.channel = id;

    const top = document.createElement('div');
    top.className = 'channel-top';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'channel-name';
    nameSpan.innerHTML = `<span class="dot" style="background:${meta.color}"></span>${meta.name}`;

    const valSpan = document.createElement('span');
    valSpan.className = 'channel-val';
    valSpan.style.color = meta.color;
    valSpan.textContent = `${Math.round(sim.state.channels[id])} kcal`;

    top.append(nameSpan, valSpan);

    const ctrls = document.createElement('div');
    ctrls.className = 'slider-controls';

    const minusBtn = document.createElement('button');
    minusBtn.className = 'step-btn';
    minusBtn.textContent = '−';
    minusBtn.setAttribute('aria-label', `Decrease ${meta.name}`);

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = id === 'basal' ? '700' : id === 'movement' ? '80' : id === 'stress' ? '60' : '120';
    slider.max = id === 'basal' ? '1650' : id === 'movement' ? '1050' : '950';
    slider.step = '10';
    slider.value = String(Math.round(sim.state.channels[id]));
    slider.style.accentColor = meta.color;

    const plusBtn = document.createElement('button');
    plusBtn.className = 'step-btn';
    plusBtn.textContent = '+';
    plusBtn.setAttribute('aria-label', `Increase ${meta.name}`);

    slider.addEventListener('input', () => {
      audio.unlockAndStartBgm();
      sim.state.selectedChannel = id;
      sim.setChannel(id, Number(slider.value));
      audio.playTick();
      syncHud();
    });

    minusBtn.addEventListener('click', () => {
      audio.unlockAndStartBgm();
      sim.state.selectedChannel = id;
      sim.adjustChannel(id, -40);
      audio.playTick();
      syncHud();
    });

    plusBtn.addEventListener('click', () => {
      audio.unlockAndStartBgm();
      sim.state.selectedChannel = id;
      sim.adjustChannel(id, 40);
      audio.playTick();
      syncHud();
    });

    row.addEventListener('pointerdown', () => {
      sim.state.selectedChannel = id;
    });

    ctrls.append(minusBtn, slider, plusBtn);
    row.append(top, ctrls);
    channelControlsRoot.append(row);

    channelRowEls[id] = { row, slider, valEl: valSpan };
  }

  // Nutrition controls
  sliderNutrition.addEventListener('input', () => {
    audio.unlockAndStartBgm();
    sim.setNutrition(Number(sliderNutrition.value));
    audio.playTick();
    syncHud();
  });

  btnNutMinus.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    sim.adjustNutrition(-50);
    audio.playTick();
    syncHud();
  });

  btnNutPlus.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    sim.adjustNutrition(50);
    audio.playTick();
    syncHud();
  });

  // Canvas node click interaction
  canvas.addEventListener('pointerdown', (e) => {
    if (sim.state.screen !== 'playing') return;
    audio.unlockAndStartBgm();
    const hit = renderer.hitTestNode(e.clientX, e.clientY);
    if (hit) {
      sim.state.selectedChannel = hit;
      // Clicking Stress trims it; clicking Basal/Movement/Repair boosts it!
      const delta = hit === 'stress' ? -50 : 50;
      sim.adjustChannel(hit, delta);
      audio.playClick();
      syncHud();
    }
  });

  function startGame(): void {
    audio.unlockAndStartBgm();
    audio.playClick();
    sim.startNewGame();
    syncScreenVisibility();
    syncHud();
  }

  btnStart.addEventListener('click', startGame);
  btnRestart.addEventListener('click', startGame);

  btnNextDay.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    audio.playClick();
    sim.nextDay();
    syncScreenVisibility();
    syncHud();
  });

  btnEndDay.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    audio.playClick();
    sim.endDayNow();
  });

  btnPause.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    audio.playClick();
    sim.state.paused = !sim.state.paused;
    btnPause.textContent = sim.state.paused ? 'Resume' : 'Pause';
  });

  btnMute.addEventListener('click', () => {
    const muted = audio.toggleMute();
    btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      const muted = audio.toggleMute();
      btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
      return;
    }

    if (sim.state.screen === 'title' && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      startGame();
      return;
    }

    if (sim.state.screen === 'summary' && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      sim.nextDay();
      audio.playClick();
      syncScreenVisibility();
      syncHud();
      return;
    }

    if (sim.state.screen === 'gameover' && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      startGame();
      return;
    }

    if (sim.state.screen !== 'playing') return;

    if (e.key === '1') sim.state.selectedChannel = 'basal';
    else if (e.key === '2') sim.state.selectedChannel = 'movement';
    else if (e.key === '3') sim.state.selectedChannel = 'stress';
    else if (e.key === '4') sim.state.selectedChannel = 'repair';
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      sim.adjustChannel(sim.state.selectedChannel, 35);
      audio.playTick();
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      sim.adjustChannel(sim.state.selectedChannel, -35);
      audio.playTick();
    } else if (e.key === 'e' || e.key === 'E') {
      sim.adjustNutrition(40);
      audio.playTick();
    } else if (e.key === 'q' || e.key === 'Q') {
      sim.adjustNutrition(-40);
      audio.playTick();
    } else if (e.key === ' ') {
      e.preventDefault();
      sim.state.paused = !sim.state.paused;
      btnPause.textContent = sim.state.paused ? 'Resume' : 'Pause';
    }
    syncHud();
  });

  // Hardware Gamepad polling
  let lastGamepadPoll = 0;
  function pollGamepad(nowMs: number): void {
    if (nowMs - lastGamepadPoll < 120) return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (!pad) return;

    if (pad.buttons[0]?.pressed) {
      lastGamepadPoll = nowMs;
      if (sim.state.screen === 'title' || sim.state.screen === 'gameover') {
        startGame();
        return;
      }
      if (sim.state.screen === 'summary') {
        sim.nextDay();
        syncScreenVisibility();
        syncHud();
        return;
      }
    }

    if (sim.state.screen !== 'playing') return;
    const axX = pad.axes[0] ?? 0;
    const axY = pad.axes[1] ?? 0;
    if (Math.abs(axY) > 0.55) {
      lastGamepadPoll = nowMs;
      const idx = CHANNEL_ORDER.indexOf(sim.state.selectedChannel);
      const nextIdx = (idx + (axY > 0 ? 1 : -1) + CHANNEL_ORDER.length) % CHANNEL_ORDER.length;
      sim.state.selectedChannel = CHANNEL_ORDER[nextIdx];
      syncHud();
    } else if (Math.abs(axX) > 0.45) {
      lastGamepadPoll = nowMs;
      sim.adjustChannel(sim.state.selectedChannel, axX > 0 ? 35 : -35);
      audio.playTick();
      syncHud();
    }
  }

  function renderSummaryModal(): void {
    const r = sim.state.lastReport;
    if (!r) return;
    document.getElementById('sum-kicker')!.textContent = `Day ${r.day} Complete · ${r.profileLabel}`;
    document.getElementById('sum-health')!.textContent = `${r.avgHealth}%`;
    document.getElementById('sum-burn')!.textContent = `${r.totalBurn} kcal`;
    document.getElementById('sum-weight')!.textContent = `${r.weightEnd.toFixed(1)} kg`;
    document.getElementById('sum-insight')!.textContent = `+${r.insightEarned}`;
    document.getElementById('sum-fact')!.textContent = r.fact;
    document.getElementById('sum-wallet')!.textContent = `Insight: ${sim.state.insight}`;

    const grid = document.getElementById('upgrade-grid')!;
    grid.innerHTML = '';

    for (const u of UPGRADES) {
      const lvl = sim.state.upgrades[u.id];
      const cost = sim.getUpgradeCost(u.id);
      const isMax = lvl >= u.maxLevel;
      const canBuy = !isMax && sim.state.insight >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div>
          <div class="upgrade-name" style="color:${u.color}">${u.name} <span style="color:#8fb3d9">Lv.${lvl}/${u.maxLevel}</span></div>
          <div class="upgrade-desc">${u.tagline}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.className = 'upgrade-btn';
      btn.disabled = !canBuy;
      btn.textContent = isMax ? 'MAXED' : `Upgrade · ${cost} Insight`;
      btn.addEventListener('click', () => {
        if (sim.buyUpgrade(u.id)) {
          audio.playUpgrade();
          renderSummaryModal();
          syncHud();
        }
      });

      card.append(btn);
      grid.append(card);
    }
  }

  function renderGameOverModal(): void {
    document.getElementById('go-reason')!.textContent = sim.state.gameOverReason;
    document.getElementById('go-days')!.textContent = String(sim.state.day);
    document.getElementById('go-score')!.textContent = String(sim.state.score);
    document.getElementById('go-best')!.textContent = String(sim.state.highScore);
  }

  function syncScreenVisibility(): void {
    const sc = sim.state.screen;
    overlayTitle.classList.toggle('hidden', sc !== 'title');
    overlaySummary.classList.toggle('hidden', sc !== 'summary');
    overlayGameover.classList.toggle('hidden', sc !== 'gameover');
    hudLayer.classList.toggle('hidden', sc === 'title');
  }

  function syncHud(): void {
    const s = sim.state;
    hudDay.textContent = String(s.day);
    hudTimer.textContent = `${Math.max(0, Math.ceil(s.dayDuration - s.dayTime))}s`;

    const hp = Math.round(s.health);
    hudHealth.textContent = `${hp}%`;
    hudHealth.style.color = hp < 35 ? '#ff4d6d' : hp < 60 ? '#ffb300' : '#00e676';
    hudHealthBar.style.width = `${hp}%`;
    hudHealthBar.style.backgroundColor = hp < 35 ? '#ff4d6d' : hp < 60 ? '#ffb300' : '#00e676';

    hudWeight.textContent = `${s.weight.toFixed(1)} kg`;
    hudWeight.style.color = Math.abs(s.weight - 70) > 8 ? '#ffb300' : '#edf5ff';

    hudScore.textContent = String(s.score);
    hudInsight.textContent = String(s.insight);
    dockCap.textContent = `${Math.round(s.totalBurn).toLocaleString()} kcal Burn`;

    // Sync sliders & channel highlights
    const basalFloor = sim.getBasalFloor();
    for (const id of CHANNEL_ORDER) {
      const ui = channelRowEls[id];
      const val = Math.round(s.channels[id]);
      ui.valEl.textContent = `${val} kcal`;
      if (document.activeElement !== ui.slider) {
        ui.slider.value = String(val);
      }
      ui.row.classList.toggle('selected', s.selectedChannel === id);
      const isDanger =
        (id === 'stress' && val > 420) ||
        (id === 'basal' && val < basalFloor - 40) ||
        (id === 'repair' && val < 240);
      ui.row.classList.toggle('danger', isDanger);
    }

    const effIntake = s.nutritionIntake + (s.activeEvent?.intakeDelta ?? 0);
    valNutrition.textContent = `${Math.round(effIntake).toLocaleString()} kcal`;
    if (document.activeElement !== sliderNutrition) {
      sliderNutrition.value = String(Math.round(s.nutritionIntake));
    }

    // Warning Siren banner
    if (s.warningActive) {
      bannerWarning.classList.add('visible');
      bannerWarningTitle.textContent = `⚠ WARNING: ${s.warningReason}`;
      bannerWarningSub.textContent =
        s.channels.stress > 420
          ? 'Increase Movement or reduce Stress Inflammation to restore balance!'
          : 'Reallocate daily energy budget immediately!';
    } else {
      bannerWarning.classList.remove('visible');
    }

    // Active Surge Event banner
    if (s.activeEvent && s.screen === 'playing') {
      bannerEvent.classList.add('visible');
      bannerEvent.style.borderColor = s.activeEvent.accentColor;
      bannerEventTitle.style.color = s.activeEvent.accentColor;
      bannerEventTitle.textContent = `⚡ ${s.activeEvent.title.toUpperCase()} · ${Math.ceil(
        s.activeEvent.remaining
      )}s`;
      bannerEventSub.textContent = s.activeEvent.subtitle;
    } else {
      bannerEvent.classList.remove('visible');
    }

    // Sync window.game.state mirror
    updateGameHandleState();
  }

  // Responsive resize handling
  function handleResize(): void {
    renderer.resize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', handleResize);
  handleResize();

  // Typed window.game handle for deterministic playtesting
  const handle: GameHandle = {
    state: {
      screen: sim.state.screen,
      score: sim.state.score,
      lives: sim.state.lives,
      day: sim.state.day,
      health: sim.state.health,
      weight: sim.state.weight,
      warningActive: sim.state.warningActive,
      player: {
        x: 0,
        y: 0,
        channels: { ...sim.state.channels },
        nutritionIntake: sim.state.nutritionIntake,
      },
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      renderer.render(sim.state, 0.016);
      syncScreenVisibility();
      syncHud();
    },
    pause(): void {
      sim.state.paused = true;
      btnPause.textContent = 'Resume';
    },
    resume(): void {
      sim.state.paused = false;
      btnPause.textContent = 'Pause';
    },
    startGame,
    adjustChannel(id: ChannelId, delta: number): void {
      sim.adjustChannel(id, delta);
      syncHud();
    },
    setChannel(id: ChannelId, value: number): void {
      sim.setChannel(id, value);
      syncHud();
    },
    setNutrition(kcal: number): void {
      sim.setNutrition(kcal);
      syncHud();
    },
    buyUpgrade(id: UpgradeId): boolean {
      const ok = sim.buyUpgrade(id);
      if (ok) renderSummaryModal();
      syncHud();
      return ok;
    },
    nextDay(): void {
      sim.nextDay();
      syncScreenVisibility();
      syncHud();
    },
  };

  function updateGameHandleState(): void {
    const s = sim.state;
    handle.state.screen = s.screen;
    handle.state.score = s.score;
    handle.state.lives = s.lives;
    handle.state.day = s.day;
    handle.state.health = Math.round(s.health);
    handle.state.weight = Math.round(s.weight * 10) / 10;
    handle.state.warningActive = s.warningActive;
    handle.state.player = {
      x: Math.round(s.fulcrumAngle * 100),
      y: Math.round(s.health),
      channels: { ...s.channels },
      nutritionIntake: s.nutritionIntake,
    };
  }

  window.game = handle;

  // Main 60fps loop
  let lastTs = performance.now();
  let hudAccum = 0;

  function frame(now: number): void {
    const dt = Math.min(0.1, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;

    pollGamepad(now);
    sim.step(dt);
    renderer.render(sim.state, dt);

    if (sim.state.warningActive && !sim.state.paused) {
      audio.playSiren(now);
    }

    hudAccum += dt;
    if (hudAccum >= 0.08) {
      hudAccum = 0;
      syncHud();
    }

    requestAnimationFrame(frame);
  }

  syncScreenVisibility();
  syncHud();
  requestAnimationFrame(frame);
}

void boot();
