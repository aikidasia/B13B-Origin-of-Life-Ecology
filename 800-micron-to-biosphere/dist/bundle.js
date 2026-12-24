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

  // ../tmp/pf-build-phaser-shim-Utrxiw/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Utrxiw/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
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
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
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
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.58,
        muteStorageKey: "micron_biosphere_mute",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_biosphere.mp3",
        zoom_in: "assets/audio/sfx_zoom_in.wav",
        zoom_out: "assets/audio/sfx_zoom_out.wav",
        deploy: "assets/audio/sfx_deploy.wav",
        pop: "assets/audio/sfx_pop.wav",
        patch: "assets/audio/sfx_patch.wav",
        grace_alert: "assets/audio/sfx_grace_alert.wav",
        ui_click: "assets/audio/sfx_ui_click.wav",
        collapse: "assets/audio/sfx_collapse.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.mgr.unlock();
      this.mgr.playSfx(key, {
        volume: opts?.volume ?? 0.65,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.06
      });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var gameAudio = new GameAudio();

  // src/scenes/BiosphereScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/sim/BiosphereSim.ts
  var PANEL_W = 800;
  var PANEL_H = 450;
  var PANEL_GAP = 36;
  var PANEL_PAD = 24;
  var WORLD_W = PANEL_PAD * 2 + PANEL_W * 2 + PANEL_GAP;
  var WORLD_H = PANEL_PAD * 2 + PANEL_H * 2 + PANEL_GAP;
  var PANELS = {
    cell: {
      id: "cell",
      x: PANEL_PAD,
      y: PANEL_PAD,
      w: PANEL_W,
      h: PANEL_H,
      label: "1. HOST CELL",
      magnitude: "10\u207B\u2076 m \u2022 MICRON",
      accentHex: 3729663,
      accentCss: "#38e8ff"
    },
    ant: {
      id: "ant",
      x: PANEL_PAD + PANEL_W + PANEL_GAP,
      y: PANEL_PAD,
      w: PANEL_W,
      h: PANEL_H,
      label: "2. ANT COLONY",
      magnitude: "10\u207B\xB2 m \u2022 COLONY",
      accentHex: 16758861,
      accentCss: "#ffb84d"
    },
    forest: {
      id: "forest",
      x: PANEL_PAD,
      y: PANEL_PAD + PANEL_H + PANEL_GAP,
      w: PANEL_W,
      h: PANEL_H,
      label: "3. FOREST WEB",
      magnitude: "10\xB2 m \u2022 ECOSYSTEM",
      accentHex: 3467422,
      accentCss: "#34e89e"
    },
    earth: {
      id: "earth",
      x: PANEL_PAD + PANEL_W + PANEL_GAP,
      y: PANEL_PAD + PANEL_H + PANEL_GAP,
      w: PANEL_W,
      h: PANEL_H,
      label: "4. CLIMATE ENGINE",
      magnitude: "10\u2077 m \u2022 BIOSPHERE",
      accentHex: 10976255,
      accentCss: "#a77bff"
    }
  };
  var SCALE_ORDER = ["cell", "ant", "forest", "earth"];
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  var BiosphereSim = class {
    screen = "title";
    mode = "biosphere";
    paused = false;
    elapsed = 0;
    score = 0;
    synergyActive = false;
    collapseReason = "";
    // Grace Window state
    graceActive = false;
    graceScale = null;
    graceRemaining = 0;
    graceCooldown = 0;
    scales = {
      cell: { health: 92, stress: 8, strainIn: 0 },
      ant: { health: 92, stress: 8, strainIn: 0 },
      forest: { health: 92, stress: 8, strainIn: 0 },
      earth: { health: 92, stress: 8, strainIn: 0 }
    };
    // Scale 1: Host Cell
    macrophages = [];
    pathogens = [];
    cellSpawnTimer = 1.4;
    // Scale 2: Ant Colony
    alcoves = [];
    ants = [];
    fungusNourishment = 82;
    antPulseTimer = 0;
    // Scale 3: Forest Mycorrhizal Network
    trees = [];
    links = [];
    pulses = [];
    soilConductivity = 0.72;
    forestShiftTimer = 4;
    // Scale 4: Earth Climate Engine
    clouds = [];
    plumes = [];
    albedo = 62;
    // 0..100
    tempAnomaly = 0.2;
    // °C (0 is ideal, >2.5 is severe)
    plumeSpawnTimer = 2.6;
    // Shared VFX
    pops = [];
    bursts = [];
    pendingEvents = [];
    nextId = 1;
    rngState = 133742;
    constructor() {
      this.reset("biosphere", "title");
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    reset(mode, screen = "playing") {
      this.mode = mode;
      this.screen = screen;
      this.paused = false;
      this.elapsed = 0;
      this.score = 0;
      this.synergyActive = false;
      this.collapseReason = "";
      this.graceActive = false;
      this.graceScale = null;
      this.graceRemaining = 0;
      this.graceCooldown = 0;
      this.nextId = 1;
      this.rngState = mode === "petri" ? 202607 : 133742;
      for (const s of SCALE_ORDER) {
        this.scales[s] = { health: 90, stress: 10, strainIn: 0 };
      }
      this.macrophages = [
        { id: this.nextId++, x: 310, y: 195, targetX: 310, targetY: 195, vx: 0, vy: 0, cooldown: 0, pulsePhase: 0 },
        { id: this.nextId++, x: 495, y: 210, targetX: 495, targetY: 210, vx: 0, vy: 0, cooldown: 0, pulsePhase: 2.1 },
        { id: this.nextId++, x: 400, y: 315, targetX: 400, targetY: 315, vx: 0, vy: 0, cooldown: 0, pulsePhase: 4.2 }
      ];
      this.pathogens = [];
      this.cellSpawnTimer = 1.1;
      this.spawnPathogen();
      this.spawnPathogen();
      this.alcoves = [
        { id: 0, kind: "leaf", x: 148, y: 112, amount: 75 },
        { id: 1, kind: "leaf", x: 652, y: 112, amount: 75 },
        { id: 2, kind: "waste", x: 148, y: 342, amount: 18 },
        { id: 3, kind: "waste", x: 652, y: 342, amount: 14 }
      ];
      this.ants = [];
      for (let i = 0; i < 8; i++) {
        const role = i < 5 ? "forager" : "cleaner";
        const alcoveId = role === "forager" ? i % 2 : 2 + i % 2;
        this.ants.push({
          id: this.nextId++,
          x: 400,
          y: 225,
          role,
          alcoveId,
          carrying: i % 2 === 0,
          progress: i * 0.17 % 1,
          goingOut: i % 2 === 1,
          speed: 0.24 + i % 3 * 0.04,
          angle: 0
        });
      }
      this.fungusNourishment = 82;
      this.antPulseTimer = 0;
      this.trees = [
        { id: 0, x: 155, y: 118, nutrient: 88, isDonor: true, radius: 44 },
        { id: 1, x: 400, y: 92, nutrient: 72, isDonor: false, radius: 42 },
        { id: 2, x: 645, y: 122, nutrient: 90, isDonor: true, radius: 44 },
        { id: 3, x: 170, y: 336, nutrient: 66, isDonor: false, radius: 42 },
        { id: 4, x: 405, y: 356, nutrient: 86, isDonor: true, radius: 44 },
        { id: 5, x: 635, y: 332, nutrient: 64, isDonor: false, radius: 42 }
      ];
      this.links = [
        { from: 0, to: 1, strength: 0.8 },
        { from: 1, to: 2, strength: 0.8 },
        { from: 0, to: 3, strength: 0.75 },
        { from: 2, to: 5, strength: 0.75 },
        { from: 3, to: 4, strength: 0.8 },
        { from: 4, to: 5, strength: 0.8 },
        { from: 1, to: 4, strength: 0.65 },
        { from: 0, to: 4, strength: 0.55 },
        { from: 2, to: 3, strength: 0.55 }
      ];
      this.pulses = [];
      this.soilConductivity = 0.74;
      this.forestShiftTimer = 4.5;
      this.clouds = [
        { id: this.nextId++, angle: 0.3, orbitRadius: 124, speed: 0.28, coolingPower: 1, boostTimer: 0 },
        { id: this.nextId++, angle: 1.9, orbitRadius: 138, speed: 0.22, coolingPower: 1, boostTimer: 0 },
        { id: this.nextId++, angle: 3.5, orbitRadius: 118, speed: 0.31, coolingPower: 1, boostTimer: 0 },
        { id: this.nextId++, angle: 5, orbitRadius: 142, speed: 0.25, coolingPower: 1, boostTimer: 0 }
      ];
      this.plumes = [];
      this.albedo = 64;
      this.tempAnomaly = 0.25;
      this.plumeSpawnTimer = 2.2;
      this.spawnCarbonPlume();
      this.pops = [];
      this.bursts = [];
      this.pendingEvents = [];
    }
    consumeEvents() {
      if (this.pendingEvents.length === 0) return [];
      const out = this.pendingEvents;
      this.pendingEvents = [];
      return out;
    }
    emit(ev) {
      this.pendingEvents.push(ev);
    }
    addPop(scale, x, y, text, color) {
      this.pops.push({
        id: this.nextId++,
        scale,
        x,
        y,
        text,
        color,
        age: 0,
        maxAge: 1.05
      });
      if (this.pops.length > 24) this.pops.shift();
    }
    addBurst(scale, x, y, color, maxRadius = 56) {
      this.bursts.push({
        id: this.nextId++,
        scale,
        x,
        y,
        color,
        age: 0,
        maxAge: 0.45,
        maxRadius
      });
      if (this.bursts.length > 28) this.bursts.shift();
    }
    spawnPathogen() {
      const angle = this.rand() * Math.PI * 2;
      const rx = 315;
      const ry = 185;
      const x = 400 + Math.cos(angle) * rx;
      const y = 225 + Math.sin(angle) * ry;
      const dx = 400 - x;
      const dy = 225 - y;
      const len = Math.hypot(dx, dy) || 1;
      const speed = (this.mode === "petri" ? 18 : 26) + Math.min(20, this.elapsed * 0.14);
      this.pathogens.push({
        id: this.nextId++,
        x,
        y,
        vx: dx / len * speed,
        vy: dy / len * speed,
        hp: 1,
        maxHp: 1,
        radius: 22,
        rotSpeed: (this.rand() > 0.5 ? 1 : -1) * (0.9 + this.rand() * 0.9),
        angle: this.rand() * Math.PI * 2
      });
    }
    spawnCarbonPlume() {
      const angle = this.rand() * Math.PI * 2;
      const dist = 28 + this.rand() * 88;
      const x = 400 + Math.cos(angle) * dist;
      const y = 225 + Math.sin(angle) * dist;
      this.plumes.push({
        id: this.nextId++,
        x,
        y,
        intensity: 0.55 + this.rand() * 0.35,
        age: 0
      });
    }
    /** Trigger a deterministic critical state for testing/verification */
    triggerCriticalTest(scale) {
      if (this.screen !== "playing" || this.mode !== "biosphere") return;
      this.scales[scale].health = 18;
      this.scales[scale].stress = 82;
      this.graceCooldown = 0;
    }
    /** Main deterministic fixed-step update */
    step(dt) {
      if (this.paused || this.screen === "gameover") return;
      const clampedDt = Math.min(dt, 0.05);
      for (let i = this.pops.length - 1; i >= 0; i--) {
        this.pops[i].age += clampedDt;
        this.pops[i].y -= 24 * clampedDt;
        if (this.pops[i].age >= this.pops[i].maxAge) this.pops.splice(i, 1);
      }
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        this.bursts[i].age += clampedDt;
        if (this.bursts[i].age >= this.bursts[i].maxAge) this.bursts.splice(i, 1);
      }
      const isPreview = this.screen === "title";
      const isPetri = this.mode === "petri";
      if (!isPreview) {
        this.elapsed += clampedDt;
      }
      if (this.graceActive) {
        this.graceRemaining -= clampedDt;
        this.updateCell(clampedDt, true, isPreview, isPetri);
        this.updateAnt(clampedDt, true, isPreview, isPetri);
        this.updateForest(clampedDt, true, isPreview, isPetri);
        this.updateEarth(clampedDt, true, isPreview, isPetri);
        if (this.graceScale && this.scales[this.graceScale].health >= 45) {
          this.graceActive = false;
          const patched = this.graceScale;
          this.graceScale = null;
          this.graceCooldown = 14;
          this.score += 250;
          this.addPop(patched, 400, 180, "SYSTEM PATCHED +250", "#34e89e");
          this.emit({ type: "patch", scale: patched });
          this.emit({ type: "grace_end", scale: patched });
        } else if (this.graceRemaining <= 0) {
          this.graceActive = false;
          const endedScale = this.graceScale;
          this.graceScale = null;
          this.graceCooldown = 18;
          this.emit({ type: "grace_end", scale: endedScale ?? void 0 });
        }
        return;
      }
      if (this.graceCooldown > 0) {
        this.graceCooldown = Math.max(0, this.graceCooldown - clampedDt);
      }
      const strainMult = isPreview || isPetri ? 0.25 : 1;
      this.scales.cell.strainIn = 0;
      this.scales.ant.strainIn = Math.max(0, this.scales.cell.stress - 22) * 0.65 * strainMult;
      this.scales.forest.strainIn = Math.max(0, this.scales.ant.stress - 22) * 0.65 * strainMult;
      this.scales.earth.strainIn = Math.max(0, this.scales.forest.stress - 22) * 0.72 * strainMult;
      this.updateCell(clampedDt, false, isPreview, isPetri);
      this.updateAnt(clampedDt, false, isPreview, isPetri);
      this.updateForest(clampedDt, false, isPreview, isPetri);
      this.updateEarth(clampedDt, false, isPreview, isPetri);
      const prevSynergy = this.synergyActive;
      this.synergyActive = SCALE_ORDER.every((s) => this.scales[s].health >= 74);
      if (this.synergyActive && !prevSynergy && !isPreview) {
        this.emit({ type: "synergy" });
      }
      if (!isPreview) {
        const avgHealth = (this.scales.cell.health + this.scales.ant.health + this.scales.forest.health + this.scales.earth.health) / 4;
        const mult = this.synergyActive ? 2 : 1;
        this.score += avgHealth * 0.14 * mult * clampedDt;
        if (this.synergyActive) {
          for (const s of SCALE_ORDER) {
            this.scales[s].health = clamp(this.scales[s].health + 0.9 * clampedDt, 0, 100);
          }
        }
      }
      if (isPreview || isPetri) {
        for (const s of SCALE_ORDER) {
          if (this.scales[s].health < 40) {
            this.scales[s].health = 40;
          }
        }
        return;
      }
      for (const s of SCALE_ORDER) {
        const st = this.scales[s];
        if (st.health <= 22 && st.health > 0 && this.graceCooldown <= 0) {
          this.graceActive = true;
          this.graceScale = s;
          this.graceRemaining = 7;
          this.emit({ type: "grace_start", scale: s });
          return;
        }
        if (st.health <= 0) {
          this.screen = "gameover";
          this.collapseReason = `${PANELS[s].label} lost homeostasis and triggered a biosphere cascade.`;
          this.emit({ type: "collapse", scale: s });
          return;
        }
      }
    }
    updateCell(dt, inGrace, isPreview, isPetri) {
      const difficulty = isPreview ? 0.5 : isPetri ? 0.55 : 1 + Math.min(1.1, this.elapsed / 95);
      if (!inGrace) {
        this.cellSpawnTimer -= dt * difficulty;
        if (this.cellSpawnTimer <= 0 && this.pathogens.length < (isPetri ? 5 : 9)) {
          this.spawnPathogen();
          this.cellSpawnTimer = Math.max(1.25, 3 - this.elapsed * 0.012);
        }
      }
      for (const m of this.macrophages) {
        m.pulsePhase += dt * 3.6;
        if (m.cooldown > 0) m.cooldown -= dt;
        const distToTarget = Math.hypot(m.targetX - m.x, m.targetY - m.y);
        let goalX = m.targetX;
        let goalY = m.targetY;
        if (distToTarget < 18) {
          let bestP = null;
          let bestD = isPreview ? 260 : 155;
          for (const p of this.pathogens) {
            const d2 = Math.hypot(p.x - m.x, p.y - m.y);
            if (d2 < bestD) {
              bestD = d2;
              bestP = p;
            }
          }
          if (bestP) {
            goalX = bestP.x;
            goalY = bestP.y;
          }
        }
        const dx = goalX - m.x;
        const dy = goalY - m.y;
        const d = Math.hypot(dx, dy);
        const maxSpeed = inGrace ? 275 : 215;
        if (d > 4) {
          const speed = Math.min(maxSpeed, d * 5.2);
          m.vx = dx / d * speed;
          m.vy = dy / d * speed;
          m.x = clamp(m.x + m.vx * dt, 70, PANEL_W - 70);
          m.y = clamp(m.y + m.vy * dt, 55, PANEL_H - 55);
        } else {
          m.vx *= 0.8;
          m.vy *= 0.8;
        }
      }
      let nucleusStress = 0;
      for (let i = this.pathogens.length - 1; i >= 0; i--) {
        const p = this.pathogens[i];
        p.angle += p.rotSpeed * dt;
        if (!inGrace) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        let engulfed = false;
        for (const m of this.macrophages) {
          if (Math.hypot(p.x - m.x, p.y - m.y) < 38) {
            engulfed = true;
            break;
          }
        }
        if (engulfed) {
          this.pathogens.splice(i, 1);
          this.scales.cell.health = clamp(this.scales.cell.health + 4.8, 0, 100);
          this.scales.cell.stress = clamp(this.scales.cell.stress - 7.5, 0, 100);
          if (!isPreview) {
            this.score += 35;
            this.addPop("cell", p.x, p.y, "+35 ENGULFED", "#38e8ff");
            this.addBurst("cell", p.x, p.y, 3729663, 48);
            this.emit({ type: "pop", scale: "cell" });
          }
          continue;
        }
        const distCenter = Math.hypot(p.x - 400, p.y - 225);
        if (distCenter < 68) {
          nucleusStress += 1;
          if (!inGrace && distCenter < 42) {
            this.pathogens.splice(i, 1);
            if (!isPreview) {
              this.scales.cell.health = clamp(this.scales.cell.health - (isPetri ? 3 : 8.5), 0, 100);
              this.scales.cell.stress = clamp(this.scales.cell.stress + 11, 0, 100);
              this.addBurst("cell", 400, 225, 16733816, 66);
            }
          }
        }
      }
      if (!inGrace) {
        const pathogenPressure = this.pathogens.length * 1.15 + nucleusStress * 2.8;
        if (pathogenPressure > 2.2) {
          this.scales.cell.stress = clamp(
            this.scales.cell.stress + (pathogenPressure - 1.8) * (isPetri ? 0.55 : 1.15) * dt,
            0,
            100
          );
          this.scales.cell.health = clamp(
            this.scales.cell.health - (pathogenPressure - 2) * (isPetri ? 0.35 : 0.85) * dt,
            0,
            100
          );
        } else {
          this.scales.cell.stress = clamp(this.scales.cell.stress - 2.6 * dt, 0, 100);
          this.scales.cell.health = clamp(this.scales.cell.health + 1.4 * dt, 0, 100);
        }
      }
    }
    updateAnt(dt, inGrace, isPreview, isPetri) {
      this.antPulseTimer += dt;
      const strain = this.scales.ant.strainIn;
      for (const a of this.ants) {
        const alc = this.alcoves[a.alcoveId];
        const dir = a.goingOut ? 1 : -1;
        a.progress += dir * a.speed * (inGrace ? 1.4 : 1) * dt;
        if (a.progress >= 1) {
          a.progress = 1;
          a.goingOut = false;
          if (alc.kind === "leaf" && alc.amount > 8) {
            alc.amount = clamp(alc.amount - 5, 0, 100);
            a.carrying = true;
          } else if (alc.kind === "waste" && alc.amount > 4) {
            alc.amount = clamp(alc.amount - 4.5, 0, 100);
            a.carrying = true;
          }
        } else if (a.progress <= 0) {
          a.progress = 0;
          a.goingOut = true;
          if (a.carrying && alc.kind === "leaf") {
            this.fungusNourishment = clamp(this.fungusNourishment + 2.4, 0, 100);
          }
          a.carrying = false;
        }
        const t = a.progress;
        const nx = 400 + (alc.x - 400) * t;
        const ny = 225 + (alc.y - 225) * t;
        a.angle = Math.atan2(ny - a.y, nx - a.x) + Math.PI / 2;
        a.x = nx;
        a.y = ny;
      }
      if (inGrace) return;
      const decayScale = isPreview ? 0.35 : isPetri ? 0.5 : 1 + Math.min(0.8, this.elapsed / 120);
      let totalWaste = 0;
      for (const alc of this.alcoves) {
        if (alc.kind === "leaf") {
          alc.amount = clamp(alc.amount + 2.4 * dt, 0, 100);
        } else {
          alc.amount = clamp(alc.amount + (2.3 + strain * 0.085) * decayScale * dt, 0, 100);
          totalWaste += alc.amount;
        }
      }
      const avgWaste = totalWaste / 2;
      this.fungusNourishment = clamp(
        this.fungusNourishment - (2.4 + avgWaste * 0.045) * decayScale * dt,
        0,
        100
      );
      const targetStress = clamp(avgWaste * 0.72 + (100 - this.fungusNourishment) * 0.42, 0, 100);
      this.scales.ant.stress += (targetStress - this.scales.ant.stress) * Math.min(1, dt * 1.8);
      if (this.fungusNourishment < 45 || avgWaste > 55) {
        const rate = (avgWaste > 55 ? (avgWaste - 50) * 0.07 : 0) + (this.fungusNourishment < 45 ? (45 - this.fungusNourishment) * 0.07 : 0);
        this.scales.ant.health = clamp(this.scales.ant.health - rate * (isPetri ? 0.4 : 1) * dt, 0, 100);
      } else {
        this.scales.ant.health = clamp(this.scales.ant.health + 1.5 * dt, 0, 100);
      }
    }
    updateForest(dt, inGrace, isPreview, isPetri) {
      const strain = this.scales.forest.strainIn;
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const pulse = this.pulses[i];
        pulse.t += dt * (inGrace ? 1.85 : 1.35);
        if (pulse.t >= 1) {
          const dest = this.trees[pulse.toId];
          if (dest) {
            dest.nutrient = clamp(dest.nutrient + pulse.amount, 0, 100);
            this.scales.forest.health = clamp(this.scales.forest.health + 3.6, 0, 100);
            this.addBurst("forest", dest.x, dest.y, 3467422, 46);
          }
          this.pulses.splice(i, 1);
        }
      }
      if (inGrace) return;
      const decayScale = isPreview ? 0.35 : isPetri ? 0.5 : 1 + Math.min(0.85, this.elapsed / 120);
      this.forestShiftTimer -= dt;
      if (this.forestShiftTimer <= 0) {
        this.forestShiftTimer = 7.5;
        const idx = Math.floor(this.rand() * this.trees.length);
        this.trees[idx].isDonor = !this.trees[idx].isDonor;
        const donorCount = this.trees.filter((t) => t.isDonor).length;
        if (donorCount < 2) {
          this.trees[(idx + 2) % this.trees.length].isDonor = true;
        }
      }
      let minNutr = 100;
      let sumNutr = 0;
      for (const tr of this.trees) {
        if (tr.isDonor) {
          tr.nutrient = clamp(tr.nutrient + 3.2 * dt, 0, 100);
        } else {
          tr.nutrient = clamp(tr.nutrient - (3.1 + strain * 0.095) * decayScale * dt, 0, 100);
        }
        minNutr = Math.min(minNutr, tr.nutrient);
        sumNutr += tr.nutrient;
      }
      for (const link of this.links) {
        const a = this.trees[link.from];
        const b = this.trees[link.to];
        const diff = (a.nutrient - b.nutrient) * 0.032 * link.strength * this.soilConductivity * dt;
        a.nutrient = clamp(a.nutrient - diff, 0, 100);
        b.nutrient = clamp(b.nutrient + diff, 0, 100);
      }
      const avgNutr = sumNutr / this.trees.length;
      const targetStress = clamp((100 - avgNutr) * 0.85 + Math.max(0, 45 - minNutr) * 0.75, 0, 100);
      this.scales.forest.stress += (targetStress - this.scales.forest.stress) * Math.min(1, dt * 1.8);
      if (minNutr < 38 || avgNutr < 55) {
        const drain = (minNutr < 38 ? (38 - minNutr) * 0.09 : 0) + (avgNutr < 55 ? (55 - avgNutr) * 0.06 : 0);
        this.scales.forest.health = clamp(this.scales.forest.health - drain * (isPetri ? 0.4 : 1) * dt, 0, 100);
      } else {
        this.scales.forest.health = clamp(this.scales.forest.health + 1.4 * dt, 0, 100);
      }
    }
    updateEarth(dt, inGrace, isPreview, isPetri) {
      const strain = this.scales.earth.strainIn;
      let boostedClouds = 0;
      for (const c of this.clouds) {
        c.angle = (c.angle + c.speed * (c.boostTimer > 0 ? 1.55 : 1) * dt) % (Math.PI * 2);
        if (c.boostTimer > 0) {
          c.boostTimer = Math.max(0, c.boostTimer - dt);
          boostedClouds++;
        }
      }
      if (inGrace) return;
      const difficulty = isPreview ? 0.4 : isPetri ? 0.5 : 1 + Math.min(1, this.elapsed / 110);
      this.plumeSpawnTimer -= dt * (difficulty + strain * 0.02);
      if (this.plumeSpawnTimer <= 0 && this.plumes.length < (isPetri ? 3 : 6)) {
        this.spawnCarbonPlume();
        this.plumeSpawnTimer = Math.max(2, 4.4 - strain * 0.03);
      }
      let plumeHeat = 0;
      for (const pl of this.plumes) {
        pl.age += dt;
        pl.intensity = clamp(pl.intensity + 0.035 * dt, 0.3, 1.35);
        plumeHeat += pl.intensity;
      }
      const targetAlbedo = clamp(52 + boostedClouds * 12 - this.plumes.length * 4, 22, 92);
      this.albedo += (targetAlbedo - this.albedo) * Math.min(1, dt * 0.65);
      const warming = (plumeHeat * 0.11 + strain * 45e-4) * (isPetri ? 0.4 : 1);
      const cooling = Math.max(0, (this.albedo - 48) * 65e-4) + boostedClouds * 0.08;
      this.tempAnomaly = clamp(this.tempAnomaly + (warming - cooling) * dt, 0, 3.8);
      const targetStress = clamp(this.tempAnomaly * 32 + this.plumes.length * 8, 0, 100);
      this.scales.earth.stress += (targetStress - this.scales.earth.stress) * Math.min(1, dt * 1.8);
      if (this.tempAnomaly > 1.2 || this.plumes.length >= 4) {
        const drain = Math.max(0, this.tempAnomaly - 1) * 2.4 + Math.max(0, this.plumes.length - 3) * 1.2;
        this.scales.earth.health = clamp(this.scales.earth.health - drain * (isPetri ? 0.4 : 1) * dt, 0, 100);
      } else {
        this.scales.earth.health = clamp(this.scales.earth.health + 1.5 * dt, 0, 100);
      }
    }
    /** Handle player tap/click inside a panel's local (800x450) coordinates */
    interact(scale, lx, ly, isDrag = false) {
      if (this.screen !== "playing" || this.paused) return;
      if (scale === "cell") {
        let best = this.macrophages[0];
        let bestD = Infinity;
        for (const m of this.macrophages) {
          const d = Math.hypot(m.x - lx, m.y - ly);
          if (d < bestD) {
            bestD = d;
            best = m;
          }
        }
        if (best) {
          best.targetX = clamp(lx, 75, PANEL_W - 75);
          best.targetY = clamp(ly, 55, PANEL_H - 55);
        }
        if (!isDrag) {
          this.addBurst("cell", lx, ly, 3729663, 40);
          this.emit({ type: "deploy", scale: "cell" });
          for (let i = this.pathogens.length - 1; i >= 0; i--) {
            const p = this.pathogens[i];
            if (Math.hypot(p.x - lx, p.y - ly) < 42) {
              this.pathogens.splice(i, 1);
              this.scales.cell.health = clamp(this.scales.cell.health + 6.5, 0, 100);
              this.scales.cell.stress = clamp(this.scales.cell.stress - 9, 0, 100);
              this.score += 40;
              this.addPop("cell", p.x, p.y, "+40 NEUTRALIZED", "#38e8ff");
              this.addBurst("cell", p.x, p.y, 3729663, 56);
              this.emit({ type: "pop", scale: "cell" });
              break;
            }
          }
        }
        return;
      }
      if (scale === "ant") {
        if (isDrag) return;
        let hitAlcove = null;
        let bestDist = 96;
        for (const alc of this.alcoves) {
          const d = Math.hypot(alc.x - lx, alc.y - ly);
          if (d < bestDist) {
            bestDist = d;
            hitAlcove = alc;
          }
        }
        if (hitAlcove) {
          if (hitAlcove.kind === "leaf") {
            hitAlcove.amount = clamp(hitAlcove.amount + 22, 0, 100);
            this.fungusNourishment = clamp(this.fungusNourishment + 12, 0, 100);
            this.scales.ant.health = clamp(this.scales.ant.health + 6.5, 0, 100);
            this.score += 30;
            this.addPop("ant", hitAlcove.x, hitAlcove.y - 18, "+30 LEAVES", "#34e89e");
            this.addBurst("ant", hitAlcove.x, hitAlcove.y, 3467422, 54);
            this.emit({ type: "deploy", scale: "ant" });
          } else {
            const cleared = Math.min(hitAlcove.amount, 32);
            hitAlcove.amount = clamp(hitAlcove.amount - 32, 0, 100);
            this.scales.ant.stress = clamp(this.scales.ant.stress - 14, 0, 100);
            this.scales.ant.health = clamp(this.scales.ant.health + 8.5, 0, 100);
            this.score += 45;
            this.addPop("ant", hitAlcove.x, hitAlcove.y - 18, cleared > 5 ? "+45 WASTE CLEARED" : "CLEAN", "#ffb84d");
            this.addBurst("ant", hitAlcove.x, hitAlcove.y, 16758861, 58);
            this.emit({ type: "pop", scale: "ant" });
          }
          return;
        }
        if (Math.hypot(lx - 400, ly - 225) < 115) {
          this.fungusNourishment = clamp(this.fungusNourishment + 14, 0, 100);
          this.scales.ant.health = clamp(this.scales.ant.health + 7.5, 0, 100);
          this.score += 25;
          this.addPop("ant", 400, 195, "+25 GARDEN TENDED", "#34e89e");
          this.addBurst("ant", 400, 225, 3467422, 64);
          this.emit({ type: "patch", scale: "ant" });
        } else {
          this.fungusNourishment = clamp(this.fungusNourishment + 8, 0, 100);
          this.scales.ant.health = clamp(this.scales.ant.health + 4, 0, 100);
          this.addBurst("ant", lx, ly, 16758861, 38);
          this.emit({ type: "deploy", scale: "ant" });
        }
        return;
      }
      if (scale === "forest") {
        if (isDrag) return;
        let clickedTree = null;
        let bestDist = 78;
        for (const tr of this.trees) {
          const d = Math.hypot(tr.x - lx, tr.y - ly);
          if (d < bestDist) {
            bestDist = d;
            clickedTree = tr;
          }
        }
        if (clickedTree) {
          let donor = this.trees[0];
          for (const tr of this.trees) {
            if (tr.id !== clickedTree.id && tr.nutrient > donor.nutrient) {
              donor = tr;
            }
          }
          this.pulses.push({
            id: this.nextId++,
            fromId: donor.id,
            toId: clickedTree.id,
            t: 0,
            amount: 24
          });
          this.scales.forest.health = clamp(this.scales.forest.health + 6.5, 0, 100);
          this.scales.forest.stress = clamp(this.scales.forest.stress - 9, 0, 100);
          this.score += 35;
          this.addPop("forest", clickedTree.x, clickedTree.y - 20, "+35 NUTRIENT PULSE", "#34e89e");
          this.addBurst("forest", clickedTree.x, clickedTree.y, 3467422, 52);
          this.emit({ type: "deploy", scale: "forest" });
          return;
        }
        let lowest = this.trees[0];
        let highest = this.trees[0];
        for (const tr of this.trees) {
          if (tr.nutrient < lowest.nutrient) lowest = tr;
          if (tr.nutrient > highest.nutrient) highest = tr;
        }
        if (lowest.id !== highest.id) {
          this.pulses.push({
            id: this.nextId++,
            fromId: highest.id,
            toId: lowest.id,
            t: 0,
            amount: 20
          });
        }
        this.soilConductivity = clamp(this.soilConductivity + 0.08, 0.5, 1.3);
        this.scales.forest.health = clamp(this.scales.forest.health + 5.5, 0, 100);
        this.score += 25;
        this.addPop("forest", lx, ly - 12, "MYCELIAL SURGE", "#38e8ff");
        this.addBurst("forest", lx, ly, 3729663, 58);
        this.emit({ type: "patch", scale: "forest" });
        return;
      }
      if (scale === "earth") {
        if (isDrag) return;
        for (let i = this.plumes.length - 1; i >= 0; i--) {
          const pl = this.plumes[i];
          if (Math.hypot(pl.x - lx, pl.y - ly) < 58) {
            this.plumes.splice(i, 1);
            this.tempAnomaly = clamp(this.tempAnomaly - 0.24, 0, 3.8);
            this.scales.earth.health = clamp(this.scales.earth.health + 8.5, 0, 100);
            this.scales.earth.stress = clamp(this.scales.earth.stress - 12, 0, 100);
            this.score += 50;
            this.addPop("earth", pl.x, pl.y - 16, "+50 CO\u2082 SCRUBBED", "#38e8ff");
            this.addBurst("earth", pl.x, pl.y, 3729663, 56);
            this.emit({ type: "pop", scale: "earth" });
            return;
          }
        }
        let bestCloud = this.clouds[0];
        let bestD = Infinity;
        for (const c of this.clouds) {
          const cx = 400 + Math.cos(c.angle) * c.orbitRadius;
          const cy = 225 + Math.sin(c.angle) * c.orbitRadius;
          const d = Math.hypot(cx - lx, cy - ly);
          if (d < bestD) {
            bestD = d;
            bestCloud = c;
          }
        }
        if (bestCloud) {
          bestCloud.boostTimer = 5.5;
          const cx = 400 + Math.cos(bestCloud.angle) * bestCloud.orbitRadius;
          const cy = 225 + Math.sin(bestCloud.angle) * bestCloud.orbitRadius;
          this.albedo = clamp(this.albedo + 9, 0, 100);
          this.tempAnomaly = clamp(this.tempAnomaly - 0.16, 0, 3.8);
          this.scales.earth.health = clamp(this.scales.earth.health + 6, 0, 100);
          this.score += 30;
          this.addPop("earth", cx, cy - 18, "+30 ALBEDO COOLING", "#a77bff");
          this.addBurst("earth", cx, cy, 10976255, 54);
          this.emit({ type: "deploy", scale: "earth" });
        }
      }
    }
  };

  // src/scenes/BiosphereScene.ts
  var BiosphereScene = class extends import_phaser.default.Scene {
    sim;
    view = "overview";
    hud;
    progress;
    onSaveProgress;
    onSceneReady;
    panelVisuals;
    gfxBack;
    gfxFront;
    popTextPool = [];
    // Sprite pools by entity id
    spriteMap = /* @__PURE__ */ new Map();
    fungusSprite;
    treeSprites = [];
    // Camera smooth zoom state
    camTargetZoom = 1;
    camTargetX = WORLD_W / 2;
    camTargetY = WORLD_H / 2;
    camCurZoom = 1;
    camCurX = WORLD_W / 2;
    camCurY = WORLD_H / 2;
    isPointerDown = false;
    lastDragTick = 0;
    resizeHandler;
    gamepadCooldown = 0;
    animTime = 0;
    constructor() {
      super({ key: "BiosphereScene" });
    }
    init(data) {
      this.sim = data.sim;
      this.hud = data.hud;
      this.progress = data.progress;
      this.onSaveProgress = data.onSaveProgress;
      this.onSceneReady = data.onSceneReady;
      this.view = "overview";
      this.isPointerDown = false;
      this.spriteMap.clear();
      this.treeSprites = [];
      this.popTextPool = [];
    }
    preload() {
      this.load.image("bg_cell", "assets/backgrounds/bg_cell.png");
      this.load.image("bg_ant", "assets/backgrounds/bg_ant.png");
      this.load.image("bg_forest", "assets/backgrounds/bg_forest.png");
      this.load.image("bg_earth", "assets/backgrounds/bg_earth.png");
      this.load.image("macrophage", "assets/sprites/macrophage.png");
      this.load.image("pathogen", "assets/sprites/pathogen.png");
      this.load.image("ant_worker", "assets/sprites/ant_worker.png");
      this.load.image("fungus_garden", "assets/sprites/fungus_garden.png");
      this.load.image("forest_tree", "assets/sprites/forest_tree.png");
      this.load.image("cloud_system", "assets/sprites/cloud_system.png");
    }
    create() {
      this.cameras.main.setBackgroundColor("#071120");
      this.panelVisuals = {};
      const bgKeys = {
        cell: "bg_cell",
        ant: "bg_ant",
        forest: "bg_forest",
        earth: "bg_earth"
      };
      for (const id of SCALE_ORDER) {
        const p = PANELS[id];
        const bg = this.add.image(p.x + p.w / 2, p.y + p.h / 2, bgKeys[id]).setDisplaySize(p.w, p.h).setDepth(1);
        const headerBg = this.add.rectangle(p.x + p.w / 2, p.y + 20, p.w, 40, 397343, 0.78).setDepth(20);
        const titleText = this.add.text(p.x + 14, p.y + 10, p.label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "17px",
          fontStyle: "bold",
          color: p.accentCss
        }).setDepth(22);
        const magText = this.add.text(p.x + 195, p.y + 13, p.magnitude, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "12px",
          color: "#9bb8d4"
        }).setDepth(22);
        const statusText = this.add.text(p.x + p.w - 110, p.y + 11, "90%", {
          fontFamily: '"Space Mono", monospace',
          fontSize: "15px",
          fontStyle: "bold",
          color: "#34e89e"
        }).setOrigin(1, 0).setDepth(22);
        const zoomBadge = this.add.text(p.x + p.w - 14, p.y + 10, "[ZOOM]", {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "14px",
          fontStyle: "bold",
          color: "#f2f8ff",
          backgroundColor: "#133152",
          padding: { x: 8, y: 3 }
        }).setOrigin(1, 0).setDepth(24).setInteractive({ useHandCursor: true });
        zoomBadge.on("pointerdown", (pointer) => {
          pointer.event.stopPropagation();
          if (this.sim.screen !== "playing") return;
          this.setView(this.view === id ? "overview" : id);
        });
        this.panelVisuals[id] = { bg, headerBg, titleText, magText, statusText, zoomBadge };
      }
      this.gfxBack = this.add.graphics().setDepth(6);
      this.gfxFront = this.add.graphics().setDepth(18);
      const antP = PANELS.ant;
      this.fungusSprite = this.add.image(antP.x + 400, antP.y + 225, "fungus_garden").setDisplaySize(124, 124).setDepth(10);
      const forestP = PANELS.forest;
      for (const tr of this.sim.trees) {
        const sp = this.add.image(forestP.x + tr.x, forestP.y + tr.y, "forest_tree").setDisplaySize(96, 96).setDepth(11);
        this.treeSprites.push(sp);
      }
      for (let i = 0; i < 16; i++) {
        const txt = this.add.text(0, 0, "", {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "16px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#06101f",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(30).setVisible(false);
        this.popTextPool.push(txt);
      }
      this.input.on("pointerdown", (pointer) => {
        gameAudio.unlockAndStartBgm();
        if (this.sim.screen !== "playing" || this.sim.paused) return;
        this.isPointerDown = true;
        this.handleWorldPointer(pointer.worldX, pointer.worldY, false);
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isPointerDown || this.sim.screen !== "playing" || this.sim.paused) return;
        const now = this.time.now;
        if (now - this.lastDragTick > 45) {
          this.lastDragTick = now;
          this.handleWorldPointer(pointer.worldX, pointer.worldY, true);
        }
      });
      this.input.on("pointerup", () => {
        this.isPointerDown = false;
      });
      this.input.keyboard?.on("keydown", (ev) => {
        gameAudio.unlockAndStartBgm();
        if (this.sim.screen !== "playing") return;
        if (ev.key === "0" || ev.key === "Escape") this.setView("overview");
        else if (ev.key === "1") this.setView("cell");
        else if (ev.key === "2") this.setView("ant");
        else if (ev.key === "3") this.setView("forest");
        else if (ev.key === "4") this.setView("earth");
        else if (ev.key === "p" || ev.key === "P") this.togglePause();
      });
      this.computeCameraTarget(true);
      this.resizeHandler = () => this.computeCameraTarget(false);
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.onSceneReady();
    }
    setView(next) {
      if (this.view === next) return;
      const zoomingIn = this.view === "overview" && next !== "overview";
      this.view = next;
      gameAudio.play(zoomingIn ? "zoom_in" : "zoom_out", { volume: 0.55 });
      this.computeCameraTarget(false);
    }
    startMode(mode) {
      gameAudio.unlockAndStartBgm();
      gameAudio.play("ui_click", { volume: 0.5 });
      this.sim.reset(mode, "playing");
      if (mode === "petri" && !this.progress.petriTried) {
        this.progress.petriTried = true;
        this.onSaveProgress(this.progress);
      }
      this.view = "overview";
      this.computeCameraTarget(false);
    }
    togglePause() {
      if (this.sim.screen !== "playing") return;
      this.sim.paused = !this.sim.paused;
      gameAudio.play("ui_click", { volume: 0.45 });
    }
    computeCameraTarget(snap) {
      const vw = Math.max(320, this.scale.width);
      const vh = Math.max(240, this.scale.height);
      const topMargin = vh < 460 ? 44 : 62;
      const bottomMargin = vh < 460 ? 52 : 66;
      const availW = vw - 16;
      const availH = Math.max(160, vh - topMargin - bottomMargin);
      if (this.view === "overview") {
        const zoom = Math.min(availW / WORLD_W, availH / WORLD_H);
        this.camTargetZoom = zoom;
        this.camTargetX = WORLD_W / 2;
        const verticalShiftPx = (bottomMargin - topMargin) * 0.5;
        this.camTargetY = WORLD_H / 2 + verticalShiftPx / zoom;
      } else {
        const p = PANELS[this.view];
        const zoom = Math.min(availW / (p.w + 20), availH / (p.h + 20));
        this.camTargetZoom = zoom;
        this.camTargetX = p.x + p.w / 2;
        const verticalShiftPx = (bottomMargin - topMargin) * 0.5;
        this.camTargetY = p.y + p.h / 2 + verticalShiftPx / zoom;
      }
      if (snap) {
        this.camCurZoom = this.camTargetZoom;
        this.camCurX = this.camTargetX;
        this.camCurY = this.camTargetY;
        this.cameras.main.setZoom(this.camCurZoom);
        this.cameras.main.centerOn(this.camCurX, this.camCurY);
      }
    }
    handleWorldPointer(wx, wy, isDrag) {
      for (const id of SCALE_ORDER) {
        const p = PANELS[id];
        if (wx >= p.x && wx <= p.x + p.w && wy >= p.y + 40 && wy <= p.y + p.h) {
          const lx = wx - p.x;
          const ly = wy - p.y;
          this.sim.interact(id, lx, ly, isDrag);
          return;
        }
      }
    }
    pollGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown -= dt;
        return;
      }
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      for (const pad of pads) {
        if (!pad || !pad.connected) continue;
        const order = ["overview", "cell", "ant", "forest", "earth"];
        const idx = order.indexOf(this.view);
        if (pad.buttons[4]?.pressed) {
          this.setView(order[(idx + order.length - 1) % order.length]);
          this.gamepadCooldown = 0.25;
          return;
        }
        if (pad.buttons[5]?.pressed) {
          this.setView(order[(idx + 1) % order.length]);
          this.gamepadCooldown = 0.25;
          return;
        }
        if (pad.buttons[0]?.pressed && this.view !== "overview") {
          this.sim.interact(this.view, PANEL_W / 2, PANEL_H / 2, false);
          this.gamepadCooldown = 0.28;
          return;
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.animTime += dt;
      this.pollGamepad(dt);
      this.sim.step(dt);
      const events = this.sim.consumeEvents();
      for (const ev of events) {
        if (ev.type === "deploy") gameAudio.play("deploy", { volume: 0.5 });
        else if (ev.type === "pop") gameAudio.play("pop", { volume: 0.58 });
        else if (ev.type === "patch" || ev.type === "synergy") gameAudio.play("patch", { volume: 0.65 });
        else if (ev.type === "grace_start") gameAudio.play("grace_alert", { volume: 0.72 });
        else if (ev.type === "collapse") {
          gameAudio.play("collapse", { volume: 0.75 });
          this.recordBestIfNeeded();
        }
      }
      const lerp = Math.min(1, dt * 10);
      this.camCurZoom += (this.camTargetZoom - this.camCurZoom) * lerp;
      this.camCurX += (this.camTargetX - this.camCurX) * lerp;
      this.camCurY += (this.camTargetY - this.camCurY) * lerp;
      this.cameras.main.setZoom(this.camCurZoom);
      this.cameras.main.centerOn(this.camCurX, this.camCurY);
      if (this.sim.screen === "playing" && this.sim.mode === "biosphere") {
        if (this.sim.score > this.progress.bestScore) {
          this.progress.bestScore = Math.floor(this.sim.score);
        }
        if (this.sim.elapsed > this.progress.bestTimeSec) {
          this.progress.bestTimeSec = this.sim.elapsed;
        }
      }
      this.renderWorld();
      this.hud.sync(this.sim, this.view, this.progress);
    }
    recordBestIfNeeded() {
      if (this.sim.mode !== "biosphere") return;
      let changed = false;
      if (this.sim.score > this.progress.bestScore) {
        this.progress.bestScore = Math.floor(this.sim.score);
        changed = true;
      }
      if (this.sim.elapsed > this.progress.bestTimeSec) {
        this.progress.bestTimeSec = this.sim.elapsed;
        changed = true;
      }
      if (changed) {
        this.onSaveProgress(this.progress);
        this.hud.updateBest(this.progress);
      }
    }
    getOrCreateSprite(key, texture, depth) {
      let sp = this.spriteMap.get(key);
      if (!sp) {
        sp = this.add.image(0, 0, texture).setDepth(depth);
        this.spriteMap.set(key, sp);
      }
      return sp;
    }
    renderWorld() {
      this.gfxBack.clear();
      this.gfxFront.clear();
      const activeKeys = /* @__PURE__ */ new Set();
      this.drawCouplingConduits();
      const cellP = PANELS.cell;
      const cellH = this.sim.scales.cell.health / 100;
      this.gfxBack.lineStyle(4, cellH > 0.4 ? 3729663 : 16733816, 0.45 + 0.2 * Math.sin(this.animTime * 4));
      this.gfxBack.strokeCircle(cellP.x + 400, cellP.y + 225, 58 + Math.sin(this.animTime * 3) * 3);
      for (const m of this.sim.macrophages) {
        const k = `mac_${m.id}`;
        activeKeys.add(k);
        const sp = this.getOrCreateSprite(k, "macrophage", 12);
        const pulse = 1 + Math.sin(m.pulsePhase) * 0.05;
        sp.setPosition(cellP.x + m.x, cellP.y + m.y).setDisplaySize(64 * pulse, 64 * pulse);
        if (Math.hypot(m.targetX - m.x, m.targetY - m.y) > 22) {
          this.gfxBack.lineStyle(2, 3729663, 0.35);
          this.gfxBack.lineBetween(cellP.x + m.x, cellP.y + m.y, cellP.x + m.targetX, cellP.y + m.targetY);
        }
      }
      for (const p of this.sim.pathogens) {
        const k = `pat_${p.id}`;
        activeKeys.add(k);
        const sp = this.getOrCreateSprite(k, "pathogen", 13);
        sp.setPosition(cellP.x + p.x, cellP.y + p.y).setDisplaySize(50, 50).setRotation(p.angle);
      }
      const antP = PANELS.ant;
      const gardenScale = 0.8 + this.sim.fungusNourishment / 100 * 0.32;
      this.fungusSprite.setPosition(antP.x + 400, antP.y + 225).setDisplaySize(118 * gardenScale, 118 * gardenScale);
      for (const alc of this.sim.alcoves) {
        const ax = antP.x + alc.x;
        const ay = antP.y + alc.y;
        const frac = alc.amount / 100;
        if (alc.kind === "leaf") {
          this.gfxBack.fillStyle(1460791, 0.72);
          this.gfxBack.fillCircle(ax, ay, 36);
          this.gfxBack.fillStyle(3467422, 0.85);
          this.gfxBack.fillCircle(ax, ay, 10 + frac * 22);
          this.gfxBack.lineStyle(3, 6550968, 0.9);
          this.gfxBack.strokeCircle(ax, ay, 36);
        } else {
          this.gfxBack.fillStyle(3544104, 0.76);
          this.gfxBack.fillCircle(ax, ay, 36);
          const wColor = frac > 0.55 ? 16733816 : 14239471;
          this.gfxBack.fillStyle(wColor, 0.88);
          this.gfxBack.fillCircle(ax, ay, 8 + frac * 26);
          this.gfxBack.lineStyle(3, frac > 0.55 ? 16758861 : 15772668, 0.9);
          this.gfxBack.strokeCircle(ax, ay, 36);
        }
      }
      for (const a of this.sim.ants) {
        const k = `ant_${a.id}`;
        activeKeys.add(k);
        const sp = this.getOrCreateSprite(k, "ant_worker", 12);
        sp.setPosition(antP.x + a.x, antP.y + a.y).setDisplaySize(34, 34).setRotation(a.angle);
      }
      const forestP = PANELS.forest;
      for (const link of this.sim.links) {
        const a = this.sim.trees[link.from];
        const b = this.sim.trees[link.to];
        const avgN = (a.nutrient + b.nutrient) / 200;
        const lineColor = avgN > 0.55 ? 3467422 : avgN > 0.35 ? 16758861 : 16733816;
        this.gfxBack.lineStyle(5, lineColor, 0.22 + avgN * 0.32);
        this.gfxBack.lineBetween(forestP.x + a.x, forestP.y + a.y, forestP.x + b.x, forestP.y + b.y);
        this.gfxBack.lineStyle(2, 8321535, 0.45);
        this.gfxBack.lineBetween(forestP.x + a.x, forestP.y + a.y, forestP.x + b.x, forestP.y + b.y);
      }
      this.gfxBack.fillStyle(731704, 0.88);
      this.gfxBack.fillCircle(forestP.x + 400, forestP.y + 225, 22);
      this.gfxBack.lineStyle(3, 3729663, 0.85);
      this.gfxBack.strokeCircle(forestP.x + 400, forestP.y + 225, 22 + Math.sin(this.animTime * 4) * 2.5);
      for (const pulse of this.sim.pulses) {
        const a = this.sim.trees[pulse.fromId];
        const b = this.sim.trees[pulse.toId];
        const px = forestP.x + a.x + (b.x - a.x) * pulse.t;
        const py = forestP.y + a.y + (b.y - a.y) * pulse.t;
        this.gfxFront.fillStyle(3729663, 0.95);
        this.gfxFront.fillCircle(px, py, 9);
        this.gfxFront.fillStyle(16777215, 0.9);
        this.gfxFront.fillCircle(px, py, 4);
      }
      for (let i = 0; i < this.sim.trees.length; i++) {
        const tr = this.sim.trees[i];
        const sp = this.treeSprites[i];
        const tx = forestP.x + tr.x;
        const ty = forestP.y + tr.y;
        const scale = 0.78 + tr.nutrient / 100 * 0.28;
        sp.setPosition(tx, ty).setDisplaySize(96 * scale, 96 * scale);
        if (tr.nutrient < 42) {
          sp.setTint(16752253);
        } else {
          sp.clearTint();
        }
        const ringColor = tr.isDonor ? 16765286 : tr.nutrient >= 50 ? 3467422 : 16733816;
        this.gfxFront.lineStyle(4, ringColor, 0.88);
        this.gfxFront.beginPath();
        this.gfxFront.arc(
          tx,
          ty,
          44,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * (tr.nutrient / 100),
          false
        );
        this.gfxFront.strokePath();
      }
      const earthP = PANELS.earth;
      const ex = earthP.x + 400;
      const ey = earthP.y + 225;
      const haloColor = this.sim.tempAnomaly < 0.9 ? 3729663 : this.sim.tempAnomaly < 1.7 ? 16758861 : 16733816;
      this.gfxBack.lineStyle(5, haloColor, 0.65);
      this.gfxBack.strokeCircle(ex, ey, 146);
      this.gfxBack.lineStyle(2, 16777215, 0.22);
      this.gfxBack.strokeCircle(ex, ey, 162);
      for (const pl of this.sim.plumes) {
        const px = earthP.x + pl.x;
        const py = earthP.y + pl.y;
        const r = 16 + pl.intensity * 16 + Math.sin(this.animTime * 6 + pl.id) * 3;
        this.gfxFront.fillStyle(16733816, 0.35);
        this.gfxFront.fillCircle(px, py, r * 1.35);
        this.gfxFront.fillStyle(16747586, 0.85);
        this.gfxFront.fillCircle(px, py, r * 0.72);
        this.gfxFront.lineStyle(2.5, 16765286, 0.95);
        this.gfxFront.strokeCircle(px, py, r);
      }
      for (const c of this.sim.clouds) {
        const k = `cld_${c.id}`;
        activeKeys.add(k);
        const cx = ex + Math.cos(c.angle) * c.orbitRadius;
        const cy = ey + Math.sin(c.angle) * c.orbitRadius;
        const sp = this.getOrCreateSprite(k, "cloud_system", 14);
        const boostScale = c.boostTimer > 0 ? 1.2 : 1;
        sp.setPosition(cx, cy).setDisplaySize(78 * boostScale, 64 * boostScale);
        if (c.boostTimer > 0) {
          this.gfxFront.lineStyle(3, 3729663, 0.85);
          this.gfxFront.strokeCircle(cx, cy, 42);
        }
      }
      for (const [k, sp] of this.spriteMap.entries()) {
        if (!activeKeys.has(k)) {
          sp.destroy();
          this.spriteMap.delete(k);
        }
      }
      for (const id of SCALE_ORDER) {
        const p = PANELS[id];
        const st = this.sim.scales[id];
        const vis = this.panelVisuals[id];
        const h = Math.round(st.health);
        vis.statusText.setText(`${h}%`);
        vis.statusText.setColor(h >= 70 ? "#34e89e" : h >= 40 ? "#ffb84d" : "#ff5678");
        vis.zoomBadge.setText(this.view === id ? "[GRID]" : "[ZOOM]");
        const isGraceTarget = this.sim.graceActive && this.sim.graceScale === id;
        const borderColor = isGraceTarget ? 16733816 : this.sim.synergyActive ? 3467422 : h <= 30 ? 16733816 : p.accentHex;
        const thickness = isGraceTarget || this.view === id ? 5 : 3;
        this.gfxFront.lineStyle(thickness, borderColor, isGraceTarget ? 0.98 : 0.82);
        this.gfxFront.strokeRect(p.x, p.y, p.w, p.h);
      }
      for (const b of this.sim.bursts) {
        const p = PANELS[b.scale];
        const prog = b.age / b.maxAge;
        const r = 10 + prog * b.maxRadius;
        this.gfxFront.lineStyle(4 * (1 - prog), b.color, 1 - prog);
        this.gfxFront.strokeCircle(p.x + b.x, p.y + b.y, r);
      }
      for (let i = 0; i < this.popTextPool.length; i++) {
        const txt = this.popTextPool[i];
        const pop = this.sim.pops[i];
        if (pop) {
          const p = PANELS[pop.scale];
          txt.setVisible(true).setPosition(p.x + pop.x, p.y + pop.y).setText(pop.text).setColor(pop.color).setAlpha(1 - pop.age / pop.maxAge);
        } else {
          txt.setVisible(false);
        }
      }
    }
    drawCouplingConduits() {
      const cx = WORLD_W / 2;
      const cy = WORLD_H / 2;
      const pairs = [
        ["cell", "ant", PANELS.cell.x + PANEL_W, PANELS.cell.y + 225, PANELS.ant.x, PANELS.ant.y + 225],
        ["ant", "forest", PANELS.ant.x + 220, PANELS.ant.y + PANEL_H, PANELS.forest.x + 580, PANELS.forest.y],
        ["forest", "earth", PANELS.forest.x + PANEL_W, PANELS.forest.y + 225, PANELS.earth.x, PANELS.earth.y + 225]
      ];
      for (const [fromId, , x1, y1, x2, y2] of pairs) {
        const strain = this.sim.scales[fromId].stress;
        const strained = strain > 35;
        const color = strained ? 16733816 : this.sim.synergyActive ? 3467422 : 3729663;
        this.gfxFront.lineStyle(6, color, 0.35);
        this.gfxFront.lineBetween(x1, y1, x2, y2);
        const t = this.animTime * (strained ? 1.4 : 0.75) % 1;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        this.gfxFront.fillStyle(color, 0.95);
        this.gfxFront.fillCircle(px, py, 6);
      }
      const hubColor = this.sim.synergyActive ? 3467422 : this.sim.graceActive ? 16733816 : 3729663;
      this.gfxFront.fillStyle(596528, 1);
      this.gfxFront.fillCircle(cx, cy, 16);
      this.gfxFront.lineStyle(3, hubColor, 0.95);
      this.gfxFront.strokeCircle(cx, cy, 16);
    }
  };

  // src/storage.ts
  var STORAGE_KEY = "micron_biosphere_progress";
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    bestScore: 0,
    bestTimeSec: 0,
    petriTried: false
  };
  async function loadProgress() {
    const raw = await loadState(STORAGE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_PROGRESS };
    }
    return {
      schemaVersion: 1,
      bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, Math.floor(raw.bestScore)) : 0,
      bestTimeSec: Number.isFinite(raw.bestTimeSec) ? Math.max(0, raw.bestTimeSec) : 0,
      petriTried: Boolean(raw.petriTried)
    };
  }
  async function persistProgress(progress) {
    await saveState(STORAGE_KEY, progress);
  }
  function attachAutoSave(getProgress) {
    return registerAutoSave(() => ({ [STORAGE_KEY]: getProgress() }), {
      intervalMs: 12e3,
      key: STORAGE_KEY
    });
  }

  // src/ui/HudController.ts
  var SCALE_TIPS = {
    overview: "Overview: Click/tap any panel to act, or press 1\u20134 / tap the bottom dock to zoom in.",
    cell: "Host Cell (10\u207B\u2076 m): Click or drag to rally macrophages & engulf invading spiky pathogens.",
    ant: "Ant Colony (10\u207B\xB2 m): Tap top leaf alcoves to harvest, bottom waste mounds to clear, center to tend.",
    forest: "Forest Web (10\xB2 m): Tap stressed trees or the central hub to pulse mycorrhizal nutrients.",
    earth: "Climate Engine (10\u2077 m): Tap amber CO\u2082 plumes to scrub carbon & clouds to boost albedo cooling."
  };
  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }
  function healthColor(h) {
    if (h >= 70) return "#34e89e";
    if (h >= 40) return "#ffb84d";
    return "#ff5678";
  }
  var HudController = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.scaleBars = {
        overview: document.getElementById("bar-overview"),
        cell: document.getElementById("bar-cell"),
        ant: document.getElementById("bar-ant"),
        forest: document.getElementById("bar-forest"),
        earth: document.getElementById("bar-earth")
      };
      this.scaleBtns = Array.from(document.querySelectorAll(".scale-btn"));
      for (const btn of this.scaleBtns) {
        btn.addEventListener("click", () => {
          const view = btn.dataset.view;
          if (view) this.callbacks.onSelectView(view);
        });
      }
      this.btnStartBiosphere.addEventListener("click", () => this.callbacks.onStartMode("biosphere"));
      this.btnStartPetri.addEventListener("click", () => this.callbacks.onStartMode("petri"));
      this.btnLaunchBiosphere.addEventListener("click", () => this.callbacks.onStartMode("biosphere"));
      this.btnRetry.addEventListener("click", () => this.callbacks.onStartMode("biosphere"));
      this.btnGoPetri.addEventListener("click", () => this.callbacks.onStartMode("petri"));
      this.btnPause.addEventListener("click", () => this.callbacks.onTogglePause());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
      });
      this.graceZoomBtn.addEventListener("click", () => {
        if (this.currentGraceTarget) {
          this.callbacks.onSelectView(this.currentGraceTarget);
        }
      });
    }
    callbacks;
    topBar = document.getElementById("top-bar");
    bottomDock = document.getElementById("bottom-dock");
    graceBanner = document.getElementById("grace-banner");
    graceTitle = document.getElementById("grace-title");
    graceSub = document.getElementById("grace-sub");
    graceZoomBtn = document.getElementById("grace-zoom-btn");
    contextTip = document.getElementById("context-tip");
    modeBadge = document.getElementById("mode-badge");
    hudScore = document.getElementById("hud-score");
    hudStability = document.getElementById("hud-stability");
    hudTime = document.getElementById("hud-time");
    btnLaunchBiosphere = document.getElementById("btn-launch-biosphere");
    btnMute = document.getElementById("btn-mute");
    btnPause = document.getElementById("btn-pause");
    titleOverlay = document.getElementById("title-overlay");
    titleBest = document.getElementById("title-best");
    btnStartBiosphere = document.getElementById("btn-start-biosphere");
    btnStartPetri = document.getElementById("btn-start-petri");
    gameoverOverlay = document.getElementById("gameover-overlay");
    gameoverReason = document.getElementById("gameover-reason");
    goScore = document.getElementById("go-score");
    goTime = document.getElementById("go-time");
    goBest = document.getElementById("go-best");
    btnRetry = document.getElementById("btn-retry");
    btnGoPetri = document.getElementById("btn-go-petri");
    scaleBtns = [];
    scaleBars;
    currentGraceTarget = null;
    setReady(muted) {
      this.btnStartBiosphere.disabled = false;
      this.btnStartPetri.disabled = false;
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    updateBest(progress) {
      if (progress.bestScore > 0) {
        this.titleBest.textContent = `BEST HARMONY: ${Math.floor(progress.bestScore)} \u2022 LONGEST RUN: ${formatTime(progress.bestTimeSec)}`;
      } else {
        this.titleBest.textContent = "Tip: Try Warmup Culture (Petri Dish) for a cozy zero-risk sandbox first.";
      }
      this.goBest.textContent = String(Math.floor(progress.bestScore));
    }
    sync(sim, view, progress) {
      const isTitle = sim.screen === "title";
      const isPlaying = sim.screen === "playing";
      const isGameOver = sim.screen === "gameover";
      this.titleOverlay.classList.toggle("hud-hidden", !isTitle);
      this.gameoverOverlay.classList.toggle("hud-hidden", !isGameOver);
      this.topBar.classList.toggle("hud-hidden", !isPlaying);
      this.bottomDock.classList.toggle("hud-hidden", !isPlaying);
      if (isGameOver) {
        this.gameoverReason.textContent = sim.collapseReason || "A critical biological scale collapsed.";
        this.goScore.textContent = String(Math.floor(sim.score));
        this.goTime.textContent = formatTime(sim.elapsed);
        this.goBest.textContent = String(Math.max(Math.floor(progress.bestScore), Math.floor(sim.score)));
      }
      if (!isPlaying) {
        this.graceBanner.classList.add("hud-hidden");
        this.contextTip.classList.add("hud-hidden");
        return;
      }
      const isPetri = sim.mode === "petri";
      this.modeBadge.textContent = isPetri ? "PETRI DISH (SAFE)" : sim.synergyActive ? "SYNERGY \xD72" : "BIOSPHERE";
      this.modeBadge.classList.toggle("petri", isPetri || sim.synergyActive);
      this.btnLaunchBiosphere.classList.toggle("hud-hidden", !isPetri);
      const avgHealth = (sim.scales.cell.health + sim.scales.ant.health + sim.scales.forest.health + sim.scales.earth.health) / 4;
      this.hudScore.textContent = String(Math.floor(sim.score));
      this.hudScore.classList.toggle("synergy", sim.synergyActive);
      this.hudStability.textContent = `${Math.round(avgHealth)}%`;
      this.hudStability.style.color = healthColor(avgHealth);
      this.hudTime.textContent = formatTime(sim.elapsed);
      this.btnPause.textContent = sim.paused ? "RESUME" : "PAUSE";
      this.currentGraceTarget = sim.graceScale;
      this.graceBanner.classList.toggle("hud-hidden", !sim.graceActive);
      if (sim.graceActive && sim.graceScale) {
        const p = PANELS[sim.graceScale];
        this.graceTitle.textContent = `GRACE WINDOW \u2014 ${sim.graceRemaining.toFixed(1)}s`;
        this.graceSub.textContent = `${p.label} critical (${Math.round(sim.scales[sim.graceScale].health)}%)! Patch above 45% to stabilize.`;
        this.graceZoomBtn.textContent = view === sim.graceScale ? "PATCH NOW!" : `ZOOM TO ${p.label}`;
      }
      const showTip = !sim.graceActive && (view !== "overview" || isPetri);
      this.contextTip.classList.toggle("hud-hidden", !showTip);
      if (showTip) {
        this.contextTip.textContent = isPetri && view === "overview" ? "Warmup Culture (Zero-Risk): Tap any panel or zoom 1\u20134 to practice tools freely." : SCALE_TIPS[view];
      }
      this.scaleBars.overview.style.width = `${Math.round(avgHealth)}%`;
      this.scaleBars.overview.style.backgroundColor = healthColor(avgHealth);
      for (const s of SCALE_ORDER) {
        const h = Math.round(sim.scales[s].health);
        this.scaleBars[s].style.width = `${h}%`;
        this.scaleBars[s].style.backgroundColor = healthColor(h);
      }
      for (const btn of this.scaleBtns) {
        const v = btn.dataset.view;
        btn.classList.toggle("active", v === view);
        const isCrit = v !== "overview" && sim.scales[v].health <= 28;
        btn.classList.toggle("critical", isCrit);
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const progress = await loadProgress();
    void gameAudio.preload();
    const sim = new BiosphereSim();
    let sceneRef = null;
    const hud = new HudController({
      onStartMode: (mode) => {
        sceneRef?.startMode(mode);
      },
      onSelectView: (view) => {
        sceneRef?.setView(view);
      },
      onTogglePause: () => {
        sceneRef?.togglePause();
      },
      onToggleMute: () => gameAudio.toggleMute()
    });
    hud.updateBest(progress);
    const saveProgress = (next) => {
      void persistProgress(next);
    };
    attachAutoSave(() => ({ ...progress }));
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#071120",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [BiosphereScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    game.scene.start("BiosphereScene", {
      sim,
      hud,
      progress,
      onSaveProgress: saveProgress,
      onSceneReady: () => {
        sceneRef = game.scene.getScene("BiosphereScene");
        hud.setReady(gameAudio.isMuted());
        hud.sync(sim, sceneRef.view, progress);
      }
    });
    window.game = {
      get state() {
        const view = sceneRef?.view ?? "overview";
        const activePanel = view === "overview" ? PANELS.cell : PANELS[view];
        return {
          screen: sim.screen,
          mode: sim.mode,
          view,
          score: Math.floor(sim.score),
          lives: sim.screen === "gameover" ? 0 : 1,
          elapsed: Number(sim.elapsed.toFixed(2)),
          paused: sim.paused,
          graceActive: sim.graceActive,
          graceScale: sim.graceScale,
          graceRemaining: Number(sim.graceRemaining.toFixed(2)),
          synergyActive: sim.synergyActive,
          scales: {
            cell: { ...sim.scales.cell },
            ant: { ...sim.scales.ant },
            forest: { ...sim.scales.forest },
            earth: { ...sim.scales.earth }
          },
          player: {
            x: activePanel.x + activePanel.w / 2,
            y: activePanel.y + activePanel.h / 2,
            activeView: view
          }
        };
      },
      sim(seconds) {
        const stepDt = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / stepDt));
        for (let i = 0; i < steps; i++) {
          sim.step(stepDt);
        }
        if (sceneRef) {
          hud.sync(sim, sceneRef.view, progress);
        }
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      setView(view) {
        sceneRef?.setView(view);
      },
      startMode(mode) {
        sceneRef?.startMode(mode);
      },
      triggerCriticalTest(scale) {
        sim.triggerCriticalTest(scale);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVV0cnhpdy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9CaW9zcGhlcmVTY2VuZS50cyIsICIuLi9zcmMvc2ltL0Jpb3NwaGVyZVNpbS50cyIsICIuLi9zcmMvc3RvcmFnZS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEJpb3NwaGVyZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQmlvc3BoZXJlU2NlbmUnO1xuaW1wb3J0IHsgQmlvc3BoZXJlU2ltLCBQQU5FTFMgfSBmcm9tICcuL3NpbS9CaW9zcGhlcmVTaW0nO1xuaW1wb3J0IHsgYXR0YWNoQXV0b1NhdmUsIGxvYWRQcm9ncmVzcywgcGVyc2lzdFByb2dyZXNzIH0gZnJvbSAnLi9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHsgR2FtZU1vZGUsIFNhdmVkUHJvZ3Jlc3MsIFNjYWxlSWQsIFZpZXdNb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBsb2NhbCBvZmZsaW5lIGZvbnRzIGJlZm9yZSBpbml0aWFsaXppbmcgQ2FudmFzL1dlYkdMIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBmb250IGxvYWQgZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHByb2dyZXNzOiBTYXZlZFByb2dyZXNzID0gYXdhaXQgbG9hZFByb2dyZXNzKCk7XG4gIHZvaWQgZ2FtZUF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBzaW0gPSBuZXcgQmlvc3BoZXJlU2ltKCk7XG4gIGxldCBzY2VuZVJlZjogQmlvc3BoZXJlU2NlbmUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgb25TdGFydE1vZGU6IChtb2RlOiBHYW1lTW9kZSkgPT4ge1xuICAgICAgc2NlbmVSZWY/LnN0YXJ0TW9kZShtb2RlKTtcbiAgICB9LFxuICAgIG9uU2VsZWN0VmlldzogKHZpZXc6IFZpZXdNb2RlKSA9PiB7XG4gICAgICBzY2VuZVJlZj8uc2V0Vmlldyh2aWV3KTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHtcbiAgICAgIHNjZW5lUmVmPy50b2dnbGVQYXVzZSgpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBnYW1lQXVkaW8udG9nZ2xlTXV0ZSgpLFxuICB9KTtcblxuICBodWQudXBkYXRlQmVzdChwcm9ncmVzcyk7XG5cbiAgY29uc3Qgc2F2ZVByb2dyZXNzID0gKG5leHQ6IFNhdmVkUHJvZ3Jlc3MpID0+IHtcbiAgICB2b2lkIHBlcnNpc3RQcm9ncmVzcyhuZXh0KTtcbiAgfTtcblxuICBhdHRhY2hBdXRvU2F2ZSgoKSA9PiAoeyAuLi5wcm9ncmVzcyB9KSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzExMjAnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbQmlvc3BoZXJlU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgZ2FtZS5zY2VuZS5zdGFydCgnQmlvc3BoZXJlU2NlbmUnLCB7XG4gICAgc2ltLFxuICAgIGh1ZCxcbiAgICBwcm9ncmVzcyxcbiAgICBvblNhdmVQcm9ncmVzczogc2F2ZVByb2dyZXNzLFxuICAgIG9uU2NlbmVSZWFkeTogKCkgPT4ge1xuICAgICAgc2NlbmVSZWYgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdCaW9zcGhlcmVTY2VuZScpIGFzIEJpb3NwaGVyZVNjZW5lO1xuICAgICAgaHVkLnNldFJlYWR5KGdhbWVBdWRpby5pc011dGVkKCkpO1xuICAgICAgaHVkLnN5bmMoc2ltLCBzY2VuZVJlZi52aWV3LCBwcm9ncmVzcyk7XG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RzIGFuZCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHZpZXcgPSBzY2VuZVJlZj8udmlldyA/PyAnb3ZlcnZpZXcnO1xuICAgICAgY29uc3QgYWN0aXZlUGFuZWwgPSB2aWV3ID09PSAnb3ZlcnZpZXcnID8gUEFORUxTLmNlbGwgOiBQQU5FTFNbdmlld107XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNpbS5zY3JlZW4sXG4gICAgICAgIG1vZGU6IHNpbS5tb2RlLFxuICAgICAgICB2aWV3LFxuICAgICAgICBzY29yZTogTWF0aC5mbG9vcihzaW0uc2NvcmUpLFxuICAgICAgICBsaXZlczogc2ltLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyA/IDAgOiAxLFxuICAgICAgICBlbGFwc2VkOiBOdW1iZXIoc2ltLmVsYXBzZWQudG9GaXhlZCgyKSksXG4gICAgICAgIHBhdXNlZDogc2ltLnBhdXNlZCxcbiAgICAgICAgZ3JhY2VBY3RpdmU6IHNpbS5ncmFjZUFjdGl2ZSxcbiAgICAgICAgZ3JhY2VTY2FsZTogc2ltLmdyYWNlU2NhbGUsXG4gICAgICAgIGdyYWNlUmVtYWluaW5nOiBOdW1iZXIoc2ltLmdyYWNlUmVtYWluaW5nLnRvRml4ZWQoMikpLFxuICAgICAgICBzeW5lcmd5QWN0aXZlOiBzaW0uc3luZXJneUFjdGl2ZSxcbiAgICAgICAgc2NhbGVzOiB7XG4gICAgICAgICAgY2VsbDogeyAuLi5zaW0uc2NhbGVzLmNlbGwgfSxcbiAgICAgICAgICBhbnQ6IHsgLi4uc2ltLnNjYWxlcy5hbnQgfSxcbiAgICAgICAgICBmb3Jlc3Q6IHsgLi4uc2ltLnNjYWxlcy5mb3Jlc3QgfSxcbiAgICAgICAgICBlYXJ0aDogeyAuLi5zaW0uc2NhbGVzLmVhcnRoIH0sXG4gICAgICAgIH0sXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHg6IGFjdGl2ZVBhbmVsLnggKyBhY3RpdmVQYW5lbC53IC8gMixcbiAgICAgICAgICB5OiBhY3RpdmVQYW5lbC55ICsgYWN0aXZlUGFuZWwuaCAvIDIsXG4gICAgICAgICAgYWN0aXZlVmlldzogdmlldyxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwRHQgPSAxIC8gNjA7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIHN0ZXBEdCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKHN0ZXBEdCk7XG4gICAgICB9XG4gICAgICBpZiAoc2NlbmVSZWYpIHtcbiAgICAgICAgaHVkLnN5bmMoc2ltLCBzY2VuZVJlZi52aWV3LCBwcm9ncmVzcyk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc2V0Vmlldyh2aWV3OiBWaWV3TW9kZSkge1xuICAgICAgc2NlbmVSZWY/LnNldFZpZXcodmlldyk7XG4gICAgfSxcbiAgICBzdGFydE1vZGUobW9kZTogR2FtZU1vZGUpIHtcbiAgICAgIHNjZW5lUmVmPy5zdGFydE1vZGUobW9kZSk7XG4gICAgfSxcbiAgICB0cmlnZ2VyQ3JpdGljYWxUZXN0KHNjYWxlOiBTY2FsZUlkKSB7XG4gICAgICBzaW0udHJpZ2dlckNyaXRpY2FsVGVzdChzY2FsZSk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3pvb21faW4nXG4gIHwgJ3pvb21fb3V0J1xuICB8ICdkZXBsb3knXG4gIHwgJ3BvcCdcbiAgfCAncGF0Y2gnXG4gIHwgJ2dyYWNlX2FsZXJ0J1xuICB8ICd1aV9jbGljaydcbiAgfCAnY29sbGFwc2UnO1xuXG5jbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC41OCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnbWljcm9uX2Jpb3NwaGVyZV9tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fYmlvc3BoZXJlLm1wMycsXG4gICAgICB6b29tX2luOiAnYXNzZXRzL2F1ZGlvL3NmeF96b29tX2luLndhdicsXG4gICAgICB6b29tX291dDogJ2Fzc2V0cy9hdWRpby9zZnhfem9vbV9vdXQud2F2JyxcbiAgICAgIGRlcGxveTogJ2Fzc2V0cy9hdWRpby9zZnhfZGVwbG95LndhdicsXG4gICAgICBwb3A6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcC53YXYnLFxuICAgICAgcGF0Y2g6ICdhc3NldHMvYXVkaW8vc2Z4X3BhdGNoLndhdicsXG4gICAgICBncmFjZV9hbGVydDogJ2Fzc2V0cy9hdWRpby9zZnhfZ3JhY2VfYWxlcnQud2F2JyxcbiAgICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLFxuICAgICAgY29sbGFwc2U6ICdhc3NldHMvYXVkaW8vc2Z4X2NvbGxhcHNlLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNjUsXG4gICAgICByYXRlOiBvcHRzPy5yYXRlID8/IDEsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA2LFxuICAgIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBnYW1lQXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgZ2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQmlvc3BoZXJlU2ltLFxuICBQQU5FTF9ILFxuICBQQU5FTF9XLFxuICBQQU5FTFMsXG4gIFNDQUxFX09SREVSLFxuICBXT1JMRF9ILFxuICBXT1JMRF9XLFxufSBmcm9tICcuLi9zaW0vQmlvc3BoZXJlU2ltJztcbmltcG9ydCB0eXBlIHsgR2FtZU1vZGUsIFNhdmVkUHJvZ3Jlc3MsIFNjYWxlSWQsIFZpZXdNb2RlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmludGVyZmFjZSBQYW5lbFZpc3VhbHMge1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBoZWFkZXJCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgdGl0bGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgbWFnVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN0YXR1c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB6b29tQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5leHBvcnQgY2xhc3MgQmlvc3BoZXJlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBzaW0hOiBCaW9zcGhlcmVTaW07XG4gIHZpZXc6IFZpZXdNb2RlID0gJ292ZXJ2aWV3JztcblxuICBwcml2YXRlIGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgcHJvZ3Jlc3MhOiBTYXZlZFByb2dyZXNzO1xuICBwcml2YXRlIG9uU2F2ZVByb2dyZXNzITogKHA6IFNhdmVkUHJvZ3Jlc3MpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25TY2VuZVJlYWR5ITogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIHBhbmVsVmlzdWFscyE6IFJlY29yZDxTY2FsZUlkLCBQYW5lbFZpc3VhbHM+O1xuICBwcml2YXRlIGdmeEJhY2shOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2Z4RnJvbnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcG9wVGV4dFBvb2w6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICAvLyBTcHJpdGUgcG9vbHMgYnkgZW50aXR5IGlkXG4gIHByaXZhdGUgc3ByaXRlTWFwID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBmdW5ndXNTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdHJlZVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG5cbiAgLy8gQ2FtZXJhIHNtb290aCB6b29tIHN0YXRlXG4gIHByaXZhdGUgY2FtVGFyZ2V0Wm9vbSA9IDE7XG4gIHByaXZhdGUgY2FtVGFyZ2V0WCA9IFdPUkxEX1cgLyAyO1xuICBwcml2YXRlIGNhbVRhcmdldFkgPSBXT1JMRF9IIC8gMjtcbiAgcHJpdmF0ZSBjYW1DdXJab29tID0gMTtcbiAgcHJpdmF0ZSBjYW1DdXJYID0gV09STERfVyAvIDI7XG4gIHByaXZhdGUgY2FtQ3VyWSA9IFdPUkxEX0ggLyAyO1xuXG4gIHByaXZhdGUgaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3REcmFnVGljayA9IDA7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCaW9zcGhlcmVTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE6IHtcbiAgICBzaW06IEJpb3NwaGVyZVNpbTtcbiAgICBodWQ6IEh1ZENvbnRyb2xsZXI7XG4gICAgcHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3M7XG4gICAgb25TYXZlUHJvZ3Jlc3M6IChwOiBTYXZlZFByb2dyZXNzKSA9PiB2b2lkO1xuICAgIG9uU2NlbmVSZWFkeTogKCkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gZGF0YS5zaW07XG4gICAgdGhpcy5odWQgPSBkYXRhLmh1ZDtcbiAgICB0aGlzLnByb2dyZXNzID0gZGF0YS5wcm9ncmVzcztcbiAgICB0aGlzLm9uU2F2ZVByb2dyZXNzID0gZGF0YS5vblNhdmVQcm9ncmVzcztcbiAgICB0aGlzLm9uU2NlbmVSZWFkeSA9IGRhdGEub25TY2VuZVJlYWR5O1xuICAgIHRoaXMudmlldyA9ICdvdmVydmlldyc7XG4gICAgdGhpcy5pc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgdGhpcy5zcHJpdGVNYXAuY2xlYXIoKTtcbiAgICB0aGlzLnRyZWVTcHJpdGVzID0gW107XG4gICAgdGhpcy5wb3BUZXh0UG9vbCA9IFtdO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2NlbGwnLCAnYXNzZXRzL2JhY2tncm91bmRzL2JnX2NlbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19hbnQnLCAnYXNzZXRzL2JhY2tncm91bmRzL2JnX2FudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2ZvcmVzdCcsICdhc3NldHMvYmFja2dyb3VuZHMvYmdfZm9yZXN0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfZWFydGgnLCAnYXNzZXRzL2JhY2tncm91bmRzL2JnX2VhcnRoLnBuZycpO1xuXG4gICAgdGhpcy5sb2FkLmltYWdlKCdtYWNyb3BoYWdlJywgJ2Fzc2V0cy9zcHJpdGVzL21hY3JvcGhhZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYXRob2dlbicsICdhc3NldHMvc3ByaXRlcy9wYXRob2dlbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FudF93b3JrZXInLCAnYXNzZXRzL3Nwcml0ZXMvYW50X3dvcmtlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Z1bmd1c19nYXJkZW4nLCAnYXNzZXRzL3Nwcml0ZXMvZnVuZ3VzX2dhcmRlbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZvcmVzdF90cmVlJywgJ2Fzc2V0cy9zcHJpdGVzL2ZvcmVzdF90cmVlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2xvdWRfc3lzdGVtJywgJ2Fzc2V0cy9zcHJpdGVzL2Nsb3VkX3N5c3RlbS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMwNzExMjAnKTtcblxuICAgIC8vIFBhbmVsIGJhY2tncm91bmRzICsgZGllZ2V0aWMgaGVhZGVyc1xuICAgIHRoaXMucGFuZWxWaXN1YWxzID0ge30gYXMgUmVjb3JkPFNjYWxlSWQsIFBhbmVsVmlzdWFscz47XG4gICAgY29uc3QgYmdLZXlzOiBSZWNvcmQ8U2NhbGVJZCwgc3RyaW5nPiA9IHtcbiAgICAgIGNlbGw6ICdiZ19jZWxsJyxcbiAgICAgIGFudDogJ2JnX2FudCcsXG4gICAgICBmb3Jlc3Q6ICdiZ19mb3Jlc3QnLFxuICAgICAgZWFydGg6ICdiZ19lYXJ0aCcsXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgaWQgb2YgU0NBTEVfT1JERVIpIHtcbiAgICAgIGNvbnN0IHAgPSBQQU5FTFNbaWRdO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocC54ICsgcC53IC8gMiwgcC55ICsgcC5oIC8gMiwgYmdLZXlzW2lkXSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKHAudywgcC5oKVxuICAgICAgICAuc2V0RGVwdGgoMSk7XG5cbiAgICAgIGNvbnN0IGhlYWRlckJnID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShwLnggKyBwLncgLyAyLCBwLnkgKyAyMCwgcC53LCA0MCwgMHgwNjEwMWYsIDAuNzgpXG4gICAgICAgIC5zZXREZXB0aCgyMCk7XG5cbiAgICAgIGNvbnN0IHRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHAueCArIDE0LCBwLnkgKyAxMCwgcC5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBwLmFjY2VudENzcyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgICAgY29uc3QgbWFnVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHAueCArIDE5NSwgcC55ICsgMTMsIHAubWFnbml0dWRlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjOWJiOGQ0JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgICAgY29uc3Qgc3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHAueCArIHAudyAtIDExMCwgcC55ICsgMTEsICc5MCUnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMzRlODllJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwKVxuICAgICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgICBjb25zdCB6b29tQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChwLnggKyBwLncgLSAxNCwgcC55ICsgMTAsICdbWk9PTV0nLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZjJmOGZmJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTMzMTUyJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDMgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwKVxuICAgICAgICAuc2V0RGVwdGgoMjQpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIHpvb21CYWRnZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgcG9pbnRlci5ldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuc2V0Vmlldyh0aGlzLnZpZXcgPT09IGlkID8gJ292ZXJ2aWV3JyA6IGlkKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnBhbmVsVmlzdWFsc1tpZF0gPSB7IGJnLCBoZWFkZXJCZywgdGl0bGVUZXh0LCBtYWdUZXh0LCBzdGF0dXNUZXh0LCB6b29tQmFkZ2UgfTtcbiAgICB9XG5cbiAgICAvLyBHcmFwaGljcyBsYXllcnM6IGJhY2sgKHRocmVhZHMsIGFsY292ZXMsIHJpbmdzLCBjb25kdWl0cykgJiBmcm9udCAoYm9yZGVycywgYnVyc3RzKVxuICAgIHRoaXMuZ2Z4QmFjayA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5nZnhGcm9udCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gU3RhdGljIC8gcGVyc2lzdGVudCBzcHJpdGVzIGluc2lkZSBwYW5lbHNcbiAgICBjb25zdCBhbnRQID0gUEFORUxTLmFudDtcbiAgICB0aGlzLmZ1bmd1c1Nwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoYW50UC54ICsgNDAwLCBhbnRQLnkgKyAyMjUsICdmdW5ndXNfZ2FyZGVuJylcbiAgICAgIC5zZXREaXNwbGF5U2l6ZSgxMjQsIDEyNClcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICBjb25zdCBmb3Jlc3RQID0gUEFORUxTLmZvcmVzdDtcbiAgICBmb3IgKGNvbnN0IHRyIG9mIHRoaXMuc2ltLnRyZWVzKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShmb3Jlc3RQLnggKyB0ci54LCBmb3Jlc3RQLnkgKyB0ci55LCAnZm9yZXN0X3RyZWUnKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoOTYsIDk2KVxuICAgICAgICAuc2V0RGVwdGgoMTEpO1xuICAgICAgdGhpcy50cmVlU3ByaXRlcy5wdXNoKHNwKTtcbiAgICB9XG5cbiAgICAvLyBQb29sIGZvciBmbG9hdGluZyBjYWxsb3V0IHRleHRcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDYxMDFmJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMzApXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMucG9wVGV4dFBvb2wucHVzaCh0eHQpO1xuICAgIH1cblxuICAgIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb24gb24gd29ybGQgcGFuZWxzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5pc1BvaW50ZXJEb3duID0gdHJ1ZTtcbiAgICAgIHRoaXMuaGFuZGxlV29ybGRQb2ludGVyKHBvaW50ZXIud29ybGRYLCBwb2ludGVyLndvcmxkWSwgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1BvaW50ZXJEb3duIHx8IHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgY29uc3Qgbm93ID0gdGhpcy50aW1lLm5vdztcbiAgICAgIGlmIChub3cgLSB0aGlzLmxhc3REcmFnVGljayA+IDQ1KSB7XG4gICAgICAgIHRoaXMubGFzdERyYWdUaWNrID0gbm93O1xuICAgICAgICB0aGlzLmhhbmRsZVdvcmxkUG9pbnRlcihwb2ludGVyLndvcmxkWCwgcG9pbnRlci53b3JsZFksIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5pc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHM6IDAvRXNjID0gT3ZlcnZpZXcsIDEtNCA9IFpvb20gc2NhbGUsIFNwYWNlL1AgPSBQYXVzZVxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGV2LmtleSA9PT0gJzAnIHx8IGV2LmtleSA9PT0gJ0VzY2FwZScpIHRoaXMuc2V0Vmlldygnb3ZlcnZpZXcnKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJzEnKSB0aGlzLnNldFZpZXcoJ2NlbGwnKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJzInKSB0aGlzLnNldFZpZXcoJ2FudCcpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMycpIHRoaXMuc2V0VmlldygnZm9yZXN0Jyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICc0JykgdGhpcy5zZXRWaWV3KCdlYXJ0aCcpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAncCcgfHwgZXYua2V5ID09PSAnUCcpIHRoaXMudG9nZ2xlUGF1c2UoKTtcbiAgICB9KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgY2FtZXJhIGZyYW1pbmdcbiAgICB0aGlzLmNvbXB1dGVDYW1lcmFUYXJnZXQodHJ1ZSk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5jb21wdXRlQ2FtZXJhVGFyZ2V0KGZhbHNlKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMub25TY2VuZVJlYWR5KCk7XG4gIH1cblxuICBzZXRWaWV3KG5leHQ6IFZpZXdNb2RlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudmlldyA9PT0gbmV4dCkgcmV0dXJuO1xuICAgIGNvbnN0IHpvb21pbmdJbiA9IHRoaXMudmlldyA9PT0gJ292ZXJ2aWV3JyAmJiBuZXh0ICE9PSAnb3ZlcnZpZXcnO1xuICAgIHRoaXMudmlldyA9IG5leHQ7XG4gICAgZ2FtZUF1ZGlvLnBsYXkoem9vbWluZ0luID8gJ3pvb21faW4nIDogJ3pvb21fb3V0JywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgdGhpcy5jb21wdXRlQ2FtZXJhVGFyZ2V0KGZhbHNlKTtcbiAgfVxuXG4gIHN0YXJ0TW9kZShtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGdhbWVBdWRpby5wbGF5KCd1aV9jbGljaycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgdGhpcy5zaW0ucmVzZXQobW9kZSwgJ3BsYXlpbmcnKTtcbiAgICBpZiAobW9kZSA9PT0gJ3BldHJpJyAmJiAhdGhpcy5wcm9ncmVzcy5wZXRyaVRyaWVkKSB7XG4gICAgICB0aGlzLnByb2dyZXNzLnBldHJpVHJpZWQgPSB0cnVlO1xuICAgICAgdGhpcy5vblNhdmVQcm9ncmVzcyh0aGlzLnByb2dyZXNzKTtcbiAgICB9XG4gICAgdGhpcy52aWV3ID0gJ292ZXJ2aWV3JztcbiAgICB0aGlzLmNvbXB1dGVDYW1lcmFUYXJnZXQoZmFsc2UpO1xuICB9XG5cbiAgdG9nZ2xlUGF1c2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zaW0ucGF1c2VkID0gIXRoaXMuc2ltLnBhdXNlZDtcbiAgICBnYW1lQXVkaW8ucGxheSgndWlfY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgfVxuXG4gIGNvbXB1dGVDYW1lcmFUYXJnZXQoc25hcDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHZ3ID0gTWF0aC5tYXgoMzIwLCB0aGlzLnNjYWxlLndpZHRoKTtcbiAgICBjb25zdCB2aCA9IE1hdGgubWF4KDI0MCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIC8vIFJlc2VydmUgbW9kZXN0IHZlcnRpY2FsIGJyZWF0aGluZyByb29tIGZvciB0b3AgdGVsZW1ldHJ5IGJhciAmIGJvdHRvbSB6b29tIGRvY2tcbiAgICBjb25zdCB0b3BNYXJnaW4gPSB2aCA8IDQ2MCA/IDQ0IDogNjI7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luID0gdmggPCA0NjAgPyA1MiA6IDY2O1xuICAgIGNvbnN0IGF2YWlsVyA9IHZ3IC0gMTY7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCB2aCAtIHRvcE1hcmdpbiAtIGJvdHRvbU1hcmdpbik7XG5cbiAgICBpZiAodGhpcy52aWV3ID09PSAnb3ZlcnZpZXcnKSB7XG4gICAgICBjb25zdCB6b29tID0gTWF0aC5taW4oYXZhaWxXIC8gV09STERfVywgYXZhaWxIIC8gV09STERfSCk7XG4gICAgICB0aGlzLmNhbVRhcmdldFpvb20gPSB6b29tO1xuICAgICAgdGhpcy5jYW1UYXJnZXRYID0gV09STERfVyAvIDI7XG4gICAgICAvLyBPZmZzZXQgc2xpZ2h0bHkgc28gdGhlIGdyaWQgc2l0cyB2aXN1YWxseSBjZW50ZXJlZCBiZXR3ZWVuIHRvcCBiYXIgYW5kIGJvdHRvbSBkb2NrXG4gICAgICBjb25zdCB2ZXJ0aWNhbFNoaWZ0UHggPSAoYm90dG9tTWFyZ2luIC0gdG9wTWFyZ2luKSAqIDAuNTtcbiAgICAgIHRoaXMuY2FtVGFyZ2V0WSA9IFdPUkxEX0ggLyAyICsgdmVydGljYWxTaGlmdFB4IC8gem9vbTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcCA9IFBBTkVMU1t0aGlzLnZpZXddO1xuICAgICAgY29uc3Qgem9vbSA9IE1hdGgubWluKGF2YWlsVyAvIChwLncgKyAyMCksIGF2YWlsSCAvIChwLmggKyAyMCkpO1xuICAgICAgdGhpcy5jYW1UYXJnZXRab29tID0gem9vbTtcbiAgICAgIHRoaXMuY2FtVGFyZ2V0WCA9IHAueCArIHAudyAvIDI7XG4gICAgICBjb25zdCB2ZXJ0aWNhbFNoaWZ0UHggPSAoYm90dG9tTWFyZ2luIC0gdG9wTWFyZ2luKSAqIDAuNTtcbiAgICAgIHRoaXMuY2FtVGFyZ2V0WSA9IHAueSArIHAuaCAvIDIgKyB2ZXJ0aWNhbFNoaWZ0UHggLyB6b29tO1xuICAgIH1cblxuICAgIGlmIChzbmFwKSB7XG4gICAgICB0aGlzLmNhbUN1clpvb20gPSB0aGlzLmNhbVRhcmdldFpvb207XG4gICAgICB0aGlzLmNhbUN1clggPSB0aGlzLmNhbVRhcmdldFg7XG4gICAgICB0aGlzLmNhbUN1clkgPSB0aGlzLmNhbVRhcmdldFk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKHRoaXMuY2FtQ3VyWm9vbSk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5jZW50ZXJPbih0aGlzLmNhbUN1clgsIHRoaXMuY2FtQ3VyWSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXb3JsZFBvaW50ZXIod3g6IG51bWJlciwgd3k6IG51bWJlciwgaXNEcmFnOiBib29sZWFuKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBpZCBvZiBTQ0FMRV9PUkRFUikge1xuICAgICAgY29uc3QgcCA9IFBBTkVMU1tpZF07XG4gICAgICBpZiAod3ggPj0gcC54ICYmIHd4IDw9IHAueCArIHAudyAmJiB3eSA+PSBwLnkgKyA0MCAmJiB3eSA8PSBwLnkgKyBwLmgpIHtcbiAgICAgICAgY29uc3QgbHggPSB3eCAtIHAueDtcbiAgICAgICAgY29uc3QgbHkgPSB3eSAtIHAueTtcbiAgICAgICAgdGhpcy5zaW0uaW50ZXJhY3QoaWQsIGx4LCBseSwgaXNEcmFnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duIC09IGR0O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCB8fCAhcGFkLmNvbm5lY3RlZCkgY29udGludWU7XG4gICAgICBjb25zdCBvcmRlcjogVmlld01vZGVbXSA9IFsnb3ZlcnZpZXcnLCAnY2VsbCcsICdhbnQnLCAnZm9yZXN0JywgJ2VhcnRoJ107XG4gICAgICBjb25zdCBpZHggPSBvcmRlci5pbmRleE9mKHRoaXMudmlldyk7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbNF0/LnByZXNzZWQpIHtcbiAgICAgICAgLy8gTEJcbiAgICAgICAgdGhpcy5zZXRWaWV3KG9yZGVyWyhpZHggKyBvcmRlci5sZW5ndGggLSAxKSAlIG9yZGVyLmxlbmd0aF0pO1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCkge1xuICAgICAgICAvLyBSQlxuICAgICAgICB0aGlzLnNldFZpZXcob3JkZXJbKGlkeCArIDEpICUgb3JkZXIubGVuZ3RoXSk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yNTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkICYmIHRoaXMudmlldyAhPT0gJ292ZXJ2aWV3Jykge1xuICAgICAgICAvLyBBIGJ1dHRvbiB0cmlnZ2VycyBhIGhlbHBmdWwgcHVsc2UgaW4gY3VycmVudCBwYW5lbFxuICAgICAgICB0aGlzLnNpbS5pbnRlcmFjdCh0aGlzLnZpZXcsIFBBTkVMX1cgLyAyLCBQQU5FTF9IIC8gMiwgZmFsc2UpO1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjg7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG5cbiAgICAvLyBIYW5kbGUgYXVkaW8gJiBwcm9ncmVzc2lvbiBldmVudHMgZW1pdHRlZCBieSBzaW11bGF0aW9uXG4gICAgY29uc3QgZXZlbnRzID0gdGhpcy5zaW0uY29uc3VtZUV2ZW50cygpO1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICBpZiAoZXYudHlwZSA9PT0gJ2RlcGxveScpIGdhbWVBdWRpby5wbGF5KCdkZXBsb3knLCB7IHZvbHVtZTogMC41IH0pO1xuICAgICAgZWxzZSBpZiAoZXYudHlwZSA9PT0gJ3BvcCcpIGdhbWVBdWRpby5wbGF5KCdwb3AnLCB7IHZvbHVtZTogMC41OCB9KTtcbiAgICAgIGVsc2UgaWYgKGV2LnR5cGUgPT09ICdwYXRjaCcgfHwgZXYudHlwZSA9PT0gJ3N5bmVyZ3knKSBnYW1lQXVkaW8ucGxheSgncGF0Y2gnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIGVsc2UgaWYgKGV2LnR5cGUgPT09ICdncmFjZV9zdGFydCcpIGdhbWVBdWRpby5wbGF5KCdncmFjZV9hbGVydCcsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgICAgZWxzZSBpZiAoZXYudHlwZSA9PT0gJ2NvbGxhcHNlJykge1xuICAgICAgICBnYW1lQXVkaW8ucGxheSgnY29sbGFwc2UnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICAgICAgdGhpcy5yZWNvcmRCZXN0SWZOZWVkZWQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTbW9vdGggY2FtZXJhIGludGVycG9sYXRpb25cbiAgICBjb25zdCBsZXJwID0gTWF0aC5taW4oMSwgZHQgKiAxMCk7XG4gICAgdGhpcy5jYW1DdXJab29tICs9ICh0aGlzLmNhbVRhcmdldFpvb20gLSB0aGlzLmNhbUN1clpvb20pICogbGVycDtcbiAgICB0aGlzLmNhbUN1clggKz0gKHRoaXMuY2FtVGFyZ2V0WCAtIHRoaXMuY2FtQ3VyWCkgKiBsZXJwO1xuICAgIHRoaXMuY2FtQ3VyWSArPSAodGhpcy5jYW1UYXJnZXRZIC0gdGhpcy5jYW1DdXJZKSAqIGxlcnA7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Wm9vbSh0aGlzLmNhbUN1clpvb20pO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKHRoaXMuY2FtQ3VyWCwgdGhpcy5jYW1DdXJZKTtcblxuICAgIC8vIFBlcmlvZGljYWxseSB1cGRhdGUgYmVzdCBzY29yZSBkdXJpbmcgYmlvc3BoZXJlIHJ1bnNcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5zaW0ubW9kZSA9PT0gJ2Jpb3NwaGVyZScpIHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY29yZSA+IHRoaXMucHJvZ3Jlc3MuYmVzdFNjb3JlKSB7XG4gICAgICAgIHRoaXMucHJvZ3Jlc3MuYmVzdFNjb3JlID0gTWF0aC5mbG9vcih0aGlzLnNpbS5zY29yZSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zaW0uZWxhcHNlZCA+IHRoaXMucHJvZ3Jlc3MuYmVzdFRpbWVTZWMpIHtcbiAgICAgICAgdGhpcy5wcm9ncmVzcy5iZXN0VGltZVNlYyA9IHRoaXMuc2ltLmVsYXBzZWQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJXb3JsZCgpO1xuICAgIHRoaXMuaHVkLnN5bmModGhpcy5zaW0sIHRoaXMudmlldywgdGhpcy5wcm9ncmVzcyk7XG4gIH1cblxuICBwcml2YXRlIHJlY29yZEJlc3RJZk5lZWRlZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0ubW9kZSAhPT0gJ2Jpb3NwaGVyZScpIHJldHVybjtcbiAgICBsZXQgY2hhbmdlZCA9IGZhbHNlO1xuICAgIGlmICh0aGlzLnNpbS5zY29yZSA+IHRoaXMucHJvZ3Jlc3MuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLnByb2dyZXNzLmJlc3RTY29yZSA9IE1hdGguZmxvb3IodGhpcy5zaW0uc2NvcmUpO1xuICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmICh0aGlzLnNpbS5lbGFwc2VkID4gdGhpcy5wcm9ncmVzcy5iZXN0VGltZVNlYykge1xuICAgICAgdGhpcy5wcm9ncmVzcy5iZXN0VGltZVNlYyA9IHRoaXMuc2ltLmVsYXBzZWQ7XG4gICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKGNoYW5nZWQpIHtcbiAgICAgIHRoaXMub25TYXZlUHJvZ3Jlc3ModGhpcy5wcm9ncmVzcyk7XG4gICAgICB0aGlzLmh1ZC51cGRhdGVCZXN0KHRoaXMucHJvZ3Jlc3MpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0T3JDcmVhdGVTcHJpdGUoa2V5OiBzdHJpbmcsIHRleHR1cmU6IHN0cmluZywgZGVwdGg6IG51bWJlcik6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB7XG4gICAgbGV0IHNwID0gdGhpcy5zcHJpdGVNYXAuZ2V0KGtleSk7XG4gICAgaWYgKCFzcCkge1xuICAgICAgc3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0ZXh0dXJlKS5zZXREZXB0aChkZXB0aCk7XG4gICAgICB0aGlzLnNwcml0ZU1hcC5zZXQoa2V5LCBzcCk7XG4gICAgfVxuICAgIHJldHVybiBzcDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV29ybGQoKTogdm9pZCB7XG4gICAgdGhpcy5nZnhCYWNrLmNsZWFyKCk7XG4gICAgdGhpcy5nZnhGcm9udC5jbGVhcigpO1xuICAgIGNvbnN0IGFjdGl2ZUtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAgIC8vIDAuIERyYXcgQ291cGxlZCBGZWVkYmFjayBDb25kdWl0cyBiZXR3ZWVuIHRoZSA0IHBhbmVsc1xuICAgIHRoaXMuZHJhd0NvdXBsaW5nQ29uZHVpdHMoKTtcblxuICAgIC8vIDEuIFJlbmRlciBIb3N0IENlbGxcbiAgICBjb25zdCBjZWxsUCA9IFBBTkVMUy5jZWxsO1xuICAgIC8vIENlbnRyYWwgbnVjbGV1cyBoZWFsdGggYXVyYVxuICAgIGNvbnN0IGNlbGxIID0gdGhpcy5zaW0uc2NhbGVzLmNlbGwuaGVhbHRoIC8gMTAwO1xuICAgIHRoaXMuZ2Z4QmFjay5saW5lU3R5bGUoNCwgY2VsbEggPiAwLjQgPyAweDM4ZThmZiA6IDB4ZmY1Njc4LCAwLjQ1ICsgMC4yICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDQpKTtcbiAgICB0aGlzLmdmeEJhY2suc3Ryb2tlQ2lyY2xlKGNlbGxQLnggKyA0MDAsIGNlbGxQLnkgKyAyMjUsIDU4ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDMpICogMyk7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5zaW0ubWFjcm9waGFnZXMpIHtcbiAgICAgIGNvbnN0IGsgPSBgbWFjXyR7bS5pZH1gO1xuICAgICAgYWN0aXZlS2V5cy5hZGQoayk7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuZ2V0T3JDcmVhdGVTcHJpdGUoaywgJ21hY3JvcGhhZ2UnLCAxMik7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbihtLnB1bHNlUGhhc2UpICogMC4wNTtcbiAgICAgIHNwLnNldFBvc2l0aW9uKGNlbGxQLnggKyBtLngsIGNlbGxQLnkgKyBtLnkpLnNldERpc3BsYXlTaXplKDY0ICogcHVsc2UsIDY0ICogcHVsc2UpO1xuICAgICAgLy8gU29mdCBwYXRyb2wgdmVjdG9yIGd1aWRlXG4gICAgICBpZiAoTWF0aC5oeXBvdChtLnRhcmdldFggLSBtLngsIG0udGFyZ2V0WSAtIG0ueSkgPiAyMikge1xuICAgICAgICB0aGlzLmdmeEJhY2subGluZVN0eWxlKDIsIDB4MzhlOGZmLCAwLjM1KTtcbiAgICAgICAgdGhpcy5nZnhCYWNrLmxpbmVCZXR3ZWVuKGNlbGxQLnggKyBtLngsIGNlbGxQLnkgKyBtLnksIGNlbGxQLnggKyBtLnRhcmdldFgsIGNlbGxQLnkgKyBtLnRhcmdldFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNpbS5wYXRob2dlbnMpIHtcbiAgICAgIGNvbnN0IGsgPSBgcGF0XyR7cC5pZH1gO1xuICAgICAgYWN0aXZlS2V5cy5hZGQoayk7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuZ2V0T3JDcmVhdGVTcHJpdGUoaywgJ3BhdGhvZ2VuJywgMTMpO1xuICAgICAgc3Auc2V0UG9zaXRpb24oY2VsbFAueCArIHAueCwgY2VsbFAueSArIHAueSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDUwLCA1MClcbiAgICAgICAgLnNldFJvdGF0aW9uKHAuYW5nbGUpO1xuICAgIH1cblxuICAgIC8vIDIuIFJlbmRlciBBbnQgQ29sb255XG4gICAgY29uc3QgYW50UCA9IFBBTkVMUy5hbnQ7XG4gICAgY29uc3QgZ2FyZGVuU2NhbGUgPSAwLjggKyAodGhpcy5zaW0uZnVuZ3VzTm91cmlzaG1lbnQgLyAxMDApICogMC4zMjtcbiAgICB0aGlzLmZ1bmd1c1Nwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKGFudFAueCArIDQwMCwgYW50UC55ICsgMjI1KVxuICAgICAgLnNldERpc3BsYXlTaXplKDExOCAqIGdhcmRlblNjYWxlLCAxMTggKiBnYXJkZW5TY2FsZSk7XG5cbiAgICAvLyBEcmF3IGFsY292ZXMgKExlYWYgc3VwcGx5IHJpbmdzICYgV2FzdGUgdG94aW4gbW91bmRzKVxuICAgIGZvciAoY29uc3QgYWxjIG9mIHRoaXMuc2ltLmFsY292ZXMpIHtcbiAgICAgIGNvbnN0IGF4ID0gYW50UC54ICsgYWxjLng7XG4gICAgICBjb25zdCBheSA9IGFudFAueSArIGFsYy55O1xuICAgICAgY29uc3QgZnJhYyA9IGFsYy5hbW91bnQgLyAxMDA7XG4gICAgICBpZiAoYWxjLmtpbmQgPT09ICdsZWFmJykge1xuICAgICAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKDB4MTY0YTM3LCAwLjcyKTtcbiAgICAgICAgdGhpcy5nZnhCYWNrLmZpbGxDaXJjbGUoYXgsIGF5LCAzNik7XG4gICAgICAgIHRoaXMuZ2Z4QmFjay5maWxsU3R5bGUoMHgzNGU4OWUsIDAuODUpO1xuICAgICAgICB0aGlzLmdmeEJhY2suZmlsbENpcmNsZShheCwgYXksIDEwICsgZnJhYyAqIDIyKTtcbiAgICAgICAgdGhpcy5nZnhCYWNrLmxpbmVTdHlsZSgzLCAweDYzZjViOCwgMC45KTtcbiAgICAgICAgdGhpcy5nZnhCYWNrLnN0cm9rZUNpcmNsZShheCwgYXksIDM2KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZ2Z4QmFjay5maWxsU3R5bGUoMHgzNjE0MjgsIDAuNzYpO1xuICAgICAgICB0aGlzLmdmeEJhY2suZmlsbENpcmNsZShheCwgYXksIDM2KTtcbiAgICAgICAgY29uc3Qgd0NvbG9yID0gZnJhYyA+IDAuNTUgPyAweGZmNTY3OCA6IDB4ZDk0NmVmO1xuICAgICAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKHdDb2xvciwgMC44OCk7XG4gICAgICAgIHRoaXMuZ2Z4QmFjay5maWxsQ2lyY2xlKGF4LCBheSwgOCArIGZyYWMgKiAyNik7XG4gICAgICAgIHRoaXMuZ2Z4QmFjay5saW5lU3R5bGUoMywgZnJhYyA+IDAuNTUgPyAweGZmYjg0ZCA6IDB4ZjBhYmZjLCAwLjkpO1xuICAgICAgICB0aGlzLmdmeEJhY2suc3Ryb2tlQ2lyY2xlKGF4LCBheSwgMzYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLnNpbS5hbnRzKSB7XG4gICAgICBjb25zdCBrID0gYGFudF8ke2EuaWR9YDtcbiAgICAgIGFjdGl2ZUtleXMuYWRkKGspO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmdldE9yQ3JlYXRlU3ByaXRlKGssICdhbnRfd29ya2VyJywgMTIpO1xuICAgICAgc3Auc2V0UG9zaXRpb24oYW50UC54ICsgYS54LCBhbnRQLnkgKyBhLnkpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSgzNCwgMzQpXG4gICAgICAgIC5zZXRSb3RhdGlvbihhLmFuZ2xlKTtcbiAgICB9XG5cbiAgICAvLyAzLiBSZW5kZXIgRm9yZXN0IE15Y29ycmhpemFsIE5ldHdvcmtcbiAgICBjb25zdCBmb3Jlc3RQID0gUEFORUxTLmZvcmVzdDtcbiAgICAvLyBEcmF3IGdsb3dpbmcgdW5kZXJncm91bmQgZnVuZ2FsIHRocmVhZHNcbiAgICBmb3IgKGNvbnN0IGxpbmsgb2YgdGhpcy5zaW0ubGlua3MpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnNpbS50cmVlc1tsaW5rLmZyb21dO1xuICAgICAgY29uc3QgYiA9IHRoaXMuc2ltLnRyZWVzW2xpbmsudG9dO1xuICAgICAgY29uc3QgYXZnTiA9IChhLm51dHJpZW50ICsgYi5udXRyaWVudCkgLyAyMDA7XG4gICAgICBjb25zdCBsaW5lQ29sb3IgPSBhdmdOID4gMC41NSA/IDB4MzRlODllIDogYXZnTiA+IDAuMzUgPyAweGZmYjg0ZCA6IDB4ZmY1Njc4O1xuICAgICAgdGhpcy5nZnhCYWNrLmxpbmVTdHlsZSg1LCBsaW5lQ29sb3IsIDAuMjIgKyBhdmdOICogMC4zMik7XG4gICAgICB0aGlzLmdmeEJhY2subGluZUJldHdlZW4oZm9yZXN0UC54ICsgYS54LCBmb3Jlc3RQLnkgKyBhLnksIGZvcmVzdFAueCArIGIueCwgZm9yZXN0UC55ICsgYi55KTtcbiAgICAgIHRoaXMuZ2Z4QmFjay5saW5lU3R5bGUoMiwgMHg3ZWY5ZmYsIDAuNDUpO1xuICAgICAgdGhpcy5nZnhCYWNrLmxpbmVCZXR3ZWVuKGZvcmVzdFAueCArIGEueCwgZm9yZXN0UC55ICsgYS55LCBmb3Jlc3RQLnggKyBiLngsIGZvcmVzdFAueSArIGIueSk7XG4gICAgfVxuXG4gICAgLy8gQ2VudHJhbCBteWNvcnJoaXphbCBodWIgbm9kZVxuICAgIHRoaXMuZ2Z4QmFjay5maWxsU3R5bGUoMHgwYjJhMzgsIDAuODgpO1xuICAgIHRoaXMuZ2Z4QmFjay5maWxsQ2lyY2xlKGZvcmVzdFAueCArIDQwMCwgZm9yZXN0UC55ICsgMjI1LCAyMik7XG4gICAgdGhpcy5nZnhCYWNrLmxpbmVTdHlsZSgzLCAweDM4ZThmZiwgMC44NSk7XG4gICAgdGhpcy5nZnhCYWNrLnN0cm9rZUNpcmNsZShmb3Jlc3RQLnggKyA0MDAsIGZvcmVzdFAueSArIDIyNSwgMjIgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNCkgKiAyLjUpO1xuXG4gICAgLy8gVHJhdmVsaW5nIGdsb3dpbmcgbnV0cmllbnQgcHVsc2VzXG4gICAgZm9yIChjb25zdCBwdWxzZSBvZiB0aGlzLnNpbS5wdWxzZXMpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnNpbS50cmVlc1twdWxzZS5mcm9tSWRdO1xuICAgICAgY29uc3QgYiA9IHRoaXMuc2ltLnRyZWVzW3B1bHNlLnRvSWRdO1xuICAgICAgY29uc3QgcHggPSBmb3Jlc3RQLnggKyBhLnggKyAoYi54IC0gYS54KSAqIHB1bHNlLnQ7XG4gICAgICBjb25zdCBweSA9IGZvcmVzdFAueSArIGEueSArIChiLnkgLSBhLnkpICogcHVsc2UudDtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbFN0eWxlKDB4MzhlOGZmLCAwLjk1KTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbENpcmNsZShweCwgcHksIDkpO1xuICAgICAgdGhpcy5nZnhGcm9udC5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOSk7XG4gICAgICB0aGlzLmdmeEZyb250LmZpbGxDaXJjbGUocHgsIHB5LCA0KTtcbiAgICB9XG5cbiAgICAvLyBUcmVlcyArIG51dHJpZW50IGhhbG8gcmluZ3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2ltLnRyZWVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB0ciA9IHRoaXMuc2ltLnRyZWVzW2ldO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnRyZWVTcHJpdGVzW2ldO1xuICAgICAgY29uc3QgdHggPSBmb3Jlc3RQLnggKyB0ci54O1xuICAgICAgY29uc3QgdHkgPSBmb3Jlc3RQLnkgKyB0ci55O1xuICAgICAgY29uc3Qgc2NhbGUgPSAwLjc4ICsgKHRyLm51dHJpZW50IC8gMTAwKSAqIDAuMjg7XG4gICAgICBzcC5zZXRQb3NpdGlvbih0eCwgdHkpLnNldERpc3BsYXlTaXplKDk2ICogc2NhbGUsIDk2ICogc2NhbGUpO1xuICAgICAgaWYgKHRyLm51dHJpZW50IDwgNDIpIHtcbiAgICAgICAgc3Auc2V0VGludCgweGZmOWU3ZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcC5jbGVhclRpbnQoKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHJpbmdDb2xvciA9IHRyLmlzRG9ub3IgPyAweGZmZDE2NiA6IHRyLm51dHJpZW50ID49IDUwID8gMHgzNGU4OWUgOiAweGZmNTY3ODtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQubGluZVN0eWxlKDQsIHJpbmdDb2xvciwgMC44OCk7XG4gICAgICB0aGlzLmdmeEZyb250LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5nZnhGcm9udC5hcmMoXG4gICAgICAgIHR4LFxuICAgICAgICB0eSxcbiAgICAgICAgNDQsXG4gICAgICAgIC1NYXRoLlBJIC8gMixcbiAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiAodHIubnV0cmllbnQgLyAxMDApLFxuICAgICAgICBmYWxzZVxuICAgICAgKTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDQuIFJlbmRlciBFYXJ0aCdzIENsaW1hdGUgRW5naW5lXG4gICAgY29uc3QgZWFydGhQID0gUEFORUxTLmVhcnRoO1xuICAgIGNvbnN0IGV4ID0gZWFydGhQLnggKyA0MDA7XG4gICAgY29uc3QgZXkgPSBlYXJ0aFAueSArIDIyNTtcbiAgICAvLyBBdG1vc3BoZXJpYyBhbGJlZG8gLyB0aGVybWFsIGhhbG9cbiAgICBjb25zdCBoYWxvQ29sb3IgPSB0aGlzLnNpbS50ZW1wQW5vbWFseSA8IDAuOSA/IDB4MzhlOGZmIDogdGhpcy5zaW0udGVtcEFub21hbHkgPCAxLjcgPyAweGZmYjg0ZCA6IDB4ZmY1Njc4O1xuICAgIHRoaXMuZ2Z4QmFjay5saW5lU3R5bGUoNSwgaGFsb0NvbG9yLCAwLjY1KTtcbiAgICB0aGlzLmdmeEJhY2suc3Ryb2tlQ2lyY2xlKGV4LCBleSwgMTQ2KTtcbiAgICB0aGlzLmdmeEJhY2subGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjIyKTtcbiAgICB0aGlzLmdmeEJhY2suc3Ryb2tlQ2lyY2xlKGV4LCBleSwgMTYyKTtcblxuICAgIC8vIENhcmJvbiBwbHVtZXNcbiAgICBmb3IgKGNvbnN0IHBsIG9mIHRoaXMuc2ltLnBsdW1lcykge1xuICAgICAgY29uc3QgcHggPSBlYXJ0aFAueCArIHBsLng7XG4gICAgICBjb25zdCBweSA9IGVhcnRoUC55ICsgcGwueTtcbiAgICAgIGNvbnN0IHIgPSAxNiArIHBsLmludGVuc2l0eSAqIDE2ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDYgKyBwbC5pZCkgKiAzO1xuICAgICAgdGhpcy5nZnhGcm9udC5maWxsU3R5bGUoMHhmZjU2NzgsIDAuMzUpO1xuICAgICAgdGhpcy5nZnhGcm9udC5maWxsQ2lyY2xlKHB4LCBweSwgciAqIDEuMzUpO1xuICAgICAgdGhpcy5nZnhGcm9udC5maWxsU3R5bGUoMHhmZjhjNDIsIDAuODUpO1xuICAgICAgdGhpcy5nZnhGcm9udC5maWxsQ2lyY2xlKHB4LCBweSwgciAqIDAuNzIpO1xuICAgICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMi41LCAweGZmZDE2NiwgMC45NSk7XG4gICAgICB0aGlzLmdmeEZyb250LnN0cm9rZUNpcmNsZShweCwgcHksIHIpO1xuICAgIH1cblxuICAgIC8vIE9yYml0aW5nIGNsb3VkIHN5c3RlbXNcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5zaW0uY2xvdWRzKSB7XG4gICAgICBjb25zdCBrID0gYGNsZF8ke2MuaWR9YDtcbiAgICAgIGFjdGl2ZUtleXMuYWRkKGspO1xuICAgICAgY29uc3QgY3ggPSBleCArIE1hdGguY29zKGMuYW5nbGUpICogYy5vcmJpdFJhZGl1cztcbiAgICAgIGNvbnN0IGN5ID0gZXkgKyBNYXRoLnNpbihjLmFuZ2xlKSAqIGMub3JiaXRSYWRpdXM7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuZ2V0T3JDcmVhdGVTcHJpdGUoaywgJ2Nsb3VkX3N5c3RlbScsIDE0KTtcbiAgICAgIGNvbnN0IGJvb3N0U2NhbGUgPSBjLmJvb3N0VGltZXIgPiAwID8gMS4yIDogMS4wO1xuICAgICAgc3Auc2V0UG9zaXRpb24oY3gsIGN5KS5zZXREaXNwbGF5U2l6ZSg3OCAqIGJvb3N0U2NhbGUsIDY0ICogYm9vc3RTY2FsZSk7XG4gICAgICBpZiAoYy5ib29zdFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZSgzLCAweDM4ZThmZiwgMC44NSk7XG4gICAgICAgIHRoaXMuZ2Z4RnJvbnQuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgNDIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENsZWFudXAgZGVzcGF3bmVkIHNwcml0ZXNcbiAgICBmb3IgKGNvbnN0IFtrLCBzcF0gb2YgdGhpcy5zcHJpdGVNYXAuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUtleXMuaGFzKGspKSB7XG4gICAgICAgIHNwLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zcHJpdGVNYXAuZGVsZXRlKGspO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBhbmVsIGZyYW1lcyArIHN0YXR1cyByZWFkb3V0c1xuICAgIGZvciAoY29uc3QgaWQgb2YgU0NBTEVfT1JERVIpIHtcbiAgICAgIGNvbnN0IHAgPSBQQU5FTFNbaWRdO1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLnNpbS5zY2FsZXNbaWRdO1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5wYW5lbFZpc3VhbHNbaWRdO1xuICAgICAgY29uc3QgaCA9IE1hdGgucm91bmQoc3QuaGVhbHRoKTtcbiAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFRleHQoYCR7aH0lYCk7XG4gICAgICB2aXMuc3RhdHVzVGV4dC5zZXRDb2xvcihoID49IDcwID8gJyMzNGU4OWUnIDogaCA+PSA0MCA/ICcjZmZiODRkJyA6ICcjZmY1Njc4Jyk7XG4gICAgICB2aXMuem9vbUJhZGdlLnNldFRleHQodGhpcy52aWV3ID09PSBpZCA/ICdbR1JJRF0nIDogJ1taT09NXScpO1xuXG4gICAgICBjb25zdCBpc0dyYWNlVGFyZ2V0ID0gdGhpcy5zaW0uZ3JhY2VBY3RpdmUgJiYgdGhpcy5zaW0uZ3JhY2VTY2FsZSA9PT0gaWQ7XG4gICAgICBjb25zdCBib3JkZXJDb2xvciA9IGlzR3JhY2VUYXJnZXRcbiAgICAgICAgPyAweGZmNTY3OFxuICAgICAgICA6IHRoaXMuc2ltLnN5bmVyZ3lBY3RpdmVcbiAgICAgICAgPyAweDM0ZTg5ZVxuICAgICAgICA6IGggPD0gMzBcbiAgICAgICAgPyAweGZmNTY3OFxuICAgICAgICA6IHAuYWNjZW50SGV4O1xuICAgICAgY29uc3QgdGhpY2tuZXNzID0gaXNHcmFjZVRhcmdldCB8fCB0aGlzLnZpZXcgPT09IGlkID8gNSA6IDM7XG4gICAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZSh0aGlja25lc3MsIGJvcmRlckNvbG9yLCBpc0dyYWNlVGFyZ2V0ID8gMC45OCA6IDAuODIpO1xuICAgICAgdGhpcy5nZnhGcm9udC5zdHJva2VSZWN0KHAueCwgcC55LCBwLncsIHAuaCk7XG4gICAgfVxuXG4gICAgLy8gQnVyc3QgVkZYIHJpbmdzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuc2ltLmJ1cnN0cykge1xuICAgICAgY29uc3QgcCA9IFBBTkVMU1tiLnNjYWxlXTtcbiAgICAgIGNvbnN0IHByb2cgPSBiLmFnZSAvIGIubWF4QWdlO1xuICAgICAgY29uc3QgciA9IDEwICsgcHJvZyAqIGIubWF4UmFkaXVzO1xuICAgICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoNCAqICgxIC0gcHJvZyksIGIuY29sb3IsIDEgLSBwcm9nKTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQuc3Ryb2tlQ2lyY2xlKHAueCArIGIueCwgcC55ICsgYi55LCByKTtcbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyBmZWVkYmFjayB0ZXh0XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnBvcFRleHRQb29sLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLnBvcFRleHRQb29sW2ldO1xuICAgICAgY29uc3QgcG9wID0gdGhpcy5zaW0ucG9wc1tpXTtcbiAgICAgIGlmIChwb3ApIHtcbiAgICAgICAgY29uc3QgcCA9IFBBTkVMU1twb3Auc2NhbGVdO1xuICAgICAgICB0eHRcbiAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAgIC5zZXRQb3NpdGlvbihwLnggKyBwb3AueCwgcC55ICsgcG9wLnkpXG4gICAgICAgICAgLnNldFRleHQocG9wLnRleHQpXG4gICAgICAgICAgLnNldENvbG9yKHBvcC5jb2xvcilcbiAgICAgICAgICAuc2V0QWxwaGEoMSAtIHBvcC5hZ2UgLyBwb3AubWF4QWdlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHR4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb3VwbGluZ0NvbmR1aXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gV09STERfVyAvIDI7XG4gICAgY29uc3QgY3kgPSBXT1JMRF9IIC8gMjtcblxuICAgIGNvbnN0IHBhaXJzOiBBcnJheTxbU2NhbGVJZCwgU2NhbGVJZCwgbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICBbJ2NlbGwnLCAnYW50JywgUEFORUxTLmNlbGwueCArIFBBTkVMX1csIFBBTkVMUy5jZWxsLnkgKyAyMjUsIFBBTkVMUy5hbnQueCwgUEFORUxTLmFudC55ICsgMjI1XSxcbiAgICAgIFsnYW50JywgJ2ZvcmVzdCcsIFBBTkVMUy5hbnQueCArIDIyMCwgUEFORUxTLmFudC55ICsgUEFORUxfSCwgUEFORUxTLmZvcmVzdC54ICsgNTgwLCBQQU5FTFMuZm9yZXN0LnldLFxuICAgICAgWydmb3Jlc3QnLCAnZWFydGgnLCBQQU5FTFMuZm9yZXN0LnggKyBQQU5FTF9XLCBQQU5FTFMuZm9yZXN0LnkgKyAyMjUsIFBBTkVMUy5lYXJ0aC54LCBQQU5FTFMuZWFydGgueSArIDIyNV0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgW2Zyb21JZCwgLCB4MSwgeTEsIHgyLCB5Ml0gb2YgcGFpcnMpIHtcbiAgICAgIGNvbnN0IHN0cmFpbiA9IHRoaXMuc2ltLnNjYWxlc1tmcm9tSWRdLnN0cmVzcztcbiAgICAgIGNvbnN0IHN0cmFpbmVkID0gc3RyYWluID4gMzU7XG4gICAgICBjb25zdCBjb2xvciA9IHN0cmFpbmVkID8gMHhmZjU2NzggOiB0aGlzLnNpbS5zeW5lcmd5QWN0aXZlID8gMHgzNGU4OWUgOiAweDM4ZThmZjtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQubGluZVN0eWxlKDYsIGNvbG9yLCAwLjM1KTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICAgICAgLy8gQW5pbWF0ZWQgdHJhdmVsaW5nIHBhY2tldCBhbG9uZyB0aGUgY29uZHVpdFxuICAgICAgY29uc3QgdCA9ICh0aGlzLmFuaW1UaW1lICogKHN0cmFpbmVkID8gMS40IDogMC43NSkpICUgMTtcbiAgICAgIGNvbnN0IHB4ID0geDEgKyAoeDIgLSB4MSkgKiB0O1xuICAgICAgY29uc3QgcHkgPSB5MSArICh5MiAtIHkxKSAqIHQ7XG4gICAgICB0aGlzLmdmeEZyb250LmZpbGxTdHlsZShjb2xvciwgMC45NSk7XG4gICAgICB0aGlzLmdmeEZyb250LmZpbGxDaXJjbGUocHgsIHB5LCA2KTtcbiAgICB9XG5cbiAgICAvLyBDZW50cmFsIGNvdXBsaW5nIGh1YiBkaWFtb25kXG4gICAgY29uc3QgaHViQ29sb3IgPSB0aGlzLnNpbS5zeW5lcmd5QWN0aXZlID8gMHgzNGU4OWUgOiB0aGlzLnNpbS5ncmFjZUFjdGl2ZSA/IDB4ZmY1Njc4IDogMHgzOGU4ZmY7XG4gICAgdGhpcy5nZnhGcm9udC5maWxsU3R5bGUoMHgwOTFhMzAsIDEpO1xuICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbENpcmNsZShjeCwgY3ksIDE2KTtcbiAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZSgzLCBodWJDb2xvciwgMC45NSk7XG4gICAgdGhpcy5nZnhGcm9udC5zdHJva2VDaXJjbGUoY3gsIGN5LCAxNik7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEFudEFsY292ZSxcbiAgQW50V29ya2VyLFxuICBCdXJzdEZ4LFxuICBDYXJib25QbHVtZSxcbiAgQ2xvdWRTeXN0ZW0sXG4gIEZlZWRiYWNrUG9wLFxuICBGb3Jlc3RUcmVlLFxuICBHYW1lTW9kZSxcbiAgTWFjcm9waGFnZSxcbiAgTXljb0xpbmssXG4gIE51dHJpZW50UHVsc2UsXG4gIFBhbmVsUmVjdCxcbiAgUGF0aG9nZW4sXG4gIFNjYWxlSWQsXG4gIFNjYWxlU3RhdHVzLFxuICBTY3JlZW5TdGF0ZSxcbiAgU2ltRXZlbnQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBBTkVMX1cgPSA4MDA7XG5leHBvcnQgY29uc3QgUEFORUxfSCA9IDQ1MDtcbmV4cG9ydCBjb25zdCBQQU5FTF9HQVAgPSAzNjtcbmV4cG9ydCBjb25zdCBQQU5FTF9QQUQgPSAyNDtcbmV4cG9ydCBjb25zdCBXT1JMRF9XID0gUEFORUxfUEFEICogMiArIFBBTkVMX1cgKiAyICsgUEFORUxfR0FQOyAvLyAxNjg0XG5leHBvcnQgY29uc3QgV09STERfSCA9IFBBTkVMX1BBRCAqIDIgKyBQQU5FTF9IICogMiArIFBBTkVMX0dBUDsgLy8gOTg0XG5cbmV4cG9ydCBjb25zdCBQQU5FTFM6IFJlY29yZDxTY2FsZUlkLCBQYW5lbFJlY3Q+ID0ge1xuICBjZWxsOiB7XG4gICAgaWQ6ICdjZWxsJyxcbiAgICB4OiBQQU5FTF9QQUQsXG4gICAgeTogUEFORUxfUEFELFxuICAgIHc6IFBBTkVMX1csXG4gICAgaDogUEFORUxfSCxcbiAgICBsYWJlbDogJzEuIEhPU1QgQ0VMTCcsXG4gICAgbWFnbml0dWRlOiAnMTBcdTIwN0JcdTIwNzYgbSBcdTIwMjIgTUlDUk9OJyxcbiAgICBhY2NlbnRIZXg6IDB4MzhlOGZmLFxuICAgIGFjY2VudENzczogJyMzOGU4ZmYnLFxuICB9LFxuICBhbnQ6IHtcbiAgICBpZDogJ2FudCcsXG4gICAgeDogUEFORUxfUEFEICsgUEFORUxfVyArIFBBTkVMX0dBUCxcbiAgICB5OiBQQU5FTF9QQUQsXG4gICAgdzogUEFORUxfVyxcbiAgICBoOiBQQU5FTF9ILFxuICAgIGxhYmVsOiAnMi4gQU5UIENPTE9OWScsXG4gICAgbWFnbml0dWRlOiAnMTBcdTIwN0JcdTAwQjIgbSBcdTIwMjIgQ09MT05ZJyxcbiAgICBhY2NlbnRIZXg6IDB4ZmZiODRkLFxuICAgIGFjY2VudENzczogJyNmZmI4NGQnLFxuICB9LFxuICBmb3Jlc3Q6IHtcbiAgICBpZDogJ2ZvcmVzdCcsXG4gICAgeDogUEFORUxfUEFELFxuICAgIHk6IFBBTkVMX1BBRCArIFBBTkVMX0ggKyBQQU5FTF9HQVAsXG4gICAgdzogUEFORUxfVyxcbiAgICBoOiBQQU5FTF9ILFxuICAgIGxhYmVsOiAnMy4gRk9SRVNUIFdFQicsXG4gICAgbWFnbml0dWRlOiAnMTBcdTAwQjIgbSBcdTIwMjIgRUNPU1lTVEVNJyxcbiAgICBhY2NlbnRIZXg6IDB4MzRlODllLFxuICAgIGFjY2VudENzczogJyMzNGU4OWUnLFxuICB9LFxuICBlYXJ0aDoge1xuICAgIGlkOiAnZWFydGgnLFxuICAgIHg6IFBBTkVMX1BBRCArIFBBTkVMX1cgKyBQQU5FTF9HQVAsXG4gICAgeTogUEFORUxfUEFEICsgUEFORUxfSCArIFBBTkVMX0dBUCxcbiAgICB3OiBQQU5FTF9XLFxuICAgIGg6IFBBTkVMX0gsXG4gICAgbGFiZWw6ICc0LiBDTElNQVRFIEVOR0lORScsXG4gICAgbWFnbml0dWRlOiAnMTBcdTIwNzcgbSBcdTIwMjIgQklPU1BIRVJFJyxcbiAgICBhY2NlbnRIZXg6IDB4YTc3YmZmLFxuICAgIGFjY2VudENzczogJyNhNzdiZmYnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNDQUxFX09SREVSOiBTY2FsZUlkW10gPSBbJ2NlbGwnLCAnYW50JywgJ2ZvcmVzdCcsICdlYXJ0aCddO1xuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIGxvOiBudW1iZXIsIGhpOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobG8sIE1hdGgubWluKGhpLCB2KSk7XG59XG5cbmV4cG9ydCBjbGFzcyBCaW9zcGhlcmVTaW0ge1xuICBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgbW9kZTogR2FtZU1vZGUgPSAnYmlvc3BoZXJlJztcbiAgcGF1c2VkID0gZmFsc2U7XG4gIGVsYXBzZWQgPSAwO1xuICBzY29yZSA9IDA7XG4gIHN5bmVyZ3lBY3RpdmUgPSBmYWxzZTtcbiAgY29sbGFwc2VSZWFzb24gPSAnJztcblxuICAvLyBHcmFjZSBXaW5kb3cgc3RhdGVcbiAgZ3JhY2VBY3RpdmUgPSBmYWxzZTtcbiAgZ3JhY2VTY2FsZTogU2NhbGVJZCB8IG51bGwgPSBudWxsO1xuICBncmFjZVJlbWFpbmluZyA9IDA7XG4gIGdyYWNlQ29vbGRvd24gPSAwO1xuXG4gIHNjYWxlczogUmVjb3JkPFNjYWxlSWQsIFNjYWxlU3RhdHVzPiA9IHtcbiAgICBjZWxsOiB7IGhlYWx0aDogOTIsIHN0cmVzczogOCwgc3RyYWluSW46IDAgfSxcbiAgICBhbnQ6IHsgaGVhbHRoOiA5Miwgc3RyZXNzOiA4LCBzdHJhaW5JbjogMCB9LFxuICAgIGZvcmVzdDogeyBoZWFsdGg6IDkyLCBzdHJlc3M6IDgsIHN0cmFpbkluOiAwIH0sXG4gICAgZWFydGg6IHsgaGVhbHRoOiA5Miwgc3RyZXNzOiA4LCBzdHJhaW5JbjogMCB9LFxuICB9O1xuXG4gIC8vIFNjYWxlIDE6IEhvc3QgQ2VsbFxuICBtYWNyb3BoYWdlczogTWFjcm9waGFnZVtdID0gW107XG4gIHBhdGhvZ2VuczogUGF0aG9nZW5bXSA9IFtdO1xuICBwcml2YXRlIGNlbGxTcGF3blRpbWVyID0gMS40O1xuXG4gIC8vIFNjYWxlIDI6IEFudCBDb2xvbnlcbiAgYWxjb3ZlczogQW50QWxjb3ZlW10gPSBbXTtcbiAgYW50czogQW50V29ya2VyW10gPSBbXTtcbiAgZnVuZ3VzTm91cmlzaG1lbnQgPSA4MjtcbiAgcHJpdmF0ZSBhbnRQdWxzZVRpbWVyID0gMDtcblxuICAvLyBTY2FsZSAzOiBGb3Jlc3QgTXljb3JyaGl6YWwgTmV0d29ya1xuICB0cmVlczogRm9yZXN0VHJlZVtdID0gW107XG4gIGxpbmtzOiBNeWNvTGlua1tdID0gW107XG4gIHB1bHNlczogTnV0cmllbnRQdWxzZVtdID0gW107XG4gIHNvaWxDb25kdWN0aXZpdHkgPSAwLjcyO1xuICBwcml2YXRlIGZvcmVzdFNoaWZ0VGltZXIgPSA0LjA7XG5cbiAgLy8gU2NhbGUgNDogRWFydGggQ2xpbWF0ZSBFbmdpbmVcbiAgY2xvdWRzOiBDbG91ZFN5c3RlbVtdID0gW107XG4gIHBsdW1lczogQ2FyYm9uUGx1bWVbXSA9IFtdO1xuICBhbGJlZG8gPSA2MjsgLy8gMC4uMTAwXG4gIHRlbXBBbm9tYWx5ID0gMC4yOyAvLyBcdTAwQjBDICgwIGlzIGlkZWFsLCA+Mi41IGlzIHNldmVyZSlcbiAgcHJpdmF0ZSBwbHVtZVNwYXduVGltZXIgPSAyLjY7XG5cbiAgLy8gU2hhcmVkIFZGWFxuICBwb3BzOiBGZWVkYmFja1BvcFtdID0gW107XG4gIGJ1cnN0czogQnVyc3RGeFtdID0gW107XG4gIHBlbmRpbmdFdmVudHM6IFNpbUV2ZW50W10gPSBbXTtcblxuICBwcml2YXRlIG5leHRJZCA9IDE7XG4gIHByaXZhdGUgcm5nU3RhdGUgPSAxMzM3NDI7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5yZXNldCgnYmlvc3BoZXJlJywgJ3RpdGxlJyk7XG4gIH1cblxuICBwcml2YXRlIHJhbmQoKTogbnVtYmVyIHtcbiAgICAvLyBEZXRlcm1pbmlzdGljIExDRyBmb3IgcmVwcm9kdWNpYmxlIHNpbShzZWNvbmRzKVxuICAgIHRoaXMucm5nU3RhdGUgPSAodGhpcy5ybmdTdGF0ZSAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gdGhpcy5ybmdTdGF0ZSAvIDB4MTAwMDAwMDAwO1xuICB9XG5cbiAgcmVzZXQobW9kZTogR2FtZU1vZGUsIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAncGxheWluZycpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSBtb2RlO1xuICAgIHRoaXMuc2NyZWVuID0gc2NyZWVuO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN5bmVyZ3lBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmNvbGxhcHNlUmVhc29uID0gJyc7XG4gICAgdGhpcy5ncmFjZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZ3JhY2VTY2FsZSA9IG51bGw7XG4gICAgdGhpcy5ncmFjZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5ncmFjZUNvb2xkb3duID0gMDtcbiAgICB0aGlzLm5leHRJZCA9IDE7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IG1vZGUgPT09ICdwZXRyaScgPyAyMDI2MDcgOiAxMzM3NDI7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgU0NBTEVfT1JERVIpIHtcbiAgICAgIHRoaXMuc2NhbGVzW3NdID0geyBoZWFsdGg6IDkwLCBzdHJlc3M6IDEwLCBzdHJhaW5JbjogMCB9O1xuICAgIH1cblxuICAgIC8vIDEuIENlbGwgc2V0dXBcbiAgICB0aGlzLm1hY3JvcGhhZ2VzID0gW1xuICAgICAgeyBpZDogdGhpcy5uZXh0SWQrKywgeDogMzEwLCB5OiAxOTUsIHRhcmdldFg6IDMxMCwgdGFyZ2V0WTogMTk1LCB2eDogMCwgdnk6IDAsIGNvb2xkb3duOiAwLCBwdWxzZVBoYXNlOiAwIH0sXG4gICAgICB7IGlkOiB0aGlzLm5leHRJZCsrLCB4OiA0OTUsIHk6IDIxMCwgdGFyZ2V0WDogNDk1LCB0YXJnZXRZOiAyMTAsIHZ4OiAwLCB2eTogMCwgY29vbGRvd246IDAsIHB1bHNlUGhhc2U6IDIuMSB9LFxuICAgICAgeyBpZDogdGhpcy5uZXh0SWQrKywgeDogNDAwLCB5OiAzMTUsIHRhcmdldFg6IDQwMCwgdGFyZ2V0WTogMzE1LCB2eDogMCwgdnk6IDAsIGNvb2xkb3duOiAwLCBwdWxzZVBoYXNlOiA0LjIgfSxcbiAgICBdO1xuICAgIHRoaXMucGF0aG9nZW5zID0gW107XG4gICAgdGhpcy5jZWxsU3Bhd25UaW1lciA9IDEuMTtcbiAgICB0aGlzLnNwYXduUGF0aG9nZW4oKTtcbiAgICB0aGlzLnNwYXduUGF0aG9nZW4oKTtcblxuICAgIC8vIDIuIEFudCBDb2xvbnkgc2V0dXBcbiAgICB0aGlzLmFsY292ZXMgPSBbXG4gICAgICB7IGlkOiAwLCBraW5kOiAnbGVhZicsIHg6IDE0OCwgeTogMTEyLCBhbW91bnQ6IDc1IH0sXG4gICAgICB7IGlkOiAxLCBraW5kOiAnbGVhZicsIHg6IDY1MiwgeTogMTEyLCBhbW91bnQ6IDc1IH0sXG4gICAgICB7IGlkOiAyLCBraW5kOiAnd2FzdGUnLCB4OiAxNDgsIHk6IDM0MiwgYW1vdW50OiAxOCB9LFxuICAgICAgeyBpZDogMywga2luZDogJ3dhc3RlJywgeDogNjUyLCB5OiAzNDIsIGFtb3VudDogMTQgfSxcbiAgICBdO1xuICAgIHRoaXMuYW50cyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICBjb25zdCByb2xlID0gaSA8IDUgPyAnZm9yYWdlcicgOiAnY2xlYW5lcic7XG4gICAgICBjb25zdCBhbGNvdmVJZCA9IHJvbGUgPT09ICdmb3JhZ2VyJyA/IChpICUgMikgOiAoMiArIChpICUgMikpO1xuICAgICAgdGhpcy5hbnRzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgICAgeDogNDAwLFxuICAgICAgICB5OiAyMjUsXG4gICAgICAgIHJvbGUsXG4gICAgICAgIGFsY292ZUlkLFxuICAgICAgICBjYXJyeWluZzogaSAlIDIgPT09IDAsXG4gICAgICAgIHByb2dyZXNzOiAoaSAqIDAuMTcpICUgMSxcbiAgICAgICAgZ29pbmdPdXQ6IGkgJSAyID09PSAxLFxuICAgICAgICBzcGVlZDogMC4yNCArIChpICUgMykgKiAwLjA0LFxuICAgICAgICBhbmdsZTogMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLmZ1bmd1c05vdXJpc2htZW50ID0gODI7XG4gICAgdGhpcy5hbnRQdWxzZVRpbWVyID0gMDtcblxuICAgIC8vIDMuIEZvcmVzdCBzZXR1cFxuICAgIHRoaXMudHJlZXMgPSBbXG4gICAgICB7IGlkOiAwLCB4OiAxNTUsIHk6IDExOCwgbnV0cmllbnQ6IDg4LCBpc0Rvbm9yOiB0cnVlLCByYWRpdXM6IDQ0IH0sXG4gICAgICB7IGlkOiAxLCB4OiA0MDAsIHk6IDkyLCBudXRyaWVudDogNzIsIGlzRG9ub3I6IGZhbHNlLCByYWRpdXM6IDQyIH0sXG4gICAgICB7IGlkOiAyLCB4OiA2NDUsIHk6IDEyMiwgbnV0cmllbnQ6IDkwLCBpc0Rvbm9yOiB0cnVlLCByYWRpdXM6IDQ0IH0sXG4gICAgICB7IGlkOiAzLCB4OiAxNzAsIHk6IDMzNiwgbnV0cmllbnQ6IDY2LCBpc0Rvbm9yOiBmYWxzZSwgcmFkaXVzOiA0MiB9LFxuICAgICAgeyBpZDogNCwgeDogNDA1LCB5OiAzNTYsIG51dHJpZW50OiA4NiwgaXNEb25vcjogdHJ1ZSwgcmFkaXVzOiA0NCB9LFxuICAgICAgeyBpZDogNSwgeDogNjM1LCB5OiAzMzIsIG51dHJpZW50OiA2NCwgaXNEb25vcjogZmFsc2UsIHJhZGl1czogNDIgfSxcbiAgICBdO1xuICAgIHRoaXMubGlua3MgPSBbXG4gICAgICB7IGZyb206IDAsIHRvOiAxLCBzdHJlbmd0aDogMC44IH0sXG4gICAgICB7IGZyb206IDEsIHRvOiAyLCBzdHJlbmd0aDogMC44IH0sXG4gICAgICB7IGZyb206IDAsIHRvOiAzLCBzdHJlbmd0aDogMC43NSB9LFxuICAgICAgeyBmcm9tOiAyLCB0bzogNSwgc3RyZW5ndGg6IDAuNzUgfSxcbiAgICAgIHsgZnJvbTogMywgdG86IDQsIHN0cmVuZ3RoOiAwLjggfSxcbiAgICAgIHsgZnJvbTogNCwgdG86IDUsIHN0cmVuZ3RoOiAwLjggfSxcbiAgICAgIHsgZnJvbTogMSwgdG86IDQsIHN0cmVuZ3RoOiAwLjY1IH0sXG4gICAgICB7IGZyb206IDAsIHRvOiA0LCBzdHJlbmd0aDogMC41NSB9LFxuICAgICAgeyBmcm9tOiAyLCB0bzogMywgc3RyZW5ndGg6IDAuNTUgfSxcbiAgICBdO1xuICAgIHRoaXMucHVsc2VzID0gW107XG4gICAgdGhpcy5zb2lsQ29uZHVjdGl2aXR5ID0gMC43NDtcbiAgICB0aGlzLmZvcmVzdFNoaWZ0VGltZXIgPSA0LjU7XG5cbiAgICAvLyA0LiBFYXJ0aCBzZXR1cFxuICAgIHRoaXMuY2xvdWRzID0gW1xuICAgICAgeyBpZDogdGhpcy5uZXh0SWQrKywgYW5nbGU6IDAuMywgb3JiaXRSYWRpdXM6IDEyNCwgc3BlZWQ6IDAuMjgsIGNvb2xpbmdQb3dlcjogMSwgYm9vc3RUaW1lcjogMCB9LFxuICAgICAgeyBpZDogdGhpcy5uZXh0SWQrKywgYW5nbGU6IDEuOSwgb3JiaXRSYWRpdXM6IDEzOCwgc3BlZWQ6IDAuMjIsIGNvb2xpbmdQb3dlcjogMSwgYm9vc3RUaW1lcjogMCB9LFxuICAgICAgeyBpZDogdGhpcy5uZXh0SWQrKywgYW5nbGU6IDMuNSwgb3JiaXRSYWRpdXM6IDExOCwgc3BlZWQ6IDAuMzEsIGNvb2xpbmdQb3dlcjogMSwgYm9vc3RUaW1lcjogMCB9LFxuICAgICAgeyBpZDogdGhpcy5uZXh0SWQrKywgYW5nbGU6IDUuMCwgb3JiaXRSYWRpdXM6IDE0Miwgc3BlZWQ6IDAuMjUsIGNvb2xpbmdQb3dlcjogMSwgYm9vc3RUaW1lcjogMCB9LFxuICAgIF07XG4gICAgdGhpcy5wbHVtZXMgPSBbXTtcbiAgICB0aGlzLmFsYmVkbyA9IDY0O1xuICAgIHRoaXMudGVtcEFub21hbHkgPSAwLjI1O1xuICAgIHRoaXMucGx1bWVTcGF3blRpbWVyID0gMi4yO1xuICAgIHRoaXMuc3Bhd25DYXJib25QbHVtZSgpO1xuXG4gICAgdGhpcy5wb3BzID0gW107XG4gICAgdGhpcy5idXJzdHMgPSBbXTtcbiAgICB0aGlzLnBlbmRpbmdFdmVudHMgPSBbXTtcbiAgfVxuXG4gIGNvbnN1bWVFdmVudHMoKTogU2ltRXZlbnRbXSB7XG4gICAgaWYgKHRoaXMucGVuZGluZ0V2ZW50cy5sZW5ndGggPT09IDApIHJldHVybiBbXTtcbiAgICBjb25zdCBvdXQgPSB0aGlzLnBlbmRpbmdFdmVudHM7XG4gICAgdGhpcy5wZW5kaW5nRXZlbnRzID0gW107XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdChldjogU2ltRXZlbnQpOiB2b2lkIHtcbiAgICB0aGlzLnBlbmRpbmdFdmVudHMucHVzaChldik7XG4gIH1cblxuICBwcml2YXRlIGFkZFBvcChzY2FsZTogU2NhbGVJZCwgeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMucG9wcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgc2NhbGUsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICAgIGFnZTogMCxcbiAgICAgIG1heEFnZTogMS4wNSxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5wb3BzLmxlbmd0aCA+IDI0KSB0aGlzLnBvcHMuc2hpZnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkQnVyc3Qoc2NhbGU6IFNjYWxlSWQsIHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBtYXhSYWRpdXMgPSA1Nik6IHZvaWQge1xuICAgIHRoaXMuYnVyc3RzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICBzY2FsZSxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgY29sb3IsXG4gICAgICBhZ2U6IDAsXG4gICAgICBtYXhBZ2U6IDAuNDUsXG4gICAgICBtYXhSYWRpdXMsXG4gICAgfSk7XG4gICAgaWYgKHRoaXMuYnVyc3RzLmxlbmd0aCA+IDI4KSB0aGlzLmJ1cnN0cy5zaGlmdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBhdGhvZ2VuKCk6IHZvaWQge1xuICAgIGNvbnN0IGFuZ2xlID0gdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMjtcbiAgICBjb25zdCByeCA9IDMxNTtcbiAgICBjb25zdCByeSA9IDE4NTtcbiAgICBjb25zdCB4ID0gNDAwICsgTWF0aC5jb3MoYW5nbGUpICogcng7XG4gICAgY29uc3QgeSA9IDIyNSArIE1hdGguc2luKGFuZ2xlKSAqIHJ5O1xuICAgIGNvbnN0IGR4ID0gNDAwIC0geDtcbiAgICBjb25zdCBkeSA9IDIyNSAtIHk7XG4gICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgY29uc3Qgc3BlZWQgPSAodGhpcy5tb2RlID09PSAncGV0cmknID8gMTggOiAyNikgKyBNYXRoLm1pbigyMCwgdGhpcy5lbGFwc2VkICogMC4xNCk7XG4gICAgdGhpcy5wYXRob2dlbnMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IChkeCAvIGxlbikgKiBzcGVlZCxcbiAgICAgIHZ5OiAoZHkgLyBsZW4pICogc3BlZWQsXG4gICAgICBocDogMSxcbiAgICAgIG1heEhwOiAxLFxuICAgICAgcmFkaXVzOiAyMixcbiAgICAgIHJvdFNwZWVkOiAodGhpcy5yYW5kKCkgPiAwLjUgPyAxIDogLTEpICogKDAuOSArIHRoaXMucmFuZCgpICogMC45KSxcbiAgICAgIGFuZ2xlOiB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNhcmJvblBsdW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IGFuZ2xlID0gdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMjtcbiAgICBjb25zdCBkaXN0ID0gMjggKyB0aGlzLnJhbmQoKSAqIDg4O1xuICAgIGNvbnN0IHggPSA0MDAgKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0O1xuICAgIGNvbnN0IHkgPSAyMjUgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0O1xuICAgIHRoaXMucGx1bWVzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIGludGVuc2l0eTogMC41NSArIHRoaXMucmFuZCgpICogMC4zNSxcbiAgICAgIGFnZTogMCxcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBUcmlnZ2VyIGEgZGV0ZXJtaW5pc3RpYyBjcml0aWNhbCBzdGF0ZSBmb3IgdGVzdGluZy92ZXJpZmljYXRpb24gKi9cbiAgdHJpZ2dlckNyaXRpY2FsVGVzdChzY2FsZTogU2NhbGVJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kZSAhPT0gJ2Jpb3NwaGVyZScpIHJldHVybjtcbiAgICB0aGlzLnNjYWxlc1tzY2FsZV0uaGVhbHRoID0gMTg7XG4gICAgdGhpcy5zY2FsZXNbc2NhbGVdLnN0cmVzcyA9IDgyO1xuICAgIHRoaXMuZ3JhY2VDb29sZG93biA9IDA7XG4gIH1cblxuICAvKiogTWFpbiBkZXRlcm1pbmlzdGljIGZpeGVkLXN0ZXAgdXBkYXRlICovXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcblxuICAgIC8vIFVwZGF0ZSBWRlggYWx3YXlzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucG9wcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5wb3BzW2ldLmFnZSArPSBjbGFtcGVkRHQ7XG4gICAgICB0aGlzLnBvcHNbaV0ueSAtPSAyNCAqIGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLnBvcHNbaV0uYWdlID49IHRoaXMucG9wc1tpXS5tYXhBZ2UpIHRoaXMucG9wcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSB0aGlzLmJ1cnN0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5idXJzdHNbaV0uYWdlICs9IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLmJ1cnN0c1tpXS5hZ2UgPj0gdGhpcy5idXJzdHNbaV0ubWF4QWdlKSB0aGlzLmJ1cnN0cy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNQcmV2aWV3ID0gdGhpcy5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNQZXRyaSA9IHRoaXMubW9kZSA9PT0gJ3BldHJpJztcblxuICAgIGlmICghaXNQcmV2aWV3KSB7XG4gICAgICB0aGlzLmVsYXBzZWQgKz0gY2xhbXBlZER0O1xuICAgIH1cblxuICAgIC8vIEdyYWNlIFdpbmRvdyBjb3VudGRvd246IGZyZWV6ZXMgbWFjcm8tZGVjYXkgb24gbm9uLWNyaXRpY2FsIHNjYWxlcyB3aGlsZSBsZXR0aW5nIHBsYXllciBwYXRjaFxuICAgIGlmICh0aGlzLmdyYWNlQWN0aXZlKSB7XG4gICAgICB0aGlzLmdyYWNlUmVtYWluaW5nIC09IGNsYW1wZWREdDtcbiAgICAgIC8vIFN0aWxsIGxldCBwbGF5ZXIncyBtYWNyb3BoYWdlcywgYW50cywgcHVsc2VzLCBjbG91ZHMgbW92ZSByZXNwb25zaXZlbHkgZHVyaW5nIGdyYWNlIVxuICAgICAgdGhpcy51cGRhdGVDZWxsKGNsYW1wZWREdCwgdHJ1ZSwgaXNQcmV2aWV3LCBpc1BldHJpKTtcbiAgICAgIHRoaXMudXBkYXRlQW50KGNsYW1wZWREdCwgdHJ1ZSwgaXNQcmV2aWV3LCBpc1BldHJpKTtcbiAgICAgIHRoaXMudXBkYXRlRm9yZXN0KGNsYW1wZWREdCwgdHJ1ZSwgaXNQcmV2aWV3LCBpc1BldHJpKTtcbiAgICAgIHRoaXMudXBkYXRlRWFydGgoY2xhbXBlZER0LCB0cnVlLCBpc1ByZXZpZXcsIGlzUGV0cmkpO1xuXG4gICAgICBpZiAodGhpcy5ncmFjZVNjYWxlICYmIHRoaXMuc2NhbGVzW3RoaXMuZ3JhY2VTY2FsZV0uaGVhbHRoID49IDQ1KSB7XG4gICAgICAgIC8vIFN1Y2Nlc3NmdWxseSBwYXRjaGVkIVxuICAgICAgICB0aGlzLmdyYWNlQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIGNvbnN0IHBhdGNoZWQgPSB0aGlzLmdyYWNlU2NhbGU7XG4gICAgICAgIHRoaXMuZ3JhY2VTY2FsZSA9IG51bGw7XG4gICAgICAgIHRoaXMuZ3JhY2VDb29sZG93biA9IDE0O1xuICAgICAgICB0aGlzLnNjb3JlICs9IDI1MDtcbiAgICAgICAgdGhpcy5hZGRQb3AocGF0Y2hlZCwgNDAwLCAxODAsICdTWVNURU0gUEFUQ0hFRCArMjUwJywgJyMzNGU4OWUnKTtcbiAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BhdGNoJywgc2NhbGU6IHBhdGNoZWQgfSk7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdncmFjZV9lbmQnLCBzY2FsZTogcGF0Y2hlZCB9KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5ncmFjZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMuZ3JhY2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgY29uc3QgZW5kZWRTY2FsZSA9IHRoaXMuZ3JhY2VTY2FsZTtcbiAgICAgICAgdGhpcy5ncmFjZVNjYWxlID0gbnVsbDtcbiAgICAgICAgdGhpcy5ncmFjZUNvb2xkb3duID0gMTg7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdncmFjZV9lbmQnLCBzY2FsZTogZW5kZWRTY2FsZSA/PyB1bmRlZmluZWQgfSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZ3JhY2VDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZ3JhY2VDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZ3JhY2VDb29sZG93biAtIGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgLy8gQ291cGxlZCB1cHdhcmQgc3RyYWluIGZyb20gc21hbGxlciBzY2FsZXMgdG8gbGFyZ2VyIHNjYWxlc1xuICAgIGNvbnN0IHN0cmFpbk11bHQgPSBpc1ByZXZpZXcgfHwgaXNQZXRyaSA/IDAuMjUgOiAxLjA7XG4gICAgdGhpcy5zY2FsZXMuY2VsbC5zdHJhaW5JbiA9IDA7XG4gICAgdGhpcy5zY2FsZXMuYW50LnN0cmFpbkluID0gTWF0aC5tYXgoMCwgdGhpcy5zY2FsZXMuY2VsbC5zdHJlc3MgLSAyMikgKiAwLjY1ICogc3RyYWluTXVsdDtcbiAgICB0aGlzLnNjYWxlcy5mb3Jlc3Quc3RyYWluSW4gPSBNYXRoLm1heCgwLCB0aGlzLnNjYWxlcy5hbnQuc3RyZXNzIC0gMjIpICogMC42NSAqIHN0cmFpbk11bHQ7XG4gICAgdGhpcy5zY2FsZXMuZWFydGguc3RyYWluSW4gPSBNYXRoLm1heCgwLCB0aGlzLnNjYWxlcy5mb3Jlc3Quc3RyZXNzIC0gMjIpICogMC43MiAqIHN0cmFpbk11bHQ7XG5cbiAgICB0aGlzLnVwZGF0ZUNlbGwoY2xhbXBlZER0LCBmYWxzZSwgaXNQcmV2aWV3LCBpc1BldHJpKTtcbiAgICB0aGlzLnVwZGF0ZUFudChjbGFtcGVkRHQsIGZhbHNlLCBpc1ByZXZpZXcsIGlzUGV0cmkpO1xuICAgIHRoaXMudXBkYXRlRm9yZXN0KGNsYW1wZWREdCwgZmFsc2UsIGlzUHJldmlldywgaXNQZXRyaSk7XG4gICAgdGhpcy51cGRhdGVFYXJ0aChjbGFtcGVkRHQsIGZhbHNlLCBpc1ByZXZpZXcsIGlzUGV0cmkpO1xuXG4gICAgLy8gU3luZXJneSBib251cyB3aGVuIGFsbCA0IHNjYWxlcyB0aHJpdmUgdG9nZXRoZXJcbiAgICBjb25zdCBwcmV2U3luZXJneSA9IHRoaXMuc3luZXJneUFjdGl2ZTtcbiAgICB0aGlzLnN5bmVyZ3lBY3RpdmUgPSBTQ0FMRV9PUkRFUi5ldmVyeSgocykgPT4gdGhpcy5zY2FsZXNbc10uaGVhbHRoID49IDc0KTtcbiAgICBpZiAodGhpcy5zeW5lcmd5QWN0aXZlICYmICFwcmV2U3luZXJneSAmJiAhaXNQcmV2aWV3KSB7XG4gICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc3luZXJneScgfSk7XG4gICAgfVxuXG4gICAgaWYgKCFpc1ByZXZpZXcpIHtcbiAgICAgIGNvbnN0IGF2Z0hlYWx0aCA9XG4gICAgICAgICh0aGlzLnNjYWxlcy5jZWxsLmhlYWx0aCArXG4gICAgICAgICAgdGhpcy5zY2FsZXMuYW50LmhlYWx0aCArXG4gICAgICAgICAgdGhpcy5zY2FsZXMuZm9yZXN0LmhlYWx0aCArXG4gICAgICAgICAgdGhpcy5zY2FsZXMuZWFydGguaGVhbHRoKSAvXG4gICAgICAgIDQ7XG4gICAgICBjb25zdCBtdWx0ID0gdGhpcy5zeW5lcmd5QWN0aXZlID8gMi4wIDogMS4wO1xuICAgICAgdGhpcy5zY29yZSArPSBhdmdIZWFsdGggKiAwLjE0ICogbXVsdCAqIGNsYW1wZWREdDtcblxuICAgICAgLy8gR2VudGxlIGNyb3NzLXNjYWxlIHJlZ2VuZXJhdGlvbiB3aGVuIFN5bmVyZ3kgaXMgYWN0aXZlXG4gICAgICBpZiAodGhpcy5zeW5lcmd5QWN0aXZlKSB7XG4gICAgICAgIGZvciAoY29uc3QgcyBvZiBTQ0FMRV9PUkRFUikge1xuICAgICAgICAgIHRoaXMuc2NhbGVzW3NdLmhlYWx0aCA9IGNsYW1wKHRoaXMuc2NhbGVzW3NdLmhlYWx0aCArIDAuOSAqIGNsYW1wZWREdCwgMCwgMTAwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBldHJpIERpc2ggLyBUaXRsZSBQcmV2aWV3IHNhZmV0eSBmbG9vcjogemVyby1yaXNrIVxuICAgIGlmIChpc1ByZXZpZXcgfHwgaXNQZXRyaSkge1xuICAgICAgZm9yIChjb25zdCBzIG9mIFNDQUxFX09SREVSKSB7XG4gICAgICAgIGlmICh0aGlzLnNjYWxlc1tzXS5oZWFsdGggPCA0MCkge1xuICAgICAgICAgIHRoaXMuc2NhbGVzW3NdLmhlYWx0aCA9IDQwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQmlvc3BoZXJlIE1vZGU6IGNoZWNrIEdyYWNlIFdpbmRvdyB0cmlnZ2VyIG9yIENvbGxhcHNlXG4gICAgZm9yIChjb25zdCBzIG9mIFNDQUxFX09SREVSKSB7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuc2NhbGVzW3NdO1xuICAgICAgaWYgKHN0LmhlYWx0aCA8PSAyMiAmJiBzdC5oZWFsdGggPiAwICYmIHRoaXMuZ3JhY2VDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMuZ3JhY2VBY3RpdmUgPSB0cnVlO1xuICAgICAgICB0aGlzLmdyYWNlU2NhbGUgPSBzO1xuICAgICAgICB0aGlzLmdyYWNlUmVtYWluaW5nID0gNy4wO1xuICAgICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnZ3JhY2Vfc3RhcnQnLCBzY2FsZTogcyB9KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHN0LmhlYWx0aCA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgdGhpcy5jb2xsYXBzZVJlYXNvbiA9IGAke1BBTkVMU1tzXS5sYWJlbH0gbG9zdCBob21lb3N0YXNpcyBhbmQgdHJpZ2dlcmVkIGEgYmlvc3BoZXJlIGNhc2NhZGUuYDtcbiAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ2NvbGxhcHNlJywgc2NhbGU6IHMgfSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNlbGwoZHQ6IG51bWJlciwgaW5HcmFjZTogYm9vbGVhbiwgaXNQcmV2aWV3OiBib29sZWFuLCBpc1BldHJpOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZGlmZmljdWx0eSA9IGlzUHJldmlldyA/IDAuNSA6IGlzUGV0cmkgPyAwLjU1IDogMSArIE1hdGgubWluKDEuMSwgdGhpcy5lbGFwc2VkIC8gOTUpO1xuXG4gICAgaWYgKCFpbkdyYWNlKSB7XG4gICAgICB0aGlzLmNlbGxTcGF3blRpbWVyIC09IGR0ICogZGlmZmljdWx0eTtcbiAgICAgIGlmICh0aGlzLmNlbGxTcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5wYXRob2dlbnMubGVuZ3RoIDwgKGlzUGV0cmkgPyA1IDogOSkpIHtcbiAgICAgICAgdGhpcy5zcGF3blBhdGhvZ2VuKCk7XG4gICAgICAgIHRoaXMuY2VsbFNwYXduVGltZXIgPSBNYXRoLm1heCgxLjI1LCAzLjAgLSB0aGlzLmVsYXBzZWQgKiAwLjAxMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTW92ZSBtYWNyb3BoYWdlcyB0b3dhcmQgdGFyZ2V0IG9yIG5lYXJlc3QgcGF0aG9nZW4gd2l0aGluIHBhdHJvbCByYW5nZVxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1hY3JvcGhhZ2VzKSB7XG4gICAgICBtLnB1bHNlUGhhc2UgKz0gZHQgKiAzLjY7XG4gICAgICBpZiAobS5jb29sZG93biA+IDApIG0uY29vbGRvd24gLT0gZHQ7XG5cbiAgICAgIC8vIEF1dG8tYXNzaXN0OiBpZiBjbG9zZSB0byB0YXJnZXQsIHNlZWsgbmVhcmJ5IHBhdGhvZ2VuIHdpdGhpbiAxNTVweFxuICAgICAgY29uc3QgZGlzdFRvVGFyZ2V0ID0gTWF0aC5oeXBvdChtLnRhcmdldFggLSBtLngsIG0udGFyZ2V0WSAtIG0ueSk7XG4gICAgICBsZXQgZ29hbFggPSBtLnRhcmdldFg7XG4gICAgICBsZXQgZ29hbFkgPSBtLnRhcmdldFk7XG4gICAgICBpZiAoZGlzdFRvVGFyZ2V0IDwgMTgpIHtcbiAgICAgICAgbGV0IGJlc3RQOiBQYXRob2dlbiB8IG51bGwgPSBudWxsO1xuICAgICAgICBsZXQgYmVzdEQgPSBpc1ByZXZpZXcgPyAyNjAgOiAxNTU7XG4gICAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhdGhvZ2Vucykge1xuICAgICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHAueCAtIG0ueCwgcC55IC0gbS55KTtcbiAgICAgICAgICBpZiAoZCA8IGJlc3REKSB7XG4gICAgICAgICAgICBiZXN0RCA9IGQ7XG4gICAgICAgICAgICBiZXN0UCA9IHA7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChiZXN0UCkge1xuICAgICAgICAgIGdvYWxYID0gYmVzdFAueDtcbiAgICAgICAgICBnb2FsWSA9IGJlc3RQLnk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgZHggPSBnb2FsWCAtIG0ueDtcbiAgICAgIGNvbnN0IGR5ID0gZ29hbFkgLSBtLnk7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3QgbWF4U3BlZWQgPSBpbkdyYWNlID8gMjc1IDogMjE1O1xuICAgICAgaWYgKGQgPiA0KSB7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gTWF0aC5taW4obWF4U3BlZWQsIGQgKiA1LjIpO1xuICAgICAgICBtLnZ4ID0gKGR4IC8gZCkgKiBzcGVlZDtcbiAgICAgICAgbS52eSA9IChkeSAvIGQpICogc3BlZWQ7XG4gICAgICAgIG0ueCA9IGNsYW1wKG0ueCArIG0udnggKiBkdCwgNzAsIFBBTkVMX1cgLSA3MCk7XG4gICAgICAgIG0ueSA9IGNsYW1wKG0ueSArIG0udnkgKiBkdCwgNTUsIFBBTkVMX0ggLSA1NSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBtLnZ4ICo9IDAuODtcbiAgICAgICAgbS52eSAqPSAwLjg7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTW92ZSBwYXRob2dlbnMgJiBjaGVjayBlbmd1bGZtZW50IC8gbnVjbGV1cyBicmVhY2hcbiAgICBsZXQgbnVjbGV1c1N0cmVzcyA9IDA7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGF0aG9nZW5zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXRob2dlbnNbaV07XG4gICAgICBwLmFuZ2xlICs9IHAucm90U3BlZWQgKiBkdDtcbiAgICAgIGlmICghaW5HcmFjZSkge1xuICAgICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgfVxuXG4gICAgICAvLyBFbmd1bGZtZW50IGNoZWNrXG4gICAgICBsZXQgZW5ndWxmZWQgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1hY3JvcGhhZ2VzKSB7XG4gICAgICAgIGlmIChNYXRoLmh5cG90KHAueCAtIG0ueCwgcC55IC0gbS55KSA8IDM4KSB7XG4gICAgICAgICAgZW5ndWxmZWQgPSB0cnVlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChlbmd1bGZlZCkge1xuICAgICAgICB0aGlzLnBhdGhvZ2Vucy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIHRoaXMuc2NhbGVzLmNlbGwuaGVhbHRoID0gY2xhbXAodGhpcy5zY2FsZXMuY2VsbC5oZWFsdGggKyA0LjgsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuc2NhbGVzLmNlbGwuc3RyZXNzID0gY2xhbXAodGhpcy5zY2FsZXMuY2VsbC5zdHJlc3MgLSA3LjUsIDAsIDEwMCk7XG4gICAgICAgIGlmICghaXNQcmV2aWV3KSB7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAzNTtcbiAgICAgICAgICB0aGlzLmFkZFBvcCgnY2VsbCcsIHAueCwgcC55LCAnKzM1IEVOR1VMRkVEJywgJyMzOGU4ZmYnKTtcbiAgICAgICAgICB0aGlzLmFkZEJ1cnN0KCdjZWxsJywgcC54LCBwLnksIDB4MzhlOGZmLCA0OCk7XG4gICAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BvcCcsIHNjYWxlOiAnY2VsbCcgfSk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIE51Y2xldXMgYnJlYWNoIGNoZWNrXG4gICAgICBjb25zdCBkaXN0Q2VudGVyID0gTWF0aC5oeXBvdChwLnggLSA0MDAsIHAueSAtIDIyNSk7XG4gICAgICBpZiAoZGlzdENlbnRlciA8IDY4KSB7XG4gICAgICAgIG51Y2xldXNTdHJlc3MgKz0gMTtcbiAgICAgICAgaWYgKCFpbkdyYWNlICYmIGRpc3RDZW50ZXIgPCA0Mikge1xuICAgICAgICAgIHRoaXMucGF0aG9nZW5zLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBpZiAoIWlzUHJldmlldykge1xuICAgICAgICAgICAgdGhpcy5zY2FsZXMuY2VsbC5oZWFsdGggPSBjbGFtcCh0aGlzLnNjYWxlcy5jZWxsLmhlYWx0aCAtIChpc1BldHJpID8gMyA6IDguNSksIDAsIDEwMCk7XG4gICAgICAgICAgICB0aGlzLnNjYWxlcy5jZWxsLnN0cmVzcyA9IGNsYW1wKHRoaXMuc2NhbGVzLmNlbGwuc3RyZXNzICsgMTEsIDAsIDEwMCk7XG4gICAgICAgICAgICB0aGlzLmFkZEJ1cnN0KCdjZWxsJywgNDAwLCAyMjUsIDB4ZmY1Njc4LCA2Nik7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCFpbkdyYWNlKSB7XG4gICAgICBjb25zdCBwYXRob2dlblByZXNzdXJlID0gdGhpcy5wYXRob2dlbnMubGVuZ3RoICogMS4xNSArIG51Y2xldXNTdHJlc3MgKiAyLjg7XG4gICAgICBpZiAocGF0aG9nZW5QcmVzc3VyZSA+IDIuMikge1xuICAgICAgICB0aGlzLnNjYWxlcy5jZWxsLnN0cmVzcyA9IGNsYW1wKFxuICAgICAgICAgIHRoaXMuc2NhbGVzLmNlbGwuc3RyZXNzICsgKHBhdGhvZ2VuUHJlc3N1cmUgLSAxLjgpICogKGlzUGV0cmkgPyAwLjU1IDogMS4xNSkgKiBkdCxcbiAgICAgICAgICAwLFxuICAgICAgICAgIDEwMFxuICAgICAgICApO1xuICAgICAgICB0aGlzLnNjYWxlcy5jZWxsLmhlYWx0aCA9IGNsYW1wKFxuICAgICAgICAgIHRoaXMuc2NhbGVzLmNlbGwuaGVhbHRoIC0gKHBhdGhvZ2VuUHJlc3N1cmUgLSAyLjApICogKGlzUGV0cmkgPyAwLjM1IDogMC44NSkgKiBkdCxcbiAgICAgICAgICAwLFxuICAgICAgICAgIDEwMFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY2FsZXMuY2VsbC5zdHJlc3MgPSBjbGFtcCh0aGlzLnNjYWxlcy5jZWxsLnN0cmVzcyAtIDIuNiAqIGR0LCAwLCAxMDApO1xuICAgICAgICB0aGlzLnNjYWxlcy5jZWxsLmhlYWx0aCA9IGNsYW1wKHRoaXMuc2NhbGVzLmNlbGwuaGVhbHRoICsgMS40ICogZHQsIDAsIDEwMCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbnQoZHQ6IG51bWJlciwgaW5HcmFjZTogYm9vbGVhbiwgaXNQcmV2aWV3OiBib29sZWFuLCBpc1BldHJpOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5hbnRQdWxzZVRpbWVyICs9IGR0O1xuICAgIGNvbnN0IHN0cmFpbiA9IHRoaXMuc2NhbGVzLmFudC5zdHJhaW5JbjtcblxuICAgIC8vIE1vdmUgYW50IHdvcmtlcnMgYWxvbmcgdHVubmVsIHBhdGhzIGJldHdlZW4gY2VudHJhbCBmdW5ndXMgZ2FyZGVuICg0MDAsIDIyNSkgYW5kIGFsY292ZXNcbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hbnRzKSB7XG4gICAgICBjb25zdCBhbGMgPSB0aGlzLmFsY292ZXNbYS5hbGNvdmVJZF07XG4gICAgICBjb25zdCBkaXIgPSBhLmdvaW5nT3V0ID8gMSA6IC0xO1xuICAgICAgYS5wcm9ncmVzcyArPSBkaXIgKiBhLnNwZWVkICogKGluR3JhY2UgPyAxLjQgOiAxLjApICogZHQ7XG4gICAgICBpZiAoYS5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIGEucHJvZ3Jlc3MgPSAxO1xuICAgICAgICBhLmdvaW5nT3V0ID0gZmFsc2U7XG4gICAgICAgIGlmIChhbGMua2luZCA9PT0gJ2xlYWYnICYmIGFsYy5hbW91bnQgPiA4KSB7XG4gICAgICAgICAgYWxjLmFtb3VudCA9IGNsYW1wKGFsYy5hbW91bnQgLSA1LCAwLCAxMDApO1xuICAgICAgICAgIGEuY2FycnlpbmcgPSB0cnVlO1xuICAgICAgICB9IGVsc2UgaWYgKGFsYy5raW5kID09PSAnd2FzdGUnICYmIGFsYy5hbW91bnQgPiA0KSB7XG4gICAgICAgICAgYWxjLmFtb3VudCA9IGNsYW1wKGFsYy5hbW91bnQgLSA0LjUsIDAsIDEwMCk7XG4gICAgICAgICAgYS5jYXJyeWluZyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYS5wcm9ncmVzcyA8PSAwKSB7XG4gICAgICAgIGEucHJvZ3Jlc3MgPSAwO1xuICAgICAgICBhLmdvaW5nT3V0ID0gdHJ1ZTtcbiAgICAgICAgaWYgKGEuY2FycnlpbmcgJiYgYWxjLmtpbmQgPT09ICdsZWFmJykge1xuICAgICAgICAgIHRoaXMuZnVuZ3VzTm91cmlzaG1lbnQgPSBjbGFtcCh0aGlzLmZ1bmd1c05vdXJpc2htZW50ICsgMi40LCAwLCAxMDApO1xuICAgICAgICB9XG4gICAgICAgIGEuY2FycnlpbmcgPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdCA9IGEucHJvZ3Jlc3M7XG4gICAgICBjb25zdCBueCA9IDQwMCArIChhbGMueCAtIDQwMCkgKiB0O1xuICAgICAgY29uc3QgbnkgPSAyMjUgKyAoYWxjLnkgLSAyMjUpICogdDtcbiAgICAgIGEuYW5nbGUgPSBNYXRoLmF0YW4yKG55IC0gYS55LCBueCAtIGEueCkgKyBNYXRoLlBJIC8gMjtcbiAgICAgIGEueCA9IG54O1xuICAgICAgYS55ID0gbnk7XG4gICAgfVxuXG4gICAgaWYgKGluR3JhY2UpIHJldHVybjtcblxuICAgIGNvbnN0IGRlY2F5U2NhbGUgPSBpc1ByZXZpZXcgPyAwLjM1IDogaXNQZXRyaSA/IDAuNSA6IDEgKyBNYXRoLm1pbigwLjgsIHRoaXMuZWxhcHNlZCAvIDEyMCk7XG5cbiAgICAvLyBMZWFmIGFsY292ZXMgcmVnZW5lcmF0ZSBzbG93bHksIHdhc3RlIGFjY3VtdWxhdGVzIGZhc3RlciB1bmRlciBDZWxsIHRveGluIHN0cmFpblxuICAgIGxldCB0b3RhbFdhc3RlID0gMDtcbiAgICBmb3IgKGNvbnN0IGFsYyBvZiB0aGlzLmFsY292ZXMpIHtcbiAgICAgIGlmIChhbGMua2luZCA9PT0gJ2xlYWYnKSB7XG4gICAgICAgIGFsYy5hbW91bnQgPSBjbGFtcChhbGMuYW1vdW50ICsgMi40ICogZHQsIDAsIDEwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhbGMuYW1vdW50ID0gY2xhbXAoYWxjLmFtb3VudCArICgyLjMgKyBzdHJhaW4gKiAwLjA4NSkgKiBkZWNheVNjYWxlICogZHQsIDAsIDEwMCk7XG4gICAgICAgIHRvdGFsV2FzdGUgKz0gYWxjLmFtb3VudDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBhdmdXYXN0ZSA9IHRvdGFsV2FzdGUgLyAyO1xuICAgIHRoaXMuZnVuZ3VzTm91cmlzaG1lbnQgPSBjbGFtcChcbiAgICAgIHRoaXMuZnVuZ3VzTm91cmlzaG1lbnQgLSAoMi40ICsgYXZnV2FzdGUgKiAwLjA0NSkgKiBkZWNheVNjYWxlICogZHQsXG4gICAgICAwLFxuICAgICAgMTAwXG4gICAgKTtcblxuICAgIGNvbnN0IHRhcmdldFN0cmVzcyA9IGNsYW1wKGF2Z1dhc3RlICogMC43MiArICgxMDAgLSB0aGlzLmZ1bmd1c05vdXJpc2htZW50KSAqIDAuNDIsIDAsIDEwMCk7XG4gICAgdGhpcy5zY2FsZXMuYW50LnN0cmVzcyArPSAodGFyZ2V0U3RyZXNzIC0gdGhpcy5zY2FsZXMuYW50LnN0cmVzcykgKiBNYXRoLm1pbigxLCBkdCAqIDEuOCk7XG5cbiAgICBpZiAodGhpcy5mdW5ndXNOb3VyaXNobWVudCA8IDQ1IHx8IGF2Z1dhc3RlID4gNTUpIHtcbiAgICAgIGNvbnN0IHJhdGUgPSAoYXZnV2FzdGUgPiA1NSA/IChhdmdXYXN0ZSAtIDUwKSAqIDAuMDcgOiAwKSArICh0aGlzLmZ1bmd1c05vdXJpc2htZW50IDwgNDUgPyAoNDUgLSB0aGlzLmZ1bmd1c05vdXJpc2htZW50KSAqIDAuMDcgOiAwKTtcbiAgICAgIHRoaXMuc2NhbGVzLmFudC5oZWFsdGggPSBjbGFtcCh0aGlzLnNjYWxlcy5hbnQuaGVhbHRoIC0gcmF0ZSAqIChpc1BldHJpID8gMC40IDogMS4wKSAqIGR0LCAwLCAxMDApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjYWxlcy5hbnQuaGVhbHRoID0gY2xhbXAodGhpcy5zY2FsZXMuYW50LmhlYWx0aCArIDEuNSAqIGR0LCAwLCAxMDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRm9yZXN0KGR0OiBudW1iZXIsIGluR3JhY2U6IGJvb2xlYW4sIGlzUHJldmlldzogYm9vbGVhbiwgaXNQZXRyaTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHN0cmFpbiA9IHRoaXMuc2NhbGVzLmZvcmVzdC5zdHJhaW5JbjtcblxuICAgIC8vIEFkdmFuY2UgdHJhdmVsaW5nIG51dHJpZW50IHB1bHNlcyBhbG9uZyBteWNvcnJoaXphbCB0aHJlYWRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucHVsc2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IHRoaXMucHVsc2VzW2ldO1xuICAgICAgcHVsc2UudCArPSBkdCAqIChpbkdyYWNlID8gMS44NSA6IDEuMzUpO1xuICAgICAgaWYgKHB1bHNlLnQgPj0gMSkge1xuICAgICAgICBjb25zdCBkZXN0ID0gdGhpcy50cmVlc1twdWxzZS50b0lkXTtcbiAgICAgICAgaWYgKGRlc3QpIHtcbiAgICAgICAgICBkZXN0Lm51dHJpZW50ID0gY2xhbXAoZGVzdC5udXRyaWVudCArIHB1bHNlLmFtb3VudCwgMCwgMTAwKTtcbiAgICAgICAgICB0aGlzLnNjYWxlcy5mb3Jlc3QuaGVhbHRoID0gY2xhbXAodGhpcy5zY2FsZXMuZm9yZXN0LmhlYWx0aCArIDMuNiwgMCwgMTAwKTtcbiAgICAgICAgICB0aGlzLmFkZEJ1cnN0KCdmb3Jlc3QnLCBkZXN0LngsIGRlc3QueSwgMHgzNGU4OWUsIDQ2KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnB1bHNlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGluR3JhY2UpIHJldHVybjtcblxuICAgIGNvbnN0IGRlY2F5U2NhbGUgPSBpc1ByZXZpZXcgPyAwLjM1IDogaXNQZXRyaSA/IDAuNSA6IDEgKyBNYXRoLm1pbigwLjg1LCB0aGlzLmVsYXBzZWQgLyAxMjApO1xuXG4gICAgLy8gUGVyaW9kaWNhbGx5IHJvdGF0ZSB3aGljaCB0cmVlcyBhcmUgc3VubGl0IGRvbm9ycyB2cyBzaGFkZWQgcmVjZWl2ZXJzXG4gICAgdGhpcy5mb3Jlc3RTaGlmdFRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmZvcmVzdFNoaWZ0VGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5mb3Jlc3RTaGlmdFRpbWVyID0gNy41O1xuICAgICAgY29uc3QgaWR4ID0gTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIHRoaXMudHJlZXMubGVuZ3RoKTtcbiAgICAgIHRoaXMudHJlZXNbaWR4XS5pc0Rvbm9yID0gIXRoaXMudHJlZXNbaWR4XS5pc0Rvbm9yO1xuICAgICAgLy8gRW5zdXJlIGF0IGxlYXN0IDIgZG9ub3JzIGV4aXN0XG4gICAgICBjb25zdCBkb25vckNvdW50ID0gdGhpcy50cmVlcy5maWx0ZXIoKHQpID0+IHQuaXNEb25vcikubGVuZ3RoO1xuICAgICAgaWYgKGRvbm9yQ291bnQgPCAyKSB7XG4gICAgICAgIHRoaXMudHJlZXNbKGlkeCArIDIpICUgdGhpcy50cmVlcy5sZW5ndGhdLmlzRG9ub3IgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGxldCBtaW5OdXRyID0gMTAwO1xuICAgIGxldCBzdW1OdXRyID0gMDtcbiAgICBmb3IgKGNvbnN0IHRyIG9mIHRoaXMudHJlZXMpIHtcbiAgICAgIGlmICh0ci5pc0Rvbm9yKSB7XG4gICAgICAgIHRyLm51dHJpZW50ID0gY2xhbXAodHIubnV0cmllbnQgKyAzLjIgKiBkdCwgMCwgMTAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRyLm51dHJpZW50ID0gY2xhbXAodHIubnV0cmllbnQgLSAoMy4xICsgc3RyYWluICogMC4wOTUpICogZGVjYXlTY2FsZSAqIGR0LCAwLCAxMDApO1xuICAgICAgfVxuICAgICAgbWluTnV0ciA9IE1hdGgubWluKG1pbk51dHIsIHRyLm51dHJpZW50KTtcbiAgICAgIHN1bU51dHIgKz0gdHIubnV0cmllbnQ7XG4gICAgfVxuXG4gICAgLy8gUGFzc2l2ZSBteWNvcnJoaXphbCBkaWZmdXNpb24gYWxvbmcgbGlua3NcbiAgICBmb3IgKGNvbnN0IGxpbmsgb2YgdGhpcy5saW5rcykge1xuICAgICAgY29uc3QgYSA9IHRoaXMudHJlZXNbbGluay5mcm9tXTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLnRyZWVzW2xpbmsudG9dO1xuICAgICAgY29uc3QgZGlmZiA9IChhLm51dHJpZW50IC0gYi5udXRyaWVudCkgKiAwLjAzMiAqIGxpbmsuc3RyZW5ndGggKiB0aGlzLnNvaWxDb25kdWN0aXZpdHkgKiBkdDtcbiAgICAgIGEubnV0cmllbnQgPSBjbGFtcChhLm51dHJpZW50IC0gZGlmZiwgMCwgMTAwKTtcbiAgICAgIGIubnV0cmllbnQgPSBjbGFtcChiLm51dHJpZW50ICsgZGlmZiwgMCwgMTAwKTtcbiAgICB9XG5cbiAgICBjb25zdCBhdmdOdXRyID0gc3VtTnV0ciAvIHRoaXMudHJlZXMubGVuZ3RoO1xuICAgIGNvbnN0IHRhcmdldFN0cmVzcyA9IGNsYW1wKCgxMDAgLSBhdmdOdXRyKSAqIDAuODUgKyBNYXRoLm1heCgwLCA0NSAtIG1pbk51dHIpICogMC43NSwgMCwgMTAwKTtcbiAgICB0aGlzLnNjYWxlcy5mb3Jlc3Quc3RyZXNzICs9ICh0YXJnZXRTdHJlc3MgLSB0aGlzLnNjYWxlcy5mb3Jlc3Quc3RyZXNzKSAqIE1hdGgubWluKDEsIGR0ICogMS44KTtcblxuICAgIGlmIChtaW5OdXRyIDwgMzggfHwgYXZnTnV0ciA8IDU1KSB7XG4gICAgICBjb25zdCBkcmFpbiA9IChtaW5OdXRyIDwgMzggPyAoMzggLSBtaW5OdXRyKSAqIDAuMDkgOiAwKSArIChhdmdOdXRyIDwgNTUgPyAoNTUgLSBhdmdOdXRyKSAqIDAuMDYgOiAwKTtcbiAgICAgIHRoaXMuc2NhbGVzLmZvcmVzdC5oZWFsdGggPSBjbGFtcCh0aGlzLnNjYWxlcy5mb3Jlc3QuaGVhbHRoIC0gZHJhaW4gKiAoaXNQZXRyaSA/IDAuNCA6IDEuMCkgKiBkdCwgMCwgMTAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY2FsZXMuZm9yZXN0LmhlYWx0aCA9IGNsYW1wKHRoaXMuc2NhbGVzLmZvcmVzdC5oZWFsdGggKyAxLjQgKiBkdCwgMCwgMTAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVhcnRoKGR0OiBudW1iZXIsIGluR3JhY2U6IGJvb2xlYW4sIGlzUHJldmlldzogYm9vbGVhbiwgaXNQZXRyaTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHN0cmFpbiA9IHRoaXMuc2NhbGVzLmVhcnRoLnN0cmFpbkluO1xuXG4gICAgLy8gT3JiaXQgY2xvdWQgc3lzdGVtc1xuICAgIGxldCBib29zdGVkQ2xvdWRzID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jbG91ZHMpIHtcbiAgICAgIGMuYW5nbGUgPSAoYy5hbmdsZSArIGMuc3BlZWQgKiAoYy5ib29zdFRpbWVyID4gMCA/IDEuNTUgOiAxLjApICogZHQpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgIGlmIChjLmJvb3N0VGltZXIgPiAwKSB7XG4gICAgICAgIGMuYm9vc3RUaW1lciA9IE1hdGgubWF4KDAsIGMuYm9vc3RUaW1lciAtIGR0KTtcbiAgICAgICAgYm9vc3RlZENsb3VkcysrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChpbkdyYWNlKSByZXR1cm47XG5cbiAgICBjb25zdCBkaWZmaWN1bHR5ID0gaXNQcmV2aWV3ID8gMC40IDogaXNQZXRyaSA/IDAuNSA6IDEgKyBNYXRoLm1pbigxLjAsIHRoaXMuZWxhcHNlZCAvIDExMCk7XG5cbiAgICAvLyBTcGF3biBDTzIgcGx1bWVzIGZhc3RlciB3aGVuIGZvcmVzdCBjYXJib24gc2luayBpcyBzdHJlc3NlZFxuICAgIHRoaXMucGx1bWVTcGF3blRpbWVyIC09IGR0ICogKGRpZmZpY3VsdHkgKyBzdHJhaW4gKiAwLjAyKTtcbiAgICBpZiAodGhpcy5wbHVtZVNwYXduVGltZXIgPD0gMCAmJiB0aGlzLnBsdW1lcy5sZW5ndGggPCAoaXNQZXRyaSA/IDMgOiA2KSkge1xuICAgICAgdGhpcy5zcGF3bkNhcmJvblBsdW1lKCk7XG4gICAgICB0aGlzLnBsdW1lU3Bhd25UaW1lciA9IE1hdGgubWF4KDIuMCwgNC40IC0gc3RyYWluICogMC4wMyk7XG4gICAgfVxuXG4gICAgbGV0IHBsdW1lSGVhdCA9IDA7XG4gICAgZm9yIChjb25zdCBwbCBvZiB0aGlzLnBsdW1lcykge1xuICAgICAgcGwuYWdlICs9IGR0O1xuICAgICAgcGwuaW50ZW5zaXR5ID0gY2xhbXAocGwuaW50ZW5zaXR5ICsgMC4wMzUgKiBkdCwgMC4zLCAxLjM1KTtcbiAgICAgIHBsdW1lSGVhdCArPSBwbC5pbnRlbnNpdHk7XG4gICAgfVxuXG4gICAgLy8gQWxiZWRvIGRyaWZ0cyBzbGlnaHRseSBkb3duIHVubGVzcyBjbG91ZHMgYXJlIGFjdGl2ZWx5IGJvb3N0ZWRcbiAgICBjb25zdCB0YXJnZXRBbGJlZG8gPSBjbGFtcCg1MiArIGJvb3N0ZWRDbG91ZHMgKiAxMiAtIHRoaXMucGx1bWVzLmxlbmd0aCAqIDQsIDIyLCA5Mik7XG4gICAgdGhpcy5hbGJlZG8gKz0gKHRhcmdldEFsYmVkbyAtIHRoaXMuYWxiZWRvKSAqIE1hdGgubWluKDEsIGR0ICogMC42NSk7XG5cbiAgICAvLyBUZW1wZXJhdHVyZSBhbm9tYWx5IHJlc3BvbmRzIHRvIHBsdW1lSGVhdCArIGZvcmVzdCBzdHJhaW4gLSBhbGJlZG8gY29vbGluZ1xuICAgIGNvbnN0IHdhcm1pbmcgPSAocGx1bWVIZWF0ICogMC4xMSArIHN0cmFpbiAqIDAuMDA0NSkgKiAoaXNQZXRyaSA/IDAuNCA6IDEuMCk7XG4gICAgY29uc3QgY29vbGluZyA9IE1hdGgubWF4KDAsICh0aGlzLmFsYmVkbyAtIDQ4KSAqIDAuMDA2NSkgKyBib29zdGVkQ2xvdWRzICogMC4wODtcbiAgICB0aGlzLnRlbXBBbm9tYWx5ID0gY2xhbXAodGhpcy50ZW1wQW5vbWFseSArICh3YXJtaW5nIC0gY29vbGluZykgKiBkdCwgMCwgMy44KTtcblxuICAgIGNvbnN0IHRhcmdldFN0cmVzcyA9IGNsYW1wKHRoaXMudGVtcEFub21hbHkgKiAzMiArIHRoaXMucGx1bWVzLmxlbmd0aCAqIDgsIDAsIDEwMCk7XG4gICAgdGhpcy5zY2FsZXMuZWFydGguc3RyZXNzICs9ICh0YXJnZXRTdHJlc3MgLSB0aGlzLnNjYWxlcy5lYXJ0aC5zdHJlc3MpICogTWF0aC5taW4oMSwgZHQgKiAxLjgpO1xuXG4gICAgaWYgKHRoaXMudGVtcEFub21hbHkgPiAxLjIgfHwgdGhpcy5wbHVtZXMubGVuZ3RoID49IDQpIHtcbiAgICAgIGNvbnN0IGRyYWluID0gTWF0aC5tYXgoMCwgdGhpcy50ZW1wQW5vbWFseSAtIDEuMCkgKiAyLjQgKyBNYXRoLm1heCgwLCB0aGlzLnBsdW1lcy5sZW5ndGggLSAzKSAqIDEuMjtcbiAgICAgIHRoaXMuc2NhbGVzLmVhcnRoLmhlYWx0aCA9IGNsYW1wKHRoaXMuc2NhbGVzLmVhcnRoLmhlYWx0aCAtIGRyYWluICogKGlzUGV0cmkgPyAwLjQgOiAxLjApICogZHQsIDAsIDEwMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NhbGVzLmVhcnRoLmhlYWx0aCA9IGNsYW1wKHRoaXMuc2NhbGVzLmVhcnRoLmhlYWx0aCArIDEuNSAqIGR0LCAwLCAxMDApO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBIYW5kbGUgcGxheWVyIHRhcC9jbGljayBpbnNpZGUgYSBwYW5lbCdzIGxvY2FsICg4MDB4NDUwKSBjb29yZGluYXRlcyAqL1xuICBpbnRlcmFjdChzY2FsZTogU2NhbGVJZCwgbHg6IG51bWJlciwgbHk6IG51bWJlciwgaXNEcmFnID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgaWYgKHNjYWxlID09PSAnY2VsbCcpIHtcbiAgICAgIC8vIFJhbGx5IG5lYXJlc3QgbWFjcm9waGFnZSB0byAobHgsIGx5KVxuICAgICAgbGV0IGJlc3QgPSB0aGlzLm1hY3JvcGhhZ2VzWzBdO1xuICAgICAgbGV0IGJlc3REID0gSW5maW5pdHk7XG4gICAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tYWNyb3BoYWdlcykge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChtLnggLSBseCwgbS55IC0gbHkpO1xuICAgICAgICBpZiAoZCA8IGJlc3REKSB7XG4gICAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICAgIGJlc3QgPSBtO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoYmVzdCkge1xuICAgICAgICBiZXN0LnRhcmdldFggPSBjbGFtcChseCwgNzUsIFBBTkVMX1cgLSA3NSk7XG4gICAgICAgIGJlc3QudGFyZ2V0WSA9IGNsYW1wKGx5LCA1NSwgUEFORUxfSCAtIDU1KTtcbiAgICAgIH1cbiAgICAgIGlmICghaXNEcmFnKSB7XG4gICAgICAgIHRoaXMuYWRkQnVyc3QoJ2NlbGwnLCBseCwgbHksIDB4MzhlOGZmLCA0MCk7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdkZXBsb3knLCBzY2FsZTogJ2NlbGwnIH0pO1xuICAgICAgICAvLyBEaXJlY3QgY2xpY2sgb24gYSBwYXRob2dlbiBnaXZlcyBhbiBpbW1lZGlhdGUgaW1tdW5lIHN0cmlrZSBib29zdFxuICAgICAgICBmb3IgKGxldCBpID0gdGhpcy5wYXRob2dlbnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgICBjb25zdCBwID0gdGhpcy5wYXRob2dlbnNbaV07XG4gICAgICAgICAgaWYgKE1hdGguaHlwb3QocC54IC0gbHgsIHAueSAtIGx5KSA8IDQyKSB7XG4gICAgICAgICAgICB0aGlzLnBhdGhvZ2Vucy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICB0aGlzLnNjYWxlcy5jZWxsLmhlYWx0aCA9IGNsYW1wKHRoaXMuc2NhbGVzLmNlbGwuaGVhbHRoICsgNi41LCAwLCAxMDApO1xuICAgICAgICAgICAgdGhpcy5zY2FsZXMuY2VsbC5zdHJlc3MgPSBjbGFtcCh0aGlzLnNjYWxlcy5jZWxsLnN0cmVzcyAtIDksIDAsIDEwMCk7XG4gICAgICAgICAgICB0aGlzLnNjb3JlICs9IDQwO1xuICAgICAgICAgICAgdGhpcy5hZGRQb3AoJ2NlbGwnLCBwLngsIHAueSwgJys0MCBORVVUUkFMSVpFRCcsICcjMzhlOGZmJyk7XG4gICAgICAgICAgICB0aGlzLmFkZEJ1cnN0KCdjZWxsJywgcC54LCBwLnksIDB4MzhlOGZmLCA1Nik7XG4gICAgICAgICAgICB0aGlzLmVtaXQoeyB0eXBlOiAncG9wJywgc2NhbGU6ICdjZWxsJyB9KTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzY2FsZSA9PT0gJ2FudCcpIHtcbiAgICAgIGlmIChpc0RyYWcpIHJldHVybjtcbiAgICAgIC8vIENoZWNrIGFsY292ZXMgZmlyc3RcbiAgICAgIGxldCBoaXRBbGNvdmU6IEFudEFsY292ZSB8IG51bGwgPSBudWxsO1xuICAgICAgbGV0IGJlc3REaXN0ID0gOTY7XG4gICAgICBmb3IgKGNvbnN0IGFsYyBvZiB0aGlzLmFsY292ZXMpIHtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoYWxjLnggLSBseCwgYWxjLnkgLSBseSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgaGl0QWxjb3ZlID0gYWxjO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChoaXRBbGNvdmUpIHtcbiAgICAgICAgaWYgKGhpdEFsY292ZS5raW5kID09PSAnbGVhZicpIHtcbiAgICAgICAgICBoaXRBbGNvdmUuYW1vdW50ID0gY2xhbXAoaGl0QWxjb3ZlLmFtb3VudCArIDIyLCAwLCAxMDApO1xuICAgICAgICAgIHRoaXMuZnVuZ3VzTm91cmlzaG1lbnQgPSBjbGFtcCh0aGlzLmZ1bmd1c05vdXJpc2htZW50ICsgMTIsIDAsIDEwMCk7XG4gICAgICAgICAgdGhpcy5zY2FsZXMuYW50LmhlYWx0aCA9IGNsYW1wKHRoaXMuc2NhbGVzLmFudC5oZWFsdGggKyA2LjUsIDAsIDEwMCk7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAzMDtcbiAgICAgICAgICB0aGlzLmFkZFBvcCgnYW50JywgaGl0QWxjb3ZlLngsIGhpdEFsY292ZS55IC0gMTgsICcrMzAgTEVBVkVTJywgJyMzNGU4OWUnKTtcbiAgICAgICAgICB0aGlzLmFkZEJ1cnN0KCdhbnQnLCBoaXRBbGNvdmUueCwgaGl0QWxjb3ZlLnksIDB4MzRlODllLCA1NCk7XG4gICAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ2RlcGxveScsIHNjYWxlOiAnYW50JyB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBjbGVhcmVkID0gTWF0aC5taW4oaGl0QWxjb3ZlLmFtb3VudCwgMzIpO1xuICAgICAgICAgIGhpdEFsY292ZS5hbW91bnQgPSBjbGFtcChoaXRBbGNvdmUuYW1vdW50IC0gMzIsIDAsIDEwMCk7XG4gICAgICAgICAgdGhpcy5zY2FsZXMuYW50LnN0cmVzcyA9IGNsYW1wKHRoaXMuc2NhbGVzLmFudC5zdHJlc3MgLSAxNCwgMCwgMTAwKTtcbiAgICAgICAgICB0aGlzLnNjYWxlcy5hbnQuaGVhbHRoID0gY2xhbXAodGhpcy5zY2FsZXMuYW50LmhlYWx0aCArIDguNSwgMCwgMTAwKTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDQ1O1xuICAgICAgICAgIHRoaXMuYWRkUG9wKCdhbnQnLCBoaXRBbGNvdmUueCwgaGl0QWxjb3ZlLnkgLSAxOCwgY2xlYXJlZCA+IDUgPyAnKzQ1IFdBU1RFIENMRUFSRUQnIDogJ0NMRUFOJywgJyNmZmI4NGQnKTtcbiAgICAgICAgICB0aGlzLmFkZEJ1cnN0KCdhbnQnLCBoaXRBbGNvdmUueCwgaGl0QWxjb3ZlLnksIDB4ZmZiODRkLCA1OCk7XG4gICAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BvcCcsIHNjYWxlOiAnYW50JyB9KTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENlbnRyYWwgZnVuZ3VzIGdhcmRlbiBjbGlja1xuICAgICAgaWYgKE1hdGguaHlwb3QobHggLSA0MDAsIGx5IC0gMjI1KSA8IDExNSkge1xuICAgICAgICB0aGlzLmZ1bmd1c05vdXJpc2htZW50ID0gY2xhbXAodGhpcy5mdW5ndXNOb3VyaXNobWVudCArIDE0LCAwLCAxMDApO1xuICAgICAgICB0aGlzLnNjYWxlcy5hbnQuaGVhbHRoID0gY2xhbXAodGhpcy5zY2FsZXMuYW50LmhlYWx0aCArIDcuNSwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAyNTtcbiAgICAgICAgdGhpcy5hZGRQb3AoJ2FudCcsIDQwMCwgMTk1LCAnKzI1IEdBUkRFTiBURU5ERUQnLCAnIzM0ZTg5ZScpO1xuICAgICAgICB0aGlzLmFkZEJ1cnN0KCdhbnQnLCA0MDAsIDIyNSwgMHgzNGU4OWUsIDY0KTtcbiAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BhdGNoJywgc2NhbGU6ICdhbnQnIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRmFsbGJhY2s6IGdlbnRseSBudXJ0dXJlIGdhcmRlblxuICAgICAgICB0aGlzLmZ1bmd1c05vdXJpc2htZW50ID0gY2xhbXAodGhpcy5mdW5ndXNOb3VyaXNobWVudCArIDgsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuc2NhbGVzLmFudC5oZWFsdGggPSBjbGFtcCh0aGlzLnNjYWxlcy5hbnQuaGVhbHRoICsgNCwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5hZGRCdXJzdCgnYW50JywgbHgsIGx5LCAweGZmYjg0ZCwgMzgpO1xuICAgICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnZGVwbG95Jywgc2NhbGU6ICdhbnQnIH0pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzY2FsZSA9PT0gJ2ZvcmVzdCcpIHtcbiAgICAgIGlmIChpc0RyYWcpIHJldHVybjtcbiAgICAgIC8vIEZpbmQgY2xpY2tlZCB0cmVlXG4gICAgICBsZXQgY2xpY2tlZFRyZWU6IEZvcmVzdFRyZWUgfCBudWxsID0gbnVsbDtcbiAgICAgIGxldCBiZXN0RGlzdCA9IDc4O1xuICAgICAgZm9yIChjb25zdCB0ciBvZiB0aGlzLnRyZWVzKSB7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHRyLnggLSBseCwgdHIueSAtIGx5KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBjbGlja2VkVHJlZSA9IHRyO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjbGlja2VkVHJlZSkge1xuICAgICAgICAvLyBGaW5kIHJpY2hlc3QgZG9ub3IgdHJlZSB0byBwdWxzZSBudXRyaWVudHMgZnJvbVxuICAgICAgICBsZXQgZG9ub3IgPSB0aGlzLnRyZWVzWzBdO1xuICAgICAgICBmb3IgKGNvbnN0IHRyIG9mIHRoaXMudHJlZXMpIHtcbiAgICAgICAgICBpZiAodHIuaWQgIT09IGNsaWNrZWRUcmVlLmlkICYmIHRyLm51dHJpZW50ID4gZG9ub3IubnV0cmllbnQpIHtcbiAgICAgICAgICAgIGRvbm9yID0gdHI7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMucHVsc2VzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICAgIGZyb21JZDogZG9ub3IuaWQsXG4gICAgICAgICAgdG9JZDogY2xpY2tlZFRyZWUuaWQsXG4gICAgICAgICAgdDogMCxcbiAgICAgICAgICBhbW91bnQ6IDI0LFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5zY2FsZXMuZm9yZXN0LmhlYWx0aCA9IGNsYW1wKHRoaXMuc2NhbGVzLmZvcmVzdC5oZWFsdGggKyA2LjUsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuc2NhbGVzLmZvcmVzdC5zdHJlc3MgPSBjbGFtcCh0aGlzLnNjYWxlcy5mb3Jlc3Quc3RyZXNzIC0gOSwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAzNTtcbiAgICAgICAgdGhpcy5hZGRQb3AoJ2ZvcmVzdCcsIGNsaWNrZWRUcmVlLngsIGNsaWNrZWRUcmVlLnkgLSAyMCwgJyszNSBOVVRSSUVOVCBQVUxTRScsICcjMzRlODllJyk7XG4gICAgICAgIHRoaXMuYWRkQnVyc3QoJ2ZvcmVzdCcsIGNsaWNrZWRUcmVlLngsIGNsaWNrZWRUcmVlLnksIDB4MzRlODllLCA1Mik7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdkZXBsb3knLCBzY2FsZTogJ2ZvcmVzdCcgfSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xpY2tpbmcgdGhlIGNlbnRyYWwgc29pbCBodWIgc2VuZHMgYSBuZXR3b3JrLXdpZGUgYmFsYW5jaW5nIHdhdmUgdG8gdGhlIGxvd2VzdC1udXRyaWVudCB0cmVlXG4gICAgICBsZXQgbG93ZXN0ID0gdGhpcy50cmVlc1swXTtcbiAgICAgIGxldCBoaWdoZXN0ID0gdGhpcy50cmVlc1swXTtcbiAgICAgIGZvciAoY29uc3QgdHIgb2YgdGhpcy50cmVlcykge1xuICAgICAgICBpZiAodHIubnV0cmllbnQgPCBsb3dlc3QubnV0cmllbnQpIGxvd2VzdCA9IHRyO1xuICAgICAgICBpZiAodHIubnV0cmllbnQgPiBoaWdoZXN0Lm51dHJpZW50KSBoaWdoZXN0ID0gdHI7XG4gICAgICB9XG4gICAgICBpZiAobG93ZXN0LmlkICE9PSBoaWdoZXN0LmlkKSB7XG4gICAgICAgIHRoaXMucHVsc2VzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICAgIGZyb21JZDogaGlnaGVzdC5pZCxcbiAgICAgICAgICB0b0lkOiBsb3dlc3QuaWQsXG4gICAgICAgICAgdDogMCxcbiAgICAgICAgICBhbW91bnQ6IDIwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc29pbENvbmR1Y3Rpdml0eSA9IGNsYW1wKHRoaXMuc29pbENvbmR1Y3Rpdml0eSArIDAuMDgsIDAuNSwgMS4zKTtcbiAgICAgIHRoaXMuc2NhbGVzLmZvcmVzdC5oZWFsdGggPSBjbGFtcCh0aGlzLnNjYWxlcy5mb3Jlc3QuaGVhbHRoICsgNS41LCAwLCAxMDApO1xuICAgICAgdGhpcy5zY29yZSArPSAyNTtcbiAgICAgIHRoaXMuYWRkUG9wKCdmb3Jlc3QnLCBseCwgbHkgLSAxMiwgJ01ZQ0VMSUFMIFNVUkdFJywgJyMzOGU4ZmYnKTtcbiAgICAgIHRoaXMuYWRkQnVyc3QoJ2ZvcmVzdCcsIGx4LCBseSwgMHgzOGU4ZmYsIDU4KTtcbiAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdwYXRjaCcsIHNjYWxlOiAnZm9yZXN0JyB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc2NhbGUgPT09ICdlYXJ0aCcpIHtcbiAgICAgIGlmIChpc0RyYWcpIHJldHVybjtcbiAgICAgIC8vIENoZWNrIENhcmJvbiBQbHVtZXMgZmlyc3RcbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLnBsdW1lcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgICBjb25zdCBwbCA9IHRoaXMucGx1bWVzW2ldO1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChwbC54IC0gbHgsIHBsLnkgLSBseSkgPCA1OCkge1xuICAgICAgICAgIHRoaXMucGx1bWVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICB0aGlzLnRlbXBBbm9tYWx5ID0gY2xhbXAodGhpcy50ZW1wQW5vbWFseSAtIDAuMjQsIDAsIDMuOCk7XG4gICAgICAgICAgdGhpcy5zY2FsZXMuZWFydGguaGVhbHRoID0gY2xhbXAodGhpcy5zY2FsZXMuZWFydGguaGVhbHRoICsgOC41LCAwLCAxMDApO1xuICAgICAgICAgIHRoaXMuc2NhbGVzLmVhcnRoLnN0cmVzcyA9IGNsYW1wKHRoaXMuc2NhbGVzLmVhcnRoLnN0cmVzcyAtIDEyLCAwLCAxMDApO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gNTA7XG4gICAgICAgICAgdGhpcy5hZGRQb3AoJ2VhcnRoJywgcGwueCwgcGwueSAtIDE2LCAnKzUwIENPXHUyMDgyIFNDUlVCQkVEJywgJyMzOGU4ZmYnKTtcbiAgICAgICAgICB0aGlzLmFkZEJ1cnN0KCdlYXJ0aCcsIHBsLngsIHBsLnksIDB4MzhlOGZmLCA1Nik7XG4gICAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BvcCcsIHNjYWxlOiAnZWFydGgnIH0pO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBDbG91ZCBTeXN0ZW1zIG9yIGJvb3N0IG5lYXJlc3QgY2xvdWQgZm9yIEFsYmVkbyByZWZsZWN0aW9uXG4gICAgICBsZXQgYmVzdENsb3VkID0gdGhpcy5jbG91ZHNbMF07XG4gICAgICBsZXQgYmVzdEQgPSBJbmZpbml0eTtcbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNsb3Vkcykge1xuICAgICAgICBjb25zdCBjeCA9IDQwMCArIE1hdGguY29zKGMuYW5nbGUpICogYy5vcmJpdFJhZGl1cztcbiAgICAgICAgY29uc3QgY3kgPSAyMjUgKyBNYXRoLnNpbihjLmFuZ2xlKSAqIGMub3JiaXRSYWRpdXM7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGN4IC0gbHgsIGN5IC0gbHkpO1xuICAgICAgICBpZiAoZCA8IGJlc3REKSB7XG4gICAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICAgIGJlc3RDbG91ZCA9IGM7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChiZXN0Q2xvdWQpIHtcbiAgICAgICAgYmVzdENsb3VkLmJvb3N0VGltZXIgPSA1LjU7XG4gICAgICAgIGNvbnN0IGN4ID0gNDAwICsgTWF0aC5jb3MoYmVzdENsb3VkLmFuZ2xlKSAqIGJlc3RDbG91ZC5vcmJpdFJhZGl1cztcbiAgICAgICAgY29uc3QgY3kgPSAyMjUgKyBNYXRoLnNpbihiZXN0Q2xvdWQuYW5nbGUpICogYmVzdENsb3VkLm9yYml0UmFkaXVzO1xuICAgICAgICB0aGlzLmFsYmVkbyA9IGNsYW1wKHRoaXMuYWxiZWRvICsgOSwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy50ZW1wQW5vbWFseSA9IGNsYW1wKHRoaXMudGVtcEFub21hbHkgLSAwLjE2LCAwLCAzLjgpO1xuICAgICAgICB0aGlzLnNjYWxlcy5lYXJ0aC5oZWFsdGggPSBjbGFtcCh0aGlzLnNjYWxlcy5lYXJ0aC5oZWFsdGggKyA2LjAsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMzA7XG4gICAgICAgIHRoaXMuYWRkUG9wKCdlYXJ0aCcsIGN4LCBjeSAtIDE4LCAnKzMwIEFMQkVETyBDT09MSU5HJywgJyNhNzdiZmYnKTtcbiAgICAgICAgdGhpcy5hZGRCdXJzdCgnZWFydGgnLCBjeCwgY3ksIDB4YTc3YmZmLCA1NCk7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdkZXBsb3knLCBzY2FsZTogJ2VhcnRoJyB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlZFByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ21pY3Jvbl9iaW9zcGhlcmVfcHJvZ3Jlc3MnO1xuXG5jb25zdCBERUZBVUxUX1BST0dSRVNTOiBTYXZlZFByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIGJlc3RUaW1lU2VjOiAwLFxuICBwZXRyaVRyaWVkOiBmYWxzZSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVkUHJvZ3Jlc3M+IHwgbnVsbD4oU1RPUkFHRV9LRVksIG51bGwpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfUFJPR1JFU1MgfTtcbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy5iZXN0U2NvcmUhKSkgOiAwLFxuICAgIGJlc3RUaW1lU2VjOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RUaW1lU2VjKSA/IE1hdGgubWF4KDAsIHJhdy5iZXN0VGltZVNlYyEpIDogMCxcbiAgICBwZXRyaVRyaWVkOiBCb29sZWFuKHJhdy5wZXRyaVRyaWVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RQcm9ncmVzcyhwcm9ncmVzczogU2F2ZWRQcm9ncmVzcyk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIHByb2dyZXNzKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGF0dGFjaEF1dG9TYXZlKGdldFByb2dyZXNzOiAoKSA9PiBTYXZlZFByb2dyZXNzKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTVE9SQUdFX0tFWV06IGdldFByb2dyZXNzKCkgfSksIHtcbiAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICBrZXk6IFNUT1JBR0VfS0VZLFxuICB9KTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IEJpb3NwaGVyZVNpbSB9IGZyb20gJy4uL3NpbS9CaW9zcGhlcmVTaW0nO1xuaW1wb3J0IHsgUEFORUxTLCBTQ0FMRV9PUkRFUiB9IGZyb20gJy4uL3NpbS9CaW9zcGhlcmVTaW0nO1xuaW1wb3J0IHR5cGUgeyBHYW1lTW9kZSwgU2F2ZWRQcm9ncmVzcywgU2NhbGVJZCwgVmlld01vZGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydE1vZGU6IChtb2RlOiBHYW1lTW9kZSkgPT4gdm9pZDtcbiAgb25TZWxlY3RWaWV3OiAodmlldzogVmlld01vZGUpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbn1cblxuY29uc3QgU0NBTEVfVElQUzogUmVjb3JkPFZpZXdNb2RlLCBzdHJpbmc+ID0ge1xuICBvdmVydmlldzogJ092ZXJ2aWV3OiBDbGljay90YXAgYW55IHBhbmVsIHRvIGFjdCwgb3IgcHJlc3MgMVx1MjAxMzQgLyB0YXAgdGhlIGJvdHRvbSBkb2NrIHRvIHpvb20gaW4uJyxcbiAgY2VsbDogJ0hvc3QgQ2VsbCAoMTBcdTIwN0JcdTIwNzYgbSk6IENsaWNrIG9yIGRyYWcgdG8gcmFsbHkgbWFjcm9waGFnZXMgJiBlbmd1bGYgaW52YWRpbmcgc3Bpa3kgcGF0aG9nZW5zLicsXG4gIGFudDogJ0FudCBDb2xvbnkgKDEwXHUyMDdCXHUwMEIyIG0pOiBUYXAgdG9wIGxlYWYgYWxjb3ZlcyB0byBoYXJ2ZXN0LCBib3R0b20gd2FzdGUgbW91bmRzIHRvIGNsZWFyLCBjZW50ZXIgdG8gdGVuZC4nLFxuICBmb3Jlc3Q6ICdGb3Jlc3QgV2ViICgxMFx1MDBCMiBtKTogVGFwIHN0cmVzc2VkIHRyZWVzIG9yIHRoZSBjZW50cmFsIGh1YiB0byBwdWxzZSBteWNvcnJoaXphbCBudXRyaWVudHMuJyxcbiAgZWFydGg6ICdDbGltYXRlIEVuZ2luZSAoMTBcdTIwNzcgbSk6IFRhcCBhbWJlciBDT1x1MjA4MiBwbHVtZXMgdG8gc2NydWIgY2FyYm9uICYgY2xvdWRzIHRvIGJvb3N0IGFsYmVkbyBjb29saW5nLicsXG59O1xuXG5mdW5jdGlvbiBmb3JtYXRUaW1lKHNlYzogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgcyA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioc2VjKSk7XG4gIGNvbnN0IG0gPSBNYXRoLmZsb29yKHMgLyA2MCk7XG4gIGNvbnN0IHJlbSA9IHMgJSA2MDtcbiAgcmV0dXJuIGAke1N0cmluZyhtKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhyZW0pLnBhZFN0YXJ0KDIsICcwJyl9YDtcbn1cblxuZnVuY3Rpb24gaGVhbHRoQ29sb3IoaDogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKGggPj0gNzApIHJldHVybiAnIzM0ZTg5ZSc7XG4gIGlmIChoID49IDQwKSByZXR1cm4gJyNmZmI4NGQnO1xuICByZXR1cm4gJyNmZjU2NzgnO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgdG9wQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1iYXInKSE7XG4gIHByaXZhdGUgYm90dG9tRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tZG9jaycpITtcbiAgcHJpdmF0ZSBncmFjZUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncmFjZS1iYW5uZXInKSE7XG4gIHByaXZhdGUgZ3JhY2VUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncmFjZS10aXRsZScpITtcbiAgcHJpdmF0ZSBncmFjZVN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncmFjZS1zdWInKSE7XG4gIHByaXZhdGUgZ3JhY2Vab29tQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyYWNlLXpvb20tYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY29udGV4dFRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250ZXh0LXRpcCcpITtcblxuICBwcml2YXRlIG1vZGVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RlLWJhZGdlJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBodWRTdGFiaWxpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YWJpbGl0eScpITtcbiAgcHJpdmF0ZSBodWRUaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lJykhO1xuICBwcml2YXRlIGJ0bkxhdW5jaEJpb3NwaGVyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoLWJpb3NwaGVyZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHRpdGxlQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0Qmlvc3BoZXJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1iaW9zcGhlcmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydFBldHJpID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1wZXRyaScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJSZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItcmVhc29uJykhO1xuICBwcml2YXRlIGdvU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc2NvcmUnKSE7XG4gIHByaXZhdGUgZ29UaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXRpbWUnKSE7XG4gIHByaXZhdGUgZ29CZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWJlc3QnKSE7XG4gIHByaXZhdGUgYnRuUmV0cnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR29QZXRyaSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ28tcGV0cmknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHNjYWxlQnRuczogSFRNTEJ1dHRvbkVsZW1lbnRbXSA9IFtdO1xuICBwcml2YXRlIHNjYWxlQmFyczogUmVjb3JkPFZpZXdNb2RlLCBIVE1MRWxlbWVudD47XG5cbiAgcHJpdmF0ZSBjdXJyZW50R3JhY2VUYXJnZXQ6IFNjYWxlSWQgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5zY2FsZUJhcnMgPSB7XG4gICAgICBvdmVydmlldzogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1vdmVydmlldycpISxcbiAgICAgIGNlbGw6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItY2VsbCcpISxcbiAgICAgIGFudDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1hbnQnKSEsXG4gICAgICBmb3Jlc3Q6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZm9yZXN0JykhLFxuICAgICAgZWFydGg6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZWFydGgnKSEsXG4gICAgfTtcblxuICAgIHRoaXMuc2NhbGVCdG5zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnNjYWxlLWJ0bicpKTtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnNjYWxlQnRucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCB2aWV3ID0gYnRuLmRhdGFzZXQudmlldyBhcyBWaWV3TW9kZTtcbiAgICAgICAgaWYgKHZpZXcpIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0Vmlldyh2aWV3KTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYnRuU3RhcnRCaW9zcGhlcmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0TW9kZSgnYmlvc3BoZXJlJykpO1xuICAgIHRoaXMuYnRuU3RhcnRQZXRyaS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRNb2RlKCdwZXRyaScpKTtcbiAgICB0aGlzLmJ0bkxhdW5jaEJpb3NwaGVyZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRNb2RlKCdiaW9zcGhlcmUnKSk7XG4gICAgdGhpcy5idG5SZXRyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRNb2RlKCdiaW9zcGhlcmUnKSk7XG4gICAgdGhpcy5idG5Hb1BldHJpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TdGFydE1vZGUoJ3BldHJpJykpO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlUGF1c2UoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdyYWNlWm9vbUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRHcmFjZVRhcmdldCkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFZpZXcodGhpcy5jdXJyZW50R3JhY2VUYXJnZXQpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgc2V0UmVhZHkobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0Qmlvc3BoZXJlLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydFBldHJpLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHVwZGF0ZUJlc3QocHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MpOiB2b2lkIHtcbiAgICBpZiAocHJvZ3Jlc3MuYmVzdFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3QudGV4dENvbnRlbnQgPSBgQkVTVCBIQVJNT05ZOiAke01hdGguZmxvb3IocHJvZ3Jlc3MuYmVzdFNjb3JlKX0gXHUyMDIyIExPTkdFU1QgUlVOOiAke2Zvcm1hdFRpbWUocHJvZ3Jlc3MuYmVzdFRpbWVTZWMpfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0LnRleHRDb250ZW50ID0gJ1RpcDogVHJ5IFdhcm11cCBDdWx0dXJlIChQZXRyaSBEaXNoKSBmb3IgYSBjb3p5IHplcm8tcmlzayBzYW5kYm94IGZpcnN0Lic7XG4gICAgfVxuICAgIHRoaXMuZ29CZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3IocHJvZ3Jlc3MuYmVzdFNjb3JlKSk7XG4gIH1cblxuICBzeW5jKHNpbTogQmlvc3BoZXJlU2ltLCB2aWV3OiBWaWV3TW9kZSwgcHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RpdGxlID0gc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzaW0uc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgaXNHYW1lT3ZlciA9IHNpbS5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhaXNHYW1lT3Zlcik7XG4gICAgdGhpcy50b3BCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuYm90dG9tRG9jay5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIWlzUGxheWluZyk7XG5cbiAgICBpZiAoaXNHYW1lT3Zlcikge1xuICAgICAgdGhpcy5nYW1lb3ZlclJlYXNvbi50ZXh0Q29udGVudCA9IHNpbS5jb2xsYXBzZVJlYXNvbiB8fCAnQSBjcml0aWNhbCBiaW9sb2dpY2FsIHNjYWxlIGNvbGxhcHNlZC4nO1xuICAgICAgdGhpcy5nb1Njb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3Ioc2ltLnNjb3JlKSk7XG4gICAgICB0aGlzLmdvVGltZS50ZXh0Q29udGVudCA9IGZvcm1hdFRpbWUoc2ltLmVsYXBzZWQpO1xuICAgICAgdGhpcy5nb0Jlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5tYXgoTWF0aC5mbG9vcihwcm9ncmVzcy5iZXN0U2NvcmUpLCBNYXRoLmZsb29yKHNpbS5zY29yZSkpKTtcbiAgICB9XG5cbiAgICBpZiAoIWlzUGxheWluZykge1xuICAgICAgdGhpcy5ncmFjZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gICAgICB0aGlzLmNvbnRleHRUaXAuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE1vZGUgYmFkZ2UgJiBQZXRyaSBsYXVuY2ggQ1RBXG4gICAgY29uc3QgaXNQZXRyaSA9IHNpbS5tb2RlID09PSAncGV0cmknO1xuICAgIHRoaXMubW9kZUJhZGdlLnRleHRDb250ZW50ID0gaXNQZXRyaSA/ICdQRVRSSSBESVNIIChTQUZFKScgOiBzaW0uc3luZXJneUFjdGl2ZSA/ICdTWU5FUkdZIFx1MDBENzInIDogJ0JJT1NQSEVSRSc7XG4gICAgdGhpcy5tb2RlQmFkZ2UuY2xhc3NMaXN0LnRvZ2dsZSgncGV0cmknLCBpc1BldHJpIHx8IHNpbS5zeW5lcmd5QWN0aXZlKTtcbiAgICB0aGlzLmJ0bkxhdW5jaEJpb3NwaGVyZS5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIWlzUGV0cmkpO1xuXG4gICAgLy8gVG9wIGNvdW50ZXJzXG4gICAgY29uc3QgYXZnSGVhbHRoID1cbiAgICAgIChzaW0uc2NhbGVzLmNlbGwuaGVhbHRoICtcbiAgICAgICAgc2ltLnNjYWxlcy5hbnQuaGVhbHRoICtcbiAgICAgICAgc2ltLnNjYWxlcy5mb3Jlc3QuaGVhbHRoICtcbiAgICAgICAgc2ltLnNjYWxlcy5lYXJ0aC5oZWFsdGgpIC9cbiAgICAgIDQ7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLmZsb29yKHNpbS5zY29yZSkpO1xuICAgIHRoaXMuaHVkU2NvcmUuY2xhc3NMaXN0LnRvZ2dsZSgnc3luZXJneScsIHNpbS5zeW5lcmd5QWN0aXZlKTtcbiAgICB0aGlzLmh1ZFN0YWJpbGl0eS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoYXZnSGVhbHRoKX0lYDtcbiAgICB0aGlzLmh1ZFN0YWJpbGl0eS5zdHlsZS5jb2xvciA9IGhlYWx0aENvbG9yKGF2Z0hlYWx0aCk7XG4gICAgdGhpcy5odWRUaW1lLnRleHRDb250ZW50ID0gZm9ybWF0VGltZShzaW0uZWxhcHNlZCk7XG4gICAgdGhpcy5idG5QYXVzZS50ZXh0Q29udGVudCA9IHNpbS5wYXVzZWQgPyAnUkVTVU1FJyA6ICdQQVVTRSc7XG5cbiAgICAvLyBHcmFjZSBXaW5kb3cgQmFubmVyXG4gICAgdGhpcy5jdXJyZW50R3JhY2VUYXJnZXQgPSBzaW0uZ3JhY2VTY2FsZTtcbiAgICB0aGlzLmdyYWNlQmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhc2ltLmdyYWNlQWN0aXZlKTtcbiAgICBpZiAoc2ltLmdyYWNlQWN0aXZlICYmIHNpbS5ncmFjZVNjYWxlKSB7XG4gICAgICBjb25zdCBwID0gUEFORUxTW3NpbS5ncmFjZVNjYWxlXTtcbiAgICAgIHRoaXMuZ3JhY2VUaXRsZS50ZXh0Q29udGVudCA9IGBHUkFDRSBXSU5ET1cgXHUyMDE0ICR7c2ltLmdyYWNlUmVtYWluaW5nLnRvRml4ZWQoMSl9c2A7XG4gICAgICB0aGlzLmdyYWNlU3ViLnRleHRDb250ZW50ID0gYCR7cC5sYWJlbH0gY3JpdGljYWwgKCR7TWF0aC5yb3VuZChzaW0uc2NhbGVzW3NpbS5ncmFjZVNjYWxlXS5oZWFsdGgpfSUpISBQYXRjaCBhYm92ZSA0NSUgdG8gc3RhYmlsaXplLmA7XG4gICAgICB0aGlzLmdyYWNlWm9vbUJ0bi50ZXh0Q29udGVudCA9IHZpZXcgPT09IHNpbS5ncmFjZVNjYWxlID8gJ1BBVENIIE5PVyEnIDogYFpPT00gVE8gJHtwLmxhYmVsfWA7XG4gICAgfVxuXG4gICAgLy8gQ29udGV4dCBUaXAgKHNob3cgd2hlbiB6b29tZWQgaW50byBhIHNjYWxlIG9yIGluIFBldHJpIERpc2gsIGhpZGUgZHVyaW5nIEdyYWNlIEJhbm5lciB0byBhdm9pZCBzdGFja2luZyBjbHV0dGVyKVxuICAgIGNvbnN0IHNob3dUaXAgPSAhc2ltLmdyYWNlQWN0aXZlICYmICh2aWV3ICE9PSAnb3ZlcnZpZXcnIHx8IGlzUGV0cmkpO1xuICAgIHRoaXMuY29udGV4dFRpcC5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIXNob3dUaXApO1xuICAgIGlmIChzaG93VGlwKSB7XG4gICAgICB0aGlzLmNvbnRleHRUaXAudGV4dENvbnRlbnQgPSBpc1BldHJpICYmIHZpZXcgPT09ICdvdmVydmlldydcbiAgICAgICAgPyAnV2FybXVwIEN1bHR1cmUgKFplcm8tUmlzayk6IFRhcCBhbnkgcGFuZWwgb3Igem9vbSAxXHUyMDEzNCB0byBwcmFjdGljZSB0b29scyBmcmVlbHkuJ1xuICAgICAgICA6IFNDQUxFX1RJUFNbdmlld107XG4gICAgfVxuXG4gICAgLy8gQm90dG9tIERvY2sgYmFycyAmIGFjdGl2ZS9jcml0aWNhbCBoaWdobGlnaHRzXG4gICAgdGhpcy5zY2FsZUJhcnMub3ZlcnZpZXcuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKGF2Z0hlYWx0aCl9JWA7XG4gICAgdGhpcy5zY2FsZUJhcnMub3ZlcnZpZXcuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gaGVhbHRoQ29sb3IoYXZnSGVhbHRoKTtcblxuICAgIGZvciAoY29uc3QgcyBvZiBTQ0FMRV9PUkRFUikge1xuICAgICAgY29uc3QgaCA9IE1hdGgucm91bmQoc2ltLnNjYWxlc1tzXS5oZWFsdGgpO1xuICAgICAgdGhpcy5zY2FsZUJhcnNbc10uc3R5bGUud2lkdGggPSBgJHtofSVgO1xuICAgICAgdGhpcy5zY2FsZUJhcnNbc10uc3R5bGUuYmFja2dyb3VuZENvbG9yID0gaGVhbHRoQ29sb3IoaCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5zY2FsZUJ0bnMpIHtcbiAgICAgIGNvbnN0IHYgPSBidG4uZGF0YXNldC52aWV3IGFzIFZpZXdNb2RlO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHYgPT09IHZpZXcpO1xuICAgICAgY29uc3QgaXNDcml0ID0gdiAhPT0gJ292ZXJ2aWV3JyAmJiBzaW0uc2NhbGVzW3YgYXMgU2NhbGVJZF0uaGVhbHRoIDw9IDI4O1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2NyaXRpY2FsJywgaXNDcml0KTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFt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QUk7QUFBQSxVQUNaLE1BQU0sSUFBSTtBQUFBLFVBQ1Y7QUFBQSxVQUNBLE9BQU8sS0FBSyxNQUFNLElBQUksS0FBSztBQUFBLFVBQzNCLE9BQU8sSUFBSSxXQUFXLGFBQWEsSUFBSTtBQUFBLFVBQ3ZDLFNBQVMsT0FBTyxJQUFJLFFBQVEsUUFBUSxDQUFDLENBQUM7QUFBQSxVQUN0QyxRQUFRLElBQUk7QUFBQSxVQUNaLGFBQWEsSUFBSTtBQUFBLFVBQ2pCLFlBQVksSUFBSTtBQUFBLFVBQ2hCLGdCQUFnQixPQUFPLElBQUksZUFBZSxRQUFRLENBQUMsQ0FBQztBQUFBLFVBQ3BELGVBQWUsSUFBSTtBQUFBLFVBQ25CLFFBQVE7QUFBQSxZQUNOLE1BQU0sRUFBRSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQUEsWUFDM0IsS0FBSyxFQUFFLEdBQUcsSUFBSSxPQUFPLElBQUk7QUFBQSxZQUN6QixRQUFRLEVBQUUsR0FBRyxJQUFJLE9BQU8sT0FBTztBQUFBLFlBQy9CLE9BQU8sRUFBRSxHQUFHLElBQUksT0FBTyxNQUFNO0FBQUEsVUFDL0I7QUFBQSxVQUNBLFFBQVE7QUFBQSxZQUNOLEdBQUcsWUFBWSxJQUFJLFlBQVksSUFBSTtBQUFBLFlBQ25DLEdBQUcsWUFBWSxJQUFJLFlBQVksSUFBSTtBQUFBLFlBQ25DLFlBQVk7QUFBQSxVQUNkO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxTQUFTLElBQUk7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLE1BQU0sQ0FBQztBQUN0RCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBSSxLQUFLLE1BQU07QUFBQSxRQUNqQjtBQUNBLFlBQUksVUFBVTtBQUNaLGNBQUksS0FBSyxLQUFLLFNBQVMsTUFBTSxRQUFRO0FBQUEsUUFDdkM7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTO0FBQUEsTUFDZjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFFBQVEsTUFBZ0I7QUFDdEIsa0JBQVUsUUFBUSxJQUFJO0FBQUEsTUFDeEI7QUFBQSxNQUNBLFVBQVUsTUFBZ0I7QUFDeEIsa0JBQVUsVUFBVSxJQUFJO0FBQUEsTUFDMUI7QUFBQSxNQUNBLG9CQUFvQixPQUFnQjtBQUNsQyxZQUFJLG9CQUFvQixLQUFLO0FBQUEsTUFDL0I7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJkIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
