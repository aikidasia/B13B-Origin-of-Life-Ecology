import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { ForecasterAudio } from './audio';
import { WavePhysicsEngine, clamp, wrapDeg } from './physics';
import { OscilloscopeRenderer } from './renderer';
import type {
  CargoShip,
  GamePublicState,
  Particle,
  SaveData,
  ScreenState,
  StormSurgeRuntime,
  TuningState,
  ZoneConfig,
  ZoneRewardSummary,
} from './types';
import { OCEAN_ZONES } from './zones';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highestUnlockedZone: 0,
  totalFunding: 0,
  bestFunding: 0,
  zonesCleared: 0,
  muted: false,
};

const SAVE_KEY = 'rogue_swell_save_v1';

class RogueSwellGame {
  private tankCanvas: HTMLCanvasElement;
  private tankCtx: CanvasRenderingContext2D;
  private scopeCanvas: HTMLCanvasElement;
  private scopeCtx: CanvasRenderingContext2D;

  private physics = new WavePhysicsEngine();
  private renderer = new OscilloscopeRenderer();
  private audio = new ForecasterAudio(false);

  private screen: ScreenState = 'title';
  private paused = false;
  private speedMultiplier = 1.0;

  private zoneIndex = 0;
  private zone: ZoneConfig = OCEAN_ZONES[0];
  private time = 0;
  private zoneTime = 0;

  private tuning: TuningState = { ...OCEAN_ZONES[0].initialTuning };
  private ships: CargoShip[] = [];
  private selectedShipId: string | null = null;
  private particles: Particle[] = [];

  private surge: StormSurgeRuntime = {
    active: false,
    intensity: 0,
    warningBannerTimer: 0,
    windAngle: 2.8,
    triggeredIndices: [],
    freqOffset: 0,
    currentOffset: 0,
    phaseOffset: 0,
    ampBoost: 0,
  };

  private draggingWaypoint: { shipId: string; wpIndex: number } | null = null;
  private hoverWaypoint: { shipId: string; wpIndex: number } | null = null;

  private shakeTimer = 0;
  private shakeMagnitude = 0;
  private fractureFlash = 0;
  private fracturedReason = '';

  private syncSamples = 0;
  private syncAccumulator = 0;
  private wasLocked = false;
  private funding = 0;
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private lastReward: ZoneRewardSummary | null = null;

  private isCoarsePointer = false;
  private rafId = 0;
  private lastFrameMs = 0;
  private uiUpdateAccum = 0;
  private keysDown = new Set<string>();
  private unsubscribeAutoSave: (() => void) | null = null;

  // Cached DOM references
  private elZoneBadge!: HTMLElement;
  private elConvoyCount!: HTMLElement;
  private elFunding!: HTMLElement;
  private elRogueProb!: HTMLElement;
  private elRogueBar!: HTMLElement;
  private elMaxWave!: HTMLElement;
  private elSyncBadge!: HTMLElement;
  private elSurgeBanner!: HTMLElement;
  private elControlHint!: HTMLElement;
  private elHullStress!: HTMLElement;
  private elStressBar!: HTMLElement;
  private elZoneSub!: HTMLElement;

  private elFreqInput!: HTMLInputElement;
  private elCurrInput!: HTMLInputElement;
  private elPhaseInput!: HTMLInputElement;
  private elFreqVal!: HTMLElement;
  private elCurrVal!: HTMLElement;
  private elPhaseVal!: HTMLElement;
  private elFreqRow!: HTMLElement;
  private elCurrRow!: HTMLElement;
  private elPhaseRow!: HTMLElement;

  private elBtnMute!: HTMLButtonElement;
  private elBtnSpeed!: HTMLButtonElement;
  private elBtnResetRoute!: HTMLButtonElement;
  private elShipTabs!: HTMLElement;

  private elTitleOverlay!: HTMLElement;
  private elZoneClearOverlay!: HTMLElement;
  private elFractureOverlay!: HTMLElement;
  private elVictoryOverlay!: HTMLElement;

  private elBtnStart!: HTMLButtonElement;
  private elBtnNextZone!: HTMLButtonElement;
  private elBtnRetry!: HTMLButtonElement;
  private elBtnPlayAgain!: HTMLButtonElement;

  private elClearTitle!: HTMLElement;
  private elClearCargo!: HTMLElement;
  private elClearStress!: HTMLElement;
  private elClearSync!: HTMLElement;
  private elClearTotal!: HTMLElement;
  private elFractureDesc!: HTMLElement;
  private elVictoryFunding!: HTMLElement;
  private elVictoryBest!: HTMLElement;

