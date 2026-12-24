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

  // ../tmp/pf-build-phaser-shim-5q82Hq/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-5q82Hq/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/config.ts
  var WORLD_W = 1800;
  var WORLD_H = 1200;
  var NEST_X = 900;
  var NEST_Y = 600;
  var CELL_SIZE = 10;
  var GRID_W = WORLD_W / CELL_SIZE;
  var GRID_H = WORLD_H / CELL_SIZE;
  var STREAMS = [
    {
      width: 48,
      points: [
        { x: 520, y: -30 },
        { x: 560, y: 240 },
        { x: 495, y: 520 },
        { x: 575, y: 780 },
        { x: 490, y: 1020 },
        { x: 530, y: 1230 }
      ]
    },
    {
      width: 48,
      points: [
        { x: 1270, y: -30 },
        { x: 1235, y: 250 },
        { x: 1315, y: 550 },
        { x: 1225, y: 840 },
        { x: 1300, y: 1060 },
        { x: 1255, y: 1230 }
      ]
    }
  ];
  var NEST_LEVELS = [
    { level: 1, maxPop: 180, upgradeCost: 45, hatchInterval: 0.72, visualScale: 0.34, nestRadius: 56 },
    { level: 2, maxPop: 280, upgradeCost: 85, hatchInterval: 0.52, visualScale: 0.4, nestRadius: 66 },
    { level: 3, maxPop: 390, upgradeCost: 135, hatchInterval: 0.38, visualScale: 0.47, nestRadius: 76 },
    { level: 4, maxPop: 520, upgradeCost: 195, hatchInterval: 0.28, visualScale: 0.54, nestRadius: 86 },
    { level: 5, maxPop: 650, upgradeCost: null, hatchInterval: 0.22, visualScale: 0.62, nestRadius: 96 }
  ];
  var UPGRADE_COSTS = {
    speed: 40,
    scent: 50,
    gyro: 55,
    major: 20,
    spitter: 25
  };
  var PREY_CONFIGS = {
    beetle: {
      type: "beetle",
      texture: "prey_beetle",
      hp: 190,
      radius: 36,
      speed: 28,
      biomassYield: 42,
      dominanceValue: 16,
      telegraphDuration: 1.35,
      strikeCooldown: 5.5,
      strikeRadius: 88,
      strikeDamage: 24,
      displayScale: 0.42
    },
    arachnid: {
      type: "arachnid",
      texture: "prey_arachnid",
      hp: 300,
      radius: 40,
      speed: 42,
      biomassYield: 64,
      dominanceValue: 22,
      telegraphDuration: 1.2,
      strikeCooldown: 4.8,
      strikeRadius: 102,
      strikeDamage: 32,
      displayScale: 0.46
    },
    scorpion: {
      type: "scorpion",
      texture: "prey_scorpion",
      hp: 680,
      radius: 56,
      speed: 32,
      biomassYield: 140,
      dominanceValue: 38,
      telegraphDuration: 1.45,
      strikeCooldown: 4.4,
      strikeRadius: 138,
      strikeDamage: 46,
      displayScale: 0.46
    }
  };
  var INITIAL_BIOMASS_NODES = [
    // Inner clearing (accessible right away so colony starts strong)
    { x: 745, y: 410, amount: 42 },
    { x: 1065, y: 780, amount: 42 },
    { x: 960, y: 310, amount: 38 },
    { x: 830, y: 890, amount: 38 },
    // Across west stream
    { x: 280, y: 320, amount: 75 },
    { x: 250, y: 840, amount: 75 },
    { x: 340, y: 580, amount: 65 },
    // Across east stream
    { x: 1520, y: 340, amount: 75 },
    { x: 1540, y: 860, amount: 75 },
    { x: 1465, y: 600, amount: 65 }
  ];
  var FOLIAGE_DECOR = [
    { x: 95, y: 100, scale: 0.62, rot: 0.4 },
    { x: 1710, y: 115, scale: 0.68, rot: 1.2 },
    { x: 110, y: 1090, scale: 0.66, rot: 2.1 },
    { x: 1690, y: 1080, scale: 0.64, rot: 0.8 },
    { x: 690, y: 95, scale: 0.52, rot: 1.9 },
    { x: 1100, y: 1110, scale: 0.54, rot: 2.7 },
    { x: 160, y: 610, scale: 0.48, rot: 0.2 },
    { x: 1660, y: 590, scale: 0.5, rot: 1.6 },
    { x: 430, y: 150, scale: 0.42, rot: 2.3 },
    { x: 1380, y: 1030, scale: 0.44, rot: 0.9 }
  ];
  var ARMOR_SPHERE_DURATION = 5.5;
  var ARMOR_SPHERE_COOLDOWN = 13;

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

  // src/audio.ts
  var SwarmAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "superorganism_swarm_muted",
        defaultSfxMinGapMs: 65
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_jungle_pulse.mp3",
        click: "assets/audio/sfx_click.wav",
        bridge: "assets/audio/sfx_bridge.wav",
        sphere: "assets/audio/sfx_sphere.wav",
        hit: "assets/audio/sfx_hit.wav",
        preyDefeat: "assets/audio/sfx_prey_defeat.wav",
        upgrade: "assets/audio/sfx_upgrade.wav",
        antMill: "assets/audio/sfx_antmill_warn.wav",
        acid: "assets/audio/sfx_acid.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.45, jitter: 0.08, minGapMs: 55 });
    }
    playBridge() {
      this.mgr.playSfx("bridge", { volume: 0.42, jitter: 0.1, minGapMs: 240 });
    }
    playSphere() {
      this.mgr.playSfx("sphere", { volume: 0.72, minGapMs: 400 });
    }
    playHit() {
      this.mgr.playSfx("hit", { volume: 0.58, jitter: 0.08, minGapMs: 180 });
    }
    playPreyDefeat() {
      this.mgr.playSfx("preyDefeat", { volume: 0.75, minGapMs: 200 });
    }
    playUpgrade() {
      this.mgr.playSfx("upgrade", { volume: 0.72, minGapMs: 120 });
    }
    playAntMillWarn() {
      this.mgr.playSfx("antMill", { volume: 0.62, minGapMs: 2400 });
    }
    playAcid() {
      this.mgr.playSfx("acid", { volume: 0.32, jitter: 0.14, minGapMs: 160 });
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/hud.ts
  var HudController = class {
    hudRoot = document.getElementById("hud-root");
    titleScreen = document.getElementById("title-screen");
    victoryScreen = document.getElementById("victory-screen");
    gameoverScreen = document.getElementById("gameover-screen");
    antMillBanner = document.getElementById("antmill-banner");
    toastEl = document.getElementById("toast-msg");
    statPop = document.getElementById("stat-pop");
    statBiomass = document.getElementById("stat-biomass");
    statNest = document.getElementById("stat-nest");
    statMill = document.getElementById("stat-mill");
    statDomPct = document.getElementById("stat-dom-pct");
    domBar = document.getElementById("dom-bar");
    statBridges = document.getElementById("stat-bridges");
    statCastes = document.getElementById("stat-castes");
    sliderEvap = document.getElementById("slider-evap");
    sliderBranch = document.getElementById("slider-branch");
    sliderBridge = document.getElementById("slider-bridge");
    valEvap = document.getElementById("val-evap");
    valBranch = document.getElementById("val-branch");
    valBridge = document.getElementById("val-bridge");
    btnSphere = document.getElementById("btn-sphere");
    btnMute = document.getElementById("btn-mute");
    btnRecenter = document.getElementById("btn-recenter");
    upgNest = document.getElementById("upg-nest");
    upgSpeed = document.getElementById("upg-speed");
    upgScent = document.getElementById("upg-scent");
    upgGyro = document.getElementById("upg-gyro");
    upgMajor = document.getElementById("upg-major");
    upgSpitter = document.getElementById("upg-spitter");
    toastTimer = 0;
    constructor(actions) {
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      const hintEl = document.getElementById("title-controls-hint");
      if (hintEl && isCoarse) {
        hintEl.textContent = "Tap floor to pulse pheromone \xB7 Drag to pan \xB7 Use sliders & Armor Sphere button";
      }
      if (isCoarse) {
        this.btnSphere.textContent = "ARMOR SPHERE";
      }
      document.getElementById("btn-start").addEventListener("click", (e) => {
        e.stopPropagation();
        actions.onStart();
      });
      this.titleScreen.addEventListener("click", () => {
        if (!this.titleScreen.classList.contains("hidden")) {
          actions.onStart();
        }
      });
      window.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && !this.titleScreen.classList.contains("hidden")) {
          e.preventDefault();
          actions.onStart();
        }
      });
      document.getElementById("btn-endless").addEventListener("click", () => actions.onContinueEndless());
      document.getElementById("btn-victory-restart").addEventListener("click", () => actions.onRestart());
      document.getElementById("btn-gameover-restart").addEventListener("click", () => actions.onRestart());
      this.btnRecenter.addEventListener("click", () => actions.onRecenter());
      this.btnMute.addEventListener("click", () => {
        const muted = actions.onToggleMute();
        this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
      });
      this.sliderEvap.addEventListener("input", () => {
        const pct = Number(this.sliderEvap.value);
        this.valEvap.textContent = `${pct}%`;
        actions.onParamChange({ evaporationRate: pct / 100 });
      });
      this.sliderBranch.addEventListener("input", () => {
        const pct = Number(this.sliderBranch.value);
        this.valBranch.textContent = `${pct}%`;
        actions.onParamChange({ branchingThreshold: pct / 100 });
      });
      this.sliderBridge.addEventListener("input", () => {
        const pct = Number(this.sliderBridge.value);
        this.valBridge.textContent = `${pct}%`;
        actions.onParamChange({ bridgeRatio: pct / 100 });
      });
      this.btnSphere.addEventListener("click", () => actions.onArmorSphere());
      this.upgNest.addEventListener("click", () => actions.onBuyUpgrade("nest"));
      this.upgSpeed.addEventListener("click", () => actions.onBuyUpgrade("speed"));
      this.upgScent.addEventListener("click", () => actions.onBuyUpgrade("scent"));
      this.upgGyro.addEventListener("click", () => actions.onBuyUpgrade("gyro"));
      this.upgMajor.addEventListener("click", () => actions.onBuyUpgrade("major"));
      this.upgSpitter.addEventListener("click", () => actions.onBuyUpgrade("spitter"));
    }
    showToast(msg) {
      this.toastEl.textContent = msg;
      this.toastEl.classList.add("show");
      window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("show");
      }, 2800);
    }
    syncMuteLabel(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
    }
    render(snap) {
      this.titleScreen.classList.toggle("hidden", snap.screen !== "title");
      this.victoryScreen.classList.toggle("hidden", snap.screen !== "victory");
      this.gameoverScreen.classList.toggle("hidden", snap.screen !== "gameover");
      this.hudRoot.classList.toggle("hidden", snap.screen === "title");
      if (snap.screen === "victory") {
        const el = document.getElementById("victory-summary");
        if (el) {
          el.textContent = `Swarm Population: ${snap.population} \xB7 Giant Prey Overwhelmed: ${snap.preyDefeated} \xB7 Nest Level ${snap.nestLevel}. Ready to push deeper into the rainforest?`;
        }
      }
      this.statPop.textContent = `${snap.population} / ${snap.maxPopulation}`;
      this.statBiomass.textContent = `${snap.biomass}`;
      this.statNest.textContent = `LV ${snap.nestLevel}`;
      this.statDomPct.textContent = `${snap.dominance}%`;
      this.domBar.style.width = `${snap.dominance}%`;
      this.statBridges.textContent = `${snap.bridgingCount} Bridges`;
      this.statCastes.textContent = `${snap.majors} Maj \xB7 ${snap.spitters} Spit`;
      if (snap.antMillActive) {
        this.statMill.textContent = "VORTEX!";
        this.statMill.className = "stat-val danger";
        this.antMillBanner.classList.add("active");
      } else if (snap.antMillRisk > 0.48) {
        this.statMill.textContent = "HIGH";
        this.statMill.className = "stat-val amber";
        this.antMillBanner.classList.remove("active");
      } else if (snap.antMillRisk > 0.25) {
        this.statMill.textContent = "MED";
        this.statMill.className = "stat-val amber";
        this.antMillBanner.classList.remove("active");
      } else {
        this.statMill.textContent = "LOW";
        this.statMill.className = "stat-val emerald";
        this.antMillBanner.classList.remove("active");
      }
      const evapPct = Math.round(snap.params.evaporationRate * 100);
      const branchPct = Math.round(snap.params.branchingThreshold * 100);
      const bridgePct = Math.round(snap.params.bridgeRatio * 100);
      if (Number(this.sliderEvap.value) !== evapPct) {
        this.sliderEvap.value = String(evapPct);
        this.valEvap.textContent = `${evapPct}%`;
      }
      if (Number(this.sliderBranch.value) !== branchPct) {
        this.sliderBranch.value = String(branchPct);
        this.valBranch.textContent = `${branchPct}%`;
      }
      if (Number(this.sliderBridge.value) !== bridgePct) {
        this.sliderBridge.value = String(bridgePct);
        this.valBridge.textContent = `${bridgePct}%`;
      }
      if (snap.armorSphereActive) {
        this.btnSphere.disabled = true;
        this.btnSphere.classList.add("active");
        this.btnSphere.textContent = `ARMOR SPHERE ${snap.armorSphereRemaining.toFixed(1)}s`;
      } else if (snap.armorSphereCooldown > 0) {
        this.btnSphere.disabled = true;
        this.btnSphere.classList.remove("active");
        this.btnSphere.textContent = `SPHERE CD ${Math.ceil(snap.armorSphereCooldown)}s`;
      } else {
        this.btnSphere.disabled = false;
        this.btnSphere.classList.remove("active");
        const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
        this.btnSphere.textContent = isCoarse ? "ARMOR SPHERE" : "ARMOR SPHERE [SPACE]";
      }
      const setBtn = (btn, name, costText, disabled, owned = false) => {
        btn.querySelector(".upg-name").textContent = name;
        btn.querySelector(".upg-cost").textContent = costText;
        btn.disabled = disabled;
        btn.classList.toggle("owned", owned);
      };
      if (snap.nestUpgradeCost === null) {
        setBtn(this.upgNest, "Bivouac Nest MAX", "LV 5 Complete", true, true);
      } else {
        setBtn(
          this.upgNest,
          `Grow Nest (Lv ${snap.nestLevel + 1})`,
          `${snap.nestUpgradeCost} Biomass`,
          snap.biomass < snap.nestUpgradeCost
        );
      }
      setBtn(
        this.upgSpeed,
        "Hyper-Gait Formula",
        snap.upgrades.hyperGait ? "ACTIVE (+65% Spd)" : `${UPGRADE_COSTS.speed} Biomass`,
        snap.upgrades.hyperGait || snap.biomass < UPGRADE_COSTS.speed,
        snap.upgrades.hyperGait
      );
      setBtn(
        this.upgScent,
        "Long-Wave Scent",
        snap.upgrades.longWaveScent ? "ACTIVE (2\xD7 Range)" : `${UPGRADE_COSTS.scent} Biomass`,
        snap.upgrades.longWaveScent || snap.biomass < UPGRADE_COSTS.scent,
        snap.upgrades.longWaveScent
      );
      setBtn(
        this.upgGyro,
        "Gyro-Compass Enzyme",
        snap.upgrades.gyroCompass ? "ACTIVE (Anti-Mill)" : `${UPGRADE_COSTS.gyro} Biomass`,
        snap.upgrades.gyroCompass || snap.biomass < UPGRADE_COSTS.gyro,
        snap.upgrades.gyroCompass
      );
      const atCap = snap.population >= snap.maxPopulation;
      setBtn(
        this.upgMajor,
        "Heavy Majors (\xD73)",
        atCap ? "Nest Full" : `${UPGRADE_COSTS.major} Biomass`,
        atCap || snap.biomass < UPGRADE_COSTS.major
      );
      setBtn(
        this.upgSpitter,
        "Acid Spitters (\xD73)",
        atCap ? "Nest Full" : `${UPGRADE_COSTS.spitter} Biomass`,
        atCap || snap.biomass < UPGRADE_COSTS.spitter
      );
    }
  };

  // src/scenes/SwarmScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var SwarmScene = class extends import_phaser.default.Scene {
    sim;
    onReadyCallback;
    floorTile;
    streamGfx;
    pheromoneCanvasTex;
    pheromoneImg;
    pheromoneImgData;
    nestSprite;
    entityGfx;
    vfxGfx;
    preySprites = /* @__PURE__ */ new Map();
    biomassSprites = /* @__PURE__ */ new Map();
    // Camera controls
    cursors;
    wasd;
    dragging = false;
    dragMoved = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartX = 0;
    camStartY = 0;
    minZoom = 0.52;
    maxZoom = 1.65;
    targetZoom = 0.78;
    animTime = 0;
    onResizeBound = (gameSize) => this.handleResize(gameSize.width, gameSize.height);
    constructor() {
      super({ key: "SwarmScene" });
    }
    bindSimulation(sim, onReady) {
      this.sim = sim;
      this.onReadyCallback = onReady;
    }
    preload() {
      this.load.image("jungle_floor", "assets/backgrounds/jungle_floor.png");
      this.load.image("bivouac_nest", "assets/sprites/bivouac_nest.png");
      this.load.image("prey_beetle", "assets/sprites/prey_beetle.png");
      this.load.image("prey_arachnid", "assets/sprites/prey_arachnid.png");
      this.load.image("prey_scorpion", "assets/sprites/prey_scorpion.png");
      this.load.image("biomass_pod", "assets/sprites/biomass_pod.png");
      this.load.image("foliage_cluster", "assets/sprites/foliage_cluster.png");
    }
    create() {
      this.preySprites.clear();
      this.biomassSprites.clear();
      this.dragging = false;
      this.dragMoved = false;
      this.animTime = 0;
      this.floorTile = this.add.tileSprite(WORLD_W * 0.5, WORLD_H * 0.5, WORLD_W, WORLD_H, "jungle_floor").setDepth(0);
      this.streamGfx = this.add.graphics().setDepth(2);
      this.drawStreams();
      const texKey = "pheromone_field_tex";
      if (this.textures.exists(texKey)) {
        this.pheromoneCanvasTex = this.textures.get(texKey);
      } else {
        this.pheromoneCanvasTex = this.textures.createCanvas(texKey, GRID_W, GRID_H);
      }
      this.pheromoneImgData = this.pheromoneCanvasTex.context.createImageData(GRID_W, GRID_H);
      this.pheromoneImg = this.add.image(WORLD_W * 0.5, WORLD_H * 0.5, texKey).setDisplaySize(WORLD_W, WORLD_H).setBlendMode(import_phaser.default.BlendModes.ADD).setAlpha(0.92).setDepth(4);
      this.nestSprite = this.add.image(NEST_X, NEST_Y, "bivouac_nest").setOrigin(0.5, 0.5).setDepth(7);
      this.entityGfx = this.add.graphics().setDepth(9);
      this.vfxGfx = this.add.graphics().setDepth(14);
      for (const f of FOLIAGE_DECOR) {
        this.add.image(f.x, f.y, "foliage_cluster").setScale(f.scale).setRotation(f.rot).setAlpha(0.92).setDepth(16);
      }
      const cam = this.cameras.main;
      cam.setBounds(0, 0, WORLD_W, WORLD_H);
      cam.centerOn(NEST_X, NEST_Y);
      this.handleResize(this.scale.width, this.scale.height);
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResizeBound);
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE)
        };
        this.wasd.space.on("down", () => {
          this.sim?.triggerArmorSphere();
        });
      }
      this.input.on("pointerdown", (pointer) => {
        this.dragging = true;
        this.dragMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartX = this.cameras.main.scrollX;
        this.camStartY = this.cameras.main.scrollY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.dragging || !pointer.isDown) return;
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) this.dragMoved = true;
        if (this.dragMoved) {
          const z = this.cameras.main.zoom;
          this.cameras.main.scrollX = this.camStartX - dx / z;
          this.cameras.main.scrollY = this.camStartY - dy / z;
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (this.dragging && !this.dragMoved && this.sim) {
          const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          this.sim.pulseAt(worldPt.x, worldPt.y);
        }
        this.dragging = false;
      });
      this.input.on(
        "wheel",
        (_pointer, _objs, _dx, deltaY) => {
          const step = deltaY > 0 ? -0.09 : 0.09;
          this.targetZoom = import_phaser.default.Math.Clamp(this.targetZoom + step, this.minZoom, this.maxZoom);
        }
      );
      this.onReadyCallback?.();
    }
    recenterOnNest() {
      const cam = this.cameras.main;
      if (!cam) return;
      cam.pan(NEST_X, NEST_Y, 320, "Sine.easeOut");
    }
    handleResize(width, height) {
      const cam = this.cameras.main;
      if (!cam) return;
      const fitW = width / WORLD_W;
      const fitH = height / WORLD_H;
      this.minZoom = Math.max(fitW, fitH) * 0.92;
      this.targetZoom = import_phaser.default.Math.Clamp(Math.max(fitW, fitH) * 1.08, this.minZoom, this.maxZoom);
      cam.setZoom(this.targetZoom);
    }
    drawStreams() {
      const g = this.streamGfx;
      g.clear();
      for (const stream of STREAMS) {
        const pts = stream.points;
        g.lineStyle(stream.width + 22, 1446156, 0.78);
        this.strokeSmoothPolyline(g, pts);
        g.lineStyle(stream.width + 12, 4928290, 0.95);
        this.strokeSmoothPolyline(g, pts);
        g.lineStyle(stream.width, 941419, 1);
        this.strokeSmoothPolyline(g, pts);
        g.lineStyle(stream.width * 0.56, 1809066, 0.85);
        this.strokeSmoothPolyline(g, pts);
        g.lineStyle(stream.width * 0.18, 6809849, 0.55);
        this.strokeSmoothPolyline(g, pts);
      }
    }
    strokeSmoothPolyline(g, pts) {
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.strokePath();
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.animTime += dt;
      this.sim.step(dt);
      const cam = this.cameras.main;
      const panSpeed = 480 / cam.zoom;
      if (this.cursors && this.wasd) {
        if (this.cursors.left.isDown || this.wasd.a.isDown) cam.scrollX -= panSpeed * dt;
        if (this.cursors.right.isDown || this.wasd.d.isDown) cam.scrollX += panSpeed * dt;
        if (this.cursors.up.isDown || this.wasd.w.isDown) cam.scrollY -= panSpeed * dt;
        if (this.cursors.down.isDown || this.wasd.s.isDown) cam.scrollY += panSpeed * dt;
      }
      cam.zoom += (this.targetZoom - cam.zoom) * Math.min(1, dt * 10);
      this.renderPheromoneField();
      this.syncNestAndProps();
      this.syncPreySprites();
      this.renderAntsAndVfx();
    }
    renderPheromoneField() {
      const data = this.pheromoneImgData.data;
      const explore = this.sim.exploreGrid;
      const food = this.sim.foodGrid;
      const len = explore.length;
      for (let i = 0; i < len; i++) {
        const e = explore[i];
        const f = food[i];
        const p = i * 4;
        if (e < 0.01 && f < 0.01) {
          data[p] = 0;
          data[p + 1] = 0;
          data[p + 2] = 0;
          data[p + 3] = 0;
          continue;
        }
        const ec = e > 1 ? 1 : e;
        const fc = f > 1 ? 1 : f;
        const r = Math.min(255, ec * 42 + fc * 255);
        const g = Math.min(255, ec * 242 + fc * 184);
        const b = Math.min(255, ec * 160 + fc * 42);
        const a = Math.min(235, Math.max(ec * 175, fc * 225));
        data[p] = r;
        data[p + 1] = g;
        data[p + 2] = b;
        data[p + 3] = a;
      }
      this.pheromoneCanvasTex.context.putImageData(this.pheromoneImgData, 0, 0);
      this.pheromoneCanvasTex.refresh();
    }
    syncNestAndProps() {
      const nestCfg = this.sim.getNestConfig();
      const pulse = 1 + Math.sin(this.animTime * 2.8) * 0.022;
      this.nestSprite.setScale(nestCfg.visualScale * pulse);
      const activeIds = /* @__PURE__ */ new Set();
      for (const node of this.sim.biomassNodes) {
        if (node.amount <= 0 && node.regrowTimer < -100) continue;
        activeIds.add(node.id);
        let sp = this.biomassSprites.get(node.id);
        if (!sp) {
          sp = this.add.image(node.x, node.y, "biomass_pod").setDepth(6);
          this.biomassSprites.set(node.id, sp);
        }
        if (node.amount <= 0) {
          sp.setVisible(false);
        } else {
          sp.setVisible(true);
          const ratio = Math.max(0.38, node.amount / node.maxAmount);
          sp.setScale(0.24 * (0.55 + 0.45 * ratio));
        }
      }
      for (const [id, sp] of this.biomassSprites) {
        if (!activeIds.has(id)) {
          sp.destroy();
          this.biomassSprites.delete(id);
        }
      }
    }
    syncPreySprites() {
      const activeIds = /* @__PURE__ */ new Set();
      for (const p of this.sim.prey) {
        activeIds.add(p.id);
        let sp = this.preySprites.get(p.id);
        const cfg = PREY_CONFIGS[p.type];
        if (!sp) {
          sp = this.add.image(p.x, p.y, cfg.texture).setOrigin(0.5, 0.5).setScale(cfg.displayScale).setDepth(11);
          this.preySprites.set(p.id, sp);
        }
        sp.setPosition(p.x, p.y);
        const wiggle = Math.sin(p.wigglePhase) * 0.05;
        sp.setRotation(p.angle + wiggle);
        if (p.hitFlash > 0) {
          sp.setTint(16777215).setTintMode(import_phaser.default.TintModes.FILL);
        } else if (p.acidMeltTimer > 0) {
          sp.setTint(11009902).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        } else {
          sp.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      for (const [id, sp] of this.preySprites) {
        if (!activeIds.has(id)) {
          sp.destroy();
          this.preySprites.delete(id);
        }
      }
    }
    renderAntsAndVfx() {
      const g = this.entityGfx;
      const v = this.vfxGfx;
      g.clear();
      v.clear();
      const bridgeAnts = this.sim.ants.filter((a) => a.state === "bridging");
      g.lineStyle(5, 10242586, 0.85);
      for (let i = 0; i < bridgeAnts.length; i++) {
        const a = bridgeAnts[i];
        for (let j = i + 1; j < bridgeAnts.length; j++) {
          const b = bridgeAnts[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (dx * dx + dy * dy <= 38 * 38) {
            g.lineBetween(a.x, a.y, b.x, b.y);
          }
        }
      }
      g.fillStyle(13135400, 0.82);
      for (const ant of bridgeAnts) {
        g.fillCircle(ant.x, ant.y, 9.5);
      }
      for (const ant of this.sim.ants) {
        const cos = Math.cos(ant.angle);
        const sin = Math.sin(ant.angle);
        if (ant.caste === "major") {
          const bodyLen = 5.4;
          g.fillStyle(5381388, 1);
          g.fillCircle(ant.x - cos * bodyLen, ant.y - sin * bodyLen, 4.4);
          g.fillStyle(14248743, 1);
          g.fillCircle(ant.x, ant.y, 3.6);
          g.fillStyle(16758832, 1);
          g.fillCircle(ant.x + cos * bodyLen, ant.y + sin * bodyLen, 3.4);
        } else if (ant.caste === "spitter") {
          const bodyLen = 4.6;
          g.fillStyle(8257346, 1);
          g.fillCircle(ant.x - cos * bodyLen, ant.y - sin * bodyLen, 4.2);
          g.fillStyle(1469254, 1);
          g.fillCircle(ant.x, ant.y, 2.7);
          g.fillStyle(3076768, 1);
          g.fillCircle(ant.x + cos * (bodyLen * 0.9), ant.y + sin * (bodyLen * 0.9), 2.6);
        } else {
          const bodyLen = 3.5;
          const bodyColor = ant.state === "bridging" ? 16096779 : ant.state === "sphere" ? 16763735 : 12732701;
          g.fillStyle(7021072, 1);
          g.fillCircle(ant.x - cos * bodyLen, ant.y - sin * bodyLen, 2.7);
          g.fillStyle(bodyColor, 1);
          g.fillCircle(ant.x, ant.y, 2.2);
          g.fillStyle(16749645, 1);
          g.fillCircle(ant.x + cos * bodyLen, ant.y + sin * bodyLen, 2);
          if (ant.carrying > 0) {
            g.fillStyle(16765516, 1);
            g.fillCircle(ant.x + cos * (bodyLen + 3.2), ant.y + sin * (bodyLen + 3.2), 2.5);
          }
        }
      }
      if (this.sim.armorSphereRemaining > 0) {
        const pulse = 0.65 + 0.35 * Math.sin(this.animTime * 9);
        for (const sc of this.sim.sphereCenters) {
          v.lineStyle(3.5, 16758832, 0.88 * pulse);
          v.strokeCircle(sc.x, sc.y, 48);
          v.fillStyle(16758832, 0.14 * pulse);
          v.fillCircle(sc.x, sc.y, 48);
          v.lineStyle(2, 3076768, 0.65);
          v.strokeCircle(sc.x, sc.y, 55);
        }
      }
      for (const p of this.sim.prey) {
        if (p.telegraphTimer > 0) {
          const prog = Math.min(1, p.telegraphTimer / p.telegraphDuration);
          v.fillStyle(16726862, 0.12 + 0.16 * prog);
          v.fillCircle(p.x, p.y, p.strikeRadius * prog);
          v.lineStyle(3, 16730972, 0.9);
          v.strokeCircle(p.x, p.y, p.strikeRadius);
          v.lineStyle(2, 16758832, 0.85);
          v.strokeCircle(p.x, p.y, p.strikeRadius * prog);
        }
        const barW = p.type === "scorpion" ? 88 : 62;
        const barH = 7;
        const bx = p.x - barW * 0.5;
        const by = p.y - p.radius - 18;
        const ratio = Math.max(0, p.hp / p.maxHp);
        v.fillStyle(728856, 0.88);
        v.fillRoundedRect(bx - 2, by - 2, barW + 4, barH + 4, 4);
        v.fillStyle(p.type === "scorpion" ? 16758832 : 16734815, 1);
        v.fillRoundedRect(bx, by, barW * ratio, barH, 3);
      }
      for (const glob of this.sim.acidGlobs) {
        v.fillStyle(9305935, 0.95);
        v.fillCircle(glob.x, glob.y, 4.5);
        v.fillStyle(15400912, 1);
        v.fillCircle(glob.x, glob.y, 2);
      }
      for (const sw of this.sim.shockwaves) {
        v.lineStyle(4, sw.color, sw.alpha);
        v.strokeCircle(sw.x, sw.y, sw.radius);
      }
      for (const pulse of this.sim.pulses) {
        const t = pulse.age / pulse.duration;
        const color = pulse.kind === "disrupt" ? 3076768 : 16758832;
        v.lineStyle(3, color, 1 - t);
        v.strokeCircle(pulse.x, pulse.y, 12 + t * 58);
      }
      if (this.sim.antMill) {
        const m = this.sim.antMill;
        const spin = this.animTime * 3.8;
        v.fillStyle(16726862, 0.14);
        v.fillCircle(m.x, m.y, m.radius);
        v.lineStyle(3, 16730972, 0.9);
        v.strokeCircle(m.x, m.y, m.radius);
        v.lineStyle(3.2, 16758832, 0.92);
        for (let arm = 0; arm < 3; arm++) {
          const baseA = spin + arm * Math.PI * 2 / 3;
          v.beginPath();
          for (let s = 0; s <= 14; s++) {
            const frac = s / 14;
            const r = 10 + frac * (m.radius - 10);
            const a = baseA + frac * 2.4;
            const sx = m.x + Math.cos(a) * r;
            const sy = m.y + Math.sin(a) * r;
            if (s === 0) v.moveTo(sx, sy);
            else v.lineTo(sx, sy);
          }
          v.strokePath();
        }
      }
    }
  };

  // src/simulation.ts
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function distToSegmentSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 1e-4) return (px - ax) * (px - ax) + (py - ay) * (py - ay);
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const cx = ax + t * dx;
    const cy = ay + t * dy;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
  }
  var SwarmSimulation = class {
    screen = "title";
    paused = false;
    endlessMode = false;
    params = {
      evaporationRate: 0.42,
      branchingThreshold: 0.38,
      bridgeRatio: 0.18
    };
    upgrades = {
      nestLevel: 1,
      hyperGait: false,
      longWaveScent: false,
      gyroCompass: false
    };
    biomass = 25;
    totalBiomassCollected = 0;
    dominance = 0;
    preyDefeated = 0;
    elapsedSeconds = 0;
    ants = [];
    prey = [];
    biomassNodes = [];
    acidGlobs = [];
    shockwaves = [];
    pulses = [];
    antMill = null;
    antMillRisk = 0;
    armorSphereRemaining = 0;
    armorSphereCooldown = 0;
    sphereCenters = [];
    // Grids (GRID_W * GRID_H = 180 * 120)
    exploreGrid = new Float32Array(GRID_W * GRID_H);
    foodGrid = new Float32Array(GRID_W * GRID_H);
    waterGrid = new Uint8Array(GRID_W * GRID_H);
    bridgeGrid = new Uint8Array(GRID_W * GRID_H);
    nextId = 1;
    rngState = 133742;
    hatchTimer = 0;
    millCheckTimer = 0;
    bridgeRebuildTimer = 0;
    endlessSpawnTimer = 0;
    phase2Spawned = false;
    bossSpawned = false;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.buildWaterMask();
      this.reset("title");
    }
    rand() {
      let t = this.rngState += 1831565813;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    buildWaterMask() {
      this.waterGrid.fill(0);
      for (let gy = 0; gy < GRID_H; gy++) {
        const wy = gy * CELL_SIZE + CELL_SIZE * 0.5;
        for (let gx = 0; gx < GRID_W; gx++) {
          const wx = gx * CELL_SIZE + CELL_SIZE * 0.5;
          for (const stream of STREAMS) {
            const halfW = stream.width * 0.5;
            const halfWSq = halfW * halfW;
            for (let i = 0; i < stream.points.length - 1; i++) {
              const a = stream.points[i];
              const b = stream.points[i + 1];
              if (distToSegmentSq(wx, wy, a.x, a.y, b.x, b.y) <= halfWSq) {
                this.waterGrid[gy * GRID_W + gx] = 1;
                break;
              }
            }
          }
        }
      }
    }
    reset(initialScreen = "playing") {
      this.rngState = 133742;
      this.nextId = 1;
      this.screen = initialScreen;
      this.paused = false;
      this.endlessMode = false;
      this.params = {
        evaporationRate: 0.42,
        branchingThreshold: 0.38,
        bridgeRatio: 0.18
      };
      this.upgrades = {
        nestLevel: 1,
        hyperGait: false,
        longWaveScent: false,
        gyroCompass: false
      };
      this.biomass = 25;
      this.totalBiomassCollected = 0;
      this.dominance = 0;
      this.preyDefeated = 0;
      this.elapsedSeconds = 0;
      this.ants = [];
      this.prey = [];
      this.biomassNodes = [];
      this.acidGlobs = [];
      this.shockwaves = [];
      this.pulses = [];
      this.antMill = null;
      this.antMillRisk = 0;
      this.armorSphereRemaining = 0;
      this.armorSphereCooldown = 0;
      this.sphereCenters = [];
      this.hatchTimer = 0;
      this.millCheckTimer = 0;
      this.bridgeRebuildTimer = 0;
      this.endlessSpawnTimer = 0;
      this.phase2Spawned = false;
      this.bossSpawned = false;
      this.exploreGrid.fill(0);
      this.foodGrid.fill(0);
      this.bridgeGrid.fill(0);
      for (const def of INITIAL_BIOMASS_NODES) {
        this.biomassNodes.push({
          id: this.nextId++,
          x: def.x,
          y: def.y,
          amount: def.amount,
          maxAmount: def.amount,
          radius: 30,
          regrowTimer: 0
        });
      }
      this.spawnPrey("beetle", 910, 230);
      this.spawnPrey("beetle", 310, 470);
      this.spawnPrey("beetle", 1490, 480);
      for (let i = 0; i < 125; i++) {
        const ang = i / 125 * Math.PI * 2 + (this.rand() - 0.5) * 0.2;
        const dist = 36 + this.rand() * 145;
        this.spawnAnt("worker", NEST_X + Math.cos(ang) * dist, NEST_Y + Math.sin(ang) * dist, ang);
      }
      for (let i = 0; i < 3; i++) {
        const ang = i / 3 * Math.PI * 2;
        this.spawnAnt("major", NEST_X + Math.cos(ang) * 58, NEST_Y + Math.sin(ang) * 58, ang);
      }
      for (let i = 0; i < 4; i++) {
        const node = this.biomassNodes[i];
        for (let s = 0; s <= 18; s++) {
          const t = s / 18;
          const px = NEST_X + (node.x - NEST_X) * t;
          const py = NEST_Y + (node.y - NEST_Y) * t;
          this.depositGrid(this.exploreGrid, px, py, 0.55);
        }
      }
      this.callbacks.onScreenChange?.(this.screen);
    }
    startPlaying() {
      if (this.screen === "title") {
        this.screen = "playing";
        this.callbacks.onScreenChange?.(this.screen);
      }
    }
    continueEndless() {
      this.endlessMode = true;
      this.screen = "playing";
      this.callbacks.onToast?.("Endless Mode Active \u2014 Apex Predators Incoming!");
      this.spawnPrey("arachnid", 270, 740);
      this.spawnPrey("scorpion", 1520, 620);
      this.callbacks.onScreenChange?.(this.screen);
    }
    getNestConfig() {
      return NEST_LEVELS[clamp(this.upgrades.nestLevel - 1, 0, NEST_LEVELS.length - 1)];
    }
    spawnAnt(caste, x, y, angle) {
      const a = angle ?? this.rand() * Math.PI * 2;
      const maxHp = caste === "major" ? 88 : caste === "spitter" ? 32 : 18;
      const ant = {
        id: this.nextId++,
        x,
        y,
        angle: a,
        caste,
        state: "forage",
        hp: maxHp,
        maxHp,
        carrying: 0,
        stamina: 1,
        turnAccum: 0,
        attackCooldown: 0,
        bridgeCell: -1,
        sphereAnchorX: NEST_X,
        sphereAnchorY: NEST_Y,
        sphereAngle: a,
        legPhase: this.rand() * Math.PI * 2
      };
      this.ants.push(ant);
      return ant;
    }
    spawnPrey(type, x, y) {
      const cfg = PREY_CONFIGS[type];
      const p = {
        id: this.nextId++,
        type,
        x,
        y,
        homeX: x,
        homeY: y,
        angle: this.rand() * Math.PI * 2,
        hp: cfg.hp,
        maxHp: cfg.hp,
        radius: cfg.radius,
        speed: cfg.speed,
        biomassYield: cfg.biomassYield,
        dominanceValue: cfg.dominanceValue,
        strikeCooldown: cfg.strikeCooldown * (0.6 + this.rand() * 0.4),
        telegraphTimer: 0,
        telegraphDuration: cfg.telegraphDuration,
        strikeRadius: cfg.strikeRadius,
        strikeDamage: cfg.strikeDamage,
        hitFlash: 0,
        acidMeltTimer: 0,
        wigglePhase: this.rand() * Math.PI * 2
      };
      this.prey.push(p);
      return p;
    }
    setParams(partial) {
      if (partial.evaporationRate !== void 0) {
        this.params.evaporationRate = clamp(partial.evaporationRate, 0.05, 1);
      }
      if (partial.branchingThreshold !== void 0) {
        this.params.branchingThreshold = clamp(partial.branchingThreshold, 0.05, 1);
      }
      if (partial.bridgeRatio !== void 0) {
        this.params.bridgeRatio = clamp(partial.bridgeRatio, 0, 0.45);
      }
    }
    pulseAt(wx, wy) {
      if (this.screen !== "playing") return;
      if (this.antMill) {
        const dx = wx - this.antMill.x;
        const dy = wy - this.antMill.y;
        if (dx * dx + dy * dy <= (this.antMill.radius + 75) * (this.antMill.radius + 75)) {
          this.disruptAntMill(this.antMill.x, this.antMill.y);
          return;
        }
      }
      this.pulses.push({ x: wx, y: wy, age: 0, duration: 0.9, kind: "attract" });
      const radiusCells = 5;
      const cgx = Math.floor(wx / CELL_SIZE);
      const cgy = Math.floor(wy / CELL_SIZE);
      for (let dy = -radiusCells; dy <= radiusCells; dy++) {
        for (let dx = -radiusCells; dx <= radiusCells; dx++) {
          const gx = cgx + dx;
          const gy = cgy + dy;
          if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) continue;
          const d = Math.hypot(dx, dy);
          if (d <= radiusCells) {
            const strength = (1 - d / radiusCells) * 0.9;
            const idx = gy * GRID_W + gx;
            this.foodGrid[idx] = Math.min(1.5, this.foodGrid[idx] + strength);
            this.exploreGrid[idx] = Math.min(1.5, this.exploreGrid[idx] + strength * 0.6);
          }
        }
      }
    }
    disruptAntMill(x, y) {
      this.pulses.push({ x, y, age: 0, duration: 1, kind: "disrupt" });
      const cgx = Math.floor(x / CELL_SIZE);
      const cgy = Math.floor(y / CELL_SIZE);
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const gx = cgx + dx;
          const gy = cgy + dy;
          if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) continue;
          if (dx * dx + dy * dy <= 81) {
            this.exploreGrid[gy * GRID_W + gx] *= 0.12;
          }
        }
      }
      for (const ant of this.ants) {
        const dx = ant.x - x;
        const dy = ant.y - y;
        if (dx * dx + dy * dy <= 115 * 115) {
          ant.angle = Math.atan2(dy, dx) + (this.rand() - 0.5) * 0.7;
          ant.turnAccum = 0;
          ant.stamina = Math.min(1, ant.stamina + 0.45);
        }
      }
      this.antMill = null;
      this.antMillRisk = Math.max(0, this.antMillRisk - 0.5);
      this.callbacks.onToast?.("Ant Mill Disrupted!");
    }
    triggerArmorSphere() {
      if (this.screen !== "playing") return false;
      if (this.armorSphereCooldown > 0 || this.armorSphereRemaining > 0) return false;
      this.armorSphereRemaining = ARMOR_SPHERE_DURATION;
      this.armorSphereCooldown = ARMOR_SPHERE_COOLDOWN;
      this.sphereCenters = [];
      for (const p of this.prey) {
        let nearby = 0;
        for (const ant of this.ants) {
          const dx = ant.x - p.x;
          const dy = ant.y - p.y;
          if (dx * dx + dy * dy < 160 * 160) nearby++;
        }
        if (nearby >= 6) {
          this.sphereCenters.push({ x: p.x, y: p.y, radius: p.radius + 26 });
        }
      }
      if (this.sphereCenters.length === 0) {
        this.sphereCenters.push({ x: NEST_X, y: NEST_Y, radius: this.getNestConfig().nestRadius + 24 });
      }
      for (const ant of this.ants) {
        if (ant.state === "bridging") continue;
        for (const sc of this.sphereCenters) {
          const dx = ant.x - sc.x;
          const dy = ant.y - sc.y;
          if (dx * dx + dy * dy <= (sc.radius + 95) * (sc.radius + 95)) {
            ant.state = "sphere";
            ant.sphereAnchorX = sc.x;
            ant.sphereAnchorY = sc.y;
            ant.sphereAngle = Math.atan2(dy, dx);
            break;
          }
        }
      }
      this.callbacks.onArmorSphere?.();
      this.callbacks.onToast?.("Armor Sphere Engaged \u2014 85% Strike Absorption!");
      return true;
    }
    buyUpgrade(kind) {
      if (this.screen !== "playing") return false;
      if (kind === "nest") {
        const cfg = this.getNestConfig();
        if (cfg.upgradeCost === null || this.biomass < cfg.upgradeCost) return false;
        this.biomass -= cfg.upgradeCost;
        this.upgrades.nestLevel += 1;
        for (let i = 0; i < 18; i++) {
          const a = this.rand() * Math.PI * 2;
          this.spawnAnt("worker", NEST_X + Math.cos(a) * 32, NEST_Y + Math.sin(a) * 32, a);
        }
        this.callbacks.onUpgrade?.();
        this.callbacks.onToast?.(`Bivouac Nest Expanded to Level ${this.upgrades.nestLevel}!`);
        return true;
      }
      if (kind === "speed") {
        if (this.upgrades.hyperGait || this.biomass < UPGRADE_COSTS.speed) return false;
        this.biomass -= UPGRADE_COSTS.speed;
        this.upgrades.hyperGait = true;
        this.callbacks.onUpgrade?.();
        this.callbacks.onToast?.("Hyper-Gait Formula Active: +65% March Speed!");
        return true;
      }
      if (kind === "scent") {
        if (this.upgrades.longWaveScent || this.biomass < UPGRADE_COSTS.scent) return false;
        this.biomass -= UPGRADE_COSTS.scent;
        this.upgrades.longWaveScent = true;
        this.callbacks.onUpgrade?.();
        this.callbacks.onToast?.("Long-Wave Scent Active: 2\xD7 Pheromone Range!");
        return true;
      }
      if (kind === "gyro") {
        if (this.upgrades.gyroCompass || this.biomass < UPGRADE_COSTS.gyro) return false;
        this.biomass -= UPGRADE_COSTS.gyro;
        this.upgrades.gyroCompass = true;
        if (this.antMill) this.disruptAntMill(this.antMill.x, this.antMill.y);
        this.callbacks.onUpgrade?.();
        this.callbacks.onToast?.("Gyro-Compass Enzyme Active: Ant-Mill Resistant!");
        return true;
      }
      if (kind === "major") {
        if (this.biomass < UPGRADE_COSTS.major) return false;
        if (this.ants.length >= this.getNestConfig().maxPop) {
          this.callbacks.onToast?.("Nest at Max Capacity \u2014 Grow Nest!");
          return false;
        }
        this.biomass -= UPGRADE_COSTS.major;
        for (let i = 0; i < 3; i++) {
          const a = this.rand() * Math.PI * 2;
          this.spawnAnt("major", NEST_X + Math.cos(a) * 38, NEST_Y + Math.sin(a) * 38, a);
        }
        this.callbacks.onUpgrade?.();
        this.callbacks.onToast?.("3 Heavy Armor Majors Hatched!");
        return true;
      }
      if (kind === "spitter") {
        if (this.biomass < UPGRADE_COSTS.spitter) return false;
        if (this.ants.length >= this.getNestConfig().maxPop) {
          this.callbacks.onToast?.("Nest at Max Capacity \u2014 Grow Nest!");
          return false;
        }
        this.biomass -= UPGRADE_COSTS.spitter;
        for (let i = 0; i < 3; i++) {
          const a = this.rand() * Math.PI * 2;
          this.spawnAnt("spitter", NEST_X + Math.cos(a) * 38, NEST_Y + Math.sin(a) * 38, a);
        }
        this.callbacks.onUpgrade?.();
        this.callbacks.onToast?.("3 Acidic Spitters Hatched!");
        return true;
      }
      return false;
    }
    depositGrid(grid, wx, wy, amount) {
      const gx = Math.floor(wx / CELL_SIZE);
      const gy = Math.floor(wy / CELL_SIZE);
      if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) return;
      const idx = gy * GRID_W + gx;
      const next = grid[idx] + amount;
      grid[idx] = next > 1.6 ? 1.6 : next;
      const halo = amount * 0.28;
      if (gx > 0) grid[idx - 1] = Math.min(1.6, grid[idx - 1] + halo);
      if (gx < GRID_W - 1) grid[idx + 1] = Math.min(1.6, grid[idx + 1] + halo);
      if (gy > 0) grid[idx - GRID_W] = Math.min(1.6, grid[idx - GRID_W] + halo);
      if (gy < GRID_H - 1) grid[idx + GRID_W] = Math.min(1.6, grid[idx + GRID_W] + halo);
    }
    sampleGrid(grid, wx, wy) {
      const gx = Math.floor(wx / CELL_SIZE);
      const gy = Math.floor(wy / CELL_SIZE);
      if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) return 0;
      return grid[gy * GRID_W + gx];
    }
    isWaterAt(wx, wy) {
      const gx = Math.floor(wx / CELL_SIZE);
      const gy = Math.floor(wy / CELL_SIZE);
      if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) return false;
      return this.waterGrid[gy * GRID_W + gx] === 1;
    }
    isBridgedAt(wx, wy) {
      const gx = Math.floor(wx / CELL_SIZE);
      const gy = Math.floor(wy / CELL_SIZE);
      if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) return false;
      return this.bridgeGrid[gy * GRID_W + gx] > 0;
    }
    rebuildBridgeGrid() {
      this.bridgeGrid.fill(0);
      for (const ant of this.ants) {
        if (ant.state !== "bridging") continue;
        const cgx = Math.floor(ant.x / CELL_SIZE);
        const cgy = Math.floor(ant.y / CELL_SIZE);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const gx = cgx + dx;
            const gy = cgy + dy;
            if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) continue;
            if (dx * dx + dy * dy <= 5) {
              this.bridgeGrid[gy * GRID_W + gx] = 1;
            }
          }
        }
      }
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(dt, 0.05);
      const isPlaying = this.screen === "playing";
      if (isPlaying) {
        this.elapsedSeconds += clampedDt;
      }
      const exploreDecay = Math.exp(-(0.03 + this.params.evaporationRate * 0.92) * clampedDt);
      const foodDecay = Math.exp(-(0.025 + this.params.evaporationRate * 0.68) * clampedDt);
      for (let i = 0; i < this.exploreGrid.length; i++) {
        const e = this.exploreGrid[i] * exploreDecay;
        this.exploreGrid[i] = e < 4e-3 ? 0 : e;
        const f = this.foodGrid[i] * foodDecay;
        this.foodGrid[i] = f < 4e-3 ? 0 : f;
      }
      if (this.armorSphereCooldown > 0) {
        this.armorSphereCooldown = Math.max(0, this.armorSphereCooldown - clampedDt);
      }
      if (this.armorSphereRemaining > 0) {
        this.armorSphereRemaining = Math.max(0, this.armorSphereRemaining - clampedDt);
        if (this.armorSphereRemaining === 0) {
          this.sphereCenters = [];
          for (const ant of this.ants) {
            if (ant.state === "sphere") ant.state = "forage";
          }
        }
      }
      const nestCfg = this.getNestConfig();
      if (isPlaying && this.ants.length > 0 && this.ants.length < nestCfg.maxPop) {
        this.hatchTimer += clampedDt;
        if (this.hatchTimer >= nestCfg.hatchInterval) {
          this.hatchTimer -= nestCfg.hatchInterval;
          const a = this.rand() * Math.PI * 2;
          this.spawnAnt("worker", NEST_X + Math.cos(a) * 24, NEST_Y + Math.sin(a) * 24, a);
        }
      }
      this.bridgeRebuildTimer += clampedDt;
      if (this.bridgeRebuildTimer >= 0.15) {
        this.bridgeRebuildTimer = 0;
        const workers = this.ants.filter((a) => a.caste === "worker");
        const maxBridges = Math.floor(workers.length * this.params.bridgeRatio);
        let bridging = 0;
        for (const a of this.ants) {
          if (a.state === "bridging") {
            bridging++;
            if (bridging > maxBridges) {
              a.state = "forage";
              a.bridgeCell = -1;
            }
          }
        }
        this.rebuildBridgeGrid();
      }
      for (const node of this.biomassNodes) {
        if (node.amount <= 0) {
          node.regrowTimer += clampedDt;
          if (node.regrowTimer >= 22) {
            node.regrowTimer = 0;
            node.amount = Math.round(node.maxAmount * 0.75);
          }
        } else {
          this.depositGrid(this.foodGrid, node.x, node.y, 0.22 * clampedDt);
        }
      }
      this.updateAnts(clampedDt, isPlaying);
      this.updateAcidGlobs(clampedDt);
      if (isPlaying) {
        this.updatePrey(clampedDt);
        this.updateProgression(clampedDt);
      }
      this.millCheckTimer += clampedDt;
      if (this.millCheckTimer >= 0.4) {
        this.millCheckTimer = 0;
        this.evaluateAntMill(isPlaying);
      }
      if (this.antMill) {
        this.antMill.age += clampedDt;
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.age += clampedDt;
        const t = sw.age / sw.duration;
        if (t >= 1) {
          this.shockwaves.splice(i, 1);
        } else {
          sw.radius = sw.maxRadius * (0.2 + 0.8 * t);
          sw.alpha = 1 - t;
        }
      }
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const p = this.pulses[i];
        p.age += clampedDt;
        if (p.age >= p.duration) this.pulses.splice(i, 1);
      }
      if (isPlaying && this.ants.length === 0) {
        this.screen = "gameover";
        this.callbacks.onScreenChange?.("gameover");
      }
    }
    updateAnts(dt, isPlaying) {
      const speedMult = this.upgrades.hyperGait ? 1.65 : 1;
      const sensorDist = this.upgrades.longWaveScent ? 44 : 24;
      const sensorAngle = 0.56;
      const nestRadius = this.getNestConfig().nestRadius;
      let workerCount = 0;
      let bridgingCount = 0;
      for (const a of this.ants) {
        if (a.caste === "worker") workerCount++;
        if (a.state === "bridging") bridgingCount++;
      }
      const maxBridges = Math.floor(workerCount * this.params.bridgeRatio);
      for (let i = this.ants.length - 1; i >= 0; i--) {
        const ant = this.ants[i];
        if (ant.hp <= 0) {
          this.ants.splice(i, 1);
          continue;
        }
        if (ant.attackCooldown > 0) ant.attackCooldown -= dt;
        ant.legPhase += dt * (ant.state === "bridging" ? 2.5 : 14 * speedMult);
        if (ant.state === "bridging") {
          ant.stamina = Math.min(1, ant.stamina + dt * 0.1);
          continue;
        }
        if (ant.state === "sphere") {
          ant.sphereAngle += dt * 4.8;
          const targetX = ant.sphereAnchorX + Math.cos(ant.sphereAngle) * 46;
          const targetY = ant.sphereAnchorY + Math.sin(ant.sphereAngle) * 46;
          ant.x += (targetX - ant.x) * Math.min(1, dt * 8);
          ant.y += (targetY - ant.y) * Math.min(1, dt * 8);
          ant.angle = ant.sphereAngle + Math.PI * 0.5;
          continue;
        }
        let baseSpeed = ant.caste === "major" ? 76 : ant.caste === "spitter" ? 84 : 96;
        baseSpeed *= speedMult;
        const onWater = this.isWaterAt(ant.x, ant.y);
        const onBridge = onWater && this.isBridgedAt(ant.x, ant.y);
        if (onBridge) baseSpeed *= 1.48;
        const prevAngle = ant.angle;
        if (ant.state === "return") {
          const dxNest = NEST_X - ant.x;
          const dyNest = NEST_Y - ant.y;
          const distNest = Math.hypot(dxNest, dyNest);
          if (distNest <= nestRadius * 0.85) {
            this.biomass += ant.carrying;
            this.totalBiomassCollected += ant.carrying;
            ant.carrying = 0;
            ant.state = "forage";
            ant.angle += Math.PI + (this.rand() - 0.5) * 0.7;
            continue;
          }
          const desired = Math.atan2(dyNest, dxNest);
          let diff = desired - ant.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          ant.angle += clamp(diff, -5.2 * dt, 5.2 * dt) + (this.rand() - 0.5) * 0.6 * dt;
          this.depositGrid(this.foodGrid, ant.x, ant.y, 1.15 * dt);
        } else {
          let engagedPrey = null;
          let nearestPreyDist = ant.caste === "spitter" ? 148 : 115;
          if (isPlaying) {
            for (const p of this.prey) {
              const d = Math.hypot(p.x - ant.x, p.y - ant.y);
              if (d < nearestPreyDist) {
                nearestPreyDist = d;
                engagedPrey = p;
              }
            }
          }
          if (engagedPrey) {
            const toPrey = Math.atan2(engagedPrey.y - ant.y, engagedPrey.x - ant.x);
            let diff = toPrey - ant.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            ant.angle += clamp(diff, -7.5 * dt, 7.5 * dt);
            this.depositGrid(this.foodGrid, ant.x, ant.y, 1.35 * dt);
            if (ant.caste === "spitter") {
              if (nearestPreyDist <= 122) {
                baseSpeed *= 0.15;
                if (ant.attackCooldown <= 0) {
                  ant.attackCooldown = 1.15;
                  this.fireAcidGlob(ant, engagedPrey);
                }
              }
            } else if (nearestPreyDist <= engagedPrey.radius + 12) {
              baseSpeed *= 0.25;
              if (ant.attackCooldown <= 0) {
                ant.attackCooldown = 0.55;
                const dmg = ant.caste === "major" ? 11.5 : 3.4;
                const meltMult = engagedPrey.acidMeltTimer > 0 ? 1.45 : 1;
                engagedPrey.hp -= dmg * meltMult;
                engagedPrey.hitFlash = 0.12;
              }
            }
          } else if (this.antMill && isPlaying) {
            const dxM = ant.x - this.antMill.x;
            const dyM = ant.y - this.antMill.y;
            const dM = Math.hypot(dxM, dyM);
            if (dM < this.antMill.radius + 45) {
              const tangent = Math.atan2(dyM, dxM) + Math.PI * 0.52;
              let diff = tangent - ant.angle;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              ant.angle += clamp(diff, -6.5 * dt, 6.5 * dt);
              const drain = this.upgrades.gyroCompass ? 0.04 : 0.11;
              ant.stamina -= drain * dt;
              if (ant.stamina <= 0) {
                ant.hp = 0;
              }
              this.depositGrid(this.exploreGrid, ant.x, ant.y, 0.9 * dt);
            } else {
              this.steerByPheromones(ant, dt, sensorDist, sensorAngle);
            }
          } else {
            this.steerByPheromones(ant, dt, sensorDist, sensorAngle);
            ant.stamina = Math.min(1, ant.stamina + dt * 0.18);
          }
          if (ant.caste === "worker") {
            for (const node of this.biomassNodes) {
              if (node.amount <= 0) continue;
              const dx = node.x - ant.x;
              const dy = node.y - ant.y;
              if (dx * dx + dy * dy <= (node.radius + 10) * (node.radius + 10)) {
                const take = Math.min(2, node.amount);
                node.amount -= take;
                ant.carrying = take;
                ant.state = "return";
                ant.angle += Math.PI;
                break;
              }
            }
          }
          this.depositGrid(this.exploreGrid, ant.x, ant.y, 0.55 * dt);
        }
        let dAng = ant.angle - prevAngle;
        while (dAng > Math.PI) dAng -= Math.PI * 2;
        while (dAng < -Math.PI) dAng += Math.PI * 2;
        ant.turnAccum = ant.turnAccum * 0.92 + dAng;
        const nx = ant.x + Math.cos(ant.angle) * baseSpeed * dt;
        const ny = ant.y + Math.sin(ant.angle) * baseSpeed * dt;
        if (nx < 26 || nx > WORLD_W - 26) {
          ant.angle = Math.PI - ant.angle + (this.rand() - 0.5) * 0.4;
        } else if (ny < 26 || ny > WORLD_H - 26) {
          ant.angle = -ant.angle + (this.rand() - 0.5) * 0.4;
        } else if (this.isWaterAt(nx, ny) && !this.isBridgedAt(nx, ny)) {
          if (ant.caste === "worker" && ant.state === "forage" && bridgingCount < maxBridges) {
            ant.x = nx;
            ant.y = ny;
            ant.state = "bridging";
            ant.bridgeCell = Math.floor(ny / CELL_SIZE) * GRID_W + Math.floor(nx / CELL_SIZE);
            bridgingCount++;
            this.rebuildBridgeGrid();
            this.callbacks.onBridgeLock?.();
          } else {
            ant.angle += (this.rand() < 0.5 ? 1 : -1) * (1.2 + this.rand() * 0.9);
          }
        } else {
          ant.x = nx;
          ant.y = ny;
        }
      }
    }
    steerByPheromones(ant, dt, sensorDist, sensorAngle) {
      const lx = ant.x + Math.cos(ant.angle - sensorAngle) * sensorDist;
      const ly = ant.y + Math.sin(ant.angle - sensorAngle) * sensorDist;
      const cx = ant.x + Math.cos(ant.angle) * sensorDist;
      const cy = ant.y + Math.sin(ant.angle) * sensorDist;
      const rx = ant.x + Math.cos(ant.angle + sensorAngle) * sensorDist;
      const ry = ant.y + Math.sin(ant.angle + sensorAngle) * sensorDist;
      const sL = this.sampleGrid(this.foodGrid, lx, ly) * 3.2 + this.sampleGrid(this.exploreGrid, lx, ly);
      const sC = this.sampleGrid(this.foodGrid, cx, cy) * 3.2 + this.sampleGrid(this.exploreGrid, cx, cy);
      const sR = this.sampleGrid(this.foodGrid, rx, ry) * 3.2 + this.sampleGrid(this.exploreGrid, rx, ry);
      const jitter = (0.65 + this.params.branchingThreshold * 3.6) * dt;
      const followStrength = (5.2 - this.params.branchingThreshold * 2.1) * dt;
      const wantsBranch = this.rand() < this.params.branchingThreshold * 0.14;
      if (!wantsBranch && (sL > 0.02 || sC > 0.02 || sR > 0.02)) {
        if (sC >= sL && sC >= sR) {
          ant.angle += (this.rand() - 0.5) * jitter * 0.5;
        } else if (sL > sR) {
          ant.angle -= followStrength;
        } else {
          ant.angle += followStrength;
        }
      } else {
        ant.angle += (this.rand() - 0.5) * jitter * 2.2;
      }
    }
    fireAcidGlob(ant, target) {
      const dx = target.x - ant.x;
      const dy = target.y - ant.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      const speed = 260;
      this.acidGlobs.push({
        id: this.nextId++,
        x: ant.x,
        y: ant.y,
        vx: dx / d * speed,
        vy: dy / d * speed,
        targetX: target.x,
        targetY: target.y,
        life: 0,
        maxLife: Math.min(0.7, d / speed + 0.05),
        damage: 14
      });
      this.callbacks.onAcidFire?.();
    }
    updateAcidGlobs(dt) {
      for (let i = this.acidGlobs.length - 1; i >= 0; i--) {
        const g = this.acidGlobs[i];
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.life += dt;
        let hit = false;
        for (const p of this.prey) {
          const dx = p.x - g.x;
          const dy = p.y - g.y;
          if (dx * dx + dy * dy <= (p.radius + 10) * (p.radius + 10)) {
            p.hp -= g.damage;
            p.hitFlash = 0.14;
            p.acidMeltTimer = 3.2;
            this.shockwaves.push({
              x: g.x,
              y: g.y,
              radius: 6,
              maxRadius: 28,
              color: 9305935,
              alpha: 0.9,
              age: 0,
              duration: 0.25
            });
            hit = true;
            break;
          }
        }
        if (hit || g.life >= g.maxLife) {
          this.acidGlobs.splice(i, 1);
        }
      }
    }
    updatePrey(dt) {
      for (let i = this.prey.length - 1; i >= 0; i--) {
        const p = this.prey[i];
        if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
        if (p.acidMeltTimer > 0) p.acidMeltTimer = Math.max(0, p.acidMeltTimer - dt);
        p.wigglePhase += dt * 7;
        if (p.hp <= 0) {
          this.handlePreyDefeat(p);
          this.prey.splice(i, 1);
          continue;
        }
        let nearbyAnts = 0;
        let avgX = 0;
        let avgY = 0;
        for (const ant of this.ants) {
          const dx = ant.x - p.x;
          const dy = ant.y - p.y;
          if (dx * dx + dy * dy <= (p.strikeRadius + 15) * (p.strikeRadius + 15)) {
            nearbyAnts++;
            avgX += ant.x;
            avgY += ant.y;
          }
        }
        if (p.telegraphTimer > 0) {
          p.telegraphTimer += dt;
          if (p.telegraphTimer >= p.telegraphDuration) {
            p.telegraphTimer = 0;
            p.strikeCooldown = PREY_CONFIGS[p.type].strikeCooldown;
            this.executePreyHeavyStrike(p);
          }
          continue;
        }
        if (p.strikeCooldown > 0) p.strikeCooldown -= dt;
        if (nearbyAnts >= 5 && p.strikeCooldown <= 0) {
          p.telegraphTimer = 0.01;
          continue;
        }
        let targetX = p.homeX + Math.cos(this.elapsedSeconds * 0.45 + p.id) * 70;
        let targetY = p.homeY + Math.sin(this.elapsedSeconds * 0.35 + p.id) * 65;
        if (nearbyAnts > 0) {
          targetX = avgX / nearbyAnts;
          targetY = avgY / nearbyAnts;
        }
        const desired = Math.atan2(targetY - p.y, targetX - p.x);
        let diff = desired - p.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.angle += clamp(diff, -2.2 * dt, 2.2 * dt);
        const nx = p.x + Math.cos(p.angle) * p.speed * dt;
        const ny = p.y + Math.sin(p.angle) * p.speed * dt;
        if (nx > 80 && nx < WORLD_W - 80 && ny > 80 && ny < WORLD_H - 80 && !this.isWaterAt(nx, ny) && Math.hypot(nx - NEST_X, ny - NEST_Y) > 150) {
          p.x = nx;
          p.y = ny;
        } else {
          p.angle += 1.4 * dt;
        }
      }
    }
    executePreyHeavyStrike(p) {
      this.callbacks.onPreyHit?.();
      this.shockwaves.push({
        x: p.x,
        y: p.y,
        radius: 14,
        maxRadius: p.strikeRadius,
        color: 16734774,
        alpha: 0.95,
        age: 0,
        duration: 0.42
      });
      const sphereActive = this.armorSphereRemaining > 0;
      let counterDamage = 0;
      for (const ant of this.ants) {
        const dx = ant.x - p.x;
        const dy = ant.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d <= p.strikeRadius) {
          let dmg = p.strikeDamage;
          if (ant.state === "sphere" || sphereActive) {
            dmg *= 0.15;
            counterDamage += 2.2;
          } else if (ant.caste === "major") {
            dmg *= 0.35;
          }
          ant.hp -= dmg;
          if (ant.state !== "bridging" && ant.state !== "sphere" && d > 1) {
            ant.x = clamp(ant.x + dx / d * 28, 30, WORLD_W - 30);
            ant.y = clamp(ant.y + dy / d * 28, 30, WORLD_H - 30);
          }
        }
      }
      if (counterDamage > 0) {
        p.hp -= Math.min(48, counterDamage);
        p.hitFlash = 0.16;
      }
    }
    handlePreyDefeat(p) {
      this.preyDefeated += 1;
      const instantBiomass = Math.round(p.biomassYield * 0.45);
      this.biomass += instantBiomass;
      this.totalBiomassCollected += instantBiomass;
      this.biomassNodes.push({
        id: this.nextId++,
        x: p.x,
        y: p.y,
        amount: Math.round(p.biomassYield * 0.55),
        maxAmount: Math.round(p.biomassYield * 0.55),
        radius: 30,
        regrowTimer: -9999
        // carcass doesn't regrow once fully harvested
      });
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          this.depositGrid(this.foodGrid, p.x + dx * CELL_SIZE, p.y + dy * CELL_SIZE, 1.2);
        }
      }
      this.shockwaves.push({
        x: p.x,
        y: p.y,
        radius: 16,
        maxRadius: p.radius * 2.4,
        color: 16758832,
        alpha: 1,
        age: 0,
        duration: 0.65
      });
      this.dominance = Math.min(100, this.dominance + p.dominanceValue);
      this.callbacks.onPreyDefeat?.(p.type);
      const label = p.type === "scorpion" ? "Apex Emperor Scorpion Overwhelmed!" : p.type === "arachnid" ? "Jungle Arachnid Defeated!" : "Armored Beetle Defeated!";
      this.callbacks.onToast?.(`${label} +${instantBiomass} Biomass`);
      if (!this.endlessMode && this.dominance >= 100) {
        this.screen = "victory";
        this.callbacks.onScreenChange?.("victory");
      }
    }
    updateProgression(dt) {
      if (!this.phase2Spawned && (this.dominance >= 28 || this.prey.length <= 1)) {
        this.phase2Spawned = true;
        this.spawnPrey("arachnid", 260, 820);
        this.spawnPrey("arachnid", 1530, 810);
        this.callbacks.onToast?.("Jungle Arachnids Emerge Across the Streams!");
      }
      if (!this.bossSpawned && (this.dominance >= 62 || this.phase2Spawned && this.prey.length === 0)) {
        this.bossSpawned = true;
        this.spawnPrey("scorpion", 1520, 560);
        this.spawnPrey("beetle", 290, 290);
        this.callbacks.onToast?.("APEX THREAT: Emperor Scorpion Awakens!");
      }
      if (this.endlessMode) {
        this.endlessSpawnTimer += dt;
        if (this.endlessSpawnTimer >= 16 && this.prey.length < 5) {
          this.endlessSpawnTimer = 0;
          const side = this.rand() < 0.5 ? 270 : 1520;
          const y = 240 + this.rand() * 720;
          const roll = this.rand();
          const type = roll < 0.25 ? "scorpion" : roll < 0.65 ? "arachnid" : "beetle";
          this.spawnPrey(type, side, y);
        }
      }
    }
    evaluateAntMill(isPlaying) {
      const evapFactor = clamp((0.28 - this.params.evaporationRate) / 0.23, 0, 1);
      const branchFactor = clamp((0.46 - this.params.branchingThreshold) / 0.41, 0, 1);
      const gyroMult = this.upgrades.gyroCompass ? 0.35 : 1;
      let loopingAnts = 0;
      let sumX = 0;
      let sumY = 0;
      for (const ant of this.ants) {
        if (ant.state !== "forage") continue;
        if (Math.abs(ant.turnAccum) > 0.42 && Math.hypot(ant.x - NEST_X, ant.y - NEST_Y) > 120) {
          loopingAnts++;
          sumX += ant.x;
          sumY += ant.y;
        }
      }
      const targetRisk = clamp((evapFactor * 0.68 + branchFactor * 0.38) * gyroMult + (loopingAnts > 25 ? 0.22 : 0), 0, 1);
      this.antMillRisk += (targetRisk - this.antMillRisk) * 0.35;
      if (!isPlaying) {
        this.antMill = null;
        return;
      }
      if (!this.antMill) {
        if (this.antMillRisk >= 0.68 && this.ants.length >= 25) {
          let vx = 720;
          let vy = 560;
          if (loopingAnts >= 6) {
            vx = clamp(sumX / loopingAnts, 180, WORLD_W - 180);
            vy = clamp(sumY / loopingAnts, 180, WORLD_H - 180);
          } else {
            for (const ant of this.ants) {
              if (ant.state === "forage" && Math.hypot(ant.x - NEST_X, ant.y - NEST_Y) > 130) {
                vx = ant.x;
                vy = ant.y;
                break;
              }
            }
          }
          this.antMill = {
            x: vx,
            y: vy,
            radius: 76,
            intensity: 1,
            age: 0,
            trappedCount: Math.max(8, loopingAnts)
          };
          this.callbacks.onAntMillWarn?.();
        }
      } else {
        if (this.antMillRisk < 0.36) {
          this.antMill = null;
          this.callbacks.onToast?.("Pheromone Balance Restored \u2014 Ant Mill Dissolved!");
        } else {
          let trapped = 0;
          for (const ant of this.ants) {
            if (Math.hypot(ant.x - this.antMill.x, ant.y - this.antMill.y) < this.antMill.radius + 45) {
              trapped++;
            }
          }
          this.antMill.trappedCount = trapped;
          if (Math.floor(this.antMill.age) % 4 === 0 && this.antMill.age > 0.5) {
            this.callbacks.onAntMillWarn?.();
          }
        }
      }
    }
    getHudSnapshot() {
      let workers = 0;
      let majors = 0;
      let spitters = 0;
      let bridgingCount = 0;
      for (const a of this.ants) {
        if (a.caste === "worker") workers++;
        else if (a.caste === "major") majors++;
        else spitters++;
        if (a.state === "bridging") bridgingCount++;
      }
      const nestCfg = this.getNestConfig();
      return {
        screen: this.screen,
        population: this.ants.length,
        maxPopulation: nestCfg.maxPop,
        workers,
        majors,
        spitters,
        bridgingCount,
        biomass: this.biomass,
        nestLevel: this.upgrades.nestLevel,
        nestUpgradeCost: nestCfg.upgradeCost,
        dominance: Math.round(this.dominance),
        preyDefeated: this.preyDefeated,
        antMillRisk: this.antMillRisk,
        antMillActive: this.antMill !== null,
        armorSphereActive: this.armorSphereRemaining > 0,
        armorSphereRemaining: this.armorSphereRemaining,
        armorSphereCooldown: this.armorSphereCooldown,
        upgrades: { ...this.upgrades },
        params: { ...this.params },
        endlessMode: this.endlessMode,
        elapsedSeconds: this.elapsedSeconds
      };
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  function boot() {
    const audio = new SwarmAudio();
    void audio.init();
    let hud;
    let handle = null;
    const scene = new SwarmScene();
    const sim = new SwarmSimulation({
      onBridgeLock: () => audio.playBridge(),
      onPreyHit: () => audio.playHit(),
      onPreyDefeat: () => audio.playPreyDefeat(),
      onAcidFire: () => audio.playAcid(),
      onAntMillWarn: () => audio.playAntMillWarn(),
      onUpgrade: () => audio.playUpgrade(),
      onArmorSphere: () => audio.playSphere(),
      onToast: (msg) => hud?.showToast(msg),
      onScreenChange: () => {
        syncWindowGame();
        hud?.render(sim.getHudSnapshot());
      }
    });
    hud = new HudController({
      onStart: () => {
        audio.unlockAndStartBgm();
        audio.playClick();
        sim.startPlaying();
        hud.render(sim.getHudSnapshot());
        syncWindowGame();
      },
      onRestart: () => {
        audio.unlockAndStartBgm();
        audio.playClick();
        sim.reset("playing");
        scene.recenterOnNest();
        hud.render(sim.getHudSnapshot());
        syncWindowGame();
      },
      onContinueEndless: () => {
        audio.unlockAndStartBgm();
        audio.playUpgrade();
        sim.continueEndless();
        hud.render(sim.getHudSnapshot());
        syncWindowGame();
      },
      onParamChange: (partial) => {
        audio.unlockAndStartBgm();
        audio.playClick();
        sim.setParams(partial);
        hud.render(sim.getHudSnapshot());
        syncWindowGame();
      },
      onArmorSphere: () => {
        audio.unlockAndStartBgm();
        sim.triggerArmorSphere();
        hud.render(sim.getHudSnapshot());
        syncWindowGame();
      },
      onBuyUpgrade: (kind) => {
        audio.unlockAndStartBgm();
        sim.buyUpgrade(kind);
        hud.render(sim.getHudSnapshot());
        syncWindowGame();
      },
      onRecenter: () => {
        audio.playClick();
        scene.recenterOnNest();
      },
      onToggleMute: () => {
        audio.unlockAndStartBgm();
        return audio.toggleMute();
      }
    });
    hud.syncMuteLabel(audio.isMuted());
    function syncWindowGame() {
      if (!handle) return;
      handle.state.screen = sim.screen;
      handle.state.score = Math.round(sim.totalBiomassCollected + sim.preyDefeated * 50);
      handle.state.lives = sim.ants.length > 0 ? 1 : 0;
      handle.state.biomass = sim.biomass;
      handle.state.population = sim.ants.length;
      handle.state.nestLevel = sim.upgrades.nestLevel;
      handle.state.dominance = Math.round(sim.dominance);
      handle.state.antMillActive = sim.antMill !== null;
    }
    handle = {
      state: {
        screen: sim.screen,
        score: 0,
        lives: 1,
        biomass: sim.biomass,
        population: sim.ants.length,
        nestLevel: sim.upgrades.nestLevel,
        dominance: sim.dominance,
        antMillActive: false,
        player: { x: NEST_X, y: NEST_Y }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        syncWindowGame();
        hud.render(sim.getHudSnapshot());
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      start() {
        sim.startPlaying();
        syncWindowGame();
        hud.render(sim.getHudSnapshot());
      },
      restart() {
        sim.reset("playing");
        syncWindowGame();
        hud.render(sim.getHudSnapshot());
      },
      setParams(partial) {
        sim.setParams(partial);
        syncWindowGame();
        hud.render(sim.getHudSnapshot());
      },
      triggerArmorSphere() {
        const ok = sim.triggerArmorSphere();
        syncWindowGame();
        hud.render(sim.getHudSnapshot());
        return ok;
      },
      buyUpgrade(kind) {
        const ok = sim.buyUpgrade(kind);
        syncWindowGame();
        hud.render(sim.getHudSnapshot());
        return ok;
      }
    };
    window.game = handle;
    scene.bindSimulation(sim, () => {
      syncWindowGame();
      hud.render(sim.getHudSnapshot());
    });
    window.setInterval(() => {
      syncWindowGame();
      hud.render(sim.getHudSnapshot());
    }, 100);
    window.addEventListener(
      "pointerdown",
      () => {
        if (sim.screen === "playing") {
          audio.unlockAndStartBgm();
        }
      },
      { passive: true }
    );
    const container = document.getElementById("game-container");
    container.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      sim.paused = true;
    });
    container.addEventListener("webglcontextrestored", () => {
      sim.paused = false;
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0b1f18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [scene]
    };
    new import_phaser2.default.Game(config);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTVxODJIcS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvaHVkLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3dhcm1TY2VuZS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBORVNUX1gsIE5FU1RfWSB9IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB7IFN3YXJtQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL2h1ZCc7XG5pbXBvcnQgeyBTd2FybVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3dhcm1TY2VuZSc7XG5pbXBvcnQgeyBTd2FybVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmZ1bmN0aW9uIGJvb3QoKTogdm9pZCB7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IFN3YXJtQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgbGV0IGh1ZDogSHVkQ29udHJvbGxlcjtcbiAgbGV0IGhhbmRsZTogR2FtZUhhbmRsZSB8IG51bGwgPSBudWxsO1xuICBjb25zdCBzY2VuZSA9IG5ldyBTd2FybVNjZW5lKCk7XG5cbiAgY29uc3Qgc2ltID0gbmV3IFN3YXJtU2ltdWxhdGlvbih7XG4gICAgb25CcmlkZ2VMb2NrOiAoKSA9PiBhdWRpby5wbGF5QnJpZGdlKCksXG4gICAgb25QcmV5SGl0OiAoKSA9PiBhdWRpby5wbGF5SGl0KCksXG4gICAgb25QcmV5RGVmZWF0OiAoKSA9PiBhdWRpby5wbGF5UHJleURlZmVhdCgpLFxuICAgIG9uQWNpZEZpcmU6ICgpID0+IGF1ZGlvLnBsYXlBY2lkKCksXG4gICAgb25BbnRNaWxsV2FybjogKCkgPT4gYXVkaW8ucGxheUFudE1pbGxXYXJuKCksXG4gICAgb25VcGdyYWRlOiAoKSA9PiBhdWRpby5wbGF5VXBncmFkZSgpLFxuICAgIG9uQXJtb3JTcGhlcmU6ICgpID0+IGF1ZGlvLnBsYXlTcGhlcmUoKSxcbiAgICBvblRvYXN0OiAobXNnKSA9PiBodWQ/LnNob3dUb2FzdChtc2cpLFxuICAgIG9uU2NyZWVuQ2hhbmdlOiAoKSA9PiB7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgaHVkPy5yZW5kZXIoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHtcbiAgICBvblN0YXJ0OiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBzaW0uc3RhcnRQbGF5aW5nKCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRIdWRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSxcbiAgICBvblJlc3RhcnQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHNpbS5yZXNldCgncGxheWluZycpO1xuICAgICAgc2NlbmUucmVjZW50ZXJPbk5lc3QoKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xuICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICB9LFxuICAgIG9uQ29udGludWVFbmRsZXNzOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheVVwZ3JhZGUoKTtcbiAgICAgIHNpbS5jb250aW51ZUVuZGxlc3MoKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xuICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICB9LFxuICAgIG9uUGFyYW1DaGFuZ2U6IChwYXJ0aWFsKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBzaW0uc2V0UGFyYW1zKHBhcnRpYWwpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0SHVkU25hcHNob3QoKSk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIH0sXG4gICAgb25Bcm1vclNwaGVyZTogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS50cmlnZ2VyQXJtb3JTcGhlcmUoKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xuICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICB9LFxuICAgIG9uQnV5VXBncmFkZTogKGtpbmQpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0uYnV5VXBncmFkZShraW5kKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xuICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICB9LFxuICAgIG9uUmVjZW50ZXI6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgc2NlbmUucmVjZW50ZXJPbk5lc3QoKTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHJldHVybiBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgaHVkLnN5bmNNdXRlTGFiZWwoYXVkaW8uaXNNdXRlZCgpKTtcblxuICBmdW5jdGlvbiBzeW5jV2luZG93R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAoIWhhbmRsZSkgcmV0dXJuO1xuICAgIGhhbmRsZS5zdGF0ZS5zY3JlZW4gPSBzaW0uc2NyZWVuO1xuICAgIGhhbmRsZS5zdGF0ZS5zY29yZSA9IE1hdGgucm91bmQoc2ltLnRvdGFsQmlvbWFzc0NvbGxlY3RlZCArIHNpbS5wcmV5RGVmZWF0ZWQgKiA1MCk7XG4gICAgaGFuZGxlLnN0YXRlLmxpdmVzID0gc2ltLmFudHMubGVuZ3RoID4gMCA/IDEgOiAwO1xuICAgIGhhbmRsZS5zdGF0ZS5iaW9tYXNzID0gc2ltLmJpb21hc3M7XG4gICAgaGFuZGxlLnN0YXRlLnBvcHVsYXRpb24gPSBzaW0uYW50cy5sZW5ndGg7XG4gICAgaGFuZGxlLnN0YXRlLm5lc3RMZXZlbCA9IHNpbS51cGdyYWRlcy5uZXN0TGV2ZWw7XG4gICAgaGFuZGxlLnN0YXRlLmRvbWluYW5jZSA9IE1hdGgucm91bmQoc2ltLmRvbWluYW5jZSk7XG4gICAgaGFuZGxlLnN0YXRlLmFudE1pbGxBY3RpdmUgPSBzaW0uYW50TWlsbCAhPT0gbnVsbDtcbiAgfVxuXG4gIGhhbmRsZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgc2NyZWVuOiBzaW0uc2NyZWVuLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogMSxcbiAgICAgIGJpb21hc3M6IHNpbS5iaW9tYXNzLFxuICAgICAgcG9wdWxhdGlvbjogc2ltLmFudHMubGVuZ3RoLFxuICAgICAgbmVzdExldmVsOiBzaW0udXBncmFkZXMubmVzdExldmVsLFxuICAgICAgZG9taW5hbmNlOiBzaW0uZG9taW5hbmNlLFxuICAgICAgYW50TWlsbEFjdGl2ZTogZmFsc2UsXG4gICAgICBwbGF5ZXI6IHsgeDogTkVTVF9YLCB5OiBORVNUX1kgfSxcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRIdWRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydCgpIHtcbiAgICAgIHNpbS5zdGFydFBsYXlpbmcoKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRIdWRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIHJlc3RhcnQoKSB7XG4gICAgICBzaW0ucmVzZXQoJ3BsYXlpbmcnKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRIdWRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIHNldFBhcmFtcyhwYXJ0aWFsKSB7XG4gICAgICBzaW0uc2V0UGFyYW1zKHBhcnRpYWwpO1xuICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xuICAgIH0sXG4gICAgdHJpZ2dlckFybW9yU3BoZXJlKCkge1xuICAgICAgY29uc3Qgb2sgPSBzaW0udHJpZ2dlckFybW9yU3BoZXJlKCk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0SHVkU25hcHNob3QoKSk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfSxcbiAgICBidXlVcGdyYWRlKGtpbmQpIHtcbiAgICAgIGNvbnN0IG9rID0gc2ltLmJ1eVVwZ3JhZGUoa2luZCk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0SHVkU25hcHNob3QoKSk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcblxuICBzY2VuZS5iaW5kU2ltdWxhdGlvbihzaW0sICgpID0+IHtcbiAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIGh1ZC5yZW5kZXIoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xuICB9KTtcblxuICAvLyBUaHJvdHRsZSBIVUQgRE9NIHVwZGF0ZXMgdG8gMTBIeiBmb3Igc2lsa3kgNjBmcHMgZ2FtZXBsYXlcbiAgd2luZG93LnNldEludGVydmFsKCgpID0+IHtcbiAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIGh1ZC5yZW5kZXIoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xuICB9LCAxMDApO1xuXG4gIC8vIFVubG9jayBXZWJBdWRpbyBvbiBmaXJzdCBwb2ludGVyIGdlc3R1cmUgYW55d2hlcmVcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3BvaW50ZXJkb3duJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB9XG4gICAgfSxcbiAgICB7IHBhc3NpdmU6IHRydWUgfVxuICApO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSE7XG4gIGNvbnRhaW5lci5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gIH0pO1xuICBjb250YWluZXIuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICB9KTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjFmMTgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9O1xuXG4gIG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xufVxuXG5pZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCBib290KTtcbn0gZWxzZSB7XG4gIGJvb3QoKTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IFByZXlUeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XID0gMTgwMDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IID0gMTIwMDtcbmV4cG9ydCBjb25zdCBORVNUX1ggPSA5MDA7XG5leHBvcnQgY29uc3QgTkVTVF9ZID0gNjAwO1xuXG5leHBvcnQgY29uc3QgQ0VMTF9TSVpFID0gMTA7XG5leHBvcnQgY29uc3QgR1JJRF9XID0gV09STERfVyAvIENFTExfU0laRTsgLy8gMTgwXG5leHBvcnQgY29uc3QgR1JJRF9IID0gV09STERfSCAvIENFTExfU0laRTsgLy8gMTIwXG5cbmV4cG9ydCBpbnRlcmZhY2UgU3RyZWFtRGVmIHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgcG9pbnRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+O1xufVxuXG4vLyBUd28gc2NlbmljIHJhaW5mb3Jlc3Qgc3RyZWFtcyBkaXZpZGluZyBjZW50cmFsIGJpdm91YWMgY2xlYXJpbmcgZnJvbSBvdXRlciBwcmV5L2Jpb21hc3MgdGVycml0b3JpZXNcbmV4cG9ydCBjb25zdCBTVFJFQU1TOiBTdHJlYW1EZWZbXSA9IFtcbiAge1xuICAgIHdpZHRoOiA0OCxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogNTIwLCB5OiAtMzAgfSxcbiAgICAgIHsgeDogNTYwLCB5OiAyNDAgfSxcbiAgICAgIHsgeDogNDk1LCB5OiA1MjAgfSxcbiAgICAgIHsgeDogNTc1LCB5OiA3ODAgfSxcbiAgICAgIHsgeDogNDkwLCB5OiAxMDIwIH0sXG4gICAgICB7IHg6IDUzMCwgeTogMTIzMCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICB3aWR0aDogNDgsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDEyNzAsIHk6IC0zMCB9LFxuICAgICAgeyB4OiAxMjM1LCB5OiAyNTAgfSxcbiAgICAgIHsgeDogMTMxNSwgeTogNTUwIH0sXG4gICAgICB7IHg6IDEyMjUsIHk6IDg0MCB9LFxuICAgICAgeyB4OiAxMzAwLCB5OiAxMDYwIH0sXG4gICAgICB7IHg6IDEyNTUsIHk6IDEyMzAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBOZXN0TGV2ZWxDb25maWcge1xuICBsZXZlbDogbnVtYmVyO1xuICBtYXhQb3A6IG51bWJlcjtcbiAgdXBncmFkZUNvc3Q6IG51bWJlciB8IG51bGw7XG4gIGhhdGNoSW50ZXJ2YWw6IG51bWJlcjsgLy8gc2Vjb25kcyBwZXIgYXV0by1oYXRjaGVkIHdvcmtlclxuICB2aXN1YWxTY2FsZTogbnVtYmVyO1xuICBuZXN0UmFkaXVzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjb25zdCBORVNUX0xFVkVMUzogTmVzdExldmVsQ29uZmlnW10gPSBbXG4gIHsgbGV2ZWw6IDEsIG1heFBvcDogMTgwLCB1cGdyYWRlQ29zdDogNDUsIGhhdGNoSW50ZXJ2YWw6IDAuNzIsIHZpc3VhbFNjYWxlOiAwLjM0LCBuZXN0UmFkaXVzOiA1NiB9LFxuICB7IGxldmVsOiAyLCBtYXhQb3A6IDI4MCwgdXBncmFkZUNvc3Q6IDg1LCBoYXRjaEludGVydmFsOiAwLjUyLCB2aXN1YWxTY2FsZTogMC40MCwgbmVzdFJhZGl1czogNjYgfSxcbiAgeyBsZXZlbDogMywgbWF4UG9wOiAzOTAsIHVwZ3JhZGVDb3N0OiAxMzUsIGhhdGNoSW50ZXJ2YWw6IDAuMzgsIHZpc3VhbFNjYWxlOiAwLjQ3LCBuZXN0UmFkaXVzOiA3NiB9LFxuICB7IGxldmVsOiA0LCBtYXhQb3A6IDUyMCwgdXBncmFkZUNvc3Q6IDE5NSwgaGF0Y2hJbnRlcnZhbDogMC4yOCwgdmlzdWFsU2NhbGU6IDAuNTQsIG5lc3RSYWRpdXM6IDg2IH0sXG4gIHsgbGV2ZWw6IDUsIG1heFBvcDogNjUwLCB1cGdyYWRlQ29zdDogbnVsbCwgaGF0Y2hJbnRlcnZhbDogMC4yMiwgdmlzdWFsU2NhbGU6IDAuNjIsIG5lc3RSYWRpdXM6IDk2IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERV9DT1NUUyA9IHtcbiAgc3BlZWQ6IDQwLFxuICBzY2VudDogNTAsXG4gIGd5cm86IDU1LFxuICBtYWpvcjogMjAsXG4gIHNwaXR0ZXI6IDI1LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBQcmV5Q29uZmlnIHtcbiAgdHlwZTogUHJleVR5cGU7XG4gIHRleHR1cmU6IHN0cmluZztcbiAgaHA6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGJpb21hc3NZaWVsZDogbnVtYmVyO1xuICBkb21pbmFuY2VWYWx1ZTogbnVtYmVyO1xuICB0ZWxlZ3JhcGhEdXJhdGlvbjogbnVtYmVyO1xuICBzdHJpa2VDb29sZG93bjogbnVtYmVyO1xuICBzdHJpa2VSYWRpdXM6IG51bWJlcjtcbiAgc3RyaWtlRGFtYWdlOiBudW1iZXI7XG4gIGRpc3BsYXlTY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgUFJFWV9DT05GSUdTOiBSZWNvcmQ8UHJleVR5cGUsIFByZXlDb25maWc+ID0ge1xuICBiZWV0bGU6IHtcbiAgICB0eXBlOiAnYmVldGxlJyxcbiAgICB0ZXh0dXJlOiAncHJleV9iZWV0bGUnLFxuICAgIGhwOiAxOTAsXG4gICAgcmFkaXVzOiAzNixcbiAgICBzcGVlZDogMjgsXG4gICAgYmlvbWFzc1lpZWxkOiA0MixcbiAgICBkb21pbmFuY2VWYWx1ZTogMTYsXG4gICAgdGVsZWdyYXBoRHVyYXRpb246IDEuMzUsXG4gICAgc3RyaWtlQ29vbGRvd246IDUuNSxcbiAgICBzdHJpa2VSYWRpdXM6IDg4LFxuICAgIHN0cmlrZURhbWFnZTogMjQsXG4gICAgZGlzcGxheVNjYWxlOiAwLjQyLFxuICB9LFxuICBhcmFjaG5pZDoge1xuICAgIHR5cGU6ICdhcmFjaG5pZCcsXG4gICAgdGV4dHVyZTogJ3ByZXlfYXJhY2huaWQnLFxuICAgIGhwOiAzMDAsXG4gICAgcmFkaXVzOiA0MCxcbiAgICBzcGVlZDogNDIsXG4gICAgYmlvbWFzc1lpZWxkOiA2NCxcbiAgICBkb21pbmFuY2VWYWx1ZTogMjIsXG4gICAgdGVsZWdyYXBoRHVyYXRpb246IDEuMixcbiAgICBzdHJpa2VDb29sZG93bjogNC44LFxuICAgIHN0cmlrZVJhZGl1czogMTAyLFxuICAgIHN0cmlrZURhbWFnZTogMzIsXG4gICAgZGlzcGxheVNjYWxlOiAwLjQ2LFxuICB9LFxuICBzY29ycGlvbjoge1xuICAgIHR5cGU6ICdzY29ycGlvbicsXG4gICAgdGV4dHVyZTogJ3ByZXlfc2NvcnBpb24nLFxuICAgIGhwOiA2ODAsXG4gICAgcmFkaXVzOiA1NixcbiAgICBzcGVlZDogMzIsXG4gICAgYmlvbWFzc1lpZWxkOiAxNDAsXG4gICAgZG9taW5hbmNlVmFsdWU6IDM4LFxuICAgIHRlbGVncmFwaER1cmF0aW9uOiAxLjQ1LFxuICAgIHN0cmlrZUNvb2xkb3duOiA0LjQsXG4gICAgc3RyaWtlUmFkaXVzOiAxMzgsXG4gICAgc3RyaWtlRGFtYWdlOiA0NixcbiAgICBkaXNwbGF5U2NhbGU6IDAuNDYsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgSU5JVElBTF9CSU9NQVNTX05PREVTOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBhbW91bnQ6IG51bWJlciB9PiA9IFtcbiAgLy8gSW5uZXIgY2xlYXJpbmcgKGFjY2Vzc2libGUgcmlnaHQgYXdheSBzbyBjb2xvbnkgc3RhcnRzIHN0cm9uZylcbiAgeyB4OiA3NDUsIHk6IDQxMCwgYW1vdW50OiA0MiB9LFxuICB7IHg6IDEwNjUsIHk6IDc4MCwgYW1vdW50OiA0MiB9LFxuICB7IHg6IDk2MCwgeTogMzEwLCBhbW91bnQ6IDM4IH0sXG4gIHsgeDogODMwLCB5OiA4OTAsIGFtb3VudDogMzggfSxcbiAgLy8gQWNyb3NzIHdlc3Qgc3RyZWFtXG4gIHsgeDogMjgwLCB5OiAzMjAsIGFtb3VudDogNzUgfSxcbiAgeyB4OiAyNTAsIHk6IDg0MCwgYW1vdW50OiA3NSB9LFxuICB7IHg6IDM0MCwgeTogNTgwLCBhbW91bnQ6IDY1IH0sXG4gIC8vIEFjcm9zcyBlYXN0IHN0cmVhbVxuICB7IHg6IDE1MjAsIHk6IDM0MCwgYW1vdW50OiA3NSB9LFxuICB7IHg6IDE1NDAsIHk6IDg2MCwgYW1vdW50OiA3NSB9LFxuICB7IHg6IDE0NjUsIHk6IDYwMCwgYW1vdW50OiA2NSB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEZPTElBR0VfREVDT1I6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHNjYWxlOiBudW1iZXI7IHJvdDogbnVtYmVyIH0+ID0gW1xuICB7IHg6IDk1LCB5OiAxMDAsIHNjYWxlOiAwLjYyLCByb3Q6IDAuNCB9LFxuICB7IHg6IDE3MTAsIHk6IDExNSwgc2NhbGU6IDAuNjgsIHJvdDogMS4yIH0sXG4gIHsgeDogMTEwLCB5OiAxMDkwLCBzY2FsZTogMC42Niwgcm90OiAyLjEgfSxcbiAgeyB4OiAxNjkwLCB5OiAxMDgwLCBzY2FsZTogMC42NCwgcm90OiAwLjggfSxcbiAgeyB4OiA2OTAsIHk6IDk1LCBzY2FsZTogMC41Miwgcm90OiAxLjkgfSxcbiAgeyB4OiAxMTAwLCB5OiAxMTEwLCBzY2FsZTogMC41NCwgcm90OiAyLjcgfSxcbiAgeyB4OiAxNjAsIHk6IDYxMCwgc2NhbGU6IDAuNDgsIHJvdDogMC4yIH0sXG4gIHsgeDogMTY2MCwgeTogNTkwLCBzY2FsZTogMC41MCwgcm90OiAxLjYgfSxcbiAgeyB4OiA0MzAsIHk6IDE1MCwgc2NhbGU6IDAuNDIsIHJvdDogMi4zIH0sXG4gIHsgeDogMTM4MCwgeTogMTAzMCwgc2NhbGU6IDAuNDQsIHJvdDogMC45IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQVJNT1JfU1BIRVJFX0RVUkFUSU9OID0gNS41O1xuZXhwb3J0IGNvbnN0IEFSTU9SX1NQSEVSRV9DT09MRE9XTiA9IDEzLjA7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU3dhcm1BdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzdXBlcm9yZ2FuaXNtX3N3YXJtX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNjUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fanVuZ2xlX3B1bHNlLm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIGJyaWRnZTogJ2Fzc2V0cy9hdWRpby9zZnhfYnJpZGdlLndhdicsXG4gICAgICBzcGhlcmU6ICdhc3NldHMvYXVkaW8vc2Z4X3NwaGVyZS53YXYnLFxuICAgICAgaGl0OiAnYXNzZXRzL2F1ZGlvL3NmeF9oaXQud2F2JyxcbiAgICAgIHByZXlEZWZlYXQ6ICdhc3NldHMvYXVkaW8vc2Z4X3ByZXlfZGVmZWF0LndhdicsXG4gICAgICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsXG4gICAgICBhbnRNaWxsOiAnYXNzZXRzL2F1ZGlvL3NmeF9hbnRtaWxsX3dhcm4ud2F2JyxcbiAgICAgIGFjaWQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FjaWQud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNDUsIGppdHRlcjogMC4wOCwgbWluR2FwTXM6IDU1IH0pO1xuICB9XG5cbiAgcGxheUJyaWRnZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdicmlkZ2UnLCB7IHZvbHVtZTogMC40Miwgaml0dGVyOiAwLjEsIG1pbkdhcE1zOiAyNDAgfSk7XG4gIH1cblxuICBwbGF5U3BoZXJlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3NwaGVyZScsIHsgdm9sdW1lOiAwLjcyLCBtaW5HYXBNczogNDAwIH0pO1xuICB9XG5cbiAgcGxheUhpdCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdoaXQnLCB7IHZvbHVtZTogMC41OCwgaml0dGVyOiAwLjA4LCBtaW5HYXBNczogMTgwIH0pO1xuICB9XG5cbiAgcGxheVByZXlEZWZlYXQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncHJleURlZmVhdCcsIHsgdm9sdW1lOiAwLjc1LCBtaW5HYXBNczogMjAwIH0pO1xuICB9XG5cbiAgcGxheVVwZ3JhZGUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgndXBncmFkZScsIHsgdm9sdW1lOiAwLjcyLCBtaW5HYXBNczogMTIwIH0pO1xuICB9XG5cbiAgcGxheUFudE1pbGxXYXJuKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2FudE1pbGwnLCB7IHZvbHVtZTogMC42MiwgbWluR2FwTXM6IDI0MDAgfSk7XG4gIH1cblxuICBwbGF5QWNpZCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdhY2lkJywgeyB2b2x1bWU6IDAuMzIsIGppdHRlcjogMC4xNCwgbWluR2FwTXM6IDE2MCB9KTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgVVBHUkFERV9DT1NUUyB9IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB0eXBlIHsgSHVkU25hcHNob3QsIFN3YXJtUGFyYW1zIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQWN0aW9ucyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbiAgb25Db250aW51ZUVuZGxlc3M6ICgpID0+IHZvaWQ7XG4gIG9uUGFyYW1DaGFuZ2U6IChwYXJ0aWFsOiBQYXJ0aWFsPFN3YXJtUGFyYW1zPikgPT4gdm9pZDtcbiAgb25Bcm1vclNwaGVyZTogKCkgPT4gdm9pZDtcbiAgb25CdXlVcGdyYWRlOiAoa2luZDogJ25lc3QnIHwgJ3NwZWVkJyB8ICdzY2VudCcgfCAnZ3lybycgfCAnbWFqb3InIHwgJ3NwaXR0ZXInKSA9PiB2b2lkO1xuICBvblJlY2VudGVyOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBodWRSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb290JykhO1xuICBwcml2YXRlIHRpdGxlU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgcHJpdmF0ZSB2aWN0b3J5U2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc2NyZWVuJykhO1xuICBwcml2YXRlIGdhbWVvdmVyU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXNjcmVlbicpITtcbiAgcHJpdmF0ZSBhbnRNaWxsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FudG1pbGwtYmFubmVyJykhO1xuICBwcml2YXRlIHRvYXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtbXNnJykhO1xuXG4gIHByaXZhdGUgc3RhdFBvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXBvcCcpITtcbiAgcHJpdmF0ZSBzdGF0QmlvbWFzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWJpb21hc3MnKSE7XG4gIHByaXZhdGUgc3RhdE5lc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1uZXN0JykhO1xuICBwcml2YXRlIHN0YXRNaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtbWlsbCcpITtcbiAgcHJpdmF0ZSBzdGF0RG9tUGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtZG9tLXBjdCcpITtcbiAgcHJpdmF0ZSBkb21CYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9tLWJhcicpITtcbiAgcHJpdmF0ZSBzdGF0QnJpZGdlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWJyaWRnZXMnKSE7XG4gIHByaXZhdGUgc3RhdENhc3RlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWNhc3RlcycpITtcblxuICBwcml2YXRlIHNsaWRlckV2YXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWV2YXAnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlckJyYW5jaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItYnJhbmNoJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJCcmlkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWJyaWRnZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsRXZhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZXZhcCcpITtcbiAgcHJpdmF0ZSB2YWxCcmFuY2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJyYW5jaCcpITtcbiAgcHJpdmF0ZSB2YWxCcmlkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJyaWRnZScpITtcblxuICBwcml2YXRlIGJ0blNwaGVyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BoZXJlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlY2VudGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZWNlbnRlcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdXBnTmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGctbmVzdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHVwZ1NwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZy1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHVwZ1NjZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZy1zY2VudCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHVwZ0d5cm8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBnLWd5cm8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB1cGdNYWpvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGctbWFqb3InKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB1cGdTcGl0dGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZy1zcGl0dGVyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcblxuICBjb25zdHJ1Y3RvcihhY3Rpb25zOiBIdWRBY3Rpb25zKSB7XG4gICAgLy8gRGV2aWNlLWF3YXJlIGNvbnRyb2wgaGludCBmb3IgbW9iaWxlL2NvYXJzZSBwb2ludGVyc1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcztcbiAgICBjb25zdCBoaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtaGludCcpO1xuICAgIGlmIChoaW50RWwgJiYgaXNDb2Fyc2UpIHtcbiAgICAgIGhpbnRFbC50ZXh0Q29udGVudCA9ICdUYXAgZmxvb3IgdG8gcHVsc2UgcGhlcm9tb25lIFx1MDBCNyBEcmFnIHRvIHBhbiBcdTAwQjcgVXNlIHNsaWRlcnMgJiBBcm1vciBTcGhlcmUgYnV0dG9uJztcbiAgICB9XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLmJ0blNwaGVyZS50ZXh0Q29udGVudCA9ICdBUk1PUiBTUEhFUkUnO1xuICAgIH1cblxuICAgIC8vIE1vZGFsIGJ1dHRvbnMgKyB0YXAtYW55d2hlcmUgdGl0bGUgZGlzbWlzc2FsXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgYWN0aW9ucy5vblN0YXJ0KCk7XG4gICAgfSk7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgIGFjdGlvbnMub25TdGFydCgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICgoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykgJiYgIXRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGFjdGlvbnMub25TdGFydCgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW5kbGVzcycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGFjdGlvbnMub25Db250aW51ZUVuZGxlc3MoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LXJlc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBhY3Rpb25zLm9uUmVzdGFydCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdhbWVvdmVyLXJlc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBhY3Rpb25zLm9uUmVzdGFydCgpKTtcblxuICAgIC8vIFRvcCBiYXIgYWN0aW9uc1xuICAgIHRoaXMuYnRuUmVjZW50ZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBhY3Rpb25zLm9uUmVjZW50ZXIoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBhY3Rpb25zLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURUQnIDogJ1NGWCBPTic7XG4gICAgfSk7XG5cbiAgICAvLyBTd2FybSB0dW5pbmcgc2xpZGVyc1xuICAgIHRoaXMuc2xpZGVyRXZhcC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHBjdCA9IE51bWJlcih0aGlzLnNsaWRlckV2YXAudmFsdWUpO1xuICAgICAgdGhpcy52YWxFdmFwLnRleHRDb250ZW50ID0gYCR7cGN0fSVgO1xuICAgICAgYWN0aW9ucy5vblBhcmFtQ2hhbmdlKHsgZXZhcG9yYXRpb25SYXRlOiBwY3QgLyAxMDAgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJCcmFuY2guYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCBwY3QgPSBOdW1iZXIodGhpcy5zbGlkZXJCcmFuY2gudmFsdWUpO1xuICAgICAgdGhpcy52YWxCcmFuY2gudGV4dENvbnRlbnQgPSBgJHtwY3R9JWA7XG4gICAgICBhY3Rpb25zLm9uUGFyYW1DaGFuZ2UoeyBicmFuY2hpbmdUaHJlc2hvbGQ6IHBjdCAvIDEwMCB9KTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckJyaWRnZS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHBjdCA9IE51bWJlcih0aGlzLnNsaWRlckJyaWRnZS52YWx1ZSk7XG4gICAgICB0aGlzLnZhbEJyaWRnZS50ZXh0Q29udGVudCA9IGAke3BjdH0lYDtcbiAgICAgIGFjdGlvbnMub25QYXJhbUNoYW5nZSh7IGJyaWRnZVJhdGlvOiBwY3QgLyAxMDAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBBcm1vciBTcGhlcmUgJiBVcGdyYWRlc1xuICAgIHRoaXMuYnRuU3BoZXJlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gYWN0aW9ucy5vbkFybW9yU3BoZXJlKCkpO1xuICAgIHRoaXMudXBnTmVzdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGFjdGlvbnMub25CdXlVcGdyYWRlKCduZXN0JykpO1xuICAgIHRoaXMudXBnU3BlZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBhY3Rpb25zLm9uQnV5VXBncmFkZSgnc3BlZWQnKSk7XG4gICAgdGhpcy51cGdTY2VudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGFjdGlvbnMub25CdXlVcGdyYWRlKCdzY2VudCcpKTtcbiAgICB0aGlzLnVwZ0d5cm8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBhY3Rpb25zLm9uQnV5VXBncmFkZSgnZ3lybycpKTtcbiAgICB0aGlzLnVwZ01ham9yLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gYWN0aW9ucy5vbkJ1eVVwZ3JhZGUoJ21ham9yJykpO1xuICAgIHRoaXMudXBnU3BpdHRlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGFjdGlvbnMub25CdXlVcGdyYWRlKCdzcGl0dGVyJykpO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LmFkZCgnc2hvdycpO1xuICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIDI4MDApO1xuICB9XG5cbiAgcHVibGljIHN5bmNNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogSHVkU25hcHNob3QpOiB2b2lkIHtcbiAgICAvLyBTY3JlZW4gdmlzaWJpbGl0eVxuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMudmljdG9yeVNjcmVlbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3ZpY3RvcnknKTtcbiAgICB0aGlzLmdhbWVvdmVyU2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcbiAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gPT09ICd0aXRsZScpO1xuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc3VtbWFyeScpO1xuICAgICAgaWYgKGVsKSB7XG4gICAgICAgIGVsLnRleHRDb250ZW50ID0gYFN3YXJtIFBvcHVsYXRpb246ICR7c25hcC5wb3B1bGF0aW9ufSBcdTAwQjcgR2lhbnQgUHJleSBPdmVyd2hlbG1lZDogJHtzbmFwLnByZXlEZWZlYXRlZH0gXHUwMEI3IE5lc3QgTGV2ZWwgJHtzbmFwLm5lc3RMZXZlbH0uIFJlYWR5IHRvIHB1c2ggZGVlcGVyIGludG8gdGhlIHJhaW5mb3Jlc3Q/YDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUZWxlbWV0cnkgc3RhdHNcbiAgICB0aGlzLnN0YXRQb3AudGV4dENvbnRlbnQgPSBgJHtzbmFwLnBvcHVsYXRpb259IC8gJHtzbmFwLm1heFBvcHVsYXRpb259YDtcbiAgICB0aGlzLnN0YXRCaW9tYXNzLnRleHRDb250ZW50ID0gYCR7c25hcC5iaW9tYXNzfWA7XG4gICAgdGhpcy5zdGF0TmVzdC50ZXh0Q29udGVudCA9IGBMViAke3NuYXAubmVzdExldmVsfWA7XG4gICAgdGhpcy5zdGF0RG9tUGN0LnRleHRDb250ZW50ID0gYCR7c25hcC5kb21pbmFuY2V9JWA7XG4gICAgdGhpcy5kb21CYXIuc3R5bGUud2lkdGggPSBgJHtzbmFwLmRvbWluYW5jZX0lYDtcbiAgICB0aGlzLnN0YXRCcmlkZ2VzLnRleHRDb250ZW50ID0gYCR7c25hcC5icmlkZ2luZ0NvdW50fSBCcmlkZ2VzYDtcbiAgICB0aGlzLnN0YXRDYXN0ZXMudGV4dENvbnRlbnQgPSBgJHtzbmFwLm1ham9yc30gTWFqIFx1MDBCNyAke3NuYXAuc3BpdHRlcnN9IFNwaXRgO1xuXG4gICAgLy8gQW50IE1pbGwgUmlzayBpbmRpY2F0b3JcbiAgICBpZiAoc25hcC5hbnRNaWxsQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0YXRNaWxsLnRleHRDb250ZW50ID0gJ1ZPUlRFWCEnO1xuICAgICAgdGhpcy5zdGF0TWlsbC5jbGFzc05hbWUgPSAnc3RhdC12YWwgZGFuZ2VyJztcbiAgICAgIHRoaXMuYW50TWlsbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAuYW50TWlsbFJpc2sgPiAwLjQ4KSB7XG4gICAgICB0aGlzLnN0YXRNaWxsLnRleHRDb250ZW50ID0gJ0hJR0gnO1xuICAgICAgdGhpcy5zdGF0TWlsbC5jbGFzc05hbWUgPSAnc3RhdC12YWwgYW1iZXInO1xuICAgICAgdGhpcy5hbnRNaWxsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIH0gZWxzZSBpZiAoc25hcC5hbnRNaWxsUmlzayA+IDAuMjUpIHtcbiAgICAgIHRoaXMuc3RhdE1pbGwudGV4dENvbnRlbnQgPSAnTUVEJztcbiAgICAgIHRoaXMuc3RhdE1pbGwuY2xhc3NOYW1lID0gJ3N0YXQtdmFsIGFtYmVyJztcbiAgICAgIHRoaXMuYW50TWlsbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0TWlsbC50ZXh0Q29udGVudCA9ICdMT1cnO1xuICAgICAgdGhpcy5zdGF0TWlsbC5jbGFzc05hbWUgPSAnc3RhdC12YWwgZW1lcmFsZCc7XG4gICAgICB0aGlzLmFudE1pbGxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgfVxuXG4gICAgLy8gU3luYyBzbGlkZXJzIGlmIGNoYW5nZWQgcHJvZ3JhbW1hdGljYWxseSAoZS5nLiByZXNldCBvciB3aW5kb3cuZ2FtZS5zZXRQYXJhbXMpXG4gICAgY29uc3QgZXZhcFBjdCA9IE1hdGgucm91bmQoc25hcC5wYXJhbXMuZXZhcG9yYXRpb25SYXRlICogMTAwKTtcbiAgICBjb25zdCBicmFuY2hQY3QgPSBNYXRoLnJvdW5kKHNuYXAucGFyYW1zLmJyYW5jaGluZ1RocmVzaG9sZCAqIDEwMCk7XG4gICAgY29uc3QgYnJpZGdlUGN0ID0gTWF0aC5yb3VuZChzbmFwLnBhcmFtcy5icmlkZ2VSYXRpbyAqIDEwMCk7XG4gICAgaWYgKE51bWJlcih0aGlzLnNsaWRlckV2YXAudmFsdWUpICE9PSBldmFwUGN0KSB7XG4gICAgICB0aGlzLnNsaWRlckV2YXAudmFsdWUgPSBTdHJpbmcoZXZhcFBjdCk7XG4gICAgICB0aGlzLnZhbEV2YXAudGV4dENvbnRlbnQgPSBgJHtldmFwUGN0fSVgO1xuICAgIH1cbiAgICBpZiAoTnVtYmVyKHRoaXMuc2xpZGVyQnJhbmNoLnZhbHVlKSAhPT0gYnJhbmNoUGN0KSB7XG4gICAgICB0aGlzLnNsaWRlckJyYW5jaC52YWx1ZSA9IFN0cmluZyhicmFuY2hQY3QpO1xuICAgICAgdGhpcy52YWxCcmFuY2gudGV4dENvbnRlbnQgPSBgJHticmFuY2hQY3R9JWA7XG4gICAgfVxuICAgIGlmIChOdW1iZXIodGhpcy5zbGlkZXJCcmlkZ2UudmFsdWUpICE9PSBicmlkZ2VQY3QpIHtcbiAgICAgIHRoaXMuc2xpZGVyQnJpZGdlLnZhbHVlID0gU3RyaW5nKGJyaWRnZVBjdCk7XG4gICAgICB0aGlzLnZhbEJyaWRnZS50ZXh0Q29udGVudCA9IGAke2JyaWRnZVBjdH0lYDtcbiAgICB9XG5cbiAgICAvLyBBcm1vciBTcGhlcmUgYnV0dG9uIHN0YXRlXG4gICAgaWYgKHNuYXAuYXJtb3JTcGhlcmVBY3RpdmUpIHtcbiAgICAgIHRoaXMuYnRuU3BoZXJlLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuU3BoZXJlLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgdGhpcy5idG5TcGhlcmUudGV4dENvbnRlbnQgPSBgQVJNT1IgU1BIRVJFICR7c25hcC5hcm1vclNwaGVyZVJlbWFpbmluZy50b0ZpeGVkKDEpfXNgO1xuICAgIH0gZWxzZSBpZiAoc25hcC5hcm1vclNwaGVyZUNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5idG5TcGhlcmUuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5idG5TcGhlcmUuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgICB0aGlzLmJ0blNwaGVyZS50ZXh0Q29udGVudCA9IGBTUEhFUkUgQ0QgJHtNYXRoLmNlaWwoc25hcC5hcm1vclNwaGVyZUNvb2xkb3duKX1zYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5TcGhlcmUuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuU3BoZXJlLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgICAgdGhpcy5idG5TcGhlcmUudGV4dENvbnRlbnQgPSBpc0NvYXJzZSA/ICdBUk1PUiBTUEhFUkUnIDogJ0FSTU9SIFNQSEVSRSBbU1BBQ0VdJztcbiAgICB9XG5cbiAgICAvLyBVcGdyYWRlcyAmIENhc3RlcyBidXR0b24gc3RhdGVzXG4gICAgY29uc3Qgc2V0QnRuID0gKFxuICAgICAgYnRuOiBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICAgIG5hbWU6IHN0cmluZyxcbiAgICAgIGNvc3RUZXh0OiBzdHJpbmcsXG4gICAgICBkaXNhYmxlZDogYm9vbGVhbixcbiAgICAgIG93bmVkID0gZmFsc2VcbiAgICApID0+IHtcbiAgICAgIGJ0bi5xdWVyeVNlbGVjdG9yKCcudXBnLW5hbWUnKSEudGV4dENvbnRlbnQgPSBuYW1lO1xuICAgICAgYnRuLnF1ZXJ5U2VsZWN0b3IoJy51cGctY29zdCcpIS50ZXh0Q29udGVudCA9IGNvc3RUZXh0O1xuICAgICAgYnRuLmRpc2FibGVkID0gZGlzYWJsZWQ7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnb3duZWQnLCBvd25lZCk7XG4gICAgfTtcblxuICAgIGlmIChzbmFwLm5lc3RVcGdyYWRlQ29zdCA9PT0gbnVsbCkge1xuICAgICAgc2V0QnRuKHRoaXMudXBnTmVzdCwgJ0Jpdm91YWMgTmVzdCBNQVgnLCAnTFYgNSBDb21wbGV0ZScsIHRydWUsIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzZXRCdG4oXG4gICAgICAgIHRoaXMudXBnTmVzdCxcbiAgICAgICAgYEdyb3cgTmVzdCAoTHYgJHtzbmFwLm5lc3RMZXZlbCArIDF9KWAsXG4gICAgICAgIGAke3NuYXAubmVzdFVwZ3JhZGVDb3N0fSBCaW9tYXNzYCxcbiAgICAgICAgc25hcC5iaW9tYXNzIDwgc25hcC5uZXN0VXBncmFkZUNvc3RcbiAgICAgICk7XG4gICAgfVxuXG4gICAgc2V0QnRuKFxuICAgICAgdGhpcy51cGdTcGVlZCxcbiAgICAgICdIeXBlci1HYWl0IEZvcm11bGEnLFxuICAgICAgc25hcC51cGdyYWRlcy5oeXBlckdhaXQgPyAnQUNUSVZFICgrNjUlIFNwZCknIDogYCR7VVBHUkFERV9DT1NUUy5zcGVlZH0gQmlvbWFzc2AsXG4gICAgICBzbmFwLnVwZ3JhZGVzLmh5cGVyR2FpdCB8fCBzbmFwLmJpb21hc3MgPCBVUEdSQURFX0NPU1RTLnNwZWVkLFxuICAgICAgc25hcC51cGdyYWRlcy5oeXBlckdhaXRcbiAgICApO1xuXG4gICAgc2V0QnRuKFxuICAgICAgdGhpcy51cGdTY2VudCxcbiAgICAgICdMb25nLVdhdmUgU2NlbnQnLFxuICAgICAgc25hcC51cGdyYWRlcy5sb25nV2F2ZVNjZW50ID8gJ0FDVElWRSAoMlx1MDBENyBSYW5nZSknIDogYCR7VVBHUkFERV9DT1NUUy5zY2VudH0gQmlvbWFzc2AsXG4gICAgICBzbmFwLnVwZ3JhZGVzLmxvbmdXYXZlU2NlbnQgfHwgc25hcC5iaW9tYXNzIDwgVVBHUkFERV9DT1NUUy5zY2VudCxcbiAgICAgIHNuYXAudXBncmFkZXMubG9uZ1dhdmVTY2VudFxuICAgICk7XG5cbiAgICBzZXRCdG4oXG4gICAgICB0aGlzLnVwZ0d5cm8sXG4gICAgICAnR3lyby1Db21wYXNzIEVuenltZScsXG4gICAgICBzbmFwLnVwZ3JhZGVzLmd5cm9Db21wYXNzID8gJ0FDVElWRSAoQW50aS1NaWxsKScgOiBgJHtVUEdSQURFX0NPU1RTLmd5cm99IEJpb21hc3NgLFxuICAgICAgc25hcC51cGdyYWRlcy5neXJvQ29tcGFzcyB8fCBzbmFwLmJpb21hc3MgPCBVUEdSQURFX0NPU1RTLmd5cm8sXG4gICAgICBzbmFwLnVwZ3JhZGVzLmd5cm9Db21wYXNzXG4gICAgKTtcblxuICAgIGNvbnN0IGF0Q2FwID0gc25hcC5wb3B1bGF0aW9uID49IHNuYXAubWF4UG9wdWxhdGlvbjtcbiAgICBzZXRCdG4oXG4gICAgICB0aGlzLnVwZ01ham9yLFxuICAgICAgJ0hlYXZ5IE1ham9ycyAoXHUwMEQ3MyknLFxuICAgICAgYXRDYXAgPyAnTmVzdCBGdWxsJyA6IGAke1VQR1JBREVfQ09TVFMubWFqb3J9IEJpb21hc3NgLFxuICAgICAgYXRDYXAgfHwgc25hcC5iaW9tYXNzIDwgVVBHUkFERV9DT1NUUy5tYWpvclxuICAgICk7XG5cbiAgICBzZXRCdG4oXG4gICAgICB0aGlzLnVwZ1NwaXR0ZXIsXG4gICAgICAnQWNpZCBTcGl0dGVycyAoXHUwMEQ3MyknLFxuICAgICAgYXRDYXAgPyAnTmVzdCBGdWxsJyA6IGAke1VQR1JBREVfQ09TVFMuc3BpdHRlcn0gQmlvbWFzc2AsXG4gICAgICBhdENhcCB8fCBzbmFwLmJpb21hc3MgPCBVUEdSQURFX0NPU1RTLnNwaXR0ZXJcbiAgICApO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQ0VMTF9TSVpFLFxuICBGT0xJQUdFX0RFQ09SLFxuICBHUklEX0gsXG4gIEdSSURfVyxcbiAgTkVTVF9YLFxuICBORVNUX1ksXG4gIFBSRVlfQ09ORklHUyxcbiAgU1RSRUFNUyxcbiAgV09STERfSCxcbiAgV09STERfVyxcbn0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB0eXBlIHsgU3dhcm1TaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5cbmV4cG9ydCBjbGFzcyBTd2FybVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBTd2FybVNpbXVsYXRpb247XG4gIHByaXZhdGUgb25SZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGZsb29yVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHN0cmVhbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwaGVyb21vbmVDYW52YXNUZXghOiBQaGFzZXIuVGV4dHVyZXMuQ2FudmFzVGV4dHVyZTtcbiAgcHJpdmF0ZSBwaGVyb21vbmVJbWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGhlcm9tb25lSW1nRGF0YSE6IEltYWdlRGF0YTtcblxuICBwcml2YXRlIG5lc3RTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZW50aXR5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHByZXlTcHJpdGVzID0gbmV3IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBiaW9tYXNzU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG5cbiAgLy8gQ2FtZXJhIGNvbnRyb2xzXG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIHdhc2Q/OiB7XG4gICAgdzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzcGFjZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcbiAgcHJpdmF0ZSBkcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGNhbVN0YXJ0WCA9IDA7XG4gIHByaXZhdGUgY2FtU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBtaW5ab29tID0gMC41MjtcbiAgcHJpdmF0ZSBtYXhab29tID0gMS42NTtcbiAgcHJpdmF0ZSB0YXJnZXRab29tID0gMC43ODtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1N3YXJtU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRTaW11bGF0aW9uKHNpbTogU3dhcm1TaW11bGF0aW9uLCBvblJlYWR5PzogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrID0gb25SZWFkeTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdqdW5nbGVfZmxvb3InLCAnYXNzZXRzL2JhY2tncm91bmRzL2p1bmdsZV9mbG9vci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jpdm91YWNfbmVzdCcsICdhc3NldHMvc3ByaXRlcy9iaXZvdWFjX25lc3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcmV5X2JlZXRsZScsICdhc3NldHMvc3ByaXRlcy9wcmV5X2JlZXRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ByZXlfYXJhY2huaWQnLCAnYXNzZXRzL3Nwcml0ZXMvcHJleV9hcmFjaG5pZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ByZXlfc2NvcnBpb24nLCAnYXNzZXRzL3Nwcml0ZXMvcHJleV9zY29ycGlvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jpb21hc3NfcG9kJywgJ2Fzc2V0cy9zcHJpdGVzL2Jpb21hc3NfcG9kLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZm9saWFnZV9jbHVzdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2ZvbGlhZ2VfY2x1c3Rlci5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHkgb24gc2NlbmUgcmVzdGFydFxuICAgIHRoaXMucHJleVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmJpb21hc3NTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5kcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdGhpcy5hbmltVGltZSA9IDA7XG5cbiAgICAvLyAxLiBTZWFtbGVzcyByYWluZm9yZXN0IGZsb29yIFRpbGVTcHJpdGVcbiAgICB0aGlzLmZsb29yVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZShXT1JMRF9XICogMC41LCBXT1JMRF9IICogMC41LCBXT1JMRF9XLCBXT1JMRF9ILCAnanVuZ2xlX2Zsb29yJylcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIFJhaW5mb3Jlc3Qgc3RyZWFtcyAmIHJhdmluZXMgKHN0eWxlZCBLdXJ6Z2VzYWd0IGNlcnVsZWFuLXRlYWwgd2F0ZXIpXG4gICAgdGhpcy5zdHJlYW1HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZHJhd1N0cmVhbXMoKTtcblxuICAgIC8vIDMuIER5bmFtaWMgUGhlcm9tb25lIEZpZWxkIENhbnZhc1RleHR1cmUgKDE4MHgxMjAgdXBzY2FsZWQgc21vb3RobHkgd2l0aCBBREQgZ2xvdylcbiAgICBjb25zdCB0ZXhLZXkgPSAncGhlcm9tb25lX2ZpZWxkX3RleCc7XG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKHRleEtleSkpIHtcbiAgICAgIHRoaXMucGhlcm9tb25lQ2FudmFzVGV4ID0gdGhpcy50ZXh0dXJlcy5nZXQodGV4S2V5KSBhcyBQaGFzZXIuVGV4dHVyZXMuQ2FudmFzVGV4dHVyZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5waGVyb21vbmVDYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcyh0ZXhLZXksIEdSSURfVywgR1JJRF9IKSE7XG4gICAgfVxuICAgIHRoaXMucGhlcm9tb25lSW1nRGF0YSA9IHRoaXMucGhlcm9tb25lQ2FudmFzVGV4LmNvbnRleHQuY3JlYXRlSW1hZ2VEYXRhKEdSSURfVywgR1JJRF9IKTtcbiAgICB0aGlzLnBoZXJvbW9uZUltZyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoV09STERfVyAqIDAuNSwgV09STERfSCAqIDAuNSwgdGV4S2V5KVxuICAgICAgLnNldERpc3BsYXlTaXplKFdPUkxEX1csIFdPUkxEX0gpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXRBbHBoYSgwLjkyKVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgLy8gNC4gQ2VudHJhbCBMaXZpbmcgQml2b3VhYyBOZXN0XG4gICAgdGhpcy5uZXN0U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShORVNUX1gsIE5FU1RfWSwgJ2Jpdm91YWNfbmVzdCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgLy8gNS4gR2VvbWV0cmljIGFudHMsIGJyaWRnZXMsIGFybW9yIHNwaGVyZXMsIEhQIGJhcnMgJiBWRlggbGF5ZXJzXG4gICAgdGhpcy5lbnRpdHlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuICAgIHRoaXMudmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyA2LiBQZXJpbWV0ZXIgS3Vyemdlc2FndCBmb2xpYWdlIGNhbm9weSBmcmFtaW5nXG4gICAgZm9yIChjb25zdCBmIG9mIEZPTElBR0VfREVDT1IpIHtcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShmLngsIGYueSwgJ2ZvbGlhZ2VfY2x1c3RlcicpXG4gICAgICAgIC5zZXRTY2FsZShmLnNjYWxlKVxuICAgICAgICAuc2V0Um90YXRpb24oZi5yb3QpXG4gICAgICAgIC5zZXRBbHBoYSgwLjkyKVxuICAgICAgICAuc2V0RGVwdGgoMTYpO1xuICAgIH1cblxuICAgIC8vIDcuIENhbWVyYSBzZXR1cFxuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNhbS5zZXRCb3VuZHMoMCwgMCwgV09STERfVywgV09STERfSCk7XG4gICAgY2FtLmNlbnRlck9uKE5FU1RfWCwgTkVTVF9ZKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgfSk7XG5cbiAgICAvLyA4LiBJbnB1dCBiaW5kaW5ncyAocGFuLCB6b29tLCBjbGljay90YXAgcGhlcm9tb25lIHB1bHNlIG9yIGFudC1taWxsIGRpc3J1cHRpb24sIFdBU0QsIFNwYWNlKVxuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMud2FzZCA9IHtcbiAgICAgICAgdzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBhOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIHM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgZDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBzcGFjZTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgIH07XG4gICAgICB0aGlzLndhc2Quc3BhY2Uub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2ltPy50cmlnZ2VyQXJtb3JTcGhlcmUoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLmNhbVN0YXJ0WCA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFg7XG4gICAgICB0aGlzLmNhbVN0YXJ0WSA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nIHx8ICFwb2ludGVyLmlzRG93bikgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMuZHJhZ1N0YXJ0WTtcbiAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPiA4KSB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICBpZiAodGhpcy5kcmFnTW92ZWQpIHtcbiAgICAgICAgY29uc3QgeiA9IHRoaXMuY2FtZXJhcy5tYWluLnpvb207XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggPSB0aGlzLmNhbVN0YXJ0WCAtIGR4IC8gejtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWSA9IHRoaXMuY2FtU3RhcnRZIC0gZHkgLyB6O1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZyAmJiAhdGhpcy5kcmFnTW92ZWQgJiYgdGhpcy5zaW0pIHtcbiAgICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgICB0aGlzLnNpbS5wdWxzZUF0KHdvcmxkUHQueCwgd29ybGRQdC55KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oXG4gICAgICAnd2hlZWwnLFxuICAgICAgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX29ianM6IHVua25vd25bXSwgX2R4OiBudW1iZXIsIGRlbHRhWTogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSBkZWx0YVkgPiAwID8gLTAuMDkgOiAwLjA5O1xuICAgICAgICB0aGlzLnRhcmdldFpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRhcmdldFpvb20gKyBzdGVwLCB0aGlzLm1pblpvb20sIHRoaXMubWF4Wm9vbSk7XG4gICAgICB9XG4gICAgKTtcblxuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrPy4oKTtcbiAgfVxuXG4gIHB1YmxpYyByZWNlbnRlck9uTmVzdCgpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIGNhbS5wYW4oTkVTVF9YLCBORVNUX1ksIDMyMCwgJ1NpbmUuZWFzZU91dCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIGNvbnN0IGZpdFcgPSB3aWR0aCAvIFdPUkxEX1c7XG4gICAgY29uc3QgZml0SCA9IGhlaWdodCAvIFdPUkxEX0g7XG4gICAgdGhpcy5taW5ab29tID0gTWF0aC5tYXgoZml0VywgZml0SCkgKiAwLjkyO1xuICAgIHRoaXMudGFyZ2V0Wm9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWF4KGZpdFcsIGZpdEgpICogMS4wOCwgdGhpcy5taW5ab29tLCB0aGlzLm1heFpvb20pO1xuICAgIGNhbS5zZXRab29tKHRoaXMudGFyZ2V0Wm9vbSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdHJlYW1zKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnN0cmVhbUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IHN0cmVhbSBvZiBTVFJFQU1TKSB7XG4gICAgICBjb25zdCBwdHMgPSBzdHJlYW0ucG9pbnRzO1xuICAgICAgLy8gT3V0ZXIgZGFyayBiYW5rIHNoYWRvd1xuICAgICAgZy5saW5lU3R5bGUoc3RyZWFtLndpZHRoICsgMjIsIDB4MTYxMTBjLCAwLjc4KTtcbiAgICAgIHRoaXMuc3Ryb2tlU21vb3RoUG9seWxpbmUoZywgcHRzKTtcblxuICAgICAgLy8gV2FybSByb2NreS1tdWQgZW1iYW5rbWVudFxuICAgICAgZy5saW5lU3R5bGUoc3RyZWFtLndpZHRoICsgMTIsIDB4NGIzMzIyLCAwLjk1KTtcbiAgICAgIHRoaXMuc3Ryb2tlU21vb3RoUG9seWxpbmUoZywgcHRzKTtcblxuICAgICAgLy8gRGVlcCB0dXJxdW9pc2UtY2VydWxlYW4gc3RyZWFtIGJvZHlcbiAgICAgIGcubGluZVN0eWxlKHN0cmVhbS53aWR0aCwgMHgwZTVkNmIsIDEpO1xuICAgICAgdGhpcy5zdHJva2VTbW9vdGhQb2x5bGluZShnLCBwdHMpO1xuXG4gICAgICAvLyBJbm5lciBsdW1pbm91cyB0ZWFsIGN1cnJlbnRcbiAgICAgIGcubGluZVN0eWxlKHN0cmVhbS53aWR0aCAqIDAuNTYsIDB4MWI5YWFhLCAwLjg1KTtcbiAgICAgIHRoaXMuc3Ryb2tlU21vb3RoUG9seWxpbmUoZywgcHRzKTtcblxuICAgICAgLy8gQ3Jpc3AgS3Vyemdlc2FndCBjZW50ZXIgaGlnaGxpZ2h0IHJpYmJvblxuICAgICAgZy5saW5lU3R5bGUoc3RyZWFtLndpZHRoICogMC4xOCwgMHg2N2U4ZjksIDAuNTUpO1xuICAgICAgdGhpcy5zdHJva2VTbW9vdGhQb2x5bGluZShnLCBwdHMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlU21vb3RoUG9seWxpbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHB0czogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PlxuICApOiB2b2lkIHtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGcubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBBZHZhbmNlIHNpbXVsYXRpb25cbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIC8vIFNtb290aCBjYW1lcmEgcGFuIHZpYSBrZXlib2FyZCArIHNtb290aCB6b29tXG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3QgcGFuU3BlZWQgPSA0ODAgLyBjYW0uem9vbTtcbiAgICBpZiAodGhpcy5jdXJzb3JzICYmIHRoaXMud2FzZCkge1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5sZWZ0LmlzRG93biB8fCB0aGlzLndhc2QuYS5pc0Rvd24pIGNhbS5zY3JvbGxYIC09IHBhblNwZWVkICogZHQ7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLnJpZ2h0LmlzRG93biB8fCB0aGlzLndhc2QuZC5pc0Rvd24pIGNhbS5zY3JvbGxYICs9IHBhblNwZWVkICogZHQ7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLnVwLmlzRG93biB8fCB0aGlzLndhc2Qudy5pc0Rvd24pIGNhbS5zY3JvbGxZIC09IHBhblNwZWVkICogZHQ7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLmRvd24uaXNEb3duIHx8IHRoaXMud2FzZC5zLmlzRG93bikgY2FtLnNjcm9sbFkgKz0gcGFuU3BlZWQgKiBkdDtcbiAgICB9XG4gICAgY2FtLnpvb20gKz0gKHRoaXMudGFyZ2V0Wm9vbSAtIGNhbS56b29tKSAqIE1hdGgubWluKDEsIGR0ICogMTApO1xuXG4gICAgLy8gUmVuZGVyIGFsbCBkeW5hbWljIGxheWVyc1xuICAgIHRoaXMucmVuZGVyUGhlcm9tb25lRmllbGQoKTtcbiAgICB0aGlzLnN5bmNOZXN0QW5kUHJvcHMoKTtcbiAgICB0aGlzLnN5bmNQcmV5U3ByaXRlcygpO1xuICAgIHRoaXMucmVuZGVyQW50c0FuZFZmeCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQaGVyb21vbmVGaWVsZCgpOiB2b2lkIHtcbiAgICBjb25zdCBkYXRhID0gdGhpcy5waGVyb21vbmVJbWdEYXRhLmRhdGE7XG4gICAgY29uc3QgZXhwbG9yZSA9IHRoaXMuc2ltLmV4cGxvcmVHcmlkO1xuICAgIGNvbnN0IGZvb2QgPSB0aGlzLnNpbS5mb29kR3JpZDtcbiAgICBjb25zdCBsZW4gPSBleHBsb3JlLmxlbmd0aDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSBleHBsb3JlW2ldO1xuICAgICAgY29uc3QgZiA9IGZvb2RbaV07XG4gICAgICBjb25zdCBwID0gaSAqIDQ7XG4gICAgICBpZiAoZSA8IDAuMDEgJiYgZiA8IDAuMDEpIHtcbiAgICAgICAgZGF0YVtwXSA9IDA7XG4gICAgICAgIGRhdGFbcCArIDFdID0gMDtcbiAgICAgICAgZGF0YVtwICsgMl0gPSAwO1xuICAgICAgICBkYXRhW3AgKyAzXSA9IDA7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBlYyA9IGUgPiAxID8gMSA6IGU7XG4gICAgICBjb25zdCBmYyA9IGYgPiAxID8gMSA6IGY7XG5cbiAgICAgIC8vIEVtZXJhbGQgKCMyZWYyYTApIGZvciBleHBsb3JhdGlvbiArIEx1bWlub3VzIEFtYmVyICgjZmZiODMwKSBmb3IgcHJleS9mb29kIGhpZ2h3YXlzXG4gICAgICBjb25zdCByID0gTWF0aC5taW4oMjU1LCBlYyAqIDQyICsgZmMgKiAyNTUpO1xuICAgICAgY29uc3QgZyA9IE1hdGgubWluKDI1NSwgZWMgKiAyNDIgKyBmYyAqIDE4NCk7XG4gICAgICBjb25zdCBiID0gTWF0aC5taW4oMjU1LCBlYyAqIDE2MCArIGZjICogNDIpO1xuICAgICAgY29uc3QgYSA9IE1hdGgubWluKDIzNSwgTWF0aC5tYXgoZWMgKiAxNzUsIGZjICogMjI1KSk7XG5cbiAgICAgIGRhdGFbcF0gPSByO1xuICAgICAgZGF0YVtwICsgMV0gPSBnO1xuICAgICAgZGF0YVtwICsgMl0gPSBiO1xuICAgICAgZGF0YVtwICsgM10gPSBhO1xuICAgIH1cblxuICAgIHRoaXMucGhlcm9tb25lQ2FudmFzVGV4LmNvbnRleHQucHV0SW1hZ2VEYXRhKHRoaXMucGhlcm9tb25lSW1nRGF0YSwgMCwgMCk7XG4gICAgdGhpcy5waGVyb21vbmVDYW52YXNUZXgucmVmcmVzaCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTmVzdEFuZFByb3BzKCk6IHZvaWQge1xuICAgIGNvbnN0IG5lc3RDZmcgPSB0aGlzLnNpbS5nZXROZXN0Q29uZmlnKCk7XG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDIuOCkgKiAwLjAyMjtcbiAgICB0aGlzLm5lc3RTcHJpdGUuc2V0U2NhbGUobmVzdENmZy52aXN1YWxTY2FsZSAqIHB1bHNlKTtcblxuICAgIC8vIFN5bmMgYmlvbWFzcyBwb2Qgc3ByaXRlc1xuICAgIGNvbnN0IGFjdGl2ZUlkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLnNpbS5iaW9tYXNzTm9kZXMpIHtcbiAgICAgIGlmIChub2RlLmFtb3VudCA8PSAwICYmIG5vZGUucmVncm93VGltZXIgPCAtMTAwKSBjb250aW51ZTtcbiAgICAgIGFjdGl2ZUlkcy5hZGQobm9kZS5pZCk7XG4gICAgICBsZXQgc3AgPSB0aGlzLmJpb21hc3NTcHJpdGVzLmdldChub2RlLmlkKTtcbiAgICAgIGlmICghc3ApIHtcbiAgICAgICAgc3AgPSB0aGlzLmFkZC5pbWFnZShub2RlLngsIG5vZGUueSwgJ2Jpb21hc3NfcG9kJykuc2V0RGVwdGgoNik7XG4gICAgICAgIHRoaXMuYmlvbWFzc1Nwcml0ZXMuc2V0KG5vZGUuaWQsIHNwKTtcbiAgICAgIH1cbiAgICAgIGlmIChub2RlLmFtb3VudCA8PSAwKSB7XG4gICAgICAgIHNwLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3Auc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgY29uc3QgcmF0aW8gPSBNYXRoLm1heCgwLjM4LCBub2RlLmFtb3VudCAvIG5vZGUubWF4QW1vdW50KTtcbiAgICAgICAgc3Auc2V0U2NhbGUoMC4yNCAqICgwLjU1ICsgMC40NSAqIHJhdGlvKSk7XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2lkLCBzcF0gb2YgdGhpcy5iaW9tYXNzU3ByaXRlcykge1xuICAgICAgaWYgKCFhY3RpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICBzcC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuYmlvbWFzc1Nwcml0ZXMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNQcmV5U3ByaXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zaW0ucHJleSkge1xuICAgICAgYWN0aXZlSWRzLmFkZChwLmlkKTtcbiAgICAgIGxldCBzcCA9IHRoaXMucHJleVNwcml0ZXMuZ2V0KHAuaWQpO1xuICAgICAgY29uc3QgY2ZnID0gUFJFWV9DT05GSUdTW3AudHlwZV07XG4gICAgICBpZiAoIXNwKSB7XG4gICAgICAgIHNwID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UocC54LCBwLnksIGNmZy50ZXh0dXJlKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgICAgLnNldFNjYWxlKGNmZy5kaXNwbGF5U2NhbGUpXG4gICAgICAgICAgLnNldERlcHRoKDExKTtcbiAgICAgICAgdGhpcy5wcmV5U3ByaXRlcy5zZXQocC5pZCwgc3ApO1xuICAgICAgfVxuICAgICAgc3Auc2V0UG9zaXRpb24ocC54LCBwLnkpO1xuICAgICAgY29uc3Qgd2lnZ2xlID0gTWF0aC5zaW4ocC53aWdnbGVQaGFzZSkgKiAwLjA1O1xuICAgICAgc3Auc2V0Um90YXRpb24ocC5hbmdsZSArIHdpZ2dsZSk7XG5cbiAgICAgIC8vIFBoYXNlciA0IGZpbGwtdGludCBkYW1hZ2UgZmxhc2ggJiBhY2lkIG1lbHQgdGludFxuICAgICAgaWYgKHAuaGl0Rmxhc2ggPiAwKSB7XG4gICAgICAgIHNwLnNldFRpbnQoMHhmZmZmZmYpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgICB9IGVsc2UgaWYgKHAuYWNpZE1lbHRUaW1lciA+IDApIHtcbiAgICAgICAgc3Auc2V0VGludCgweGE3ZmY2ZSkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcC5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IFtpZCwgc3BdIG9mIHRoaXMucHJleVNwcml0ZXMpIHtcbiAgICAgIGlmICghYWN0aXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3AuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnByZXlTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBbnRzQW5kVmZ4KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmVudGl0eUdmeDtcbiAgICBjb25zdCB2ID0gdGhpcy52ZnhHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIHYuY2xlYXIoKTtcblxuICAgIC8vIDEuIERyYXcgTGl2aW5nIEJyaWRnZSB1bmRlcmxheSBsaW5rcyAmIHdvdmVuIGFudC1jaGFpbiBjb25uZWN0b3JzXG4gICAgY29uc3QgYnJpZGdlQW50cyA9IHRoaXMuc2ltLmFudHMuZmlsdGVyKChhKSA9PiBhLnN0YXRlID09PSAnYnJpZGdpbmcnKTtcbiAgICBnLmxpbmVTdHlsZSg1LCAweDljNGExYSwgMC44NSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBicmlkZ2VBbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gYnJpZGdlQW50c1tpXTtcbiAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IGJyaWRnZUFudHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgY29uc3QgYiA9IGJyaWRnZUFudHNbal07XG4gICAgICAgIGNvbnN0IGR4ID0gYS54IC0gYi54O1xuICAgICAgICBjb25zdCBkeSA9IGEueSAtIGIueTtcbiAgICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9IDM4ICogMzgpIHtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKGEueCwgYS55LCBiLngsIGIueSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZy5maWxsU3R5bGUoMHhjODZlMjgsIDAuODIpO1xuICAgIGZvciAoY29uc3QgYW50IG9mIGJyaWRnZUFudHMpIHtcbiAgICAgIGcuZmlsbENpcmNsZShhbnQueCwgYW50LnksIDkuNSk7XG4gICAgfVxuXG4gICAgLy8gMi4gRHJhdyBhbGwgYXV0b25vbW91cyBBcm15IEFudHMgYXMgY3Jpc3AgS3Vyemdlc2FndCBnZW9tZXRyaWMgc2lsaG91ZXR0ZXNcbiAgICBmb3IgKGNvbnN0IGFudCBvZiB0aGlzLnNpbS5hbnRzKSB7XG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyhhbnQuYW5nbGUpO1xuICAgICAgY29uc3Qgc2luID0gTWF0aC5zaW4oYW50LmFuZ2xlKTtcblxuICAgICAgaWYgKGFudC5jYXN0ZSA9PT0gJ21ham9yJykge1xuICAgICAgICAvLyBIZWF2eSBBcm1vciBNYWpvcjogYm9sZCBhcm1vcmVkIG1haG9nYW55LWdvbGQgZ2VvbWV0cmljIHNvbGRpZXJcbiAgICAgICAgY29uc3QgYm9keUxlbiA9IDUuNDtcbiAgICAgICAgZy5maWxsU3R5bGUoMHg1MjFkMGMsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYW50LnggLSBjb3MgKiBib2R5TGVuLCBhbnQueSAtIHNpbiAqIGJvZHlMZW4sIDQuNCk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZDk2YjI3LCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGFudC54LCBhbnQueSwgMy42KTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmI4MzAsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYW50LnggKyBjb3MgKiBib2R5TGVuLCBhbnQueSArIHNpbiAqIGJvZHlMZW4sIDMuNCk7XG4gICAgICB9IGVsc2UgaWYgKGFudC5jYXN0ZSA9PT0gJ3NwaXR0ZXInKSB7XG4gICAgICAgIC8vIEFjaWRpYyBTcGl0dGVyOiBsdW1pbm91cyBsaW1lLWVtZXJhbGQgc3dvbGxlbiBhYmRvbWVuXG4gICAgICAgIGNvbnN0IGJvZHlMZW4gPSA0LjY7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4N2RmZjQyLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGFudC54IC0gY29zICogYm9keUxlbiwgYW50LnkgLSBzaW4gKiBib2R5TGVuLCA0LjIpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweDE2NmI0NiwgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShhbnQueCwgYW50LnksIDIuNyk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MmVmMmEwLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGFudC54ICsgY29zICogKGJvZHlMZW4gKiAwLjkpLCBhbnQueSArIHNpbiAqIChib2R5TGVuICogMC45KSwgMi42KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFdvcmtlciBBbnQgKGNyaW1zb24tbWFob2dhbnkgYm9keSwgZ2xvd3MgY29wcGVyIHdoZW4gYnJpZGdpbmcsIGdvbGRlbiBudWdnZXQgd2hlbiByZXR1cm5pbmcpXG4gICAgICAgIGNvbnN0IGJvZHlMZW4gPSAzLjU7XG4gICAgICAgIGNvbnN0IGJvZHlDb2xvciA9IGFudC5zdGF0ZSA9PT0gJ2JyaWRnaW5nJyA/IDB4ZjU5ZTBiIDogYW50LnN0YXRlID09PSAnc3BoZXJlJyA/IDB4ZmZjYjU3IDogMHhjMjQ5MWQ7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4NmIyMjEwLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGFudC54IC0gY29zICogYm9keUxlbiwgYW50LnkgLSBzaW4gKiBib2R5TGVuLCAyLjcpO1xuICAgICAgICBnLmZpbGxTdHlsZShib2R5Q29sb3IsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYW50LngsIGFudC55LCAyLjIpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmOTQ0ZCwgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShhbnQueCArIGNvcyAqIGJvZHlMZW4sIGFudC55ICsgc2luICogYm9keUxlbiwgMi4wKTtcblxuICAgICAgICAvLyBHbG93aW5nIGdvbGRlbiBiaW9tYXNzIG51Z2dldCBoZWxkIGluIG1hbmRpYmxlcyB3aGVuIHJldHVybmluZyFcbiAgICAgICAgaWYgKGFudC5jYXJyeWluZyA+IDApIHtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGZmZDI0YywgMSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKGFudC54ICsgY29zICogKGJvZHlMZW4gKyAzLjIpLCBhbnQueSArIHNpbiAqIChib2R5TGVuICsgMy4yKSwgMi41KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIEFybW9yIFNwaGVyZSBwcm90ZWN0aXZlIGhleGFnb25hbC9nZW9tZXRyaWMgZG9tZXNcbiAgICBpZiAodGhpcy5zaW0uYXJtb3JTcGhlcmVSZW1haW5pbmcgPiAwKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDkpO1xuICAgICAgZm9yIChjb25zdCBzYyBvZiB0aGlzLnNpbS5zcGhlcmVDZW50ZXJzKSB7XG4gICAgICAgIHYubGluZVN0eWxlKDMuNSwgMHhmZmI4MzAsIDAuODggKiBwdWxzZSk7XG4gICAgICAgIHYuc3Ryb2tlQ2lyY2xlKHNjLngsIHNjLnksIDQ4KTtcbiAgICAgICAgdi5maWxsU3R5bGUoMHhmZmI4MzAsIDAuMTQgKiBwdWxzZSk7XG4gICAgICAgIHYuZmlsbENpcmNsZShzYy54LCBzYy55LCA0OCk7XG4gICAgICAgIHYubGluZVN0eWxlKDIsIDB4MmVmMmEwLCAwLjY1KTtcbiAgICAgICAgdi5zdHJva2VDaXJjbGUoc2MueCwgc2MueSwgNTUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEdpYW50IFByZXkgdGVsZWdyYXBoZWQgaGVhdnktc3RyaWtlIHJpbmdzICYgaW4td29ybGQgSFAgYmFyc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNpbS5wcmV5KSB7XG4gICAgICAvLyBUZWxlZ3JhcGhlZCBzdHJpa2UgZGFuZ2VyIHJpbmdcbiAgICAgIGlmIChwLnRlbGVncmFwaFRpbWVyID4gMCkge1xuICAgICAgICBjb25zdCBwcm9nID0gTWF0aC5taW4oMSwgcC50ZWxlZ3JhcGhUaW1lciAvIHAudGVsZWdyYXBoRHVyYXRpb24pO1xuICAgICAgICB2LmZpbGxTdHlsZSgweGZmM2I0ZSwgMC4xMiArIDAuMTYgKiBwcm9nKTtcbiAgICAgICAgdi5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnN0cmlrZVJhZGl1cyAqIHByb2cpO1xuICAgICAgICB2LmxpbmVTdHlsZSgzLCAweGZmNGI1YywgMC45KTtcbiAgICAgICAgdi5zdHJva2VDaXJjbGUocC54LCBwLnksIHAuc3RyaWtlUmFkaXVzKTtcbiAgICAgICAgdi5saW5lU3R5bGUoMiwgMHhmZmI4MzAsIDAuODUpO1xuICAgICAgICB2LnN0cm9rZUNpcmNsZShwLngsIHAueSwgcC5zdHJpa2VSYWRpdXMgKiBwcm9nKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYW4gS3Vyemdlc2FndCBIUCBiYXIgYWJvdmUgcHJleVxuICAgICAgY29uc3QgYmFyVyA9IHAudHlwZSA9PT0gJ3Njb3JwaW9uJyA/IDg4IDogNjI7XG4gICAgICBjb25zdCBiYXJIID0gNztcbiAgICAgIGNvbnN0IGJ4ID0gcC54IC0gYmFyVyAqIDAuNTtcbiAgICAgIGNvbnN0IGJ5ID0gcC55IC0gcC5yYWRpdXMgLSAxODtcbiAgICAgIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMCwgcC5ocCAvIHAubWF4SHApO1xuICAgICAgdi5maWxsU3R5bGUoMHgwYjFmMTgsIDAuODgpO1xuICAgICAgdi5maWxsUm91bmRlZFJlY3QoYnggLSAyLCBieSAtIDIsIGJhclcgKyA0LCBiYXJIICsgNCwgNCk7XG4gICAgICB2LmZpbGxTdHlsZShwLnR5cGUgPT09ICdzY29ycGlvbicgPyAweGZmYjgzMCA6IDB4ZmY1YTVmLCAxKTtcbiAgICAgIHYuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgYmFyVyAqIHJhdGlvLCBiYXJILCAzKTtcbiAgICB9XG5cbiAgICAvLyA1LiBBY2lkIEdsb2JzXG4gICAgZm9yIChjb25zdCBnbG9iIG9mIHRoaXMuc2ltLmFjaWRHbG9icykge1xuICAgICAgdi5maWxsU3R5bGUoMHg4ZGZmNGYsIDAuOTUpO1xuICAgICAgdi5maWxsQ2lyY2xlKGdsb2IueCwgZ2xvYi55LCA0LjUpO1xuICAgICAgdi5maWxsU3R5bGUoMHhlYWZmZDAsIDEpO1xuICAgICAgdi5maWxsQ2lyY2xlKGdsb2IueCwgZ2xvYi55LCAyLjApO1xuICAgIH1cblxuICAgIC8vIDYuIFNob2Nrd2F2ZXNcbiAgICBmb3IgKGNvbnN0IHN3IG9mIHRoaXMuc2ltLnNob2Nrd2F2ZXMpIHtcbiAgICAgIHYubGluZVN0eWxlKDQsIHN3LmNvbG9yLCBzdy5hbHBoYSk7XG4gICAgICB2LnN0cm9rZUNpcmNsZShzdy54LCBzdy55LCBzdy5yYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIDcuIEludGVyYWN0aXZlIFBoZXJvbW9uZSBQdWxzZXNcbiAgICBmb3IgKGNvbnN0IHB1bHNlIG9mIHRoaXMuc2ltLnB1bHNlcykge1xuICAgICAgY29uc3QgdCA9IHB1bHNlLmFnZSAvIHB1bHNlLmR1cmF0aW9uO1xuICAgICAgY29uc3QgY29sb3IgPSBwdWxzZS5raW5kID09PSAnZGlzcnVwdCcgPyAweDJlZjJhMCA6IDB4ZmZiODMwO1xuICAgICAgdi5saW5lU3R5bGUoMywgY29sb3IsIDEgLSB0KTtcbiAgICAgIHYuc3Ryb2tlQ2lyY2xlKHB1bHNlLngsIHB1bHNlLnksIDEyICsgdCAqIDU4KTtcbiAgICB9XG5cbiAgICAvLyA4LiBEZWFkbHkgQW50IE1pbGwgVm9ydGV4IFdhcm5pbmcgU3BpcmFsXG4gICAgaWYgKHRoaXMuc2ltLmFudE1pbGwpIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLnNpbS5hbnRNaWxsO1xuICAgICAgY29uc3Qgc3BpbiA9IHRoaXMuYW5pbVRpbWUgKiAzLjg7XG4gICAgICB2LmZpbGxTdHlsZSgweGZmM2I0ZSwgMC4xNCk7XG4gICAgICB2LmZpbGxDaXJjbGUobS54LCBtLnksIG0ucmFkaXVzKTtcbiAgICAgIHYubGluZVN0eWxlKDMsIDB4ZmY0YjVjLCAwLjkpO1xuICAgICAgdi5zdHJva2VDaXJjbGUobS54LCBtLnksIG0ucmFkaXVzKTtcblxuICAgICAgLy8gRHJhdyBzd2lybGluZyBnZW9tZXRyaWMgc3BpcmFsIGFyY3NcbiAgICAgIHYubGluZVN0eWxlKDMuMiwgMHhmZmI4MzAsIDAuOTIpO1xuICAgICAgZm9yIChsZXQgYXJtID0gMDsgYXJtIDwgMzsgYXJtKyspIHtcbiAgICAgICAgY29uc3QgYmFzZUEgPSBzcGluICsgKGFybSAqIE1hdGguUEkgKiAyKSAvIDM7XG4gICAgICAgIHYuYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IDE0OyBzKyspIHtcbiAgICAgICAgICBjb25zdCBmcmFjID0gcyAvIDE0O1xuICAgICAgICAgIGNvbnN0IHIgPSAxMCArIGZyYWMgKiAobS5yYWRpdXMgLSAxMCk7XG4gICAgICAgICAgY29uc3QgYSA9IGJhc2VBICsgZnJhYyAqIDIuNDtcbiAgICAgICAgICBjb25zdCBzeCA9IG0ueCArIE1hdGguY29zKGEpICogcjtcbiAgICAgICAgICBjb25zdCBzeSA9IG0ueSArIE1hdGguc2luKGEpICogcjtcbiAgICAgICAgICBpZiAocyA9PT0gMCkgdi5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgICAgICBlbHNlIHYubGluZVRvKHN4LCBzeSk7XG4gICAgICAgIH1cbiAgICAgICAgdi5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQVJNT1JfU1BIRVJFX0NPT0xET1dOLFxuICBBUk1PUl9TUEhFUkVfRFVSQVRJT04sXG4gIENFTExfU0laRSxcbiAgR1JJRF9ILFxuICBHUklEX1csXG4gIElOSVRJQUxfQklPTUFTU19OT0RFUyxcbiAgTkVTVF9MRVZFTFMsXG4gIE5FU1RfWCxcbiAgTkVTVF9ZLFxuICBQUkVZX0NPTkZJR1MsXG4gIFNUUkVBTVMsXG4gIFVQR1JBREVfQ09TVFMsXG4gIFdPUkxEX0gsXG4gIFdPUkxEX1csXG59IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB0eXBlIHtcbiAgQWNpZEdsb2IsXG4gIEFudCxcbiAgQW50Q2FzdGUsXG4gIEFudE1pbGxWb3J0ZXgsXG4gIEJpb21hc3NOb2RlLFxuICBHYW1lU2NyZWVuLFxuICBIdWRTbmFwc2hvdCxcbiAgUGhlcm9tb25lUHVsc2UsXG4gIFByZXksXG4gIFByZXlUeXBlLFxuICBTaG9ja3dhdmVWZngsXG4gIFN3YXJtUGFyYW1zLFxuICBVcGdyYWRlc1N0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkJyaWRnZUxvY2s/OiAoKSA9PiB2b2lkO1xuICBvblByZXlIaXQ/OiAoKSA9PiB2b2lkO1xuICBvblByZXlEZWZlYXQ/OiAodHlwZTogUHJleVR5cGUpID0+IHZvaWQ7XG4gIG9uQWNpZEZpcmU/OiAoKSA9PiB2b2lkO1xuICBvbkFudE1pbGxXYXJuPzogKCkgPT4gdm9pZDtcbiAgb25VcGdyYWRlPzogKCkgPT4gdm9pZDtcbiAgb25Bcm1vclNwaGVyZT86ICgpID0+IHZvaWQ7XG4gIG9uVG9hc3Q/OiAobXNnOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uU2NyZWVuQ2hhbmdlPzogKHNjcmVlbjogR2FtZVNjcmVlbikgPT4gdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIHYgPCBsbyA/IGxvIDogdiA+IGhpID8gaGkgOiB2O1xufVxuXG5mdW5jdGlvbiBkaXN0VG9TZWdtZW50U3EoXG4gIHB4OiBudW1iZXIsXG4gIHB5OiBudW1iZXIsXG4gIGF4OiBudW1iZXIsXG4gIGF5OiBudW1iZXIsXG4gIGJ4OiBudW1iZXIsXG4gIGJ5OiBudW1iZXJcbik6IG51bWJlciB7XG4gIGNvbnN0IGR4ID0gYnggLSBheDtcbiAgY29uc3QgZHkgPSBieSAtIGF5O1xuICBjb25zdCBsZW5TcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICBpZiAobGVuU3EgPD0gMC4wMDAxKSByZXR1cm4gKHB4IC0gYXgpICogKHB4IC0gYXgpICsgKHB5IC0gYXkpICogKHB5IC0gYXkpO1xuICBjb25zdCB0ID0gY2xhbXAoKChweCAtIGF4KSAqIGR4ICsgKHB5IC0gYXkpICogZHkpIC8gbGVuU3EsIDAsIDEpO1xuICBjb25zdCBjeCA9IGF4ICsgdCAqIGR4O1xuICBjb25zdCBjeSA9IGF5ICsgdCAqIGR5O1xuICByZXR1cm4gKHB4IC0gY3gpICogKHB4IC0gY3gpICsgKHB5IC0gY3kpICogKHB5IC0gY3kpO1xufVxuXG5leHBvcnQgY2xhc3MgU3dhcm1TaW11bGF0aW9uIHtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIGVuZGxlc3NNb2RlID0gZmFsc2U7XG5cbiAgcHVibGljIHBhcmFtczogU3dhcm1QYXJhbXMgPSB7XG4gICAgZXZhcG9yYXRpb25SYXRlOiAwLjQyLFxuICAgIGJyYW5jaGluZ1RocmVzaG9sZDogMC4zOCxcbiAgICBicmlkZ2VSYXRpbzogMC4xOCxcbiAgfTtcblxuICBwdWJsaWMgdXBncmFkZXM6IFVwZ3JhZGVzU3RhdGUgPSB7XG4gICAgbmVzdExldmVsOiAxLFxuICAgIGh5cGVyR2FpdDogZmFsc2UsXG4gICAgbG9uZ1dhdmVTY2VudDogZmFsc2UsXG4gICAgZ3lyb0NvbXBhc3M6IGZhbHNlLFxuICB9O1xuXG4gIHB1YmxpYyBiaW9tYXNzID0gMjU7XG4gIHB1YmxpYyB0b3RhbEJpb21hc3NDb2xsZWN0ZWQgPSAwO1xuICBwdWJsaWMgZG9taW5hbmNlID0gMDtcbiAgcHVibGljIHByZXlEZWZlYXRlZCA9IDA7XG4gIHB1YmxpYyBlbGFwc2VkU2Vjb25kcyA9IDA7XG5cbiAgcHVibGljIGFudHM6IEFudFtdID0gW107XG4gIHB1YmxpYyBwcmV5OiBQcmV5W10gPSBbXTtcbiAgcHVibGljIGJpb21hc3NOb2RlczogQmlvbWFzc05vZGVbXSA9IFtdO1xuICBwdWJsaWMgYWNpZEdsb2JzOiBBY2lkR2xvYltdID0gW107XG4gIHB1YmxpYyBzaG9ja3dhdmVzOiBTaG9ja3dhdmVWZnhbXSA9IFtdO1xuICBwdWJsaWMgcHVsc2VzOiBQaGVyb21vbmVQdWxzZVtdID0gW107XG4gIHB1YmxpYyBhbnRNaWxsOiBBbnRNaWxsVm9ydGV4IHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBhbnRNaWxsUmlzayA9IDA7XG5cbiAgcHVibGljIGFybW9yU3BoZXJlUmVtYWluaW5nID0gMDtcbiAgcHVibGljIGFybW9yU3BoZXJlQ29vbGRvd24gPSAwO1xuICBwdWJsaWMgc3BoZXJlQ2VudGVyczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcmFkaXVzOiBudW1iZXIgfT4gPSBbXTtcblxuICAvLyBHcmlkcyAoR1JJRF9XICogR1JJRF9IID0gMTgwICogMTIwKVxuICBwdWJsaWMgcmVhZG9ubHkgZXhwbG9yZUdyaWQgPSBuZXcgRmxvYXQzMkFycmF5KEdSSURfVyAqIEdSSURfSCk7XG4gIHB1YmxpYyByZWFkb25seSBmb29kR3JpZCA9IG5ldyBGbG9hdDMyQXJyYXkoR1JJRF9XICogR1JJRF9IKTtcbiAgcHVibGljIHJlYWRvbmx5IHdhdGVyR3JpZCA9IG5ldyBVaW50OEFycmF5KEdSSURfVyAqIEdSSURfSCk7XG4gIHB1YmxpYyByZWFkb25seSBicmlkZ2VHcmlkID0gbmV3IFVpbnQ4QXJyYXkoR1JJRF9XICogR1JJRF9IKTtcblxuICBwcml2YXRlIG5leHRJZCA9IDE7XG4gIHByaXZhdGUgcm5nU3RhdGUgPSAxMzM3NDI7XG4gIHByaXZhdGUgaGF0Y2hUaW1lciA9IDA7XG4gIHByaXZhdGUgbWlsbENoZWNrVGltZXIgPSAwO1xuICBwcml2YXRlIGJyaWRnZVJlYnVpbGRUaW1lciA9IDA7XG4gIHByaXZhdGUgZW5kbGVzc1NwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHBoYXNlMlNwYXduZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBib3NzU3Bhd25lZCA9IGZhbHNlO1xuICBwcml2YXRlIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzID0ge30pIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJ1aWxkV2F0ZXJNYXNrKCk7XG4gICAgdGhpcy5yZXNldCgndGl0bGUnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZCgpOiBudW1iZXIge1xuICAgIGxldCB0ID0gKHRoaXMucm5nU3RhdGUgKz0gMHg2ZDJiNzlmNSk7XG4gICAgdCA9IE1hdGguaW11bCh0IF4gKHQgPj4+IDE1KSwgdCB8IDEpO1xuICAgIHQgXj0gdCArIE1hdGguaW11bCh0IF4gKHQgPj4+IDcpLCB0IHwgNjEpO1xuICAgIHJldHVybiAoKHQgXiAodCA+Pj4gMTQpKSA+Pj4gMCkgLyA0Mjk0OTY3Mjk2O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdhdGVyTWFzaygpOiB2b2lkIHtcbiAgICB0aGlzLndhdGVyR3JpZC5maWxsKDApO1xuICAgIGZvciAobGV0IGd5ID0gMDsgZ3kgPCBHUklEX0g7IGd5KyspIHtcbiAgICAgIGNvbnN0IHd5ID0gZ3kgKiBDRUxMX1NJWkUgKyBDRUxMX1NJWkUgKiAwLjU7XG4gICAgICBmb3IgKGxldCBneCA9IDA7IGd4IDwgR1JJRF9XOyBneCsrKSB7XG4gICAgICAgIGNvbnN0IHd4ID0gZ3ggKiBDRUxMX1NJWkUgKyBDRUxMX1NJWkUgKiAwLjU7XG4gICAgICAgIGZvciAoY29uc3Qgc3RyZWFtIG9mIFNUUkVBTVMpIHtcbiAgICAgICAgICBjb25zdCBoYWxmVyA9IHN0cmVhbS53aWR0aCAqIDAuNTtcbiAgICAgICAgICBjb25zdCBoYWxmV1NxID0gaGFsZlcgKiBoYWxmVztcbiAgICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0cmVhbS5wb2ludHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICAgICAgICBjb25zdCBhID0gc3RyZWFtLnBvaW50c1tpXTtcbiAgICAgICAgICAgIGNvbnN0IGIgPSBzdHJlYW0ucG9pbnRzW2kgKyAxXTtcbiAgICAgICAgICAgIGlmIChkaXN0VG9TZWdtZW50U3Eod3gsIHd5LCBhLngsIGEueSwgYi54LCBiLnkpIDw9IGhhbGZXU3EpIHtcbiAgICAgICAgICAgICAgdGhpcy53YXRlckdyaWRbZ3kgKiBHUklEX1cgKyBneF0gPSAxO1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzZXQoaW5pdGlhbFNjcmVlbjogR2FtZVNjcmVlbiA9ICdwbGF5aW5nJyk6IHZvaWQge1xuICAgIHRoaXMucm5nU3RhdGUgPSAxMzM3NDI7XG4gICAgdGhpcy5uZXh0SWQgPSAxO1xuICAgIHRoaXMuc2NyZWVuID0gaW5pdGlhbFNjcmVlbjtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSBmYWxzZTtcblxuICAgIHRoaXMucGFyYW1zID0ge1xuICAgICAgZXZhcG9yYXRpb25SYXRlOiAwLjQyLFxuICAgICAgYnJhbmNoaW5nVGhyZXNob2xkOiAwLjM4LFxuICAgICAgYnJpZGdlUmF0aW86IDAuMTgsXG4gICAgfTtcbiAgICB0aGlzLnVwZ3JhZGVzID0ge1xuICAgICAgbmVzdExldmVsOiAxLFxuICAgICAgaHlwZXJHYWl0OiBmYWxzZSxcbiAgICAgIGxvbmdXYXZlU2NlbnQ6IGZhbHNlLFxuICAgICAgZ3lyb0NvbXBhc3M6IGZhbHNlLFxuICAgIH07XG5cbiAgICB0aGlzLmJpb21hc3MgPSAyNTtcbiAgICB0aGlzLnRvdGFsQmlvbWFzc0NvbGxlY3RlZCA9IDA7XG4gICAgdGhpcy5kb21pbmFuY2UgPSAwO1xuICAgIHRoaXMucHJleURlZmVhdGVkID0gMDtcbiAgICB0aGlzLmVsYXBzZWRTZWNvbmRzID0gMDtcblxuICAgIHRoaXMuYW50cyA9IFtdO1xuICAgIHRoaXMucHJleSA9IFtdO1xuICAgIHRoaXMuYmlvbWFzc05vZGVzID0gW107XG4gICAgdGhpcy5hY2lkR2xvYnMgPSBbXTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMgPSBbXTtcbiAgICB0aGlzLnB1bHNlcyA9IFtdO1xuICAgIHRoaXMuYW50TWlsbCA9IG51bGw7XG4gICAgdGhpcy5hbnRNaWxsUmlzayA9IDA7XG4gICAgdGhpcy5hcm1vclNwaGVyZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5hcm1vclNwaGVyZUNvb2xkb3duID0gMDtcbiAgICB0aGlzLnNwaGVyZUNlbnRlcnMgPSBbXTtcblxuICAgIHRoaXMuaGF0Y2hUaW1lciA9IDA7XG4gICAgdGhpcy5taWxsQ2hlY2tUaW1lciA9IDA7XG4gICAgdGhpcy5icmlkZ2VSZWJ1aWxkVGltZXIgPSAwO1xuICAgIHRoaXMuZW5kbGVzc1NwYXduVGltZXIgPSAwO1xuICAgIHRoaXMucGhhc2UyU3Bhd25lZCA9IGZhbHNlO1xuICAgIHRoaXMuYm9zc1NwYXduZWQgPSBmYWxzZTtcblxuICAgIHRoaXMuZXhwbG9yZUdyaWQuZmlsbCgwKTtcbiAgICB0aGlzLmZvb2RHcmlkLmZpbGwoMCk7XG4gICAgdGhpcy5icmlkZ2VHcmlkLmZpbGwoMCk7XG5cbiAgICAvLyBTcGF3biBiaW9tYXNzIG5vZGVzXG4gICAgZm9yIChjb25zdCBkZWYgb2YgSU5JVElBTF9CSU9NQVNTX05PREVTKSB7XG4gICAgICB0aGlzLmJpb21hc3NOb2Rlcy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgIHg6IGRlZi54LFxuICAgICAgICB5OiBkZWYueSxcbiAgICAgICAgYW1vdW50OiBkZWYuYW1vdW50LFxuICAgICAgICBtYXhBbW91bnQ6IGRlZi5hbW91bnQsXG4gICAgICAgIHJhZGl1czogMzAsXG4gICAgICAgIHJlZ3Jvd1RpbWVyOiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gaW5pdGlhbCBwcmV5IChQaGFzZSAxOiAzIEFybW9yZWQgQmVldGxlcyBcdTIwMTQgMSBpbiBub3J0aGVybiBjbGVhcmluZywgMiBhY3Jvc3Mgc3RyZWFtcylcbiAgICB0aGlzLnNwYXduUHJleSgnYmVldGxlJywgOTEwLCAyMzApO1xuICAgIHRoaXMuc3Bhd25QcmV5KCdiZWV0bGUnLCAzMTAsIDQ3MCk7XG4gICAgdGhpcy5zcGF3blByZXkoJ2JlZXRsZScsIDE0OTAsIDQ4MCk7XG5cbiAgICAvLyBTcGF3biBpbml0aWFsIHN3YXJtIG9mIDEyNSB3b3JrZXJzICsgMyB2YW5ndWFyZCBtYWpvcnMgcmFkaWF0aW5nIG91dCBmcm9tIEJpdm91YWMgTmVzdFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI1OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChpIC8gMTI1KSAqIE1hdGguUEkgKiAyICsgKHRoaXMucmFuZCgpIC0gMC41KSAqIDAuMjtcbiAgICAgIGNvbnN0IGRpc3QgPSAzNiArIHRoaXMucmFuZCgpICogMTQ1O1xuICAgICAgdGhpcy5zcGF3bkFudCgnd29ya2VyJywgTkVTVF9YICsgTWF0aC5jb3MoYW5nKSAqIGRpc3QsIE5FU1RfWSArIE1hdGguc2luKGFuZykgKiBkaXN0LCBhbmcpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKGkgLyAzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgdGhpcy5zcGF3bkFudCgnbWFqb3InLCBORVNUX1ggKyBNYXRoLmNvcyhhbmcpICogNTgsIE5FU1RfWSArIE1hdGguc2luKGFuZykgKiA1OCwgYW5nKTtcbiAgICB9XG5cbiAgICAvLyBTZWVkIGluaXRpYWwgZ2xvd2luZyBlbWVyYWxkIHBoZXJvbW9uZSB0ZW5kcmlscyB0b3dhcmQgdGhlIG5lYXJlc3QgYmlvbWFzcyBwb2RzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLmJpb21hc3NOb2Rlc1tpXTtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IDE4OyBzKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHMgLyAxODtcbiAgICAgICAgY29uc3QgcHggPSBORVNUX1ggKyAobm9kZS54IC0gTkVTVF9YKSAqIHQ7XG4gICAgICAgIGNvbnN0IHB5ID0gTkVTVF9ZICsgKG5vZGUueSAtIE5FU1RfWSkgKiB0O1xuICAgICAgICB0aGlzLmRlcG9zaXRHcmlkKHRoaXMuZXhwbG9yZUdyaWQsIHB4LCBweSwgMC41NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jYWxsYmFja3Mub25TY3JlZW5DaGFuZ2U/Lih0aGlzLnNjcmVlbik7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRQbGF5aW5nKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNjcmVlbkNoYW5nZT8uKHRoaXMuc2NyZWVuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY29udGludWVFbmRsZXNzKCk6IHZvaWQge1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSB0cnVlO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3Q/LignRW5kbGVzcyBNb2RlIEFjdGl2ZSBcdTIwMTQgQXBleCBQcmVkYXRvcnMgSW5jb21pbmchJyk7XG4gICAgdGhpcy5zcGF3blByZXkoJ2FyYWNobmlkJywgMjcwLCA3NDApO1xuICAgIHRoaXMuc3Bhd25QcmV5KCdzY29ycGlvbicsIDE1MjAsIDYyMCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TY3JlZW5DaGFuZ2U/Lih0aGlzLnNjcmVlbik7XG4gIH1cblxuICBwdWJsaWMgZ2V0TmVzdENvbmZpZygpIHtcbiAgICByZXR1cm4gTkVTVF9MRVZFTFNbY2xhbXAodGhpcy51cGdyYWRlcy5uZXN0TGV2ZWwgLSAxLCAwLCBORVNUX0xFVkVMUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwdWJsaWMgc3Bhd25BbnQoY2FzdGU6IEFudENhc3RlLCB4OiBudW1iZXIsIHk6IG51bWJlciwgYW5nbGU/OiBudW1iZXIpOiBBbnQge1xuICAgIGNvbnN0IGEgPSBhbmdsZSA/PyB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IG1heEhwID0gY2FzdGUgPT09ICdtYWpvcicgPyA4OCA6IGNhc3RlID09PSAnc3BpdHRlcicgPyAzMiA6IDE4O1xuICAgIGNvbnN0IGFudDogQW50ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIGFuZ2xlOiBhLFxuICAgICAgY2FzdGUsXG4gICAgICBzdGF0ZTogJ2ZvcmFnZScsXG4gICAgICBocDogbWF4SHAsXG4gICAgICBtYXhIcCxcbiAgICAgIGNhcnJ5aW5nOiAwLFxuICAgICAgc3RhbWluYTogMSxcbiAgICAgIHR1cm5BY2N1bTogMCxcbiAgICAgIGF0dGFja0Nvb2xkb3duOiAwLFxuICAgICAgYnJpZGdlQ2VsbDogLTEsXG4gICAgICBzcGhlcmVBbmNob3JYOiBORVNUX1gsXG4gICAgICBzcGhlcmVBbmNob3JZOiBORVNUX1ksXG4gICAgICBzcGhlcmVBbmdsZTogYSxcbiAgICAgIGxlZ1BoYXNlOiB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgIH07XG4gICAgdGhpcy5hbnRzLnB1c2goYW50KTtcbiAgICByZXR1cm4gYW50O1xuICB9XG5cbiAgcHVibGljIHNwYXduUHJleSh0eXBlOiBQcmV5VHlwZSwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiBQcmV5IHtcbiAgICBjb25zdCBjZmcgPSBQUkVZX0NPTkZJR1NbdHlwZV07XG4gICAgY29uc3QgcDogUHJleSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgdHlwZSxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgaG9tZVg6IHgsXG4gICAgICBob21lWTogeSxcbiAgICAgIGFuZ2xlOiB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgaHA6IGNmZy5ocCxcbiAgICAgIG1heEhwOiBjZmcuaHAsXG4gICAgICByYWRpdXM6IGNmZy5yYWRpdXMsXG4gICAgICBzcGVlZDogY2ZnLnNwZWVkLFxuICAgICAgYmlvbWFzc1lpZWxkOiBjZmcuYmlvbWFzc1lpZWxkLFxuICAgICAgZG9taW5hbmNlVmFsdWU6IGNmZy5kb21pbmFuY2VWYWx1ZSxcbiAgICAgIHN0cmlrZUNvb2xkb3duOiBjZmcuc3RyaWtlQ29vbGRvd24gKiAoMC42ICsgdGhpcy5yYW5kKCkgKiAwLjQpLFxuICAgICAgdGVsZWdyYXBoVGltZXI6IDAsXG4gICAgICB0ZWxlZ3JhcGhEdXJhdGlvbjogY2ZnLnRlbGVncmFwaER1cmF0aW9uLFxuICAgICAgc3RyaWtlUmFkaXVzOiBjZmcuc3RyaWtlUmFkaXVzLFxuICAgICAgc3RyaWtlRGFtYWdlOiBjZmcuc3RyaWtlRGFtYWdlLFxuICAgICAgaGl0Rmxhc2g6IDAsXG4gICAgICBhY2lkTWVsdFRpbWVyOiAwLFxuICAgICAgd2lnZ2xlUGhhc2U6IHRoaXMucmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgfTtcbiAgICB0aGlzLnByZXkucHVzaChwKTtcbiAgICByZXR1cm4gcDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXJhbXMocGFydGlhbDogUGFydGlhbDxTd2FybVBhcmFtcz4pOiB2b2lkIHtcbiAgICBpZiAocGFydGlhbC5ldmFwb3JhdGlvblJhdGUgIT09IHVuZGVmaW5lZCkge1xuICAgICAgdGhpcy5wYXJhbXMuZXZhcG9yYXRpb25SYXRlID0gY2xhbXAocGFydGlhbC5ldmFwb3JhdGlvblJhdGUsIDAuMDUsIDEuMCk7XG4gICAgfVxuICAgIGlmIChwYXJ0aWFsLmJyYW5jaGluZ1RocmVzaG9sZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICB0aGlzLnBhcmFtcy5icmFuY2hpbmdUaHJlc2hvbGQgPSBjbGFtcChwYXJ0aWFsLmJyYW5jaGluZ1RocmVzaG9sZCwgMC4wNSwgMS4wKTtcbiAgICB9XG4gICAgaWYgKHBhcnRpYWwuYnJpZGdlUmF0aW8gIT09IHVuZGVmaW5lZCkge1xuICAgICAgdGhpcy5wYXJhbXMuYnJpZGdlUmF0aW8gPSBjbGFtcChwYXJ0aWFsLmJyaWRnZVJhdGlvLCAwLjAsIDAuNDUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwdWxzZUF0KHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgLy8gSWYgY2xpY2tpbmcgbmVhciBhbiBhY3RpdmUgQW50IE1pbGwsIGRpc3J1cHQgaXQhXG4gICAgaWYgKHRoaXMuYW50TWlsbCkge1xuICAgICAgY29uc3QgZHggPSB3eCAtIHRoaXMuYW50TWlsbC54O1xuICAgICAgY29uc3QgZHkgPSB3eSAtIHRoaXMuYW50TWlsbC55O1xuICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9ICh0aGlzLmFudE1pbGwucmFkaXVzICsgNzUpICogKHRoaXMuYW50TWlsbC5yYWRpdXMgKyA3NSkpIHtcbiAgICAgICAgdGhpcy5kaXNydXB0QW50TWlsbCh0aGlzLmFudE1pbGwueCwgdGhpcy5hbnRNaWxsLnkpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT3RoZXJ3aXNlIGVtaXQgYSBjbGVhbiBhdHRyYWN0YW50IHBoZXJvbW9uZSBiZWFjb24gcHVsc2VcbiAgICB0aGlzLnB1bHNlcy5wdXNoKHsgeDogd3gsIHk6IHd5LCBhZ2U6IDAsIGR1cmF0aW9uOiAwLjksIGtpbmQ6ICdhdHRyYWN0JyB9KTtcbiAgICBjb25zdCByYWRpdXNDZWxscyA9IDU7XG4gICAgY29uc3QgY2d4ID0gTWF0aC5mbG9vcih3eCAvIENFTExfU0laRSk7XG4gICAgY29uc3QgY2d5ID0gTWF0aC5mbG9vcih3eSAvIENFTExfU0laRSk7XG4gICAgZm9yIChsZXQgZHkgPSAtcmFkaXVzQ2VsbHM7IGR5IDw9IHJhZGl1c0NlbGxzOyBkeSsrKSB7XG4gICAgICBmb3IgKGxldCBkeCA9IC1yYWRpdXNDZWxsczsgZHggPD0gcmFkaXVzQ2VsbHM7IGR4KyspIHtcbiAgICAgICAgY29uc3QgZ3ggPSBjZ3ggKyBkeDtcbiAgICAgICAgY29uc3QgZ3kgPSBjZ3kgKyBkeTtcbiAgICAgICAgaWYgKGd4IDwgMCB8fCBneCA+PSBHUklEX1cgfHwgZ3kgPCAwIHx8IGd5ID49IEdSSURfSCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgIGlmIChkIDw9IHJhZGl1c0NlbGxzKSB7XG4gICAgICAgICAgY29uc3Qgc3RyZW5ndGggPSAoMSAtIGQgLyByYWRpdXNDZWxscykgKiAwLjk7XG4gICAgICAgICAgY29uc3QgaWR4ID0gZ3kgKiBHUklEX1cgKyBneDtcbiAgICAgICAgICB0aGlzLmZvb2RHcmlkW2lkeF0gPSBNYXRoLm1pbigxLjUsIHRoaXMuZm9vZEdyaWRbaWR4XSArIHN0cmVuZ3RoKTtcbiAgICAgICAgICB0aGlzLmV4cGxvcmVHcmlkW2lkeF0gPSBNYXRoLm1pbigxLjUsIHRoaXMuZXhwbG9yZUdyaWRbaWR4XSArIHN0cmVuZ3RoICogMC42KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZGlzcnVwdEFudE1pbGwoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlcy5wdXNoKHsgeCwgeSwgYWdlOiAwLCBkdXJhdGlvbjogMS4wLCBraW5kOiAnZGlzcnVwdCcgfSk7XG4gICAgLy8gQ2xlYXIgc3RhbGUgZXhwbG9yZSBwaGVyb21vbmUgaW4gdGhlIHZvcnRleCB6b25lIGFuZCBzY2F0dGVyIHRyYXBwZWQgYW50c1xuICAgIGNvbnN0IGNneCA9IE1hdGguZmxvb3IoeCAvIENFTExfU0laRSk7XG4gICAgY29uc3QgY2d5ID0gTWF0aC5mbG9vcih5IC8gQ0VMTF9TSVpFKTtcbiAgICBmb3IgKGxldCBkeSA9IC05OyBkeSA8PSA5OyBkeSsrKSB7XG4gICAgICBmb3IgKGxldCBkeCA9IC05OyBkeCA8PSA5OyBkeCsrKSB7XG4gICAgICAgIGNvbnN0IGd4ID0gY2d4ICsgZHg7XG4gICAgICAgIGNvbnN0IGd5ID0gY2d5ICsgZHk7XG4gICAgICAgIGlmIChneCA8IDAgfHwgZ3ggPj0gR1JJRF9XIHx8IGd5IDwgMCB8fCBneSA+PSBHUklEX0gpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gODEpIHtcbiAgICAgICAgICB0aGlzLmV4cGxvcmVHcmlkW2d5ICogR1JJRF9XICsgZ3hdICo9IDAuMTI7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBhbnQgb2YgdGhpcy5hbnRzKSB7XG4gICAgICBjb25zdCBkeCA9IGFudC54IC0geDtcbiAgICAgIGNvbnN0IGR5ID0gYW50LnkgLSB5O1xuICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9IDExNSAqIDExNSkge1xuICAgICAgICBhbnQuYW5nbGUgPSBNYXRoLmF0YW4yKGR5LCBkeCkgKyAodGhpcy5yYW5kKCkgLSAwLjUpICogMC43O1xuICAgICAgICBhbnQudHVybkFjY3VtID0gMDtcbiAgICAgICAgYW50LnN0YW1pbmEgPSBNYXRoLm1pbigxLCBhbnQuc3RhbWluYSArIDAuNDUpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmFudE1pbGwgPSBudWxsO1xuICAgIHRoaXMuYW50TWlsbFJpc2sgPSBNYXRoLm1heCgwLCB0aGlzLmFudE1pbGxSaXNrIC0gMC41KTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oJ0FudCBNaWxsIERpc3J1cHRlZCEnKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQXJtb3JTcGhlcmUoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5hcm1vclNwaGVyZUNvb2xkb3duID4gMCB8fCB0aGlzLmFybW9yU3BoZXJlUmVtYWluaW5nID4gMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5hcm1vclNwaGVyZVJlbWFpbmluZyA9IEFSTU9SX1NQSEVSRV9EVVJBVElPTjtcbiAgICB0aGlzLmFybW9yU3BoZXJlQ29vbGRvd24gPSBBUk1PUl9TUEhFUkVfQ09PTERPV047XG4gICAgdGhpcy5zcGhlcmVDZW50ZXJzID0gW107XG5cbiAgICAvLyBGb3JtIGFybW9yIHNwaGVyZXMgYXJvdW5kIGVuZ2FnZWQgcHJleSArIHRoZSBCaXZvdWFjIE5lc3RcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcmV5KSB7XG4gICAgICBsZXQgbmVhcmJ5ID0gMDtcbiAgICAgIGZvciAoY29uc3QgYW50IG9mIHRoaXMuYW50cykge1xuICAgICAgICBjb25zdCBkeCA9IGFudC54IC0gcC54O1xuICAgICAgICBjb25zdCBkeSA9IGFudC55IC0gcC55O1xuICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPCAxNjAgKiAxNjApIG5lYXJieSsrO1xuICAgICAgfVxuICAgICAgaWYgKG5lYXJieSA+PSA2KSB7XG4gICAgICAgIHRoaXMuc3BoZXJlQ2VudGVycy5wdXNoKHsgeDogcC54LCB5OiBwLnksIHJhZGl1czogcC5yYWRpdXMgKyAyNiB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gQWx3YXlzIGluY2x1ZGUgYSBwcm90ZWN0aXZlIHNwaGVyZSBhdCB0aGUgQml2b3VhYyBOZXN0IGlmIG5vIHByZXkgc3BoZXJlcyBmb3JtZWRcbiAgICBpZiAodGhpcy5zcGhlcmVDZW50ZXJzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zcGhlcmVDZW50ZXJzLnB1c2goeyB4OiBORVNUX1gsIHk6IE5FU1RfWSwgcmFkaXVzOiB0aGlzLmdldE5lc3RDb25maWcoKS5uZXN0UmFkaXVzICsgMjQgfSk7XG4gICAgfVxuXG4gICAgLy8gUmFsbHkgbmVhcmJ5IHdvcmtlcnMgaW50byBvcmJpdGluZyBhcm1vcmVkIHNoZWxsXG4gICAgZm9yIChjb25zdCBhbnQgb2YgdGhpcy5hbnRzKSB7XG4gICAgICBpZiAoYW50LnN0YXRlID09PSAnYnJpZGdpbmcnKSBjb250aW51ZTtcbiAgICAgIGZvciAoY29uc3Qgc2Mgb2YgdGhpcy5zcGhlcmVDZW50ZXJzKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gYW50LnggLSBzYy54O1xuICAgICAgICBjb25zdCBkeSA9IGFudC55IC0gc2MueTtcbiAgICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9IChzYy5yYWRpdXMgKyA5NSkgKiAoc2MucmFkaXVzICsgOTUpKSB7XG4gICAgICAgICAgYW50LnN0YXRlID0gJ3NwaGVyZSc7XG4gICAgICAgICAgYW50LnNwaGVyZUFuY2hvclggPSBzYy54O1xuICAgICAgICAgIGFudC5zcGhlcmVBbmNob3JZID0gc2MueTtcbiAgICAgICAgICBhbnQuc3BoZXJlQW5nbGUgPSBNYXRoLmF0YW4yKGR5LCBkeCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vbkFybW9yU3BoZXJlPy4oKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oJ0FybW9yIFNwaGVyZSBFbmdhZ2VkIFx1MjAxNCA4NSUgU3RyaWtlIEFic29ycHRpb24hJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgYnV5VXBncmFkZShraW5kOiAnbmVzdCcgfCAnc3BlZWQnIHwgJ3NjZW50JyB8ICdneXJvJyB8ICdtYWpvcicgfCAnc3BpdHRlcicpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuXG4gICAgaWYgKGtpbmQgPT09ICduZXN0Jykge1xuICAgICAgY29uc3QgY2ZnID0gdGhpcy5nZXROZXN0Q29uZmlnKCk7XG4gICAgICBpZiAoY2ZnLnVwZ3JhZGVDb3N0ID09PSBudWxsIHx8IHRoaXMuYmlvbWFzcyA8IGNmZy51cGdyYWRlQ29zdCkgcmV0dXJuIGZhbHNlO1xuICAgICAgdGhpcy5iaW9tYXNzIC09IGNmZy51cGdyYWRlQ29zdDtcbiAgICAgIHRoaXMudXBncmFkZXMubmVzdExldmVsICs9IDE7XG4gICAgICAvLyBCdXJzdC1oYXRjaCAxOCBjZWxlYnJhdG9yeSB3b3JrZXJzIVxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICB0aGlzLnNwYXduQW50KCd3b3JrZXInLCBORVNUX1ggKyBNYXRoLmNvcyhhKSAqIDMyLCBORVNUX1kgKyBNYXRoLnNpbihhKSAqIDMyLCBhKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVXBncmFkZT8uKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oYEJpdm91YWMgTmVzdCBFeHBhbmRlZCB0byBMZXZlbCAke3RoaXMudXBncmFkZXMubmVzdExldmVsfSFgKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmIChraW5kID09PSAnc3BlZWQnKSB7XG4gICAgICBpZiAodGhpcy51cGdyYWRlcy5oeXBlckdhaXQgfHwgdGhpcy5iaW9tYXNzIDwgVVBHUkFERV9DT1NUUy5zcGVlZCkgcmV0dXJuIGZhbHNlO1xuICAgICAgdGhpcy5iaW9tYXNzIC09IFVQR1JBREVfQ09TVFMuc3BlZWQ7XG4gICAgICB0aGlzLnVwZ3JhZGVzLmh5cGVyR2FpdCA9IHRydWU7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVwZ3JhZGU/LigpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdD8uKCdIeXBlci1HYWl0IEZvcm11bGEgQWN0aXZlOiArNjUlIE1hcmNoIFNwZWVkIScpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKGtpbmQgPT09ICdzY2VudCcpIHtcbiAgICAgIGlmICh0aGlzLnVwZ3JhZGVzLmxvbmdXYXZlU2NlbnQgfHwgdGhpcy5iaW9tYXNzIDwgVVBHUkFERV9DT1NUUy5zY2VudCkgcmV0dXJuIGZhbHNlO1xuICAgICAgdGhpcy5iaW9tYXNzIC09IFVQR1JBREVfQ09TVFMuc2NlbnQ7XG4gICAgICB0aGlzLnVwZ3JhZGVzLmxvbmdXYXZlU2NlbnQgPSB0cnVlO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VcGdyYWRlPy4oKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3Q/LignTG9uZy1XYXZlIFNjZW50IEFjdGl2ZTogMlx1MDBENyBQaGVyb21vbmUgUmFuZ2UhJyk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoa2luZCA9PT0gJ2d5cm8nKSB7XG4gICAgICBpZiAodGhpcy51cGdyYWRlcy5neXJvQ29tcGFzcyB8fCB0aGlzLmJpb21hc3MgPCBVUEdSQURFX0NPU1RTLmd5cm8pIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMuYmlvbWFzcyAtPSBVUEdSQURFX0NPU1RTLmd5cm87XG4gICAgICB0aGlzLnVwZ3JhZGVzLmd5cm9Db21wYXNzID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmFudE1pbGwpIHRoaXMuZGlzcnVwdEFudE1pbGwodGhpcy5hbnRNaWxsLngsIHRoaXMuYW50TWlsbC55KTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVXBncmFkZT8uKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oJ0d5cm8tQ29tcGFzcyBFbnp5bWUgQWN0aXZlOiBBbnQtTWlsbCBSZXNpc3RhbnQhJyk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoa2luZCA9PT0gJ21ham9yJykge1xuICAgICAgaWYgKHRoaXMuYmlvbWFzcyA8IFVQR1JBREVfQ09TVFMubWFqb3IpIHJldHVybiBmYWxzZTtcbiAgICAgIGlmICh0aGlzLmFudHMubGVuZ3RoID49IHRoaXMuZ2V0TmVzdENvbmZpZygpLm1heFBvcCkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oJ05lc3QgYXQgTWF4IENhcGFjaXR5IFx1MjAxNCBHcm93IE5lc3QhJyk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYmlvbWFzcyAtPSBVUEdSQURFX0NPU1RTLm1ham9yO1xuICAgICAgLy8gU3Bhd24gMyBIZWF2eSBBcm1vciBNYWpvcnMgcGVyIGJyb29kIHB1cmNoYXNlIVxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMucmFuZCgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIHRoaXMuc3Bhd25BbnQoJ21ham9yJywgTkVTVF9YICsgTWF0aC5jb3MoYSkgKiAzOCwgTkVTVF9ZICsgTWF0aC5zaW4oYSkgKiAzOCwgYSk7XG4gICAgICB9XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVwZ3JhZGU/LigpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdD8uKCczIEhlYXZ5IEFybW9yIE1ham9ycyBIYXRjaGVkIScpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKGtpbmQgPT09ICdzcGl0dGVyJykge1xuICAgICAgaWYgKHRoaXMuYmlvbWFzcyA8IFVQR1JBREVfQ09TVFMuc3BpdHRlcikgcmV0dXJuIGZhbHNlO1xuICAgICAgaWYgKHRoaXMuYW50cy5sZW5ndGggPj0gdGhpcy5nZXROZXN0Q29uZmlnKCkubWF4UG9wKSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3Q/LignTmVzdCBhdCBNYXggQ2FwYWNpdHkgXHUyMDE0IEdyb3cgTmVzdCEnKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgdGhpcy5iaW9tYXNzIC09IFVQR1JBREVfQ09TVFMuc3BpdHRlcjtcbiAgICAgIC8vIFNwYXduIDMgQWNpZGljIFNwaXR0ZXJzIHBlciBicm9vZCBwdXJjaGFzZSFcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICB0aGlzLnNwYXduQW50KCdzcGl0dGVyJywgTkVTVF9YICsgTWF0aC5jb3MoYSkgKiAzOCwgTkVTVF9ZICsgTWF0aC5zaW4oYSkgKiAzOCwgYSk7XG4gICAgICB9XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVwZ3JhZGU/LigpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdD8uKCczIEFjaWRpYyBTcGl0dGVycyBIYXRjaGVkIScpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXBvc2l0R3JpZChncmlkOiBGbG9hdDMyQXJyYXksIHd4OiBudW1iZXIsIHd5OiBudW1iZXIsIGFtb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZ3ggPSBNYXRoLmZsb29yKHd4IC8gQ0VMTF9TSVpFKTtcbiAgICBjb25zdCBneSA9IE1hdGguZmxvb3Iod3kgLyBDRUxMX1NJWkUpO1xuICAgIGlmIChneCA8IDAgfHwgZ3ggPj0gR1JJRF9XIHx8IGd5IDwgMCB8fCBneSA+PSBHUklEX0gpIHJldHVybjtcbiAgICBjb25zdCBpZHggPSBneSAqIEdSSURfVyArIGd4O1xuICAgIGNvbnN0IG5leHQgPSBncmlkW2lkeF0gKyBhbW91bnQ7XG4gICAgZ3JpZFtpZHhdID0gbmV4dCA+IDEuNiA/IDEuNiA6IG5leHQ7XG5cbiAgICBjb25zdCBoYWxvID0gYW1vdW50ICogMC4yODtcbiAgICBpZiAoZ3ggPiAwKSBncmlkW2lkeCAtIDFdID0gTWF0aC5taW4oMS42LCBncmlkW2lkeCAtIDFdICsgaGFsbyk7XG4gICAgaWYgKGd4IDwgR1JJRF9XIC0gMSkgZ3JpZFtpZHggKyAxXSA9IE1hdGgubWluKDEuNiwgZ3JpZFtpZHggKyAxXSArIGhhbG8pO1xuICAgIGlmIChneSA+IDApIGdyaWRbaWR4IC0gR1JJRF9XXSA9IE1hdGgubWluKDEuNiwgZ3JpZFtpZHggLSBHUklEX1ddICsgaGFsbyk7XG4gICAgaWYgKGd5IDwgR1JJRF9IIC0gMSkgZ3JpZFtpZHggKyBHUklEX1ddID0gTWF0aC5taW4oMS42LCBncmlkW2lkeCArIEdSSURfV10gKyBoYWxvKTtcbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlR3JpZChncmlkOiBGbG9hdDMyQXJyYXksIHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IGd4ID0gTWF0aC5mbG9vcih3eCAvIENFTExfU0laRSk7XG4gICAgY29uc3QgZ3kgPSBNYXRoLmZsb29yKHd5IC8gQ0VMTF9TSVpFKTtcbiAgICBpZiAoZ3ggPCAwIHx8IGd4ID49IEdSSURfVyB8fCBneSA8IDAgfHwgZ3kgPj0gR1JJRF9IKSByZXR1cm4gMDtcbiAgICByZXR1cm4gZ3JpZFtneSAqIEdSSURfVyArIGd4XTtcbiAgfVxuXG4gIHByaXZhdGUgaXNXYXRlckF0KHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBneCA9IE1hdGguZmxvb3Iod3ggLyBDRUxMX1NJWkUpO1xuICAgIGNvbnN0IGd5ID0gTWF0aC5mbG9vcih3eSAvIENFTExfU0laRSk7XG4gICAgaWYgKGd4IDwgMCB8fCBneCA+PSBHUklEX1cgfHwgZ3kgPCAwIHx8IGd5ID49IEdSSURfSCkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLndhdGVyR3JpZFtneSAqIEdSSURfVyArIGd4XSA9PT0gMTtcbiAgfVxuXG4gIHByaXZhdGUgaXNCcmlkZ2VkQXQod3g6IG51bWJlciwgd3k6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGd4ID0gTWF0aC5mbG9vcih3eCAvIENFTExfU0laRSk7XG4gICAgY29uc3QgZ3kgPSBNYXRoLmZsb29yKHd5IC8gQ0VMTF9TSVpFKTtcbiAgICBpZiAoZ3ggPCAwIHx8IGd4ID49IEdSSURfVyB8fCBneSA8IDAgfHwgZ3kgPj0gR1JJRF9IKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRoaXMuYnJpZGdlR3JpZFtneSAqIEdSSURfVyArIGd4XSA+IDA7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRCcmlkZ2VHcmlkKCk6IHZvaWQge1xuICAgIHRoaXMuYnJpZGdlR3JpZC5maWxsKDApO1xuICAgIGZvciAoY29uc3QgYW50IG9mIHRoaXMuYW50cykge1xuICAgICAgaWYgKGFudC5zdGF0ZSAhPT0gJ2JyaWRnaW5nJykgY29udGludWU7XG4gICAgICBjb25zdCBjZ3ggPSBNYXRoLmZsb29yKGFudC54IC8gQ0VMTF9TSVpFKTtcbiAgICAgIGNvbnN0IGNneSA9IE1hdGguZmxvb3IoYW50LnkgLyBDRUxMX1NJWkUpO1xuICAgICAgZm9yIChsZXQgZHkgPSAtMjsgZHkgPD0gMjsgZHkrKykge1xuICAgICAgICBmb3IgKGxldCBkeCA9IC0yOyBkeCA8PSAyOyBkeCsrKSB7XG4gICAgICAgICAgY29uc3QgZ3ggPSBjZ3ggKyBkeDtcbiAgICAgICAgICBjb25zdCBneSA9IGNneSArIGR5O1xuICAgICAgICAgIGlmIChneCA8IDAgfHwgZ3ggPj0gR1JJRF9XIHx8IGd5IDwgMCB8fCBneSA+PSBHUklEX0gpIGNvbnRpbnVlO1xuICAgICAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8PSA1KSB7XG4gICAgICAgICAgICB0aGlzLmJyaWRnZUdyaWRbZ3kgKiBHUklEX1cgKyBneF0gPSAxO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBpZiAoaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLmVsYXBzZWRTZWNvbmRzICs9IGNsYW1wZWREdDtcbiAgICB9XG5cbiAgICAvLyAxLiBEZWNheSBwaGVyb21vbmUgZ3JpZHNcbiAgICAvLyBFdmFwb3JhdGlvbiByYXRlIDAuMDUgLT4gdmVyeSBzbG93IGRlY2F5ICgwLjA0L3MpOyAxLjAgLT4gcmFwaWQgZGVjYXkgKDEuMDUvcylcbiAgICBjb25zdCBleHBsb3JlRGVjYXkgPSBNYXRoLmV4cCgtKDAuMDMgKyB0aGlzLnBhcmFtcy5ldmFwb3JhdGlvblJhdGUgKiAwLjkyKSAqIGNsYW1wZWREdCk7XG4gICAgY29uc3QgZm9vZERlY2F5ID0gTWF0aC5leHAoLSgwLjAyNSArIHRoaXMucGFyYW1zLmV2YXBvcmF0aW9uUmF0ZSAqIDAuNjgpICogY2xhbXBlZER0KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZXhwbG9yZUdyaWQubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSB0aGlzLmV4cGxvcmVHcmlkW2ldICogZXhwbG9yZURlY2F5O1xuICAgICAgdGhpcy5leHBsb3JlR3JpZFtpXSA9IGUgPCAwLjAwNCA/IDAgOiBlO1xuICAgICAgY29uc3QgZiA9IHRoaXMuZm9vZEdyaWRbaV0gKiBmb29kRGVjYXk7XG4gICAgICB0aGlzLmZvb2RHcmlkW2ldID0gZiA8IDAuMDA0ID8gMCA6IGY7XG4gICAgfVxuXG4gICAgLy8gMi4gQXJtb3Igc3BoZXJlIGNvb2xkb3duc1xuICAgIGlmICh0aGlzLmFybW9yU3BoZXJlQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmFybW9yU3BoZXJlQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmFybW9yU3BoZXJlQ29vbGRvd24gLSBjbGFtcGVkRHQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5hcm1vclNwaGVyZVJlbWFpbmluZyA+IDApIHtcbiAgICAgIHRoaXMuYXJtb3JTcGhlcmVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLmFybW9yU3BoZXJlUmVtYWluaW5nIC0gY2xhbXBlZER0KTtcbiAgICAgIGlmICh0aGlzLmFybW9yU3BoZXJlUmVtYWluaW5nID09PSAwKSB7XG4gICAgICAgIHRoaXMuc3BoZXJlQ2VudGVycyA9IFtdO1xuICAgICAgICBmb3IgKGNvbnN0IGFudCBvZiB0aGlzLmFudHMpIHtcbiAgICAgICAgICBpZiAoYW50LnN0YXRlID09PSAnc3BoZXJlJykgYW50LnN0YXRlID0gJ2ZvcmFnZSc7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBQYXNzaXZlIEJpdm91YWMgTmVzdCBoYXRjaGluZyAod2hlbiBwbGF5aW5nICYgYmVsb3cgY2FwKVxuICAgIGNvbnN0IG5lc3RDZmcgPSB0aGlzLmdldE5lc3RDb25maWcoKTtcbiAgICBpZiAoaXNQbGF5aW5nICYmIHRoaXMuYW50cy5sZW5ndGggPiAwICYmIHRoaXMuYW50cy5sZW5ndGggPCBuZXN0Q2ZnLm1heFBvcCkge1xuICAgICAgdGhpcy5oYXRjaFRpbWVyICs9IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLmhhdGNoVGltZXIgPj0gbmVzdENmZy5oYXRjaEludGVydmFsKSB7XG4gICAgICAgIHRoaXMuaGF0Y2hUaW1lciAtPSBuZXN0Q2ZnLmhhdGNoSW50ZXJ2YWw7XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICB0aGlzLnNwYXduQW50KCd3b3JrZXInLCBORVNUX1ggKyBNYXRoLmNvcyhhKSAqIDI0LCBORVNUX1kgKyBNYXRoLnNpbihhKSAqIDI0LCBhKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBSZWJ1aWxkIGJyaWRnZSBncmlkIHBlcmlvZGljYWxseSBhbmQgdHJpbSBleGNlc3MgYnJpZGdlIGFudHMgaWYgcGxheWVyIGxvd2VyZWQgYnJpZGdlUmF0aW9cbiAgICB0aGlzLmJyaWRnZVJlYnVpbGRUaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgaWYgKHRoaXMuYnJpZGdlUmVidWlsZFRpbWVyID49IDAuMTUpIHtcbiAgICAgIHRoaXMuYnJpZGdlUmVidWlsZFRpbWVyID0gMDtcbiAgICAgIGNvbnN0IHdvcmtlcnMgPSB0aGlzLmFudHMuZmlsdGVyKChhKSA9PiBhLmNhc3RlID09PSAnd29ya2VyJyk7XG4gICAgICBjb25zdCBtYXhCcmlkZ2VzID0gTWF0aC5mbG9vcih3b3JrZXJzLmxlbmd0aCAqIHRoaXMucGFyYW1zLmJyaWRnZVJhdGlvKTtcbiAgICAgIGxldCBicmlkZ2luZyA9IDA7XG4gICAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hbnRzKSB7XG4gICAgICAgIGlmIChhLnN0YXRlID09PSAnYnJpZGdpbmcnKSB7XG4gICAgICAgICAgYnJpZGdpbmcrKztcbiAgICAgICAgICBpZiAoYnJpZGdpbmcgPiBtYXhCcmlkZ2VzKSB7XG4gICAgICAgICAgICBhLnN0YXRlID0gJ2ZvcmFnZSc7XG4gICAgICAgICAgICBhLmJyaWRnZUNlbGwgPSAtMTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucmVidWlsZEJyaWRnZUdyaWQoKTtcbiAgICB9XG5cbiAgICAvLyA1LiBVcGRhdGUgQmlvbWFzcyBub2RlcyAocmVncm93IGRlcGxldGVkIG91dGVyIGdyb3ZlcyBzbG93bHkpXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuYmlvbWFzc05vZGVzKSB7XG4gICAgICBpZiAobm9kZS5hbW91bnQgPD0gMCkge1xuICAgICAgICBub2RlLnJlZ3Jvd1RpbWVyICs9IGNsYW1wZWREdDtcbiAgICAgICAgaWYgKG5vZGUucmVncm93VGltZXIgPj0gMjIpIHtcbiAgICAgICAgICBub2RlLnJlZ3Jvd1RpbWVyID0gMDtcbiAgICAgICAgICBub2RlLmFtb3VudCA9IE1hdGgucm91bmQobm9kZS5tYXhBbW91bnQgKiAwLjc1KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU3VidGxlIGFtYmllbnQgYW1iZXIgc2NlbnQgYXJvdW5kIHJpY2ggYmlvbWFzcyBwb2RzIHNvIG5lYXJieSBzY291dHMgZGV0ZWN0IHRoZW1cbiAgICAgICAgdGhpcy5kZXBvc2l0R3JpZCh0aGlzLmZvb2RHcmlkLCBub2RlLngsIG5vZGUueSwgMC4yMiAqIGNsYW1wZWREdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gVXBkYXRlIEFudHNcbiAgICB0aGlzLnVwZGF0ZUFudHMoY2xhbXBlZER0LCBpc1BsYXlpbmcpO1xuXG4gICAgLy8gNy4gVXBkYXRlIEFjaWQgR2xvYnNcbiAgICB0aGlzLnVwZGF0ZUFjaWRHbG9icyhjbGFtcGVkRHQpO1xuXG4gICAgLy8gOC4gVXBkYXRlIEdpYW50IFByZXkgJiBDb21iYXRcbiAgICBpZiAoaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLnVwZGF0ZVByZXkoY2xhbXBlZER0KTtcbiAgICAgIHRoaXMudXBkYXRlUHJvZ3Jlc3Npb24oY2xhbXBlZER0KTtcbiAgICB9XG5cbiAgICAvLyA5LiBBbnQgTWlsbCBEZXRlY3Rpb24gJiBWb3J0ZXggRHJhaW5cbiAgICB0aGlzLm1pbGxDaGVja1RpbWVyICs9IGNsYW1wZWREdDtcbiAgICBpZiAodGhpcy5taWxsQ2hlY2tUaW1lciA+PSAwLjQpIHtcbiAgICAgIHRoaXMubWlsbENoZWNrVGltZXIgPSAwO1xuICAgICAgdGhpcy5ldmFsdWF0ZUFudE1pbGwoaXNQbGF5aW5nKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYW50TWlsbCkge1xuICAgICAgdGhpcy5hbnRNaWxsLmFnZSArPSBjbGFtcGVkRHQ7XG4gICAgfVxuXG4gICAgLy8gMTAuIFZpc3VhbCBwdWxzZXMgJiBzaG9ja3dhdmVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3cgPSB0aGlzLnNob2Nrd2F2ZXNbaV07XG4gICAgICBzdy5hZ2UgKz0gY2xhbXBlZER0O1xuICAgICAgY29uc3QgdCA9IHN3LmFnZSAvIHN3LmR1cmF0aW9uO1xuICAgICAgaWYgKHQgPj0gMSkge1xuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3cucmFkaXVzID0gc3cubWF4UmFkaXVzICogKDAuMiArIDAuOCAqIHQpO1xuICAgICAgICBzdy5hbHBoYSA9IDEgLSB0O1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wdWxzZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnB1bHNlc1tpXTtcbiAgICAgIHAuYWdlICs9IGNsYW1wZWREdDtcbiAgICAgIGlmIChwLmFnZSA+PSBwLmR1cmF0aW9uKSB0aGlzLnB1bHNlcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgLy8gMTEuIExvc3MgY29uZGl0aW9uIGNoZWNrXG4gICAgaWYgKGlzUGxheWluZyAmJiB0aGlzLmFudHMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNjcmVlbkNoYW5nZT8uKCdnYW1lb3ZlcicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQW50cyhkdDogbnVtYmVyLCBpc1BsYXlpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzcGVlZE11bHQgPSB0aGlzLnVwZ3JhZGVzLmh5cGVyR2FpdCA/IDEuNjUgOiAxLjA7XG4gICAgY29uc3Qgc2Vuc29yRGlzdCA9IHRoaXMudXBncmFkZXMubG9uZ1dhdmVTY2VudCA/IDQ0IDogMjQ7XG4gICAgY29uc3Qgc2Vuc29yQW5nbGUgPSAwLjU2O1xuICAgIGNvbnN0IG5lc3RSYWRpdXMgPSB0aGlzLmdldE5lc3RDb25maWcoKS5uZXN0UmFkaXVzO1xuXG4gICAgbGV0IHdvcmtlckNvdW50ID0gMDtcbiAgICBsZXQgYnJpZGdpbmdDb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBhIG9mIHRoaXMuYW50cykge1xuICAgICAgaWYgKGEuY2FzdGUgPT09ICd3b3JrZXInKSB3b3JrZXJDb3VudCsrO1xuICAgICAgaWYgKGEuc3RhdGUgPT09ICdicmlkZ2luZycpIGJyaWRnaW5nQ291bnQrKztcbiAgICB9XG4gICAgY29uc3QgbWF4QnJpZGdlcyA9IE1hdGguZmxvb3Iod29ya2VyQ291bnQgKiB0aGlzLnBhcmFtcy5icmlkZ2VSYXRpbyk7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5hbnRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBhbnQgPSB0aGlzLmFudHNbaV07XG4gICAgICBpZiAoYW50LmhwIDw9IDApIHtcbiAgICAgICAgdGhpcy5hbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChhbnQuYXR0YWNrQ29vbGRvd24gPiAwKSBhbnQuYXR0YWNrQ29vbGRvd24gLT0gZHQ7XG4gICAgICBhbnQubGVnUGhhc2UgKz0gZHQgKiAoYW50LnN0YXRlID09PSAnYnJpZGdpbmcnID8gMi41IDogMTQgKiBzcGVlZE11bHQpO1xuXG4gICAgICAvLyBTdGF0ZTogQlJJREdJTkcgKGxpdmluZyBicmlkZ2Ugc3BhbiBvdmVyIHN0cmVhbSlcbiAgICAgIGlmIChhbnQuc3RhdGUgPT09ICdicmlkZ2luZycpIHtcbiAgICAgICAgYW50LnN0YW1pbmEgPSBNYXRoLm1pbigxLCBhbnQuc3RhbWluYSArIGR0ICogMC4xKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0YXRlOiBBUk1PUiBTUEhFUkUgKG9yYml0aW5nIGRlZmVuc2l2ZSBjbHVzdGVyKVxuICAgICAgaWYgKGFudC5zdGF0ZSA9PT0gJ3NwaGVyZScpIHtcbiAgICAgICAgYW50LnNwaGVyZUFuZ2xlICs9IGR0ICogNC44O1xuICAgICAgICBjb25zdCB0YXJnZXRYID0gYW50LnNwaGVyZUFuY2hvclggKyBNYXRoLmNvcyhhbnQuc3BoZXJlQW5nbGUpICogNDY7XG4gICAgICAgIGNvbnN0IHRhcmdldFkgPSBhbnQuc3BoZXJlQW5jaG9yWSArIE1hdGguc2luKGFudC5zcGhlcmVBbmdsZSkgKiA0NjtcbiAgICAgICAgYW50LnggKz0gKHRhcmdldFggLSBhbnQueCkgKiBNYXRoLm1pbigxLCBkdCAqIDgpO1xuICAgICAgICBhbnQueSArPSAodGFyZ2V0WSAtIGFudC55KSAqIE1hdGgubWluKDEsIGR0ICogOCk7XG4gICAgICAgIGFudC5hbmdsZSA9IGFudC5zcGhlcmVBbmdsZSArIE1hdGguUEkgKiAwLjU7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBCYXNlIG1vdmVtZW50IHNwZWVkIGJ5IGNhc3RlXG4gICAgICBsZXQgYmFzZVNwZWVkID0gYW50LmNhc3RlID09PSAnbWFqb3InID8gNzYgOiBhbnQuY2FzdGUgPT09ICdzcGl0dGVyJyA/IDg0IDogOTY7XG4gICAgICBiYXNlU3BlZWQgKj0gc3BlZWRNdWx0O1xuXG4gICAgICAvLyBCb29zdCBzcGVlZCB3aGVuIHNwcmludGluZyBvdmVyIGEgTGl2aW5nIEJyaWRnZSFcbiAgICAgIGNvbnN0IG9uV2F0ZXIgPSB0aGlzLmlzV2F0ZXJBdChhbnQueCwgYW50LnkpO1xuICAgICAgY29uc3Qgb25CcmlkZ2UgPSBvbldhdGVyICYmIHRoaXMuaXNCcmlkZ2VkQXQoYW50LngsIGFudC55KTtcbiAgICAgIGlmIChvbkJyaWRnZSkgYmFzZVNwZWVkICo9IDEuNDg7XG5cbiAgICAgIGNvbnN0IHByZXZBbmdsZSA9IGFudC5hbmdsZTtcblxuICAgICAgLy8gU3RhdGU6IFJFVFVSTiAoY2FycnlpbmcgYmlvbWFzcyBiYWNrIHRvIExpdmluZyBCaXZvdWFjIE5lc3QpXG4gICAgICBpZiAoYW50LnN0YXRlID09PSAncmV0dXJuJykge1xuICAgICAgICBjb25zdCBkeE5lc3QgPSBORVNUX1ggLSBhbnQueDtcbiAgICAgICAgY29uc3QgZHlOZXN0ID0gTkVTVF9ZIC0gYW50Lnk7XG4gICAgICAgIGNvbnN0IGRpc3ROZXN0ID0gTWF0aC5oeXBvdChkeE5lc3QsIGR5TmVzdCk7XG5cbiAgICAgICAgaWYgKGRpc3ROZXN0IDw9IG5lc3RSYWRpdXMgKiAwLjg1KSB7XG4gICAgICAgICAgdGhpcy5iaW9tYXNzICs9IGFudC5jYXJyeWluZztcbiAgICAgICAgICB0aGlzLnRvdGFsQmlvbWFzc0NvbGxlY3RlZCArPSBhbnQuY2Fycnlpbmc7XG4gICAgICAgICAgYW50LmNhcnJ5aW5nID0gMDtcbiAgICAgICAgICBhbnQuc3RhdGUgPSAnZm9yYWdlJztcbiAgICAgICAgICBhbnQuYW5nbGUgKz0gTWF0aC5QSSArICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAwLjc7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBkZXNpcmVkID0gTWF0aC5hdGFuMihkeU5lc3QsIGR4TmVzdCk7XG4gICAgICAgIC8vIFNsaWdodGx5IGJsZW5kIHdpdGggZXhpc3RpbmcgZm9vZCB0cmFpbCBvciBzdGVlciBob21lXG4gICAgICAgIGxldCBkaWZmID0gZGVzaXJlZCAtIGFudC5hbmdsZTtcbiAgICAgICAgd2hpbGUgKGRpZmYgPiBNYXRoLlBJKSBkaWZmIC09IE1hdGguUEkgKiAyO1xuICAgICAgICB3aGlsZSAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IE1hdGguUEkgKiAyO1xuICAgICAgICBhbnQuYW5nbGUgKz0gY2xhbXAoZGlmZiwgLTUuMiAqIGR0LCA1LjIgKiBkdCkgKyAodGhpcy5yYW5kKCkgLSAwLjUpICogMC42ICogZHQ7XG5cbiAgICAgICAgLy8gRGVwb3NpdCByaWNoIGFtYmVyIGZvb2QtcmV0dXJuIHBoZXJvbW9uZSFcbiAgICAgICAgdGhpcy5kZXBvc2l0R3JpZCh0aGlzLmZvb2RHcmlkLCBhbnQueCwgYW50LnksIDEuMTUgKiBkdCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTdGF0ZTogRk9SQUdFIChkZWNlbnRyYWxpemVkIHBoZXJvbW9uZSBzZW5zaW5nICsgcHJleSBlbmdhZ2VtZW50KVxuICAgICAgICAvLyAxLiBDaGVjayBuZWFyYnkgcHJleSBlbmdhZ2VtZW50XG4gICAgICAgIGxldCBlbmdhZ2VkUHJleTogUHJleSB8IG51bGwgPSBudWxsO1xuICAgICAgICBsZXQgbmVhcmVzdFByZXlEaXN0ID0gYW50LmNhc3RlID09PSAnc3BpdHRlcicgPyAxNDggOiAxMTU7XG4gICAgICAgIGlmIChpc1BsYXlpbmcpIHtcbiAgICAgICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcmV5KSB7XG4gICAgICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChwLnggLSBhbnQueCwgcC55IC0gYW50LnkpO1xuICAgICAgICAgICAgaWYgKGQgPCBuZWFyZXN0UHJleURpc3QpIHtcbiAgICAgICAgICAgICAgbmVhcmVzdFByZXlEaXN0ID0gZDtcbiAgICAgICAgICAgICAgZW5nYWdlZFByZXkgPSBwO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChlbmdhZ2VkUHJleSkge1xuICAgICAgICAgIGNvbnN0IHRvUHJleSA9IE1hdGguYXRhbjIoZW5nYWdlZFByZXkueSAtIGFudC55LCBlbmdhZ2VkUHJleS54IC0gYW50LngpO1xuICAgICAgICAgIGxldCBkaWZmID0gdG9QcmV5IC0gYW50LmFuZ2xlO1xuICAgICAgICAgIHdoaWxlIChkaWZmID4gTWF0aC5QSSkgZGlmZiAtPSBNYXRoLlBJICogMjtcbiAgICAgICAgICB3aGlsZSAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IE1hdGguUEkgKiAyO1xuICAgICAgICAgIGFudC5hbmdsZSArPSBjbGFtcChkaWZmLCAtNy41ICogZHQsIDcuNSAqIGR0KTtcblxuICAgICAgICAgIC8vIERlcG9zaXQgdXJnZW50IGFtYmVyIGFsYXJtL3ByZXkgcGhlcm9tb25lIHRvIHJlY3J1aXQgY29sdW1uIVxuICAgICAgICAgIHRoaXMuZGVwb3NpdEdyaWQodGhpcy5mb29kR3JpZCwgYW50LngsIGFudC55LCAxLjM1ICogZHQpO1xuXG4gICAgICAgICAgaWYgKGFudC5jYXN0ZSA9PT0gJ3NwaXR0ZXInKSB7XG4gICAgICAgICAgICAvLyBBY2lkaWMgU3BpdHRlciBzdG9wcyBhdCByYW5nZWQgb3JiaXQgYW5kIGZpcmVzIGFjaWQgZ2xvYnNcbiAgICAgICAgICAgIGlmIChuZWFyZXN0UHJleURpc3QgPD0gMTIyKSB7XG4gICAgICAgICAgICAgIGJhc2VTcGVlZCAqPSAwLjE1O1xuICAgICAgICAgICAgICBpZiAoYW50LmF0dGFja0Nvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICAgICAgICBhbnQuYXR0YWNrQ29vbGRvd24gPSAxLjE1O1xuICAgICAgICAgICAgICAgIHRoaXMuZmlyZUFjaWRHbG9iKGFudCwgZW5nYWdlZFByZXkpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBlbHNlIGlmIChuZWFyZXN0UHJleURpc3QgPD0gZW5nYWdlZFByZXkucmFkaXVzICsgMTIpIHtcbiAgICAgICAgICAgIC8vIE1lbGVlIGJpdGUhXG4gICAgICAgICAgICBiYXNlU3BlZWQgKj0gMC4yNTtcbiAgICAgICAgICAgIGlmIChhbnQuYXR0YWNrQ29vbGRvd24gPD0gMCkge1xuICAgICAgICAgICAgICBhbnQuYXR0YWNrQ29vbGRvd24gPSAwLjU1O1xuICAgICAgICAgICAgICBjb25zdCBkbWcgPSBhbnQuY2FzdGUgPT09ICdtYWpvcicgPyAxMS41IDogMy40O1xuICAgICAgICAgICAgICBjb25zdCBtZWx0TXVsdCA9IGVuZ2FnZWRQcmV5LmFjaWRNZWx0VGltZXIgPiAwID8gMS40NSA6IDEuMDtcbiAgICAgICAgICAgICAgZW5nYWdlZFByZXkuaHAgLT0gZG1nICogbWVsdE11bHQ7XG4gICAgICAgICAgICAgIGVuZ2FnZWRQcmV5LmhpdEZsYXNoID0gMC4xMjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5hbnRNaWxsICYmIGlzUGxheWluZykge1xuICAgICAgICAgIC8vIElmIGluc2lkZSBhbiBhY3RpdmUgQW50IE1pbGwgdm9ydGV4LCBnZXQgcHVsbGVkIGludG8gaXRzIGRlYWRseSBjaXJjdWxhciBvcmJpdCFcbiAgICAgICAgICBjb25zdCBkeE0gPSBhbnQueCAtIHRoaXMuYW50TWlsbC54O1xuICAgICAgICAgIGNvbnN0IGR5TSA9IGFudC55IC0gdGhpcy5hbnRNaWxsLnk7XG4gICAgICAgICAgY29uc3QgZE0gPSBNYXRoLmh5cG90KGR4TSwgZHlNKTtcbiAgICAgICAgICBpZiAoZE0gPCB0aGlzLmFudE1pbGwucmFkaXVzICsgNDUpIHtcbiAgICAgICAgICAgIGNvbnN0IHRhbmdlbnQgPSBNYXRoLmF0YW4yKGR5TSwgZHhNKSArIE1hdGguUEkgKiAwLjUyO1xuICAgICAgICAgICAgbGV0IGRpZmYgPSB0YW5nZW50IC0gYW50LmFuZ2xlO1xuICAgICAgICAgICAgd2hpbGUgKGRpZmYgPiBNYXRoLlBJKSBkaWZmIC09IE1hdGguUEkgKiAyO1xuICAgICAgICAgICAgd2hpbGUgKGRpZmYgPCAtTWF0aC5QSSkgZGlmZiArPSBNYXRoLlBJICogMjtcbiAgICAgICAgICAgIGFudC5hbmdsZSArPSBjbGFtcChkaWZmLCAtNi41ICogZHQsIDYuNSAqIGR0KTtcblxuICAgICAgICAgICAgLy8gRHJhaW4gc3RhbWluYSBpbnNpZGUgdGhlIHNwaXJhbCBvZiBkZWF0aFxuICAgICAgICAgICAgY29uc3QgZHJhaW4gPSB0aGlzLnVwZ3JhZGVzLmd5cm9Db21wYXNzID8gMC4wNCA6IDAuMTE7XG4gICAgICAgICAgICBhbnQuc3RhbWluYSAtPSBkcmFpbiAqIGR0O1xuICAgICAgICAgICAgaWYgKGFudC5zdGFtaW5hIDw9IDApIHtcbiAgICAgICAgICAgICAgYW50LmhwID0gMDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHRoaXMuZGVwb3NpdEdyaWQodGhpcy5leHBsb3JlR3JpZCwgYW50LngsIGFudC55LCAwLjkgKiBkdCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuc3RlZXJCeVBoZXJvbW9uZXMoYW50LCBkdCwgc2Vuc29yRGlzdCwgc2Vuc29yQW5nbGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBOb3JtYWwgZGVjZW50cmFsaXplZCBwaGVyb21vbmUgc2Vuc2luZ1xuICAgICAgICAgIHRoaXMuc3RlZXJCeVBoZXJvbW9uZXMoYW50LCBkdCwgc2Vuc29yRGlzdCwgc2Vuc29yQW5nbGUpO1xuICAgICAgICAgIGFudC5zdGFtaW5hID0gTWF0aC5taW4oMSwgYW50LnN0YW1pbmEgKyBkdCAqIDAuMTgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgYmlvbWFzcyBub2RlIHBpY2t1cFxuICAgICAgICBpZiAoYW50LmNhc3RlID09PSAnd29ya2VyJykge1xuICAgICAgICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLmJpb21hc3NOb2Rlcykge1xuICAgICAgICAgICAgaWYgKG5vZGUuYW1vdW50IDw9IDApIGNvbnRpbnVlO1xuICAgICAgICAgICAgY29uc3QgZHggPSBub2RlLnggLSBhbnQueDtcbiAgICAgICAgICAgIGNvbnN0IGR5ID0gbm9kZS55IC0gYW50Lnk7XG4gICAgICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gKG5vZGUucmFkaXVzICsgMTApICogKG5vZGUucmFkaXVzICsgMTApKSB7XG4gICAgICAgICAgICAgIGNvbnN0IHRha2UgPSBNYXRoLm1pbigyLCBub2RlLmFtb3VudCk7XG4gICAgICAgICAgICAgIG5vZGUuYW1vdW50IC09IHRha2U7XG4gICAgICAgICAgICAgIGFudC5jYXJyeWluZyA9IHRha2U7XG4gICAgICAgICAgICAgIGFudC5zdGF0ZSA9ICdyZXR1cm4nO1xuICAgICAgICAgICAgICBhbnQuYW5nbGUgKz0gTWF0aC5QSTtcbiAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRGVwb3NpdCBlbWVyYWxkIGV4cGxvcmF0aW9uIHRyYWlsXG4gICAgICAgIHRoaXMuZGVwb3NpdEdyaWQodGhpcy5leHBsb3JlR3JpZCwgYW50LngsIGFudC55LCAwLjU1ICogZHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBUcmFjayBhbmd1bGFyIHR1cm4gYWNjdW11bGF0aW9uIGZvciBBbnQgTWlsbCBkZXRlY3Rpb25cbiAgICAgIGxldCBkQW5nID0gYW50LmFuZ2xlIC0gcHJldkFuZ2xlO1xuICAgICAgd2hpbGUgKGRBbmcgPiBNYXRoLlBJKSBkQW5nIC09IE1hdGguUEkgKiAyO1xuICAgICAgd2hpbGUgKGRBbmcgPCAtTWF0aC5QSSkgZEFuZyArPSBNYXRoLlBJICogMjtcbiAgICAgIGFudC50dXJuQWNjdW0gPSBhbnQudHVybkFjY3VtICogMC45MiArIGRBbmc7XG5cbiAgICAgIC8vIEFkdmFuY2UgcG9zaXRpb24gKyBzdHJlYW0gLyBsaXZpbmctYnJpZGdlIGhhbmRsaW5nXG4gICAgICBjb25zdCBueCA9IGFudC54ICsgTWF0aC5jb3MoYW50LmFuZ2xlKSAqIGJhc2VTcGVlZCAqIGR0O1xuICAgICAgY29uc3QgbnkgPSBhbnQueSArIE1hdGguc2luKGFudC5hbmdsZSkgKiBiYXNlU3BlZWQgKiBkdDtcblxuICAgICAgLy8gV29ybGQgYm91bmRhcnkgcmVmbGVjdGlvblxuICAgICAgaWYgKG54IDwgMjYgfHwgbnggPiBXT1JMRF9XIC0gMjYpIHtcbiAgICAgICAgYW50LmFuZ2xlID0gTWF0aC5QSSAtIGFudC5hbmdsZSArICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAwLjQ7XG4gICAgICB9IGVsc2UgaWYgKG55IDwgMjYgfHwgbnkgPiBXT1JMRF9IIC0gMjYpIHtcbiAgICAgICAgYW50LmFuZ2xlID0gLWFudC5hbmdsZSArICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAwLjQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuaXNXYXRlckF0KG54LCBueSkgJiYgIXRoaXMuaXNCcmlkZ2VkQXQobngsIG55KSkge1xuICAgICAgICAvLyBSZWFjaGVkIGFuIHVuYnJpZGdlZCBzdHJlYW0gY2VsbCFcbiAgICAgICAgaWYgKGFudC5jYXN0ZSA9PT0gJ3dvcmtlcicgJiYgYW50LnN0YXRlID09PSAnZm9yYWdlJyAmJiBicmlkZ2luZ0NvdW50IDwgbWF4QnJpZGdlcykge1xuICAgICAgICAgIC8vIExvY2sgYm9keSBpbnRvIExpdmluZyBCcmlkZ2UhXG4gICAgICAgICAgYW50LnggPSBueDtcbiAgICAgICAgICBhbnQueSA9IG55O1xuICAgICAgICAgIGFudC5zdGF0ZSA9ICdicmlkZ2luZyc7XG4gICAgICAgICAgYW50LmJyaWRnZUNlbGwgPSBNYXRoLmZsb29yKG55IC8gQ0VMTF9TSVpFKSAqIEdSSURfVyArIE1hdGguZmxvb3IobnggLyBDRUxMX1NJWkUpO1xuICAgICAgICAgIGJyaWRnaW5nQ291bnQrKztcbiAgICAgICAgICB0aGlzLnJlYnVpbGRCcmlkZ2VHcmlkKCk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25CcmlkZ2VMb2NrPy4oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBUdXJuIGFsb25nIHRoZSBiYW5rIGluc3RlYWQgb2YgZHJvd25pbmdcbiAgICAgICAgICBhbnQuYW5nbGUgKz0gKHRoaXMucmFuZCgpIDwgMC41ID8gMSA6IC0xKSAqICgxLjIgKyB0aGlzLnJhbmQoKSAqIDAuOSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFudC54ID0gbng7XG4gICAgICAgIGFudC55ID0gbnk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVlckJ5UGhlcm9tb25lcyhhbnQ6IEFudCwgZHQ6IG51bWJlciwgc2Vuc29yRGlzdDogbnVtYmVyLCBzZW5zb3JBbmdsZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbHggPSBhbnQueCArIE1hdGguY29zKGFudC5hbmdsZSAtIHNlbnNvckFuZ2xlKSAqIHNlbnNvckRpc3Q7XG4gICAgY29uc3QgbHkgPSBhbnQueSArIE1hdGguc2luKGFudC5hbmdsZSAtIHNlbnNvckFuZ2xlKSAqIHNlbnNvckRpc3Q7XG4gICAgY29uc3QgY3ggPSBhbnQueCArIE1hdGguY29zKGFudC5hbmdsZSkgKiBzZW5zb3JEaXN0O1xuICAgIGNvbnN0IGN5ID0gYW50LnkgKyBNYXRoLnNpbihhbnQuYW5nbGUpICogc2Vuc29yRGlzdDtcbiAgICBjb25zdCByeCA9IGFudC54ICsgTWF0aC5jb3MoYW50LmFuZ2xlICsgc2Vuc29yQW5nbGUpICogc2Vuc29yRGlzdDtcbiAgICBjb25zdCByeSA9IGFudC55ICsgTWF0aC5zaW4oYW50LmFuZ2xlICsgc2Vuc29yQW5nbGUpICogc2Vuc29yRGlzdDtcblxuICAgIC8vIFdlaWdodCBhbWJlciBmb29kIHRyYWlscyAzLjJcdTAwRDcgc3Ryb25nZXIgdGhhbiBlbWVyYWxkIGV4cGxvcmUgdHJhaWxzXG4gICAgY29uc3Qgc0wgPSB0aGlzLnNhbXBsZUdyaWQodGhpcy5mb29kR3JpZCwgbHgsIGx5KSAqIDMuMiArIHRoaXMuc2FtcGxlR3JpZCh0aGlzLmV4cGxvcmVHcmlkLCBseCwgbHkpO1xuICAgIGNvbnN0IHNDID0gdGhpcy5zYW1wbGVHcmlkKHRoaXMuZm9vZEdyaWQsIGN4LCBjeSkgKiAzLjIgKyB0aGlzLnNhbXBsZUdyaWQodGhpcy5leHBsb3JlR3JpZCwgY3gsIGN5KTtcbiAgICBjb25zdCBzUiA9IHRoaXMuc2FtcGxlR3JpZCh0aGlzLmZvb2RHcmlkLCByeCwgcnkpICogMy4yICsgdGhpcy5zYW1wbGVHcmlkKHRoaXMuZXhwbG9yZUdyaWQsIHJ4LCByeSk7XG5cbiAgICAvLyBIaWdoZXIgYnJhbmNoaW5nVGhyZXNob2xkID0gbW9yZSBzY291dCBkZXZpYXRpb24gLyBleHBsb3JhdGlvblxuICAgIGNvbnN0IGppdHRlciA9ICgwLjY1ICsgdGhpcy5wYXJhbXMuYnJhbmNoaW5nVGhyZXNob2xkICogMy42KSAqIGR0O1xuICAgIGNvbnN0IGZvbGxvd1N0cmVuZ3RoID0gKDUuMiAtIHRoaXMucGFyYW1zLmJyYW5jaGluZ1RocmVzaG9sZCAqIDIuMSkgKiBkdDtcblxuICAgIC8vIENoYW5jZSB0byBicmFuY2ggb2ZmIGEgdHJhaWwgaWYgYnJhbmNoaW5nVGhyZXNob2xkIGlzIGhpZ2hcbiAgICBjb25zdCB3YW50c0JyYW5jaCA9IHRoaXMucmFuZCgpIDwgdGhpcy5wYXJhbXMuYnJhbmNoaW5nVGhyZXNob2xkICogMC4xNDtcbiAgICBpZiAoIXdhbnRzQnJhbmNoICYmIChzTCA+IDAuMDIgfHwgc0MgPiAwLjAyIHx8IHNSID4gMC4wMikpIHtcbiAgICAgIGlmIChzQyA+PSBzTCAmJiBzQyA+PSBzUikge1xuICAgICAgICBhbnQuYW5nbGUgKz0gKHRoaXMucmFuZCgpIC0gMC41KSAqIGppdHRlciAqIDAuNTtcbiAgICAgIH0gZWxzZSBpZiAoc0wgPiBzUikge1xuICAgICAgICBhbnQuYW5nbGUgLT0gZm9sbG93U3RyZW5ndGg7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhbnQuYW5nbGUgKz0gZm9sbG93U3RyZW5ndGg7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGFudC5hbmdsZSArPSAodGhpcy5yYW5kKCkgLSAwLjUpICogaml0dGVyICogMi4yO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmlyZUFjaWRHbG9iKGFudDogQW50LCB0YXJnZXQ6IFByZXkpOiB2b2lkIHtcbiAgICBjb25zdCBkeCA9IHRhcmdldC54IC0gYW50Lng7XG4gICAgY29uc3QgZHkgPSB0YXJnZXQueSAtIGFudC55O1xuICAgIGNvbnN0IGQgPSBNYXRoLm1heCgxLCBNYXRoLmh5cG90KGR4LCBkeSkpO1xuICAgIGNvbnN0IHNwZWVkID0gMjYwO1xuICAgIHRoaXMuYWNpZEdsb2JzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB4OiBhbnQueCxcbiAgICAgIHk6IGFudC55LFxuICAgICAgdng6IChkeCAvIGQpICogc3BlZWQsXG4gICAgICB2eTogKGR5IC8gZCkgKiBzcGVlZCxcbiAgICAgIHRhcmdldFg6IHRhcmdldC54LFxuICAgICAgdGFyZ2V0WTogdGFyZ2V0LnksXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogTWF0aC5taW4oMC43LCBkIC8gc3BlZWQgKyAwLjA1KSxcbiAgICAgIGRhbWFnZTogMTQsXG4gICAgfSk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25BY2lkRmlyZT8uKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFjaWRHbG9icyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYWNpZEdsb2JzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5hY2lkR2xvYnNbaV07XG4gICAgICBnLnggKz0gZy52eCAqIGR0O1xuICAgICAgZy55ICs9IGcudnkgKiBkdDtcbiAgICAgIGcubGlmZSArPSBkdDtcblxuICAgICAgbGV0IGhpdCA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHJleSkge1xuICAgICAgICBjb25zdCBkeCA9IHAueCAtIGcueDtcbiAgICAgICAgY29uc3QgZHkgPSBwLnkgLSBnLnk7XG4gICAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8PSAocC5yYWRpdXMgKyAxMCkgKiAocC5yYWRpdXMgKyAxMCkpIHtcbiAgICAgICAgICBwLmhwIC09IGcuZGFtYWdlO1xuICAgICAgICAgIHAuaGl0Rmxhc2ggPSAwLjE0O1xuICAgICAgICAgIHAuYWNpZE1lbHRUaW1lciA9IDMuMjsgLy8gTWVsdHMgYXJtb3IgZm9yICs0NSUgaW5jb21pbmcgYW50IGRhbWFnZSFcbiAgICAgICAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICAgICAgICB4OiBnLngsXG4gICAgICAgICAgICB5OiBnLnksXG4gICAgICAgICAgICByYWRpdXM6IDYsXG4gICAgICAgICAgICBtYXhSYWRpdXM6IDI4LFxuICAgICAgICAgICAgY29sb3I6IDB4OGRmZjRmLFxuICAgICAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAwLjI1LFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIGhpdCA9IHRydWU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGhpdCB8fCBnLmxpZmUgPj0gZy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuYWNpZEdsb2JzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVByZXkoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnByZXkubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnByZXlbaV07XG4gICAgICBpZiAocC5oaXRGbGFzaCA+IDApIHAuaGl0Rmxhc2ggPSBNYXRoLm1heCgwLCBwLmhpdEZsYXNoIC0gZHQpO1xuICAgICAgaWYgKHAuYWNpZE1lbHRUaW1lciA+IDApIHAuYWNpZE1lbHRUaW1lciA9IE1hdGgubWF4KDAsIHAuYWNpZE1lbHRUaW1lciAtIGR0KTtcbiAgICAgIHAud2lnZ2xlUGhhc2UgKz0gZHQgKiA3O1xuXG4gICAgICAvLyBDaGVjayBkZWZlYXQhXG4gICAgICBpZiAocC5ocCA8PSAwKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlUHJleURlZmVhdChwKTtcbiAgICAgICAgdGhpcy5wcmV5LnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IGF0dGFja2luZyBhbnRzIG5lYXJieVxuICAgICAgbGV0IG5lYXJieUFudHMgPSAwO1xuICAgICAgbGV0IGF2Z1ggPSAwO1xuICAgICAgbGV0IGF2Z1kgPSAwO1xuICAgICAgZm9yIChjb25zdCBhbnQgb2YgdGhpcy5hbnRzKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gYW50LnggLSBwLng7XG4gICAgICAgIGNvbnN0IGR5ID0gYW50LnkgLSBwLnk7XG4gICAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8PSAocC5zdHJpa2VSYWRpdXMgKyAxNSkgKiAocC5zdHJpa2VSYWRpdXMgKyAxNSkpIHtcbiAgICAgICAgICBuZWFyYnlBbnRzKys7XG4gICAgICAgICAgYXZnWCArPSBhbnQueDtcbiAgICAgICAgICBhdmdZICs9IGFudC55O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlbGVncmFwaGVkIEhlYXZ5IFN0cmlrZSBzdGF0ZVxuICAgICAgaWYgKHAudGVsZWdyYXBoVGltZXIgPiAwKSB7XG4gICAgICAgIHAudGVsZWdyYXBoVGltZXIgKz0gZHQ7XG4gICAgICAgIGlmIChwLnRlbGVncmFwaFRpbWVyID49IHAudGVsZWdyYXBoRHVyYXRpb24pIHtcbiAgICAgICAgICBwLnRlbGVncmFwaFRpbWVyID0gMDtcbiAgICAgICAgICBwLnN0cmlrZUNvb2xkb3duID0gUFJFWV9DT05GSUdTW3AudHlwZV0uc3RyaWtlQ29vbGRvd247XG4gICAgICAgICAgdGhpcy5leGVjdXRlUHJleUhlYXZ5U3RyaWtlKHApO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAocC5zdHJpa2VDb29sZG93biA+IDApIHAuc3RyaWtlQ29vbGRvd24gLT0gZHQ7XG5cbiAgICAgIGlmIChuZWFyYnlBbnRzID49IDUgJiYgcC5zdHJpa2VDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHAudGVsZWdyYXBoVGltZXIgPSAwLjAxO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gUGF0cm9sIGFyb3VuZCBob21lIHRlcnJpdG9yeSBvciB0dXJuIHRvd2FyZCBuZWFyYnkgc3dhcm1cbiAgICAgIGxldCB0YXJnZXRYID0gcC5ob21lWCArIE1hdGguY29zKHRoaXMuZWxhcHNlZFNlY29uZHMgKiAwLjQ1ICsgcC5pZCkgKiA3MDtcbiAgICAgIGxldCB0YXJnZXRZID0gcC5ob21lWSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlY29uZHMgKiAwLjM1ICsgcC5pZCkgKiA2NTtcbiAgICAgIGlmIChuZWFyYnlBbnRzID4gMCkge1xuICAgICAgICB0YXJnZXRYID0gYXZnWCAvIG5lYXJieUFudHM7XG4gICAgICAgIHRhcmdldFkgPSBhdmdZIC8gbmVhcmJ5QW50cztcbiAgICAgIH1cblxuICAgICAgY29uc3QgZGVzaXJlZCA9IE1hdGguYXRhbjIodGFyZ2V0WSAtIHAueSwgdGFyZ2V0WCAtIHAueCk7XG4gICAgICBsZXQgZGlmZiA9IGRlc2lyZWQgLSBwLmFuZ2xlO1xuICAgICAgd2hpbGUgKGRpZmYgPiBNYXRoLlBJKSBkaWZmIC09IE1hdGguUEkgKiAyO1xuICAgICAgd2hpbGUgKGRpZmYgPCAtTWF0aC5QSSkgZGlmZiArPSBNYXRoLlBJICogMjtcbiAgICAgIHAuYW5nbGUgKz0gY2xhbXAoZGlmZiwgLTIuMiAqIGR0LCAyLjIgKiBkdCk7XG5cbiAgICAgIGNvbnN0IG54ID0gcC54ICsgTWF0aC5jb3MocC5hbmdsZSkgKiBwLnNwZWVkICogZHQ7XG4gICAgICBjb25zdCBueSA9IHAueSArIE1hdGguc2luKHAuYW5nbGUpICogcC5zcGVlZCAqIGR0O1xuICAgICAgaWYgKFxuICAgICAgICBueCA+IDgwICYmXG4gICAgICAgIG54IDwgV09STERfVyAtIDgwICYmXG4gICAgICAgIG55ID4gODAgJiZcbiAgICAgICAgbnkgPCBXT1JMRF9IIC0gODAgJiZcbiAgICAgICAgIXRoaXMuaXNXYXRlckF0KG54LCBueSkgJiZcbiAgICAgICAgTWF0aC5oeXBvdChueCAtIE5FU1RfWCwgbnkgLSBORVNUX1kpID4gMTUwXG4gICAgICApIHtcbiAgICAgICAgcC54ID0gbng7XG4gICAgICAgIHAueSA9IG55O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcC5hbmdsZSArPSAxLjQgKiBkdDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV4ZWN1dGVQcmV5SGVhdnlTdHJpa2UocDogUHJleSk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUHJleUhpdD8uKCk7XG4gICAgdGhpcy5zaG9ja3dhdmVzLnB1c2goe1xuICAgICAgeDogcC54LFxuICAgICAgeTogcC55LFxuICAgICAgcmFkaXVzOiAxNCxcbiAgICAgIG1heFJhZGl1czogcC5zdHJpa2VSYWRpdXMsXG4gICAgICBjb2xvcjogMHhmZjVhMzYsXG4gICAgICBhbHBoYTogMC45NSxcbiAgICAgIGFnZTogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjQyLFxuICAgIH0pO1xuXG4gICAgY29uc3Qgc3BoZXJlQWN0aXZlID0gdGhpcy5hcm1vclNwaGVyZVJlbWFpbmluZyA+IDA7XG4gICAgbGV0IGNvdW50ZXJEYW1hZ2UgPSAwO1xuXG4gICAgZm9yIChjb25zdCBhbnQgb2YgdGhpcy5hbnRzKSB7XG4gICAgICBjb25zdCBkeCA9IGFudC54IC0gcC54O1xuICAgICAgY29uc3QgZHkgPSBhbnQueSAtIHAueTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZCA8PSBwLnN0cmlrZVJhZGl1cykge1xuICAgICAgICBsZXQgZG1nID0gcC5zdHJpa2VEYW1hZ2U7XG4gICAgICAgIGlmIChhbnQuc3RhdGUgPT09ICdzcGhlcmUnIHx8IHNwaGVyZUFjdGl2ZSkge1xuICAgICAgICAgIGRtZyAqPSAwLjE1OyAvLyA4NSUgc3RyaWtlIGFic29ycHRpb24hXG4gICAgICAgICAgY291bnRlckRhbWFnZSArPSAyLjI7XG4gICAgICAgIH0gZWxzZSBpZiAoYW50LmNhc3RlID09PSAnbWFqb3InKSB7XG4gICAgICAgICAgZG1nICo9IDAuMzU7XG4gICAgICAgIH1cbiAgICAgICAgYW50LmhwIC09IGRtZztcbiAgICAgICAgaWYgKGFudC5zdGF0ZSAhPT0gJ2JyaWRnaW5nJyAmJiBhbnQuc3RhdGUgIT09ICdzcGhlcmUnICYmIGQgPiAxKSB7XG4gICAgICAgICAgYW50LnggPSBjbGFtcChhbnQueCArIChkeCAvIGQpICogMjgsIDMwLCBXT1JMRF9XIC0gMzApO1xuICAgICAgICAgIGFudC55ID0gY2xhbXAoYW50LnkgKyAoZHkgLyBkKSAqIDI4LCAzMCwgV09STERfSCAtIDMwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChjb3VudGVyRGFtYWdlID4gMCkge1xuICAgICAgcC5ocCAtPSBNYXRoLm1pbig0OCwgY291bnRlckRhbWFnZSk7XG4gICAgICBwLmhpdEZsYXNoID0gMC4xNjtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVByZXlEZWZlYXQocDogUHJleSk6IHZvaWQge1xuICAgIHRoaXMucHJleURlZmVhdGVkICs9IDE7XG4gICAgLy8gQXdhcmQgaW1tZWRpYXRlIGJpb21hc3MgKyBsZWF2ZSBhIHJpY2ggaGFydmVzdGFibGUgY2FyY2FzcyBiaW9tYXNzIHBvZFxuICAgIGNvbnN0IGluc3RhbnRCaW9tYXNzID0gTWF0aC5yb3VuZChwLmJpb21hc3NZaWVsZCAqIDAuNDUpO1xuICAgIHRoaXMuYmlvbWFzcyArPSBpbnN0YW50QmlvbWFzcztcbiAgICB0aGlzLnRvdGFsQmlvbWFzc0NvbGxlY3RlZCArPSBpbnN0YW50QmlvbWFzcztcblxuICAgIHRoaXMuYmlvbWFzc05vZGVzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB4OiBwLngsXG4gICAgICB5OiBwLnksXG4gICAgICBhbW91bnQ6IE1hdGgucm91bmQocC5iaW9tYXNzWWllbGQgKiAwLjU1KSxcbiAgICAgIG1heEFtb3VudDogTWF0aC5yb3VuZChwLmJpb21hc3NZaWVsZCAqIDAuNTUpLFxuICAgICAgcmFkaXVzOiAzMCxcbiAgICAgIHJlZ3Jvd1RpbWVyOiAtOTk5OSwgLy8gY2FyY2FzcyBkb2Vzbid0IHJlZ3JvdyBvbmNlIGZ1bGx5IGhhcnZlc3RlZFxuICAgIH0pO1xuXG4gICAgLy8gRGVwb3NpdCBtYXNzaXZlIGFtYmVyIGNlbGVicmF0aW9uIHRyYWlsIGF0IGRlZmVhdCBzaXRlXG4gICAgZm9yIChsZXQgZHkgPSAtMzsgZHkgPD0gMzsgZHkrKykge1xuICAgICAgZm9yIChsZXQgZHggPSAtMzsgZHggPD0gMzsgZHgrKykge1xuICAgICAgICB0aGlzLmRlcG9zaXRHcmlkKHRoaXMuZm9vZEdyaWQsIHAueCArIGR4ICogQ0VMTF9TSVpFLCBwLnkgKyBkeSAqIENFTExfU0laRSwgMS4yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICB4OiBwLngsXG4gICAgICB5OiBwLnksXG4gICAgICByYWRpdXM6IDE2LFxuICAgICAgbWF4UmFkaXVzOiBwLnJhZGl1cyAqIDIuNCxcbiAgICAgIGNvbG9yOiAweGZmYjgzMCxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgYWdlOiAwLFxuICAgICAgZHVyYXRpb246IDAuNjUsXG4gICAgfSk7XG5cbiAgICB0aGlzLmRvbWluYW5jZSA9IE1hdGgubWluKDEwMCwgdGhpcy5kb21pbmFuY2UgKyBwLmRvbWluYW5jZVZhbHVlKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblByZXlEZWZlYXQ/LihwLnR5cGUpO1xuXG4gICAgY29uc3QgbGFiZWwgPVxuICAgICAgcC50eXBlID09PSAnc2NvcnBpb24nXG4gICAgICAgID8gJ0FwZXggRW1wZXJvciBTY29ycGlvbiBPdmVyd2hlbG1lZCEnXG4gICAgICAgIDogcC50eXBlID09PSAnYXJhY2huaWQnXG4gICAgICAgID8gJ0p1bmdsZSBBcmFjaG5pZCBEZWZlYXRlZCEnXG4gICAgICAgIDogJ0FybW9yZWQgQmVldGxlIERlZmVhdGVkISc7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdD8uKGAke2xhYmVsfSArJHtpbnN0YW50QmlvbWFzc30gQmlvbWFzc2ApO1xuXG4gICAgaWYgKCF0aGlzLmVuZGxlc3NNb2RlICYmIHRoaXMuZG9taW5hbmNlID49IDEwMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNjcmVlbkNoYW5nZT8uKCd2aWN0b3J5Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQcm9ncmVzc2lvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gUGhhc2UgMjogSnVuZ2xlIEFyYWNobmlkcyBlbWVyZ2VcbiAgICBpZiAoIXRoaXMucGhhc2UyU3Bhd25lZCAmJiAodGhpcy5kb21pbmFuY2UgPj0gMjggfHwgdGhpcy5wcmV5Lmxlbmd0aCA8PSAxKSkge1xuICAgICAgdGhpcy5waGFzZTJTcGF3bmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3Bhd25QcmV5KCdhcmFjaG5pZCcsIDI2MCwgODIwKTtcbiAgICAgIHRoaXMuc3Bhd25QcmV5KCdhcmFjaG5pZCcsIDE1MzAsIDgxMCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oJ0p1bmdsZSBBcmFjaG5pZHMgRW1lcmdlIEFjcm9zcyB0aGUgU3RyZWFtcyEnKTtcbiAgICB9XG5cbiAgICAvLyBQaGFzZSAzOiBBcGV4IEVtcGVyb3IgU2NvcnBpb24gQm9zcyBhd2FrZW5zIVxuICAgIGlmICghdGhpcy5ib3NzU3Bhd25lZCAmJiAodGhpcy5kb21pbmFuY2UgPj0gNjIgfHwgKHRoaXMucGhhc2UyU3Bhd25lZCAmJiB0aGlzLnByZXkubGVuZ3RoID09PSAwKSkpIHtcbiAgICAgIHRoaXMuYm9zc1NwYXduZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zcGF3blByZXkoJ3Njb3JwaW9uJywgMTUyMCwgNTYwKTtcbiAgICAgIHRoaXMuc3Bhd25QcmV5KCdiZWV0bGUnLCAyOTAsIDI5MCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oJ0FQRVggVEhSRUFUOiBFbXBlcm9yIFNjb3JwaW9uIEF3YWtlbnMhJyk7XG4gICAgfVxuXG4gICAgLy8gRW5kbGVzcyBtb2RlIHJlaW5mb3JjZW1lbnRzXG4gICAgaWYgKHRoaXMuZW5kbGVzc01vZGUpIHtcbiAgICAgIHRoaXMuZW5kbGVzc1NwYXduVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5lbmRsZXNzU3Bhd25UaW1lciA+PSAxNiAmJiB0aGlzLnByZXkubGVuZ3RoIDwgNSkge1xuICAgICAgICB0aGlzLmVuZGxlc3NTcGF3blRpbWVyID0gMDtcbiAgICAgICAgY29uc3Qgc2lkZSA9IHRoaXMucmFuZCgpIDwgMC41ID8gMjcwIDogMTUyMDtcbiAgICAgICAgY29uc3QgeSA9IDI0MCArIHRoaXMucmFuZCgpICogNzIwO1xuICAgICAgICBjb25zdCByb2xsID0gdGhpcy5yYW5kKCk7XG4gICAgICAgIGNvbnN0IHR5cGU6IFByZXlUeXBlID0gcm9sbCA8IDAuMjUgPyAnc2NvcnBpb24nIDogcm9sbCA8IDAuNjUgPyAnYXJhY2huaWQnIDogJ2JlZXRsZSc7XG4gICAgICAgIHRoaXMuc3Bhd25QcmV5KHR5cGUsIHNpZGUsIHkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVBbnRNaWxsKGlzUGxheWluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIC8vIExvdyBldmFwb3JhdGlvbiArIGxvdyBicmFuY2hpbmcgY3JlYXRlcyBydW5hd2F5IEFudCBNaWxsIHJpc2tcbiAgICBjb25zdCBldmFwRmFjdG9yID0gY2xhbXAoKDAuMjggLSB0aGlzLnBhcmFtcy5ldmFwb3JhdGlvblJhdGUpIC8gMC4yMywgMCwgMSk7XG4gICAgY29uc3QgYnJhbmNoRmFjdG9yID0gY2xhbXAoKDAuNDYgLSB0aGlzLnBhcmFtcy5icmFuY2hpbmdUaHJlc2hvbGQpIC8gMC40MSwgMCwgMSk7XG4gICAgY29uc3QgZ3lyb011bHQgPSB0aGlzLnVwZ3JhZGVzLmd5cm9Db21wYXNzID8gMC4zNSA6IDEuMDtcblxuICAgIC8vIEFsc28gbWVhc3VyZSBhdmVyYWdlIGNpcmN1bGFyIHR1cm5pbmcgb2YgZm9yYWdpbmcgYW50c1xuICAgIGxldCBsb29waW5nQW50cyA9IDA7XG4gICAgbGV0IHN1bVggPSAwO1xuICAgIGxldCBzdW1ZID0gMDtcbiAgICBmb3IgKGNvbnN0IGFudCBvZiB0aGlzLmFudHMpIHtcbiAgICAgIGlmIChhbnQuc3RhdGUgIT09ICdmb3JhZ2UnKSBjb250aW51ZTtcbiAgICAgIGlmIChNYXRoLmFicyhhbnQudHVybkFjY3VtKSA+IDAuNDIgJiYgTWF0aC5oeXBvdChhbnQueCAtIE5FU1RfWCwgYW50LnkgLSBORVNUX1kpID4gMTIwKSB7XG4gICAgICAgIGxvb3BpbmdBbnRzKys7XG4gICAgICAgIHN1bVggKz0gYW50Lng7XG4gICAgICAgIHN1bVkgKz0gYW50Lnk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgdGFyZ2V0UmlzayA9IGNsYW1wKChldmFwRmFjdG9yICogMC42OCArIGJyYW5jaEZhY3RvciAqIDAuMzgpICogZ3lyb011bHQgKyAobG9vcGluZ0FudHMgPiAyNSA/IDAuMjIgOiAwKSwgMCwgMSk7XG4gICAgdGhpcy5hbnRNaWxsUmlzayArPSAodGFyZ2V0UmlzayAtIHRoaXMuYW50TWlsbFJpc2spICogMC4zNTtcblxuICAgIGlmICghaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLmFudE1pbGwgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5hbnRNaWxsKSB7XG4gICAgICAvLyBUcmlnZ2VyIEFudCBNaWxsIFZvcnRleCBpZiByaXNrIHN0YXlzIGNyaXRpY2FsbHkgaGlnaFxuICAgICAgaWYgKHRoaXMuYW50TWlsbFJpc2sgPj0gMC42OCAmJiB0aGlzLmFudHMubGVuZ3RoID49IDI1KSB7XG4gICAgICAgIGxldCB2eCA9IDcyMDtcbiAgICAgICAgbGV0IHZ5ID0gNTYwO1xuICAgICAgICBpZiAobG9vcGluZ0FudHMgPj0gNikge1xuICAgICAgICAgIHZ4ID0gY2xhbXAoc3VtWCAvIGxvb3BpbmdBbnRzLCAxODAsIFdPUkxEX1cgLSAxODApO1xuICAgICAgICAgIHZ5ID0gY2xhbXAoc3VtWSAvIGxvb3BpbmdBbnRzLCAxODAsIFdPUkxEX0ggLSAxODApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFBpY2sgYSBkZW5zZSBmb3JhZ2luZyBhbnQgYXdheSBmcm9tIG5lc3RcbiAgICAgICAgICBmb3IgKGNvbnN0IGFudCBvZiB0aGlzLmFudHMpIHtcbiAgICAgICAgICAgIGlmIChhbnQuc3RhdGUgPT09ICdmb3JhZ2UnICYmIE1hdGguaHlwb3QoYW50LnggLSBORVNUX1gsIGFudC55IC0gTkVTVF9ZKSA+IDEzMCkge1xuICAgICAgICAgICAgICB2eCA9IGFudC54O1xuICAgICAgICAgICAgICB2eSA9IGFudC55O1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hbnRNaWxsID0ge1xuICAgICAgICAgIHg6IHZ4LFxuICAgICAgICAgIHk6IHZ5LFxuICAgICAgICAgIHJhZGl1czogNzYsXG4gICAgICAgICAgaW50ZW5zaXR5OiAxLFxuICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICB0cmFwcGVkQ291bnQ6IE1hdGgubWF4KDgsIGxvb3BpbmdBbnRzKSxcbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25BbnRNaWxsV2Fybj8uKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERpc3NvbHZlIEFudCBNaWxsIG9uY2UgcGxheWVyIHR1bmVzIGV2YXBvcmF0aW9uL2JyYW5jaGluZyBzYWZlbHlcbiAgICAgIGlmICh0aGlzLmFudE1pbGxSaXNrIDwgMC4zNikge1xuICAgICAgICB0aGlzLmFudE1pbGwgPSBudWxsO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0Py4oJ1BoZXJvbW9uZSBCYWxhbmNlIFJlc3RvcmVkIFx1MjAxNCBBbnQgTWlsbCBEaXNzb2x2ZWQhJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDb3VudCB0cmFwcGVkIGFudHNcbiAgICAgICAgbGV0IHRyYXBwZWQgPSAwO1xuICAgICAgICBmb3IgKGNvbnN0IGFudCBvZiB0aGlzLmFudHMpIHtcbiAgICAgICAgICBpZiAoTWF0aC5oeXBvdChhbnQueCAtIHRoaXMuYW50TWlsbC54LCBhbnQueSAtIHRoaXMuYW50TWlsbC55KSA8IHRoaXMuYW50TWlsbC5yYWRpdXMgKyA0NSkge1xuICAgICAgICAgICAgdHJhcHBlZCsrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICB0aGlzLmFudE1pbGwudHJhcHBlZENvdW50ID0gdHJhcHBlZDtcbiAgICAgICAgaWYgKE1hdGguZmxvb3IodGhpcy5hbnRNaWxsLmFnZSkgJSA0ID09PSAwICYmIHRoaXMuYW50TWlsbC5hZ2UgPiAwLjUpIHtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkFudE1pbGxXYXJuPy4oKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRIdWRTbmFwc2hvdCgpOiBIdWRTbmFwc2hvdCB7XG4gICAgbGV0IHdvcmtlcnMgPSAwO1xuICAgIGxldCBtYWpvcnMgPSAwO1xuICAgIGxldCBzcGl0dGVycyA9IDA7XG4gICAgbGV0IGJyaWRnaW5nQ291bnQgPSAwO1xuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmFudHMpIHtcbiAgICAgIGlmIChhLmNhc3RlID09PSAnd29ya2VyJykgd29ya2VycysrO1xuICAgICAgZWxzZSBpZiAoYS5jYXN0ZSA9PT0gJ21ham9yJykgbWFqb3JzKys7XG4gICAgICBlbHNlIHNwaXR0ZXJzKys7XG4gICAgICBpZiAoYS5zdGF0ZSA9PT0gJ2JyaWRnaW5nJykgYnJpZGdpbmdDb3VudCsrO1xuICAgIH1cbiAgICBjb25zdCBuZXN0Q2ZnID0gdGhpcy5nZXROZXN0Q29uZmlnKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwb3B1bGF0aW9uOiB0aGlzLmFudHMubGVuZ3RoLFxuICAgICAgbWF4UG9wdWxhdGlvbjogbmVzdENmZy5tYXhQb3AsXG4gICAgICB3b3JrZXJzLFxuICAgICAgbWFqb3JzLFxuICAgICAgc3BpdHRlcnMsXG4gICAgICBicmlkZ2luZ0NvdW50LFxuICAgICAgYmlvbWFzczogdGhpcy5iaW9tYXNzLFxuICAgICAgbmVzdExldmVsOiB0aGlzLnVwZ3JhZGVzLm5lc3RMZXZlbCxcbiAgICAgIG5lc3RVcGdyYWRlQ29zdDogbmVzdENmZy51cGdyYWRlQ29zdCxcbiAgICAgIGRvbWluYW5jZTogTWF0aC5yb3VuZCh0aGlzLmRvbWluYW5jZSksXG4gICAgICBwcmV5RGVmZWF0ZWQ6IHRoaXMucHJleURlZmVhdGVkLFxuICAgICAgYW50TWlsbFJpc2s6IHRoaXMuYW50TWlsbFJpc2ssXG4gICAgICBhbnRNaWxsQWN0aXZlOiB0aGlzLmFudE1pbGwgIT09IG51bGwsXG4gICAgICBhcm1vclNwaGVyZUFjdGl2ZTogdGhpcy5hcm1vclNwaGVyZVJlbWFpbmluZyA+IDAsXG4gICAgICBhcm1vclNwaGVyZVJlbWFpbmluZzogdGhpcy5hcm1vclNwaGVyZVJlbWFpbmluZyxcbiAgICAgIGFybW9yU3BoZXJlQ29vbGRvd246IHRoaXMuYXJtb3JTcGhlcmVDb29sZG93bixcbiAgICAgIHVwZ3JhZGVzOiB7IC4uLnRoaXMudXBncmFkZXMgfSxcbiAgICAgIHBhcmFtczogeyAuLi50aGlzLnBhcmFtcyB9LFxuICAgICAgZW5kbGVzc01vZGU6IHRoaXMuZW5kbGVzc01vZGUsXG4gICAgICBlbGFwc2VkU2Vjb25kczogdGhpcy5lbGFwc2VkU2Vjb25kcyxcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0VaLE1BQU0sVUFBVTtBQUNoQixNQUFNLFVBQVU7QUFDaEIsTUFBTSxTQUFTO0FBQ2YsTUFBTSxTQUFTO0FBRWYsTUFBTSxZQUFZO0FBQ2xCLE1BQU0sU0FBUyxVQUFVO0FBQ3pCLE1BQU0sU0FBUyxVQUFVO0FBUXpCLE1BQU0sVUFBdUI7QUFBQSxJQUNsQztBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQUEsUUFDbEIsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQUEsTUFDcEI7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsUUFDbEIsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsUUFDbEIsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsUUFDbEIsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsUUFDbEIsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFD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TUFBTTtBQUNwRCxRQUFFLGVBQWU7QUFDakIsVUFBSSxTQUFTO0FBQUEsSUFDZixDQUFDO0FBQ0QsY0FBVSxpQkFBaUIsd0JBQXdCLE1BQU07QUFDdkQsVUFBSSxTQUFTO0FBQUEsSUFDZixDQUFDO0FBRUQsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFVBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxPQUFPLENBQUMsS0FBSztBQUFBLElBQ2Y7QUFFQSxRQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBQUEsRUFDeEI7QUFFQSxNQUFJLFNBQVMsZUFBZSxXQUFXO0FBQ3JDLGFBQVMsaUJBQWlCLG9CQUFvQixJQUFJO0FBQUEsRUFDcEQsT0FBTztBQUNMLFNBQUs7QUFBQSxFQUNQOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
