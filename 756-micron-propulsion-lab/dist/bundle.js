(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-XkeKeO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-XkeKeO/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/game/LabScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/game/audio.ts
  var LabAudio = class {
    audio = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.65,
      muteStorageKey: "micron_propulsion_lab_muted",
      defaultSfxMinGapMs: 65
    });
    loaded = false;
    bgmStarted = false;
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/lab_ambient.mp3",
        swap: "assets/audio/sfx_swap.wav",
        scallop: "assets/audio/sfx_scallop.wav",
        whip: "assets/audio/sfx_whip.wav",
        corkscrew: "assets/audio/sfx_corkscrew.wav",
        burst: "assets/audio/sfx_burst.wav",
        debris: "assets/audio/sfx_debris.wav",
        stage: "assets/audio/sfx_stage.wav",
        gameover: "assets/audio/sfx_gameover.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
      }
    }
    playSwap() {
      this.audio.playSfx("swap", { volume: 0.55, jitter: 0.05 });
    }
    playStroke(type) {
      if (type === "scallop") {
        this.audio.playSfx("scallop", { volume: 0.42, jitter: 0.07, minGapMs: 180 });
      } else if (type === "whip") {
        this.audio.playSfx("whip", { volume: 0.34, jitter: 0.08, minGapMs: 210 });
      } else {
        this.audio.playSfx("corkscrew", { volume: 0.36, jitter: 0.04, minGapMs: 220 });
      }
    }
    playBurst() {
      this.audio.playSfx("burst", { volume: 0.8, jitter: 0.05 });
    }
    playDebrisHit() {
      this.audio.playSfx("debris", { volume: 0.65, jitter: 0.08, minGapMs: 140 });
    }
    playStageClear() {
      this.audio.playSfx("stage", { volume: 0.72 });
    }
    playGameOver() {
      this.audio.playSfx("gameover", { volume: 0.7 });
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/game/hud.ts
  var LabHud = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.engineButtons = Array.from(document.querySelectorAll(".engine-btn"));
      const btnStart = document.getElementById("btn-start");
      const btnRetry = document.getElementById("btn-retry");
      const btnMute = document.getElementById("btn-mute");
      btnStart?.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onStart();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.callbacks.onStart();
        }
      });
      btnRetry?.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onRetry();
      });
      btnMute?.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onToggleMute();
      });
      for (const btn of this.engineButtons) {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const engine = btn.dataset.engine;
          if (engine) {
            this.callbacks.onSelectEngine(engine);
          }
        });
      }
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse && this.controlHintEl) {
        this.controlHintEl.textContent = "Drag fluid to steer & swim \u2022 Tap engine dock to swap";
      }
    }
    callbacks;
    hudLayer = document.getElementById("hud-layer");
    titleOverlay = document.getElementById("title-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    stageBanner = document.getElementById("stage-banner");
    stageEl = document.getElementById("hud-stage");
    clustersEl = document.getElementById("hud-clusters");
    scoreEl = document.getElementById("hud-score");
    integrityFill = document.getElementById("hud-integrity-fill");
    integrityText = document.getElementById("hud-integrity-text");
    zoneNameEl = document.getElementById("hud-zone-name");
    zoneDotEl = document.getElementById("hud-zone-dot");
    reEl = document.getElementById("hud-re");
    velFill = document.getElementById("hud-vel-fill");
    velText = document.getElementById("hud-vel-text");
    physicsNoteEl = document.getElementById("physics-note");
    controlHintEl = document.getElementById("control-hint");
    goScoreEl = document.getElementById("go-score");
    goStageEl = document.getElementById("go-stage");
    goCatalystsEl = document.getElementById("go-catalysts");
    soundOnIcon = document.getElementById("icon-sound-on");
    soundOffIcon = document.getElementById("icon-sound-off");
    engineButtons = [];
    bannerTimer = null;
    lastScreen = "";
    lastEngine = "";
    showStageBanner(stage, name) {
      this.stageBanner.textContent = `STAGE ${stage} \u2014 ${name}`;
      this.stageBanner.classList.add("visible");
      if (this.bannerTimer !== null) {
        window.clearTimeout(this.bannerTimer);
      }
      this.bannerTimer = window.setTimeout(() => {
        this.stageBanner.classList.remove("visible");
        this.bannerTimer = null;
      }, 2400);
    }
    update(snap) {
      if (snap.screen !== this.lastScreen) {
        this.lastScreen = snap.screen;
        this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
        this.gameoverOverlay.classList.toggle("hidden", snap.screen !== "gameover");
        this.hudLayer.classList.toggle("hud-hidden", snap.screen !== "playing");
      }
      if (snap.screen === "gameover") {
        this.goScoreEl.textContent = String(Math.floor(snap.score));
        this.goStageEl.textContent = String(snap.stage);
        this.goCatalystsEl.textContent = String(snap.catalystsTotal);
        return;
      }
      if (snap.screen !== "playing") return;
      this.stageEl.textContent = String(snap.stage).padStart(2, "0");
      this.clustersEl.textContent = `${snap.clustersCollected} / ${snap.clustersTotal}`;
      this.scoreEl.textContent = String(Math.floor(snap.score));
      const integ = Math.max(0, Math.min(100, Math.round(snap.integrity)));
      this.integrityFill.style.width = `${integ}%`;
      this.integrityFill.classList.toggle("low", integ <= 35);
      this.integrityText.textContent = `${integ}%`;
      this.zoneNameEl.textContent = snap.zoneName;
      this.zoneNameEl.style.color = snap.zoneTintHex;
      this.zoneDotEl.style.background = snap.zoneTintHex;
      this.zoneDotEl.style.color = snap.zoneTintHex;
      this.reEl.textContent = snap.reLabel;
      this.velFill.style.width = `${Math.round(Math.min(1, snap.speedRatio) * 100)}%`;
      this.velText.textContent = `${Math.round(snap.speedMicrons)} \u03BCm/s`;
      if (this.physicsNoteEl.textContent !== snap.physicsNote) {
        this.physicsNoteEl.textContent = snap.physicsNote;
      }
      if (snap.propulsion !== this.lastEngine) {
        this.lastEngine = snap.propulsion;
        for (const btn of this.engineButtons) {
          btn.classList.toggle("active", btn.dataset.engine === snap.propulsion);
        }
      }
      this.soundOnIcon.classList.toggle("hud-hidden", snap.muted);
      this.soundOffIcon.classList.toggle("hud-hidden", !snap.muted);
    }
  };

  // src/game/physics.ts
  var WORLD_WIDTH = 2400;
  var WORLD_HEIGHT = 900;
  var CHAMBER_PADDING = 52;
  var FLUID_ZONES = {
    water: {
      id: "water",
      name: "THIN WATER",
      reynolds: 100,
      reLabel: "Re = 100",
      dragCoeff: 1.15,
      inertiaFactor: 0.96,
      streamSpeed: 88,
      streamDensity: 1,
      bgColor: 337201,
      tintHex: "#38f2e6",
      lineColor: 3732198,
      accentColor: 6488053
    },
    glycerol: {
      id: "glycerol",
      name: "GLYCEROL",
      reynolds: 1,
      reLabel: "Re = 1.0",
      dragCoeff: 5.2,
      inertiaFactor: 0.45,
      streamSpeed: 42,
      streamDensity: 1.35,
      bgColor: 470571,
      tintHex: "#6ef7b2",
      lineColor: 5105320,
      accentColor: 9306058
    },
    honey: {
      id: "honey",
      name: "COLD HONEY",
      reynolds: 1e-3,
      reLabel: "Re = 10\u207B\xB3",
      dragCoeff: 17.5,
      inertiaFactor: 0.03,
      streamSpeed: 14,
      streamDensity: 1.8,
      bgColor: 1911838,
      tintHex: "#f5b942",
      lineColor: 14264385,
      accentColor: 16765545
    }
  };
  var STAGE_NAMES = [
    "LAMINAR CALIBRATION",
    "STOKES BOUNDARY TRIAL",
    "VISCOSITY GAUNTLET",
    "HELICAL SHEAR CHAMBER",
    "CATALYST CASCADE",
    "MOLASSES LABYRINTH"
  ];
  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = s * 16807 % 2147483647;
      return (s - 1) / 2147483646;
    };
  }
  function buildStage(stageNum) {
    const rng = seededRandom(stageNum * 7919 + 1337);
    const name = STAGE_NAMES[(stageNum - 1) % STAGE_NAMES.length];
    let bands;
    if (stageNum === 1) {
      bands = [
        { xStart: 0, xEnd: 820, zone: FLUID_ZONES.water },
        { xStart: 820, xEnd: 1560, zone: FLUID_ZONES.glycerol },
        { xStart: 1560, xEnd: WORLD_WIDTH, zone: FLUID_ZONES.honey }
      ];
    } else if (stageNum % 3 === 2) {
      bands = [
        { xStart: 0, xEnd: 560, zone: FLUID_ZONES.water },
        { xStart: 560, xEnd: 1180, zone: FLUID_ZONES.honey },
        { xStart: 1180, xEnd: 1740, zone: FLUID_ZONES.water },
        { xStart: 1740, xEnd: WORLD_WIDTH, zone: FLUID_ZONES.honey }
      ];
    } else if (stageNum % 3 === 0) {
      bands = [
        { xStart: 0, xEnd: 600, zone: FLUID_ZONES.glycerol },
        { xStart: 600, xEnd: 1450, zone: FLUID_ZONES.honey },
        { xStart: 1450, xEnd: 1950, zone: FLUID_ZONES.glycerol },
        { xStart: 1950, xEnd: WORLD_WIDTH, zone: FLUID_ZONES.water }
      ];
    } else {
      bands = [
        { xStart: 0, xEnd: 520, zone: FLUID_ZONES.water },
        { xStart: 520, xEnd: 1040, zone: FLUID_ZONES.glycerol },
        { xStart: 1040, xEnd: 1780, zone: FLUID_ZONES.honey },
        { xStart: 1780, xEnd: WORLD_WIDTH, zone: FLUID_ZONES.glycerol }
      ];
    }
    const spawnX = 165;
    const spawnY = WORLD_HEIGHT * 0.5;
    const clusterCount = Math.min(4 + Math.floor((stageNum - 1) / 2), 6);
    const clusters = [];
    const xSpan = WORLD_WIDTH - 460;
    for (let i = 0; i < clusterCount; i++) {
      const frac = (i + 0.55) / clusterCount;
      const cx = 340 + frac * xSpan + (rng() - 0.5) * 90;
      const cy = 175 + rng() * (WORLD_HEIGHT - 350);
      const nodes = [];
      const nodeCount = 5;
      for (let n = 0; n < nodeCount; n++) {
        const a = n / nodeCount * Math.PI * 2 + rng() * 0.4;
        const dist = n === 0 ? 0 : 12 + rng() * 8;
        nodes.push({
          ox: Math.cos(a) * dist,
          oy: Math.sin(a) * dist,
          r: n === 0 ? 11 : 6.5 + rng() * 3.5
        });
      }
      clusters.push({
        id: i + 1,
        x: Math.max(280, Math.min(WORLD_WIDTH - 140, cx)),
        y: cy,
        radius: 30,
        blastRadius: 270,
        phase: rng() * Math.PI * 2,
        collected: false,
        nodes
      });
    }
    const debrisCount = Math.min(26 + (stageNum - 1) * 7, 56);
    const debris = [];
    for (let i = 0; i < debrisCount; i++) {
      let dx = 280 + rng() * (WORLD_WIDTH - 360);
      let dy = CHAMBER_PADDING + 35 + rng() * (WORLD_HEIGHT - (CHAMBER_PADDING + 35) * 2);
      if (Math.hypot(dx - spawnX, dy - spawnY) < 170) {
        dx += 200;
      }
      const radius = 12 + rng() * 14;
      const sides = 5 + Math.floor(rng() * 4);
      const vertices = [];
      for (let v = 0; v < sides; v++) {
        const ang = v / sides * Math.PI * 2;
        const r = radius * (0.76 + rng() * 0.34);
        vertices.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r });
      }
      const band = getZoneAtX(dx, bands);
      const driftScale = band.id === "water" ? 28 : band.id === "glycerol" ? 14 : 5;
      debris.push({
        id: i + 1,
        x: dx,
        y: dy,
        vx: (rng() - 0.5) * driftScale,
        vy: (rng() - 0.5) * driftScale,
        radius,
        angle: rng() * Math.PI * 2,
        spin: (rng() - 0.5) * (band.id === "honey" ? 0.35 : 1.1),
        sides,
        vertices,
        alive: true,
        dissolve: 0
      });
    }
    return {
      stage: stageNum,
      name,
      bands,
      spawnX,
      spawnY,
      clusters,
      debris
    };
  }
  function getZoneAtX(x, bands) {
    for (let i = 0; i < bands.length; i++) {
      if (x >= bands[i].xStart && x <= bands[i].xEnd) {
        return bands[i].zone;
      }
    }
    return bands[bands.length - 1]?.zone ?? FLUID_ZONES.water;
  }
  function sampleFluidAtX(x, bands) {
    const blendHalf = 45;
    for (let i = 0; i < bands.length - 1; i++) {
      const boundary = bands[i].xEnd;
      if (Math.abs(x - boundary) < blendHalf) {
        const t = (x - (boundary - blendHalf)) / (blendHalf * 2);
        const smooth = t * t * (3 - 2 * t);
        const a = bands[i].zone;
        const b = bands[i + 1].zone;
        return {
          zone: t < 0.5 ? a : b,
          dragCoeff: a.dragCoeff + (b.dragCoeff - a.dragCoeff) * smooth,
          inertiaFactor: a.inertiaFactor + (b.inertiaFactor - a.inertiaFactor) * smooth,
          reynolds: Math.pow(
            10,
            Math.log10(a.reynolds) + (Math.log10(b.reynolds) - Math.log10(a.reynolds)) * smooth
          )
        };
      }
    }
    const z = getZoneAtX(x, bands);
    return {
      zone: z,
      dragCoeff: z.dragCoeff,
      inertiaFactor: z.inertiaFactor,
      reynolds: z.reynolds
    };
  }
  function stepPropulsionPhysics(swimmer, fluid, dt, pulseBoost) {
    const prevPhase = swimmer.phase;
    let ax = 0;
    let ay = 0;
    let strokeTriggered = false;
    let scallopLocked = false;
    const dirX = Math.cos(swimmer.angle);
    const dirY = Math.sin(swimmer.angle);
    if (swimmer.thrusting || pulseBoost) {
      if (swimmer.propulsion === "scallop") {
        const cycleSpeed = fluid.zone.id === "honey" ? 5.6 : 7.4;
        swimmer.phase += dt * cycleSpeed;
        const sinNow = Math.sin(swimmer.phase);
        const sinPrev = Math.sin(prevPhase);
        if (sinPrev <= 0 && sinNow > 0) {
          strokeTriggered = true;
        }
        const forwardForce = (pulseBoost ? 980 : 820) * (0.55 + 0.65 * fluid.inertiaFactor);
        const reverseCancel = 1 - fluid.inertiaFactor * 0.92;
        if (sinNow >= 0) {
          const power = Math.pow(sinNow, 0.75) * forwardForce;
          ax = dirX * power;
          ay = dirY * power;
        } else {
          const pullBack = Math.pow(-sinNow, 0.75) * forwardForce * reverseCancel;
          ax = -dirX * pullBack;
          ay = -dirY * pullBack;
        }
        if (fluid.zone.id === "honey") {
          scallopLocked = true;
        }
      } else if (swimmer.propulsion === "whip") {
        const waveSpeed = 13;
        swimmer.phase += dt * waveSpeed;
        if (Math.floor(swimmer.phase / (Math.PI * 2)) > Math.floor(prevPhase / (Math.PI * 2))) {
          strokeTriggered = true;
        }
        const baseThrust = fluid.zone.id === "water" ? 520 : fluid.zone.id === "glycerol" ? 1120 : 2350;
        const ripple = 0.88 + 0.16 * Math.sin(swimmer.phase);
        const total = baseThrust * ripple * (pulseBoost ? 1.22 : 1);
        ax = dirX * total;
        ay = dirY * total;
      } else {
        const spinSpeed = 16.5;
        swimmer.phase += dt * spinSpeed;
        if (Math.floor(swimmer.phase / (Math.PI * 3)) > Math.floor(prevPhase / (Math.PI * 3))) {
          strokeTriggered = true;
        }
        const baseThrust = fluid.zone.id === "water" ? 350 : fluid.zone.id === "glycerol" ? 1450 : 4650;
        const total = baseThrust * (pulseBoost ? 1.18 : 1);
        ax = dirX * total;
        ay = dirY * total;
      }
    } else {
      swimmer.phase += dt * (swimmer.propulsion === "corkscrew" ? 2.2 : 1.5);
    }
    swimmer.vx += ax * dt;
    swimmer.vy += ay * dt;
    const dragDecay = Math.exp(-fluid.dragCoeff * dt);
    swimmer.vx *= dragDecay;
    swimmer.vy *= dragDecay;
    const maxSpeed = fluid.zone.id === "water" ? 430 : fluid.zone.id === "glycerol" ? 320 : 295;
    const speed = Math.hypot(swimmer.vx, swimmer.vy);
    if (speed > maxSpeed) {
      const scale = maxSpeed / speed;
      swimmer.vx *= scale;
      swimmer.vy *= scale;
    }
    swimmer.x += swimmer.vx * dt;
    swimmer.y += swimmer.vy * dt;
    const minX = CHAMBER_PADDING;
    const maxX = WORLD_WIDTH - CHAMBER_PADDING;
    const minY = CHAMBER_PADDING;
    const maxY = WORLD_HEIGHT - CHAMBER_PADDING;
    if (swimmer.x < minX) {
      swimmer.x = minX;
      swimmer.vx = Math.abs(swimmer.vx) * 0.45;
    } else if (swimmer.x > maxX) {
      swimmer.x = maxX;
      swimmer.vx = -Math.abs(swimmer.vx) * 0.45;
    }
    if (swimmer.y < minY) {
      swimmer.y = minY;
      swimmer.vy = Math.abs(swimmer.vy) * 0.45;
    } else if (swimmer.y > maxY) {
      swimmer.y = maxY;
      swimmer.vy = -Math.abs(swimmer.vy) * 0.45;
    }
    return { ax, ay, strokeTriggered, scallopLocked };
  }
  function getPhysicsNote(propulsion, zoneId) {
    if (propulsion === "scallop") {
      if (zoneId === "honey") {
        return "SCALLOP THEOREM \u2014 Symmetric flap cancels out in Honey! Switch to Corkscrew [3] or Whip [2]";
      }
      if (zoneId === "glycerol") {
        return "SCALLOP FLAP \u2014 Moderate drag reduces coasting; recovery stroke pulls you back";
      }
      return "SCALLOP FLAP \u2014 High inertia in Water lets each power stroke glide smoothly";
    }
    if (propulsion === "whip") {
      if (zoneId === "honey") {
        return "WHIP FLAGELLUM \u2014 Non-reciprocal wave breaks symmetry; Corkscrew [3] is even faster here";
      }
      return "WHIP FLAGELLUM \u2014 Asymmetric traveling wave gives steady, agile thrust in any fluid";
    }
    if (zoneId === "honey") {
      return "ROTARY CORKSCREW \u2014 Optimal in Cold Honey! Continuous helical torque drills through thick fluid";
    }
    if (zoneId === "glycerol") {
      return "ROTARY CORKSCREW \u2014 Strong, smooth helical propulsion through viscous Glycerol";
    }
    return "ROTARY CORKSCREW \u2014 Steady in Water, though Scallop [1] bursts glide further here";
  }

  // src/game/renderer.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var LabRenderer = class {
    constructor(scene) {
      this.scene = scene;
      this.bgGfx = scene.add.graphics().setDepth(0);
      this.glowGfx = scene.add.graphics().setDepth(2).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.entityGfx = scene.add.graphics().setDepth(4);
      for (let i = 0; i < 110; i++) {
        this.motes.push({
          x: Math.random() * WORLD_WIDTH,
          y: CHAMBER_PADDING + Math.random() * (WORLD_HEIGHT - CHAMBER_PADDING * 2),
          size: 1.2 + Math.random() * 2.1,
          alpha: 0.22 + Math.random() * 0.4
        });
      }
    }
    scene;
    bgGfx;
    glowGfx;
    entityGfx;
    zoneLabels = [];
    calloutTexts = [];
    motes = [];
    rebuildZoneLabels(bands) {
      for (const lbl of this.zoneLabels) {
        lbl.destroy();
      }
      this.zoneLabels = [];
      for (const b of bands) {
        const cx = (b.xStart + b.xEnd) * 0.5;
        const title = this.scene.add.text(cx, CHAMBER_PADDING + 74, `${b.zone.name}  \u2022  ${b.zone.reLabel}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          fontStyle: "bold",
          color: b.zone.tintHex,
          backgroundColor: "rgba(3, 20, 26, 0.55)",
          padding: { x: 10, y: 4 }
        }).setOrigin(0.5, 0).setDepth(3).setAlpha(0.85);
        this.zoneLabels.push(title);
      }
    }
    updateMotes(dt, bands, swimmers) {
      for (const m of this.motes) {
        const z = getZoneAtX(m.x, bands);
        let vx = z.streamSpeed * 0.85;
        let vy = 0;
        for (const s of swimmers) {
          const dx = m.x - s.x;
          const dy = m.y - s.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 95 * 95 && distSq > 4) {
            const dist = Math.sqrt(distSq);
            const push = (95 - dist) / 95 * 48;
            vx += dx / dist * push + s.vx * 0.14;
            vy += dy / dist * push + s.vy * 0.14;
          }
        }
        m.x += vx * dt;
        m.y += vy * dt;
        if (m.x > WORLD_WIDTH - CHAMBER_PADDING) {
          m.x = CHAMBER_PADDING;
          m.y = CHAMBER_PADDING + Math.random() * (WORLD_HEIGHT - CHAMBER_PADDING * 2);
        }
        if (m.y < CHAMBER_PADDING) m.y = WORLD_HEIGHT - CHAMBER_PADDING;
        if (m.y > WORLD_HEIGHT - CHAMBER_PADDING) m.y = CHAMBER_PADDING;
      }
    }
    render(time, bands, swimmers, primarySwimmer, debris, clusters, shockwaves, sparks, callouts) {
      this.bgGfx.clear();
      this.glowGfx.clear();
      this.entityGfx.clear();
      this.drawChamberBackground(bands);
      this.drawLaminarStreamlines(time, bands, swimmers);
      this.drawMotes(bands);
      this.drawTargetGuide(primarySwimmer, clusters, time);
      this.drawClusters(clusters, time);
      this.drawDebris(debris);
      this.drawShockwavesAndSparks(shockwaves, sparks);
      for (const s of swimmers) {
        this.drawSwimmer(s, time);
      }
      this.syncCallouts(callouts);
    }
    drawChamberBackground(bands) {
      const bg = this.bgGfx;
      bg.fillStyle(135704, 1);
      bg.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      for (const b of bands) {
        bg.fillStyle(b.zone.bgColor, 1);
        bg.fillRect(b.xStart, CHAMBER_PADDING - 14, b.xEnd - b.xStart, WORLD_HEIGHT - (CHAMBER_PADDING - 14) * 2);
      }
      for (let i = 0; i < bands.length - 1; i++) {
        const bx = bands[i].xEnd;
        const nextColor = bands[i + 1].zone.lineColor;
        this.glowGfx.fillStyle(nextColor, 0.08);
        this.glowGfx.fillRect(bx - 36, CHAMBER_PADDING - 14, 72, WORLD_HEIGHT - (CHAMBER_PADDING - 14) * 2);
        bg.lineStyle(2, nextColor, 0.42);
        bg.beginPath();
        for (let y = CHAMBER_PADDING; y < WORLD_HEIGHT - CHAMBER_PADDING; y += 22) {
          bg.moveTo(bx, y);
          bg.lineTo(bx, Math.min(y + 12, WORLD_HEIGHT - CHAMBER_PADDING));
        }
        bg.strokePath();
      }
      bg.lineStyle(1, 2520445, 0.16);
      for (let x = 100; x < WORLD_WIDTH; x += 100) {
        bg.lineBetween(x, CHAMBER_PADDING - 14, x, WORLD_HEIGHT - (CHAMBER_PADDING - 14));
      }
      for (let y = 150; y < WORLD_HEIGHT - 100; y += 150) {
        bg.lineBetween(CHAMBER_PADDING - 14, y, WORLD_WIDTH - (CHAMBER_PADDING - 14), y);
      }
      bg.lineStyle(3, 3732198, 0.55);
      bg.strokeRect(
        CHAMBER_PADDING - 14,
        CHAMBER_PADDING - 14,
        WORLD_WIDTH - (CHAMBER_PADDING - 14) * 2,
        WORLD_HEIGHT - (CHAMBER_PADDING - 14) * 2
      );
      bg.lineStyle(1.5, 3732198, 0.35);
      for (let x = CHAMBER_PADDING; x <= WORLD_WIDTH - CHAMBER_PADDING; x += 50) {
        const major = x % 200 === 0;
        const tickLen = major ? 12 : 6;
        bg.lineBetween(x, CHAMBER_PADDING - 14, x, CHAMBER_PADDING - 14 + tickLen);
        bg.lineBetween(x, WORLD_HEIGHT - (CHAMBER_PADDING - 14), x, WORLD_HEIGHT - (CHAMBER_PADDING - 14) - tickLen);
      }
    }
    drawLaminarStreamlines(time, bands, swimmers) {
      const cam = this.scene.cameras.main;
      const viewLeft = Math.max(CHAMBER_PADDING - 10, cam.worldView.left - 80);
      const viewRight = Math.min(WORLD_WIDTH - CHAMBER_PADDING + 10, cam.worldView.right + 80);
      const rowCount = 13;
      const stepX = 34;
      const yStart = CHAMBER_PADDING + 34;
      const ySpan = WORLD_HEIGHT - (CHAMBER_PADDING + 34) * 2;
      for (let r = 0; r < rowCount; r++) {
        const baseY = yStart + r / (rowCount - 1) * ySpan;
        let prevX = viewLeft;
        let prevY = this.computeStreamlineY(prevX, baseY, time, bands, swimmers);
        for (let x = viewLeft + stepX; x <= viewRight + stepX; x += stepX) {
          const clampedX = Math.min(x, viewRight);
          const curY = this.computeStreamlineY(clampedX, baseY, time, bands, swimmers);
          const zone = getZoneAtX(clampedX, bands);
          const pulse = 0.55 + 0.45 * Math.sin(clampedX * 0.014 - time * (zone.streamSpeed * 0.055) + r * 0.9);
          const baseAlpha = zone.id === "honey" ? 0.24 : zone.id === "glycerol" ? 0.2 : 0.17;
          const glowAlpha = baseAlpha * (0.65 + 0.7 * pulse);
          this.glowGfx.lineStyle(zone.id === "honey" ? 4.5 : 3.2, zone.lineColor, glowAlpha * 0.55);
          this.glowGfx.lineBetween(prevX, prevY, clampedX, curY);
          this.bgGfx.lineStyle(1.3, zone.accentColor, baseAlpha + pulse * 0.16);
          this.bgGfx.lineBetween(prevX, prevY, clampedX, curY);
          prevX = clampedX;
          prevY = curY;
        }
      }
    }
    computeStreamlineY(x, baseY, time, bands, swimmers) {
      const zone = getZoneAtX(x, bands);
      let y = baseY + Math.sin(x * 8e-3 - time * (zone.streamSpeed * 0.025) + baseY * 0.015) * 3.5;
      for (const s of swimmers) {
        const dx = x - s.x;
        const dy = baseY - s.y;
        const distSq = dx * dx + dy * dy;
        const influenceR = 135;
        if (distSq < influenceR * influenceR) {
          const dist = Math.sqrt(distSq) + 1e-3;
          const falloff = Math.pow(1 - dist / influenceR, 2);
          const sign = dy >= 0 ? 1 : -1;
          y += sign * falloff * 38 * (1 - Math.abs(dy) / (influenceR + 10));
          const speed = Math.hypot(s.vx, s.vy);
          if (speed > 20 || s.thrusting) {
            const wakeWave = Math.sin(dist * 0.09 - s.phase * 1.4) * falloff * 11;
            y += wakeWave;
          }
        }
      }
      return import_phaser.default.Math.Clamp(y, CHAMBER_PADDING + 8, WORLD_HEIGHT - CHAMBER_PADDING - 8);
    }
    drawMotes(bands) {
      for (const m of this.motes) {
        const z = getZoneAtX(m.x, bands);
        this.glowGfx.fillStyle(z.accentColor, m.alpha);
        this.glowGfx.fillCircle(m.x, m.y, m.size);
      }
    }
    drawTargetGuide(swimmer, clusters, time) {
      if (!swimmer) return;
      let nearest = null;
      let bestDist = Infinity;
      for (const c of clusters) {
        if (c.collected) continue;
        const d = Math.hypot(c.x - swimmer.x, c.y - swimmer.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = c;
        }
      }
      if (!nearest || bestDist < 85) return;
      const ang = Math.atan2(nearest.y - swimmer.y, nearest.x - swimmer.x);
      const startR = 46;
      const guideLen = Math.min(bestDist - 46, 130);
      const endX = swimmer.x + Math.cos(ang) * (startR + guideLen);
      const endY = swimmer.y + Math.sin(ang) * (startR + guideLen);
      const pulse = 0.42 + 0.28 * Math.sin(time * 5);
      this.glowGfx.lineStyle(2, 10223470, pulse);
      this.glowGfx.lineBetween(
        swimmer.x + Math.cos(ang) * startR,
        swimmer.y + Math.sin(ang) * startR,
        endX,
        endY
      );
      const headSize = 8;
      this.glowGfx.lineBetween(
        endX,
        endY,
        endX - Math.cos(ang - 0.55) * headSize,
        endY - Math.sin(ang - 0.55) * headSize
      );
      this.glowGfx.lineBetween(
        endX,
        endY,
        endX - Math.cos(ang + 0.55) * headSize,
        endY - Math.sin(ang + 0.55) * headSize
      );
    }
    drawClusters(clusters, time) {
      for (const c of clusters) {
        if (c.collected) continue;
        const pulse = 1 + 0.1 * Math.sin(time * 3.6 + c.phase);
        this.glowGfx.fillStyle(8322966, 0.13);
        this.glowGfx.fillCircle(c.x, c.y, c.radius * 1.95 * pulse);
        this.glowGfx.lineStyle(1.8, 11992934, 0.48);
        this.glowGfx.strokeCircle(c.x, c.y, c.radius * 1.25 * pulse);
        this.entityGfx.lineStyle(1, 7272370, 0.18);
        this.entityGfx.strokeCircle(c.x, c.y, c.radius * 1.65);
        for (const n of c.nodes) {
          const wobX = Math.cos(time * 2.1 + c.phase + n.ox) * 1.8;
          const wobY = Math.sin(time * 2.4 + c.phase + n.oy) * 1.8;
          const nx = c.x + n.ox + wobX;
          const ny = c.y + n.oy + wobY;
          this.entityGfx.fillStyle(5436060, 0.85);
          this.entityGfx.fillCircle(nx, ny, n.r);
          this.entityGfx.lineStyle(1.5, 15925148, 0.95);
          this.entityGfx.strokeCircle(nx, ny, n.r);
          this.glowGfx.fillStyle(16121740, 0.5);
          this.glowGfx.fillCircle(nx - n.r * 0.25, ny - n.r * 0.25, n.r * 0.42);
        }
      }
    }
    drawDebris(debris) {
      for (const d of debris) {
        if (!d.alive && d.dissolve >= 1) continue;
        const alpha = d.alive ? 1 : Math.max(0, 1 - d.dissolve);
        const scale = d.alive ? 1 : 1 + d.dissolve * 0.45;
        const cos = Math.cos(d.angle);
        const sin = Math.sin(d.angle);
        const pts = [];
        for (const v of d.vertices) {
          pts.push({
            x: d.x + (v.x * cos - v.y * sin) * scale,
            y: d.y + (v.x * sin + v.y * cos) * scale
          });
        }
        if (d.alive) {
          this.entityGfx.fillStyle(1456192, 0.9 * alpha);
          this.drawPoly(this.entityGfx, pts, true, false);
          this.entityGfx.lineStyle(1.8, 16747130, 0.72 * alpha);
          this.drawPoly(this.entityGfx, pts, false, true);
          this.entityGfx.fillStyle(16751756, 0.28 * alpha);
          this.entityGfx.fillCircle(d.x, d.y, d.radius * 0.34);
        } else {
          this.glowGfx.lineStyle(2.4, 8322994, alpha * 0.85);
          this.drawPoly(this.glowGfx, pts, false, true);
        }
      }
    }
    drawShockwavesAndSparks(shockwaves, sparks) {
      for (const ring of shockwaves) {
        this.glowGfx.lineStyle(4.5, ring.color, ring.alpha * 0.9);
        this.glowGfx.strokeCircle(ring.x, ring.y, ring.radius);
        this.glowGfx.lineStyle(1.8, 16777215, ring.alpha * 0.65);
        this.glowGfx.strokeCircle(ring.x, ring.y, ring.radius * 0.92);
      }
      for (const sp of sparks) {
        const t = sp.life / sp.maxLife;
        this.glowGfx.fillStyle(sp.color, t * 0.95);
        this.glowGfx.fillCircle(sp.x, sp.y, sp.size * (0.4 + 0.6 * t));
      }
    }
    drawSwimmer(s, time) {
      for (let i = 1; i < s.trail.length; i++) {
        const a = s.trail[i - 1];
        const b = s.trail[i];
        this.glowGfx.lineStyle(2.8 * b.alpha, b.color, b.alpha * 0.45);
        this.glowGfx.lineBetween(a.x, a.y, b.x, b.y);
      }
      if (s.swapRipple > 0) {
        const r = 20 + (1 - s.swapRipple) * 42;
        this.glowGfx.lineStyle(2.5, 3732198, s.swapRipple * 0.85);
        this.glowGfx.strokeCircle(s.x, s.y, r);
      }
      if (s.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) {
        return;
      }
      const cos = Math.cos(s.angle);
      const sin = Math.sin(s.angle);
      const toWorld = (lx, ly) => ({
        x: s.x + lx * cos - ly * sin,
        y: s.y + lx * sin + ly * cos
      });
      const auraColor = s.propulsion === "corkscrew" ? 16103746 : s.propulsion === "whip" ? 7272370 : 3732198;
      this.glowGfx.fillStyle(auraColor, 0.16);
      this.glowGfx.fillCircle(s.x, s.y, 29);
      if (s.propulsion === "scallop") {
        const openAngle = 0.22 + (0.5 - 0.5 * Math.cos(s.phase)) * 0.72;
        const flapLen = 28;
        const drawPlate = (sign) => {
          const a = sign * openAngle;
          const p0 = toWorld(12, 0);
          const p1 = toWorld(12 - Math.cos(a) * flapLen, Math.sin(a) * flapLen);
          const p2 = toWorld(12 - Math.cos(a * 0.55) * (flapLen + 4), Math.sin(a * 0.55) * (flapLen * 0.75));
          const pts = [p0, p1, p2];
          this.entityGfx.fillStyle(740444, 0.92);
          this.drawPoly(this.entityGfx, pts, true, false);
          this.entityGfx.lineStyle(2.2, 3732198, 0.98);
          this.drawPoly(this.entityGfx, pts, false, true);
        };
        drawPlate(1);
        drawPlate(-1);
        const core = toWorld(11, 0);
        this.entityGfx.fillStyle(7272370, 1);
        this.entityGfx.fillCircle(core.x, core.y, 6);
        this.glowGfx.fillStyle(7272370, 0.55);
        this.glowGfx.fillCircle(core.x, core.y, 11);
        if (s.scallopLockTimer > 0) {
          this.glowGfx.lineStyle(2, 16752451, 0.65 * Math.min(1, s.scallopLockTimer));
          this.glowGfx.strokeCircle(s.x, s.y, 26 + Math.sin(time * 14) * 3);
        }
      } else if (s.propulsion === "whip") {
        const segs = 14;
        const tailLen = 46;
        let prev = toWorld(-8, 0);
        for (let i = 1; i <= segs; i++) {
          const u = i / segs;
          const lx = -8 - u * tailLen;
          const amp = (4 + 12 * u) * (s.thrusting ? 1 : 0.45);
          const ly = Math.sin(u * 7.5 - s.phase) * amp;
          const cur = toWorld(lx, ly);
          this.glowGfx.lineStyle(5 * (1 - u * 0.5), 3732198, 0.35);
          this.glowGfx.lineBetween(prev.x, prev.y, cur.x, cur.y);
          this.entityGfx.lineStyle(2.6 * (1 - u * 0.45), 7272370, 0.95);
          this.entityGfx.lineBetween(prev.x, prev.y, cur.x, cur.y);
          prev = cur;
        }
        const headPts = [
          toWorld(18, 0),
          toWorld(6, 10),
          toWorld(-10, 7),
          toWorld(-13, 0),
          toWorld(-10, -7),
          toWorld(6, -10)
        ];
        this.entityGfx.fillStyle(806744, 0.95);
        this.drawPoly(this.entityGfx, headPts, true, false);
        this.entityGfx.lineStyle(2.2, 7272370, 1);
        this.drawPoly(this.entityGfx, headPts, false, true);
        const eye = toWorld(7, 0);
        this.entityGfx.fillStyle(14090226, 1);
        this.entityGfx.fillCircle(eye.x, eye.y, 4);
      } else {
        const segs = 18;
        const helixLen = 48;
        let prev = toWorld(-10, 0);
        for (let i = 1; i <= segs; i++) {
          const u = i / segs;
          const theta = u * Math.PI * 4.5 - s.phase;
          const lx = -10 - u * helixLen;
          const radius = 8.5 * (0.55 + 0.45 * Math.sin(u * Math.PI));
          const ly = Math.sin(theta) * radius;
          const depth = Math.cos(theta);
          const cur = toWorld(lx, ly);
          const col = depth >= 0 ? 16765545 : 2529686;
          const thick = depth >= 0 ? 3.1 : 1.9;
          this.glowGfx.lineStyle(thick + 2.5, col, depth >= 0 ? 0.35 : 0.14);
          this.glowGfx.lineBetween(prev.x, prev.y, cur.x, cur.y);
          this.entityGfx.lineStyle(thick, col, depth >= 0 ? 0.98 : 0.72);
          this.entityGfx.lineBetween(prev.x, prev.y, cur.x, cur.y);
          prev = cur;
        }
        const collarA = toWorld(-10, -7);
        const collarB = toWorld(-10, 7);
        this.entityGfx.lineStyle(3.2, 16103746, 1);
        this.entityGfx.lineBetween(collarA.x, collarA.y, collarB.x, collarB.y);
        const capPts = [
          toWorld(18, 0),
          toWorld(13, 8.5),
          toWorld(-9, 8.5),
          toWorld(-11, 0),
          toWorld(-9, -8.5),
          toWorld(13, -8.5)
        ];
        this.entityGfx.fillStyle(803922, 0.95);
        this.drawPoly(this.entityGfx, capPts, true, false);
        this.entityGfx.lineStyle(2.2, 3732198, 1);
        this.drawPoly(this.entityGfx, capPts, false, true);
        const core = toWorld(4, 0);
        this.entityGfx.fillStyle(16765545, 0.95);
        this.entityGfx.fillCircle(core.x, core.y, 4.5);
      }
    }
    drawPoly(gfx, pts, fill, stroke) {
      if (pts.length < 2) return;
      gfx.beginPath();
      gfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        gfx.lineTo(pts[i].x, pts[i].y);
      }
      gfx.closePath();
      if (fill) gfx.fillPath();
      if (stroke) gfx.strokePath();
    }
    syncCallouts(callouts) {
      while (this.calloutTexts.length < callouts.length) {
        const txt = this.scene.add.text(0, 0, "", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#02151c",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(8);
        this.calloutTexts.push(txt);
      }
      for (let i = 0; i < this.calloutTexts.length; i++) {
        const txt = this.calloutTexts[i];
        if (i < callouts.length) {
          const c = callouts[i];
          txt.setVisible(true);
          txt.setPosition(c.x, c.y);
          txt.setText(c.text);
          txt.setColor(c.color);
          txt.setAlpha(Math.min(1, c.life / c.maxLife * 1.6));
        } else {
          txt.setVisible(false);
        }
      }
    }
    destroy() {
      this.bgGfx.destroy();
      this.glowGfx.destroy();
      this.entityGfx.destroy();
      for (const lbl of this.zoneLabels) lbl.destroy();
      for (const txt of this.calloutTexts) txt.destroy();
      this.zoneLabels = [];
      this.calloutTexts = [];
    }
  };

  // src/game/LabScene.ts
  var LabScene = class extends import_phaser2.default.Scene {
    labRenderer;
    hud;
    audio = new LabAudio();
    screen = "title";
    score = 0;
    stage = 1;
    stageName = "LAMINAR CALIBRATION";
    catalystsTotal = 0;
    paused = false;
    bands = [];
    clusters = [];
    debris = [];
    shockwaves = [];
    sparks = [];
    callouts = [];
    player;
    demoSwimmers = [];
    simTime = 0;
    lastZoneId = "water";
    stageClearDelay = 0;
    lastGamepadSwap = false;
    // Input state
    cursors;
    keys;
    pointerDown = false;
    pointerWorldX = 0;
    pointerWorldY = 0;
    resizeHandler;
    constructor() {
      super({ key: "LabScene" });
    }
    create() {
      this.screen = "title";
      this.score = 0;
      this.stage = 1;
      this.catalystsTotal = 0;
      this.paused = false;
      this.simTime = 0;
      this.stageClearDelay = 0;
      this.pointerDown = false;
      this.pointerWorldX = 0;
      this.pointerWorldY = 0;
      this.labRenderer = new LabRenderer(this);
      this.audio.init().catch(() => {
      });
      this.hud = new LabHud({
        onStart: () => this.startGame(),
        onRetry: () => this.startGame(),
        onSelectEngine: (engine) => this.setPropulsion(engine),
        onToggleMute: () => {
          this.audio.unlockAndStartBgm();
          this.audio.toggleMute();
          this.syncHud();
        }
      });
      this.loadStage(1);
      this.initDemoSwimmers();
      this.setupInput();
      this.setupCameraAndResize();
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.labRenderer?.destroy();
      });
      this.syncHud();
      this.syncWindowHandle();
    }
    setupInput() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          w: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.D),
          space: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE),
          one: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ONE),
          two: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.TWO),
          three: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.THREE),
          m: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.M),
          enter: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ENTER)
        };
        this.keys.one.on("down", () => this.setPropulsion("scallop"));
        this.keys.two.on("down", () => this.setPropulsion("whip"));
        this.keys.three.on("down", () => this.setPropulsion("corkscrew"));
        this.keys.m.on("down", () => {
          this.audio.unlockAndStartBgm();
          this.audio.toggleMute();
          this.syncHud();
        });
        const tryStartFromKey = () => {
          if (this.screen === "title" || this.screen === "gameover") {
            this.startGame();
          }
        };
        this.keys.enter.on("down", tryStartFromKey);
        this.keys.space.on("down", tryStartFromKey);
      }
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== "playing") return;
        this.pointerDown = true;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerWorldX = wp.x;
        this.pointerWorldY = wp.y;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.pointerDown || this.screen !== "playing") return;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerWorldX = wp.x;
        this.pointerWorldY = wp.y;
      });
      this.input.on("pointerup", () => {
        this.pointerDown = false;
      });
    }
    setupCameraAndResize() {
      const cam = this.cameras.main;
      cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      const applyLayout = (width, height) => {
        const safeW = Math.max(320, width);
        const safeH = Math.max(240, height);
        const zoomY = safeH / (WORLD_HEIGHT * 0.94);
        const zoomX = safeW / 1280;
        const zoom = import_phaser2.default.Math.Clamp(Math.min(zoomY, Math.max(zoomX, 0.56)), 0.48, 1.25);
        cam.setZoom(zoom);
      };
      applyLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
    }
    initDemoSwimmers() {
      const types = ["scallop", "whip", "corkscrew"];
      this.demoSwimmers = types.map((propulsion, idx) => ({
        x: 240 + idx * 520,
        y: 260 + idx * 190,
        vx: 0,
        vy: 0,
        angle: 0,
        propulsion,
        phase: idx * 1.4,
        thrusting: true,
        thrustDirX: 1,
        thrustDirY: 0,
        integrity: 100,
        invulnTimer: 0,
        scallopLockTimer: 0,
        swapRipple: 0,
        trail: []
      }));
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playSwap();
      this.screen = "playing";
      this.score = 0;
      this.stage = 1;
      this.catalystsTotal = 0;
      this.paused = false;
      this.stageClearDelay = 0;
      this.loadStage(1);
      this.hud.showStageBanner(this.stage, this.stageName);
      this.syncHud();
      this.syncWindowHandle();
    }
    setPropulsion(type) {
      if (this.screen !== "playing" || !this.player) return;
      if (this.player.propulsion === type) return;
      this.audio.unlockAndStartBgm();
      this.player.propulsion = type;
      this.player.swapRipple = 1;
      this.player.scallopLockTimer = 0;
      this.audio.playSwap();
      const label = type === "scallop" ? "SCALLOP FLAP" : type === "whip" ? "WHIP FLAGELLUM" : "ROTARY CORKSCREW";
      this.addCallout(this.player.x, this.player.y - 34, label, "#38f2e6");
      this.syncHud();
      this.syncWindowHandle();
    }
    loadStage(stageNum) {
      const cfg = buildStage(stageNum);
      this.stage = cfg.stage;
      this.stageName = cfg.name;
      this.bands = cfg.bands;
      this.clusters = cfg.clusters;
      this.debris = cfg.debris;
      this.shockwaves = [];
      this.sparks = [];
      this.callouts = [];
      const prevPropulsion = this.player?.propulsion ?? "scallop";
      const prevIntegrity = stageNum === 1 ? 100 : Math.min(100, (this.player?.integrity ?? 100) + 25);
      this.player = {
        x: cfg.spawnX,
        y: cfg.spawnY,
        vx: 0,
        vy: 0,
        angle: 0,
        propulsion: prevPropulsion,
        phase: 0,
        thrusting: false,
        thrustDirX: 1,
        thrustDirY: 0,
        integrity: prevIntegrity,
        invulnTimer: 0.6,
        scallopLockTimer: 0,
        swapRipple: 0.8,
        trail: []
      };
      this.lastZoneId = getZoneAtX(this.player.x, this.bands).id;
      this.labRenderer.rebuildZoneLabels(this.bands);
      this.cameras.main.centerOn(this.player.x + 180, this.player.y);
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.screen === "title") {
        this.stepTitleDemo(dt);
        this.labRenderer.updateMotes(dt, this.bands, this.demoSwimmers);
        this.labRenderer.render(
          this.simTime,
          this.bands,
          this.demoSwimmers,
          null,
          this.debris,
          this.clusters,
          this.shockwaves,
          this.sparks,
          this.callouts
        );
        this.syncWindowHandle();
        return;
      }
      if (this.screen === "playing") {
        this.stepPlayer(dt);
        this.stepDebris(dt);
        this.stepEffects(dt);
        this.checkClusterCollisions();
        this.checkDebrisCollisions();
        if (this.stageClearDelay > 0) {
          this.stageClearDelay -= dt;
          if (this.stageClearDelay <= 0) {
            this.loadStage(this.stage + 1);
            this.hud.showStageBanner(this.stage, this.stageName);
          }
        }
        const cam = this.cameras.main;
        const targetX = this.player.x + this.player.vx * 0.28 + Math.cos(this.player.angle) * 55;
        const targetY = this.player.y + this.player.vy * 0.2;
        const curX = cam.scrollX + cam.width * 0.5;
        const curY = cam.scrollY + cam.height * 0.5;
        const lerp = 1 - Math.exp(-5.5 * dt);
        cam.centerOn(curX + (targetX - curX) * lerp, curY + (targetY - curY) * lerp);
      } else {
        this.stepDebris(dt);
        this.stepEffects(dt);
      }
      this.labRenderer.updateMotes(dt, this.bands, [this.player]);
      this.labRenderer.render(
        this.simTime,
        this.bands,
        [this.player],
        this.screen === "playing" ? this.player : null,
        this.debris,
        this.clusters,
        this.shockwaves,
        this.sparks,
        this.callouts
      );
      this.syncHud();
      this.syncWindowHandle();
    }
    stepTitleDemo(dt) {
      for (let i = 0; i < this.demoSwimmers.length; i++) {
        const s = this.demoSwimmers[i];
        s.angle = Math.sin(this.simTime * 0.9 + i * 2.1) * 0.22;
        s.thrusting = true;
        const fluid = sampleFluidAtX(s.x, this.bands);
        stepPropulsionPhysics(s, fluid, dt, false);
        if (s.x > WORLD_WIDTH - CHAMBER_PADDING - 40) {
          s.x = CHAMBER_PADDING + 40;
          s.trail = [];
        }
        this.pushTrail(s, dt);
      }
      this.stepDebris(dt);
      const panX = 540 + (Math.sin(this.simTime * 0.22) * 0.5 + 0.5) * 1240;
      this.cameras.main.centerOn(panX, WORLD_HEIGHT * 0.5);
    }
    stepPlayer(dt) {
      const s = this.player;
      if (s.invulnTimer > 0) s.invulnTimer = Math.max(0, s.invulnTimer - dt);
      if (s.swapRipple > 0) s.swapRipple = Math.max(0, s.swapRipple - dt * 2.6);
      if (s.scallopLockTimer > 0) s.scallopLockTimer = Math.max(0, s.scallopLockTimer - dt);
      let ix = 0;
      let iy = 0;
      let pulseBoost = false;
      if (this.cursors && this.keys) {
        if (this.cursors.left.isDown || this.keys.a.isDown) ix -= 1;
        if (this.cursors.right.isDown || this.keys.d.isDown) ix += 1;
        if (this.cursors.up.isDown || this.keys.w.isDown) iy -= 1;
        if (this.cursors.down.isDown || this.keys.s.isDown) iy += 1;
        if (this.keys.space.isDown) pulseBoost = true;
      }
      const gp = this.pollGamepad();
      if (Math.hypot(gp.x, gp.y) > 0.18) {
        ix = gp.x;
        iy = gp.y;
      }
      if (gp.boost) pulseBoost = true;
      if (this.pointerDown && Math.hypot(ix, iy) < 0.05) {
        const pointer = this.input.activePointer;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerWorldX = wp.x;
        this.pointerWorldY = wp.y;
        const dx = this.pointerWorldX - s.x;
        const dy = this.pointerWorldY - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          ix = dx / dist;
          iy = dy / dist;
        }
      }
      const inputMag = Math.hypot(ix, iy);
      if (inputMag > 0.05) {
        s.thrusting = true;
        const targetAngle = Math.atan2(iy, ix);
        const turnRate = s.propulsion === "whip" ? 11.5 : s.propulsion === "corkscrew" ? 9.5 : 8.5;
        const diff = import_phaser2.default.Math.Angle.Wrap(targetAngle - s.angle);
        s.angle = import_phaser2.default.Math.Angle.Wrap(s.angle + diff * Math.min(1, turnRate * dt));
      } else {
        s.thrusting = pulseBoost;
      }
      const fluid = sampleFluidAtX(s.x, this.bands);
      const result = stepPropulsionPhysics(s, fluid, dt, pulseBoost);
      if (result.strokeTriggered) {
        this.audio.playStroke(s.propulsion);
      }
      if (result.scallopLocked && s.scallopLockTimer <= 0.05) {
        s.scallopLockTimer = 1.6;
        this.addCallout(s.x, s.y - 36, "RECIPROCAL LOCK: NET ~0", "#f5b942");
      }
      if (fluid.zone.id !== this.lastZoneId) {
        const speed = Math.hypot(s.vx, s.vy);
        if (!s.thrusting && speed > 110) {
          this.score += 50;
          this.addCallout(s.x, s.y - 42, "LAMINAR GLIDE +50", "#6ef7b2");
        } else {
          this.addCallout(s.x, s.y - 42, `${fluid.zone.name} (${fluid.zone.reLabel})`, fluid.zone.tintHex);
        }
        this.lastZoneId = fluid.zone.id;
      }
      this.pushTrail(s, dt);
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return { x: 0, y: 0, boost: false };
      let pad = null;
      for (let i = 0; i < pads.length; i++) {
        if (pads[i]) {
          pad = pads[i];
          break;
        }
      }
      if (!pad) return { x: 0, y: 0, boost: false };
      const x = Math.abs(pad.axes[0] ?? 0) > 0.18 ? pad.axes[0] : 0;
      const y = Math.abs(pad.axes[1] ?? 0) > 0.18 ? pad.axes[1] : 0;
      const boost = Boolean(pad.buttons[0]?.pressed || pad.buttons[7]?.pressed);
      const lb = Boolean(pad.buttons[4]?.pressed);
      const rb = Boolean(pad.buttons[5]?.pressed);
      const order = ["scallop", "whip", "corkscrew"];
      if ((lb || rb) && !this.lastGamepadSwap) {
        const idx = order.indexOf(this.player.propulsion);
        const next = order[(idx + (rb ? 1 : -1) + order.length) % order.length];
        this.setPropulsion(next);
      }
      this.lastGamepadSwap = lb || rb;
      return { x, y, boost };
    }
    pushTrail(s, dt) {
      const color = s.propulsion === "corkscrew" ? 16103746 : s.propulsion === "whip" ? 7272370 : 3732198;
      const tailX = s.x - Math.cos(s.angle) * 14;
      const tailY = s.y - Math.sin(s.angle) * 14;
      if (s.trail.length === 0 || Math.hypot(tailX - s.trail[s.trail.length - 1].x, tailY - s.trail[s.trail.length - 1].y) > 7) {
        s.trail.push({ x: tailX, y: tailY, alpha: 0.9, color });
        if (s.trail.length > 22) s.trail.shift();
      }
      for (let i = s.trail.length - 1; i >= 0; i--) {
        s.trail[i].alpha -= dt * 1.45;
        if (s.trail[i].alpha <= 0) {
          s.trail.splice(i, 1);
        }
      }
    }
    stepDebris(dt) {
      for (const d of this.debris) {
        if (!d.alive) {
          if (d.dissolve < 1) {
            d.dissolve = Math.min(1, d.dissolve + dt * 2.4);
          }
          continue;
        }
        const z = getZoneAtX(d.x, this.bands);
        const driftPush = z.streamSpeed * 0.14;
        d.x += (d.vx + driftPush) * dt;
        d.y += d.vy * dt;
        d.angle += d.spin * dt;
        if (d.x > WORLD_WIDTH - CHAMBER_PADDING - d.radius) {
          d.x = CHAMBER_PADDING + d.radius + 10;
        } else if (d.x < CHAMBER_PADDING + d.radius) {
          d.x = CHAMBER_PADDING + d.radius;
          d.vx = Math.abs(d.vx);
        }
        if (d.y < CHAMBER_PADDING + d.radius) {
          d.y = CHAMBER_PADDING + d.radius;
          d.vy = Math.abs(d.vy);
        } else if (d.y > WORLD_HEIGHT - CHAMBER_PADDING - d.radius) {
          d.y = WORLD_HEIGHT - CHAMBER_PADDING - d.radius;
          d.vy = -Math.abs(d.vy);
        }
      }
    }
    stepEffects(dt) {
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const r = this.shockwaves[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 6.5) + 90 * dt;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
        if (r.radius >= r.maxRadius) {
          this.shockwaves.splice(i, 1);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= Math.exp(-3.2 * dt);
        sp.vy *= Math.exp(-3.2 * dt);
        sp.life -= dt;
        if (sp.life <= 0) {
          this.sparks.splice(i, 1);
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.y += c.vy * dt;
        c.life -= dt;
        if (c.life <= 0) {
          this.callouts.splice(i, 1);
        }
      }
    }
    checkClusterCollisions() {
      const s = this.player;
      for (const c of this.clusters) {
        if (c.collected) continue;
        const dist = Math.hypot(s.x - c.x, s.y - c.y);
        if (dist < c.radius + 22) {
          this.triggerChemicalReaction(c);
        }
      }
    }
    triggerChemicalReaction(cluster) {
      cluster.collected = true;
      this.catalystsTotal += 1;
      this.audio.playBurst();
      this.shockwaves.push({
        x: cluster.x,
        y: cluster.y,
        radius: 16,
        maxRadius: cluster.blastRadius,
        alpha: 1,
        color: 9306010
      });
      this.shockwaves.push({
        x: cluster.x,
        y: cluster.y,
        radius: 8,
        maxRadius: cluster.blastRadius * 0.7,
        alpha: 0.9,
        color: 16121740
      });
      for (let i = 0; i < 28; i++) {
        const a = i / 28 * Math.PI * 2 + Math.random() * 0.25;
        const spd = 80 + Math.random() * 210;
        this.sparks.push({
          x: cluster.x,
          y: cluster.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.55 + Math.random() * 0.45,
          maxLife: 1,
          size: 3 + Math.random() * 3.5,
          color: i % 2 === 0 ? 8322966 : 16121740
        });
      }
      let cleared = 0;
      for (const d of this.debris) {
        if (!d.alive) continue;
        if (Math.hypot(d.x - cluster.x, d.y - cluster.y) <= cluster.blastRadius) {
          d.alive = false;
          d.dissolve = 0.05;
          cleared += 1;
          for (let k = 0; k < 5; k++) {
            const a = Math.random() * Math.PI * 2;
            this.sparks.push({
              x: d.x,
              y: d.y,
              vx: Math.cos(a) * 90,
              vy: Math.sin(a) * 90,
              life: 0.4,
              maxLife: 0.4,
              size: 2.8,
              color: 3732198
            });
          }
        }
      }
      const basePts = 200;
      const clearPts = cleared * 35;
      this.score += basePts + clearPts;
      this.player.integrity = Math.min(100, this.player.integrity + 12);
      const msg = cleared > 0 ? `CATALYST BURST +${basePts + clearPts} (${cleared} DEBRIS CLEARED)` : `CATALYST BURST +${basePts}`;
      this.addCallout(cluster.x, cluster.y - 26, msg, "#9bff8f");
      this.cameras.main.shake(140, 4e-3);
      navigator.vibrate?.(18);
      const remaining = this.clusters.filter((cl) => !cl.collected).length;
      if (remaining === 0 && this.stageClearDelay <= 0) {
        this.score += 300;
        this.stageClearDelay = 1.35;
        this.audio.playStageClear();
        this.addCallout(this.player.x, this.player.y - 54, `STAGE ${this.stage} CLEARED! +300`, "#ffd269");
      }
    }
    checkDebrisCollisions() {
      const s = this.player;
      if (s.invulnTimer > 0) return;
      for (const d of this.debris) {
        if (!d.alive) continue;
        const dx = s.x - d.x;
        const dy = s.y - d.y;
        const dist = Math.hypot(dx, dy);
        const minDist = d.radius + 17;
        if (dist < minDist && dist > 1e-3) {
          const nx = dx / dist;
          const ny = dy / dist;
          s.x = d.x + nx * (minDist + 2);
          s.y = d.y + ny * (minDist + 2);
          s.vx = nx * 135;
          s.vy = ny * 135;
          d.vx -= nx * 32;
          d.vy -= ny * 32;
          s.integrity = Math.max(0, s.integrity - 20);
          s.invulnTimer = 0.85;
          this.audio.playDebrisHit();
          this.cameras.main.shake(120, 5e-3);
          navigator.vibrate?.(25);
          this.addCallout(s.x, s.y - 28, "DEBRIS IMPACT -20%", "#ff857a");
          for (let i = 0; i < 10; i++) {
            const a = Math.random() * Math.PI * 2;
            this.sparks.push({
              x: (s.x + d.x) * 0.5,
              y: (s.y + d.y) * 0.5,
              vx: Math.cos(a) * 110,
              vy: Math.sin(a) * 110,
              life: 0.35,
              maxLife: 0.35,
              size: 2.6,
              color: 16745850
            });
          }
          if (s.integrity <= 0) {
            this.screen = "gameover";
            this.pointerDown = false;
            this.audio.playGameOver();
            this.syncHud();
            this.syncWindowHandle();
          }
          break;
        }
      }
    }
    addCallout(x, y, text, color) {
      let adjustedY = y;
      for (const existing of this.callouts) {
        if (Math.abs(existing.x - x) < 120 && Math.abs(existing.y - adjustedY) < 24) {
          adjustedY = existing.y - 24;
        }
      }
      this.callouts.push({
        x,
        y: adjustedY,
        vy: -34,
        text,
        color,
        life: 1.35,
        maxLife: 1.35
      });
    }
    syncHud() {
      const fluid = sampleFluidAtX(this.player.x, this.bands);
      const speed = Math.hypot(this.player.vx, this.player.vy);
      const collected = this.clusters.filter((c) => c.collected).length;
      this.hud.update({
        screen: this.screen,
        score: this.score,
        stage: this.stage,
        stageName: this.stageName,
        clustersCollected: collected,
        clustersTotal: this.clusters.length,
        catalystsTotal: this.catalystsTotal,
        integrity: this.player.integrity,
        propulsion: this.player.propulsion,
        zoneId: fluid.zone.id,
        zoneName: fluid.zone.name,
        zoneTintHex: fluid.zone.tintHex,
        reLabel: fluid.zone.reLabel,
        speedMicrons: speed * 0.65,
        speedRatio: Math.min(1, speed / 340),
        physicsNote: getPhysicsNote(this.player.propulsion, fluid.zone.id),
        muted: this.audio.isMuted()
      });
    }
    syncWindowHandle() {
      const fluid = sampleFluidAtX(this.player.x, this.bands);
      const remaining = this.clusters.filter((c) => !c.collected).length;
      const aliveDebris = this.debris.filter((d) => d.alive).length;
      window.game = {
        state: {
          screen: this.screen,
          score: Math.floor(this.score),
          lives: Math.ceil(this.player.integrity / 20),
          stage: this.stage,
          propulsion: this.player.propulsion,
          zone: fluid.zone.id,
          reynolds: fluid.reynolds,
          clustersRemaining: remaining,
          debrisCount: aliveDebris,
          player: {
            x: Math.round(this.player.x),
            y: Math.round(this.player.y),
            vx: Math.round(this.player.vx),
            vy: Math.round(this.player.vy),
            integrity: Math.round(this.player.integrity)
          }
        },
        sim: (seconds) => this.sim(seconds),
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        setPropulsion: (type) => this.setPropulsion(type),
        startGame: () => this.startGame()
      };
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const config = {
      type: import_phaser3.default.AUTO,
      parent: "game-root",
      backgroundColor: "#041820",
      antialias: true,
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [LabScene]
    };
    const game = new import_phaser3.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (!canvas) return;
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        window.game?.pause();
      });
      canvas.addEventListener("webglcontextrestored", () => {
        window.game?.resume();
      });
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVhrZUtlTy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9nYW1lL0xhYlNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvZ2FtZS9hdWRpby50cyIsICIuLi9zcmMvZ2FtZS9odWQudHMiLCAiLi4vc3JjL2dhbWUvcGh5c2ljcy50cyIsICIuLi9zcmMvZ2FtZS9yZW5kZXJlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vZ2FtZS9MYWJTY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgY2xlYW5seSBpZiBGb250IExvYWRpbmcgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDQxODIwJyxcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtMYWJTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEdyYWNlZnVsIFdlYkdMIGNvbnRleHQgbG9zcyBoYW5kbGVyXG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmICghY2FudmFzKSByZXR1cm47XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgd2luZG93LmdhbWU/LnBhdXNlKCk7XG4gICAgfSk7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgd2luZG93LmdhbWU/LnJlc3VtZSgpO1xuICAgIH0pO1xuICB9KTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUge1xuICBEZWJyaXNQYXJ0aWNsZSxcbiAgRmxvYXRpbmdDYWxsb3V0LFxuICBGbHVpZFpvbmVJZCxcbiAgR2FtZVNjcmVlbixcbiAgUHJvcHVsc2lvblR5cGUsXG4gIFNob2Nrd2F2ZVJpbmcsXG4gIFNwYXJrUGFydGljbGUsXG4gIFN3aW1tZXJTdGF0ZSxcbiAgVGFyZ2V0Q2x1c3RlcixcbiAgWm9uZUJhbmQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBMYWJIdWQgfSBmcm9tICcuL2h1ZCc7XG5pbXBvcnQge1xuICBDSEFNQkVSX1BBRERJTkcsXG4gIFdPUkxEX0hFSUdIVCxcbiAgV09STERfV0lEVEgsXG4gIGJ1aWxkU3RhZ2UsXG4gIGdldFBoeXNpY3NOb3RlLFxuICBnZXRab25lQXRYLFxuICBzYW1wbGVGbHVpZEF0WCxcbiAgc3RlcFByb3B1bHNpb25QaHlzaWNzLFxufSBmcm9tICcuL3BoeXNpY3MnO1xuaW1wb3J0IHsgTGFiUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcblxuZXhwb3J0IGNsYXNzIExhYlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBsYWJSZW5kZXJlciE6IExhYlJlbmRlcmVyO1xuICBwcml2YXRlIGh1ZCE6IExhYkh1ZDtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBMYWJBdWRpbygpO1xuXG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgc3RhZ2UgPSAxO1xuICBwdWJsaWMgc3RhZ2VOYW1lID0gJ0xBTUlOQVIgQ0FMSUJSQVRJT04nO1xuICBwdWJsaWMgY2F0YWx5c3RzVG90YWwgPSAwO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBiYW5kczogWm9uZUJhbmRbXSA9IFtdO1xuICBwcml2YXRlIGNsdXN0ZXJzOiBUYXJnZXRDbHVzdGVyW10gPSBbXTtcbiAgcHJpdmF0ZSBkZWJyaXM6IERlYnJpc1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaG9ja3dhdmVzOiBTaG9ja3dhdmVSaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuXG4gIHByaXZhdGUgcGxheWVyITogU3dpbW1lclN0YXRlO1xuICBwcml2YXRlIGRlbW9Td2ltbWVyczogU3dpbW1lclN0YXRlW10gPSBbXTtcblxuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGxhc3Rab25lSWQ6IEZsdWlkWm9uZUlkID0gJ3dhdGVyJztcbiAgcHJpdmF0ZSBzdGFnZUNsZWFyRGVsYXkgPSAwO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkU3dhcCA9IGZhbHNlO1xuXG4gIC8vIElucHV0IHN0YXRlXG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleXM/OiB7XG4gICAgdzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzcGFjZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBvbmU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdHdvOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHRocmVlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIG06IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZW50ZXI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgcG9pbnRlckRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyV29ybGRYID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyV29ybGRZID0gMDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTGFiU2NlbmUnIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgY2xlYW5seSBvbiBzY2VuZSBzdGFydC9yZXN0YXJ0XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RhZ2UgPSAxO1xuICAgIHRoaXMuY2F0YWx5c3RzVG90YWwgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLnN0YWdlQ2xlYXJEZWxheSA9IDA7XG4gICAgdGhpcy5wb2ludGVyRG93biA9IGZhbHNlO1xuICAgIHRoaXMucG9pbnRlcldvcmxkWCA9IDA7XG4gICAgdGhpcy5wb2ludGVyV29ybGRZID0gMDtcblxuICAgIHRoaXMubGFiUmVuZGVyZXIgPSBuZXcgTGFiUmVuZGVyZXIodGhpcyk7XG4gICAgdGhpcy5hdWRpby5pbml0KCkuY2F0Y2goKCkgPT4ge1xuICAgICAgLy8gTm9uLWZhdGFsIGlmIGF1ZGlvIGRlY29kZSBpcyBkZWZlcnJlZCB1bnRpbCB1c2VyIGdlc3R1cmVcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkID0gbmV3IExhYkh1ZCh7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25SZXRyeTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uU2VsZWN0RW5naW5lOiAoZW5naW5lKSA9PiB0aGlzLnNldFByb3B1bHNpb24oZW5naW5lKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWRTdGFnZSgxKTtcbiAgICB0aGlzLmluaXREZW1vU3dpbW1lcnMoKTtcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcbiAgICB0aGlzLnNldHVwQ2FtZXJhQW5kUmVzaXplKCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIHRoaXMubGFiUmVuZGVyZXI/LmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMua2V5cyA9IHtcbiAgICAgICAgdzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBhOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIHM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgZDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBzcGFjZTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgICAgb25lOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuT05FKSxcbiAgICAgICAgdHdvOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVFdPKSxcbiAgICAgICAgdGhyZWU6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5USFJFRSksXG4gICAgICAgIG06IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5NKSxcbiAgICAgICAgZW50ZXI6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUiksXG4gICAgICB9O1xuXG4gICAgICB0aGlzLmtleXMub25lLm9uKCdkb3duJywgKCkgPT4gdGhpcy5zZXRQcm9wdWxzaW9uKCdzY2FsbG9wJykpO1xuICAgICAgdGhpcy5rZXlzLnR3by5vbignZG93bicsICgpID0+IHRoaXMuc2V0UHJvcHVsc2lvbignd2hpcCcpKTtcbiAgICAgIHRoaXMua2V5cy50aHJlZS5vbignZG93bicsICgpID0+IHRoaXMuc2V0UHJvcHVsc2lvbignY29ya3NjcmV3JykpO1xuICAgICAgdGhpcy5rZXlzLm0ub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IHRyeVN0YXJ0RnJvbUtleSA9ICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHRoaXMua2V5cy5lbnRlci5vbignZG93bicsIHRyeVN0YXJ0RnJvbUtleSk7XG4gICAgICB0aGlzLmtleXMuc3BhY2Uub24oJ2Rvd24nLCB0cnlTdGFydEZyb21LZXkpO1xuICAgIH1cblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5wb2ludGVyRG93biA9IHRydWU7XG4gICAgICBjb25zdCB3cCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRYID0gd3AueDtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWSA9IHdwLnk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnBvaW50ZXJEb3duIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IHdwID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZFggPSB3cC54O1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRZID0gd3AueTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBDYW1lcmFBbmRSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY2FtLnNldEJvdW5kcygwLCAwLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hUKTtcblxuICAgIGNvbnN0IGFwcGx5TGF5b3V0ID0gKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBzYWZlVyA9IE1hdGgubWF4KDMyMCwgd2lkdGgpO1xuICAgICAgY29uc3Qgc2FmZUggPSBNYXRoLm1heCgyNDAsIGhlaWdodCk7XG4gICAgICAvLyBTaG93IGZ1bGwgdmVydGljYWwgY2hhbWJlciBoZWlnaHQgY2xlYW5seSB3aGlsZSB6b29taW5nIG5pY2VseSBvbiBwaG9uZXMgJiBkZXNrdG9wc1xuICAgICAgY29uc3Qgem9vbVkgPSBzYWZlSCAvIChXT1JMRF9IRUlHSFQgKiAwLjk0KTtcbiAgICAgIGNvbnN0IHpvb21YID0gc2FmZVcgLyAxMjgwO1xuICAgICAgY29uc3Qgem9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHpvb21ZLCBNYXRoLm1heCh6b29tWCwgMC41NikpLCAwLjQ4LCAxLjI1KTtcbiAgICAgIGNhbS5zZXRab29tKHpvb20pO1xuICAgIH07XG5cbiAgICBhcHBseUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBhcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gIH1cblxuICBwcml2YXRlIGluaXREZW1vU3dpbW1lcnMoKTogdm9pZCB7XG4gICAgY29uc3QgdHlwZXM6IFByb3B1bHNpb25UeXBlW10gPSBbJ3NjYWxsb3AnLCAnd2hpcCcsICdjb3Jrc2NyZXcnXTtcbiAgICB0aGlzLmRlbW9Td2ltbWVycyA9IHR5cGVzLm1hcCgocHJvcHVsc2lvbiwgaWR4KSA9PiAoe1xuICAgICAgeDogMjQwICsgaWR4ICogNTIwLFxuICAgICAgeTogMjYwICsgaWR4ICogMTkwLFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIGFuZ2xlOiAwLFxuICAgICAgcHJvcHVsc2lvbixcbiAgICAgIHBoYXNlOiBpZHggKiAxLjQsXG4gICAgICB0aHJ1c3Rpbmc6IHRydWUsXG4gICAgICB0aHJ1c3REaXJYOiAxLFxuICAgICAgdGhydXN0RGlyWTogMCxcbiAgICAgIGludGVncml0eTogMTAwLFxuICAgICAgaW52dWxuVGltZXI6IDAsXG4gICAgICBzY2FsbG9wTG9ja1RpbWVyOiAwLFxuICAgICAgc3dhcFJpcHBsZTogMCxcbiAgICAgIHRyYWlsOiBbXSxcbiAgICB9KSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTd2FwKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdGFnZSA9IDE7XG4gICAgdGhpcy5jYXRhbHlzdHNUb3RhbCA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YWdlQ2xlYXJEZWxheSA9IDA7XG4gICAgdGhpcy5sb2FkU3RhZ2UoMSk7XG4gICAgdGhpcy5odWQuc2hvd1N0YWdlQmFubmVyKHRoaXMuc3RhZ2UsIHRoaXMuc3RhZ2VOYW1lKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQcm9wdWxzaW9uKHR5cGU6IFByb3B1bHNpb25UeXBlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMucGxheWVyKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGxheWVyLnByb3B1bHNpb24gPT09IHR5cGUpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5wbGF5ZXIucHJvcHVsc2lvbiA9IHR5cGU7XG4gICAgdGhpcy5wbGF5ZXIuc3dhcFJpcHBsZSA9IDE7XG4gICAgdGhpcy5wbGF5ZXIuc2NhbGxvcExvY2tUaW1lciA9IDA7XG4gICAgdGhpcy5hdWRpby5wbGF5U3dhcCgpO1xuXG4gICAgY29uc3QgbGFiZWwgPVxuICAgICAgdHlwZSA9PT0gJ3NjYWxsb3AnID8gJ1NDQUxMT1AgRkxBUCcgOiB0eXBlID09PSAnd2hpcCcgPyAnV0hJUCBGTEFHRUxMVU0nIDogJ1JPVEFSWSBDT1JLU0NSRVcnO1xuICAgIHRoaXMuYWRkQ2FsbG91dCh0aGlzLnBsYXllci54LCB0aGlzLnBsYXllci55IC0gMzQsIGxhYmVsLCAnIzM4ZjJlNicpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkU3RhZ2Uoc3RhZ2VOdW06IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IGJ1aWxkU3RhZ2Uoc3RhZ2VOdW0pO1xuICAgIHRoaXMuc3RhZ2UgPSBjZmcuc3RhZ2U7XG4gICAgdGhpcy5zdGFnZU5hbWUgPSBjZmcubmFtZTtcbiAgICB0aGlzLmJhbmRzID0gY2ZnLmJhbmRzO1xuICAgIHRoaXMuY2x1c3RlcnMgPSBjZmcuY2x1c3RlcnM7XG4gICAgdGhpcy5kZWJyaXMgPSBjZmcuZGVicmlzO1xuICAgIHRoaXMuc2hvY2t3YXZlcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuXG4gICAgY29uc3QgcHJldlByb3B1bHNpb246IFByb3B1bHNpb25UeXBlID0gdGhpcy5wbGF5ZXI/LnByb3B1bHNpb24gPz8gJ3NjYWxsb3AnO1xuICAgIGNvbnN0IHByZXZJbnRlZ3JpdHkgPSBzdGFnZU51bSA9PT0gMSA/IDEwMCA6IE1hdGgubWluKDEwMCwgKHRoaXMucGxheWVyPy5pbnRlZ3JpdHkgPz8gMTAwKSArIDI1KTtcblxuICAgIHRoaXMucGxheWVyID0ge1xuICAgICAgeDogY2ZnLnNwYXduWCxcbiAgICAgIHk6IGNmZy5zcGF3blksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgYW5nbGU6IDAsXG4gICAgICBwcm9wdWxzaW9uOiBwcmV2UHJvcHVsc2lvbixcbiAgICAgIHBoYXNlOiAwLFxuICAgICAgdGhydXN0aW5nOiBmYWxzZSxcbiAgICAgIHRocnVzdERpclg6IDEsXG4gICAgICB0aHJ1c3REaXJZOiAwLFxuICAgICAgaW50ZWdyaXR5OiBwcmV2SW50ZWdyaXR5LFxuICAgICAgaW52dWxuVGltZXI6IDAuNixcbiAgICAgIHNjYWxsb3BMb2NrVGltZXI6IDAsXG4gICAgICBzd2FwUmlwcGxlOiAwLjgsXG4gICAgICB0cmFpbDogW10sXG4gICAgfTtcblxuICAgIHRoaXMubGFzdFpvbmVJZCA9IGdldFpvbmVBdFgodGhpcy5wbGF5ZXIueCwgdGhpcy5iYW5kcykuaWQ7XG4gICAgdGhpcy5sYWJSZW5kZXJlci5yZWJ1aWxkWm9uZUxhYmVscyh0aGlzLmJhbmRzKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5jZW50ZXJPbih0aGlzLnBsYXllci54ICsgMTgwLCB0aGlzLnBsYXllci55KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMCkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW1haW5pbmcpO1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnN0ZXBUaXRsZURlbW8oZHQpO1xuICAgICAgdGhpcy5sYWJSZW5kZXJlci51cGRhdGVNb3RlcyhkdCwgdGhpcy5iYW5kcywgdGhpcy5kZW1vU3dpbW1lcnMpO1xuICAgICAgdGhpcy5sYWJSZW5kZXJlci5yZW5kZXIoXG4gICAgICAgIHRoaXMuc2ltVGltZSxcbiAgICAgICAgdGhpcy5iYW5kcyxcbiAgICAgICAgdGhpcy5kZW1vU3dpbW1lcnMsXG4gICAgICAgIG51bGwsXG4gICAgICAgIHRoaXMuZGVicmlzLFxuICAgICAgICB0aGlzLmNsdXN0ZXJzLFxuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMsXG4gICAgICAgIHRoaXMuc3BhcmtzLFxuICAgICAgICB0aGlzLmNhbGxvdXRzXG4gICAgICApO1xuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc3RlcFBsYXllcihkdCk7XG4gICAgICB0aGlzLnN0ZXBEZWJyaXMoZHQpO1xuICAgICAgdGhpcy5zdGVwRWZmZWN0cyhkdCk7XG4gICAgICB0aGlzLmNoZWNrQ2x1c3RlckNvbGxpc2lvbnMoKTtcbiAgICAgIHRoaXMuY2hlY2tEZWJyaXNDb2xsaXNpb25zKCk7XG5cbiAgICAgIGlmICh0aGlzLnN0YWdlQ2xlYXJEZWxheSA+IDApIHtcbiAgICAgICAgdGhpcy5zdGFnZUNsZWFyRGVsYXkgLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnN0YWdlQ2xlYXJEZWxheSA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5sb2FkU3RhZ2UodGhpcy5zdGFnZSArIDEpO1xuICAgICAgICAgIHRoaXMuaHVkLnNob3dTdGFnZUJhbm5lcih0aGlzLnN0YWdlLCB0aGlzLnN0YWdlTmFtZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU21vb3RoIGNhbWVyYSB0cmFja2luZyB3aXRoIHNsaWdodCBsb29rLWFoZWFkIGluIHZlbG9jaXR5IGRpcmVjdGlvblxuICAgICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgICBjb25zdCB0YXJnZXRYID0gdGhpcy5wbGF5ZXIueCArIHRoaXMucGxheWVyLnZ4ICogMC4yOCArIE1hdGguY29zKHRoaXMucGxheWVyLmFuZ2xlKSAqIDU1O1xuICAgICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMucGxheWVyLnkgKyB0aGlzLnBsYXllci52eSAqIDAuMjtcbiAgICAgIGNvbnN0IGN1clggPSBjYW0uc2Nyb2xsWCArIGNhbS53aWR0aCAqIDAuNTtcbiAgICAgIGNvbnN0IGN1clkgPSBjYW0uc2Nyb2xsWSArIGNhbS5oZWlnaHQgKiAwLjU7XG4gICAgICBjb25zdCBsZXJwID0gMSAtIE1hdGguZXhwKC01LjUgKiBkdCk7XG4gICAgICBjYW0uY2VudGVyT24oY3VyWCArICh0YXJnZXRYIC0gY3VyWCkgKiBsZXJwLCBjdXJZICsgKHRhcmdldFkgLSBjdXJZKSAqIGxlcnApO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHYW1lb3ZlcjogZ2VudGx5IGFuaW1hdGUgZmx1aWQgJiBsaW5nZXJpbmcgc3BhcmtzIGluIGJhY2tncm91bmRcbiAgICAgIHRoaXMuc3RlcERlYnJpcyhkdCk7XG4gICAgICB0aGlzLnN0ZXBFZmZlY3RzKGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLmxhYlJlbmRlcmVyLnVwZGF0ZU1vdGVzKGR0LCB0aGlzLmJhbmRzLCBbdGhpcy5wbGF5ZXJdKTtcbiAgICB0aGlzLmxhYlJlbmRlcmVyLnJlbmRlcihcbiAgICAgIHRoaXMuc2ltVGltZSxcbiAgICAgIHRoaXMuYmFuZHMsXG4gICAgICBbdGhpcy5wbGF5ZXJdLFxuICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IHRoaXMucGxheWVyIDogbnVsbCxcbiAgICAgIHRoaXMuZGVicmlzLFxuICAgICAgdGhpcy5jbHVzdGVycyxcbiAgICAgIHRoaXMuc2hvY2t3YXZlcyxcbiAgICAgIHRoaXMuc3BhcmtzLFxuICAgICAgdGhpcy5jYWxsb3V0c1xuICAgICk7XG5cbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFRpdGxlRGVtbyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gU2hvd2Nhc2UgYWxsIDMgcHJvcHVsc2lvbiBzaGFwZXMgc3dpbW1pbmcgYWNyb3NzIHRoZSBmbHVpZCBjaGFtYmVyIG9uIHRoZSBsaXZlIHRpdGxlIHNjcmVlblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5kZW1vU3dpbW1lcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLmRlbW9Td2ltbWVyc1tpXTtcbiAgICAgIHMuYW5nbGUgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAwLjkgKyBpICogMi4xKSAqIDAuMjI7XG4gICAgICBzLnRocnVzdGluZyA9IHRydWU7XG4gICAgICBjb25zdCBmbHVpZCA9IHNhbXBsZUZsdWlkQXRYKHMueCwgdGhpcy5iYW5kcyk7XG4gICAgICBzdGVwUHJvcHVsc2lvblBoeXNpY3MocywgZmx1aWQsIGR0LCBmYWxzZSk7XG5cbiAgICAgIC8vIFdyYXAgc21vb3RobHkgYXJvdW5kIGNoYW1iZXIgZm9yIGNvbnRpbnVvdXMgZGVtb1xuICAgICAgaWYgKHMueCA+IFdPUkxEX1dJRFRIIC0gQ0hBTUJFUl9QQURESU5HIC0gNDApIHtcbiAgICAgICAgcy54ID0gQ0hBTUJFUl9QQURESU5HICsgNDA7XG4gICAgICAgIHMudHJhaWwgPSBbXTtcbiAgICAgIH1cbiAgICAgIHRoaXMucHVzaFRyYWlsKHMsIGR0KTtcbiAgICB9XG4gICAgdGhpcy5zdGVwRGVicmlzKGR0KTtcblxuICAgIC8vIEdlbnRsZSBwYW4gYWNyb3NzIHRoZSB2aXNjb3NpdHkgem9uZXMgb24gdGhlIHRpdGxlIHNjcmVlblxuICAgIGNvbnN0IHBhblggPSA1NDAgKyAoTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC4yMikgKiAwLjUgKyAwLjUpICogMTI0MDtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5jZW50ZXJPbihwYW5YLCBXT1JMRF9IRUlHSFQgKiAwLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUGxheWVyKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5wbGF5ZXI7XG4gICAgaWYgKHMuaW52dWxuVGltZXIgPiAwKSBzLmludnVsblRpbWVyID0gTWF0aC5tYXgoMCwgcy5pbnZ1bG5UaW1lciAtIGR0KTtcbiAgICBpZiAocy5zd2FwUmlwcGxlID4gMCkgcy5zd2FwUmlwcGxlID0gTWF0aC5tYXgoMCwgcy5zd2FwUmlwcGxlIC0gZHQgKiAyLjYpO1xuICAgIGlmIChzLnNjYWxsb3BMb2NrVGltZXIgPiAwKSBzLnNjYWxsb3BMb2NrVGltZXIgPSBNYXRoLm1heCgwLCBzLnNjYWxsb3BMb2NrVGltZXIgLSBkdCk7XG5cbiAgICAvLyBHYXRoZXIga2V5Ym9hcmQgKyBwb2ludGVyICsgaGFyZHdhcmUgZ2FtZXBhZCBzdGVlcmluZ1xuICAgIGxldCBpeCA9IDA7XG4gICAgbGV0IGl5ID0gMDtcbiAgICBsZXQgcHVsc2VCb29zdCA9IGZhbHNlO1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycyAmJiB0aGlzLmtleXMpIHtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLmEuaXNEb3duKSBpeCAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLmQuaXNEb3duKSBpeCArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzLncuaXNEb3duKSBpeSAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMucy5pc0Rvd24pIGl5ICs9IDE7XG4gICAgICBpZiAodGhpcy5rZXlzLnNwYWNlLmlzRG93bikgcHVsc2VCb29zdCA9IHRydWU7XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgZ3AgPSB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgaWYgKE1hdGguaHlwb3QoZ3AueCwgZ3AueSkgPiAwLjE4KSB7XG4gICAgICBpeCA9IGdwLng7XG4gICAgICBpeSA9IGdwLnk7XG4gICAgfVxuICAgIGlmIChncC5ib29zdCkgcHVsc2VCb29zdCA9IHRydWU7XG5cbiAgICAvLyBEaXJlY3QgcG9pbnRlci90b3VjaCBkcmFnLXRvLXN3aW1cbiAgICBpZiAodGhpcy5wb2ludGVyRG93biAmJiBNYXRoLmh5cG90KGl4LCBpeSkgPCAwLjA1KSB7XG4gICAgICBjb25zdCBwb2ludGVyID0gdGhpcy5pbnB1dC5hY3RpdmVQb2ludGVyO1xuICAgICAgY29uc3Qgd3AgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWCA9IHdwLng7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZFkgPSB3cC55O1xuICAgICAgY29uc3QgZHggPSB0aGlzLnBvaW50ZXJXb3JsZFggLSBzLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucG9pbnRlcldvcmxkWSAtIHMueTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZGlzdCA+IDE0KSB7XG4gICAgICAgIGl4ID0gZHggLyBkaXN0O1xuICAgICAgICBpeSA9IGR5IC8gZGlzdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBpbnB1dE1hZyA9IE1hdGguaHlwb3QoaXgsIGl5KTtcbiAgICBpZiAoaW5wdXRNYWcgPiAwLjA1KSB7XG4gICAgICBzLnRocnVzdGluZyA9IHRydWU7XG4gICAgICBjb25zdCB0YXJnZXRBbmdsZSA9IE1hdGguYXRhbjIoaXksIGl4KTtcbiAgICAgIGNvbnN0IHR1cm5SYXRlID0gcy5wcm9wdWxzaW9uID09PSAnd2hpcCcgPyAxMS41IDogcy5wcm9wdWxzaW9uID09PSAnY29ya3NjcmV3JyA/IDkuNSA6IDguNTtcbiAgICAgIGNvbnN0IGRpZmYgPSBQaGFzZXIuTWF0aC5BbmdsZS5XcmFwKHRhcmdldEFuZ2xlIC0gcy5hbmdsZSk7XG4gICAgICBzLmFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuV3JhcChzLmFuZ2xlICsgZGlmZiAqIE1hdGgubWluKDEsIHR1cm5SYXRlICogZHQpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcy50aHJ1c3RpbmcgPSBwdWxzZUJvb3N0O1xuICAgIH1cblxuICAgIGNvbnN0IGZsdWlkID0gc2FtcGxlRmx1aWRBdFgocy54LCB0aGlzLmJhbmRzKTtcbiAgICBjb25zdCByZXN1bHQgPSBzdGVwUHJvcHVsc2lvblBoeXNpY3MocywgZmx1aWQsIGR0LCBwdWxzZUJvb3N0KTtcblxuICAgIGlmIChyZXN1bHQuc3Ryb2tlVHJpZ2dlcmVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdHJva2Uocy5wcm9wdWxzaW9uKTtcbiAgICB9XG5cbiAgICBpZiAocmVzdWx0LnNjYWxsb3BMb2NrZWQgJiYgcy5zY2FsbG9wTG9ja1RpbWVyIDw9IDAuMDUpIHtcbiAgICAgIHMuc2NhbGxvcExvY2tUaW1lciA9IDEuNjtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dChzLngsIHMueSAtIDM2LCAnUkVDSVBST0NBTCBMT0NLOiBORVQgfjAnLCAnI2Y1Yjk0MicpO1xuICAgIH1cblxuICAgIC8vIERldGVjdCBjcm9zc2luZyB2aXNjb3NpdHkgem9uZSBib3VuZGFyaWVzICYgcmV3YXJkIHNtb290aCBjb2FzdGluZy9nbGlkaW5nXG4gICAgaWYgKGZsdWlkLnpvbmUuaWQgIT09IHRoaXMubGFzdFpvbmVJZCkge1xuICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KHMudngsIHMudnkpO1xuICAgICAgaWYgKCFzLnRocnVzdGluZyAmJiBzcGVlZCA+IDExMCkge1xuICAgICAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgICAgICB0aGlzLmFkZENhbGxvdXQocy54LCBzLnkgLSA0MiwgJ0xBTUlOQVIgR0xJREUgKzUwJywgJyM2ZWY3YjInKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYWRkQ2FsbG91dChzLngsIHMueSAtIDQyLCBgJHtmbHVpZC56b25lLm5hbWV9ICgke2ZsdWlkLnpvbmUucmVMYWJlbH0pYCwgZmx1aWQuem9uZS50aW50SGV4KTtcbiAgICAgIH1cbiAgICAgIHRoaXMubGFzdFpvbmVJZCA9IGZsdWlkLnpvbmUuaWQ7XG4gICAgfVxuXG4gICAgdGhpcy5wdXNoVHJhaWwocywgZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBib29zdDogYm9vbGVhbiB9IHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybiB7IHg6IDAsIHk6IDAsIGJvb3N0OiBmYWxzZSB9O1xuICAgIGxldCBwYWQ6IEdhbWVwYWQgfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBhZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChwYWRzW2ldKSB7XG4gICAgICAgIHBhZCA9IHBhZHNbaV07XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIXBhZCkgcmV0dXJuIHsgeDogMCwgeTogMCwgYm9vc3Q6IGZhbHNlIH07XG5cbiAgICBjb25zdCB4ID0gTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjE4ID8gcGFkLmF4ZXNbMF0gOiAwO1xuICAgIGNvbnN0IHkgPSBNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IDAuMTggPyBwYWQuYXhlc1sxXSA6IDA7XG4gICAgY29uc3QgYm9vc3QgPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzddPy5wcmVzc2VkKTtcblxuICAgIGNvbnN0IGxiID0gQm9vbGVhbihwYWQuYnV0dG9uc1s0XT8ucHJlc3NlZCk7XG4gICAgY29uc3QgcmIgPSBCb29sZWFuKHBhZC5idXR0b25zWzVdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBvcmRlcjogUHJvcHVsc2lvblR5cGVbXSA9IFsnc2NhbGxvcCcsICd3aGlwJywgJ2NvcmtzY3JldyddO1xuICAgIGlmICgobGIgfHwgcmIpICYmICF0aGlzLmxhc3RHYW1lcGFkU3dhcCkge1xuICAgICAgY29uc3QgaWR4ID0gb3JkZXIuaW5kZXhPZih0aGlzLnBsYXllci5wcm9wdWxzaW9uKTtcbiAgICAgIGNvbnN0IG5leHQgPSBvcmRlclsoaWR4ICsgKHJiID8gMSA6IC0xKSArIG9yZGVyLmxlbmd0aCkgJSBvcmRlci5sZW5ndGhdO1xuICAgICAgdGhpcy5zZXRQcm9wdWxzaW9uKG5leHQpO1xuICAgIH1cbiAgICB0aGlzLmxhc3RHYW1lcGFkU3dhcCA9IGxiIHx8IHJiO1xuXG4gICAgcmV0dXJuIHsgeCwgeSwgYm9vc3QgfTtcbiAgfVxuXG4gIHByaXZhdGUgcHVzaFRyYWlsKHM6IFN3aW1tZXJTdGF0ZSwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9yID1cbiAgICAgIHMucHJvcHVsc2lvbiA9PT0gJ2NvcmtzY3JldydcbiAgICAgICAgPyAweGY1Yjk0MlxuICAgICAgICA6IHMucHJvcHVsc2lvbiA9PT0gJ3doaXAnXG4gICAgICAgICAgPyAweDZlZjdiMlxuICAgICAgICAgIDogMHgzOGYyZTY7XG5cbiAgICBjb25zdCB0YWlsWCA9IHMueCAtIE1hdGguY29zKHMuYW5nbGUpICogMTQ7XG4gICAgY29uc3QgdGFpbFkgPSBzLnkgLSBNYXRoLnNpbihzLmFuZ2xlKSAqIDE0O1xuXG4gICAgaWYgKFxuICAgICAgcy50cmFpbC5sZW5ndGggPT09IDAgfHxcbiAgICAgIE1hdGguaHlwb3QodGFpbFggLSBzLnRyYWlsW3MudHJhaWwubGVuZ3RoIC0gMV0ueCwgdGFpbFkgLSBzLnRyYWlsW3MudHJhaWwubGVuZ3RoIC0gMV0ueSkgPiA3XG4gICAgKSB7XG4gICAgICBzLnRyYWlsLnB1c2goeyB4OiB0YWlsWCwgeTogdGFpbFksIGFscGhhOiAwLjksIGNvbG9yIH0pO1xuICAgICAgaWYgKHMudHJhaWwubGVuZ3RoID4gMjIpIHMudHJhaWwuc2hpZnQoKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gcy50cmFpbC5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgcy50cmFpbFtpXS5hbHBoYSAtPSBkdCAqIDEuNDU7XG4gICAgICBpZiAocy50cmFpbFtpXS5hbHBoYSA8PSAwKSB7XG4gICAgICAgIHMudHJhaWwuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcERlYnJpcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzKSB7XG4gICAgICBpZiAoIWQuYWxpdmUpIHtcbiAgICAgICAgaWYgKGQuZGlzc29sdmUgPCAxKSB7XG4gICAgICAgICAgZC5kaXNzb2x2ZSA9IE1hdGgubWluKDEsIGQuZGlzc29sdmUgKyBkdCAqIDIuNCk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHogPSBnZXRab25lQXRYKGQueCwgdGhpcy5iYW5kcyk7XG4gICAgICAvLyBHZW50bGUgbGFtaW5hciBkcmlmdCBzY2FsZWQgYnkgdmlzY29zaXR5XG4gICAgICBjb25zdCBkcmlmdFB1c2ggPSB6LnN0cmVhbVNwZWVkICogMC4xNDtcbiAgICAgIGQueCArPSAoZC52eCArIGRyaWZ0UHVzaCkgKiBkdDtcbiAgICAgIGQueSArPSBkLnZ5ICogZHQ7XG4gICAgICBkLmFuZ2xlICs9IGQuc3BpbiAqIGR0O1xuXG4gICAgICBpZiAoZC54ID4gV09STERfV0lEVEggLSBDSEFNQkVSX1BBRERJTkcgLSBkLnJhZGl1cykge1xuICAgICAgICBkLnggPSBDSEFNQkVSX1BBRERJTkcgKyBkLnJhZGl1cyArIDEwO1xuICAgICAgfSBlbHNlIGlmIChkLnggPCBDSEFNQkVSX1BBRERJTkcgKyBkLnJhZGl1cykge1xuICAgICAgICBkLnggPSBDSEFNQkVSX1BBRERJTkcgKyBkLnJhZGl1cztcbiAgICAgICAgZC52eCA9IE1hdGguYWJzKGQudngpO1xuICAgICAgfVxuXG4gICAgICBpZiAoZC55IDwgQ0hBTUJFUl9QQURESU5HICsgZC5yYWRpdXMpIHtcbiAgICAgICAgZC55ID0gQ0hBTUJFUl9QQURESU5HICsgZC5yYWRpdXM7XG4gICAgICAgIGQudnkgPSBNYXRoLmFicyhkLnZ5KTtcbiAgICAgIH0gZWxzZSBpZiAoZC55ID4gV09STERfSEVJR0hUIC0gQ0hBTUJFUl9QQURESU5HIC0gZC5yYWRpdXMpIHtcbiAgICAgICAgZC55ID0gV09STERfSEVJR0hUIC0gQ0hBTUJFUl9QQURESU5HIC0gZC5yYWRpdXM7XG4gICAgICAgIGQudnkgPSAtTWF0aC5hYnMoZC52eSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMuc2hvY2t3YXZlc1tpXTtcbiAgICAgIHIucmFkaXVzICs9IChyLm1heFJhZGl1cyAtIHIucmFkaXVzKSAqIE1hdGgubWluKDEsIGR0ICogNi41KSArIDkwICogZHQ7XG4gICAgICByLmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHIucmFkaXVzIC8gci5tYXhSYWRpdXMpO1xuICAgICAgaWYgKHIucmFkaXVzID49IHIubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgc3AueCArPSBzcC52eCAqIGR0O1xuICAgICAgc3AueSArPSBzcC52eSAqIGR0O1xuICAgICAgc3AudnggKj0gTWF0aC5leHAoLTMuMiAqIGR0KTtcbiAgICAgIHNwLnZ5ICo9IE1hdGguZXhwKC0zLjIgKiBkdCk7XG4gICAgICBzcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHNwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNhbGxvdXRzW2ldO1xuICAgICAgYy55ICs9IGMudnkgKiBkdDtcbiAgICAgIGMubGlmZSAtPSBkdDtcbiAgICAgIGlmIChjLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmNhbGxvdXRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQ2x1c3RlckNvbGxpc2lvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMucGxheWVyO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNsdXN0ZXJzKSB7XG4gICAgICBpZiAoYy5jb2xsZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3Qocy54IC0gYy54LCBzLnkgLSBjLnkpO1xuICAgICAgaWYgKGRpc3QgPCBjLnJhZGl1cyArIDIyKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNoZW1pY2FsUmVhY3Rpb24oYyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ2hlbWljYWxSZWFjdGlvbihjbHVzdGVyOiBUYXJnZXRDbHVzdGVyKTogdm9pZCB7XG4gICAgY2x1c3Rlci5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgIHRoaXMuY2F0YWx5c3RzVG90YWwgKz0gMTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlCdXJzdCgpO1xuXG4gICAgLy8gRXhwYW5kaW5nIGx1bWlub3VzIGNoZW1pY2FsIHJlYWN0aW9uIHNob2Nrd2F2ZVxuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgIHg6IGNsdXN0ZXIueCxcbiAgICAgIHk6IGNsdXN0ZXIueSxcbiAgICAgIHJhZGl1czogMTYsXG4gICAgICBtYXhSYWRpdXM6IGNsdXN0ZXIuYmxhc3RSYWRpdXMsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGNvbG9yOiAweDhkZmY5YSxcbiAgICB9KTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICB4OiBjbHVzdGVyLngsXG4gICAgICB5OiBjbHVzdGVyLnksXG4gICAgICByYWRpdXM6IDgsXG4gICAgICBtYXhSYWRpdXM6IGNsdXN0ZXIuYmxhc3RSYWRpdXMgKiAwLjcsXG4gICAgICBhbHBoYTogMC45LFxuICAgICAgY29sb3I6IDB4ZjVmZjhjLFxuICAgIH0pO1xuXG4gICAgLy8gRWZmZXJ2ZXNjZW50IHJlYWN0aW9uIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gMjgpICogTWF0aC5QSSAqIDIgKyBNYXRoLnJhbmRvbSgpICogMC4yNTtcbiAgICAgIGNvbnN0IHNwZCA9IDgwICsgTWF0aC5yYW5kb20oKSAqIDIxMDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiBjbHVzdGVyLngsXG4gICAgICAgIHk6IGNsdXN0ZXIueSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgbWF4TGlmZTogMS4wLFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gMHg3ZWZmOTYgOiAweGY1ZmY4YyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENsZWFyIGFsbCBuZWFyYnkgZmxvYXRpbmcgZGVicmlzIHBhcnRpY2xlcyB3aXRoaW4gYmxhc3RSYWRpdXNcbiAgICBsZXQgY2xlYXJlZCA9IDA7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzKSB7XG4gICAgICBpZiAoIWQuYWxpdmUpIGNvbnRpbnVlO1xuICAgICAgaWYgKE1hdGguaHlwb3QoZC54IC0gY2x1c3Rlci54LCBkLnkgLSBjbHVzdGVyLnkpIDw9IGNsdXN0ZXIuYmxhc3RSYWRpdXMpIHtcbiAgICAgICAgZC5hbGl2ZSA9IGZhbHNlO1xuICAgICAgICBkLmRpc3NvbHZlID0gMC4wNTtcbiAgICAgICAgY2xlYXJlZCArPSAxO1xuICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8IDU7IGsrKykge1xuICAgICAgICAgIGNvbnN0IGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgICAgICB4OiBkLngsXG4gICAgICAgICAgICB5OiBkLnksXG4gICAgICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiA5MCxcbiAgICAgICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIDkwLFxuICAgICAgICAgICAgbGlmZTogMC40LFxuICAgICAgICAgICAgbWF4TGlmZTogMC40LFxuICAgICAgICAgICAgc2l6ZTogMi44LFxuICAgICAgICAgICAgY29sb3I6IDB4MzhmMmU2LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgYmFzZVB0cyA9IDIwMDtcbiAgICBjb25zdCBjbGVhclB0cyA9IGNsZWFyZWQgKiAzNTtcbiAgICB0aGlzLnNjb3JlICs9IGJhc2VQdHMgKyBjbGVhclB0cztcbiAgICB0aGlzLnBsYXllci5pbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMucGxheWVyLmludGVncml0eSArIDEyKTtcblxuICAgIGNvbnN0IG1zZyA9XG4gICAgICBjbGVhcmVkID4gMFxuICAgICAgICA/IGBDQVRBTFlTVCBCVVJTVCArJHtiYXNlUHRzICsgY2xlYXJQdHN9ICgke2NsZWFyZWR9IERFQlJJUyBDTEVBUkVEKWBcbiAgICAgICAgOiBgQ0FUQUxZU1QgQlVSU1QgKyR7YmFzZVB0c31gO1xuICAgIHRoaXMuYWRkQ2FsbG91dChjbHVzdGVyLngsIGNsdXN0ZXIueSAtIDI2LCBtc2csICcjOWJmZjhmJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTQwLCAwLjAwNCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG5cbiAgICAvLyBDaGVjayBzdGFnZSBjb21wbGV0aW9uXG4gICAgY29uc3QgcmVtYWluaW5nID0gdGhpcy5jbHVzdGVycy5maWx0ZXIoKGNsKSA9PiAhY2wuY29sbGVjdGVkKS5sZW5ndGg7XG4gICAgaWYgKHJlbWFpbmluZyA9PT0gMCAmJiB0aGlzLnN0YWdlQ2xlYXJEZWxheSA8PSAwKSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDMwMDtcbiAgICAgIHRoaXMuc3RhZ2VDbGVhckRlbGF5ID0gMS4zNTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN0YWdlQ2xlYXIoKTtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dCh0aGlzLnBsYXllci54LCB0aGlzLnBsYXllci55IC0gNTQsIGBTVEFHRSAke3RoaXMuc3RhZ2V9IENMRUFSRUQhICszMDBgLCAnI2ZmZDI2OScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tEZWJyaXNDb2xsaXNpb25zKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnBsYXllcjtcbiAgICBpZiAocy5pbnZ1bG5UaW1lciA+IDApIHJldHVybjtcblxuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRlYnJpcykge1xuICAgICAgaWYgKCFkLmFsaXZlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR4ID0gcy54IC0gZC54O1xuICAgICAgY29uc3QgZHkgPSBzLnkgLSBkLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3QgbWluRGlzdCA9IGQucmFkaXVzICsgMTc7XG4gICAgICBpZiAoZGlzdCA8IG1pbkRpc3QgJiYgZGlzdCA+IDAuMDAxKSB7XG4gICAgICAgIGNvbnN0IG54ID0gZHggLyBkaXN0O1xuICAgICAgICBjb25zdCBueSA9IGR5IC8gZGlzdDtcblxuICAgICAgICAvLyBTZXBhcmF0ZSAmIGRhbXBlbiBtb21lbnR1bVxuICAgICAgICBzLnggPSBkLnggKyBueCAqIChtaW5EaXN0ICsgMik7XG4gICAgICAgIHMueSA9IGQueSArIG55ICogKG1pbkRpc3QgKyAyKTtcbiAgICAgICAgcy52eCA9IG54ICogMTM1O1xuICAgICAgICBzLnZ5ID0gbnkgKiAxMzU7XG4gICAgICAgIGQudnggLT0gbnggKiAzMjtcbiAgICAgICAgZC52eSAtPSBueSAqIDMyO1xuXG4gICAgICAgIHMuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgcy5pbnRlZ3JpdHkgLSAyMCk7XG4gICAgICAgIHMuaW52dWxuVGltZXIgPSAwLjg1O1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlEZWJyaXNIaXQoKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTIwLCAwLjAwNSk7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuICAgICAgICB0aGlzLmFkZENhbGxvdXQocy54LCBzLnkgLSAyOCwgJ0RFQlJJUyBJTVBBQ1QgLTIwJScsICcjZmY4NTdhJyk7XG5cbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgICAgIHg6IChzLnggKyBkLngpICogMC41LFxuICAgICAgICAgICAgeTogKHMueSArIGQueSkgKiAwLjUsXG4gICAgICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiAxMTAsXG4gICAgICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiAxMTAsXG4gICAgICAgICAgICBsaWZlOiAwLjM1LFxuICAgICAgICAgICAgbWF4TGlmZTogMC4zNSxcbiAgICAgICAgICAgIHNpemU6IDIuNixcbiAgICAgICAgICAgIGNvbG9yOiAweGZmODU3YSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzLmludGVncml0eSA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICAgIHRoaXMucG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlHYW1lT3ZlcigpO1xuICAgICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWRkQ2FsbG91dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgbGV0IGFkanVzdGVkWSA9IHk7XG4gICAgZm9yIChjb25zdCBleGlzdGluZyBvZiB0aGlzLmNhbGxvdXRzKSB7XG4gICAgICBpZiAoTWF0aC5hYnMoZXhpc3RpbmcueCAtIHgpIDwgMTIwICYmIE1hdGguYWJzKGV4aXN0aW5nLnkgLSBhZGp1c3RlZFkpIDwgMjQpIHtcbiAgICAgICAgYWRqdXN0ZWRZID0gZXhpc3RpbmcueSAtIDI0O1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHk6IGFkanVzdGVkWSxcbiAgICAgIHZ5OiAtMzQsXG4gICAgICB0ZXh0LFxuICAgICAgY29sb3IsXG4gICAgICBsaWZlOiAxLjM1LFxuICAgICAgbWF4TGlmZTogMS4zNSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBmbHVpZCA9IHNhbXBsZUZsdWlkQXRYKHRoaXMucGxheWVyLngsIHRoaXMuYmFuZHMpO1xuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdCh0aGlzLnBsYXllci52eCwgdGhpcy5wbGF5ZXIudnkpO1xuICAgIGNvbnN0IGNvbGxlY3RlZCA9IHRoaXMuY2x1c3RlcnMuZmlsdGVyKChjKSA9PiBjLmNvbGxlY3RlZCkubGVuZ3RoO1xuXG4gICAgdGhpcy5odWQudXBkYXRlKHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHN0YWdlOiB0aGlzLnN0YWdlLFxuICAgICAgc3RhZ2VOYW1lOiB0aGlzLnN0YWdlTmFtZSxcbiAgICAgIGNsdXN0ZXJzQ29sbGVjdGVkOiBjb2xsZWN0ZWQsXG4gICAgICBjbHVzdGVyc1RvdGFsOiB0aGlzLmNsdXN0ZXJzLmxlbmd0aCxcbiAgICAgIGNhdGFseXN0c1RvdGFsOiB0aGlzLmNhdGFseXN0c1RvdGFsLFxuICAgICAgaW50ZWdyaXR5OiB0aGlzLnBsYXllci5pbnRlZ3JpdHksXG4gICAgICBwcm9wdWxzaW9uOiB0aGlzLnBsYXllci5wcm9wdWxzaW9uLFxuICAgICAgem9uZUlkOiBmbHVpZC56b25lLmlkLFxuICAgICAgem9uZU5hbWU6IGZsdWlkLnpvbmUubmFtZSxcbiAgICAgIHpvbmVUaW50SGV4OiBmbHVpZC56b25lLnRpbnRIZXgsXG4gICAgICByZUxhYmVsOiBmbHVpZC56b25lLnJlTGFiZWwsXG4gICAgICBzcGVlZE1pY3JvbnM6IHNwZWVkICogMC42NSxcbiAgICAgIHNwZWVkUmF0aW86IE1hdGgubWluKDEsIHNwZWVkIC8gMzQwKSxcbiAgICAgIHBoeXNpY3NOb3RlOiBnZXRQaHlzaWNzTm90ZSh0aGlzLnBsYXllci5wcm9wdWxzaW9uLCBmbHVpZC56b25lLmlkKSxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBmbHVpZCA9IHNhbXBsZUZsdWlkQXRYKHRoaXMucGxheWVyLngsIHRoaXMuYmFuZHMpO1xuICAgIGNvbnN0IHJlbWFpbmluZyA9IHRoaXMuY2x1c3RlcnMuZmlsdGVyKChjKSA9PiAhYy5jb2xsZWN0ZWQpLmxlbmd0aDtcbiAgICBjb25zdCBhbGl2ZURlYnJpcyA9IHRoaXMuZGVicmlzLmZpbHRlcigoZCkgPT4gZC5hbGl2ZSkubGVuZ3RoO1xuXG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBzY29yZTogTWF0aC5mbG9vcih0aGlzLnNjb3JlKSxcbiAgICAgICAgbGl2ZXM6IE1hdGguY2VpbCh0aGlzLnBsYXllci5pbnRlZ3JpdHkgLyAyMCksXG4gICAgICAgIHN0YWdlOiB0aGlzLnN0YWdlLFxuICAgICAgICBwcm9wdWxzaW9uOiB0aGlzLnBsYXllci5wcm9wdWxzaW9uLFxuICAgICAgICB6b25lOiBmbHVpZC56b25lLmlkLFxuICAgICAgICByZXlub2xkczogZmx1aWQucmV5bm9sZHMsXG4gICAgICAgIGNsdXN0ZXJzUmVtYWluaW5nOiByZW1haW5pbmcsXG4gICAgICAgIGRlYnJpc0NvdW50OiBhbGl2ZURlYnJpcyxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnBsYXllci54KSxcbiAgICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyLnkpLFxuICAgICAgICAgIHZ4OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyLnZ4KSxcbiAgICAgICAgICB2eTogTWF0aC5yb3VuZCh0aGlzLnBsYXllci52eSksXG4gICAgICAgICAgaW50ZWdyaXR5OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyLmludGVncml0eSksXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB0aGlzLnNpbShzZWNvbmRzKSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzZXRQcm9wdWxzaW9uOiAodHlwZTogUHJvcHVsc2lvblR5cGUpID0+IHRoaXMuc2V0UHJvcHVsc2lvbih0eXBlKSxcbiAgICAgIHN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICB9O1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFByb3B1bHNpb25UeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC40MixcbiAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdtaWNyb25fcHJvcHVsc2lvbl9sYWJfbXV0ZWQnLFxuICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNjUsXG4gIH0pO1xuXG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vbGFiX2FtYmllbnQubXAzJyxcbiAgICAgIHN3YXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N3YXAud2F2JyxcbiAgICAgIHNjYWxsb3A6ICdhc3NldHMvYXVkaW8vc2Z4X3NjYWxsb3Aud2F2JyxcbiAgICAgIHdoaXA6ICdhc3NldHMvYXVkaW8vc2Z4X3doaXAud2F2JyxcbiAgICAgIGNvcmtzY3JldzogJ2Fzc2V0cy9hdWRpby9zZnhfY29ya3NjcmV3LndhdicsXG4gICAgICBidXJzdDogJ2Fzc2V0cy9hdWRpby9zZnhfYnVyc3Qud2F2JyxcbiAgICAgIGRlYnJpczogJ2Fzc2V0cy9hdWRpby9zZnhfZGVicmlzLndhdicsXG4gICAgICBzdGFnZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhZ2Uud2F2JyxcbiAgICAgIGdhbWVvdmVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9nYW1lb3Zlci53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNDIsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlTd2FwKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3dhcCcsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5U3Ryb2tlKHR5cGU6IFByb3B1bHNpb25UeXBlKTogdm9pZCB7XG4gICAgaWYgKHR5cGUgPT09ICdzY2FsbG9wJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzY2FsbG9wJywgeyB2b2x1bWU6IDAuNDIsIGppdHRlcjogMC4wNywgbWluR2FwTXM6IDE4MCB9KTtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICd3aGlwJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3aGlwJywgeyB2b2x1bWU6IDAuMzQsIGppdHRlcjogMC4wOCwgbWluR2FwTXM6IDIxMCB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjb3Jrc2NyZXcnLCB7IHZvbHVtZTogMC4zNiwgaml0dGVyOiAwLjA0LCBtaW5HYXBNczogMjIwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlCdXJzdCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2J1cnN0JywgeyB2b2x1bWU6IDAuOCwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcGxheURlYnJpc0hpdCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2RlYnJpcycsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiAxNDAgfSk7XG4gIH1cblxuICBwbGF5U3RhZ2VDbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0YWdlJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gIH1cblxuICBwbGF5R2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdnYW1lb3ZlcicsIHsgdm9sdW1lOiAwLjcgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgSHVkU25hcHNob3QsIFByb3B1bHNpb25UeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmV0cnk6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0RW5naW5lOiAoZW5naW5lOiBQcm9wdWxzaW9uVHlwZSkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiSHVkIHtcbiAgcHJpdmF0ZSBodWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhZ2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdGFnZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsdXN0ZXJzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNsdXN0ZXJzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnRlZ3JpdHlGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1pbnRlZ3JpdHktZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGludGVncml0eVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWludGVncml0eS10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB6b25lTmFtZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC16b25lLW5hbWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB6b25lRG90RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXpvbmUtZG90JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2ZWxGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC12ZWwtZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZlbFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXZlbC10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGh5c2ljc05vdGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaHlzaWNzLW5vdGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cm9sSGludEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2wtaGludCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZ29TY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29TdGFnZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXN0YWdlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29DYXRhbHlzdHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1jYXRhbHlzdHMnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHNvdW5kT25JY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ljb24tc291bmQtb24nKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzb3VuZE9mZkljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaWNvbi1zb3VuZC1vZmYnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmdpbmVCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW107XG5cbiAgcHJpdmF0ZSBiYW5uZXJUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFNjcmVlbiA9ICcnO1xuICBwcml2YXRlIGxhc3RFbmdpbmUgPSAnJztcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5lbmdpbmVCdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmVuZ2luZS1idG4nKSk7XG5cbiAgICBjb25zdCBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKTtcbiAgICBjb25zdCBidG5SZXRyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV0cnknKTtcbiAgICBjb25zdCBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJyk7XG5cbiAgICBidG5TdGFydD8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgb3ZlcmxheSBjYXJkIGJhY2tkcm9wIHRvIHN0YXJ0IGNsZWFubHlcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGJ0blJldHJ5Py5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXRyeSgpO1xuICAgIH0pO1xuXG4gICAgYnRuTXV0ZT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5lbmdpbmVCdXR0b25zKSB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICBjb25zdCBlbmdpbmUgPSBidG4uZGF0YXNldC5lbmdpbmUgYXMgUHJvcHVsc2lvblR5cGUgfCB1bmRlZmluZWQ7XG4gICAgICAgIGlmIChlbmdpbmUpIHtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdEVuZ2luZShlbmdpbmUpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBEZXZpY2UtYXdhcmUgY29udHJvbCBwcm9tcHRcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UgJiYgdGhpcy5jb250cm9sSGludEVsKSB7XG4gICAgICB0aGlzLmNvbnRyb2xIaW50RWwudGV4dENvbnRlbnQgPSAnRHJhZyBmbHVpZCB0byBzdGVlciAmIHN3aW0gXHUyMDIyIFRhcCBlbmdpbmUgZG9jayB0byBzd2FwJztcbiAgICB9XG4gIH1cblxuICBzaG93U3RhZ2VCYW5uZXIoc3RhZ2U6IG51bWJlciwgbmFtZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUJhbm5lci50ZXh0Q29udGVudCA9IGBTVEFHRSAke3N0YWdlfSBcdTIwMTQgJHtuYW1lfWA7XG4gICAgdGhpcy5zdGFnZUJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMuYmFubmVyVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5iYW5uZXJUaW1lcik7XG4gICAgfVxuICAgIHRoaXMuYmFubmVyVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnN0YWdlQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSBudWxsO1xuICAgIH0sIDI0MDApO1xuICB9XG5cbiAgdXBkYXRlKHNuYXA6IEh1ZFNuYXBzaG90KTogdm9pZCB7XG4gICAgaWYgKHNuYXAuc2NyZWVuICE9PSB0aGlzLmxhc3RTY3JlZW4pIHtcbiAgICAgIHRoaXMubGFzdFNjcmVlbiA9IHNuYXAuc2NyZWVuO1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmdvU2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLmZsb29yKHNuYXAuc2NvcmUpKTtcbiAgICAgIHRoaXMuZ29TdGFnZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc3RhZ2UpO1xuICAgICAgdGhpcy5nb0NhdGFseXN0c0VsLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuY2F0YWx5c3RzVG90YWwpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICB0aGlzLnN0YWdlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zdGFnZSkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICB0aGlzLmNsdXN0ZXJzRWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLmNsdXN0ZXJzQ29sbGVjdGVkfSAvICR7c25hcC5jbHVzdGVyc1RvdGFsfWA7XG4gICAgdGhpcy5zY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3Ioc25hcC5zY29yZSkpO1xuXG4gICAgY29uc3QgaW50ZWcgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc25hcC5pbnRlZ3JpdHkpKSk7XG4gICAgdGhpcy5pbnRlZ3JpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7aW50ZWd9JWA7XG4gICAgdGhpcy5pbnRlZ3JpdHlGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2xvdycsIGludGVnIDw9IDM1KTtcbiAgICB0aGlzLmludGVncml0eVRleHQudGV4dENvbnRlbnQgPSBgJHtpbnRlZ30lYDtcblxuICAgIHRoaXMuem9uZU5hbWVFbC50ZXh0Q29udGVudCA9IHNuYXAuem9uZU5hbWU7XG4gICAgdGhpcy56b25lTmFtZUVsLnN0eWxlLmNvbG9yID0gc25hcC56b25lVGludEhleDtcbiAgICB0aGlzLnpvbmVEb3RFbC5zdHlsZS5iYWNrZ3JvdW5kID0gc25hcC56b25lVGludEhleDtcbiAgICB0aGlzLnpvbmVEb3RFbC5zdHlsZS5jb2xvciA9IHNuYXAuem9uZVRpbnRIZXg7XG4gICAgdGhpcy5yZUVsLnRleHRDb250ZW50ID0gc25hcC5yZUxhYmVsO1xuXG4gICAgdGhpcy52ZWxGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChNYXRoLm1pbigxLCBzbmFwLnNwZWVkUmF0aW8pICogMTAwKX0lYDtcbiAgICB0aGlzLnZlbFRleHQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHNuYXAuc3BlZWRNaWNyb25zKX0gXHUwM0JDbS9zYDtcblxuICAgIGlmICh0aGlzLnBoeXNpY3NOb3RlRWwudGV4dENvbnRlbnQgIT09IHNuYXAucGh5c2ljc05vdGUpIHtcbiAgICAgIHRoaXMucGh5c2ljc05vdGVFbC50ZXh0Q29udGVudCA9IHNuYXAucGh5c2ljc05vdGU7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAucHJvcHVsc2lvbiAhPT0gdGhpcy5sYXN0RW5naW5lKSB7XG4gICAgICB0aGlzLmxhc3RFbmdpbmUgPSBzbmFwLnByb3B1bHNpb247XG4gICAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmVuZ2luZUJ1dHRvbnMpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0LmVuZ2luZSA9PT0gc25hcC5wcm9wdWxzaW9uKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNvdW5kT25JY29uLmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCBzbmFwLm11dGVkKTtcbiAgICB0aGlzLnNvdW5kT2ZmSWNvbi5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIXNuYXAubXV0ZWQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBEZWJyaXNQYXJ0aWNsZSxcbiAgRmx1aWRab25lRGVmLFxuICBGbHVpZFpvbmVJZCxcbiAgUHJvcHVsc2lvblR5cGUsXG4gIFN3aW1tZXJTdGF0ZSxcbiAgVGFyZ2V0Q2x1c3RlcixcbiAgWm9uZUJhbmQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMjQwMDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSA5MDA7XG5leHBvcnQgY29uc3QgQ0hBTUJFUl9QQURESU5HID0gNTI7XG5cbmV4cG9ydCBjb25zdCBGTFVJRF9aT05FUzogUmVjb3JkPEZsdWlkWm9uZUlkLCBGbHVpZFpvbmVEZWY+ID0ge1xuICB3YXRlcjoge1xuICAgIGlkOiAnd2F0ZXInLFxuICAgIG5hbWU6ICdUSElOIFdBVEVSJyxcbiAgICByZXlub2xkczogMTAwLFxuICAgIHJlTGFiZWw6ICdSZSA9IDEwMCcsXG4gICAgZHJhZ0NvZWZmOiAxLjE1LFxuICAgIGluZXJ0aWFGYWN0b3I6IDAuOTYsXG4gICAgc3RyZWFtU3BlZWQ6IDg4LFxuICAgIHN0cmVhbURlbnNpdHk6IDEuMCxcbiAgICBiZ0NvbG9yOiAweDA1MjUzMSxcbiAgICB0aW50SGV4OiAnIzM4ZjJlNicsXG4gICAgbGluZUNvbG9yOiAweDM4ZjJlNixcbiAgICBhY2NlbnRDb2xvcjogMHg2MmZmZjUsXG4gIH0sXG4gIGdseWNlcm9sOiB7XG4gICAgaWQ6ICdnbHljZXJvbCcsXG4gICAgbmFtZTogJ0dMWUNFUk9MJyxcbiAgICByZXlub2xkczogMS4wLFxuICAgIHJlTGFiZWw6ICdSZSA9IDEuMCcsXG4gICAgZHJhZ0NvZWZmOiA1LjIsXG4gICAgaW5lcnRpYUZhY3RvcjogMC40NSxcbiAgICBzdHJlYW1TcGVlZDogNDIsXG4gICAgc3RyZWFtRGVuc2l0eTogMS4zNSxcbiAgICBiZ0NvbG9yOiAweDA3MmUyYixcbiAgICB0aW50SGV4OiAnIzZlZjdiMicsXG4gICAgbGluZUNvbG9yOiAweDRkZTZhOCxcbiAgICBhY2NlbnRDb2xvcjogMHg4ZGZmY2EsXG4gIH0sXG4gIGhvbmV5OiB7XG4gICAgaWQ6ICdob25leScsXG4gICAgbmFtZTogJ0NPTEQgSE9ORVknLFxuICAgIHJleW5vbGRzOiAwLjAwMSxcbiAgICByZUxhYmVsOiAnUmUgPSAxMFx1MjA3Qlx1MDBCMycsXG4gICAgZHJhZ0NvZWZmOiAxNy41LFxuICAgIGluZXJ0aWFGYWN0b3I6IDAuMDMsXG4gICAgc3RyZWFtU3BlZWQ6IDE0LFxuICAgIHN0cmVhbURlbnNpdHk6IDEuOCxcbiAgICBiZ0NvbG9yOiAweDFkMmMxZSxcbiAgICB0aW50SGV4OiAnI2Y1Yjk0MicsXG4gICAgbGluZUNvbG9yOiAweGQ5YTg0MSxcbiAgICBhY2NlbnRDb2xvcjogMHhmZmQyNjksXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFN0YWdlQ29uZmlnIHtcbiAgc3RhZ2U6IG51bWJlcjtcbiAgbmFtZTogc3RyaW5nO1xuICBiYW5kczogWm9uZUJhbmRbXTtcbiAgc3Bhd25YOiBudW1iZXI7XG4gIHNwYXduWTogbnVtYmVyO1xuICBjbHVzdGVyczogVGFyZ2V0Q2x1c3RlcltdO1xuICBkZWJyaXM6IERlYnJpc1BhcnRpY2xlW107XG59XG5cbmNvbnN0IFNUQUdFX05BTUVTID0gW1xuICAnTEFNSU5BUiBDQUxJQlJBVElPTicsXG4gICdTVE9LRVMgQk9VTkRBUlkgVFJJQUwnLFxuICAnVklTQ09TSVRZIEdBVU5UTEVUJyxcbiAgJ0hFTElDQUwgU0hFQVIgQ0hBTUJFUicsXG4gICdDQVRBTFlTVCBDQVNDQURFJyxcbiAgJ01PTEFTU0VTIExBQllSSU5USCcsXG5dO1xuXG5mdW5jdGlvbiBzZWVkZWRSYW5kb20oc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IHMgPSBzZWVkICUgMjE0NzQ4MzY0NztcbiAgaWYgKHMgPD0gMCkgcyArPSAyMTQ3NDgzNjQ2O1xuICByZXR1cm4gKCkgPT4ge1xuICAgIHMgPSAocyAqIDE2ODA3KSAlIDIxNDc0ODM2NDc7XG4gICAgcmV0dXJuIChzIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRTdGFnZShzdGFnZU51bTogbnVtYmVyKTogU3RhZ2VDb25maWcge1xuICBjb25zdCBybmcgPSBzZWVkZWRSYW5kb20oc3RhZ2VOdW0gKiA3OTE5ICsgMTMzNyk7XG4gIGNvbnN0IG5hbWUgPSBTVEFHRV9OQU1FU1soc3RhZ2VOdW0gLSAxKSAlIFNUQUdFX05BTUVTLmxlbmd0aF07XG5cbiAgLy8gQ29uc3RydWN0IGZsdWlkIHpvbmUgYmFuZHMgYWNyb3NzIHRoZSAyNDAwcHggY2hhbWJlclxuICBsZXQgYmFuZHM6IFpvbmVCYW5kW107XG4gIGlmIChzdGFnZU51bSA9PT0gMSkge1xuICAgIC8vIENsYXNzaWMgaW50cm9kdWN0b3J5IHByb2dyZXNzaW9uOiBXYXRlciAtPiBHbHljZXJvbCAtPiBDb2xkIEhvbmV5XG4gICAgYmFuZHMgPSBbXG4gICAgICB7IHhTdGFydDogMCwgeEVuZDogODIwLCB6b25lOiBGTFVJRF9aT05FUy53YXRlciB9LFxuICAgICAgeyB4U3RhcnQ6IDgyMCwgeEVuZDogMTU2MCwgem9uZTogRkxVSURfWk9ORVMuZ2x5Y2Vyb2wgfSxcbiAgICAgIHsgeFN0YXJ0OiAxNTYwLCB4RW5kOiBXT1JMRF9XSURUSCwgem9uZTogRkxVSURfWk9ORVMuaG9uZXkgfSxcbiAgICBdO1xuICB9IGVsc2UgaWYgKHN0YWdlTnVtICUgMyA9PT0gMikge1xuICAgIC8vIEFsdGVybmF0aW5nIGhpZ2gvbG93IHZpc2Nvc2l0eSBnYXRlcyB0byByZXdhcmQgY29hc3RpbmcgJiByYXBpZCBzaGFwZSBzd2Fwc1xuICAgIGJhbmRzID0gW1xuICAgICAgeyB4U3RhcnQ6IDAsIHhFbmQ6IDU2MCwgem9uZTogRkxVSURfWk9ORVMud2F0ZXIgfSxcbiAgICAgIHsgeFN0YXJ0OiA1NjAsIHhFbmQ6IDExODAsIHpvbmU6IEZMVUlEX1pPTkVTLmhvbmV5IH0sXG4gICAgICB7IHhTdGFydDogMTE4MCwgeEVuZDogMTc0MCwgem9uZTogRkxVSURfWk9ORVMud2F0ZXIgfSxcbiAgICAgIHsgeFN0YXJ0OiAxNzQwLCB4RW5kOiBXT1JMRF9XSURUSCwgem9uZTogRkxVSURfWk9ORVMuaG9uZXkgfSxcbiAgICBdO1xuICB9IGVsc2UgaWYgKHN0YWdlTnVtICUgMyA9PT0gMCkge1xuICAgIC8vIFN0YXJ0cyBpbiBHbHljZXJvbCwgcGx1bmdlcyBpbnRvIGRlZXAgSG9uZXksIGV4aXRzIGludG8gV2F0ZXJcbiAgICBiYW5kcyA9IFtcbiAgICAgIHsgeFN0YXJ0OiAwLCB4RW5kOiA2MDAsIHpvbmU6IEZMVUlEX1pPTkVTLmdseWNlcm9sIH0sXG4gICAgICB7IHhTdGFydDogNjAwLCB4RW5kOiAxNDUwLCB6b25lOiBGTFVJRF9aT05FUy5ob25leSB9LFxuICAgICAgeyB4U3RhcnQ6IDE0NTAsIHhFbmQ6IDE5NTAsIHpvbmU6IEZMVUlEX1pPTkVTLmdseWNlcm9sIH0sXG4gICAgICB7IHhTdGFydDogMTk1MCwgeEVuZDogV09STERfV0lEVEgsIHpvbmU6IEZMVUlEX1pPTkVTLndhdGVyIH0sXG4gICAgXTtcbiAgfSBlbHNlIHtcbiAgICBiYW5kcyA9IFtcbiAgICAgIHsgeFN0YXJ0OiAwLCB4RW5kOiA1MjAsIHpvbmU6IEZMVUlEX1pPTkVTLndhdGVyIH0sXG4gICAgICB7IHhTdGFydDogNTIwLCB4RW5kOiAxMDQwLCB6b25lOiBGTFVJRF9aT05FUy5nbHljZXJvbCB9LFxuICAgICAgeyB4U3RhcnQ6IDEwNDAsIHhFbmQ6IDE3ODAsIHpvbmU6IEZMVUlEX1pPTkVTLmhvbmV5IH0sXG4gICAgICB7IHhTdGFydDogMTc4MCwgeEVuZDogV09STERfV0lEVEgsIHpvbmU6IEZMVUlEX1pPTkVTLmdseWNlcm9sIH0sXG4gICAgXTtcbiAgfVxuXG4gIGNvbnN0IHNwYXduWCA9IDE2NTtcbiAgY29uc3Qgc3Bhd25ZID0gV09STERfSEVJR0hUICogMC41O1xuXG4gIC8vIFRhcmdldCBjYXRhbHlzdCBjbHVzdGVycyBzcGFjZWQgYWxvbmcgdGhlIGNoYW1iZXJcbiAgY29uc3QgY2x1c3RlckNvdW50ID0gTWF0aC5taW4oNCArIE1hdGguZmxvb3IoKHN0YWdlTnVtIC0gMSkgLyAyKSwgNik7XG4gIGNvbnN0IGNsdXN0ZXJzOiBUYXJnZXRDbHVzdGVyW10gPSBbXTtcbiAgY29uc3QgeFNwYW4gPSBXT1JMRF9XSURUSCAtIDQ2MDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjbHVzdGVyQ291bnQ7IGkrKykge1xuICAgIGNvbnN0IGZyYWMgPSAoaSArIDAuNTUpIC8gY2x1c3RlckNvdW50O1xuICAgIGNvbnN0IGN4ID0gMzQwICsgZnJhYyAqIHhTcGFuICsgKHJuZygpIC0gMC41KSAqIDkwO1xuICAgIGNvbnN0IGN5ID0gMTc1ICsgcm5nKCkgKiAoV09STERfSEVJR0hUIC0gMzUwKTtcbiAgICBjb25zdCBub2RlczogeyBveDogbnVtYmVyOyBveTogbnVtYmVyOyByOiBudW1iZXIgfVtdID0gW107XG4gICAgY29uc3Qgbm9kZUNvdW50ID0gNTtcbiAgICBmb3IgKGxldCBuID0gMDsgbiA8IG5vZGVDb3VudDsgbisrKSB7XG4gICAgICBjb25zdCBhID0gKG4gLyBub2RlQ291bnQpICogTWF0aC5QSSAqIDIgKyBybmcoKSAqIDAuNDtcbiAgICAgIGNvbnN0IGRpc3QgPSBuID09PSAwID8gMCA6IDEyICsgcm5nKCkgKiA4O1xuICAgICAgbm9kZXMucHVzaCh7XG4gICAgICAgIG94OiBNYXRoLmNvcyhhKSAqIGRpc3QsXG4gICAgICAgIG95OiBNYXRoLnNpbihhKSAqIGRpc3QsXG4gICAgICAgIHI6IG4gPT09IDAgPyAxMSA6IDYuNSArIHJuZygpICogMy41LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGNsdXN0ZXJzLnB1c2goe1xuICAgICAgaWQ6IGkgKyAxLFxuICAgICAgeDogTWF0aC5tYXgoMjgwLCBNYXRoLm1pbihXT1JMRF9XSURUSCAtIDE0MCwgY3gpKSxcbiAgICAgIHk6IGN5LFxuICAgICAgcmFkaXVzOiAzMCxcbiAgICAgIGJsYXN0UmFkaXVzOiAyNzAsXG4gICAgICBwaGFzZTogcm5nKCkgKiBNYXRoLlBJICogMixcbiAgICAgIGNvbGxlY3RlZDogZmFsc2UsXG4gICAgICBub2RlcyxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIFN1c3BlbmRlZCBkZWJyaXMgcGFydGljbGVzIGRpc3RyaWJ1dGVkIGFjcm9zcyBjaGFtYmVyIChrZXB0IGNsZWFyIG9mIHNwYXduKVxuICBjb25zdCBkZWJyaXNDb3VudCA9IE1hdGgubWluKDI2ICsgKHN0YWdlTnVtIC0gMSkgKiA3LCA1Nik7XG4gIGNvbnN0IGRlYnJpczogRGVicmlzUGFydGljbGVbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGRlYnJpc0NvdW50OyBpKyspIHtcbiAgICBsZXQgZHggPSAyODAgKyBybmcoKSAqIChXT1JMRF9XSURUSCAtIDM2MCk7XG4gICAgbGV0IGR5ID0gQ0hBTUJFUl9QQURESU5HICsgMzUgKyBybmcoKSAqIChXT1JMRF9IRUlHSFQgLSAoQ0hBTUJFUl9QQURESU5HICsgMzUpICogMik7XG5cbiAgICAvLyBLZWVwIGltbWVkaWF0ZSBzcGF3biBjb3JyaWRvciBjbGVhclxuICAgIGlmIChNYXRoLmh5cG90KGR4IC0gc3Bhd25YLCBkeSAtIHNwYXduWSkgPCAxNzApIHtcbiAgICAgIGR4ICs9IDIwMDtcbiAgICB9XG5cbiAgICBjb25zdCByYWRpdXMgPSAxMiArIHJuZygpICogMTQ7XG4gICAgY29uc3Qgc2lkZXMgPSA1ICsgTWF0aC5mbG9vcihybmcoKSAqIDQpO1xuICAgIGNvbnN0IHZlcnRpY2VzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSA9IFtdO1xuICAgIGZvciAobGV0IHYgPSAwOyB2IDwgc2lkZXM7IHYrKykge1xuICAgICAgY29uc3QgYW5nID0gKHYgLyBzaWRlcykgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHIgPSByYWRpdXMgKiAoMC43NiArIHJuZygpICogMC4zNCk7XG4gICAgICB2ZXJ0aWNlcy5wdXNoKHsgeDogTWF0aC5jb3MoYW5nKSAqIHIsIHk6IE1hdGguc2luKGFuZykgKiByIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IGJhbmQgPSBnZXRab25lQXRYKGR4LCBiYW5kcyk7XG4gICAgY29uc3QgZHJpZnRTY2FsZSA9IGJhbmQuaWQgPT09ICd3YXRlcicgPyAyOCA6IGJhbmQuaWQgPT09ICdnbHljZXJvbCcgPyAxNCA6IDU7XG4gICAgZGVicmlzLnB1c2goe1xuICAgICAgaWQ6IGkgKyAxLFxuICAgICAgeDogZHgsXG4gICAgICB5OiBkeSxcbiAgICAgIHZ4OiAocm5nKCkgLSAwLjUpICogZHJpZnRTY2FsZSxcbiAgICAgIHZ5OiAocm5nKCkgLSAwLjUpICogZHJpZnRTY2FsZSxcbiAgICAgIHJhZGl1cyxcbiAgICAgIGFuZ2xlOiBybmcoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgc3BpbjogKHJuZygpIC0gMC41KSAqIChiYW5kLmlkID09PSAnaG9uZXknID8gMC4zNSA6IDEuMSksXG4gICAgICBzaWRlcyxcbiAgICAgIHZlcnRpY2VzLFxuICAgICAgYWxpdmU6IHRydWUsXG4gICAgICBkaXNzb2x2ZTogMCxcbiAgICB9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgc3RhZ2U6IHN0YWdlTnVtLFxuICAgIG5hbWUsXG4gICAgYmFuZHMsXG4gICAgc3Bhd25YLFxuICAgIHNwYXduWSxcbiAgICBjbHVzdGVycyxcbiAgICBkZWJyaXMsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRab25lQXRYKHg6IG51bWJlciwgYmFuZHM6IFpvbmVCYW5kW10pOiBGbHVpZFpvbmVEZWYge1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGJhbmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgaWYgKHggPj0gYmFuZHNbaV0ueFN0YXJ0ICYmIHggPD0gYmFuZHNbaV0ueEVuZCkge1xuICAgICAgcmV0dXJuIGJhbmRzW2ldLnpvbmU7XG4gICAgfVxuICB9XG4gIHJldHVybiBiYW5kc1tiYW5kcy5sZW5ndGggLSAxXT8uem9uZSA/PyBGTFVJRF9aT05FUy53YXRlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBGbHVpZFNhbXBsZSB7XG4gIHpvbmU6IEZsdWlkWm9uZURlZjtcbiAgZHJhZ0NvZWZmOiBudW1iZXI7XG4gIGluZXJ0aWFGYWN0b3I6IG51bWJlcjtcbiAgcmV5bm9sZHM6IG51bWJlcjtcbn1cblxuLyoqXG4gKiBTYW1wbGVzIGxvY2FsIGZsdWlkIHByb3BlcnRpZXMgd2l0aCBhIHNtb290aCA5MHB4IGJsZW5kIGFjcm9zcyB6b25lIHRyYW5zaXRpb25zXG4gKiBzbyBjb2FzdGluZyBhY3Jvc3MgZHJhZyBib3VuZGFyaWVzIGZlZWxzIGNvbnRpbnVvdXMgYW5kIHJlc3BvbnNpdmUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVGbHVpZEF0WCh4OiBudW1iZXIsIGJhbmRzOiBab25lQmFuZFtdKTogRmx1aWRTYW1wbGUge1xuICBjb25zdCBibGVuZEhhbGYgPSA0NTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBiYW5kcy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICBjb25zdCBib3VuZGFyeSA9IGJhbmRzW2ldLnhFbmQ7XG4gICAgaWYgKE1hdGguYWJzKHggLSBib3VuZGFyeSkgPCBibGVuZEhhbGYpIHtcbiAgICAgIGNvbnN0IHQgPSAoeCAtIChib3VuZGFyeSAtIGJsZW5kSGFsZikpIC8gKGJsZW5kSGFsZiAqIDIpO1xuICAgICAgY29uc3Qgc21vb3RoID0gdCAqIHQgKiAoMyAtIDIgKiB0KTtcbiAgICAgIGNvbnN0IGEgPSBiYW5kc1tpXS56b25lO1xuICAgICAgY29uc3QgYiA9IGJhbmRzW2kgKyAxXS56b25lO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgem9uZTogdCA8IDAuNSA/IGEgOiBiLFxuICAgICAgICBkcmFnQ29lZmY6IGEuZHJhZ0NvZWZmICsgKGIuZHJhZ0NvZWZmIC0gYS5kcmFnQ29lZmYpICogc21vb3RoLFxuICAgICAgICBpbmVydGlhRmFjdG9yOiBhLmluZXJ0aWFGYWN0b3IgKyAoYi5pbmVydGlhRmFjdG9yIC0gYS5pbmVydGlhRmFjdG9yKSAqIHNtb290aCxcbiAgICAgICAgcmV5bm9sZHM6IE1hdGgucG93KFxuICAgICAgICAgIDEwLFxuICAgICAgICAgIE1hdGgubG9nMTAoYS5yZXlub2xkcykgKyAoTWF0aC5sb2cxMChiLnJleW5vbGRzKSAtIE1hdGgubG9nMTAoYS5yZXlub2xkcykpICogc21vb3RoXG4gICAgICAgICksXG4gICAgICB9O1xuICAgIH1cbiAgfVxuICBjb25zdCB6ID0gZ2V0Wm9uZUF0WCh4LCBiYW5kcyk7XG4gIHJldHVybiB7XG4gICAgem9uZTogeixcbiAgICBkcmFnQ29lZmY6IHouZHJhZ0NvZWZmLFxuICAgIGluZXJ0aWFGYWN0b3I6IHouaW5lcnRpYUZhY3RvcixcbiAgICByZXlub2xkczogei5yZXlub2xkcyxcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQcm9wdWxzaW9uUmVzdWx0IHtcbiAgYXg6IG51bWJlcjtcbiAgYXk6IG51bWJlcjtcbiAgc3Ryb2tlVHJpZ2dlcmVkOiBib29sZWFuO1xuICBzY2FsbG9wTG9ja2VkOiBib29sZWFuO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIHByb3B1bHNpb24gYWNjZWxlcmF0aW9uIGZvciB0aGUgYWN0aXZlIG1pY3Jvc2NvcGljIGVuZ2luZS5cbiAqIC0gU2NhbGxvcDogU3ltbWV0cmljIHJlY2lwcm9jYWwgb3Blbi9jbG9zZSBjeWNsZS4gQXQgaGlnaCBSZSAoV2F0ZXIpLCBmYXN0IHBvd2VyIHN0cm9rZVxuICogICBvdmVyY29tZXMgZHJhZyBhbmQgaW5lcnRpYSBjYXJyaWVzIHlvdSBmb3J3YXJkLiBBdCBsb3cgUmUgKEhvbmV5KSwgY2xvc2luZyBwdXNoZXMgZm9yd2FyZFxuICogICBhbmQgb3BlbmluZyBwdWxscyBzdHJhaWdodCBiYWNrIHRvIH56ZXJvIG5ldCBwcm9ncmVzcyAoU2NhbGxvcCBUaGVvcmVtISkuXG4gKiAtIFdoaXA6IE5vbi1yZWNpcHJvY2FsIHRyYXZlbGluZyB3YXZlIHRhaWwuIFN0ZWFkeSwgYWdpbGUgdGhydXN0IGluIGFsbCB2aXNjb3NpdGllcy5cbiAqIC0gQ29ya3NjcmV3OiBSb3RhcnkgaGVsaWNhbCBmbGFnZWxsdW0uIEV4Y2VscyBpbiB0aGljayBsb3ctUmUgZmx1aWQgKEhvbmV5ICYgR2x5Y2Vyb2wpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc3RlcFByb3B1bHNpb25QaHlzaWNzKFxuICBzd2ltbWVyOiBTd2ltbWVyU3RhdGUsXG4gIGZsdWlkOiBGbHVpZFNhbXBsZSxcbiAgZHQ6IG51bWJlcixcbiAgcHVsc2VCb29zdDogYm9vbGVhblxuKTogUHJvcHVsc2lvblJlc3VsdCB7XG4gIGNvbnN0IHByZXZQaGFzZSA9IHN3aW1tZXIucGhhc2U7XG4gIGxldCBheCA9IDA7XG4gIGxldCBheSA9IDA7XG4gIGxldCBzdHJva2VUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgbGV0IHNjYWxsb3BMb2NrZWQgPSBmYWxzZTtcblxuICBjb25zdCBkaXJYID0gTWF0aC5jb3Moc3dpbW1lci5hbmdsZSk7XG4gIGNvbnN0IGRpclkgPSBNYXRoLnNpbihzd2ltbWVyLmFuZ2xlKTtcblxuICBpZiAoc3dpbW1lci50aHJ1c3RpbmcgfHwgcHVsc2VCb29zdCkge1xuICAgIGlmIChzd2ltbWVyLnByb3B1bHNpb24gPT09ICdzY2FsbG9wJykge1xuICAgICAgY29uc3QgY3ljbGVTcGVlZCA9IGZsdWlkLnpvbmUuaWQgPT09ICdob25leScgPyA1LjYgOiA3LjQ7XG4gICAgICBzd2ltbWVyLnBoYXNlICs9IGR0ICogY3ljbGVTcGVlZDtcbiAgICAgIGNvbnN0IHNpbk5vdyA9IE1hdGguc2luKHN3aW1tZXIucGhhc2UpO1xuICAgICAgY29uc3Qgc2luUHJldiA9IE1hdGguc2luKHByZXZQaGFzZSk7XG5cbiAgICAgIGlmIChzaW5QcmV2IDw9IDAgJiYgc2luTm93ID4gMCkge1xuICAgICAgICBzdHJva2VUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBQb3dlciBzdHJva2UgKHNpbiA+IDApOiBwdXNoZXMgZm9yd2FyZDsgUmVjb3Zlcnkgc3Ryb2tlIChzaW4gPCAwKTogcHVsbHMgYmFjayFcbiAgICAgIC8vIEF0IGhpZ2ggUmUgKGluZXJ0aWFGYWN0b3IgfiAwLjk2KSwgZm9yd2FyZCB2b3J0ZXggc2hlZGRpbmcgZG9taW5hdGVzIGFuZCByZWNvdmVyeSBiYXJlbHkgcHVsbHMgYmFjay5cbiAgICAgIC8vIEF0IGxvdyBSZSAoaW5lcnRpYUZhY3RvciB+IDAuMDMpLCBTdG9rZXMgZmxvdyBpcyB0aW1lLXJldmVyc2libGUgLT4gcmVjb3ZlcnkgY2FuY2VscyBmb3J3YXJkIHN0cm9rZSFcbiAgICAgIGNvbnN0IGZvcndhcmRGb3JjZSA9IChwdWxzZUJvb3N0ID8gOTgwIDogODIwKSAqICgwLjU1ICsgMC42NSAqIGZsdWlkLmluZXJ0aWFGYWN0b3IpO1xuICAgICAgY29uc3QgcmV2ZXJzZUNhbmNlbCA9IDEuMCAtIGZsdWlkLmluZXJ0aWFGYWN0b3IgKiAwLjkyOyAvLyAwLjk3IGluIEhvbmV5LCAwLjEyIGluIFdhdGVyXG5cbiAgICAgIGlmIChzaW5Ob3cgPj0gMCkge1xuICAgICAgICBjb25zdCBwb3dlciA9IE1hdGgucG93KHNpbk5vdywgMC43NSkgKiBmb3J3YXJkRm9yY2U7XG4gICAgICAgIGF4ID0gZGlyWCAqIHBvd2VyO1xuICAgICAgICBheSA9IGRpclkgKiBwb3dlcjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHB1bGxCYWNrID0gTWF0aC5wb3coLXNpbk5vdywgMC43NSkgKiBmb3J3YXJkRm9yY2UgKiByZXZlcnNlQ2FuY2VsO1xuICAgICAgICBheCA9IC1kaXJYICogcHVsbEJhY2s7XG4gICAgICAgIGF5ID0gLWRpclkgKiBwdWxsQmFjaztcbiAgICAgIH1cblxuICAgICAgaWYgKGZsdWlkLnpvbmUuaWQgPT09ICdob25leScpIHtcbiAgICAgICAgc2NhbGxvcExvY2tlZCA9IHRydWU7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzd2ltbWVyLnByb3B1bHNpb24gPT09ICd3aGlwJykge1xuICAgICAgY29uc3Qgd2F2ZVNwZWVkID0gMTMuMDtcbiAgICAgIHN3aW1tZXIucGhhc2UgKz0gZHQgKiB3YXZlU3BlZWQ7XG4gICAgICBpZiAoTWF0aC5mbG9vcihzd2ltbWVyLnBoYXNlIC8gKE1hdGguUEkgKiAyKSkgPiBNYXRoLmZsb29yKHByZXZQaGFzZSAvIChNYXRoLlBJICogMikpKSB7XG4gICAgICAgIHN0cm9rZVRyaWdnZXJlZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIC8vIE5vbi1yZWNpcHJvY2FsIHRyYXZlbGluZyB3YXZlOiBzdGVhZHkgdGhydXN0IGFjcm9zcyBhbGwgdmlzY29zaXRpZXMuXG4gICAgICAvLyBDb21wZW5zYXRlcyBzbW9vdGhseSBmb3IgU3Rva2VzIGRyYWcgc28gaXQgcmVtYWlucyByZWxpYWJseSBwbGF5YWJsZSBldmVyeXdoZXJlLlxuICAgICAgY29uc3QgYmFzZVRocnVzdCA9XG4gICAgICAgIGZsdWlkLnpvbmUuaWQgPT09ICd3YXRlcidcbiAgICAgICAgICA/IDUyMFxuICAgICAgICAgIDogZmx1aWQuem9uZS5pZCA9PT0gJ2dseWNlcm9sJ1xuICAgICAgICAgICAgPyAxMTIwXG4gICAgICAgICAgICA6IDIzNTA7XG4gICAgICBjb25zdCByaXBwbGUgPSAwLjg4ICsgMC4xNiAqIE1hdGguc2luKHN3aW1tZXIucGhhc2UpO1xuICAgICAgY29uc3QgdG90YWwgPSBiYXNlVGhydXN0ICogcmlwcGxlICogKHB1bHNlQm9vc3QgPyAxLjIyIDogMS4wKTtcbiAgICAgIGF4ID0gZGlyWCAqIHRvdGFsO1xuICAgICAgYXkgPSBkaXJZICogdG90YWw7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFJvdGFyeSBDb3Jrc2NyZXcgKEhlbGljYWwgRmxhZ2VsbHVtKVxuICAgICAgY29uc3Qgc3BpblNwZWVkID0gMTYuNTtcbiAgICAgIHN3aW1tZXIucGhhc2UgKz0gZHQgKiBzcGluU3BlZWQ7XG4gICAgICBpZiAoTWF0aC5mbG9vcihzd2ltbWVyLnBoYXNlIC8gKE1hdGguUEkgKiAzKSkgPiBNYXRoLmZsb29yKHByZXZQaGFzZSAvIChNYXRoLlBJICogMykpKSB7XG4gICAgICAgIHN0cm9rZVRyaWdnZXJlZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIC8vIEhlbGljYWwgZHJhZyBhbmlzb3Ryb3B5IHNoaW5lcyBpbiB0aGljayBsb3ctUmUgZmx1aWRzIVxuICAgICAgLy8gSW4gSG9uZXkgKGRyYWcgMTcuNSksIHRocnVzdCB+NDY1MCAtPiBzdGVhZHkgc3BlZWQgfjI2NSBweC9zIChmYXN0ZXN0IGluIGhvbmV5ISkuXG4gICAgICAvLyBJbiBXYXRlciAoZHJhZyAxLjE1KSwgdGhydXN0IH4zNDAgLT4gbW9kZXJhdGUgc3BlZWQsIGxlc3Mgc25hcHB5IHRoYW4gU2NhbGxvcCBnbGlkZS5cbiAgICAgIGNvbnN0IGJhc2VUaHJ1c3QgPVxuICAgICAgICBmbHVpZC56b25lLmlkID09PSAnd2F0ZXInXG4gICAgICAgICAgPyAzNTBcbiAgICAgICAgICA6IGZsdWlkLnpvbmUuaWQgPT09ICdnbHljZXJvbCdcbiAgICAgICAgICAgID8gMTQ1MFxuICAgICAgICAgICAgOiA0NjUwO1xuICAgICAgY29uc3QgdG90YWwgPSBiYXNlVGhydXN0ICogKHB1bHNlQm9vc3QgPyAxLjE4IDogMS4wKTtcbiAgICAgIGF4ID0gZGlyWCAqIHRvdGFsO1xuICAgICAgYXkgPSBkaXJZICogdG90YWw7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIC8vIEdlbnRsZSBpZGxlIGFuaW1hdGlvbiB3aGVuIGNvYXN0aW5nXG4gICAgc3dpbW1lci5waGFzZSArPSBkdCAqIChzd2ltbWVyLnByb3B1bHNpb24gPT09ICdjb3Jrc2NyZXcnID8gMi4yIDogMS41KTtcbiAgfVxuXG4gIC8vIEFwcGx5IGFjY2VsZXJhdGlvbiArIGV4cG9uZW50aWFsIHZpc2NvdXMgU3Rva2VzIGRyYWdcbiAgc3dpbW1lci52eCArPSBheCAqIGR0O1xuICBzd2ltbWVyLnZ5ICs9IGF5ICogZHQ7XG5cbiAgY29uc3QgZHJhZ0RlY2F5ID0gTWF0aC5leHAoLWZsdWlkLmRyYWdDb2VmZiAqIGR0KTtcbiAgc3dpbW1lci52eCAqPSBkcmFnRGVjYXk7XG4gIHN3aW1tZXIudnkgKj0gZHJhZ0RlY2F5O1xuXG4gIC8vIENsYW1wIHBlYWsgc3BlZWQgZm9yIGNsZWFuIHJlYWRhYmlsaXR5XG4gIGNvbnN0IG1heFNwZWVkID0gZmx1aWQuem9uZS5pZCA9PT0gJ3dhdGVyJyA/IDQzMCA6IGZsdWlkLnpvbmUuaWQgPT09ICdnbHljZXJvbCcgPyAzMjAgOiAyOTU7XG4gIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdChzd2ltbWVyLnZ4LCBzd2ltbWVyLnZ5KTtcbiAgaWYgKHNwZWVkID4gbWF4U3BlZWQpIHtcbiAgICBjb25zdCBzY2FsZSA9IG1heFNwZWVkIC8gc3BlZWQ7XG4gICAgc3dpbW1lci52eCAqPSBzY2FsZTtcbiAgICBzd2ltbWVyLnZ5ICo9IHNjYWxlO1xuICB9XG5cbiAgc3dpbW1lci54ICs9IHN3aW1tZXIudnggKiBkdDtcbiAgc3dpbW1lci55ICs9IHN3aW1tZXIudnkgKiBkdDtcblxuICAvLyBTb2Z0IGVsYXN0aWMgY2hhbWJlciB3YWxsIGNvbnRhaW5tZW50XG4gIGNvbnN0IG1pblggPSBDSEFNQkVSX1BBRERJTkc7XG4gIGNvbnN0IG1heFggPSBXT1JMRF9XSURUSCAtIENIQU1CRVJfUEFERElORztcbiAgY29uc3QgbWluWSA9IENIQU1CRVJfUEFERElORztcbiAgY29uc3QgbWF4WSA9IFdPUkxEX0hFSUdIVCAtIENIQU1CRVJfUEFERElORztcblxuICBpZiAoc3dpbW1lci54IDwgbWluWCkge1xuICAgIHN3aW1tZXIueCA9IG1pblg7XG4gICAgc3dpbW1lci52eCA9IE1hdGguYWJzKHN3aW1tZXIudngpICogMC40NTtcbiAgfSBlbHNlIGlmIChzd2ltbWVyLnggPiBtYXhYKSB7XG4gICAgc3dpbW1lci54ID0gbWF4WDtcbiAgICBzd2ltbWVyLnZ4ID0gLU1hdGguYWJzKHN3aW1tZXIudngpICogMC40NTtcbiAgfVxuXG4gIGlmIChzd2ltbWVyLnkgPCBtaW5ZKSB7XG4gICAgc3dpbW1lci55ID0gbWluWTtcbiAgICBzd2ltbWVyLnZ5ID0gTWF0aC5hYnMoc3dpbW1lci52eSkgKiAwLjQ1O1xuICB9IGVsc2UgaWYgKHN3aW1tZXIueSA+IG1heFkpIHtcbiAgICBzd2ltbWVyLnkgPSBtYXhZO1xuICAgIHN3aW1tZXIudnkgPSAtTWF0aC5hYnMoc3dpbW1lci52eSkgKiAwLjQ1O1xuICB9XG5cbiAgcmV0dXJuIHsgYXgsIGF5LCBzdHJva2VUcmlnZ2VyZWQsIHNjYWxsb3BMb2NrZWQgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFBoeXNpY3NOb3RlKHByb3B1bHNpb246IFByb3B1bHNpb25UeXBlLCB6b25lSWQ6IEZsdWlkWm9uZUlkKTogc3RyaW5nIHtcbiAgaWYgKHByb3B1bHNpb24gPT09ICdzY2FsbG9wJykge1xuICAgIGlmICh6b25lSWQgPT09ICdob25leScpIHtcbiAgICAgIHJldHVybiAnU0NBTExPUCBUSEVPUkVNIFx1MjAxNCBTeW1tZXRyaWMgZmxhcCBjYW5jZWxzIG91dCBpbiBIb25leSEgU3dpdGNoIHRvIENvcmtzY3JldyBbM10gb3IgV2hpcCBbMl0nO1xuICAgIH1cbiAgICBpZiAoem9uZUlkID09PSAnZ2x5Y2Vyb2wnKSB7XG4gICAgICByZXR1cm4gJ1NDQUxMT1AgRkxBUCBcdTIwMTQgTW9kZXJhdGUgZHJhZyByZWR1Y2VzIGNvYXN0aW5nOyByZWNvdmVyeSBzdHJva2UgcHVsbHMgeW91IGJhY2snO1xuICAgIH1cbiAgICByZXR1cm4gJ1NDQUxMT1AgRkxBUCBcdTIwMTQgSGlnaCBpbmVydGlhIGluIFdhdGVyIGxldHMgZWFjaCBwb3dlciBzdHJva2UgZ2xpZGUgc21vb3RobHknO1xuICB9XG4gIGlmIChwcm9wdWxzaW9uID09PSAnd2hpcCcpIHtcbiAgICBpZiAoem9uZUlkID09PSAnaG9uZXknKSB7XG4gICAgICByZXR1cm4gJ1dISVAgRkxBR0VMTFVNIFx1MjAxNCBOb24tcmVjaXByb2NhbCB3YXZlIGJyZWFrcyBzeW1tZXRyeTsgQ29ya3NjcmV3IFszXSBpcyBldmVuIGZhc3RlciBoZXJlJztcbiAgICB9XG4gICAgcmV0dXJuICdXSElQIEZMQUdFTExVTSBcdTIwMTQgQXN5bW1ldHJpYyB0cmF2ZWxpbmcgd2F2ZSBnaXZlcyBzdGVhZHksIGFnaWxlIHRocnVzdCBpbiBhbnkgZmx1aWQnO1xuICB9XG4gIC8vIGNvcmtzY3Jld1xuICBpZiAoem9uZUlkID09PSAnaG9uZXknKSB7XG4gICAgcmV0dXJuICdST1RBUlkgQ09SS1NDUkVXIFx1MjAxNCBPcHRpbWFsIGluIENvbGQgSG9uZXkhIENvbnRpbnVvdXMgaGVsaWNhbCB0b3JxdWUgZHJpbGxzIHRocm91Z2ggdGhpY2sgZmx1aWQnO1xuICB9XG4gIGlmICh6b25lSWQgPT09ICdnbHljZXJvbCcpIHtcbiAgICByZXR1cm4gJ1JPVEFSWSBDT1JLU0NSRVcgXHUyMDE0IFN0cm9uZywgc21vb3RoIGhlbGljYWwgcHJvcHVsc2lvbiB0aHJvdWdoIHZpc2NvdXMgR2x5Y2Vyb2wnO1xuICB9XG4gIHJldHVybiAnUk9UQVJZIENPUktTQ1JFVyBcdTIwMTQgU3RlYWR5IGluIFdhdGVyLCB0aG91Z2ggU2NhbGxvcCBbMV0gYnVyc3RzIGdsaWRlIGZ1cnRoZXIgaGVyZSc7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUge1xuICBEZWJyaXNQYXJ0aWNsZSxcbiAgRmxvYXRpbmdDYWxsb3V0LFxuICBTaG9ja3dhdmVSaW5nLFxuICBTcGFya1BhcnRpY2xlLFxuICBTd2ltbWVyU3RhdGUsXG4gIFRhcmdldENsdXN0ZXIsXG4gIFpvbmVCYW5kLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBDSEFNQkVSX1BBRERJTkcsIFdPUkxEX0hFSUdIVCwgV09STERfV0lEVEgsIGdldFpvbmVBdFggfSBmcm9tICcuL3BoeXNpY3MnO1xuXG5pbnRlcmZhY2UgRmx1aWRNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBiZ0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdsb3dHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlbnRpdHlHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB6b25lTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgY2FsbG91dFRleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgbW90ZXM6IEZsdWlkTW90ZVtdID0gW107XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lKSB7XG4gICAgdGhpcy5iZ0dmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDApO1xuICAgIHRoaXMuZ2xvd0dmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgIHRoaXMuZW50aXR5R2Z4ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBQcmUtc2VlZCBzdXNwZW5kZWQgbWljcm8tdHJhY2VyIG1vdGVzIGZvciBsYW1pbmFyIGZsb3cgcmVhZGFiaWxpdHlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDExMDsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogV09STERfV0lEVEgsXG4gICAgICAgIHk6IENIQU1CRVJfUEFERElORyArIE1hdGgucmFuZG9tKCkgKiAoV09STERfSEVJR0hUIC0gQ0hBTUJFUl9QQURESU5HICogMiksXG4gICAgICAgIHNpemU6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjEsXG4gICAgICAgIGFscGhhOiAwLjIyICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHJlYnVpbGRab25lTGFiZWxzKGJhbmRzOiBab25lQmFuZFtdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy56b25lTGFiZWxzKSB7XG4gICAgICBsYmwuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnpvbmVMYWJlbHMgPSBbXTtcblxuICAgIGZvciAoY29uc3QgYiBvZiBiYW5kcykge1xuICAgICAgY29uc3QgY3ggPSAoYi54U3RhcnQgKyBiLnhFbmQpICogMC41O1xuICAgICAgY29uc3QgdGl0bGUgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAudGV4dChjeCwgQ0hBTUJFUl9QQURESU5HICsgNzQsIGAke2Iuem9uZS5uYW1lfSAgXHUyMDIyICAke2Iuem9uZS5yZUxhYmVsfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IGIuem9uZS50aW50SGV4LFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMywgMjAsIDI2LCAwLjU1KScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNCB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgICAgLnNldERlcHRoKDMpXG4gICAgICAgIC5zZXRBbHBoYSgwLjg1KTtcbiAgICAgIHRoaXMuem9uZUxhYmVscy5wdXNoKHRpdGxlKTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGVNb3RlcyhkdDogbnVtYmVyLCBiYW5kczogWm9uZUJhbmRbXSwgc3dpbW1lcnM6IFN3aW1tZXJTdGF0ZVtdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIGNvbnN0IHogPSBnZXRab25lQXRYKG0ueCwgYmFuZHMpO1xuICAgICAgbGV0IHZ4ID0gei5zdHJlYW1TcGVlZCAqIDAuODU7XG4gICAgICBsZXQgdnkgPSAwO1xuXG4gICAgICAvLyBTdWJ0bGUgZmx1aWQgZGVmbGVjdGlvbiBhcm91bmQgc3dpbW1lcnNcbiAgICAgIGZvciAoY29uc3QgcyBvZiBzd2ltbWVycykge1xuICAgICAgICBjb25zdCBkeCA9IG0ueCAtIHMueDtcbiAgICAgICAgY29uc3QgZHkgPSBtLnkgLSBzLnk7XG4gICAgICAgIGNvbnN0IGRpc3RTcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgICBpZiAoZGlzdFNxIDwgOTUgKiA5NSAmJiBkaXN0U3EgPiA0KSB7XG4gICAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguc3FydChkaXN0U3EpO1xuICAgICAgICAgIGNvbnN0IHB1c2ggPSAoKDk1IC0gZGlzdCkgLyA5NSkgKiA0ODtcbiAgICAgICAgICB2eCArPSAoZHggLyBkaXN0KSAqIHB1c2ggKyBzLnZ4ICogMC4xNDtcbiAgICAgICAgICB2eSArPSAoZHkgLyBkaXN0KSAqIHB1c2ggKyBzLnZ5ICogMC4xNDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBtLnggKz0gdnggKiBkdDtcbiAgICAgIG0ueSArPSB2eSAqIGR0O1xuXG4gICAgICBpZiAobS54ID4gV09STERfV0lEVEggLSBDSEFNQkVSX1BBRERJTkcpIHtcbiAgICAgICAgbS54ID0gQ0hBTUJFUl9QQURESU5HO1xuICAgICAgICBtLnkgPSBDSEFNQkVSX1BBRERJTkcgKyBNYXRoLnJhbmRvbSgpICogKFdPUkxEX0hFSUdIVCAtIENIQU1CRVJfUEFERElORyAqIDIpO1xuICAgICAgfVxuICAgICAgaWYgKG0ueSA8IENIQU1CRVJfUEFERElORykgbS55ID0gV09STERfSEVJR0hUIC0gQ0hBTUJFUl9QQURESU5HO1xuICAgICAgaWYgKG0ueSA+IFdPUkxEX0hFSUdIVCAtIENIQU1CRVJfUEFERElORykgbS55ID0gQ0hBTUJFUl9QQURESU5HO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcihcbiAgICB0aW1lOiBudW1iZXIsXG4gICAgYmFuZHM6IFpvbmVCYW5kW10sXG4gICAgc3dpbW1lcnM6IFN3aW1tZXJTdGF0ZVtdLFxuICAgIHByaW1hcnlTd2ltbWVyOiBTd2ltbWVyU3RhdGUgfCBudWxsLFxuICAgIGRlYnJpczogRGVicmlzUGFydGljbGVbXSxcbiAgICBjbHVzdGVyczogVGFyZ2V0Q2x1c3RlcltdLFxuICAgIHNob2Nrd2F2ZXM6IFNob2Nrd2F2ZVJpbmdbXSxcbiAgICBzcGFya3M6IFNwYXJrUGFydGljbGVbXSxcbiAgICBjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W11cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5iZ0dmeC5jbGVhcigpO1xuICAgIHRoaXMuZ2xvd0dmeC5jbGVhcigpO1xuICAgIHRoaXMuZW50aXR5R2Z4LmNsZWFyKCk7XG5cbiAgICB0aGlzLmRyYXdDaGFtYmVyQmFja2dyb3VuZChiYW5kcyk7XG4gICAgdGhpcy5kcmF3TGFtaW5hclN0cmVhbWxpbmVzKHRpbWUsIGJhbmRzLCBzd2ltbWVycyk7XG4gICAgdGhpcy5kcmF3TW90ZXMoYmFuZHMpO1xuICAgIHRoaXMuZHJhd1RhcmdldEd1aWRlKHByaW1hcnlTd2ltbWVyLCBjbHVzdGVycywgdGltZSk7XG4gICAgdGhpcy5kcmF3Q2x1c3RlcnMoY2x1c3RlcnMsIHRpbWUpO1xuICAgIHRoaXMuZHJhd0RlYnJpcyhkZWJyaXMpO1xuICAgIHRoaXMuZHJhd1Nob2Nrd2F2ZXNBbmRTcGFya3Moc2hvY2t3YXZlcywgc3BhcmtzKTtcblxuICAgIGZvciAoY29uc3QgcyBvZiBzd2ltbWVycykge1xuICAgICAgdGhpcy5kcmF3U3dpbW1lcihzLCB0aW1lKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNDYWxsb3V0cyhjYWxsb3V0cyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDaGFtYmVyQmFja2dyb3VuZChiYW5kczogWm9uZUJhbmRbXSk6IHZvaWQge1xuICAgIGNvbnN0IGJnID0gdGhpcy5iZ0dmeDtcblxuICAgIC8vIE91dGVyIGRhcmsgY2FzaW5nXG4gICAgYmcuZmlsbFN0eWxlKDB4MDIxMjE4LCAxKTtcbiAgICBiZy5maWxsUmVjdCgwLCAwLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hUKTtcblxuICAgIC8vIERpc3RpbmN0IHZpc2Nvc2l0eSB6b25lIGJhbmRzXG4gICAgZm9yIChjb25zdCBiIG9mIGJhbmRzKSB7XG4gICAgICBiZy5maWxsU3R5bGUoYi56b25lLmJnQ29sb3IsIDEpO1xuICAgICAgYmcuZmlsbFJlY3QoYi54U3RhcnQsIENIQU1CRVJfUEFERElORyAtIDE0LCBiLnhFbmQgLSBiLnhTdGFydCwgV09STERfSEVJR0hUIC0gKENIQU1CRVJfUEFERElORyAtIDE0KSAqIDIpO1xuICAgIH1cblxuICAgIC8vIFNvZnQgZ2xvd2luZyB2ZXJ0aWNhbCBib3VuZGFyeSBjdXJ0YWlucyBiZXR3ZWVuIHZpc2Nvc2l0eSB6b25lc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmFuZHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBieCA9IGJhbmRzW2ldLnhFbmQ7XG4gICAgICBjb25zdCBuZXh0Q29sb3IgPSBiYW5kc1tpICsgMV0uem9uZS5saW5lQ29sb3I7XG4gICAgICB0aGlzLmdsb3dHZnguZmlsbFN0eWxlKG5leHRDb2xvciwgMC4wOCk7XG4gICAgICB0aGlzLmdsb3dHZnguZmlsbFJlY3QoYnggLSAzNiwgQ0hBTUJFUl9QQURESU5HIC0gMTQsIDcyLCBXT1JMRF9IRUlHSFQgLSAoQ0hBTUJFUl9QQURESU5HIC0gMTQpICogMik7XG5cbiAgICAgIGJnLmxpbmVTdHlsZSgyLCBuZXh0Q29sb3IsIDAuNDIpO1xuICAgICAgYmcuYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCB5ID0gQ0hBTUJFUl9QQURESU5HOyB5IDwgV09STERfSEVJR0hUIC0gQ0hBTUJFUl9QQURESU5HOyB5ICs9IDIyKSB7XG4gICAgICAgIGJnLm1vdmVUbyhieCwgeSk7XG4gICAgICAgIGJnLmxpbmVUbyhieCwgTWF0aC5taW4oeSArIDEyLCBXT1JMRF9IRUlHSFQgLSBDSEFNQkVSX1BBRERJTkcpKTtcbiAgICAgIH1cbiAgICAgIGJnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgbWljcm9uLXNjYWxlIHNjaWVudGlmaWMgZ3JpZCAmIGNoYW1iZXIgd2FsbCByYWlsc1xuICAgIGJnLmxpbmVTdHlsZSgxLCAweDI2NzU3ZCwgMC4xNik7XG4gICAgZm9yIChsZXQgeCA9IDEwMDsgeCA8IFdPUkxEX1dJRFRIOyB4ICs9IDEwMCkge1xuICAgICAgYmcubGluZUJldHdlZW4oeCwgQ0hBTUJFUl9QQURESU5HIC0gMTQsIHgsIFdPUkxEX0hFSUdIVCAtIChDSEFNQkVSX1BBRERJTkcgLSAxNCkpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gMTUwOyB5IDwgV09STERfSEVJR0hUIC0gMTAwOyB5ICs9IDE1MCkge1xuICAgICAgYmcubGluZUJldHdlZW4oQ0hBTUJFUl9QQURESU5HIC0gMTQsIHksIFdPUkxEX1dJRFRIIC0gKENIQU1CRVJfUEFERElORyAtIDE0KSwgeSk7XG4gICAgfVxuXG4gICAgLy8gQ2hhbWJlciBnbGFzcyByYWlscyAodG9wICYgYm90dG9tKVxuICAgIGJnLmxpbmVTdHlsZSgzLCAweDM4ZjJlNiwgMC41NSk7XG4gICAgYmcuc3Ryb2tlUmVjdChcbiAgICAgIENIQU1CRVJfUEFERElORyAtIDE0LFxuICAgICAgQ0hBTUJFUl9QQURESU5HIC0gMTQsXG4gICAgICBXT1JMRF9XSURUSCAtIChDSEFNQkVSX1BBRERJTkcgLSAxNCkgKiAyLFxuICAgICAgV09STERfSEVJR0hUIC0gKENIQU1CRVJfUEFERElORyAtIDE0KSAqIDJcbiAgICApO1xuXG4gICAgLy8gUnVsZXIgY2FsaWJyYXRpb24gdGlja3MgYWxvbmcgdG9wIGFuZCBib3R0b20gcmFpbHNcbiAgICBiZy5saW5lU3R5bGUoMS41LCAweDM4ZjJlNiwgMC4zNSk7XG4gICAgZm9yIChsZXQgeCA9IENIQU1CRVJfUEFERElORzsgeCA8PSBXT1JMRF9XSURUSCAtIENIQU1CRVJfUEFERElORzsgeCArPSA1MCkge1xuICAgICAgY29uc3QgbWFqb3IgPSB4ICUgMjAwID09PSAwO1xuICAgICAgY29uc3QgdGlja0xlbiA9IG1ham9yID8gMTIgOiA2O1xuICAgICAgYmcubGluZUJldHdlZW4oeCwgQ0hBTUJFUl9QQURESU5HIC0gMTQsIHgsIENIQU1CRVJfUEFERElORyAtIDE0ICsgdGlja0xlbik7XG4gICAgICBiZy5saW5lQmV0d2Vlbih4LCBXT1JMRF9IRUlHSFQgLSAoQ0hBTUJFUl9QQURESU5HIC0gMTQpLCB4LCBXT1JMRF9IRUlHSFQgLSAoQ0hBTUJFUl9QQURESU5HIC0gMTQpIC0gdGlja0xlbik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGFtaW5hclN0cmVhbWxpbmVzKHRpbWU6IG51bWJlciwgYmFuZHM6IFpvbmVCYW5kW10sIHN3aW1tZXJzOiBTd2ltbWVyU3RhdGVbXSk6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuc2NlbmUuY2FtZXJhcy5tYWluO1xuICAgIGNvbnN0IHZpZXdMZWZ0ID0gTWF0aC5tYXgoQ0hBTUJFUl9QQURESU5HIC0gMTAsIGNhbS53b3JsZFZpZXcubGVmdCAtIDgwKTtcbiAgICBjb25zdCB2aWV3UmlnaHQgPSBNYXRoLm1pbihXT1JMRF9XSURUSCAtIENIQU1CRVJfUEFERElORyArIDEwLCBjYW0ud29ybGRWaWV3LnJpZ2h0ICsgODApO1xuXG4gICAgY29uc3Qgcm93Q291bnQgPSAxMztcbiAgICBjb25zdCBzdGVwWCA9IDM0O1xuICAgIGNvbnN0IHlTdGFydCA9IENIQU1CRVJfUEFERElORyArIDM0O1xuICAgIGNvbnN0IHlTcGFuID0gV09STERfSEVJR0hUIC0gKENIQU1CRVJfUEFERElORyArIDM0KSAqIDI7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IHJvd0NvdW50OyByKyspIHtcbiAgICAgIGNvbnN0IGJhc2VZID0geVN0YXJ0ICsgKHIgLyAocm93Q291bnQgLSAxKSkgKiB5U3BhbjtcblxuICAgICAgLy8gRHJhdyBlYWNoIHN0cmVhbWxpbmUgc2VnbWVudGVkIGJ5IHZpc2Nvc2l0eSB6b25lIHNvIGNvbG9yL2dsb3cgc2hpZnRzIHNtb290aGx5XG4gICAgICBsZXQgcHJldlggPSB2aWV3TGVmdDtcbiAgICAgIGxldCBwcmV2WSA9IHRoaXMuY29tcHV0ZVN0cmVhbWxpbmVZKHByZXZYLCBiYXNlWSwgdGltZSwgYmFuZHMsIHN3aW1tZXJzKTtcblxuICAgICAgZm9yIChsZXQgeCA9IHZpZXdMZWZ0ICsgc3RlcFg7IHggPD0gdmlld1JpZ2h0ICsgc3RlcFg7IHggKz0gc3RlcFgpIHtcbiAgICAgICAgY29uc3QgY2xhbXBlZFggPSBNYXRoLm1pbih4LCB2aWV3UmlnaHQpO1xuICAgICAgICBjb25zdCBjdXJZID0gdGhpcy5jb21wdXRlU3RyZWFtbGluZVkoY2xhbXBlZFgsIGJhc2VZLCB0aW1lLCBiYW5kcywgc3dpbW1lcnMpO1xuICAgICAgICBjb25zdCB6b25lID0gZ2V0Wm9uZUF0WChjbGFtcGVkWCwgYmFuZHMpO1xuXG4gICAgICAgIC8vIFB1bHNlIGludGVuc2l0eSBhbG9uZyB0aGUgZmxvdyBkaXJlY3Rpb25cbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKGNsYW1wZWRYICogMC4wMTQgLSB0aW1lICogKHpvbmUuc3RyZWFtU3BlZWQgKiAwLjA1NSkgKyByICogMC45KTtcbiAgICAgICAgY29uc3QgYmFzZUFscGhhID0gem9uZS5pZCA9PT0gJ2hvbmV5JyA/IDAuMjQgOiB6b25lLmlkID09PSAnZ2x5Y2Vyb2wnID8gMC4yIDogMC4xNztcbiAgICAgICAgY29uc3QgZ2xvd0FscGhhID0gYmFzZUFscGhhICogKDAuNjUgKyAwLjcgKiBwdWxzZSk7XG5cbiAgICAgICAgLy8gT3V0ZXIgYWRkaXRpdmUgZ2xvd1xuICAgICAgICB0aGlzLmdsb3dHZngubGluZVN0eWxlKHpvbmUuaWQgPT09ICdob25leScgPyA0LjUgOiAzLjIsIHpvbmUubGluZUNvbG9yLCBnbG93QWxwaGEgKiAwLjU1KTtcbiAgICAgICAgdGhpcy5nbG93R2Z4LmxpbmVCZXR3ZWVuKHByZXZYLCBwcmV2WSwgY2xhbXBlZFgsIGN1clkpO1xuXG4gICAgICAgIC8vIENyaXNwIGNvcmUgZmlsYW1lbnRcbiAgICAgICAgdGhpcy5iZ0dmeC5saW5lU3R5bGUoMS4zLCB6b25lLmFjY2VudENvbG9yLCBiYXNlQWxwaGEgKyBwdWxzZSAqIDAuMTYpO1xuICAgICAgICB0aGlzLmJnR2Z4LmxpbmVCZXR3ZWVuKHByZXZYLCBwcmV2WSwgY2xhbXBlZFgsIGN1clkpO1xuXG4gICAgICAgIHByZXZYID0gY2xhbXBlZFg7XG4gICAgICAgIHByZXZZID0gY3VyWTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVTdHJlYW1saW5lWShcbiAgICB4OiBudW1iZXIsXG4gICAgYmFzZVk6IG51bWJlcixcbiAgICB0aW1lOiBudW1iZXIsXG4gICAgYmFuZHM6IFpvbmVCYW5kW10sXG4gICAgc3dpbW1lcnM6IFN3aW1tZXJTdGF0ZVtdXG4gICk6IG51bWJlciB7XG4gICAgY29uc3Qgem9uZSA9IGdldFpvbmVBdFgoeCwgYmFuZHMpO1xuICAgIC8vIFN1YnRsZSBvcmdhbmljIGxhbWluYXIgdW5kdWxhdGlvblxuICAgIGxldCB5ID0gYmFzZVkgKyBNYXRoLnNpbih4ICogMC4wMDggLSB0aW1lICogKHpvbmUuc3RyZWFtU3BlZWQgKiAwLjAyNSkgKyBiYXNlWSAqIDAuMDE1KSAqIDMuNTtcblxuICAgIC8vIFBvdGVudGlhbC1mbG93IHN0eWxlIHN0cmVhbWxpbmUgZGVmbGVjdGlvbiBhcm91bmQgZWFjaCBzd2ltbWVyICsgd2FrZSByaXBwbGVcbiAgICBmb3IgKGNvbnN0IHMgb2Ygc3dpbW1lcnMpIHtcbiAgICAgIGNvbnN0IGR4ID0geCAtIHMueDtcbiAgICAgIGNvbnN0IGR5ID0gYmFzZVkgLSBzLnk7XG4gICAgICBjb25zdCBkaXN0U3EgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgIGNvbnN0IGluZmx1ZW5jZVIgPSAxMzU7XG4gICAgICBpZiAoZGlzdFNxIDwgaW5mbHVlbmNlUiAqIGluZmx1ZW5jZVIpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguc3FydChkaXN0U3EpICsgMC4wMDE7XG4gICAgICAgIGNvbnN0IGZhbGxvZmYgPSBNYXRoLnBvdygxIC0gZGlzdCAvIGluZmx1ZW5jZVIsIDIpO1xuICAgICAgICBjb25zdCBzaWduID0gZHkgPj0gMCA/IDEgOiAtMTtcbiAgICAgICAgLy8gUGFydCBzdHJlYW1saW5lcyBjbGVhbmx5IGFyb3VuZCBzd2ltbWVyIGJvZHlcbiAgICAgICAgeSArPSBzaWduICogZmFsbG9mZiAqIDM4ICogKDEgLSBNYXRoLmFicyhkeSkgLyAoaW5mbHVlbmNlUiArIDEwKSk7XG5cbiAgICAgICAgLy8gV2FrZSBvc2NpbGxhdGlvbiBiZWhpbmQgdGhlIHN3aW1tZXIncyB0aHJ1c3QgYXhpc1xuICAgICAgICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3Qocy52eCwgcy52eSk7XG4gICAgICAgIGlmIChzcGVlZCA+IDIwIHx8IHMudGhydXN0aW5nKSB7XG4gICAgICAgICAgY29uc3Qgd2FrZVdhdmUgPSBNYXRoLnNpbihkaXN0ICogMC4wOSAtIHMucGhhc2UgKiAxLjQpICogZmFsbG9mZiAqIDExO1xuICAgICAgICAgIHkgKz0gd2FrZVdhdmU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gUGhhc2VyLk1hdGguQ2xhbXAoeSwgQ0hBTUJFUl9QQURESU5HICsgOCwgV09STERfSEVJR0hUIC0gQ0hBTUJFUl9QQURESU5HIC0gOCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNb3RlcyhiYW5kczogWm9uZUJhbmRbXSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCB6ID0gZ2V0Wm9uZUF0WChtLngsIGJhbmRzKTtcbiAgICAgIHRoaXMuZ2xvd0dmeC5maWxsU3R5bGUoei5hY2NlbnRDb2xvciwgbS5hbHBoYSk7XG4gICAgICB0aGlzLmdsb3dHZnguZmlsbENpcmNsZShtLngsIG0ueSwgbS5zaXplKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUYXJnZXRHdWlkZShcbiAgICBzd2ltbWVyOiBTd2ltbWVyU3RhdGUgfCBudWxsLFxuICAgIGNsdXN0ZXJzOiBUYXJnZXRDbHVzdGVyW10sXG4gICAgdGltZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmICghc3dpbW1lcikgcmV0dXJuO1xuXG4gICAgbGV0IG5lYXJlc3Q6IFRhcmdldENsdXN0ZXIgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY2x1c3RlcnMpIHtcbiAgICAgIGlmIChjLmNvbGxlY3RlZCkgY29udGludWU7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChjLnggLSBzd2ltbWVyLngsIGMueSAtIHN3aW1tZXIueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgbmVhcmVzdCA9IGM7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghbmVhcmVzdCB8fCBiZXN0RGlzdCA8IDg1KSByZXR1cm47XG5cbiAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKG5lYXJlc3QueSAtIHN3aW1tZXIueSwgbmVhcmVzdC54IC0gc3dpbW1lci54KTtcbiAgICBjb25zdCBzdGFydFIgPSA0NjtcbiAgICBjb25zdCBndWlkZUxlbiA9IE1hdGgubWluKGJlc3REaXN0IC0gNDYsIDEzMCk7XG4gICAgY29uc3QgZW5kWCA9IHN3aW1tZXIueCArIE1hdGguY29zKGFuZykgKiAoc3RhcnRSICsgZ3VpZGVMZW4pO1xuICAgIGNvbnN0IGVuZFkgPSBzd2ltbWVyLnkgKyBNYXRoLnNpbihhbmcpICogKHN0YXJ0UiArIGd1aWRlTGVuKTtcblxuICAgIC8vIFN1YnRsZSBwdWxzaW5nIGRpcmVjdGlvbmFsIGFycm93IHRvd2FyZCBuZWFyZXN0IGNhdGFseXN0IGNsdXN0ZXJcbiAgICBjb25zdCBwdWxzZSA9IDAuNDIgKyAwLjI4ICogTWF0aC5zaW4odGltZSAqIDUpO1xuICAgIHRoaXMuZ2xvd0dmeC5saW5lU3R5bGUoMiwgMHg5YmZmNmUsIHB1bHNlKTtcbiAgICB0aGlzLmdsb3dHZngubGluZUJldHdlZW4oXG4gICAgICBzd2ltbWVyLnggKyBNYXRoLmNvcyhhbmcpICogc3RhcnRSLFxuICAgICAgc3dpbW1lci55ICsgTWF0aC5zaW4oYW5nKSAqIHN0YXJ0UixcbiAgICAgIGVuZFgsXG4gICAgICBlbmRZXG4gICAgKTtcblxuICAgIGNvbnN0IGhlYWRTaXplID0gODtcbiAgICB0aGlzLmdsb3dHZngubGluZUJldHdlZW4oXG4gICAgICBlbmRYLFxuICAgICAgZW5kWSxcbiAgICAgIGVuZFggLSBNYXRoLmNvcyhhbmcgLSAwLjU1KSAqIGhlYWRTaXplLFxuICAgICAgZW5kWSAtIE1hdGguc2luKGFuZyAtIDAuNTUpICogaGVhZFNpemVcbiAgICApO1xuICAgIHRoaXMuZ2xvd0dmeC5saW5lQmV0d2VlbihcbiAgICAgIGVuZFgsXG4gICAgICBlbmRZLFxuICAgICAgZW5kWCAtIE1hdGguY29zKGFuZyArIDAuNTUpICogaGVhZFNpemUsXG4gICAgICBlbmRZIC0gTWF0aC5zaW4oYW5nICsgMC41NSkgKiBoZWFkU2l6ZVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDbHVzdGVycyhjbHVzdGVyczogVGFyZ2V0Q2x1c3RlcltdLCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY2x1c3RlcnMpIHtcbiAgICAgIGlmIChjLmNvbGxlY3RlZCkgY29udGludWU7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjEgKiBNYXRoLnNpbih0aW1lICogMy42ICsgYy5waGFzZSk7XG5cbiAgICAgIC8vIEx1bWlub3VzIGFkZGl0aXZlIGNhdGFseXN0IGhhbG9cbiAgICAgIHRoaXMuZ2xvd0dmeC5maWxsU3R5bGUoMHg3ZWZmOTYsIDAuMTMpO1xuICAgICAgdGhpcy5nbG93R2Z4LmZpbGxDaXJjbGUoYy54LCBjLnksIGMucmFkaXVzICogMS45NSAqIHB1bHNlKTtcblxuICAgICAgdGhpcy5nbG93R2Z4LmxpbmVTdHlsZSgxLjgsIDB4YjZmZjY2LCAwLjQ4KTtcbiAgICAgIHRoaXMuZ2xvd0dmeC5zdHJva2VDaXJjbGUoYy54LCBjLnksIGMucmFkaXVzICogMS4yNSAqIHB1bHNlKTtcblxuICAgICAgLy8gRGFzaGVkIHJlYWN0aW9uLWJsYXN0IHByZXZpZXcgcmluZyAoc3VidGxlKVxuICAgICAgdGhpcy5lbnRpdHlHZngubGluZVN0eWxlKDEsIDB4NmVmN2IyLCAwLjE4KTtcbiAgICAgIHRoaXMuZW50aXR5R2Z4LnN0cm9rZUNpcmNsZShjLngsIGMueSwgYy5yYWRpdXMgKiAxLjY1KTtcblxuICAgICAgLy8gTXVsdGktbm9kZSBnbG93aW5nIGNhdGFseXN0IGNvcmVcbiAgICAgIGZvciAoY29uc3QgbiBvZiBjLm5vZGVzKSB7XG4gICAgICAgIGNvbnN0IHdvYlggPSBNYXRoLmNvcyh0aW1lICogMi4xICsgYy5waGFzZSArIG4ub3gpICogMS44O1xuICAgICAgICBjb25zdCB3b2JZID0gTWF0aC5zaW4odGltZSAqIDIuNCArIGMucGhhc2UgKyBuLm95KSAqIDEuODtcbiAgICAgICAgY29uc3QgbnggPSBjLnggKyBuLm94ICsgd29iWDtcbiAgICAgICAgY29uc3QgbnkgPSBjLnkgKyBuLm95ICsgd29iWTtcblxuICAgICAgICB0aGlzLmVudGl0eUdmeC5maWxsU3R5bGUoMHg1MmYyOWMsIDAuODUpO1xuICAgICAgICB0aGlzLmVudGl0eUdmeC5maWxsQ2lyY2xlKG54LCBueSwgbi5yKTtcblxuICAgICAgICB0aGlzLmVudGl0eUdmeC5saW5lU3R5bGUoMS41LCAweGYyZmY5YywgMC45NSk7XG4gICAgICAgIHRoaXMuZW50aXR5R2Z4LnN0cm9rZUNpcmNsZShueCwgbnksIG4ucik7XG5cbiAgICAgICAgdGhpcy5nbG93R2Z4LmZpbGxTdHlsZSgweGY1ZmY4YywgMC41KTtcbiAgICAgICAgdGhpcy5nbG93R2Z4LmZpbGxDaXJjbGUobnggLSBuLnIgKiAwLjI1LCBueSAtIG4uciAqIDAuMjUsIG4uciAqIDAuNDIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RlYnJpcyhkZWJyaXM6IERlYnJpc1BhcnRpY2xlW10pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGQgb2YgZGVicmlzKSB7XG4gICAgICBpZiAoIWQuYWxpdmUgJiYgZC5kaXNzb2x2ZSA+PSAxKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGFscGhhID0gZC5hbGl2ZSA/IDEgOiBNYXRoLm1heCgwLCAxIC0gZC5kaXNzb2x2ZSk7XG4gICAgICBjb25zdCBzY2FsZSA9IGQuYWxpdmUgPyAxIDogMSArIGQuZGlzc29sdmUgKiAwLjQ1O1xuXG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyhkLmFuZ2xlKTtcbiAgICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKGQuYW5nbGUpO1xuICAgICAgY29uc3QgcHRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSA9IFtdO1xuICAgICAgZm9yIChjb25zdCB2IG9mIGQudmVydGljZXMpIHtcbiAgICAgICAgcHRzLnB1c2goe1xuICAgICAgICAgIHg6IGQueCArICh2LnggKiBjb3MgLSB2LnkgKiBzaW4pICogc2NhbGUsXG4gICAgICAgICAgeTogZC55ICsgKHYueCAqIHNpbiArIHYueSAqIGNvcykgKiBzY2FsZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChkLmFsaXZlKSB7XG4gICAgICAgIHRoaXMuZW50aXR5R2Z4LmZpbGxTdHlsZSgweDE2Mzg0MCwgMC45ICogYWxwaGEpO1xuICAgICAgICB0aGlzLmRyYXdQb2x5KHRoaXMuZW50aXR5R2Z4LCBwdHMsIHRydWUsIGZhbHNlKTtcblxuICAgICAgICB0aGlzLmVudGl0eUdmeC5saW5lU3R5bGUoMS44LCAweGZmOGE3YSwgMC43MiAqIGFscGhhKTtcbiAgICAgICAgdGhpcy5kcmF3UG9seSh0aGlzLmVudGl0eUdmeCwgcHRzLCBmYWxzZSwgdHJ1ZSk7XG5cbiAgICAgICAgLy8gSW5uZXIgbWluZXJhbCBjb3JlIGhpZ2hsaWdodFxuICAgICAgICB0aGlzLmVudGl0eUdmeC5maWxsU3R5bGUoMHhmZjljOGMsIDAuMjggKiBhbHBoYSk7XG4gICAgICAgIHRoaXMuZW50aXR5R2Z4LmZpbGxDaXJjbGUoZC54LCBkLnksIGQucmFkaXVzICogMC4zNCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBWYXBvcml6aW5nIGNoZW1pY2FsIHJlYWN0aW9uIGRpc3NvbHZlIGdsb3dcbiAgICAgICAgdGhpcy5nbG93R2Z4LmxpbmVTdHlsZSgyLjQsIDB4N2VmZmIyLCBhbHBoYSAqIDAuODUpO1xuICAgICAgICB0aGlzLmRyYXdQb2x5KHRoaXMuZ2xvd0dmeCwgcHRzLCBmYWxzZSwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2hvY2t3YXZlc0FuZFNwYXJrcyhzaG9ja3dhdmVzOiBTaG9ja3dhdmVSaW5nW10sIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByaW5nIG9mIHNob2Nrd2F2ZXMpIHtcbiAgICAgIHRoaXMuZ2xvd0dmeC5saW5lU3R5bGUoNC41LCByaW5nLmNvbG9yLCByaW5nLmFscGhhICogMC45KTtcbiAgICAgIHRoaXMuZ2xvd0dmeC5zdHJva2VDaXJjbGUocmluZy54LCByaW5nLnksIHJpbmcucmFkaXVzKTtcblxuICAgICAgdGhpcy5nbG93R2Z4LmxpbmVTdHlsZSgxLjgsIDB4ZmZmZmZmLCByaW5nLmFscGhhICogMC42NSk7XG4gICAgICB0aGlzLmdsb3dHZnguc3Ryb2tlQ2lyY2xlKHJpbmcueCwgcmluZy55LCByaW5nLnJhZGl1cyAqIDAuOTIpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3Qgc3Agb2Ygc3BhcmtzKSB7XG4gICAgICBjb25zdCB0ID0gc3AubGlmZSAvIHNwLm1heExpZmU7XG4gICAgICB0aGlzLmdsb3dHZnguZmlsbFN0eWxlKHNwLmNvbG9yLCB0ICogMC45NSk7XG4gICAgICB0aGlzLmdsb3dHZnguZmlsbENpcmNsZShzcC54LCBzcC55LCBzcC5zaXplICogKDAuNCArIDAuNiAqIHQpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTd2ltbWVyKHM6IFN3aW1tZXJTdGF0ZSwgdGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gRHJhdyBnbG93aW5nIG1vdGlvbiB0cmFpbFxuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcy50cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHMudHJhaWxbaSAtIDFdO1xuICAgICAgY29uc3QgYiA9IHMudHJhaWxbaV07XG4gICAgICB0aGlzLmdsb3dHZngubGluZVN0eWxlKDIuOCAqIGIuYWxwaGEsIGIuY29sb3IsIGIuYWxwaGEgKiAwLjQ1KTtcbiAgICAgIHRoaXMuZ2xvd0dmeC5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgIH1cblxuICAgIC8vIEVuZ2luZSBzd2FwIG1vcnBoIHJpcHBsZVxuICAgIGlmIChzLnN3YXBSaXBwbGUgPiAwKSB7XG4gICAgICBjb25zdCByID0gMjAgKyAoMSAtIHMuc3dhcFJpcHBsZSkgKiA0MjtcbiAgICAgIHRoaXMuZ2xvd0dmeC5saW5lU3R5bGUoMi41LCAweDM4ZjJlNiwgcy5zd2FwUmlwcGxlICogMC44NSk7XG4gICAgICB0aGlzLmdsb3dHZnguc3Ryb2tlQ2lyY2xlKHMueCwgcy55LCByKTtcbiAgICB9XG5cbiAgICAvLyBCcmllZiBpbnZ1bG5lcmFiaWxpdHkgZmxpY2tlciBhZnRlciBoaXR0aW5nIGRlYnJpc1xuICAgIGlmIChzLmludnVsblRpbWVyID4gMCAmJiBNYXRoLmZsb29yKHRpbWUgKiAxOCkgJSAyID09PSAwKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgY29zID0gTWF0aC5jb3Mocy5hbmdsZSk7XG4gICAgY29uc3Qgc2luID0gTWF0aC5zaW4ocy5hbmdsZSk7XG4gICAgY29uc3QgdG9Xb3JsZCA9IChseDogbnVtYmVyLCBseTogbnVtYmVyKSA9PiAoe1xuICAgICAgeDogcy54ICsgbHggKiBjb3MgLSBseSAqIHNpbixcbiAgICAgIHk6IHMueSArIGx4ICogc2luICsgbHkgKiBjb3MsXG4gICAgfSk7XG5cbiAgICAvLyBTb2Z0IGJpb2x1bWluZXNjZW50IGJvZHkgYXVyYVxuICAgIGNvbnN0IGF1cmFDb2xvciA9XG4gICAgICBzLnByb3B1bHNpb24gPT09ICdjb3Jrc2NyZXcnXG4gICAgICAgID8gMHhmNWI5NDJcbiAgICAgICAgOiBzLnByb3B1bHNpb24gPT09ICd3aGlwJ1xuICAgICAgICAgID8gMHg2ZWY3YjJcbiAgICAgICAgICA6IDB4MzhmMmU2O1xuICAgIHRoaXMuZ2xvd0dmeC5maWxsU3R5bGUoYXVyYUNvbG9yLCAwLjE2KTtcbiAgICB0aGlzLmdsb3dHZnguZmlsbENpcmNsZShzLngsIHMueSwgMjkpO1xuXG4gICAgaWYgKHMucHJvcHVsc2lvbiA9PT0gJ3NjYWxsb3AnKSB7XG4gICAgICAvLyBBcnRpY3VsYXRlZCBnZW9tZXRyaWMgYml2YWx2ZSBzY2FsbG9wOiBzeW1tZXRyaWMgb3BlbmluZy9jbG9zaW5nIGhpbmdlXG4gICAgICBjb25zdCBvcGVuQW5nbGUgPSAwLjIyICsgKDAuNSAtIDAuNSAqIE1hdGguY29zKHMucGhhc2UpKSAqIDAuNzI7XG4gICAgICBjb25zdCBmbGFwTGVuID0gMjg7XG5cbiAgICAgIGNvbnN0IGRyYXdQbGF0ZSA9IChzaWduOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3QgYSA9IHNpZ24gKiBvcGVuQW5nbGU7XG4gICAgICAgIGNvbnN0IHAwID0gdG9Xb3JsZCgxMiwgMCk7XG4gICAgICAgIGNvbnN0IHAxID0gdG9Xb3JsZCgxMiAtIE1hdGguY29zKGEpICogZmxhcExlbiwgTWF0aC5zaW4oYSkgKiBmbGFwTGVuKTtcbiAgICAgICAgY29uc3QgcDIgPSB0b1dvcmxkKDEyIC0gTWF0aC5jb3MoYSAqIDAuNTUpICogKGZsYXBMZW4gKyA0KSwgTWF0aC5zaW4oYSAqIDAuNTUpICogKGZsYXBMZW4gKiAwLjc1KSk7XG4gICAgICAgIGNvbnN0IHB0cyA9IFtwMCwgcDEsIHAyXTtcblxuICAgICAgICB0aGlzLmVudGl0eUdmeC5maWxsU3R5bGUoMHgwYjRjNWMsIDAuOTIpO1xuICAgICAgICB0aGlzLmRyYXdQb2x5KHRoaXMuZW50aXR5R2Z4LCBwdHMsIHRydWUsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5lbnRpdHlHZngubGluZVN0eWxlKDIuMiwgMHgzOGYyZTYsIDAuOTgpO1xuICAgICAgICB0aGlzLmRyYXdQb2x5KHRoaXMuZW50aXR5R2Z4LCBwdHMsIGZhbHNlLCB0cnVlKTtcbiAgICAgIH07XG5cbiAgICAgIGRyYXdQbGF0ZSgxKTtcbiAgICAgIGRyYXdQbGF0ZSgtMSk7XG5cbiAgICAgIC8vIEdsb3dpbmcgaGluZ2UgbnVjbGV1c1xuICAgICAgY29uc3QgY29yZSA9IHRvV29ybGQoMTEsIDApO1xuICAgICAgdGhpcy5lbnRpdHlHZnguZmlsbFN0eWxlKDB4NmVmN2IyLCAxKTtcbiAgICAgIHRoaXMuZW50aXR5R2Z4LmZpbGxDaXJjbGUoY29yZS54LCBjb3JlLnksIDYpO1xuICAgICAgdGhpcy5nbG93R2Z4LmZpbGxTdHlsZSgweDZlZjdiMiwgMC41NSk7XG4gICAgICB0aGlzLmdsb3dHZnguZmlsbENpcmNsZShjb3JlLngsIGNvcmUueSwgMTEpO1xuXG4gICAgICAvLyBWaXN1YWwgcmVjaXByb2NhbC1sb2NrIGluZGljYXRvciByaW5nIGlmIGZsYXBwaW5nIGluIGhvbmV5XG4gICAgICBpZiAocy5zY2FsbG9wTG9ja1RpbWVyID4gMCkge1xuICAgICAgICB0aGlzLmdsb3dHZngubGluZVN0eWxlKDIsIDB4ZmY5ZjQzLCAwLjY1ICogTWF0aC5taW4oMSwgcy5zY2FsbG9wTG9ja1RpbWVyKSk7XG4gICAgICAgIHRoaXMuZ2xvd0dmeC5zdHJva2VDaXJjbGUocy54LCBzLnksIDI2ICsgTWF0aC5zaW4odGltZSAqIDE0KSAqIDMpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAocy5wcm9wdWxzaW9uID09PSAnd2hpcCcpIHtcbiAgICAgIC8vIFRyYXZlbGluZy13YXZlIGZsYWdlbGx1bSByaWJib25cbiAgICAgIGNvbnN0IHNlZ3MgPSAxNDtcbiAgICAgIGNvbnN0IHRhaWxMZW4gPSA0NjtcbiAgICAgIGxldCBwcmV2ID0gdG9Xb3JsZCgtOCwgMCk7XG5cbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IHNlZ3M7IGkrKykge1xuICAgICAgICBjb25zdCB1ID0gaSAvIHNlZ3M7XG4gICAgICAgIGNvbnN0IGx4ID0gLTggLSB1ICogdGFpbExlbjtcbiAgICAgICAgY29uc3QgYW1wID0gKDQgKyAxMiAqIHUpICogKHMudGhydXN0aW5nID8gMS4wIDogMC40NSk7XG4gICAgICAgIGNvbnN0IGx5ID0gTWF0aC5zaW4odSAqIDcuNSAtIHMucGhhc2UpICogYW1wO1xuICAgICAgICBjb25zdCBjdXIgPSB0b1dvcmxkKGx4LCBseSk7XG5cbiAgICAgICAgdGhpcy5nbG93R2Z4LmxpbmVTdHlsZSg1ICogKDEgLSB1ICogMC41KSwgMHgzOGYyZTYsIDAuMzUpO1xuICAgICAgICB0aGlzLmdsb3dHZngubGluZUJldHdlZW4ocHJldi54LCBwcmV2LnksIGN1ci54LCBjdXIueSk7XG5cbiAgICAgICAgdGhpcy5lbnRpdHlHZngubGluZVN0eWxlKDIuNiAqICgxIC0gdSAqIDAuNDUpLCAweDZlZjdiMiwgMC45NSk7XG4gICAgICAgIHRoaXMuZW50aXR5R2Z4LmxpbmVCZXR3ZWVuKHByZXYueCwgcHJldi55LCBjdXIueCwgY3VyLnkpO1xuICAgICAgICBwcmV2ID0gY3VyO1xuICAgICAgfVxuXG4gICAgICAvLyBTdHJlYW1saW5lZCB0ZWFyZHJvcCBnZW9tZXRyaWMgaGVhZFxuICAgICAgY29uc3QgaGVhZFB0cyA9IFtcbiAgICAgICAgdG9Xb3JsZCgxOCwgMCksXG4gICAgICAgIHRvV29ybGQoNiwgMTApLFxuICAgICAgICB0b1dvcmxkKC0xMCwgNyksXG4gICAgICAgIHRvV29ybGQoLTEzLCAwKSxcbiAgICAgICAgdG9Xb3JsZCgtMTAsIC03KSxcbiAgICAgICAgdG9Xb3JsZCg2LCAtMTApLFxuICAgICAgXTtcbiAgICAgIHRoaXMuZW50aXR5R2Z4LmZpbGxTdHlsZSgweDBjNGY1OCwgMC45NSk7XG4gICAgICB0aGlzLmRyYXdQb2x5KHRoaXMuZW50aXR5R2Z4LCBoZWFkUHRzLCB0cnVlLCBmYWxzZSk7XG4gICAgICB0aGlzLmVudGl0eUdmeC5saW5lU3R5bGUoMi4yLCAweDZlZjdiMiwgMSk7XG4gICAgICB0aGlzLmRyYXdQb2x5KHRoaXMuZW50aXR5R2Z4LCBoZWFkUHRzLCBmYWxzZSwgdHJ1ZSk7XG5cbiAgICAgIGNvbnN0IGV5ZSA9IHRvV29ybGQoNywgMCk7XG4gICAgICB0aGlzLmVudGl0eUdmeC5maWxsU3R5bGUoMHhkNmZmZjIsIDEpO1xuICAgICAgdGhpcy5lbnRpdHlHZnguZmlsbENpcmNsZShleWUueCwgZXllLnksIDQpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBSb3RhcnkgQ29ya3NjcmV3OiAzRC1wcm9qZWN0ZWQgcm90YXRpbmcgaGVsaWNhbCBmbGFnZWxsdW1cbiAgICAgIGNvbnN0IHNlZ3MgPSAxODtcbiAgICAgIGNvbnN0IGhlbGl4TGVuID0gNDg7XG4gICAgICBsZXQgcHJldiA9IHRvV29ybGQoLTEwLCAwKTtcblxuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gc2VnczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHUgPSBpIC8gc2VncztcbiAgICAgICAgY29uc3QgdGhldGEgPSB1ICogTWF0aC5QSSAqIDQuNSAtIHMucGhhc2U7XG4gICAgICAgIGNvbnN0IGx4ID0gLTEwIC0gdSAqIGhlbGl4TGVuO1xuICAgICAgICBjb25zdCByYWRpdXMgPSA4LjUgKiAoMC41NSArIDAuNDUgKiBNYXRoLnNpbih1ICogTWF0aC5QSSkpO1xuICAgICAgICBjb25zdCBseSA9IE1hdGguc2luKHRoZXRhKSAqIHJhZGl1cztcbiAgICAgICAgY29uc3QgZGVwdGggPSBNYXRoLmNvcyh0aGV0YSk7IC8vID4gMCBpbiBmcm9udCwgPCAwIGluIGJhY2tcbiAgICAgICAgY29uc3QgY3VyID0gdG9Xb3JsZChseCwgbHkpO1xuXG4gICAgICAgIGNvbnN0IGNvbCA9IGRlcHRoID49IDAgPyAweGZmZDI2OSA6IDB4MjY5OTk2O1xuICAgICAgICBjb25zdCB0aGljayA9IGRlcHRoID49IDAgPyAzLjEgOiAxLjk7XG4gICAgICAgIHRoaXMuZ2xvd0dmeC5saW5lU3R5bGUodGhpY2sgKyAyLjUsIGNvbCwgZGVwdGggPj0gMCA/IDAuMzUgOiAwLjE0KTtcbiAgICAgICAgdGhpcy5nbG93R2Z4LmxpbmVCZXR3ZWVuKHByZXYueCwgcHJldi55LCBjdXIueCwgY3VyLnkpO1xuXG4gICAgICAgIHRoaXMuZW50aXR5R2Z4LmxpbmVTdHlsZSh0aGljaywgY29sLCBkZXB0aCA+PSAwID8gMC45OCA6IDAuNzIpO1xuICAgICAgICB0aGlzLmVudGl0eUdmeC5saW5lQmV0d2VlbihwcmV2LngsIHByZXYueSwgY3VyLngsIGN1ci55KTtcbiAgICAgICAgcHJldiA9IGN1cjtcbiAgICAgIH1cblxuICAgICAgLy8gUm90YXJ5IG1vdG9yIGNvbGxhclxuICAgICAgY29uc3QgY29sbGFyQSA9IHRvV29ybGQoLTEwLCAtNyk7XG4gICAgICBjb25zdCBjb2xsYXJCID0gdG9Xb3JsZCgtMTAsIDcpO1xuICAgICAgdGhpcy5lbnRpdHlHZngubGluZVN0eWxlKDMuMiwgMHhmNWI5NDIsIDEpO1xuICAgICAgdGhpcy5lbnRpdHlHZngubGluZUJldHdlZW4oY29sbGFyQS54LCBjb2xsYXJBLnksIGNvbGxhckIueCwgY29sbGFyQi55KTtcblxuICAgICAgLy8gU3RyZWFtbGluZWQgYmFjdGVyaWFsIGNhcHN1bGUgYm9keVxuICAgICAgY29uc3QgY2FwUHRzID0gW1xuICAgICAgICB0b1dvcmxkKDE4LCAwKSxcbiAgICAgICAgdG9Xb3JsZCgxMywgOC41KSxcbiAgICAgICAgdG9Xb3JsZCgtOSwgOC41KSxcbiAgICAgICAgdG9Xb3JsZCgtMTEsIDApLFxuICAgICAgICB0b1dvcmxkKC05LCAtOC41KSxcbiAgICAgICAgdG9Xb3JsZCgxMywgLTguNSksXG4gICAgICBdO1xuICAgICAgdGhpcy5lbnRpdHlHZnguZmlsbFN0eWxlKDB4MGM0NDUyLCAwLjk1KTtcbiAgICAgIHRoaXMuZHJhd1BvbHkodGhpcy5lbnRpdHlHZngsIGNhcFB0cywgdHJ1ZSwgZmFsc2UpO1xuICAgICAgdGhpcy5lbnRpdHlHZngubGluZVN0eWxlKDIuMiwgMHgzOGYyZTYsIDEpO1xuICAgICAgdGhpcy5kcmF3UG9seSh0aGlzLmVudGl0eUdmeCwgY2FwUHRzLCBmYWxzZSwgdHJ1ZSk7XG5cbiAgICAgIC8vIEdsb3dpbmcgaGVsaWNhbCBlbmVyZ3kgY29yZVxuICAgICAgY29uc3QgY29yZSA9IHRvV29ybGQoNCwgMCk7XG4gICAgICB0aGlzLmVudGl0eUdmeC5maWxsU3R5bGUoMHhmZmQyNjksIDAuOTUpO1xuICAgICAgdGhpcy5lbnRpdHlHZnguZmlsbENpcmNsZShjb3JlLngsIGNvcmUueSwgNC41KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQb2x5KFxuICAgIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10sXG4gICAgZmlsbDogYm9vbGVhbixcbiAgICBzdHJva2U6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgaWYgKHB0cy5sZW5ndGggPCAyKSByZXR1cm47XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGdmeC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgZ2Z4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICBnZnguY2xvc2VQYXRoKCk7XG4gICAgaWYgKGZpbGwpIGdmeC5maWxsUGF0aCgpO1xuICAgIGlmIChzdHJva2UpIGdmeC5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNDYWxsb3V0cyhjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W10pOiB2b2lkIHtcbiAgICAvLyBHcm93IHBvb2wgYXMgbmVlZGVkXG4gICAgd2hpbGUgKHRoaXMuY2FsbG91dFRleHRzLmxlbmd0aCA8IGNhbGxvdXRzLmxlbmd0aCkge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDIxNTFjJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoOCk7XG4gICAgICB0aGlzLmNhbGxvdXRUZXh0cy5wdXNoKHR4dCk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmNhbGxvdXRUZXh0cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5jYWxsb3V0VGV4dHNbaV07XG4gICAgICBpZiAoaSA8IGNhbGxvdXRzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBjID0gY2FsbG91dHNbaV07XG4gICAgICAgIHR4dC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB0eHQuc2V0UG9zaXRpb24oYy54LCBjLnkpO1xuICAgICAgICB0eHQuc2V0VGV4dChjLnRleHQpO1xuICAgICAgICB0eHQuc2V0Q29sb3IoYy5jb2xvcik7XG4gICAgICAgIHR4dC5zZXRBbHBoYShNYXRoLm1pbigxLCAoYy5saWZlIC8gYy5tYXhMaWZlKSAqIDEuNikpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdHh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgdGhpcy5iZ0dmeC5kZXN0cm95KCk7XG4gICAgdGhpcy5nbG93R2Z4LmRlc3Ryb3koKTtcbiAgICB0aGlzLmVudGl0eUdmeC5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy56b25lTGFiZWxzKSBsYmwuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgdHh0IG9mIHRoaXMuY2FsbG91dFRleHRzKSB0eHQuZGVzdHJveSgpO1xuICAgIHRoaXMuem9uZUxhYmVscyA9IFtdO1xuICAgIHRoaXMuY2FsbG91dFRleHRzID0gW107XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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QSxVQUNqQixVQUFVLE1BQU07QUFBQSxVQUNoQixtQkFBbUI7QUFBQSxVQUNuQixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsWUFDTixHQUFHLEtBQUssTUFBTSxLQUFLLE9BQU8sQ0FBQztBQUFBLFlBQzNCLEdBQUcsS0FBSyxNQUFNLEtBQUssT0FBTyxDQUFDO0FBQUEsWUFDM0IsSUFBSSxLQUFLLE1BQU0sS0FBSyxPQUFPLEVBQUU7QUFBQSxZQUM3QixJQUFJLEtBQUssTUFBTSxLQUFLLE9BQU8sRUFBRTtBQUFBLFlBQzdCLFdBQVcsS0FBSyxNQUFNLEtBQUssT0FBTyxTQUFTO0FBQUEsVUFDN0M7QUFBQSxRQUNGO0FBQUEsUUFDQSxLQUFLLENBQUMsWUFBb0IsS0FBSyxJQUFJLE9BQU87QUFBQSxRQUMxQyxPQUFPLE1BQU07QUFDWCxlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsUUFBUSxNQUFNO0FBQ1osZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLGVBQWUsQ0FBQyxTQUF5QixLQUFLLGNBQWMsSUFBSTtBQUFBLFFBQ2hFLFdBQVcsTUFBTSxLQUFLLFVBQVU7QUFBQSxNQUNsQztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUR2ekJBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUk7QUFDRixZQUFNLFNBQVMsTUFBTTtBQUFBLElBQ3ZCLFFBQVE7QUFBQSxJQUVSO0FBRUEsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxRQUFRO0FBQUEsSUFDbEI7QUFFQSxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxDQUFDLE9BQVE7QUFDYixhQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFVBQUUsZUFBZTtBQUNqQixlQUFPLE1BQU0sTUFBTTtBQUFBLE1BQ3JCLENBQUM7QUFDRCxhQUFPLGlCQUFpQix3QkFBd0IsTUFBTTtBQUNwRCxlQUFPLE1BQU0sT0FBTztBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNILENBQUM7QUFBQSxFQUNIO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