  constructor() {
    const tank = document.getElementById('wave-tank') as HTMLCanvasElement | null;
    const scope = document.getElementById('oscilloscope-canvas') as HTMLCanvasElement | null;
    if (!tank || !scope) throw new Error('Missing canvas elements');

    const tCtx = tank.getContext('2d');
    const sCtx = scope.getContext('2d');
    if (!tCtx || !sCtx) throw new Error('Unable to acquire 2D contexts');

    this.tankCanvas = tank;
    this.tankCtx = tCtx;
    this.scopeCanvas = scope;
    this.scopeCtx = sCtx;

    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.bindDom();
    this.bindEvents();
    this.registerWindowHandle();
  }

  public async init(): Promise<void> {
    await Promise.allSettled([
      document.fonts?.ready,
      this.audio.preload(),
      this.hydrateSave(),
    ]);

    this.loadZone(0, false);
    this.resizeCanvases();
    this.updateHintCopy();
    this.syncOverlayVisibility();
    this.updateHudDom();

    // Auto-save on tab close / periodic checkpoint
    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        [SAVE_KEY]: {
          ...this.saveData,
          totalFunding: this.funding,
          bestFunding: Math.max(this.saveData.bestFunding, this.funding),
          muted: this.audio.isMuted(),
        },
      }),
      { intervalMs: 12000 },
    );

    this.lastFrameMs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.saveData = {
          ...DEFAULT_SAVE,
          ...loaded,
          highestUnlockedZone: Number.isFinite(loaded.highestUnlockedZone)
            ? clamp(Math.floor(loaded.highestUnlockedZone!), 0, OCEAN_ZONES.length - 1)
            : 0,
          totalFunding: Number.isFinite(loaded.totalFunding) ? loaded.totalFunding! : 0,
          bestFunding: Number.isFinite(loaded.bestFunding) ? loaded.bestFunding! : 0,
          zonesCleared: Number.isFinite(loaded.zonesCleared) ? loaded.zonesCleared! : 0,
          muted: Boolean(loaded.muted),
        };
        this.audio.setMuted(this.saveData.muted);
      }
    } catch {
      this.saveData = { ...DEFAULT_SAVE };
    }
  }

  private persistSave(): void {
    this.saveData.bestFunding = Math.max(this.saveData.bestFunding, this.funding);
    this.saveData.totalFunding = this.funding;
    this.saveData.muted = this.audio.isMuted();
    void saveState(SAVE_KEY, this.saveData);
  }

  private bindDom(): void {
    const q = <T extends HTMLElement>(id: string): T => {
      const el = document.getElementById(id) as T | null;
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    };

    this.elZoneBadge = q('hud-zone-badge');
    this.elConvoyCount = q('hud-convoy-count');
    this.elFunding = q('hud-funding');
    this.elRogueProb = q('hud-rogue-prob');
    this.elRogueBar = q('hud-rogue-bar');
    this.elMaxWave = q('hud-max-wave');
    this.elSyncBadge = q('hud-sync-badge');
    this.elSurgeBanner = q('storm-surge-banner');
    this.elControlHint = q('control-hint');
    this.elHullStress = q('hud-hull-stress');
    this.elStressBar = q('hud-stress-bar');
    this.elZoneSub = q('hud-zone-sub');

    this.elFreqInput = q<HTMLInputElement>('dial-freq');
    this.elCurrInput = q<HTMLInputElement>('dial-curr');
    this.elPhaseInput = q<HTMLInputElement>('dial-phase');
    this.elFreqVal = q('val-freq');
    this.elCurrVal = q('val-curr');
    this.elPhaseVal = q('val-phase');
    this.elFreqRow = q('row-freq');
    this.elCurrRow = q('row-curr');
    this.elPhaseRow = q('row-phase');

    this.elBtnMute = q<HTMLButtonElement>('btn-mute');
    this.elBtnSpeed = q<HTMLButtonElement>('btn-speed');
    this.elBtnResetRoute = q<HTMLButtonElement>('btn-reset-route');
    this.elShipTabs = q('ship-tabs');

    this.elTitleOverlay = q('overlay-title');
    this.elZoneClearOverlay = q('overlay-zone-clear');
    this.elFractureOverlay = q('overlay-fracture');
    this.elVictoryOverlay = q('overlay-victory');

    this.elBtnStart = q<HTMLButtonElement>('btn-start');
    this.elBtnNextZone = q<HTMLButtonElement>('btn-next-zone');
    this.elBtnRetry = q<HTMLButtonElement>('btn-retry');
    this.elBtnPlayAgain = q<HTMLButtonElement>('btn-play-again');

    this.elClearTitle = q('clear-title');
    this.elClearCargo = q('clear-cargo');
    this.elClearStress = q('clear-stress');
    this.elClearSync = q('clear-sync');
    this.elClearTotal = q('clear-total');
    this.elFractureDesc = q('fracture-desc');
    this.elVictoryFunding = q('victory-funding');
    this.elVictoryBest = q('victory-best');
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.resizeCanvases());

    // First gesture unlocks audio cleanly
    const unlockOnce = () => {
      this.audio.unlockAndStartBgm();
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    // Primary CTA buttons
    this.elBtnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSyncLock();
      this.startNewCampaign();
    });

    this.elBtnNextZone.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playWaypointPing();
      if (this.zoneIndex + 1 < OCEAN_ZONES.length) {
        this.loadZone(this.zoneIndex + 1, true);
      } else {
        this.screen = 'victory';
        this.syncOverlayVisibility();
      }
    });

    this.elBtnRetry.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playWaypointPing();
      this.loadZone(this.zoneIndex, true);
    });

    this.elBtnPlayAgain.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSyncLock();
      this.startNewCampaign();
    });

    // Top bar controls
    this.elBtnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteButton();
      this.persistSave();
    });

    this.elBtnSpeed.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.speedMultiplier = this.speedMultiplier === 1.0 ? 0.5 : 1.0;
      this.elBtnSpeed.textContent = this.speedMultiplier === 1.0 ? '1.0×' : '0.5×';
      this.elBtnSpeed.classList.toggle('active', this.speedMultiplier < 1.0);
      this.audio.playDialClick(0.6);
    });

    this.elBtnResetRoute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.resetSelectedShipWaypoints();
      this.audio.playWaypointPing();
    });

    // Oscilloscope tuning sliders
    this.elFreqInput.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.tuning.frequency = parseFloat(this.elFreqInput.value);
      this.audio.playDialClick((this.tuning.frequency - 0.06) / 0.18);
      this.updateSliderReadouts();
    });

    this.elCurrInput.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.tuning.currentSpeed = parseFloat(this.elCurrInput.value);
      this.audio.playDialClick(this.tuning.currentSpeed / 6.0);
      this.updateSliderReadouts();
    });

    this.elPhaseInput.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.tuning.phaseDeg = parseFloat(this.elPhaseInput.value);
      this.audio.playDialClick(this.tuning.phaseDeg / 360);
      this.updateSliderReadouts();
    });

    // Wave tank pointer interactions (drag waypoints or tap to steer)
    this.tankCanvas.addEventListener('pointerdown', (e) => this.onTankPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onTankPointerMove(e));
    window.addEventListener('pointerup', () => this.onTankPointerUp());
    window.addEventListener('pointercancel', () => this.onTankPointerUp());

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        // Don't hijack range input arrow adjustments if focused on slider
        if (document.activeElement?.tagName !== 'INPUT') {
          e.preventDefault();
        }
      }
      this.keysDown.add(e.code);

      if (e.code === 'Enter' || e.code === 'Space') {
        if (this.screen === 'title') {
          this.audio.unlockAndStartBgm();
          this.audio.playSyncLock();
          this.startNewCampaign();
          return;
        }
        if (this.screen === 'gameover') {
          this.loadZone(this.zoneIndex, true);
          return;
        }
        if (this.screen === 'zone_clear') {
          if (this.zoneIndex + 1 < OCEAN_ZONES.length) {
            this.loadZone(this.zoneIndex + 1, true);
          } else {
            this.screen = 'victory';
            this.syncOverlayVisibility();
          }
          return;
        }
        if (this.screen === 'victory') {
          this.startNewCampaign();
          return;
        }
        if (this.screen === 'playing' && e.code === 'Space') {
          this.speedMultiplier = this.speedMultiplier === 1.0 ? 0.5 : 1.0;
          this.elBtnSpeed.textContent = this.speedMultiplier === 1.0 ? '1.0×' : '0.5×';
          this.elBtnSpeed.classList.toggle('active', this.speedMultiplier < 1.0);
        }
      }

      if (this.screen === 'playing') {
        if (e.code === 'KeyR') {
          this.loadZone(this.zoneIndex, true);
        } else if (e.code === 'KeyM') {
          this.audio.toggleMute();
          this.updateMuteButton();
        } else if (e.code === 'Digit1' && this.ships[0]) {
          this.selectShip(this.ships[0].id);
        } else if (e.code === 'Digit2' && this.ships[1]) {
          this.selectShip(this.ships[1].id);
        } else if (e.code === 'Digit3' && this.ships[2]) {
          this.selectShip(this.ships[2].id);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.code);
    });
  }

  private resizeCanvases(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const tRect = this.tankCanvas.getBoundingClientRect();
    if (tRect.width > 0 && tRect.height > 0) {
      this.tankCanvas.width = Math.round(tRect.width * dpr);
      this.tankCanvas.height = Math.round(tRect.height * dpr);
      this.tankCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const sRect = this.scopeCanvas.getBoundingClientRect();
    if (sRect.width > 0 && sRect.height > 0) {
      this.scopeCanvas.width = Math.round(sRect.width * dpr);
      this.scopeCanvas.height = Math.round(sRect.height * dpr);
      this.scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  private updateHintCopy(): void {
    if (this.isCoarsePointer) {
      this.elControlHint.textContent =
        'Drag waypoints or tap sea to steer · Align 3 dials to lock 30m rogue waves';
    } else {
      this.elControlHint.textContent =
        'Drag waypoints or click sea to steer · Tune FREQ / CURR / PHASE to expose 30m rogue peaks · SPACE: Slow-Mo';
    }
  }

  private startNewCampaign(): void {
    this.funding = 0;
    this.loadZone(0, true);
  }

  private loadZone(index: number, startPlaying: boolean): void {
    this.zoneIndex = clamp(index, 0, OCEAN_ZONES.length - 1);
    this.zone = OCEAN_ZONES[this.zoneIndex];
    this.zoneTime = 0;
    this.tuning = { ...this.zone.initialTuning };
    this.particles = [];
    this.draggingWaypoint = null;
    this.hoverWaypoint = null;
    this.shakeTimer = 0;
    this.fractureFlash = 0;
    this.fracturedReason = '';
    this.syncSamples = 0;
    this.syncAccumulator = 0;
    this.wasLocked = false;
    this.speedMultiplier = 1.0;
    this.elBtnSpeed.textContent = '1.0×';
    this.elBtnSpeed.classList.remove('active');

    this.surge = {
      active: false,
      intensity: 0,
      warningBannerTimer: 0,
      windAngle: 2.8,
      triggeredIndices: [],
      freqOffset: 0,
      currentOffset: 0,
      phaseOffset: 0,
      ampBoost: 0,
    };

    // Instantiate cargo ships with 3 editable waypoints across the ocean tank
    this.ships = this.zone.ships.map((tpl) => {
      const y1 = clamp(tpl.startY + (tpl.destY - tpl.startY) * 0.25, 0.14, 0.86);
      const y2 = clamp(tpl.startY + (tpl.destY - tpl.startY) * 0.55, 0.14, 0.86);
      const y3 = clamp(tpl.startY + (tpl.destY - tpl.startY) * 0.82, 0.14, 0.86);
      return {
        id: tpl.id,
        name: tpl.name,
        x: 0.055,
        y: tpl.startY,
        vx: 0,
        vy: 0,
        heading: 0,
        speed: tpl.speed,
        departDelay: tpl.departDelay,
        departed: tpl.departDelay <= 0,
        arrived: false,
        fractured: false,
        hullStress: 0,
        maxWaveEncountered: 0,
        currentWaveHeight: 8,
        cargoValue: tpl.cargoValue,
        color: tpl.color,
        waypoints: [
          { x: 0.28, y: y1, reached: false },
          { x: 0.53, y: y2, reached: false },
          { x: 0.77, y: y3, reached: false },
        ],
        destX: 0.945,
        destY: tpl.destY,
        wakeTrail: [],
        warningTimer: 0,
      };
    });

    this.selectedShipId = this.ships[0]?.id ?? null;

    // Sync sliders to initial tuning
    this.elFreqInput.value = this.tuning.frequency.toFixed(3);
    this.elCurrInput.value = this.tuning.currentSpeed.toFixed(1);
    this.elPhaseInput.value = String(Math.round(this.tuning.phaseDeg));
    this.updateSliderReadouts();
    this.rebuildShipTabs();

    if (startPlaying) {
      this.screen = 'playing';
    }
    this.syncOverlayVisibility();
    this.physics.updateField(this.zone, this.tuning, this.surge, this.time);
    this.updateHudDom();
  }

  private resetSelectedShipWaypoints(): void {
    const ship = this.ships.find((s) => s.id === this.selectedShipId);
    if (!ship || ship.arrived || ship.fractured) return;
    const rem = ship.waypoints.filter((w) => !w.reached);
    const n = rem.length;
    if (n === 0) return;
    for (let i = 0; i < n; i++) {
      const frac = (i + 1) / (n + 1);
      rem[i].x = clamp(ship.x + (ship.destX - ship.x) * frac, 0.12, 0.88);
      rem[i].y = clamp(ship.y + (ship.destY - ship.y) * frac, 0.12, 0.88);
    }
  }

  private selectShip(shipId: string): void {
    this.selectedShipId = shipId;
    this.rebuildShipTabs();
  }

  private rebuildShipTabs(): void {
    this.elShipTabs.innerHTML = '';
    for (let i = 0; i < this.ships.length; i++) {
      const ship = this.ships[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ship-tab';
      if (ship.id === this.selectedShipId) btn.classList.add('selected');
      if (ship.arrived) btn.classList.add('arrived');
      if (ship.fractured) btn.classList.add('fractured');
      btn.style.setProperty('--ship-color', ship.color);
      btn.textContent = `${i + 1}·${ship.name.replace('MV ', '')}`;
      btn.addEventListener('click', () => {
        this.selectShip(ship.id);
        this.audio.playDialClick(0.7);
      });
      this.elShipTabs.appendChild(btn);
    }
  }

  private getTankNormalizedCoords(e: PointerEvent): { x: number; y: number } {
    const rect = this.tankCanvas.getBoundingClientRect();
    const x = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0.04, 0.96);
    const y = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0.06, 0.94);
    return { x, y };
  }

  private findClosestWaypoint(
    nx: number,
    ny: number,
    maxDistPx: number,
  ): { shipId: string; wpIndex: number } | null {
    const rect = this.tankCanvas.getBoundingClientRect();
    const px = nx * rect.width;
    const py = ny * rect.height;

    let best: { shipId: string; wpIndex: number } | null = null;
    let bestDist = maxDistPx;

    for (const ship of this.ships) {
      if (ship.arrived || ship.fractured) continue;
      for (let i = 0; i < ship.waypoints.length; i++) {
        const wp = ship.waypoints[i];
        if (wp.reached) continue;
        const d = Math.hypot(wp.x * rect.width - px, wp.y * rect.height - py);
        if (d < bestDist) {
          bestDist = d;
          best = { shipId: ship.id, wpIndex: i };
        }
      }
    }
    return best;
  }

  private onTankPointerDown(e: PointerEvent): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();

    const { x, y } = this.getTankNormalizedCoords(e);
    const hitRadius = this.isCoarsePointer ? 34 : 26;

    // 1. Check if grabbing an existing waypoint handle
    const hitWp = this.findClosestWaypoint(x, y, hitRadius);
    if (hitWp) {
      this.draggingWaypoint = hitWp;
      this.selectShip(hitWp.shipId);
      this.audio.playWaypointPing();
      return;
    }

    // 2. Check if tapping a ship to select it
    const rect = this.tankCanvas.getBoundingClientRect();
    for (const ship of this.ships) {
      if (ship.arrived || ship.fractured) continue;
      const d = Math.hypot((ship.x - x) * rect.width, (ship.y - y) * rect.height);
      if (d < 28) {
        this.selectShip(ship.id);
        this.audio.playDialClick(0.8);
        return;
      }
    }

    // 3. Otherwise, move the closest unreached waypoint of the selected ship to the clicked point
    const ship =
      this.ships.find((s) => s.id === this.selectedShipId && !s.arrived && !s.fractured) ??
      this.ships.find((s) => !s.arrived && !s.fractured);
    if (!ship) return;

    this.selectShip(ship.id);
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < ship.waypoints.length; i++) {
      const wp = ship.waypoints[i];
      if (wp.reached) continue;
      const d = Math.hypot(wp.x - x, wp.y - y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      ship.waypoints[bestIdx].x = clamp(x, 0.10, 0.90);
      ship.waypoints[bestIdx].y = clamp(y, 0.08, 0.92);
      this.draggingWaypoint = { shipId: ship.id, wpIndex: bestIdx };
      this.audio.playWaypointPing();
    }
  }

  private onTankPointerMove(e: PointerEvent): void {
    if (this.screen !== 'playing') return;
    const { x, y } = this.getTankNormalizedCoords(e);

    if (this.draggingWaypoint) {
      const ship = this.ships.find((s) => s.id === this.draggingWaypoint!.shipId);
      const wp = ship?.waypoints[this.draggingWaypoint.wpIndex];
      if (wp && !wp.reached) {
        wp.x = clamp(x, 0.10, 0.90);
        wp.y = clamp(y, 0.08, 0.92);
      }
      return;
    }

    this.hoverWaypoint = this.findClosestWaypoint(x, y, 24);
    this.tankCanvas.style.cursor = this.hoverWaypoint ? 'grab' : 'crosshair';
  }

  private onTankPointerUp(): void {
    this.draggingWaypoint = null;
  }

  private pollKeyboardAndGamepad(dt: number): void {
    if (this.screen !== 'playing') return;

    let freqDelta = 0;
    let currDelta = 0;
    let phaseDelta = 0;

    if (this.keysDown.has('KeyQ')) freqDelta -= 0.06 * dt;
    if (this.keysDown.has('KeyE')) freqDelta += 0.06 * dt;
    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) currDelta -= 2.2 * dt;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) currDelta += 2.2 * dt;
    if (this.keysDown.has('KeyZ') || this.keysDown.has('ArrowDown')) phaseDelta -= 110 * dt;
    if (this.keysDown.has('KeyC') || this.keysDown.has('ArrowUp')) phaseDelta += 110 * dt;

    // Hardware gamepad support (optional)
    const pads = navigator.getGamepads?.();
    const pad = pads?.[0];
    if (pad) {
      const lx = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
      const ly = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
      const rx = Math.abs(pad.axes[2] ?? 0) > 0.2 ? pad.axes[2] : 0;
      if (lx) currDelta += lx * 2.4 * dt;
      if (ly) freqDelta -= ly * 0.06 * dt;
      if (rx) phaseDelta += rx * 120 * dt;
    }

    if (freqDelta !== 0 || currDelta !== 0 || phaseDelta !== 0) {
      this.tuning.frequency = clamp(this.tuning.frequency + freqDelta, 0.06, 0.24);
      this.tuning.currentSpeed = clamp(this.tuning.currentSpeed + currDelta, 0.0, 6.0);
      this.tuning.phaseDeg = wrapDeg(this.tuning.phaseDeg + phaseDelta);
      this.elFreqInput.value = this.tuning.frequency.toFixed(3);
      this.elCurrInput.value = this.tuning.currentSpeed.toFixed(1);
      this.elPhaseInput.value = String(Math.round(this.tuning.phaseDeg));
      this.updateSliderReadouts();
    }
  }

  private spawnFractureParticles(x: number, y: number): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.75,
      maxLife: 0.75,
      size: 56,
      color: '#ff2e55',
      type: 'ring',
    });
    for (let i = 0; i < 28; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.03 + Math.random() * 0.14;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.55 + Math.random() * 0.55,
        maxLife: 1.1,
        size: 3 + Math.random() * 4,
        color: i % 3 === 0 ? '#ff2e55' : i % 3 === 1 ? '#fbbf24' : '#e0f2fe',
        type: 'debris',
      });
    }
  }

  private spawnArrivalParticles(x: number, y: number, color: string): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.65,
      maxLife: 0.65,
      size: 42,
      color: '#34d399',
      type: 'ring',
    });
    for (let i = 0; i < 16; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.02 + Math.random() * 0.07;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.5 + Math.random() * 0.4,
        maxLife: 0.9,
        size: 3,
        color: i % 2 === 0 ? '#34d399' : color,
        type: 'spark',
      });
    }
  }

  private stepStormSurges(dt: number): void {
    let anyActive = false;
    let targetFreqOff = 0;
    let targetCurrOff = 0;
    let targetPhaseOff = 0;
    let targetAmpBoost = 0;
    let windAngle = this.surge.windAngle;

    for (let i = 0; i < this.zone.surges.length; i++) {
      const cfg = this.zone.surges[i];
      if (this.zoneTime >= cfg.triggerTime && this.zoneTime <= cfg.triggerTime + cfg.duration) {
        anyActive = true;
        targetFreqOff += cfg.freqShift;
        targetCurrOff += cfg.currentShift;
        targetPhaseOff += cfg.phaseShift;
        targetAmpBoost = Math.max(targetAmpBoost, cfg.ampBoost);
        windAngle = cfg.windAngle;

        if (!this.surge.triggeredIndices.includes(i)) {
          this.surge.triggeredIndices.push(i);
          this.surge.warningBannerTimer = 4.2;
          this.audio.playStormSurge();
        }
      }
    }

    this.surge.active = anyActive;
    const targetIntensity = anyActive ? 1 : 0;
    this.surge.intensity += (targetIntensity - this.surge.intensity) * Math.min(1, dt * 1.4);
    this.surge.windAngle = windAngle;
    if (anyActive) {
      this.surge.freqOffset = targetFreqOff;
      this.surge.currentOffset = targetCurrOff;
      this.surge.phaseOffset = targetPhaseOff;
      this.surge.ampBoost = targetAmpBoost;
    }

    if (this.surge.warningBannerTimer > 0) {
      this.surge.warningBannerTimer = Math.max(0, this.surge.warningBannerTimer - dt);
    }
  }

  /** Advance simulation deterministically by dt seconds */
  public step(dt: number): void {
    const safeDt = clamp(dt, 0, 0.1);
    this.time += safeDt;

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - safeDt);
    if (this.fractureFlash > 0) this.fractureFlash = Math.max(0, this.fractureFlash - safeDt * 1.6);

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.life -= safeDt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    if (this.screen === 'playing' && !this.paused) {
      this.pollKeyboardAndGamepad(safeDt);
      this.zoneTime += safeDt * this.speedMultiplier;
      this.stepStormSurges(safeDt * this.speedMultiplier);
    }

    // Always update the live ocean wave tank field (so title screen is alive!)
    const snap = this.physics.updateField(this.zone, this.tuning, this.surge, this.time);

    // Check sync lock audio chime
    const isNowLocked = snap.forecastSync >= 85;
    if (this.screen === 'playing' && isNowLocked && !this.wasLocked) {
      this.audio.playSyncLock();
    }
    this.wasLocked = isNowLocked;

    if (this.screen === 'playing' && !this.paused) {
      this.syncSamples += 1;
      this.syncAccumulator += snap.forecastSync;

      let allArrived = true;
      let anyWarning = false;

      for (const ship of this.ships) {
        const res = this.physics.stepShip(ship, this.zoneTime, safeDt, this.speedMultiplier);
        if (res.creaking) {
          anyWarning = true;
          this.audio.playHullCreak();
        }
        if (res.justArrived) {
          this.audio.playSafeArrival();
          this.spawnArrivalParticles(ship.x, ship.y, ship.color);
          this.rebuildShipTabs();
          // Auto-select next active ship
          const nextActive = this.ships.find((s) => !s.arrived && !s.fractured);
          if (nextActive) this.selectShip(nextActive.id);
        }
        if (res.justFractured) {
          this.triggerHullFracture(ship);
          return;
        }
        if (!ship.arrived) allArrived = false;
      }

      if (anyWarning && snap.rogueProbability >= 65) {
        this.audio.playRogueWarning();
      }

      if (allArrived && this.ships.length > 0) {
        this.completeZone();
      }
    }

    this.uiUpdateAccum += safeDt;
    if (this.uiUpdateAccum >= 0.08) {
      this.uiUpdateAccum = 0;
      this.updateHudDom();
    }
  }

  private triggerHullFracture(ship: CargoShip): void {
    this.audio.playHullFracture();
    this.spawnFractureParticles(ship.x, ship.y);
    this.shakeTimer = 0.55;
    this.shakeMagnitude = 16;
    this.fractureFlash = 1.0;
    this.fracturedReason = `${ship.name} suffered catastrophic hull fracture in a ${ship.currentWaveHeight.toFixed(1)}m constructive wave peak.`;
    this.screen = 'gameover';
    this.elFractureDesc.textContent = this.fracturedReason;
    this.syncOverlayVisibility();
    this.updateHudDom();
  }

  private completeZone(): void {
    const baseCargo = this.ships.reduce((sum, s) => sum + s.cargoValue, 0);
    const maxStress = Math.max(...this.ships.map((s) => s.hullStress));
    const avgSync =
      this.syncSamples > 0 ? Math.round(this.syncAccumulator / this.syncSamples) : this.physics.forecastSync;

    const lowStressBonus = maxStress < 15 ? Math.round(baseCargo * 0.4) : maxStress < 45 ? Math.round(baseCargo * 0.2) : 0;
    const forecastSyncBonus = Math.round((avgSync / 100) * 1500);
    const totalEarned = baseCargo + lowStressBonus + forecastSyncBonus;

    this.funding += totalEarned;
    this.saveData.zonesCleared = Math.max(this.saveData.zonesCleared, this.zoneIndex + 1);
    this.saveData.highestUnlockedZone = Math.max(
      this.saveData.highestUnlockedZone,
      Math.min(OCEAN_ZONES.length - 1, this.zoneIndex + 1),
    );
    this.persistSave();

    this.lastReward = {
      baseCargo,
      lowStressBonus,
      forecastSyncBonus,
      totalEarned,
      avgSync,
      maxStress,
    };

    this.elClearTitle.textContent = `${this.zone.code} CLEARED — ${this.zone.name.toUpperCase()}`;
    this.elClearCargo.textContent = `+$${baseCargo.toLocaleString()}`;
    this.elClearStress.textContent = `+$${lowStressBonus.toLocaleString()} (${Math.round(maxStress)}% peak stress)`;
    this.elClearSync.textContent = `+$${forecastSyncBonus.toLocaleString()} (${avgSync}% avg sync)`;
    this.elClearTotal.textContent = `$${this.funding.toLocaleString()}`;

    this.elBtnNextZone.textContent =
      this.zoneIndex + 1 < OCEAN_ZONES.length ? 'NEXT OCEAN ZONE' : 'VIEW FINAL REPORT';

    if (this.zoneIndex + 1 >= OCEAN_ZONES.length) {
      this.elVictoryFunding.textContent = `$${this.funding.toLocaleString()}`;
      this.elVictoryBest.textContent = `$${Math.max(this.saveData.bestFunding, this.funding).toLocaleString()}`;
    }

    this.screen = 'zone_clear';
    this.syncOverlayVisibility();
    this.updateHudDom();
  }

  private updateSliderReadouts(): void {
    this.elFreqVal.textContent = `${this.tuning.frequency.toFixed(2)} Hz`;
    this.elCurrVal.textContent = `${this.tuning.currentSpeed.toFixed(1)} kt`;
    this.elPhaseVal.textContent = `${Math.round(this.tuning.phaseDeg)}°`;
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.elBtnMute.textContent = muted ? 'MUTED' : 'AUDIO';
    this.elBtnMute.classList.toggle('muted', muted);
  }

  private syncOverlayVisibility(): void {
    this.elTitleOverlay.classList.toggle('hidden', this.screen !== 'title');
    this.elZoneClearOverlay.classList.toggle('hidden', this.screen !== 'zone_clear');
    this.elFractureOverlay.classList.toggle('hidden', this.screen !== 'gameover');
    this.elVictoryOverlay.classList.toggle('hidden', this.screen !== 'victory');
  }

  private updateHudDom(): void {
    const arrivedCount = this.ships.filter((s) => s.arrived).length;
    this.elZoneBadge.textContent = `${this.zone.code} · ${this.zone.name.toUpperCase()}`;
    this.elConvoyCount.textContent = `${arrivedCount}/${this.ships.length} SAFE`;
    this.elFunding.textContent = `$${this.funding.toLocaleString()}`;

    const prob = this.physics.rogueProbability;
    this.elRogueProb.textContent = `${prob}%`;
    this.elRogueBar.style.width = `${prob}%`;
    this.elRogueBar.className =
      'prob-fill ' + (prob >= 72 ? 'critical' : prob >= 45 ? 'elevated' : 'low');

    this.elMaxWave.textContent = `PEAK ${this.physics.maxWaveHeight.toFixed(1)}m`;

    const sync = this.physics.forecastSync;
    this.elSyncBadge.textContent = `SYNC ${sync}%`;
    this.elSyncBadge.className = 'sync-badge ' + (sync >= 85 ? 'locked' : sync >= 55 ? 'partial' : 'low');

    this.elFreqRow.classList.toggle('locked', this.physics.locks.freq);
    this.elCurrRow.classList.toggle('locked', this.physics.locks.current);
    this.elPhaseRow.classList.toggle('locked', this.physics.locks.phase);

    const activeShip =
      this.ships.find((s) => s.id === this.selectedShipId) ?? this.ships[0];
    const stress = Math.round(activeShip?.hullStress ?? 0);
    this.elHullStress.textContent = `${stress}%`;
    this.elStressBar.style.width = `${stress}%`;
    this.elStressBar.className =
      'prob-fill ' + (stress >= 65 ? 'critical' : stress >= 30 ? 'elevated' : 'low');
    this.elZoneSub.textContent = this.zone.subtitle;

    this.elSurgeBanner.classList.toggle(
      'visible',
      this.screen === 'playing' && (this.surge.active || this.surge.warningBannerTimer > 0),
    );
    this.updateMuteButton();
  }

  private render(): void {
    this.renderer.renderTank(this.tankCanvas, this.tankCtx, this.physics, {
      zone: this.zone,
      time: this.time,
      zoneTime: this.zoneTime,
      tuning: this.tuning,
      surge: this.surge,
      ships: this.ships,
      selectedShipId: this.selectedShipId,
      draggingWaypoint: this.draggingWaypoint,
      hoverWaypoint: this.hoverWaypoint,
      particles: this.particles,
      shakeTimer: this.shakeTimer,
      shakeMagnitude: this.shakeMagnitude,
      fractureFlash: this.fractureFlash,
      speedMultiplier: this.speedMultiplier,
      isCoarsePointer: this.isCoarsePointer,
    });

    this.renderer.renderOscilloscope(
      this.scopeCanvas,
      this.scopeCtx,
      this.physics,
      this.zone,
      this.tuning,
      this.time,
    );
  }

  private loop = (nowMs: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    this.step(dt);
    this.render();

    this.rafId = requestAnimationFrame(this.loop);
  };

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GamePublicState {
        const primary =
          self.ships.find((s) => s.id === self.selectedShipId) ?? self.ships[0];
        return {
          screen: self.screen,
          score: self.funding,
          lives: self.ships.filter((s) => !s.fractured).length,
          zoneIndex: self.zoneIndex,
          zoneName: self.zone.name,
          rogueProbability: self.physics.rogueProbability,
          maxWaveHeight: Number(self.physics.maxWaveHeight.toFixed(1)),
          forecastSync: self.physics.forecastSync,
          stormSurgeActive: self.surge.active,
          shipsArrived: self.ships.filter((s) => s.arrived).length,
          shipsTotal: self.ships.length,
          player: {
            x: Number((primary?.x ?? 0).toFixed(3)),
            y: Number((primary?.y ?? 0.5).toFixed(3)),
            hullStress: Math.round(primary?.hullStress ?? 0),
          },
        };
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(stepDt);
        }
        self.render();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startZone(index: number): void {
        self.loadZone(index, true);
        self.render();
      },
      setTuning(partial: Partial<TuningState>): void {
        if (partial.frequency !== undefined) {
          self.tuning.frequency = clamp(partial.frequency, 0.06, 0.24);
          self.elFreqInput.value = self.tuning.frequency.toFixed(3);
        }
        if (partial.currentSpeed !== undefined) {
          self.tuning.currentSpeed = clamp(partial.currentSpeed, 0.0, 6.0);
          self.elCurrInput.value = self.tuning.currentSpeed.toFixed(1);
        }
        if (partial.phaseDeg !== undefined) {
          self.tuning.phaseDeg = wrapDeg(partial.phaseDeg);
          self.elPhaseInput.value = String(Math.round(self.tuning.phaseDeg));
        }
        self.updateSliderReadouts();
        self.physics.updateField(self.zone, self.tuning, self.surge, self.time);
        self.updateHudDom();
        self.render();
      },
      triggerStormSurgeNow(): void {
        self.surge.active = true;
        self.surge.intensity = 1;
        self.surge.warningBannerTimer = 4.0;
        self.surge.freqOffset = 0.04;
        self.surge.currentOffset = 1.1;
        self.surge.phaseOffset = 75;
        self.surge.ampBoost = 0.16;
        self.physics.updateField(self.zone, self.tuning, self.surge, self.time);
        self.updateHudDom();
        self.render();
      },
    };
  }
}

const app = new RogueSwellGame();
void app.init();
