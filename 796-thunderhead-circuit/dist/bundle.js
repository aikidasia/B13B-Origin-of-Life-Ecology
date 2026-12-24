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

  // ../tmp/pf-build-phaser-shim-9Fj7e2/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-9Fj7e2/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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
  var StormAudio = class {
    manager;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "thunderhead_circuit_muted",
        defaultSfxMinGapMs: 45
      });
    }
    preload() {
      if (this.loaded) return Promise.resolve();
      if (this.loadingPromise) return this.loadingPromise;
      this.loadingPromise = this.manager.load({
        bgm: "assets/audio/bgm_storm.mp3",
        place: "assets/audio/sfx_place.wav",
        rotate: "assets/audio/sfx_rotate.wav",
        rod: "assets/audio/sfx_rod.wav",
        discharge: "assets/audio/sfx_discharge.wav",
        faraday: "assets/audio/sfx_faraday.wav",
        vent: "assets/audio/sfx_vent.wav",
        surge: "assets/audio/sfx_surge.wav",
        lockout: "assets/audio/sfx_lockout.wav",
        damage: "assets/audio/sfx_damage.wav",
        wave: "assets/audio/sfx_wave.wav"
      }).then(() => {
        this.loaded = true;
      }).catch(() => {
        this.loaded = true;
      });
      return this.loadingPromise;
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      void this.preload().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
        }
      });
    }
    play(key, opts) {
      if (!this.loaded) return;
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.78,
        jitter: opts?.jitter ?? 0.06
      });
    }
    toggleMute() {
      this.manager.unlock();
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };
  var stormAudio = new StormAudio();

  // src/types.ts
  var DIR_N = 1;
  var DIR_E = 2;
  var DIR_S = 4;
  var DIR_W = 8;
  var GRID_COLS = 9;
  var GRID_ROWS = 7;

  // src/simulation.ts
  var NEIGHBORS = [
    { dc: 0, dr: -1, dir: DIR_N, opp: DIR_S },
    { dc: 1, dr: 0, dir: DIR_E, opp: DIR_W },
    { dc: 0, dr: 1, dir: DIR_S, opp: DIR_N },
    { dc: -1, dr: 0, dir: DIR_W, opp: DIR_E }
  ];
  var ROTATE_SHAPES = [
    DIR_N | DIR_S,
    DIR_E | DIR_W,
    DIR_N | DIR_E,
    DIR_E | DIR_S,
    DIR_S | DIR_W,
    DIR_W | DIR_N,
    DIR_N | DIR_E | DIR_S,
    DIR_E | DIR_S | DIR_W,
    DIR_S | DIR_W | DIR_N,
    DIR_W | DIR_N | DIR_E,
    DIR_N | DIR_E | DIR_S | DIR_W
  ];
  var ThunderheadSim = class {
    screen = "title";
    wave = 1;
    waveDischarges = 0;
    waveTarget = 5;
    score = 0;
    integrity = 100;
    surgeMeter = 0;
    lockoutTimer = 0;
    rodsAvailable = 3;
    selectedTool = "wire";
    groundedCount = 0;
    faradayCount = 0;
    paused = false;
    cursor = { col: 4, row: 3 };
    grid = [];
    events = [];
    rngState = 1337;
    constructor() {
      this.initEmptyGrid();
      this.setupWave(1, true);
    }
    rand() {
      let x = this.rngState | 0;
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      this.rngState = x;
      return (x >>> 0) % 1e4 / 1e4;
    }
    initEmptyGrid() {
      this.grid = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        const row = [];
        for (let c = 0; c < GRID_COLS; c++) {
          row.push(this.makeCell(c, r, "empty"));
        }
        this.grid.push(row);
      }
    }
    makeCell(col, row, kind) {
      return {
        col,
        row,
        kind,
        mask: 0,
        charge: 0,
        chargeRate: 0,
        overload: 0,
        ventCooldown: 0,
        rodCharges: kind === "rod" ? 2 : 0,
        hasGroundedPath: false,
        energized: false,
        faradayShielded: false,
        flashTimer: 0,
        damageTimer: 0
      };
    }
    getCell(col, row) {
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      return this.grid[row][col];
    }
    startNewGame() {
      this.rngState = 42079 + Math.floor(Date.now() % 1e4);
      this.screen = "playing";
      this.wave = 1;
      this.waveDischarges = 0;
      this.waveTarget = 5;
      this.score = 0;
      this.integrity = 100;
      this.surgeMeter = 0;
      this.lockoutTimer = 0;
      this.rodsAvailable = 3;
      this.selectedTool = "wire";
      this.groundedCount = 0;
      this.faradayCount = 0;
      this.paused = false;
      this.events = [];
      this.setupWave(1, false);
    }
    setupWave(waveNum, isTitlePreview) {
      this.wave = waveNum;
      this.waveDischarges = 0;
      this.waveTarget = 4 + waveNum;
      this.initEmptyGrid();
      const baseRate = 6.2 + (waveNum - 1) * 1.45;
      if (waveNum === 1) {
        this.placeSpecial(1, 1, "storm", baseRate, 28);
        this.placeSpecial(7, 1, "storm", baseRate * 0.92, 10);
        this.placeSpecial(1, 5, "ground");
        this.placeSpecial(7, 5, "ground");
        this.placeSpecial(4, 3, "observatory");
        this.placeSpecial(2, 3, "car");
        this.placeSpecial(6, 3, "airplane");
        this.setWire(1, 2, DIR_N | DIR_S);
        this.setWire(1, 3, DIR_N | DIR_S);
        if (isTitlePreview) {
          this.setWire(1, 4, DIR_N | DIR_S);
          this.setWire(7, 2, DIR_N | DIR_S);
          this.setWire(7, 3, DIR_N | DIR_S);
          this.setWire(7, 4, DIR_N | DIR_S);
        }
      } else {
        const occupied = /* @__PURE__ */ new Set();
        const key = (c, r) => `${c},${r}`;
        const take = (c, r) => {
          if (c < 0 || c >= GRID_COLS || r < 0 || r >= GRID_ROWS) return false;
          if (occupied.has(key(c, r))) return false;
          occupied.add(key(c, r));
          return true;
        };
        const groundCount = waveNum >= 4 ? 3 : 2;
        const groundCandidates = [
          { col: 1, row: 5 },
          { col: 7, row: 5 },
          { col: 4, row: 6 },
          { col: 0, row: 4 },
          { col: 8, row: 4 }
        ];
        this.shuffle(groundCandidates);
        for (let i = 0; i < groundCount && i < groundCandidates.length; i++) {
          const g = groundCandidates[i];
          if (take(g.col, g.row)) {
            this.placeSpecial(g.col, g.row, "ground");
          }
        }
        const obsCount = Math.min(3, 1 + Math.floor(waveNum / 2));
        const obsCandidates = [
          { col: 4, row: 3 },
          { col: 3, row: 4 },
          { col: 5, row: 4 },
          { col: 4, row: 2 }
        ];
        this.shuffle(obsCandidates);
        for (let i = 0; i < obsCount && i < obsCandidates.length; i++) {
          const o = obsCandidates[i];
          if (take(o.col, o.row)) {
            this.placeSpecial(o.col, o.row, "observatory");
          }
        }
        const vehicleSpots = [
          { col: 2, row: 3 },
          { col: 6, row: 3 },
          { col: 2, row: 2 },
          { col: 6, row: 2 },
          { col: 3, row: 2 },
          { col: 5, row: 2 }
        ];
        this.shuffle(vehicleSpots);
        let placedCars = 0;
        let placedPlanes = 0;
        const targetVehicles = Math.min(4, 2 + Math.floor(waveNum / 3));
        for (const spot of vehicleSpots) {
          if (placedCars + placedPlanes >= targetVehicles) break;
          if (!take(spot.col, spot.row)) continue;
          if (placedCars <= placedPlanes) {
            this.placeSpecial(spot.col, spot.row, "car");
            placedCars++;
          } else {
            this.placeSpecial(spot.col, spot.row, "airplane");
            placedPlanes++;
          }
        }
        const stormCount = Math.min(4, 2 + Math.floor((waveNum - 1) / 2));
        const stormSpots = [
          { col: 1, row: 0 },
          { col: 7, row: 0 },
          { col: 4, row: 0 },
          { col: 0, row: 1 },
          { col: 8, row: 1 },
          { col: 2, row: 0 },
          { col: 6, row: 0 }
        ];
        this.shuffle(stormSpots);
        for (let i = 0; i < stormCount && i < stormSpots.length; i++) {
          const s = stormSpots[i];
          if (take(s.col, s.row)) {
            const stagger = i * 18 % 45;
            const jitter = 0.88 + this.rand() * 0.24;
            this.placeSpecial(s.col, s.row, "storm", baseRate * jitter, stagger);
          }
        }
      }
      this.recomputeLivePaths();
    }
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(this.rand() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
    }
    placeSpecial(col, row, kind, chargeRate = 0, initialCharge = 0) {
      const cell = this.makeCell(col, row, kind);
      cell.chargeRate = chargeRate;
      cell.charge = initialCharge;
      if (kind === "storm" || kind === "ground" || kind === "rod") {
        cell.mask = DIR_N | DIR_E | DIR_S | DIR_W;
      }
      this.grid[row][col] = cell;
    }
    setWire(col, row, mask) {
      const cell = this.makeCell(col, row, "wire");
      cell.mask = mask;
      this.grid[row][col] = cell;
    }
    isConductive(cell) {
      if (!cell) return false;
      return cell.kind === "wire" || cell.kind === "storm" || cell.kind === "ground" || cell.kind === "rod";
    }
    interactCell(col, row, overrideTool, isDrag = false, prevCoord) {
      if (this.screen !== "playing" || this.paused) return false;
      if (this.lockoutTimer > 0) {
        if (!isDrag) {
          this.events.push({ type: "lockout", col, row, label: "LOCKED OUT" });
        }
        return false;
      }
      const cell = this.getCell(col, row);
      if (!cell) return false;
      const tool = overrideTool ?? this.selectedTool;
      this.cursor = { col, row };
      if (cell.kind === "storm" && (tool === "vent" || tool === "wire" && !isDrag)) {
        return this.ventStormCell(cell);
      }
      if (tool === "erase") {
        if (cell.kind === "wire") {
          this.grid[row][col] = this.makeCell(col, row, "empty");
          this.recomputeLivePaths();
          this.events.push({ type: "erase", col, row });
          return true;
        }
        return false;
      }
      if (tool === "rod") {
        if (cell.kind === "empty" && this.rodsAvailable > 0) {
          this.rodsAvailable--;
          this.placeSpecial(col, row, "rod");
          this.connectNeighborsTo(col, row);
          this.recomputeLivePaths();
          this.events.push({ type: "rod", col, row, label: "ROD DEPLOYED" });
          return true;
        }
        return false;
      }
      if (tool === "wire") {
        if (cell.kind === "empty") {
          let mask = 0;
          if (prevCoord) {
            const dc = prevCoord.col - col;
            const dr = prevCoord.row - row;
            const nb = NEIGHBORS.find((n) => n.dc === dc && n.dr === dr);
            if (nb) {
              mask |= nb.dir;
              const prevCell = this.getCell(prevCoord.col, prevCoord.row);
              if (prevCell && prevCell.kind === "wire") {
                prevCell.mask |= nb.opp;
              }
            }
          }
          for (const n of NEIGHBORS) {
            const adj = this.getCell(col + n.dc, row + n.dr);
            if (adj && this.isConductive(adj)) {
              mask |= n.dir;
              if (adj.kind === "wire") {
                adj.mask |= n.opp;
              }
            }
          }
          if (mask === 0) {
            mask = DIR_E | DIR_W;
          }
          this.setWire(col, row, mask);
          this.recomputeLivePaths();
          this.events.push({ type: "place", col, row });
          return true;
        } else if (cell.kind === "wire") {
          if (isDrag && prevCoord) {
            const dc = prevCoord.col - col;
            const dr = prevCoord.row - row;
            const nb = NEIGHBORS.find((n) => n.dc === dc && n.dr === dr);
            if (nb) {
              const before = cell.mask;
              cell.mask |= nb.dir;
              const prevCell = this.getCell(prevCoord.col, prevCoord.row);
              if (prevCell && prevCell.kind === "wire") {
                prevCell.mask |= nb.opp;
              }
              if (cell.mask !== before) {
                this.recomputeLivePaths();
                this.events.push({ type: "place", col, row });
                return true;
              }
            }
            return false;
          } else if (!isDrag) {
            const rotated = this.rotateMaskCW(cell.mask);
            if (rotated === cell.mask) {
              const idx = ROTATE_SHAPES.indexOf(cell.mask);
              cell.mask = ROTATE_SHAPES[(idx + 1) % ROTATE_SHAPES.length];
            } else {
              cell.mask = rotated;
            }
            this.recomputeLivePaths();
            this.events.push({ type: "rotate", col, row });
            return true;
          }
        }
      }
      return false;
    }
    connectNeighborsTo(col, row) {
      for (const n of NEIGHBORS) {
        const adj = this.getCell(col + n.dc, row + n.dr);
        if (adj && adj.kind === "wire") {
          adj.mask |= n.opp;
        }
      }
    }
    rotateMaskCW(mask) {
      let next = 0;
      if (mask & DIR_N) next |= DIR_E;
      if (mask & DIR_E) next |= DIR_S;
      if (mask & DIR_S) next |= DIR_W;
      if (mask & DIR_W) next |= DIR_N;
      return next;
    }
    ventStormCell(cell) {
      if (cell.ventCooldown > 0 || cell.charge < 8) return false;
      cell.charge = Math.max(0, cell.charge - 30);
      cell.ventCooldown = 1.25;
      cell.flashTimer = 0.3;
      this.score += 25;
      this.events.push({
        type: "vent",
        col: cell.col,
        row: cell.row,
        value: 25,
        label: "UPDRAFT VENTED"
      });
      return true;
    }
    triggerReadyDischarges() {
      if (this.screen !== "playing" || this.paused || this.lockoutTimer > 0) return false;
      let fired = false;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid[r][c];
          if (cell.kind === "storm" && cell.hasGroundedPath && cell.charge >= 55) {
            this.executeStormDischarge(cell);
            fired = true;
          }
        }
      }
      return fired;
    }
    countReadyDischarges() {
      let count = 0;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid[r][c];
          if (cell.kind === "storm" && cell.hasGroundedPath && cell.charge >= 55) {
            count++;
          }
        }
      }
      return count;
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.1);
      if (this.paused) return;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid[r][c];
          if (cell.flashTimer > 0) cell.flashTimer = Math.max(0, cell.flashTimer - clampedDt);
          if (cell.damageTimer > 0) cell.damageTimer = Math.max(0, cell.damageTimer - clampedDt);
          if (cell.ventCooldown > 0) cell.ventCooldown = Math.max(0, cell.ventCooldown - clampedDt);
          if (cell.kind === "wire" && cell.overload > 0) {
            cell.overload = Math.max(0, cell.overload - 9.5 * clampedDt);
          }
        }
      }
      if (this.screen === "title") {
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c < GRID_COLS; c++) {
            const cell = this.grid[r][c];
            if (cell.kind === "storm") {
              cell.charge += 12 * clampedDt;
              if (cell.charge >= 100) {
                cell.charge = 0;
                const path = this.findGroundedPath(cell.col, cell.row);
                if (path) {
                  this.events.push({ type: "discharge", col: cell.col, row: cell.row, path });
                }
              }
            }
          }
        }
        return;
      }
      if (this.screen !== "playing") return;
      if (this.lockoutTimer > 0) {
        this.lockoutTimer = Math.max(0, this.lockoutTimer - clampedDt);
        if (this.lockoutTimer === 0) {
          this.surgeMeter = 22;
          for (let r = 0; r < GRID_ROWS; r++) {
            for (let c = 0; c < GRID_COLS; c++) {
              const cell = this.grid[r][c];
              if (cell.kind === "wire") {
                cell.overload = Math.max(0, cell.overload - 45);
              }
            }
          }
        }
      } else if (this.surgeMeter > 0) {
        this.surgeMeter = Math.max(0, this.surgeMeter - 5.5 * clampedDt);
      }
      const readyToFire = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid[r][c];
          if (cell.kind === "storm") {
            cell.charge += cell.chargeRate * clampedDt;
            if (cell.charge >= 100) {
              readyToFire.push(cell);
            }
          }
        }
      }
      for (const stormCell of readyToFire) {
        if (this.screen !== "playing") break;
        this.executeStormDischarge(stormCell);
      }
    }
    executeStormDischarge(stormCell) {
      stormCell.charge = 0;
      stormCell.flashTimer = 0.55;
      const path = this.findGroundedPath(stormCell.col, stormCell.row);
      if (path && path.length >= 2) {
        this.groundedCount++;
        this.waveDischarges++;
        this.score += 100;
        const overloadedWires = [];
        const shieldedVehicles = /* @__PURE__ */ new Set();
        for (const coord of path) {
          const c = this.getCell(coord.col, coord.row);
          if (!c) continue;
          c.flashTimer = 0.55;
          if (c.kind === "wire") {
            c.overload += 36;
            if (c.overload > 100) {
              overloadedWires.push(c);
            }
            for (const n of NEIGHBORS) {
              const adj = this.getCell(c.col + n.dc, c.row + n.dr);
              if (adj && (adj.kind === "car" || adj.kind === "airplane")) {
                shieldedVehicles.add(adj);
              }
            }
          }
        }
        this.events.push({
          type: "discharge",
          col: stormCell.col,
          row: stormCell.row,
          path,
          value: 100,
          label: "GROUNDED +100"
        });
        for (const v of shieldedVehicles) {
          this.faradayCount++;
          this.score += 150;
          v.flashTimer = 0.7;
          this.events.push({
            type: "faraday",
            col: v.col,
            row: v.row,
            value: 150,
            label: "FARADAY +150"
          });
        }
        if (overloadedWires.length > 0) {
          this.triggerCascadingSurge(overloadedWires);
        }
        if (this.waveDischarges >= this.waveTarget && this.screen === "playing") {
          const nextWave = this.wave + 1;
          this.score += 250 * this.wave;
          this.integrity = Math.min(100, this.integrity + 12);
          this.rodsAvailable = Math.min(5, this.rodsAvailable + 2);
          this.surgeMeter = Math.max(0, this.surgeMeter - 25);
          this.events.push({
            type: "waveClear",
            value: nextWave,
            label: `SQUALL CLEARED \u2014 WAVE ${nextWave}`
          });
          this.setupWave(nextWave, false);
        }
        return;
      }
      const targets = this.collectVulnerableTargets();
      const primaryTarget = this.findNearestCell(stormCell, targets);
      const interceptor = this.findInterceptingRod(stormCell, primaryTarget);
      if (interceptor) {
        interceptor.rodCharges--;
        interceptor.flashTimer = 0.65;
        this.score += 75;
        this.groundedCount++;
        this.waveDischarges++;
        this.addSurge(12);
        this.events.push({
          type: "intercept",
          col: stormCell.col,
          row: stormCell.row,
          target: { col: interceptor.col, row: interceptor.row },
          value: 75,
          label: "ROD INTERCEPT +75"
        });
        if (interceptor.rodCharges <= 0) {
          this.grid[interceptor.row][interceptor.col] = this.makeCell(
            interceptor.col,
            interceptor.row,
            "empty"
          );
          this.recomputeLivePaths();
        }
        if (this.waveDischarges >= this.waveTarget && this.screen === "playing") {
          const nextWave = this.wave + 1;
          this.score += 250 * this.wave;
          this.integrity = Math.min(100, this.integrity + 12);
          this.rodsAvailable = Math.min(5, this.rodsAvailable + 2);
          this.events.push({
            type: "waveClear",
            value: nextWave,
            label: `SQUALL CLEARED \u2014 WAVE ${nextWave}`
          });
          this.setupWave(nextWave, false);
        }
        return;
      }
      const victim = primaryTarget ?? stormCell;
      const dmg = victim.kind === "observatory" ? 20 : 15;
      victim.damageTimer = 0.65;
      this.integrity = Math.max(0, this.integrity - dmg);
      this.addSurge(34);
      this.events.push({
        type: "damage",
        col: stormCell.col,
        row: stormCell.row,
        target: { col: victim.col, row: victim.row },
        value: dmg,
        label: `STRIKE -${dmg}%`
      });
      if (this.integrity <= 0) {
        this.screen = "gameover";
        this.events.push({ type: "gameover" });
      }
    }
    triggerCascadingSurge(overloadedWires) {
      const surgeDrain = Math.min(18, 6 + overloadedWires.length * 3);
      this.integrity = Math.max(0, this.integrity - surgeDrain);
      this.addSurge(26 + overloadedWires.length * 10);
      for (const w of overloadedWires) {
        w.overload = 85;
        w.damageTimer = 0.6;
        for (const n of NEIGHBORS) {
          const adj = this.getCell(w.col + n.dc, w.row + n.dr);
          if (adj && adj.kind === "wire") {
            adj.overload = Math.min(115, adj.overload + 24);
            adj.damageTimer = 0.45;
          }
        }
      }
      const first = overloadedWires[0];
      this.events.push({
        type: "surge",
        col: first.col,
        row: first.row,
        value: surgeDrain,
        label: `CASCADING SURGE -${surgeDrain}%`
      });
      if (this.integrity <= 0) {
        this.screen = "gameover";
        this.events.push({ type: "gameover" });
      }
    }
    addSurge(amount) {
      if (this.lockoutTimer > 0) return;
      this.surgeMeter = Math.min(100, this.surgeMeter + amount);
      if (this.surgeMeter >= 100) {
        this.lockoutTimer = 3.5;
        this.events.push({
          type: "lockout",
          label: "SYSTEM LOCKOUT!"
        });
      }
    }
    collectVulnerableTargets() {
      const list = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid[r][c];
          if (cell.kind === "observatory" || cell.kind === "car" || cell.kind === "airplane") {
            list.push(cell);
          }
        }
      }
      return list;
    }
    findNearestCell(from, list) {
      let best = null;
      let bestDist = Infinity;
      for (const item of list) {
        const d = Math.hypot(item.col - from.col, item.row - from.row);
        if (d < bestDist) {
          bestDist = d;
          best = item;
        }
      }
      return best;
    }
    findInterceptingRod(storm, target) {
      const rods = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid[r][c];
          if (cell.kind === "rod" && cell.rodCharges > 0) {
            rods.push(cell);
          }
        }
      }
      for (const rod of rods) {
        const nearTarget = target !== null && Math.abs(rod.col - target.col) <= 1 && Math.abs(rod.row - target.row) <= 1;
        const nearStorm = Math.abs(rod.col - storm.col) <= 1 && Math.abs(rod.row - storm.row) <= 1;
        if (nearTarget || nearStorm) {
          return rod;
        }
      }
      return null;
    }
    findGroundedPath(startCol, startRow) {
      const start = this.getCell(startCol, startRow);
      if (!start) return null;
      const queue = [{ col: startCol, row: startRow }];
      const parent = /* @__PURE__ */ new Map();
      const key = (c, r) => `${c},${r}`;
      parent.set(key(startCol, startRow), null);
      while (queue.length > 0) {
        const curr = queue.shift();
        const currCell = this.getCell(curr.col, curr.row);
        if (!currCell) continue;
        if ((curr.col !== startCol || curr.row !== startRow) && (currCell.kind === "ground" || currCell.kind === "rod")) {
          const path = [];
          let node = curr;
          while (node) {
            path.push(node);
            node = parent.get(key(node.col, node.row)) ?? null;
          }
          path.reverse();
          return path;
        }
        for (const n of NEIGHBORS) {
          if ((currCell.mask & n.dir) === 0) continue;
          const nc = curr.col + n.dc;
          const nr = curr.row + n.dr;
          const nextCell = this.getCell(nc, nr);
          if (!nextCell) continue;
          if (!this.isConductive(nextCell)) continue;
          if (nextCell.kind === "storm") continue;
          if ((nextCell.mask & n.opp) === 0) continue;
          const nKey = key(nc, nr);
          if (parent.has(nKey)) continue;
          parent.set(nKey, curr);
          queue.push({ col: nc, row: nr });
        }
      }
      return null;
    }
    recomputeLivePaths() {
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid[r][c];
          cell.hasGroundedPath = false;
          cell.energized = false;
          cell.faradayShielded = false;
        }
      }
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid[r][c];
          if (cell.kind !== "storm") continue;
          const path = this.findGroundedPath(c, r);
          if (path) {
            cell.hasGroundedPath = true;
            for (const p of path) {
              const pc = this.getCell(p.col, p.row);
              if (!pc) continue;
              pc.energized = true;
              if (pc.kind === "wire") {
                for (const n of NEIGHBORS) {
                  const adj = this.getCell(pc.col + n.dc, pc.row + n.dr);
                  if (adj && (adj.kind === "car" || adj.kind === "airplane")) {
                    adj.faradayShielded = true;
                  }
                }
              }
            }
          }
        }
      }
    }
    drainEvents() {
      if (this.events.length === 0) return [];
      const copy = this.events;
      this.events = [];
      return copy;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        wave: this.wave,
        waveDischarges: this.waveDischarges,
        waveTarget: this.waveTarget,
        score: this.score,
        integrity: Math.round(this.integrity),
        surgeMeter: Math.round(this.surgeMeter),
        lockoutTimer: Number(this.lockoutTimer.toFixed(2)),
        rodsAvailable: this.rodsAvailable,
        selectedTool: this.selectedTool,
        groundedCount: this.groundedCount,
        faradayCount: this.faradayCount,
        readyDischarges: this.countReadyDischarges(),
        lives: Math.max(0, Math.ceil(this.integrity / 20)),
        player: { ...this.cursor }
      };
    }
  };

  // src/ui.ts
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestWave: 1
  };
  var GameUI = class {
    callbacks;
    records = { ...DEFAULT_RECORDS };
    waveBannerTimer = 0;
    unsubscribeAutoSave = null;
    // DOM elements
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudWave = document.getElementById("hud-wave");
    hudWaveProg = document.getElementById("hud-wave-prog");
    hudIntegrityVal = document.getElementById("hud-integrity-val");
    hudIntegrityBar = document.getElementById("hud-integrity-bar");
    hudSurgeVal = document.getElementById("hud-surge-val");
    hudSurgeBar = document.getElementById("hud-surge-bar");
    hudScore = document.getElementById("hud-score");
    rodCount = document.getElementById("rod-count");
    btnMute = document.getElementById("btn-mute");
    btnDischarge = document.getElementById("btn-discharge");
    bannerLockout = document.getElementById("banner-lockout");
    bannerWave = document.getElementById("banner-wave");
    controlHint = document.getElementById("control-hint");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    titleBestWave = document.getElementById("title-best-wave");
    titleHighScore = document.getElementById("title-high-score");
    gameoverOverlay = document.getElementById("gameover-overlay");
    goWave = document.getElementById("go-wave");
    goScore = document.getElementById("go-score");
    goGrounded = document.getElementById("go-grounded");
    goFaraday = document.getElementById("go-faraday");
    goBestWave = document.getElementById("go-best-wave");
    goHighScore = document.getElementById("go-high-score");
    btnRestart = document.getElementById("btn-restart");
    toolButtons = {
      wire: document.getElementById("tool-wire"),
      rod: document.getElementById("tool-rod"),
      vent: document.getElementById("tool-vent"),
      erase: document.getElementById("tool-erase")
    };
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
      this.applyDeviceCopy();
      void this.hydrateRecords();
    }
    applyDeviceCopy() {
      const coarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (coarse) {
        this.controlHint.textContent = "Tap/drag cells to route wires \xB7 Tap wire to rotate \xB7 Tap storm to vent";
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        if (this.btnStart.disabled) return;
        stormAudio.unlockAndStartBgm();
        this.callbacks.onStart();
      });
      this.titleOverlay.addEventListener("click", (ev) => {
        if (ev.target === this.titleOverlay && !this.btnStart.disabled) {
          stormAudio.unlockAndStartBgm();
          this.callbacks.onStart();
        }
      });
      this.btnRestart.addEventListener("click", () => {
        stormAudio.unlockAndStartBgm();
        this.callbacks.onRestart();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = stormAudio.toggleMute();
        this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
      });
      this.btnDischarge.addEventListener("click", () => {
        stormAudio.unlockAndStartBgm();
        this.callbacks.onTriggerDischarge();
      });
      Object.keys(this.toolButtons).forEach((tool) => {
        this.toolButtons[tool].addEventListener("click", () => {
          stormAudio.unlockAndStartBgm();
          this.callbacks.onSelectTool(tool);
        });
      });
    }
    async hydrateRecords() {
      try {
        const loaded = await loadState(
          "thunderhead_records_v1",
          DEFAULT_RECORDS
        );
        if (loaded && typeof loaded === "object") {
          this.records = {
            highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
            bestWave: Number.isFinite(loaded.bestWave) ? Math.max(1, loaded.bestWave) : 1
          };
        }
      } catch {
        this.records = { ...DEFAULT_RECORDS };
      }
      this.updateRecordLabels();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({ thunderhead_records_v1: this.records }),
        { intervalMs: 12e3 }
      );
    }
    setSceneReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "START GAME";
      this.btnMute.textContent = stormAudio.isMuted() ? "SFX OFF" : "SFX ON";
    }
    showWaveBanner(text) {
      this.bannerWave.textContent = text;
      this.bannerWave.classList.add("show");
      this.waveBannerTimer = 2.6;
    }
    commitRecords(score, wave) {
      let changed = false;
      if (score > this.records.highScore) {
        this.records.highScore = score;
        changed = true;
      }
      if (wave > this.records.bestWave) {
        this.records.bestWave = wave;
        changed = true;
      }
      this.updateRecordLabels();
      if (changed) {
        void saveState("thunderhead_records_v1", this.records);
      }
    }
    updateRecordLabels() {
      this.titleHighScore.textContent = String(this.records.highScore);
      this.titleBestWave.textContent = String(this.records.bestWave);
      this.goHighScore.textContent = String(this.records.highScore);
      this.goBestWave.textContent = String(this.records.bestWave);
    }
    update(state, dt) {
      const isTitle = state.screen === "title";
      const isPlaying = state.screen === "playing";
      const isOver = state.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.gameoverOverlay.classList.toggle("hidden", !isOver);
      this.hudTop.classList.toggle("visible", isPlaying || isOver);
      this.hudBottom.classList.toggle("visible", isPlaying);
      this.hudWave.textContent = String(state.wave);
      this.hudWaveProg.textContent = `${state.waveDischarges}/${state.waveTarget}`;
      this.hudScore.textContent = String(state.score);
      this.hudIntegrityVal.textContent = `${state.integrity}%`;
      this.hudIntegrityBar.style.width = `${Math.max(0, Math.min(100, state.integrity))}%`;
      this.hudIntegrityBar.classList.toggle("low", state.integrity <= 35);
      this.hudIntegrityVal.classList.toggle("danger", state.integrity <= 35);
      this.hudSurgeVal.textContent = `${state.surgeMeter}%`;
      this.hudSurgeBar.style.width = `${Math.max(0, Math.min(100, state.surgeMeter))}%`;
      this.hudSurgeBar.classList.toggle("hot", state.surgeMeter >= 70 || state.lockoutTimer > 0);
      if (state.lockoutTimer > 0 && isPlaying) {
        this.bannerLockout.textContent = `SYSTEM LOCKOUT \u2014 BREAKERS RESETTING (${state.lockoutTimer.toFixed(1)}s)`;
        this.bannerLockout.classList.add("show");
      } else {
        this.bannerLockout.classList.remove("show");
      }
      if (this.waveBannerTimer > 0) {
        this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);
        if (this.waveBannerTimer === 0) {
          this.bannerWave.classList.remove("show");
        }
      }
      this.rodCount.textContent = String(state.rodsAvailable);
      Object.keys(this.toolButtons).forEach((tool) => {
        const btn = this.toolButtons[tool];
        btn.classList.toggle("active", state.selectedTool === tool);
        btn.disabled = state.lockoutTimer > 0 || tool === "rod" && state.rodsAvailable <= 0;
      });
      const hasReady = state.readyDischarges > 0 && state.lockoutTimer <= 0;
      this.btnDischarge.classList.toggle("ready", hasReady);
      this.btnDischarge.disabled = !hasReady;
      this.btnDischarge.textContent = hasReady ? `DISCHARGE (${state.readyDischarges})` : "DISCHARGE";
      if (isOver) {
        this.goWave.textContent = String(state.wave);
        this.goScore.textContent = String(state.score);
        this.goGrounded.textContent = String(state.groundedCount);
        this.goFaraday.textContent = String(state.faradayCount);
      }
    }
    dispose() {
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser.default.Scene {
    sim;
    ui;
    bgImage;
    cloudFlashRect;
    gridGfx;
    wireGfx;
    fxGfx;
    rainGfx;
    cellSprites = /* @__PURE__ */ new Map();
    arcs = [];
    labels = [];
    rain = [];
    gridOriginX = 0;
    gridOriginY = 0;
    tileSize = 64;
    hoverCoord = null;
    isDragging = false;
    dragLastCoord = null;
    elapsed = 0;
    cloudIllumAlpha = 0;
    lastGamepadMove = 0;
    lastGamepadButtons = [];
    onResizeBound;
    constructor() {
      super({ key: "GameScene" });
    }
    preload() {
      this.load.image("bg_storm", "assets/backgrounds/storm_grid_bg.png");
      this.load.image("spr_observatory", "assets/sprites/observatory.png");
      this.load.image("spr_car", "assets/sprites/car.png");
      this.load.image("spr_airplane", "assets/sprites/airplane.png");
      this.load.image("spr_ground", "assets/sprites/ground_node.png");
      this.load.image("spr_rod", "assets/sprites/lightning_rod.png");
      this.load.image("spr_storm", "assets/sprites/storm_cell.png");
    }
    create() {
      this.cellSprites.clear();
      this.arcs = [];
      this.labels = [];
      this.hoverCoord = null;
      this.isDragging = false;
      this.dragLastCoord = null;
      this.cloudIllumAlpha = 0;
      if (!this.sim) {
        this.sim = new ThunderheadSim();
      }
      if (!this.ui) {
        this.ui = new GameUI({
          onStart: () => this.startGame(),
          onRestart: () => this.restartGame(),
          onSelectTool: (tool) => this.selectTool(tool),
          onTriggerDischarge: () => {
            this.sim.triggerReadyDischarges();
            this.processSimEvents();
          }
        });
      }
      this.bgImage = this.add.image(0, 0, "bg_storm").setOrigin(0.5, 0.5).setDepth(0);
      this.cloudFlashRect = this.add.rectangle(0, 0, 100, 100, 6023423, 0).setOrigin(0, 0).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(1);
      this.rainGfx = this.add.graphics().setDepth(2);
      this.gridGfx = this.add.graphics().setDepth(3);
      this.wireGfx = this.add.graphics().setDepth(5);
      this.fxGfx = this.add.graphics().setDepth(20);
      this.initRain();
      this.layoutViewport(this.scale.width, this.scale.height);
      this.syncCellSprites();
      this.onResizeBound = (gameSize) => {
        this.layoutViewport(gameSize.width, gameSize.height);
        this.syncCellSprites();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.setupInput();
      void stormAudio.preload();
      this.ui.setSceneReady();
      this.ui.update(this.sim.getSnapshot(), 0);
    }
    startGame() {
      this.sim.startNewGame();
      this.arcs = [];
      this.clearLabels();
      this.syncCellSprites();
      this.ui.showWaveBanner("SQUALL WAVE 1 \u2014 ROUTE & GROUND");
      this.ui.update(this.sim.getSnapshot(), 0);
    }
    restartGame() {
      this.startGame();
    }
    selectTool(tool) {
      this.sim.selectedTool = tool;
      this.ui.update(this.sim.getSnapshot(), 0);
    }
    stepSimulation(seconds) {
      const stepSize = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(stepSize, remaining);
        this.sim.step(dt);
        this.processSimEvents();
        remaining -= dt;
      }
      this.syncCellSprites();
      this.ui.update(this.sim.getSnapshot(), seconds);
    }
    initRain() {
      this.rain = [];
      const w = Math.max(this.scale.width, 800);
      const h = Math.max(this.scale.height, 450);
      for (let i = 0; i < 65; i++) {
        this.rain.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: 14 + Math.random() * 18,
          speed: 420 + Math.random() * 260,
          alpha: 0.1 + Math.random() * 0.16
        });
      }
    }
    layoutViewport(width, height) {
      const w = Math.max(320, width);
      const h = Math.max(240, height);
      this.bgImage.setPosition(w / 2, h / 2);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY) * 1.04);
      this.bgImage.setTint(8954572);
      this.cloudFlashRect.setPosition(0, 0).setSize(w, h);
      const compact = h < 480 || w < 860;
      const topSafe = compact ? 58 : 76;
      const bottomSafe = compact ? 64 : 92;
      const sideSafe = compact ? 16 : 36;
      const availW = Math.max(220, w - sideSafe * 2);
      const availH = Math.max(160, h - topSafe - bottomSafe);
      this.tileSize = Math.floor(Math.min(availW / GRID_COLS, availH / GRID_ROWS));
      const boardW = this.tileSize * GRID_COLS;
      const boardH = this.tileSize * GRID_ROWS;
      this.gridOriginX = Math.floor((w - boardW) / 2);
      this.gridOriginY = Math.floor(topSafe + (availH - boardH) / 2);
    }
    cellCenter(col, row) {
      return {
        x: this.gridOriginX + (col + 0.5) * this.tileSize,
        y: this.gridOriginY + (row + 0.5) * this.tileSize
      };
    }
    screenToCell(x, y) {
      const col = Math.floor((x - this.gridOriginX) / this.tileSize);
      const row = Math.floor((y - this.gridOriginY) / this.tileSize);
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      return { col, row };
    }
    setupInput() {
      this.input.mouse?.disableContextMenu();
      this.input.on("pointerdown", (pointer) => {
        if (this.sim.screen !== "playing") return;
        stormAudio.unlockAndStartBgm();
        const coord = this.screenToCell(pointer.x, pointer.y);
        if (!coord) return;
        const isRight = pointer.rightButtonDown();
        const tool = isRight ? "erase" : this.sim.selectedTool;
        this.isDragging = true;
        this.dragLastCoord = coord;
        if (this.sim.interactCell(coord.col, coord.row, tool, false, null)) {
          this.processSimEvents();
          this.syncCellSprites();
        } else {
          this.processSimEvents();
        }
      });
      this.input.on("pointermove", (pointer) => {
        const coord = this.screenToCell(pointer.x, pointer.y);
        this.hoverCoord = coord;
        if (!this.isDragging || !pointer.isDown || !coord) return;
        if (this.sim.screen !== "playing") return;
        if (this.dragLastCoord && (coord.col !== this.dragLastCoord.col || coord.row !== this.dragLastCoord.row)) {
          const isRight = pointer.rightButtonDown();
          const tool = isRight ? "erase" : this.sim.selectedTool;
          if (tool === "wire" || tool === "erase") {
            this.sim.interactCell(coord.col, coord.row, tool, true, this.dragLastCoord);
            this.processSimEvents();
            this.syncCellSprites();
          }
          this.dragLastCoord = coord;
        }
      });
      this.input.on("pointerup", () => {
        this.isDragging = false;
        this.dragLastCoord = null;
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (ev.key === "1") this.selectTool("wire");
        else if (ev.key === "2") this.selectTool("rod");
        else if (ev.key === "3") this.selectTool("vent");
        else if (ev.key === "4") this.selectTool("erase");
        else if (ev.code === "Space") {
          if (this.sim.screen === "playing") {
            ev.preventDefault();
            stormAudio.unlockAndStartBgm();
            this.sim.triggerReadyDischarges();
            this.processSimEvents();
          }
        } else if (ev.key === "m" || ev.key === "M") {
          const muted = stormAudio.toggleMute();
          const btn = document.getElementById("btn-mute");
          if (btn) btn.textContent = muted ? "SFX OFF" : "SFX ON";
        } else if ((ev.key === "r" || ev.key === "R") && this.sim.screen === "gameover") {
          this.restartGame();
        }
      });
    }
    pollGamepad(time) {
      if (this.sim.screen !== "playing") return;
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      if (time - this.lastGamepadMove > 150) {
        let dc = 0;
        let dr = 0;
        if (pad.axes[0] < -0.5 || pad.buttons[14]?.pressed) dc = -1;
        else if (pad.axes[0] > 0.5 || pad.buttons[15]?.pressed) dc = 1;
        if (pad.axes[1] < -0.5 || pad.buttons[12]?.pressed) dr = -1;
        else if (pad.axes[1] > 0.5 || pad.buttons[13]?.pressed) dr = 1;
        if (dc !== 0 || dr !== 0) {
          this.sim.cursor.col = import_phaser.default.Math.Clamp(this.sim.cursor.col + dc, 0, GRID_COLS - 1);
          this.sim.cursor.row = import_phaser.default.Math.Clamp(this.sim.cursor.row + dr, 0, GRID_ROWS - 1);
          this.hoverCoord = { ...this.sim.cursor };
          this.lastGamepadMove = time;
        }
      }
      const pressedNow = [
        Boolean(pad.buttons[0]?.pressed),
        // A: wire / interact
        Boolean(pad.buttons[1]?.pressed),
        // B: erase
        Boolean(pad.buttons[2]?.pressed),
        // X: rod
        Boolean(pad.buttons[3]?.pressed)
        // Y: discharge
      ];
      const wasPressed = (i) => pressedNow[i] && !this.lastGamepadButtons[i];
      if (wasPressed(0)) {
        this.sim.interactCell(this.sim.cursor.col, this.sim.cursor.row, "wire");
        this.processSimEvents();
        this.syncCellSprites();
      } else if (wasPressed(1)) {
        this.sim.interactCell(this.sim.cursor.col, this.sim.cursor.row, "erase");
        this.processSimEvents();
        this.syncCellSprites();
      } else if (wasPressed(2)) {
        this.sim.interactCell(this.sim.cursor.col, this.sim.cursor.row, "rod");
        this.processSimEvents();
        this.syncCellSprites();
      } else if (wasPressed(3)) {
        this.sim.triggerReadyDischarges();
        this.processSimEvents();
      }
      this.lastGamepadButtons = pressedNow;
    }
    spriteKeyForKind(kind) {
      switch (kind) {
        case "observatory":
          return "spr_observatory";
        case "car":
          return "spr_car";
        case "airplane":
          return "spr_airplane";
        case "ground":
          return "spr_ground";
        case "rod":
          return "spr_rod";
        case "storm":
          return "spr_storm";
        default:
          return null;
      }
    }
    syncCellSprites() {
      const activeKeys = /* @__PURE__ */ new Set();
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.sim.grid[r][c];
          const texKey = this.spriteKeyForKind(cell.kind);
          const mapKey = `${c},${r}`;
          if (!texKey) {
            const existing = this.cellSprites.get(mapKey);
            if (existing) {
              existing.destroy();
              this.cellSprites.delete(mapKey);
            }
            continue;
          }
          activeKeys.add(mapKey);
          const pos = this.cellCenter(c, r);
          let sprite = this.cellSprites.get(mapKey);
          if (!sprite || sprite.texture.key !== texKey) {
            if (sprite) sprite.destroy();
            sprite = this.add.image(pos.x, pos.y, texKey).setDepth(10);
            this.cellSprites.set(mapKey, sprite);
          }
          sprite.setPosition(pos.x, pos.y);
          const target = cell.kind === "storm" ? this.tileSize * 0.9 : this.tileSize * 0.82;
          const maxDim = Math.max(sprite.width, sprite.height);
          sprite.setScale(target / maxDim);
        }
      }
      for (const [k, spr] of this.cellSprites.entries()) {
        if (!activeKeys.has(k)) {
          spr.destroy();
          this.cellSprites.delete(k);
        }
      }
    }
    processSimEvents() {
      const events = this.sim.drainEvents();
      for (const ev of events) {
        this.handleEvent(ev);
      }
    }
    handleEvent(ev) {
      switch (ev.type) {
        case "place":
          stormAudio.play("place", { volume: 0.55 });
          break;
        case "rotate":
          stormAudio.play("rotate", { volume: 0.5 });
          break;
        case "erase":
          stormAudio.play("rotate", { volume: 0.35 });
          break;
        case "rod":
          stormAudio.play("rod", { volume: 0.7 });
          if (ev.col !== void 0 && ev.row !== void 0 && ev.label) {
            this.spawnFloatingLabel(ev.col, ev.row, ev.label, "#7cf2ff");
          }
          break;
        case "vent":
          stormAudio.play("vent", { volume: 0.65 });
          if (ev.col !== void 0 && ev.row !== void 0) {
            this.spawnFloatingLabel(ev.col, ev.row, "VENTED -30%", "#8ff7ff");
          }
          break;
        case "discharge": {
          stormAudio.play("discharge", { volume: 0.82 });
          if (ev.path && ev.path.length >= 2) {
            this.spawnPathBolt(ev.path, 6091519, 0.48);
            const last = ev.path[ev.path.length - 1];
            if (this.sim.screen === "playing" && ev.label) {
              this.spawnFloatingLabel(last.col, last.row, ev.label, "#3cffb0");
            }
          }
          this.cloudIllumAlpha = 0.42;
          if (this.sim.screen === "playing") {
            this.cameras.main.flash(140, 120, 235, 255, false);
            this.cameras.main.shake(150, 45e-4);
            navigator.vibrate?.(15);
          }
          break;
        }
        case "faraday":
          stormAudio.play("faraday", { volume: 0.72 });
          if (ev.col !== void 0 && ev.row !== void 0 && ev.label) {
            this.spawnFloatingLabel(ev.col, ev.row, ev.label, "#38e8ff");
          }
          break;
        case "intercept":
          stormAudio.play("discharge", { volume: 0.88 });
          if (ev.col !== void 0 && ev.row !== void 0 && ev.target) {
            this.spawnDirectBolt(
              { col: ev.col, row: ev.row },
              ev.target,
              8188671,
              0.52
            );
            this.spawnFloatingLabel(ev.target.col, ev.target.row, "INTERCEPTED!", "#7cf2ff");
          }
          this.cloudIllumAlpha = 0.48;
          this.cameras.main.flash(160, 150, 240, 255, false);
          this.cameras.main.shake(180, 6e-3);
          break;
        case "surge":
          stormAudio.play("surge", { volume: 0.8 });
          if (ev.col !== void 0 && ev.row !== void 0 && ev.label) {
            this.spawnFloatingLabel(ev.col, ev.row, ev.label, "#ffb838");
          }
          this.cameras.main.shake(220, 75e-4);
          break;
        case "lockout":
          stormAudio.play("lockout", { volume: 0.85 });
          this.cameras.main.flash(180, 255, 65, 95, false);
          this.cameras.main.shake(260, 9e-3);
          break;
        case "damage":
          stormAudio.play("damage", { volume: 0.9 });
          if (ev.col !== void 0 && ev.row !== void 0 && ev.target) {
            this.spawnDirectBolt(
              { col: ev.col, row: ev.row },
              ev.target,
              16732791,
              0.55
            );
            if (ev.label) {
              this.spawnFloatingLabel(ev.target.col, ev.target.row, ev.label, "#ff5c7c");
            }
          }
          this.cloudIllumAlpha = 0.35;
          this.cameras.main.flash(200, 255, 70, 95, false);
          this.cameras.main.shake(260, 0.01);
          navigator.vibrate?.(35);
          break;
        case "waveClear":
          stormAudio.play("wave", { volume: 0.78 });
          if (ev.label) {
            this.ui.showWaveBanner(ev.label);
          }
          this.ui.commitRecords(this.sim.score, this.sim.wave);
          this.syncCellSprites();
          break;
        case "gameover":
          stormAudio.play("lockout", { volume: 0.9 });
          this.ui.commitRecords(this.sim.score, this.sim.wave);
          break;
      }
    }
    spawnPathBolt(path, color, duration) {
      const segments = [];
      for (let i = 0; i < path.length - 1; i++) {
        const a = this.cellCenter(path[i].col, path[i].row);
        const b = this.cellCenter(path[i + 1].col, path[i + 1].row);
        this.appendJaggedBolt(segments, a.x, a.y, b.x, b.y, 4.2, 10, true);
      }
      this.arcs.push({ segments, color, life: duration, maxLife: duration });
    }
    spawnDirectBolt(from, to, color, duration) {
      const a = this.cellCenter(from.col, from.row);
      const b = this.cellCenter(to.col, to.row);
      const segments = [];
      this.appendJaggedBolt(segments, a.x, a.y, b.x, b.y, 5.2, 20, true);
      this.arcs.push({ segments, color, life: duration, maxLife: duration });
    }
    appendJaggedBolt(out, x1, y1, x2, y2, width, jitter, allowBranches) {
      const steps = 4;
      let px = x1;
      let py = y1;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const offset = s < steps ? (Math.random() - 0.5) * 2 * jitter : 0;
        const qx = x1 + dx * t + nx * offset;
        const qy = y1 + dy * t + ny * offset;
        out.push({ x1: px, y1: py, x2: qx, y2: qy, width });
        if (allowBranches && s < steps && Math.random() < 0.55) {
          const angle = Math.atan2(dy, dx) + (Math.random() < 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.55);
          const blen = len * (0.32 + Math.random() * 0.25);
          const bx = qx + Math.cos(angle) * blen;
          const by = qy + Math.sin(angle) * blen;
          this.appendJaggedBolt(out, qx, qy, bx, by, width * 0.5, jitter * 0.5, false);
        }
        px = qx;
        py = qy;
      }
    }
    spawnFloatingLabel(col, row, msg, color) {
      const pos = this.cellCenter(col, row);
      const txt = this.add.text(pos.x, pos.y - this.tileSize * 0.25, msg, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: `${Math.max(13, Math.round(this.tileSize * 0.24))}px`,
        fontStyle: "bold",
        color,
        stroke: "#040916",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(25);
      this.labels.push({
        text: txt,
        vy: -38,
        life: 0.95,
        maxLife: 0.95
      });
    }
    clearLabels() {
      for (const l of this.labels) {
        l.text.destroy();
      }
      this.labels = [];
    }
    update(time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.elapsed += dt;
      this.pollGamepad(time);
      this.sim.step(dt);
      this.processSimEvents();
      if (this.cloudIllumAlpha > 0) {
        this.cloudIllumAlpha = Math.max(0, this.cloudIllumAlpha - dt * 1.6);
      }
      this.cloudFlashRect.setAlpha(this.cloudIllumAlpha);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.sim.grid[r][c];
          const spr = this.cellSprites.get(`${c},${r}`);
          if (!spr) continue;
          if (cell.kind === "storm") {
            const spinSpeed = 0.45 + cell.charge / 100 * 1.9;
            spr.rotation += spinSpeed * dt;
          }
          if (cell.damageTimer > 0) {
            spr.setTint(16729961).setTintMode(import_phaser.default.TintModes.FILL);
          } else if (cell.flashTimer > 0) {
            spr.setTint(10418175).setTintMode(import_phaser.default.TintModes.MULTIPLY);
          } else {
            spr.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        }
      }
      for (let i = this.labels.length - 1; i >= 0; i--) {
        const l = this.labels[i];
        l.life -= dt;
        l.text.y += l.vy * dt;
        l.text.setAlpha(Math.max(0, l.life / l.maxLife));
        if (l.life <= 0) {
          l.text.destroy();
          this.labels.splice(i, 1);
        }
      }
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        this.arcs[i].life -= dt;
        if (this.arcs[i].life <= 0) {
          this.arcs.splice(i, 1);
        }
      }
      this.drawRain(dt);
      this.drawGridAndZones();
      this.drawWiresAndGauges();
      this.drawPlasmaArcs();
      this.ui.update(this.sim.getSnapshot(), dt);
    }
    drawRain(dt) {
      const g = this.rainGfx;
      g.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      for (const drop of this.rain) {
        drop.y += drop.speed * dt;
        drop.x -= drop.speed * 0.22 * dt;
        if (drop.y > h + 20) {
          drop.y = -20;
          drop.x = Math.random() * (w + 120);
        }
        if (drop.x < -20) {
          drop.x = w + 20;
        }
        g.lineStyle(1.2, 8118271, drop.alpha + this.cloudIllumAlpha * 0.25);
        g.beginPath();
        g.moveTo(drop.x, drop.y);
        g.lineTo(drop.x - drop.len * 0.22, drop.y + drop.len);
        g.strokePath();
      }
    }
    drawGridAndZones() {
      const g = this.gridGfx;
      g.clear();
      const ts = this.tileSize;
      const boardW = ts * GRID_COLS;
      const boardH = ts * GRID_ROWS;
      g.fillStyle(396576, 0.62);
      g.fillRoundedRect(this.gridOriginX - 6, this.gridOriginY - 6, boardW + 12, boardH + 12, 10);
      const locked = this.sim.lockoutTimer > 0;
      const borderColor = locked ? 16729961 : 3729663;
      const borderAlpha = locked ? 0.65 + 0.3 * Math.sin(this.elapsed * 14) : 0.42 + this.cloudIllumAlpha * 0.5;
      g.lineStyle(2.5, borderColor, borderAlpha);
      g.strokeRoundedRect(this.gridOriginX - 6, this.gridOriginY - 6, boardW + 12, boardH + 12, 10);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const x = this.gridOriginX + c * ts;
          const y = this.gridOriginY + r * ts;
          const cell = this.sim.grid[r][c];
          const isSpecial = cell.kind !== "empty" && cell.kind !== "wire";
          g.fillStyle(isSpecial ? 1056580 : 726320, isSpecial ? 0.55 : 0.38);
          g.fillRect(x + 2, y + 2, ts - 4, ts - 4);
          g.lineStyle(1, 3108771, 0.28);
          g.strokeRect(x + 2, y + 2, ts - 4, ts - 4);
          if (cell.kind === "rod") {
            const rx = this.gridOriginX + Math.max(0, c - 1) * ts;
            const ry = this.gridOriginY + Math.max(0, r - 1) * ts;
            const rw = (Math.min(GRID_COLS - 1, c + 1) - Math.max(0, c - 1) + 1) * ts;
            const rh = (Math.min(GRID_ROWS - 1, r + 1) - Math.max(0, r - 1) + 1) * ts;
            g.lineStyle(1.5, 3729663, 0.35);
            g.strokeRect(rx + 3, ry + 3, rw - 6, rh - 6);
          }
        }
      }
      if (this.hoverCoord && this.sim.screen === "playing") {
        const { col, row } = this.hoverCoord;
        const hx = this.gridOriginX + col * ts;
        const hy = this.gridOriginY + row * ts;
        const colHighlight = locked ? 16729961 : this.sim.selectedTool === "erase" ? 16743252 : 3729663;
        g.lineStyle(2.2, colHighlight, 0.85);
        g.strokeRect(hx + 2, hy + 2, ts - 4, ts - 4);
        if (this.sim.selectedTool === "rod" && !locked) {
          const rx = this.gridOriginX + Math.max(0, col - 1) * ts;
          const ry = this.gridOriginY + Math.max(0, row - 1) * ts;
          const rw = (Math.min(GRID_COLS - 1, col + 1) - Math.max(0, col - 1) + 1) * ts;
          const rh = (Math.min(GRID_ROWS - 1, row + 1) - Math.max(0, row - 1) + 1) * ts;
          g.fillStyle(3729663, 0.1);
          g.fillRect(rx + 2, ry + 2, rw - 4, rh - 4);
          g.lineStyle(1.5, 8188671, 0.65);
          g.strokeRect(rx + 2, ry + 2, rw - 4, rh - 4);
        }
      }
    }
    drawWiresAndGauges() {
      const g = this.wireGfx;
      g.clear();
      const ts = this.tileSize;
      const half = ts / 2;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.sim.grid[r][c];
          const { x: cx, y: cy } = this.cellCenter(c, r);
          if (cell.kind === "wire") {
            const hot = cell.overload > 65;
            const outerColor = hot ? 7022620 : 1717084;
            const coreColor = cell.flashTimer > 0 ? 16777215 : hot ? 16747069 : cell.energized ? 3729663 : 5215684;
            const outerW = Math.max(7, ts * 0.19);
            const coreW = Math.max(3, ts * 0.085);
            const arms = [
              { bit: DIR_N, tx: cx, ty: cy - half },
              { bit: DIR_E, tx: cx + half, ty: cy },
              { bit: DIR_S, tx: cx, ty: cy + half },
              { bit: DIR_W, tx: cx - half, ty: cy }
            ];
            g.lineStyle(outerW, outerColor, 0.95);
            for (const arm of arms) {
              if (cell.mask & arm.bit) {
                g.beginPath();
                g.moveTo(cx, cy);
                g.lineTo(arm.tx, arm.ty);
                g.strokePath();
              }
            }
            g.fillStyle(outerColor, 1);
            g.fillCircle(cx, cy, outerW * 0.56);
            g.lineStyle(coreW, coreColor, cell.energized || cell.flashTimer > 0 ? 1 : 0.8);
            for (const arm of arms) {
              if (cell.mask & arm.bit) {
                g.beginPath();
                g.moveTo(cx, cy);
                g.lineTo(arm.tx, arm.ty);
                g.strokePath();
              }
            }
            g.fillStyle(coreColor, 1);
            g.fillCircle(cx, cy, coreW * 0.85);
            if (cell.energized) {
              const pulseT = (this.elapsed * 2.2 + (c + r) * 0.25) % 1;
              g.fillStyle(14286079, 0.9);
              for (const arm of arms) {
                if (cell.mask & arm.bit) {
                  const px = import_phaser.default.Math.Linear(cx, arm.tx, pulseT);
                  const py = import_phaser.default.Math.Linear(cy, arm.ty, pulseT);
                  g.fillCircle(px, py, Math.max(2, ts * 0.04));
                }
              }
            }
            if (cell.overload > 15) {
              const ratio = Math.min(1, cell.overload / 100);
              const bw = ts * 0.56;
              const bh = 4;
              g.fillStyle(594212, 0.85);
              g.fillRect(cx - bw / 2, cy + ts * 0.34, bw, bh);
              g.fillStyle(ratio > 0.7 ? 16729961 : 16758840, 0.95);
              g.fillRect(cx - bw / 2, cy + ts * 0.34, bw * ratio, bh);
            }
          }
          if (cell.kind === "storm") {
            const rad = ts * 0.43;
            const pct = Math.min(1, cell.charge / 100);
            const ringColor = cell.hasGroundedPath ? 3997616 : pct > 0.72 ? 16729961 : 3729663;
            g.lineStyle(3.2, 792888, 0.85);
            g.strokeCircle(cx, cy, rad);
            g.lineStyle(3.5, ringColor, 0.95);
            g.beginPath();
            g.arc(
              cx,
              cy,
              rad,
              -Math.PI / 2,
              -Math.PI / 2 + Math.PI * 2 * pct,
              false
            );
            g.strokePath();
          }
          if ((cell.kind === "car" || cell.kind === "airplane") && (cell.faradayShielded || cell.flashTimer > 0)) {
            const rad = ts * 0.44;
            const alpha = cell.flashTimer > 0 ? 0.95 : 0.48 + 0.2 * Math.sin(this.elapsed * 5);
            g.lineStyle(2.2, 3729663, alpha);
            g.beginPath();
            for (let i = 0; i < 6; i++) {
              const ang = Math.PI / 3 * i - Math.PI / 6;
              const hx = cx + Math.cos(ang) * rad;
              const hy = cy + Math.sin(ang) * rad;
              if (i === 0) g.moveTo(hx, hy);
              else g.lineTo(hx, hy);
            }
            g.closePath();
            g.strokePath();
          }
          if (cell.kind === "rod") {
            for (let i = 0; i < cell.rodCharges; i++) {
              const px = cx - 6 + i * 12;
              const py = cy + ts * 0.38;
              g.fillStyle(8188671, 1);
              g.fillCircle(px, py, 3.5);
            }
          }
        }
      }
    }
    drawPlasmaArcs() {
      const g = this.fxGfx;
      g.clear();
      for (const arc of this.arcs) {
        const alpha = Math.max(0, arc.life / arc.maxLife);
        for (const seg of arc.segments) {
          g.lineStyle(seg.width * 2.4, arc.color, alpha * 0.35);
          g.beginPath();
          g.moveTo(seg.x1, seg.y1);
          g.lineTo(seg.x2, seg.y2);
          g.strokePath();
          g.lineStyle(seg.width * 0.85, 15793663, alpha);
          g.beginPath();
          g.moveTo(seg.x1, seg.y1);
          g.lineTo(seg.x2, seg.y2);
          g.strokePath();
        }
      }
    }
  };

  // src/main.ts
  function bootGame() {
    const container = document.getElementById("game-container");
    if (!container) return;
    const scene = new GameScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#070b1a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      get state() {
        return scene.sim ? scene.sim.getSnapshot() : {
          screen: "title",
          wave: 1,
          waveDischarges: 0,
          waveTarget: 5,
          score: 0,
          integrity: 100,
          surgeMeter: 0,
          lockoutTimer: 0,
          rodsAvailable: 3,
          selectedTool: "wire",
          groundedCount: 0,
          faradayCount: 0,
          readyDischarges: 0,
          lives: 5,
          player: { col: 4, row: 3 }
        };
      },
      sim(seconds) {
        if (scene.sim) {
          scene.stepSimulation(seconds);
        }
      },
      pause() {
        if (scene.sim) scene.sim.paused = true;
      },
      resume() {
        if (scene.sim) scene.sim.paused = false;
      },
      startGame() {
        scene.startGame();
      },
      restartGame() {
        scene.restartGame();
      },
      selectTool(tool) {
        scene.selectTool(tool);
      }
    };
  }
  var fontReady = document.fonts?.ready?.catch(() => void 0) ?? Promise.resolve();
  var timeout = new Promise((resolve) => setTimeout(resolve, 600));
  Promise.race([fontReady, timeout]).then(bootGame);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTlGajdlMi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3R5cGVzLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuaW1wb3J0IHR5cGUgeyBUb29sTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBib290R2FtZSgpOiB2b2lkIHtcbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJyk7XG4gIGlmICghY29udGFpbmVyKSByZXR1cm47XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgR2FtZVNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzBiMWEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6ICcxMDAlJyxcbiAgICAgIGhlaWdodDogJzEwMCUnLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgc3RhdGUgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuc2ltXG4gICAgICAgID8gc2NlbmUuc2ltLmdldFNuYXBzaG90KClcbiAgICAgICAgOiB7XG4gICAgICAgICAgICBzY3JlZW46ICd0aXRsZScgYXMgY29uc3QsXG4gICAgICAgICAgICB3YXZlOiAxLFxuICAgICAgICAgICAgd2F2ZURpc2NoYXJnZXM6IDAsXG4gICAgICAgICAgICB3YXZlVGFyZ2V0OiA1LFxuICAgICAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgICAgICBpbnRlZ3JpdHk6IDEwMCxcbiAgICAgICAgICAgIHN1cmdlTWV0ZXI6IDAsXG4gICAgICAgICAgICBsb2Nrb3V0VGltZXI6IDAsXG4gICAgICAgICAgICByb2RzQXZhaWxhYmxlOiAzLFxuICAgICAgICAgICAgc2VsZWN0ZWRUb29sOiAnd2lyZScgYXMgY29uc3QsXG4gICAgICAgICAgICBncm91bmRlZENvdW50OiAwLFxuICAgICAgICAgICAgZmFyYWRheUNvdW50OiAwLFxuICAgICAgICAgICAgcmVhZHlEaXNjaGFyZ2VzOiAwLFxuICAgICAgICAgICAgbGl2ZXM6IDUsXG4gICAgICAgICAgICBwbGF5ZXI6IHsgY29sOiA0LCByb3c6IDMgfSxcbiAgICAgICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgaWYgKHNjZW5lLnNpbSkge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihzZWNvbmRzKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgaWYgKHNjZW5lLnNpbSkgc2NlbmUuc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBpZiAoc2NlbmUuc2ltKSBzY2VuZS5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHJlc3RhcnRHYW1lKCkge1xuICAgICAgc2NlbmUucmVzdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHNlbGVjdFRvb2wodG9vbDogVG9vbE1vZGUpIHtcbiAgICAgIHNjZW5lLnNlbGVjdFRvb2wodG9vbCk7XG4gICAgfSxcbiAgfTtcbn1cblxuLy8gV2FpdCBicmllZmx5IGZvciBDaGFrcmFQZXRjaCBmb250cyB0byBiZSByZWFkeSBiZWZvcmUgYm9vdGluZyBQaGFzZXJcbmNvbnN0IGZvbnRSZWFkeSA9XG4gIGRvY3VtZW50LmZvbnRzPy5yZWFkeT8uY2F0Y2goKCkgPT4gdW5kZWZpbmVkKSA/PyBQcm9taXNlLnJlc29sdmUoKTtcbmNvbnN0IHRpbWVvdXQgPSBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKTtcblByb21pc2UucmFjZShbZm9udFJlYWR5LCB0aW1lb3V0XSkudGhlbihib290R2FtZSk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc3Rvcm1BdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IFRodW5kZXJoZWFkU2ltIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQge1xuICBESVJfRSxcbiAgRElSX04sXG4gIERJUl9TLFxuICBESVJfVyxcbiAgR1JJRF9DT0xTLFxuICBHUklEX1JPV1MsXG4gIHR5cGUgR3JpZENlbGwsXG4gIHR5cGUgR3JpZENvb3JkLFxuICB0eXBlIFNpbUV2ZW50LFxuICB0eXBlIFRvb2xNb2RlLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuLi91aSc7XG5cbmludGVyZmFjZSBQbGFzbWFBcmMge1xuICBzZWdtZW50czogQXJyYXk8eyB4MTogbnVtYmVyOyB5MTogbnVtYmVyOyB4MjogbnVtYmVyOyB5MjogbnVtYmVyOyB3aWR0aDogbnVtYmVyIH0+O1xuICBjb2xvcjogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nTGFiZWwge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSYWluRHJvcCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBzaW0hOiBUaHVuZGVyaGVhZFNpbTtcbiAgcHVibGljIHVpITogR2FtZVVJO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjbG91ZEZsYXNoUmVjdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgZ3JpZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3aXJlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJhaW5HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2VsbFNwcml0ZXM6IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4gPSBuZXcgTWFwKCk7XG5cbiAgcHJpdmF0ZSBhcmNzOiBQbGFzbWFBcmNbXSA9IFtdO1xuICBwcml2YXRlIGxhYmVsczogRmxvYXRpbmdMYWJlbFtdID0gW107XG4gIHByaXZhdGUgcmFpbjogUmFpbkRyb3BbXSA9IFtdO1xuXG4gIHByaXZhdGUgZ3JpZE9yaWdpblggPSAwO1xuICBwcml2YXRlIGdyaWRPcmlnaW5ZID0gMDtcbiAgcHJpdmF0ZSB0aWxlU2l6ZSA9IDY0O1xuICBwcml2YXRlIGhvdmVyQ29vcmQ6IEdyaWRDb29yZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnTGFzdENvb3JkOiBHcmlkQ29vcmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBjbG91ZElsbHVtQWxwaGEgPSAwO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkTW92ZSA9IDA7XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19zdG9ybScsICdhc3NldHMvYmFja2dyb3VuZHMvc3Rvcm1fZ3JpZF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nwcl9vYnNlcnZhdG9yeScsICdhc3NldHMvc3ByaXRlcy9vYnNlcnZhdG9yeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nwcl9jYXInLCAnYXNzZXRzL3Nwcml0ZXMvY2FyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3ByX2FpcnBsYW5lJywgJ2Fzc2V0cy9zcHJpdGVzL2FpcnBsYW5lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3ByX2dyb3VuZCcsICdhc3NldHMvc3ByaXRlcy9ncm91bmRfbm9kZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nwcl9yb2QnLCAnYXNzZXRzL3Nwcml0ZXMvbGlnaHRuaW5nX3JvZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nwcl9zdG9ybScsICdhc3NldHMvc3ByaXRlcy9zdG9ybV9jZWxsLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLmNlbGxTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5hcmNzID0gW107XG4gICAgdGhpcy5sYWJlbHMgPSBbXTtcbiAgICB0aGlzLmhvdmVyQ29vcmQgPSBudWxsO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ0xhc3RDb29yZCA9IG51bGw7XG4gICAgdGhpcy5jbG91ZElsbHVtQWxwaGEgPSAwO1xuXG4gICAgaWYgKCF0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0gPSBuZXcgVGh1bmRlcmhlYWRTaW0oKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudWkpIHtcbiAgICAgIHRoaXMudWkgPSBuZXcgR2FtZVVJKHtcbiAgICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgICAgb25SZXN0YXJ0OiAoKSA9PiB0aGlzLnJlc3RhcnRHYW1lKCksXG4gICAgICAgIG9uU2VsZWN0VG9vbDogKHRvb2wpID0+IHRoaXMuc2VsZWN0VG9vbCh0b29sKSxcbiAgICAgICAgb25UcmlnZ2VyRGlzY2hhcmdlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zaW0udHJpZ2dlclJlYWR5RGlzY2hhcmdlcygpO1xuICAgICAgICAgIHRoaXMucHJvY2Vzc1NpbUV2ZW50cygpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQmFja2dyb3VuZCAmIGF0bW9zcGhlcmljIGNsb3VkLWlsbHVtaW5hdGlvbiBsYXllclxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19zdG9ybScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5jbG91ZEZsYXNoUmVjdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweDViZThmZiwgMClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDEpO1xuXG4gICAgLy8gUmFpbiAmIHN0b3JtIGF0bW9zcGhlcmVcbiAgICB0aGlzLnJhaW5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZ3JpZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy53aXJlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG5cbiAgICB0aGlzLmluaXRSYWluKCk7XG4gICAgdGhpcy5sYXlvdXRWaWV3cG9ydCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zeW5jQ2VsbFNwcml0ZXMoKTtcblxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRWaWV3cG9ydChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuc3luY0NlbGxTcHJpdGVzKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZShQaGFzZXIuU2NlbmVzLkV2ZW50cy5TSFVURE9XTiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuICAgIHZvaWQgc3Rvcm1BdWRpby5wcmVsb2FkKCk7XG4gICAgdGhpcy51aS5zZXRTY2VuZVJlYWR5KCk7XG4gICAgdGhpcy51aS51cGRhdGUodGhpcy5zaW0uZ2V0U25hcHNob3QoKSwgMCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLnN0YXJ0TmV3R2FtZSgpO1xuICAgIHRoaXMuYXJjcyA9IFtdO1xuICAgIHRoaXMuY2xlYXJMYWJlbHMoKTtcbiAgICB0aGlzLnN5bmNDZWxsU3ByaXRlcygpO1xuICAgIHRoaXMudWkuc2hvd1dhdmVCYW5uZXIoJ1NRVUFMTCBXQVZFIDEgXHUyMDE0IFJPVVRFICYgR1JPVU5EJyk7XG4gICAgdGhpcy51aS51cGRhdGUodGhpcy5zaW0uZ2V0U25hcHNob3QoKSwgMCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RUb29sKHRvb2w6IFRvb2xNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5zaW0uc2VsZWN0ZWRUb29sID0gdG9vbDtcbiAgICB0aGlzLnVpLnVwZGF0ZSh0aGlzLnNpbS5nZXRTbmFwc2hvdCgpLCAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwU2l6ZSA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDApIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcFNpemUsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICAgIHRoaXMucHJvY2Vzc1NpbUV2ZW50cygpO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgICB0aGlzLnN5bmNDZWxsU3ByaXRlcygpO1xuICAgIHRoaXMudWkudXBkYXRlKHRoaXMuc2ltLmdldFNuYXBzaG90KCksIHNlY29uZHMpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UmFpbigpOiB2b2lkIHtcbiAgICB0aGlzLnJhaW4gPSBbXTtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgodGhpcy5zY2FsZS53aWR0aCwgODAwKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgodGhpcy5zY2FsZS5oZWlnaHQsIDQ1MCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NTsgaSsrKSB7XG4gICAgICB0aGlzLnJhaW4ucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB3LFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogaCxcbiAgICAgICAgbGVuOiAxNCArIE1hdGgucmFuZG9tKCkgKiAxOCxcbiAgICAgICAgc3BlZWQ6IDQyMCArIE1hdGgucmFuZG9tKCkgKiAyNjAsXG4gICAgICAgIGFscGhhOiAwLjEgKyBNYXRoLnJhbmRvbSgpICogMC4xNixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Vmlld3BvcnQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgIGNvbnN0IHNjYWxlWCA9IHcgLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSAqIDEuMDQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRUaW50KDB4ODhhMmNjKTtcblxuICAgIHRoaXMuY2xvdWRGbGFzaFJlY3Quc2V0UG9zaXRpb24oMCwgMCkuc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIFJlc2VydmUgY2xlYW4gc2FmZSBtYXJnaW5zIGZvciB0b3AgSFVEIGFuZCBib3R0b20gdG9vbCBkb2NrXG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDg2MDtcbiAgICBjb25zdCB0b3BTYWZlID0gY29tcGFjdCA/IDU4IDogNzY7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGNvbXBhY3QgPyA2NCA6IDkyO1xuICAgIGNvbnN0IHNpZGVTYWZlID0gY29tcGFjdCA/IDE2IDogMzY7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMjAsIHcgLSBzaWRlU2FmZSAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE2MCwgaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcblxuICAgIHRoaXMudGlsZVNpemUgPSBNYXRoLmZsb29yKE1hdGgubWluKGF2YWlsVyAvIEdSSURfQ09MUywgYXZhaWxIIC8gR1JJRF9ST1dTKSk7XG4gICAgY29uc3QgYm9hcmRXID0gdGhpcy50aWxlU2l6ZSAqIEdSSURfQ09MUztcbiAgICBjb25zdCBib2FyZEggPSB0aGlzLnRpbGVTaXplICogR1JJRF9ST1dTO1xuXG4gICAgdGhpcy5ncmlkT3JpZ2luWCA9IE1hdGguZmxvb3IoKHcgLSBib2FyZFcpIC8gMik7XG4gICAgdGhpcy5ncmlkT3JpZ2luWSA9IE1hdGguZmxvb3IodG9wU2FmZSArIChhdmFpbEggLSBib2FyZEgpIC8gMik7XG4gIH1cblxuICBwcml2YXRlIGNlbGxDZW50ZXIoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5ncmlkT3JpZ2luWCArIChjb2wgKyAwLjUpICogdGhpcy50aWxlU2l6ZSxcbiAgICAgIHk6IHRoaXMuZ3JpZE9yaWdpblkgKyAocm93ICsgMC41KSAqIHRoaXMudGlsZVNpemUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9DZWxsKHg6IG51bWJlciwgeTogbnVtYmVyKTogR3JpZENvb3JkIHwgbnVsbCB7XG4gICAgY29uc3QgY29sID0gTWF0aC5mbG9vcigoeCAtIHRoaXMuZ3JpZE9yaWdpblgpIC8gdGhpcy50aWxlU2l6ZSk7XG4gICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcigoeSAtIHRoaXMuZ3JpZE9yaWdpblkpIC8gdGhpcy50aWxlU2l6ZSk7XG4gICAgaWYgKGNvbCA8IDAgfHwgY29sID49IEdSSURfQ09MUyB8fCByb3cgPCAwIHx8IHJvdyA+PSBHUklEX1JPV1MpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGNvbCwgcm93IH07XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXQoKTogdm9pZCB7XG4gICAgLy8gRGlzYWJsZSBicm93c2VyIGNvbnRleHQgbWVudSBvbiBjYW52YXMgc28gcmlnaHQtY2xpY2sgY2FuIGVyYXNlXG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBzdG9ybUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBjb29yZCA9IHRoaXMuc2NyZWVuVG9DZWxsKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmICghY29vcmQpIHJldHVybjtcblxuICAgICAgY29uc3QgaXNSaWdodCA9IHBvaW50ZXIucmlnaHRCdXR0b25Eb3duKCk7XG4gICAgICBjb25zdCB0b29sOiBUb29sTW9kZSA9IGlzUmlnaHQgPyAnZXJhc2UnIDogdGhpcy5zaW0uc2VsZWN0ZWRUb29sO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ0xhc3RDb29yZCA9IGNvb3JkO1xuXG4gICAgICBpZiAodGhpcy5zaW0uaW50ZXJhY3RDZWxsKGNvb3JkLmNvbCwgY29vcmQucm93LCB0b29sLCBmYWxzZSwgbnVsbCkpIHtcbiAgICAgICAgdGhpcy5wcm9jZXNzU2ltRXZlbnRzKCk7XG4gICAgICAgIHRoaXMuc3luY0NlbGxTcHJpdGVzKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnByb2Nlc3NTaW1FdmVudHMoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBjb25zdCBjb29yZCA9IHRoaXMuc2NyZWVuVG9DZWxsKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuaG92ZXJDb29yZCA9IGNvb3JkO1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcgfHwgIXBvaW50ZXIuaXNEb3duIHx8ICFjb29yZCkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChcbiAgICAgICAgdGhpcy5kcmFnTGFzdENvb3JkICYmXG4gICAgICAgIChjb29yZC5jb2wgIT09IHRoaXMuZHJhZ0xhc3RDb29yZC5jb2wgfHwgY29vcmQucm93ICE9PSB0aGlzLmRyYWdMYXN0Q29vcmQucm93KVxuICAgICAgKSB7XG4gICAgICAgIGNvbnN0IGlzUmlnaHQgPSBwb2ludGVyLnJpZ2h0QnV0dG9uRG93bigpO1xuICAgICAgICBjb25zdCB0b29sOiBUb29sTW9kZSA9IGlzUmlnaHQgPyAnZXJhc2UnIDogdGhpcy5zaW0uc2VsZWN0ZWRUb29sO1xuICAgICAgICBpZiAodG9vbCA9PT0gJ3dpcmUnIHx8IHRvb2wgPT09ICdlcmFzZScpIHtcbiAgICAgICAgICB0aGlzLnNpbS5pbnRlcmFjdENlbGwoY29vcmQuY29sLCBjb29yZC5yb3csIHRvb2wsIHRydWUsIHRoaXMuZHJhZ0xhc3RDb29yZCk7XG4gICAgICAgICAgdGhpcy5wcm9jZXNzU2ltRXZlbnRzKCk7XG4gICAgICAgICAgdGhpcy5zeW5jQ2VsbFNwcml0ZXMoKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmRyYWdMYXN0Q29vcmQgPSBjb29yZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnTGFzdENvb3JkID0gbnVsbDtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAoZXYua2V5ID09PSAnMScpIHRoaXMuc2VsZWN0VG9vbCgnd2lyZScpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMicpIHRoaXMuc2VsZWN0VG9vbCgncm9kJyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICczJykgdGhpcy5zZWxlY3RUb29sKCd2ZW50Jyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICc0JykgdGhpcy5zZWxlY3RUb29sKCdlcmFzZScpO1xuICAgICAgZWxzZSBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHN0b3JtQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLnNpbS50cmlnZ2VyUmVhZHlEaXNjaGFyZ2VzKCk7XG4gICAgICAgICAgdGhpcy5wcm9jZXNzU2ltRXZlbnRzKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnbScgfHwgZXYua2V5ID09PSAnTScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSBzdG9ybUF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJyk7XG4gICAgICAgIGlmIChidG4pIGJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gICAgICB9IGVsc2UgaWYgKChldi5rZXkgPT09ICdyJyB8fCBldi5rZXkgPT09ICdSJykgJiYgdGhpcy5zaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMucmVzdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQodGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkcy5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgaWYgKHRpbWUgLSB0aGlzLmxhc3RHYW1lcGFkTW92ZSA+IDE1MCkge1xuICAgICAgbGV0IGRjID0gMDtcbiAgICAgIGxldCBkciA9IDA7XG4gICAgICBpZiAocGFkLmF4ZXNbMF0gPCAtMC41IHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkgZGMgPSAtMTtcbiAgICAgIGVsc2UgaWYgKHBhZC5heGVzWzBdID4gMC41IHx8IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCkgZGMgPSAxO1xuICAgICAgaWYgKHBhZC5heGVzWzFdIDwgLTAuNSB8fCBwYWQuYnV0dG9uc1sxMl0/LnByZXNzZWQpIGRyID0gLTE7XG4gICAgICBlbHNlIGlmIChwYWQuYXhlc1sxXSA+IDAuNSB8fCBwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQpIGRyID0gMTtcblxuICAgICAgaWYgKGRjICE9PSAwIHx8IGRyICE9PSAwKSB7XG4gICAgICAgIHRoaXMuc2ltLmN1cnNvci5jb2wgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNpbS5jdXJzb3IuY29sICsgZGMsIDAsIEdSSURfQ09MUyAtIDEpO1xuICAgICAgICB0aGlzLnNpbS5jdXJzb3Iucm93ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5zaW0uY3Vyc29yLnJvdyArIGRyLCAwLCBHUklEX1JPV1MgLSAxKTtcbiAgICAgICAgdGhpcy5ob3ZlckNvb3JkID0geyAuLi50aGlzLnNpbS5jdXJzb3IgfTtcbiAgICAgICAgdGhpcy5sYXN0R2FtZXBhZE1vdmUgPSB0aW1lO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHByZXNzZWROb3cgPSBbXG4gICAgICBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSwgLy8gQTogd2lyZSAvIGludGVyYWN0XG4gICAgICBCb29sZWFuKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKSwgLy8gQjogZXJhc2VcbiAgICAgIEJvb2xlYW4ocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpLCAvLyBYOiByb2RcbiAgICAgIEJvb2xlYW4ocGFkLmJ1dHRvbnNbM10/LnByZXNzZWQpLCAvLyBZOiBkaXNjaGFyZ2VcbiAgICBdO1xuICAgIGNvbnN0IHdhc1ByZXNzZWQgPSAoaTogbnVtYmVyKSA9PiBwcmVzc2VkTm93W2ldICYmICF0aGlzLmxhc3RHYW1lcGFkQnV0dG9uc1tpXTtcblxuICAgIGlmICh3YXNQcmVzc2VkKDApKSB7XG4gICAgICB0aGlzLnNpbS5pbnRlcmFjdENlbGwodGhpcy5zaW0uY3Vyc29yLmNvbCwgdGhpcy5zaW0uY3Vyc29yLnJvdywgJ3dpcmUnKTtcbiAgICAgIHRoaXMucHJvY2Vzc1NpbUV2ZW50cygpO1xuICAgICAgdGhpcy5zeW5jQ2VsbFNwcml0ZXMoKTtcbiAgICB9IGVsc2UgaWYgKHdhc1ByZXNzZWQoMSkpIHtcbiAgICAgIHRoaXMuc2ltLmludGVyYWN0Q2VsbCh0aGlzLnNpbS5jdXJzb3IuY29sLCB0aGlzLnNpbS5jdXJzb3Iucm93LCAnZXJhc2UnKTtcbiAgICAgIHRoaXMucHJvY2Vzc1NpbUV2ZW50cygpO1xuICAgICAgdGhpcy5zeW5jQ2VsbFNwcml0ZXMoKTtcbiAgICB9IGVsc2UgaWYgKHdhc1ByZXNzZWQoMikpIHtcbiAgICAgIHRoaXMuc2ltLmludGVyYWN0Q2VsbCh0aGlzLnNpbS5jdXJzb3IuY29sLCB0aGlzLnNpbS5jdXJzb3Iucm93LCAncm9kJyk7XG4gICAgICB0aGlzLnByb2Nlc3NTaW1FdmVudHMoKTtcbiAgICAgIHRoaXMuc3luY0NlbGxTcHJpdGVzKCk7XG4gICAgfSBlbHNlIGlmICh3YXNQcmVzc2VkKDMpKSB7XG4gICAgICB0aGlzLnNpbS50cmlnZ2VyUmVhZHlEaXNjaGFyZ2VzKCk7XG4gICAgICB0aGlzLnByb2Nlc3NTaW1FdmVudHMoKTtcbiAgICB9XG5cbiAgICB0aGlzLmxhc3RHYW1lcGFkQnV0dG9ucyA9IHByZXNzZWROb3c7XG4gIH1cblxuICBwcml2YXRlIHNwcml0ZUtleUZvcktpbmQoa2luZDogR3JpZENlbGxbJ2tpbmQnXSk6IHN0cmluZyB8IG51bGwge1xuICAgIHN3aXRjaCAoa2luZCkge1xuICAgICAgY2FzZSAnb2JzZXJ2YXRvcnknOlxuICAgICAgICByZXR1cm4gJ3Nwcl9vYnNlcnZhdG9yeSc7XG4gICAgICBjYXNlICdjYXInOlxuICAgICAgICByZXR1cm4gJ3Nwcl9jYXInO1xuICAgICAgY2FzZSAnYWlycGxhbmUnOlxuICAgICAgICByZXR1cm4gJ3Nwcl9haXJwbGFuZSc7XG4gICAgICBjYXNlICdncm91bmQnOlxuICAgICAgICByZXR1cm4gJ3Nwcl9ncm91bmQnO1xuICAgICAgY2FzZSAncm9kJzpcbiAgICAgICAgcmV0dXJuICdzcHJfcm9kJztcbiAgICAgIGNhc2UgJ3N0b3JtJzpcbiAgICAgICAgcmV0dXJuICdzcHJfc3Rvcm0nO1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQ2VsbFNwcml0ZXMoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2ltLmdyaWRbcl1bY107XG4gICAgICAgIGNvbnN0IHRleEtleSA9IHRoaXMuc3ByaXRlS2V5Rm9yS2luZChjZWxsLmtpbmQpO1xuICAgICAgICBjb25zdCBtYXBLZXkgPSBgJHtjfSwke3J9YDtcbiAgICAgICAgaWYgKCF0ZXhLZXkpIHtcbiAgICAgICAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuY2VsbFNwcml0ZXMuZ2V0KG1hcEtleSk7XG4gICAgICAgICAgaWYgKGV4aXN0aW5nKSB7XG4gICAgICAgICAgICBleGlzdGluZy5kZXN0cm95KCk7XG4gICAgICAgICAgICB0aGlzLmNlbGxTcHJpdGVzLmRlbGV0ZShtYXBLZXkpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGFjdGl2ZUtleXMuYWRkKG1hcEtleSk7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuY2VsbENlbnRlcihjLCByKTtcbiAgICAgICAgbGV0IHNwcml0ZSA9IHRoaXMuY2VsbFNwcml0ZXMuZ2V0KG1hcEtleSk7XG4gICAgICAgIGlmICghc3ByaXRlIHx8IHNwcml0ZS50ZXh0dXJlLmtleSAhPT0gdGV4S2V5KSB7XG4gICAgICAgICAgaWYgKHNwcml0ZSkgc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShwb3MueCwgcG9zLnksIHRleEtleSkuc2V0RGVwdGgoMTApO1xuICAgICAgICAgIHRoaXMuY2VsbFNwcml0ZXMuc2V0KG1hcEtleSwgc3ByaXRlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHNwcml0ZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgICAvLyBTY2FsZSBjbGVhbmx5IHRvIHRpbGUgc2l6ZSBwcmVzZXJ2aW5nIGFzcGVjdCByYXRpb1xuICAgICAgICBjb25zdCB0YXJnZXQgPSBjZWxsLmtpbmQgPT09ICdzdG9ybScgPyB0aGlzLnRpbGVTaXplICogMC45IDogdGhpcy50aWxlU2l6ZSAqIDAuODI7XG4gICAgICAgIGNvbnN0IG1heERpbSA9IE1hdGgubWF4KHNwcml0ZS53aWR0aCwgc3ByaXRlLmhlaWdodCk7XG4gICAgICAgIHNwcml0ZS5zZXRTY2FsZSh0YXJnZXQgLyBtYXhEaW0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgW2ssIHNwcl0gb2YgdGhpcy5jZWxsU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlS2V5cy5oYXMoaykpIHtcbiAgICAgICAgc3ByLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jZWxsU3ByaXRlcy5kZWxldGUoayk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcm9jZXNzU2ltRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGV2ZW50cyA9IHRoaXMuc2ltLmRyYWluRXZlbnRzKCk7XG4gICAgZm9yIChjb25zdCBldiBvZiBldmVudHMpIHtcbiAgICAgIHRoaXMuaGFuZGxlRXZlbnQoZXYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRXZlbnQoZXY6IFNpbUV2ZW50KTogdm9pZCB7XG4gICAgc3dpdGNoIChldi50eXBlKSB7XG4gICAgICBjYXNlICdwbGFjZSc6XG4gICAgICAgIHN0b3JtQXVkaW8ucGxheSgncGxhY2UnLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdyb3RhdGUnOlxuICAgICAgICBzdG9ybUF1ZGlvLnBsYXkoJ3JvdGF0ZScsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnZXJhc2UnOlxuICAgICAgICBzdG9ybUF1ZGlvLnBsYXkoJ3JvdGF0ZScsIHsgdm9sdW1lOiAwLjM1IH0pO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3JvZCc6XG4gICAgICAgIHN0b3JtQXVkaW8ucGxheSgncm9kJywgeyB2b2x1bWU6IDAuNyB9KTtcbiAgICAgICAgaWYgKGV2LmNvbCAhPT0gdW5kZWZpbmVkICYmIGV2LnJvdyAhPT0gdW5kZWZpbmVkICYmIGV2LmxhYmVsKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTGFiZWwoZXYuY29sLCBldi5yb3csIGV2LmxhYmVsLCAnIzdjZjJmZicpO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndmVudCc6XG4gICAgICAgIHN0b3JtQXVkaW8ucGxheSgndmVudCcsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgICBpZiAoZXYuY29sICE9PSB1bmRlZmluZWQgJiYgZXYucm93ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdMYWJlbChldi5jb2wsIGV2LnJvdywgJ1ZFTlRFRCAtMzAlJywgJyM4ZmY3ZmYnKTtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2Rpc2NoYXJnZSc6IHtcbiAgICAgICAgc3Rvcm1BdWRpby5wbGF5KCdkaXNjaGFyZ2UnLCB7IHZvbHVtZTogMC44MiB9KTtcbiAgICAgICAgaWYgKGV2LnBhdGggJiYgZXYucGF0aC5sZW5ndGggPj0gMikge1xuICAgICAgICAgIHRoaXMuc3Bhd25QYXRoQm9sdChldi5wYXRoLCAweDVjZjJmZiwgMC40OCk7XG4gICAgICAgICAgY29uc3QgbGFzdCA9IGV2LnBhdGhbZXYucGF0aC5sZW5ndGggLSAxXTtcbiAgICAgICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgZXYubGFiZWwpIHtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0xhYmVsKGxhc3QuY29sLCBsYXN0LnJvdywgZXYubGFiZWwsICcjM2NmZmIwJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIC8vIFF1aWNrIHNjcmVlbiBmbGFzaCArIHN1YnRsZSBydW1ibGUgb24gZXZlcnkgc3VjY2Vzc2Z1bCBncm91bmQgc3RyaWtlXG4gICAgICAgIHRoaXMuY2xvdWRJbGx1bUFscGhhID0gMC40MjtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMTQwLCAxMjAsIDIzNSwgMjU1LCBmYWxzZSk7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTUwLCAwLjAwNDUpO1xuICAgICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZmFyYWRheSc6XG4gICAgICAgIHN0b3JtQXVkaW8ucGxheSgnZmFyYWRheScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgICAgICBpZiAoZXYuY29sICE9PSB1bmRlZmluZWQgJiYgZXYucm93ICE9PSB1bmRlZmluZWQgJiYgZXYubGFiZWwpIHtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdMYWJlbChldi5jb2wsIGV2LnJvdywgZXYubGFiZWwsICcjMzhlOGZmJyk7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdpbnRlcmNlcHQnOlxuICAgICAgICBzdG9ybUF1ZGlvLnBsYXkoJ2Rpc2NoYXJnZScsIHsgdm9sdW1lOiAwLjg4IH0pO1xuICAgICAgICBpZiAoZXYuY29sICE9PSB1bmRlZmluZWQgJiYgZXYucm93ICE9PSB1bmRlZmluZWQgJiYgZXYudGFyZ2V0KSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkRpcmVjdEJvbHQoXG4gICAgICAgICAgICB7IGNvbDogZXYuY29sLCByb3c6IGV2LnJvdyB9LFxuICAgICAgICAgICAgZXYudGFyZ2V0LFxuICAgICAgICAgICAgMHg3Y2YyZmYsXG4gICAgICAgICAgICAwLjUyXG4gICAgICAgICAgKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdMYWJlbChldi50YXJnZXQuY29sLCBldi50YXJnZXQucm93LCAnSU5URVJDRVBURUQhJywgJyM3Y2YyZmYnKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmNsb3VkSWxsdW1BbHBoYSA9IDAuNDg7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLmZsYXNoKDE2MCwgMTUwLCAyNDAsIDI1NSwgZmFsc2UpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA2KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdzdXJnZSc6XG4gICAgICAgIHN0b3JtQXVkaW8ucGxheSgnc3VyZ2UnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgICBpZiAoZXYuY29sICE9PSB1bmRlZmluZWQgJiYgZXYucm93ICE9PSB1bmRlZmluZWQgJiYgZXYubGFiZWwpIHtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdMYWJlbChldi5jb2wsIGV2LnJvdywgZXYubGFiZWwsICcjZmZiODM4Jyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwNzUpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2xvY2tvdXQnOlxuICAgICAgICBzdG9ybUF1ZGlvLnBsYXkoJ2xvY2tvdXQnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMTgwLCAyNTUsIDY1LCA5NSwgZmFsc2UpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDA5KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdkYW1hZ2UnOlxuICAgICAgICBzdG9ybUF1ZGlvLnBsYXkoJ2RhbWFnZScsIHsgdm9sdW1lOiAwLjkgfSk7XG4gICAgICAgIGlmIChldi5jb2wgIT09IHVuZGVmaW5lZCAmJiBldi5yb3cgIT09IHVuZGVmaW5lZCAmJiBldi50YXJnZXQpIHtcbiAgICAgICAgICB0aGlzLnNwYXduRGlyZWN0Qm9sdChcbiAgICAgICAgICAgIHsgY29sOiBldi5jb2wsIHJvdzogZXYucm93IH0sXG4gICAgICAgICAgICBldi50YXJnZXQsXG4gICAgICAgICAgICAweGZmNTI3NyxcbiAgICAgICAgICAgIDAuNTVcbiAgICAgICAgICApO1xuICAgICAgICAgIGlmIChldi5sYWJlbCkge1xuICAgICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTGFiZWwoZXYudGFyZ2V0LmNvbCwgZXYudGFyZ2V0LnJvdywgZXYubGFiZWwsICcjZmY1YzdjJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuY2xvdWRJbGx1bUFscGhhID0gMC4zNTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMjAwLCAyNTUsIDcwLCA5NSwgZmFsc2UpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDEpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDM1KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd3YXZlQ2xlYXInOlxuICAgICAgICBzdG9ybUF1ZGlvLnBsYXkoJ3dhdmUnLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgICAgICAgaWYgKGV2LmxhYmVsKSB7XG4gICAgICAgICAgdGhpcy51aS5zaG93V2F2ZUJhbm5lcihldi5sYWJlbCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy51aS5jb21taXRSZWNvcmRzKHRoaXMuc2ltLnNjb3JlLCB0aGlzLnNpbS53YXZlKTtcbiAgICAgICAgdGhpcy5zeW5jQ2VsbFNwcml0ZXMoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdnYW1lb3Zlcic6XG4gICAgICAgIHN0b3JtQXVkaW8ucGxheSgnbG9ja291dCcsIHsgdm9sdW1lOiAwLjkgfSk7XG4gICAgICAgIHRoaXMudWkuY29tbWl0UmVjb3Jkcyh0aGlzLnNpbS5zY29yZSwgdGhpcy5zaW0ud2F2ZSk7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QYXRoQm9sdChwYXRoOiBHcmlkQ29vcmRbXSwgY29sb3I6IG51bWJlciwgZHVyYXRpb246IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNlZ21lbnRzOiBQbGFzbWFBcmNbJ3NlZ21lbnRzJ10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBhdGgubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5jZWxsQ2VudGVyKHBhdGhbaV0uY29sLCBwYXRoW2ldLnJvdyk7XG4gICAgICBjb25zdCBiID0gdGhpcy5jZWxsQ2VudGVyKHBhdGhbaSArIDFdLmNvbCwgcGF0aFtpICsgMV0ucm93KTtcbiAgICAgIHRoaXMuYXBwZW5kSmFnZ2VkQm9sdChzZWdtZW50cywgYS54LCBhLnksIGIueCwgYi55LCA0LjIsIDEwLCB0cnVlKTtcbiAgICB9XG4gICAgdGhpcy5hcmNzLnB1c2goeyBzZWdtZW50cywgY29sb3IsIGxpZmU6IGR1cmF0aW9uLCBtYXhMaWZlOiBkdXJhdGlvbiB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25EaXJlY3RCb2x0KFxuICAgIGZyb206IEdyaWRDb29yZCxcbiAgICB0bzogR3JpZENvb3JkLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgZHVyYXRpb246IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5jZWxsQ2VudGVyKGZyb20uY29sLCBmcm9tLnJvdyk7XG4gICAgY29uc3QgYiA9IHRoaXMuY2VsbENlbnRlcih0by5jb2wsIHRvLnJvdyk7XG4gICAgY29uc3Qgc2VnbWVudHM6IFBsYXNtYUFyY1snc2VnbWVudHMnXSA9IFtdO1xuICAgIHRoaXMuYXBwZW5kSmFnZ2VkQm9sdChzZWdtZW50cywgYS54LCBhLnksIGIueCwgYi55LCA1LjIsIDIwLCB0cnVlKTtcbiAgICB0aGlzLmFyY3MucHVzaCh7IHNlZ21lbnRzLCBjb2xvciwgbGlmZTogZHVyYXRpb24sIG1heExpZmU6IGR1cmF0aW9uIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBlbmRKYWdnZWRCb2x0KFxuICAgIG91dDogUGxhc21hQXJjWydzZWdtZW50cyddLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgd2lkdGg6IG51bWJlcixcbiAgICBqaXR0ZXI6IG51bWJlcixcbiAgICBhbGxvd0JyYW5jaGVzOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gNDtcbiAgICBsZXQgcHggPSB4MTtcbiAgICBsZXQgcHkgPSB5MTtcbiAgICBjb25zdCBkeCA9IHgyIC0geDE7XG4gICAgY29uc3QgZHkgPSB5MiAtIHkxO1xuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgIGNvbnN0IG54ID0gLWR5IC8gbGVuO1xuICAgIGNvbnN0IG55ID0gZHggLyBsZW47XG5cbiAgICBmb3IgKGxldCBzID0gMTsgcyA8PSBzdGVwczsgcysrKSB7XG4gICAgICBjb25zdCB0ID0gcyAvIHN0ZXBzO1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gcyA8IHN0ZXBzID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMiAqIGppdHRlciA6IDA7XG4gICAgICBjb25zdCBxeCA9IHgxICsgZHggKiB0ICsgbnggKiBvZmZzZXQ7XG4gICAgICBjb25zdCBxeSA9IHkxICsgZHkgKiB0ICsgbnkgKiBvZmZzZXQ7XG4gICAgICBvdXQucHVzaCh7IHgxOiBweCwgeTE6IHB5LCB4MjogcXgsIHkyOiBxeSwgd2lkdGggfSk7XG5cbiAgICAgIC8vIENyaXNwIGJyYW5jaGluZyBwbGFzbWEgc2lkZS1sZWFkZXJzXG4gICAgICBpZiAoYWxsb3dCcmFuY2hlcyAmJiBzIDwgc3RlcHMgJiYgTWF0aC5yYW5kb20oKSA8IDAuNTUpIHtcbiAgICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKGR5LCBkeCkgKyAoTWF0aC5yYW5kb20oKSA8IDAuNSA/IDEgOiAtMSkgKiAoMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjU1KTtcbiAgICAgICAgY29uc3QgYmxlbiA9IGxlbiAqICgwLjMyICsgTWF0aC5yYW5kb20oKSAqIDAuMjUpO1xuICAgICAgICBjb25zdCBieCA9IHF4ICsgTWF0aC5jb3MoYW5nbGUpICogYmxlbjtcbiAgICAgICAgY29uc3QgYnkgPSBxeSArIE1hdGguc2luKGFuZ2xlKSAqIGJsZW47XG4gICAgICAgIHRoaXMuYXBwZW5kSmFnZ2VkQm9sdChvdXQsIHF4LCBxeSwgYngsIGJ5LCB3aWR0aCAqIDAuNSwgaml0dGVyICogMC41LCBmYWxzZSk7XG4gICAgICB9XG5cbiAgICAgIHB4ID0gcXg7XG4gICAgICBweSA9IHF5O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ0xhYmVsKFxuICAgIGNvbDogbnVtYmVyLFxuICAgIHJvdzogbnVtYmVyLFxuICAgIG1zZzogc3RyaW5nLFxuICAgIGNvbG9yOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5jZWxsQ2VudGVyKGNvbCwgcm93KTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocG9zLngsIHBvcy55IC0gdGhpcy50aWxlU2l6ZSAqIDAuMjUsIG1zZywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5tYXgoMTMsIE1hdGgucm91bmQodGhpcy50aWxlU2l6ZSAqIDAuMjQpKX1weGAsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA0MDkxNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI1KTtcblxuICAgIHRoaXMubGFiZWxzLnB1c2goe1xuICAgICAgdGV4dDogdHh0LFxuICAgICAgdnk6IC0zOCxcbiAgICAgIGxpZmU6IDAuOTUsXG4gICAgICBtYXhMaWZlOiAwLjk1LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckxhYmVscygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5sYWJlbHMpIHtcbiAgICAgIGwudGV4dC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMubGFiZWxzID0gW107XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKHRpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIHRoaXMucG9sbEdhbWVwYWQodGltZSk7XG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgdGhpcy5wcm9jZXNzU2ltRXZlbnRzKCk7XG5cbiAgICAvLyBVcGRhdGUgY2xvdWQgZmxhc2ggZGVjYXlcbiAgICBpZiAodGhpcy5jbG91ZElsbHVtQWxwaGEgPiAwKSB7XG4gICAgICB0aGlzLmNsb3VkSWxsdW1BbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMuY2xvdWRJbGx1bUFscGhhIC0gZHQgKiAxLjYpO1xuICAgIH1cbiAgICB0aGlzLmNsb3VkRmxhc2hSZWN0LnNldEFscGhhKHRoaXMuY2xvdWRJbGx1bUFscGhhKTtcblxuICAgIC8vIFVwZGF0ZSBzcHJpdGVzIChzbG93IHN0b3JtIHJvdGF0aW9uICsgZGFtYWdlL2ZsYXNoIHRpbnRzKVxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2ltLmdyaWRbcl1bY107XG4gICAgICAgIGNvbnN0IHNwciA9IHRoaXMuY2VsbFNwcml0ZXMuZ2V0KGAke2N9LCR7cn1gKTtcbiAgICAgICAgaWYgKCFzcHIpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoY2VsbC5raW5kID09PSAnc3Rvcm0nKSB7XG4gICAgICAgICAgY29uc3Qgc3BpblNwZWVkID0gMC40NSArIChjZWxsLmNoYXJnZSAvIDEwMCkgKiAxLjk7XG4gICAgICAgICAgc3ByLnJvdGF0aW9uICs9IHNwaW5TcGVlZCAqIGR0O1xuICAgICAgICB9XG4gICAgICAgIGlmIChjZWxsLmRhbWFnZVRpbWVyID4gMCkge1xuICAgICAgICAgIHNwci5zZXRUaW50KDB4ZmY0NzY5KS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgICB9IGVsc2UgaWYgKGNlbGwuZmxhc2hUaW1lciA+IDApIHtcbiAgICAgICAgICBzcHIuc2V0VGludCgweDllZjdmZikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3ByLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIGxhYmVsc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmxhYmVscy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbCA9IHRoaXMubGFiZWxzW2ldO1xuICAgICAgbC5saWZlIC09IGR0O1xuICAgICAgbC50ZXh0LnkgKz0gbC52eSAqIGR0O1xuICAgICAgbC50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIGwubGlmZSAvIGwubWF4TGlmZSkpO1xuICAgICAgaWYgKGwubGlmZSA8PSAwKSB7XG4gICAgICAgIGwudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMubGFiZWxzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGxhc21hIGJvbHRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYXJjcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5hcmNzW2ldLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hcmNzW2ldLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmFyY3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZHJhd1JhaW4oZHQpO1xuICAgIHRoaXMuZHJhd0dyaWRBbmRab25lcygpO1xuICAgIHRoaXMuZHJhd1dpcmVzQW5kR2F1Z2VzKCk7XG4gICAgdGhpcy5kcmF3UGxhc21hQXJjcygpO1xuXG4gICAgdGhpcy51aS51cGRhdGUodGhpcy5zaW0uZ2V0U25hcHNob3QoKSwgZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmFpbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucmFpbkdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgZm9yIChjb25zdCBkcm9wIG9mIHRoaXMucmFpbikge1xuICAgICAgZHJvcC55ICs9IGRyb3Auc3BlZWQgKiBkdDtcbiAgICAgIGRyb3AueCAtPSBkcm9wLnNwZWVkICogMC4yMiAqIGR0O1xuICAgICAgaWYgKGRyb3AueSA+IGggKyAyMCkge1xuICAgICAgICBkcm9wLnkgPSAtMjA7XG4gICAgICAgIGRyb3AueCA9IE1hdGgucmFuZG9tKCkgKiAodyArIDEyMCk7XG4gICAgICB9XG4gICAgICBpZiAoZHJvcC54IDwgLTIwKSB7XG4gICAgICAgIGRyb3AueCA9IHcgKyAyMDtcbiAgICAgIH1cbiAgICAgIGcubGluZVN0eWxlKDEuMiwgMHg3YmRmZmYsIGRyb3AuYWxwaGEgKyB0aGlzLmNsb3VkSWxsdW1BbHBoYSAqIDAuMjUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKGRyb3AueCwgZHJvcC55KTtcbiAgICAgIGcubGluZVRvKGRyb3AueCAtIGRyb3AubGVuICogMC4yMiwgZHJvcC55ICsgZHJvcC5sZW4pO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JpZEFuZFpvbmVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdyaWRHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHRzID0gdGhpcy50aWxlU2l6ZTtcbiAgICBjb25zdCBib2FyZFcgPSB0cyAqIEdSSURfQ09MUztcbiAgICBjb25zdCBib2FyZEggPSB0cyAqIEdSSURfUk9XUztcblxuICAgIC8vIEJvYXJkIGJhY2tpbmcgcGxhdGVcbiAgICBnLmZpbGxTdHlsZSgweDA2MGQyMCwgMC42Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodGhpcy5ncmlkT3JpZ2luWCAtIDYsIHRoaXMuZ3JpZE9yaWdpblkgLSA2LCBib2FyZFcgKyAxMiwgYm9hcmRIICsgMTIsIDEwKTtcblxuICAgIC8vIE91dGVyIGJvcmRlciBnbG93cyByZWQgZHVyaW5nIFN5c3RlbSBMb2Nrb3V0LCBjeWFuIG90aGVyd2lzZVxuICAgIGNvbnN0IGxvY2tlZCA9IHRoaXMuc2ltLmxvY2tvdXRUaW1lciA+IDA7XG4gICAgY29uc3QgYm9yZGVyQ29sb3IgPSBsb2NrZWQgPyAweGZmNDc2OSA6IDB4MzhlOGZmO1xuICAgIGNvbnN0IGJvcmRlckFscGhhID0gbG9ja2VkXG4gICAgICA/IDAuNjUgKyAwLjMgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxNClcbiAgICAgIDogMC40MiArIHRoaXMuY2xvdWRJbGx1bUFscGhhICogMC41O1xuICAgIGcubGluZVN0eWxlKDIuNSwgYm9yZGVyQ29sb3IsIGJvcmRlckFscGhhKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHRoaXMuZ3JpZE9yaWdpblggLSA2LCB0aGlzLmdyaWRPcmlnaW5ZIC0gNiwgYm9hcmRXICsgMTIsIGJvYXJkSCArIDEyLCAxMCk7XG5cbiAgICAvLyBHcmlkIGNlbGxzXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCB4ID0gdGhpcy5ncmlkT3JpZ2luWCArIGMgKiB0cztcbiAgICAgICAgY29uc3QgeSA9IHRoaXMuZ3JpZE9yaWdpblkgKyByICogdHM7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLnNpbS5ncmlkW3JdW2NdO1xuXG4gICAgICAgIC8vIFN1YnRsZSBjZWxsIGZpbGxcbiAgICAgICAgY29uc3QgaXNTcGVjaWFsID0gY2VsbC5raW5kICE9PSAnZW1wdHknICYmIGNlbGwua2luZCAhPT0gJ3dpcmUnO1xuICAgICAgICBnLmZpbGxTdHlsZShpc1NwZWNpYWwgPyAweDEwMWY0NCA6IDB4MGIxNTMwLCBpc1NwZWNpYWwgPyAwLjU1IDogMC4zOCk7XG4gICAgICAgIGcuZmlsbFJlY3QoeCArIDIsIHkgKyAyLCB0cyAtIDQsIHRzIC0gNCk7XG5cbiAgICAgICAgZy5saW5lU3R5bGUoMSwgMHgyZjZmYTMsIDAuMjgpO1xuICAgICAgICBnLnN0cm9rZVJlY3QoeCArIDIsIHkgKyAyLCB0cyAtIDQsIHRzIC0gNCk7XG5cbiAgICAgICAgLy8gUm9kIDN4MyBwcm90ZWN0aW9uIGF1cmEgZm9yIHBsYWNlZCByb2RzXG4gICAgICAgIGlmIChjZWxsLmtpbmQgPT09ICdyb2QnKSB7XG4gICAgICAgICAgY29uc3QgcnggPSB0aGlzLmdyaWRPcmlnaW5YICsgTWF0aC5tYXgoMCwgYyAtIDEpICogdHM7XG4gICAgICAgICAgY29uc3QgcnkgPSB0aGlzLmdyaWRPcmlnaW5ZICsgTWF0aC5tYXgoMCwgciAtIDEpICogdHM7XG4gICAgICAgICAgY29uc3QgcncgPSAoTWF0aC5taW4oR1JJRF9DT0xTIC0gMSwgYyArIDEpIC0gTWF0aC5tYXgoMCwgYyAtIDEpICsgMSkgKiB0cztcbiAgICAgICAgICBjb25zdCByaCA9IChNYXRoLm1pbihHUklEX1JPV1MgLSAxLCByICsgMSkgLSBNYXRoLm1heCgwLCByIC0gMSkgKyAxKSAqIHRzO1xuICAgICAgICAgIGcubGluZVN0eWxlKDEuNSwgMHgzOGU4ZmYsIDAuMzUpO1xuICAgICAgICAgIGcuc3Ryb2tlUmVjdChyeCArIDMsIHJ5ICsgMywgcncgLSA2LCByaCAtIDYpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSG92ZXIgaGlnaGxpZ2h0ICYgcm9kIHBsYWNlbWVudCBwcmV2aWV3XG4gICAgaWYgKHRoaXMuaG92ZXJDb29yZCAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgeyBjb2wsIHJvdyB9ID0gdGhpcy5ob3ZlckNvb3JkO1xuICAgICAgY29uc3QgaHggPSB0aGlzLmdyaWRPcmlnaW5YICsgY29sICogdHM7XG4gICAgICBjb25zdCBoeSA9IHRoaXMuZ3JpZE9yaWdpblkgKyByb3cgKiB0cztcbiAgICAgIGNvbnN0IGNvbEhpZ2hsaWdodCA9IGxvY2tlZFxuICAgICAgICA/IDB4ZmY0NzY5XG4gICAgICAgIDogdGhpcy5zaW0uc2VsZWN0ZWRUb29sID09PSAnZXJhc2UnXG4gICAgICAgICAgPyAweGZmN2I1NFxuICAgICAgICAgIDogMHgzOGU4ZmY7XG4gICAgICBnLmxpbmVTdHlsZSgyLjIsIGNvbEhpZ2hsaWdodCwgMC44NSk7XG4gICAgICBnLnN0cm9rZVJlY3QoaHggKyAyLCBoeSArIDIsIHRzIC0gNCwgdHMgLSA0KTtcblxuICAgICAgaWYgKHRoaXMuc2ltLnNlbGVjdGVkVG9vbCA9PT0gJ3JvZCcgJiYgIWxvY2tlZCkge1xuICAgICAgICBjb25zdCByeCA9IHRoaXMuZ3JpZE9yaWdpblggKyBNYXRoLm1heCgwLCBjb2wgLSAxKSAqIHRzO1xuICAgICAgICBjb25zdCByeSA9IHRoaXMuZ3JpZE9yaWdpblkgKyBNYXRoLm1heCgwLCByb3cgLSAxKSAqIHRzO1xuICAgICAgICBjb25zdCBydyA9IChNYXRoLm1pbihHUklEX0NPTFMgLSAxLCBjb2wgKyAxKSAtIE1hdGgubWF4KDAsIGNvbCAtIDEpICsgMSkgKiB0cztcbiAgICAgICAgY29uc3QgcmggPSAoTWF0aC5taW4oR1JJRF9ST1dTIC0gMSwgcm93ICsgMSkgLSBNYXRoLm1heCgwLCByb3cgLSAxKSArIDEpICogdHM7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MzhlOGZmLCAwLjEpO1xuICAgICAgICBnLmZpbGxSZWN0KHJ4ICsgMiwgcnkgKyAyLCBydyAtIDQsIHJoIC0gNCk7XG4gICAgICAgIGcubGluZVN0eWxlKDEuNSwgMHg3Y2YyZmYsIDAuNjUpO1xuICAgICAgICBnLnN0cm9rZVJlY3QocnggKyAyLCByeSArIDIsIHJ3IC0gNCwgcmggLSA0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdXaXJlc0FuZEdhdWdlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy53aXJlR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB0cyA9IHRoaXMudGlsZVNpemU7XG4gICAgY29uc3QgaGFsZiA9IHRzIC8gMjtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2ltLmdyaWRbcl1bY107XG4gICAgICAgIGNvbnN0IHsgeDogY3gsIHk6IGN5IH0gPSB0aGlzLmNlbGxDZW50ZXIoYywgcik7XG5cbiAgICAgICAgLy8gRHJhdyBjb25kdWN0aXZlIGNpcmN1aXQgd2lyZXNcbiAgICAgICAgaWYgKGNlbGwua2luZCA9PT0gJ3dpcmUnKSB7XG4gICAgICAgICAgY29uc3QgaG90ID0gY2VsbC5vdmVybG9hZCA+IDY1O1xuICAgICAgICAgIGNvbnN0IG91dGVyQ29sb3IgPSBob3QgPyAweDZiMjgxYyA6IDB4MWEzMzVjO1xuICAgICAgICAgIGNvbnN0IGNvcmVDb2xvciA9XG4gICAgICAgICAgICBjZWxsLmZsYXNoVGltZXIgPiAwXG4gICAgICAgICAgICAgID8gMHhmZmZmZmZcbiAgICAgICAgICAgICAgOiBob3RcbiAgICAgICAgICAgICAgICA/IDB4ZmY4YTNkXG4gICAgICAgICAgICAgICAgOiBjZWxsLmVuZXJnaXplZFxuICAgICAgICAgICAgICAgICAgPyAweDM4ZThmZlxuICAgICAgICAgICAgICAgICAgOiAweDRmOTVjNDtcbiAgICAgICAgICBjb25zdCBvdXRlclcgPSBNYXRoLm1heCg3LCB0cyAqIDAuMTkpO1xuICAgICAgICAgIGNvbnN0IGNvcmVXID0gTWF0aC5tYXgoMywgdHMgKiAwLjA4NSk7XG5cbiAgICAgICAgICAvLyBEcmF3IGFybXNcbiAgICAgICAgICBjb25zdCBhcm1zOiBBcnJheTx7IGJpdDogbnVtYmVyOyB0eDogbnVtYmVyOyB0eTogbnVtYmVyIH0+ID0gW1xuICAgICAgICAgICAgeyBiaXQ6IERJUl9OLCB0eDogY3gsIHR5OiBjeSAtIGhhbGYgfSxcbiAgICAgICAgICAgIHsgYml0OiBESVJfRSwgdHg6IGN4ICsgaGFsZiwgdHk6IGN5IH0sXG4gICAgICAgICAgICB7IGJpdDogRElSX1MsIHR4OiBjeCwgdHk6IGN5ICsgaGFsZiB9LFxuICAgICAgICAgICAgeyBiaXQ6IERJUl9XLCB0eDogY3ggLSBoYWxmLCB0eTogY3kgfSxcbiAgICAgICAgICBdO1xuXG4gICAgICAgICAgLy8gT3V0ZXIgaW5zdWxhdGVkIGNvbmR1aXRcbiAgICAgICAgICBnLmxpbmVTdHlsZShvdXRlclcsIG91dGVyQ29sb3IsIDAuOTUpO1xuICAgICAgICAgIGZvciAoY29uc3QgYXJtIG9mIGFybXMpIHtcbiAgICAgICAgICAgIGlmIChjZWxsLm1hc2sgJiBhcm0uYml0KSB7XG4gICAgICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgICAgIGcubW92ZVRvKGN4LCBjeSk7XG4gICAgICAgICAgICAgIGcubGluZVRvKGFybS50eCwgYXJtLnR5KTtcbiAgICAgICAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIGcuZmlsbFN0eWxlKG91dGVyQ29sb3IsIDEpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIG91dGVyVyAqIDAuNTYpO1xuXG4gICAgICAgICAgLy8gSW5uZXIgZ2xvd2luZyBjb25kdWN0b3JcbiAgICAgICAgICBnLmxpbmVTdHlsZShjb3JlVywgY29yZUNvbG9yLCBjZWxsLmVuZXJnaXplZCB8fCBjZWxsLmZsYXNoVGltZXIgPiAwID8gMSA6IDAuOCk7XG4gICAgICAgICAgZm9yIChjb25zdCBhcm0gb2YgYXJtcykge1xuICAgICAgICAgICAgaWYgKGNlbGwubWFzayAmIGFybS5iaXQpIHtcbiAgICAgICAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgICAgZy5tb3ZlVG8oY3gsIGN5KTtcbiAgICAgICAgICAgICAgZy5saW5lVG8oYXJtLnR4LCBhcm0udHkpO1xuICAgICAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgZy5maWxsU3R5bGUoY29yZUNvbG9yLCAxKTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCBjb3JlVyAqIDAuODUpO1xuXG4gICAgICAgICAgLy8gRmxvd2luZyBjaGFyZ2UgcHVsc2UgZG90cyB3aGVuIGVuZXJnaXplZFxuICAgICAgICAgIGlmIChjZWxsLmVuZXJnaXplZCkge1xuICAgICAgICAgICAgY29uc3QgcHVsc2VUID0gKHRoaXMuZWxhcHNlZCAqIDIuMiArIChjICsgcikgKiAwLjI1KSAlIDE7XG4gICAgICAgICAgICBnLmZpbGxTdHlsZSgweGQ5ZmNmZiwgMC45KTtcbiAgICAgICAgICAgIGZvciAoY29uc3QgYXJtIG9mIGFybXMpIHtcbiAgICAgICAgICAgICAgaWYgKGNlbGwubWFzayAmIGFybS5iaXQpIHtcbiAgICAgICAgICAgICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihjeCwgYXJtLnR4LCBwdWxzZVQpO1xuICAgICAgICAgICAgICAgIGNvbnN0IHB5ID0gUGhhc2VyLk1hdGguTGluZWFyKGN5LCBhcm0udHksIHB1bHNlVCk7XG4gICAgICAgICAgICAgICAgZy5maWxsQ2lyY2xlKHB4LCBweSwgTWF0aC5tYXgoMiwgdHMgKiAwLjA0KSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBUaGVybWFsIG92ZXJsb2FkIGluZGljYXRvciBiYXIgb24gaG90IHdpcmVzXG4gICAgICAgICAgaWYgKGNlbGwub3ZlcmxvYWQgPiAxNSkge1xuICAgICAgICAgICAgY29uc3QgcmF0aW8gPSBNYXRoLm1pbigxLCBjZWxsLm92ZXJsb2FkIC8gMTAwKTtcbiAgICAgICAgICAgIGNvbnN0IGJ3ID0gdHMgKiAwLjU2O1xuICAgICAgICAgICAgY29uc3QgYmggPSA0O1xuICAgICAgICAgICAgZy5maWxsU3R5bGUoMHgwOTExMjQsIDAuODUpO1xuICAgICAgICAgICAgZy5maWxsUmVjdChjeCAtIGJ3IC8gMiwgY3kgKyB0cyAqIDAuMzQsIGJ3LCBiaCk7XG4gICAgICAgICAgICBnLmZpbGxTdHlsZShyYXRpbyA+IDAuNyA/IDB4ZmY0NzY5IDogMHhmZmI4MzgsIDAuOTUpO1xuICAgICAgICAgICAgZy5maWxsUmVjdChjeCAtIGJ3IC8gMiwgY3kgKyB0cyAqIDAuMzQsIGJ3ICogcmF0aW8sIGJoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTdG9ybSBjZWxsIHVwZHJhZnQgY2hhcmdlIHJpbmdcbiAgICAgICAgaWYgKGNlbGwua2luZCA9PT0gJ3N0b3JtJykge1xuICAgICAgICAgIGNvbnN0IHJhZCA9IHRzICogMC40MztcbiAgICAgICAgICBjb25zdCBwY3QgPSBNYXRoLm1pbigxLCBjZWxsLmNoYXJnZSAvIDEwMCk7XG4gICAgICAgICAgY29uc3QgcmluZ0NvbG9yID0gY2VsbC5oYXNHcm91bmRlZFBhdGhcbiAgICAgICAgICAgID8gMHgzY2ZmYjBcbiAgICAgICAgICAgIDogcGN0ID4gMC43MlxuICAgICAgICAgICAgICA/IDB4ZmY0NzY5XG4gICAgICAgICAgICAgIDogMHgzOGU4ZmY7XG5cbiAgICAgICAgICBnLmxpbmVTdHlsZSgzLjIsIDB4MGMxOTM4LCAwLjg1KTtcbiAgICAgICAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHJhZCk7XG5cbiAgICAgICAgICBnLmxpbmVTdHlsZSgzLjUsIHJpbmdDb2xvciwgMC45NSk7XG4gICAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgICBnLmFyYyhcbiAgICAgICAgICAgIGN4LFxuICAgICAgICAgICAgY3ksXG4gICAgICAgICAgICByYWQsXG4gICAgICAgICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAgICAgICAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHBjdCxcbiAgICAgICAgICAgIGZhbHNlXG4gICAgICAgICAgKTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZhcmFkYXktY2FnZSBoZXhhZ29uYWwgaGFsbyBhcm91bmQgc2hpZWxkZWQgQ2FycyAmIEFpcnBsYW5lc1xuICAgICAgICBpZiAoKGNlbGwua2luZCA9PT0gJ2NhcicgfHwgY2VsbC5raW5kID09PSAnYWlycGxhbmUnKSAmJiAoY2VsbC5mYXJhZGF5U2hpZWxkZWQgfHwgY2VsbC5mbGFzaFRpbWVyID4gMCkpIHtcbiAgICAgICAgICBjb25zdCByYWQgPSB0cyAqIDAuNDQ7XG4gICAgICAgICAgY29uc3QgYWxwaGEgPSBjZWxsLmZsYXNoVGltZXIgPiAwID8gMC45NSA6IDAuNDggKyAwLjIgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLjIsIDB4MzhlOGZmLCBhbHBoYSk7XG4gICAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgLyAzKSAqIGkgLSBNYXRoLlBJIC8gNjtcbiAgICAgICAgICAgIGNvbnN0IGh4ID0gY3ggKyBNYXRoLmNvcyhhbmcpICogcmFkO1xuICAgICAgICAgICAgY29uc3QgaHkgPSBjeSArIE1hdGguc2luKGFuZykgKiByYWQ7XG4gICAgICAgICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8oaHgsIGh5KTtcbiAgICAgICAgICAgIGVsc2UgZy5saW5lVG8oaHgsIGh5KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExpZ2h0bmluZyByb2QgcmVtYWluaW5nIGNoYXJnZXMgcGlwc1xuICAgICAgICBpZiAoY2VsbC5raW5kID09PSAncm9kJykge1xuICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY2VsbC5yb2RDaGFyZ2VzOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHB4ID0gY3ggLSA2ICsgaSAqIDEyO1xuICAgICAgICAgICAgY29uc3QgcHkgPSBjeSArIHRzICogMC4zODtcbiAgICAgICAgICAgIGcuZmlsbFN0eWxlKDB4N2NmMmZmLCAxKTtcbiAgICAgICAgICAgIGcuZmlsbENpcmNsZShweCwgcHksIDMuNSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxhc21hQXJjcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBhcmMgb2YgdGhpcy5hcmNzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIGFyYy5saWZlIC8gYXJjLm1heExpZmUpO1xuICAgICAgLy8gT3V0ZXIgZWxlY3RyaWMgZ2xvd1xuICAgICAgZm9yIChjb25zdCBzZWcgb2YgYXJjLnNlZ21lbnRzKSB7XG4gICAgICAgIGcubGluZVN0eWxlKHNlZy53aWR0aCAqIDIuNCwgYXJjLmNvbG9yLCBhbHBoYSAqIDAuMzUpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhzZWcueDEsIHNlZy55MSk7XG4gICAgICAgIGcubGluZVRvKHNlZy54Miwgc2VnLnkyKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gQ3Jpc3AgcGxhc21hIGNvcmVcbiAgICAgICAgZy5saW5lU3R5bGUoc2VnLndpZHRoICogMC44NSwgMHhmMGZkZmYsIGFscGhhKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oc2VnLngxLCBzZWcueTEpO1xuICAgICAgICBnLmxpbmVUbyhzZWcueDIsIHNlZy55Mik7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncGxhY2UnXG4gIHwgJ3JvdGF0ZSdcbiAgfCAncm9kJ1xuICB8ICdkaXNjaGFyZ2UnXG4gIHwgJ2ZhcmFkYXknXG4gIHwgJ3ZlbnQnXG4gIHwgJ3N1cmdlJ1xuICB8ICdsb2Nrb3V0J1xuICB8ICdkYW1hZ2UnXG4gIHwgJ3dhdmUnO1xuXG5jbGFzcyBTdG9ybUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0aHVuZGVyaGVhZF9jaXJjdWl0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybiBQcm9taXNlLnJlc29sdmUoKTtcbiAgICBpZiAodGhpcy5sb2FkaW5nUHJvbWlzZSkgcmV0dXJuIHRoaXMubG9hZGluZ1Byb21pc2U7XG4gICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMubWFuYWdlclxuICAgICAgLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3N0b3JtLm1wMycsXG4gICAgICAgIHBsYWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZS53YXYnLFxuICAgICAgICByb3RhdGU6ICdhc3NldHMvYXVkaW8vc2Z4X3JvdGF0ZS53YXYnLFxuICAgICAgICByb2Q6ICdhc3NldHMvYXVkaW8vc2Z4X3JvZC53YXYnLFxuICAgICAgICBkaXNjaGFyZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X2Rpc2NoYXJnZS53YXYnLFxuICAgICAgICBmYXJhZGF5OiAnYXNzZXRzL2F1ZGlvL3NmeF9mYXJhZGF5LndhdicsXG4gICAgICAgIHZlbnQ6ICdhc3NldHMvYXVkaW8vc2Z4X3ZlbnQud2F2JyxcbiAgICAgICAgc3VyZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X3N1cmdlLndhdicsXG4gICAgICAgIGxvY2tvdXQ6ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2tvdXQud2F2JyxcbiAgICAgICAgZGFtYWdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9kYW1hZ2Uud2F2JyxcbiAgICAgICAgd2F2ZTogJ2Fzc2V0cy9hdWRpby9zZnhfd2F2ZS53YXYnLFxuICAgICAgfSlcbiAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgfSlcbiAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgIH0pO1xuICAgIHJldHVybiB0aGlzLmxvYWRpbmdQcm9taXNlO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB2b2lkIHRoaXMucHJlbG9hZCgpLnRoZW4oKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC43OCxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDYsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc3Rvcm1BdWRpbyA9IG5ldyBTdG9ybUF1ZGlvKCk7XG4iLCAiZXhwb3J0IGNvbnN0IERJUl9OID0gMTtcbmV4cG9ydCBjb25zdCBESVJfRSA9IDI7XG5leHBvcnQgY29uc3QgRElSX1MgPSA0O1xuZXhwb3J0IGNvbnN0IERJUl9XID0gODtcblxuZXhwb3J0IGNvbnN0IEdSSURfQ09MUyA9IDk7XG5leHBvcnQgY29uc3QgR1JJRF9ST1dTID0gNztcblxuZXhwb3J0IHR5cGUgQ2VsbEtpbmQgPVxuICB8ICdlbXB0eSdcbiAgfCAnd2lyZSdcbiAgfCAnc3Rvcm0nXG4gIHwgJ2dyb3VuZCdcbiAgfCAnb2JzZXJ2YXRvcnknXG4gIHwgJ2NhcidcbiAgfCAnYWlycGxhbmUnXG4gIHwgJ3JvZCc7XG5cbmV4cG9ydCB0eXBlIFRvb2xNb2RlID0gJ3dpcmUnIHwgJ3JvZCcgfCAndmVudCcgfCAnZXJhc2UnO1xuXG5leHBvcnQgdHlwZSBTY3JlZW5Nb2RlID0gJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgR3JpZENvb3JkIHtcbiAgY29sOiBudW1iZXI7XG4gIHJvdzogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdyaWRDZWxsIHtcbiAgY29sOiBudW1iZXI7XG4gIHJvdzogbnVtYmVyO1xuICBraW5kOiBDZWxsS2luZDtcbiAgLyoqIEJpdG1hc2sgb2YgRElSX04gfCBESVJfRSB8IERJUl9TIHwgRElSX1cgZm9yIHdpcmUgY29ubmVjdGlvbnMgKi9cbiAgbWFzazogbnVtYmVyO1xuICAvKiogU3Rvcm0gdXBkcmFmdCBjaGFyZ2UgMC4uMTAwICovXG4gIGNoYXJnZTogbnVtYmVyO1xuICAvKiogU3Rvcm0gY2hhcmdlIGJ1aWxkdXAgcGVyIHNlY29uZCAqL1xuICBjaGFyZ2VSYXRlOiBudW1iZXI7XG4gIC8qKiBXaXJlIHRoZXJtYWwvdm9sdGFnZSBvdmVybG9hZCAwLi4xMjAgKi9cbiAgb3ZlcmxvYWQ6IG51bWJlcjtcbiAgLyoqIENvb2xkb3duIGJlZm9yZSB0aGlzIHN0b3JtIGNlbGwgY2FuIGJlIHZlbnRlZCBhZ2FpbiAqL1xuICB2ZW50Q29vbGRvd246IG51bWJlcjtcbiAgLyoqIFJlbWFpbmluZyBpbnRlcmNlcHRpb24gY2hhcmdlcyBvbiBhIGxpZ2h0bmluZyByb2QgKi9cbiAgcm9kQ2hhcmdlczogbnVtYmVyO1xuICAvKiogVHJ1ZSBpZiBzdG9ybSBjZWxsIGN1cnJlbnRseSBoYXMgYSB2YWxpZCBwYXRoIHRvIGdyb3VuZC9yb2QgKi9cbiAgaGFzR3JvdW5kZWRQYXRoOiBib29sZWFuO1xuICAvKiogVHJ1ZSBpZiB3aXJlIGlzIGN1cnJlbnRseSBwYXJ0IG9mIGFuIGFjdGl2ZSBncm91bmRlZCBzdG9ybSBwYXRoICovXG4gIGVuZXJnaXplZDogYm9vbGVhbjtcbiAgLyoqIFRydWUgaWYgY2FyL2FpcnBsYW5lIGlzIGN1cnJlbnRseSBzaGllbGRlZCBieSBhbiBhZGphY2VudCBlbmVyZ2l6ZWQgRmFyYWRheSBwYXRoICovXG4gIGZhcmFkYXlTaGllbGRlZDogYm9vbGVhbjtcbiAgLyoqIFZpc3VhbCBnbG93IHRpbWVyIChzZWNvbmRzKSAqL1xuICBmbGFzaFRpbWVyOiBudW1iZXI7XG4gIC8qKiBWaXN1YWwgZGFtYWdlIHRpbnQgdGltZXIgKHNlY29uZHMpICovXG4gIGRhbWFnZVRpbWVyOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnQge1xuICB0eXBlOlxuICAgIHwgJ2Rpc2NoYXJnZSdcbiAgICB8ICdmYXJhZGF5J1xuICAgIHwgJ3N1cmdlJ1xuICAgIHwgJ2xvY2tvdXQnXG4gICAgfCAnaW50ZXJjZXB0J1xuICAgIHwgJ2RhbWFnZSdcbiAgICB8ICd3YXZlQ2xlYXInXG4gICAgfCAnZ2FtZW92ZXInXG4gICAgfCAndmVudCdcbiAgICB8ICdwbGFjZSdcbiAgICB8ICdyb3RhdGUnXG4gICAgfCAncm9kJ1xuICAgIHwgJ2VyYXNlJztcbiAgY29sPzogbnVtYmVyO1xuICByb3c/OiBudW1iZXI7XG4gIHBhdGg/OiBHcmlkQ29vcmRbXTtcbiAgdGFyZ2V0PzogR3JpZENvb3JkO1xuICB2YWx1ZT86IG51bWJlcjtcbiAgbGFiZWw/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVN0YXRlU25hcHNob3Qge1xuICBzY3JlZW46IFNjcmVlbk1vZGU7XG4gIHdhdmU6IG51bWJlcjtcbiAgd2F2ZURpc2NoYXJnZXM6IG51bWJlcjtcbiAgd2F2ZVRhcmdldDogbnVtYmVyO1xuICBzY29yZTogbnVtYmVyO1xuICBpbnRlZ3JpdHk6IG51bWJlcjtcbiAgc3VyZ2VNZXRlcjogbnVtYmVyO1xuICBsb2Nrb3V0VGltZXI6IG51bWJlcjtcbiAgcm9kc0F2YWlsYWJsZTogbnVtYmVyO1xuICBzZWxlY3RlZFRvb2w6IFRvb2xNb2RlO1xuICBncm91bmRlZENvdW50OiBudW1iZXI7XG4gIGZhcmFkYXlDb3VudDogbnVtYmVyO1xuICByZWFkeURpc2NoYXJnZXM6IG51bWJlcjtcbiAgbGl2ZXM6IG51bWJlcjtcbiAgcGxheWVyOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFBlcnNpc3RlZFJlY29yZHMge1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgYmVzdFdhdmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lSGFuZGxlIHtcbiAgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90O1xuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZDtcbiAgcGF1c2UoKTogdm9pZDtcbiAgcmVzdW1lKCk6IHZvaWQ7XG4gIHN0YXJ0R2FtZSgpOiB2b2lkO1xuICByZXN0YXJ0R2FtZSgpOiB2b2lkO1xuICBzZWxlY3RUb29sKHRvb2w6IFRvb2xNb2RlKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIERJUl9FLFxuICBESVJfTixcbiAgRElSX1MsXG4gIERJUl9XLFxuICBHUklEX0NPTFMsXG4gIEdSSURfUk9XUyxcbiAgdHlwZSBDZWxsS2luZCxcbiAgdHlwZSBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgdHlwZSBHcmlkQ2VsbCxcbiAgdHlwZSBHcmlkQ29vcmQsXG4gIHR5cGUgU2NyZWVuTW9kZSxcbiAgdHlwZSBTaW1FdmVudCxcbiAgdHlwZSBUb29sTW9kZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IE5FSUdIQk9SUzogQXJyYXk8eyBkYzogbnVtYmVyOyBkcjogbnVtYmVyOyBkaXI6IG51bWJlcjsgb3BwOiBudW1iZXIgfT4gPSBbXG4gIHsgZGM6IDAsIGRyOiAtMSwgZGlyOiBESVJfTiwgb3BwOiBESVJfUyB9LFxuICB7IGRjOiAxLCBkcjogMCwgZGlyOiBESVJfRSwgb3BwOiBESVJfVyB9LFxuICB7IGRjOiAwLCBkcjogMSwgZGlyOiBESVJfUywgb3BwOiBESVJfTiB9LFxuICB7IGRjOiAtMSwgZHI6IDAsIGRpcjogRElSX1csIG9wcDogRElSX0UgfSxcbl07XG5cbmNvbnN0IFJPVEFURV9TSEFQRVMgPSBbXG4gIERJUl9OIHwgRElSX1MsXG4gIERJUl9FIHwgRElSX1csXG4gIERJUl9OIHwgRElSX0UsXG4gIERJUl9FIHwgRElSX1MsXG4gIERJUl9TIHwgRElSX1csXG4gIERJUl9XIHwgRElSX04sXG4gIERJUl9OIHwgRElSX0UgfCBESVJfUyxcbiAgRElSX0UgfCBESVJfUyB8IERJUl9XLFxuICBESVJfUyB8IERJUl9XIHwgRElSX04sXG4gIERJUl9XIHwgRElSX04gfCBESVJfRSxcbiAgRElSX04gfCBESVJfRSB8IERJUl9TIHwgRElSX1csXG5dO1xuXG5leHBvcnQgY2xhc3MgVGh1bmRlcmhlYWRTaW0ge1xuICBwdWJsaWMgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHVibGljIHdhdmUgPSAxO1xuICBwdWJsaWMgd2F2ZURpc2NoYXJnZXMgPSAwO1xuICBwdWJsaWMgd2F2ZVRhcmdldCA9IDU7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBpbnRlZ3JpdHkgPSAxMDA7XG4gIHB1YmxpYyBzdXJnZU1ldGVyID0gMDtcbiAgcHVibGljIGxvY2tvdXRUaW1lciA9IDA7XG4gIHB1YmxpYyByb2RzQXZhaWxhYmxlID0gMztcbiAgcHVibGljIHNlbGVjdGVkVG9vbDogVG9vbE1vZGUgPSAnd2lyZSc7XG4gIHB1YmxpYyBncm91bmRlZENvdW50ID0gMDtcbiAgcHVibGljIGZhcmFkYXlDb3VudCA9IDA7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIGN1cnNvcjogR3JpZENvb3JkID0geyBjb2w6IDQsIHJvdzogMyB9O1xuXG4gIHB1YmxpYyBncmlkOiBHcmlkQ2VsbFtdW10gPSBbXTtcbiAgcHJpdmF0ZSBldmVudHM6IFNpbUV2ZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBybmdTdGF0ZSA9IDEzMzc7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5pbml0RW1wdHlHcmlkKCk7XG4gICAgdGhpcy5zZXR1cFdhdmUoMSwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHJhbmQoKTogbnVtYmVyIHtcbiAgICAvLyBEZXRlcm1pbmlzdGljIHhvcnNoaWZ0MzIgZm9yIHJlcHJvZHVjaWJsZSBwbGF5dGVzdGluZyAmIGZhaXIgbGF5b3V0c1xuICAgIGxldCB4ID0gdGhpcy5ybmdTdGF0ZSB8IDA7XG4gICAgeCBePSB4IDw8IDEzO1xuICAgIHggXj0geCA+Pj4gMTc7XG4gICAgeCBePSB4IDw8IDU7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IHg7XG4gICAgcmV0dXJuICgoeCA+Pj4gMCkgJSAxMDAwMCkgLyAxMDAwMDtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEVtcHR5R3JpZCgpOiB2b2lkIHtcbiAgICB0aGlzLmdyaWQgPSBbXTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBjb25zdCByb3c6IEdyaWRDZWxsW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgcm93LnB1c2godGhpcy5tYWtlQ2VsbChjLCByLCAnZW1wdHknKSk7XG4gICAgICB9XG4gICAgICB0aGlzLmdyaWQucHVzaChyb3cpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbWFrZUNlbGwoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCBraW5kOiBDZWxsS2luZCk6IEdyaWRDZWxsIHtcbiAgICByZXR1cm4ge1xuICAgICAgY29sLFxuICAgICAgcm93LFxuICAgICAga2luZCxcbiAgICAgIG1hc2s6IDAsXG4gICAgICBjaGFyZ2U6IDAsXG4gICAgICBjaGFyZ2VSYXRlOiAwLFxuICAgICAgb3ZlcmxvYWQ6IDAsXG4gICAgICB2ZW50Q29vbGRvd246IDAsXG4gICAgICByb2RDaGFyZ2VzOiBraW5kID09PSAncm9kJyA/IDIgOiAwLFxuICAgICAgaGFzR3JvdW5kZWRQYXRoOiBmYWxzZSxcbiAgICAgIGVuZXJnaXplZDogZmFsc2UsXG4gICAgICBmYXJhZGF5U2hpZWxkZWQ6IGZhbHNlLFxuICAgICAgZmxhc2hUaW1lcjogMCxcbiAgICAgIGRhbWFnZVRpbWVyOiAwLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0Q2VsbChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBHcmlkQ2VsbCB8IG51bGwge1xuICAgIGlmIChjb2wgPCAwIHx8IGNvbCA+PSBHUklEX0NPTFMgfHwgcm93IDwgMCB8fCByb3cgPj0gR1JJRF9ST1dTKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5ncmlkW3Jvd11bY29sXTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IDQyMDc5ICsgTWF0aC5mbG9vcihEYXRlLm5vdygpICUgMTAwMDApO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMud2F2ZSA9IDE7XG4gICAgdGhpcy53YXZlRGlzY2hhcmdlcyA9IDA7XG4gICAgdGhpcy53YXZlVGFyZ2V0ID0gNTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmludGVncml0eSA9IDEwMDtcbiAgICB0aGlzLnN1cmdlTWV0ZXIgPSAwO1xuICAgIHRoaXMubG9ja291dFRpbWVyID0gMDtcbiAgICB0aGlzLnJvZHNBdmFpbGFibGUgPSAzO1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gJ3dpcmUnO1xuICAgIHRoaXMuZ3JvdW5kZWRDb3VudCA9IDA7XG4gICAgdGhpcy5mYXJhZGF5Q291bnQgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5ldmVudHMgPSBbXTtcbiAgICB0aGlzLnNldHVwV2F2ZSgxLCBmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0dXBXYXZlKHdhdmVOdW06IG51bWJlciwgaXNUaXRsZVByZXZpZXc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLndhdmUgPSB3YXZlTnVtO1xuICAgIHRoaXMud2F2ZURpc2NoYXJnZXMgPSAwO1xuICAgIHRoaXMud2F2ZVRhcmdldCA9IDQgKyB3YXZlTnVtO1xuICAgIHRoaXMuaW5pdEVtcHR5R3JpZCgpO1xuXG4gICAgY29uc3QgYmFzZVJhdGUgPSA2LjIgKyAod2F2ZU51bSAtIDEpICogMS40NTtcblxuICAgIGlmICh3YXZlTnVtID09PSAxKSB7XG4gICAgICAvLyBDdXJhdGVkLCBjcnlzdGFsLWNsZWFyIG9wZW5pbmcgd2F2ZSBkZW1vbnN0cmF0aW5nIGV2ZXJ5IG1lY2hhbmljIGltbWVkaWF0ZWx5XG4gICAgICB0aGlzLnBsYWNlU3BlY2lhbCgxLCAxLCAnc3Rvcm0nLCBiYXNlUmF0ZSwgMjgpO1xuICAgICAgdGhpcy5wbGFjZVNwZWNpYWwoNywgMSwgJ3N0b3JtJywgYmFzZVJhdGUgKiAwLjkyLCAxMCk7XG4gICAgICB0aGlzLnBsYWNlU3BlY2lhbCgxLCA1LCAnZ3JvdW5kJyk7XG4gICAgICB0aGlzLnBsYWNlU3BlY2lhbCg3LCA1LCAnZ3JvdW5kJyk7XG4gICAgICB0aGlzLnBsYWNlU3BlY2lhbCg0LCAzLCAnb2JzZXJ2YXRvcnknKTtcbiAgICAgIHRoaXMucGxhY2VTcGVjaWFsKDIsIDMsICdjYXInKTtcbiAgICAgIHRoaXMucGxhY2VTcGVjaWFsKDYsIDMsICdhaXJwbGFuZScpO1xuXG4gICAgICAvLyBQcmUtcGxhY2UgYW4gaW50dWl0aXZlIHBhcnRpYWwgRmFyYWRheSBwYXRoIGFyb3VuZCB0aGUgY2FyIG9uIHRoZSBsZWZ0XG4gICAgICAvLyBsZWF2aW5nIGp1c3QgMS0yIHRpbGVzIGZvciB0aGUgcGxheWVyIHRvIGNvbXBsZXRlIVxuICAgICAgdGhpcy5zZXRXaXJlKDEsIDIsIERJUl9OIHwgRElSX1MpO1xuICAgICAgdGhpcy5zZXRXaXJlKDEsIDMsIERJUl9OIHwgRElSX1MpO1xuICAgICAgaWYgKGlzVGl0bGVQcmV2aWV3KSB7XG4gICAgICAgIHRoaXMuc2V0V2lyZSgxLCA0LCBESVJfTiB8IERJUl9TKTtcbiAgICAgICAgdGhpcy5zZXRXaXJlKDcsIDIsIERJUl9OIHwgRElSX1MpO1xuICAgICAgICB0aGlzLnNldFdpcmUoNywgMywgRElSX04gfCBESVJfUyk7XG4gICAgICAgIHRoaXMuc2V0V2lyZSg3LCA0LCBESVJfTiB8IERJUl9TKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUHJvY2VkdXJhbCBlc2NhbGF0aW5nIHNxdWFsbCBsYXlvdXQgd2l0aCBndWFyYW50ZWVkIHNwYWNpbmdcbiAgICAgIGNvbnN0IG9jY3VwaWVkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgICBjb25zdCBrZXkgPSAoYzogbnVtYmVyLCByOiBudW1iZXIpID0+IGAke2N9LCR7cn1gO1xuICAgICAgY29uc3QgdGFrZSA9IChjOiBudW1iZXIsIHI6IG51bWJlcik6IGJvb2xlYW4gPT4ge1xuICAgICAgICBpZiAoYyA8IDAgfHwgYyA+PSBHUklEX0NPTFMgfHwgciA8IDAgfHwgciA+PSBHUklEX1JPV1MpIHJldHVybiBmYWxzZTtcbiAgICAgICAgaWYgKG9jY3VwaWVkLmhhcyhrZXkoYywgcikpKSByZXR1cm4gZmFsc2U7XG4gICAgICAgIG9jY3VwaWVkLmFkZChrZXkoYywgcikpO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH07XG5cbiAgICAgIC8vIFBsYWNlIDItMyBncm91bmQgbm9kZXMgaW4gbG93ZXIgLyBvdXRlciByb3dzXG4gICAgICBjb25zdCBncm91bmRDb3VudCA9IHdhdmVOdW0gPj0gNCA/IDMgOiAyO1xuICAgICAgY29uc3QgZ3JvdW5kQ2FuZGlkYXRlczogR3JpZENvb3JkW10gPSBbXG4gICAgICAgIHsgY29sOiAxLCByb3c6IDUgfSxcbiAgICAgICAgeyBjb2w6IDcsIHJvdzogNSB9LFxuICAgICAgICB7IGNvbDogNCwgcm93OiA2IH0sXG4gICAgICAgIHsgY29sOiAwLCByb3c6IDQgfSxcbiAgICAgICAgeyBjb2w6IDgsIHJvdzogNCB9LFxuICAgICAgXTtcbiAgICAgIHRoaXMuc2h1ZmZsZShncm91bmRDYW5kaWRhdGVzKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZ3JvdW5kQ291bnQgJiYgaSA8IGdyb3VuZENhbmRpZGF0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgZyA9IGdyb3VuZENhbmRpZGF0ZXNbaV07XG4gICAgICAgIGlmICh0YWtlKGcuY29sLCBnLnJvdykpIHtcbiAgICAgICAgICB0aGlzLnBsYWNlU3BlY2lhbChnLmNvbCwgZy5yb3csICdncm91bmQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQbGFjZSAyLTMgaGlsbHRvcCBvYnNlcnZhdG9yaWVzIGluIGNlbnRyYWwgYmFuZFxuICAgICAgY29uc3Qgb2JzQ291bnQgPSBNYXRoLm1pbigzLCAxICsgTWF0aC5mbG9vcih3YXZlTnVtIC8gMikpO1xuICAgICAgY29uc3Qgb2JzQ2FuZGlkYXRlczogR3JpZENvb3JkW10gPSBbXG4gICAgICAgIHsgY29sOiA0LCByb3c6IDMgfSxcbiAgICAgICAgeyBjb2w6IDMsIHJvdzogNCB9LFxuICAgICAgICB7IGNvbDogNSwgcm93OiA0IH0sXG4gICAgICAgIHsgY29sOiA0LCByb3c6IDIgfSxcbiAgICAgIF07XG4gICAgICB0aGlzLnNodWZmbGUob2JzQ2FuZGlkYXRlcyk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IG9ic0NvdW50ICYmIGkgPCBvYnNDYW5kaWRhdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IG8gPSBvYnNDYW5kaWRhdGVzW2ldO1xuICAgICAgICBpZiAodGFrZShvLmNvbCwgby5yb3cpKSB7XG4gICAgICAgICAgdGhpcy5wbGFjZVNwZWNpYWwoby5jb2wsIG8ucm93LCAnb2JzZXJ2YXRvcnknKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQbGFjZSBjYXJzICYgYWlycGxhbmVzIChGYXJhZGF5IHRhcmdldHMpIGluIGludGVyaW9yIGNlbGxzIHdpdGggcGVyaW1ldGVyIHNwYWNlXG4gICAgICBjb25zdCB2ZWhpY2xlU3BvdHM6IEdyaWRDb29yZFtdID0gW1xuICAgICAgICB7IGNvbDogMiwgcm93OiAzIH0sXG4gICAgICAgIHsgY29sOiA2LCByb3c6IDMgfSxcbiAgICAgICAgeyBjb2w6IDIsIHJvdzogMiB9LFxuICAgICAgICB7IGNvbDogNiwgcm93OiAyIH0sXG4gICAgICAgIHsgY29sOiAzLCByb3c6IDIgfSxcbiAgICAgICAgeyBjb2w6IDUsIHJvdzogMiB9LFxuICAgICAgXTtcbiAgICAgIHRoaXMuc2h1ZmZsZSh2ZWhpY2xlU3BvdHMpO1xuICAgICAgbGV0IHBsYWNlZENhcnMgPSAwO1xuICAgICAgbGV0IHBsYWNlZFBsYW5lcyA9IDA7XG4gICAgICBjb25zdCB0YXJnZXRWZWhpY2xlcyA9IE1hdGgubWluKDQsIDIgKyBNYXRoLmZsb29yKHdhdmVOdW0gLyAzKSk7XG4gICAgICBmb3IgKGNvbnN0IHNwb3Qgb2YgdmVoaWNsZVNwb3RzKSB7XG4gICAgICAgIGlmIChwbGFjZWRDYXJzICsgcGxhY2VkUGxhbmVzID49IHRhcmdldFZlaGljbGVzKSBicmVhaztcbiAgICAgICAgaWYgKCF0YWtlKHNwb3QuY29sLCBzcG90LnJvdykpIGNvbnRpbnVlO1xuICAgICAgICBpZiAocGxhY2VkQ2FycyA8PSBwbGFjZWRQbGFuZXMpIHtcbiAgICAgICAgICB0aGlzLnBsYWNlU3BlY2lhbChzcG90LmNvbCwgc3BvdC5yb3csICdjYXInKTtcbiAgICAgICAgICBwbGFjZWRDYXJzKys7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5wbGFjZVNwZWNpYWwoc3BvdC5jb2wsIHNwb3Qucm93LCAnYWlycGxhbmUnKTtcbiAgICAgICAgICBwbGFjZWRQbGFuZXMrKztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQbGFjZSAyLTQgc3Rvcm0gdXBkcmFmdCBjZWxscyBhbG9uZyB1cHBlci9zaWRlIHJpZGdlXG4gICAgICBjb25zdCBzdG9ybUNvdW50ID0gTWF0aC5taW4oNCwgMiArIE1hdGguZmxvb3IoKHdhdmVOdW0gLSAxKSAvIDIpKTtcbiAgICAgIGNvbnN0IHN0b3JtU3BvdHM6IEdyaWRDb29yZFtdID0gW1xuICAgICAgICB7IGNvbDogMSwgcm93OiAwIH0sXG4gICAgICAgIHsgY29sOiA3LCByb3c6IDAgfSxcbiAgICAgICAgeyBjb2w6IDQsIHJvdzogMCB9LFxuICAgICAgICB7IGNvbDogMCwgcm93OiAxIH0sXG4gICAgICAgIHsgY29sOiA4LCByb3c6IDEgfSxcbiAgICAgICAgeyBjb2w6IDIsIHJvdzogMCB9LFxuICAgICAgICB7IGNvbDogNiwgcm93OiAwIH0sXG4gICAgICBdO1xuICAgICAgdGhpcy5zaHVmZmxlKHN0b3JtU3BvdHMpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdG9ybUNvdW50ICYmIGkgPCBzdG9ybVNwb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHMgPSBzdG9ybVNwb3RzW2ldO1xuICAgICAgICBpZiAodGFrZShzLmNvbCwgcy5yb3cpKSB7XG4gICAgICAgICAgY29uc3Qgc3RhZ2dlciA9IChpICogMTgpICUgNDU7XG4gICAgICAgICAgY29uc3Qgaml0dGVyID0gMC44OCArIHRoaXMucmFuZCgpICogMC4yNDtcbiAgICAgICAgICB0aGlzLnBsYWNlU3BlY2lhbChzLmNvbCwgcy5yb3csICdzdG9ybScsIGJhc2VSYXRlICogaml0dGVyLCBzdGFnZ2VyKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlTGl2ZVBhdGhzKCk7XG4gIH1cblxuICBwcml2YXRlIHNodWZmbGU8VD4oYXJyOiBUW10pOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gYXJyLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKHRoaXMucmFuZCgpICogKGkgKyAxKSk7XG4gICAgICBjb25zdCB0bXAgPSBhcnJbaV07XG4gICAgICBhcnJbaV0gPSBhcnJbal07XG4gICAgICBhcnJbal0gPSB0bXA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZVNwZWNpYWwoXG4gICAgY29sOiBudW1iZXIsXG4gICAgcm93OiBudW1iZXIsXG4gICAga2luZDogQ2VsbEtpbmQsXG4gICAgY2hhcmdlUmF0ZSA9IDAsXG4gICAgaW5pdGlhbENoYXJnZSA9IDBcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY2VsbCA9IHRoaXMubWFrZUNlbGwoY29sLCByb3csIGtpbmQpO1xuICAgIGNlbGwuY2hhcmdlUmF0ZSA9IGNoYXJnZVJhdGU7XG4gICAgY2VsbC5jaGFyZ2UgPSBpbml0aWFsQ2hhcmdlO1xuICAgIGlmIChraW5kID09PSAnc3Rvcm0nIHx8IGtpbmQgPT09ICdncm91bmQnIHx8IGtpbmQgPT09ICdyb2QnKSB7XG4gICAgICBjZWxsLm1hc2sgPSBESVJfTiB8IERJUl9FIHwgRElSX1MgfCBESVJfVztcbiAgICB9XG4gICAgdGhpcy5ncmlkW3Jvd11bY29sXSA9IGNlbGw7XG4gIH1cblxuICBwcml2YXRlIHNldFdpcmUoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCBtYXNrOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjZWxsID0gdGhpcy5tYWtlQ2VsbChjb2wsIHJvdywgJ3dpcmUnKTtcbiAgICBjZWxsLm1hc2sgPSBtYXNrO1xuICAgIHRoaXMuZ3JpZFtyb3ddW2NvbF0gPSBjZWxsO1xuICB9XG5cbiAgcHVibGljIGlzQ29uZHVjdGl2ZShjZWxsOiBHcmlkQ2VsbCB8IG51bGwpOiBib29sZWFuIHtcbiAgICBpZiAoIWNlbGwpIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gKFxuICAgICAgY2VsbC5raW5kID09PSAnd2lyZScgfHxcbiAgICAgIGNlbGwua2luZCA9PT0gJ3N0b3JtJyB8fFxuICAgICAgY2VsbC5raW5kID09PSAnZ3JvdW5kJyB8fFxuICAgICAgY2VsbC5raW5kID09PSAncm9kJ1xuICAgICk7XG4gIH1cblxuICBwdWJsaWMgaW50ZXJhY3RDZWxsKFxuICAgIGNvbDogbnVtYmVyLFxuICAgIHJvdzogbnVtYmVyLFxuICAgIG92ZXJyaWRlVG9vbD86IFRvb2xNb2RlLFxuICAgIGlzRHJhZyA9IGZhbHNlLFxuICAgIHByZXZDb29yZD86IEdyaWRDb29yZCB8IG51bGxcbiAgKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5sb2Nrb3V0VGltZXIgPiAwKSB7XG4gICAgICBpZiAoIWlzRHJhZykge1xuICAgICAgICB0aGlzLmV2ZW50cy5wdXNoKHsgdHlwZTogJ2xvY2tvdXQnLCBjb2wsIHJvdywgbGFiZWw6ICdMT0NLRUQgT1VUJyB9KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBjZWxsID0gdGhpcy5nZXRDZWxsKGNvbCwgcm93KTtcbiAgICBpZiAoIWNlbGwpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCB0b29sID0gb3ZlcnJpZGVUb29sID8/IHRoaXMuc2VsZWN0ZWRUb29sO1xuICAgIHRoaXMuY3Vyc29yID0geyBjb2wsIHJvdyB9O1xuXG4gICAgLy8gQ2xpY2tpbmcgYSBzdG9ybSBjZWxsIGluIHdpcmUgb3IgdmVudCBtb2RlIHZlbnRzIGl0cyB1cGRyYWZ0IGNoYXJnZSFcbiAgICBpZiAoY2VsbC5raW5kID09PSAnc3Rvcm0nICYmICh0b29sID09PSAndmVudCcgfHwgKHRvb2wgPT09ICd3aXJlJyAmJiAhaXNEcmFnKSkpIHtcbiAgICAgIHJldHVybiB0aGlzLnZlbnRTdG9ybUNlbGwoY2VsbCk7XG4gICAgfVxuXG4gICAgaWYgKHRvb2wgPT09ICdlcmFzZScpIHtcbiAgICAgIGlmIChjZWxsLmtpbmQgPT09ICd3aXJlJykge1xuICAgICAgICB0aGlzLmdyaWRbcm93XVtjb2xdID0gdGhpcy5tYWtlQ2VsbChjb2wsIHJvdywgJ2VtcHR5Jyk7XG4gICAgICAgIHRoaXMucmVjb21wdXRlTGl2ZVBhdGhzKCk7XG4gICAgICAgIHRoaXMuZXZlbnRzLnB1c2goeyB0eXBlOiAnZXJhc2UnLCBjb2wsIHJvdyB9KTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKHRvb2wgPT09ICdyb2QnKSB7XG4gICAgICBpZiAoY2VsbC5raW5kID09PSAnZW1wdHknICYmIHRoaXMucm9kc0F2YWlsYWJsZSA+IDApIHtcbiAgICAgICAgdGhpcy5yb2RzQXZhaWxhYmxlLS07XG4gICAgICAgIHRoaXMucGxhY2VTcGVjaWFsKGNvbCwgcm93LCAncm9kJyk7XG4gICAgICAgIHRoaXMuY29ubmVjdE5laWdoYm9yc1RvKGNvbCwgcm93KTtcbiAgICAgICAgdGhpcy5yZWNvbXB1dGVMaXZlUGF0aHMoKTtcbiAgICAgICAgdGhpcy5ldmVudHMucHVzaCh7IHR5cGU6ICdyb2QnLCBjb2wsIHJvdywgbGFiZWw6ICdST0QgREVQTE9ZRUQnIH0pO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAodG9vbCA9PT0gJ3dpcmUnKSB7XG4gICAgICBpZiAoY2VsbC5raW5kID09PSAnZW1wdHknKSB7XG4gICAgICAgIGxldCBtYXNrID0gMDtcbiAgICAgICAgLy8gQ29ubmVjdCB0b3dhcmQgZHJhZ2dlZCBwcmV2aW91cyBjZWxsIGlmIGFkamFjZW50XG4gICAgICAgIGlmIChwcmV2Q29vcmQpIHtcbiAgICAgICAgICBjb25zdCBkYyA9IHByZXZDb29yZC5jb2wgLSBjb2w7XG4gICAgICAgICAgY29uc3QgZHIgPSBwcmV2Q29vcmQucm93IC0gcm93O1xuICAgICAgICAgIGNvbnN0IG5iID0gTkVJR0hCT1JTLmZpbmQoKG4pID0+IG4uZGMgPT09IGRjICYmIG4uZHIgPT09IGRyKTtcbiAgICAgICAgICBpZiAobmIpIHtcbiAgICAgICAgICAgIG1hc2sgfD0gbmIuZGlyO1xuICAgICAgICAgICAgY29uc3QgcHJldkNlbGwgPSB0aGlzLmdldENlbGwocHJldkNvb3JkLmNvbCwgcHJldkNvb3JkLnJvdyk7XG4gICAgICAgICAgICBpZiAocHJldkNlbGwgJiYgcHJldkNlbGwua2luZCA9PT0gJ3dpcmUnKSB7XG4gICAgICAgICAgICAgIHByZXZDZWxsLm1hc2sgfD0gbmIub3BwO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICAvLyBBdXRvLWNvbm5lY3QgdG8gYWRqYWNlbnQgY29uZHVjdGl2ZSB0aWxlc1xuICAgICAgICBmb3IgKGNvbnN0IG4gb2YgTkVJR0hCT1JTKSB7XG4gICAgICAgICAgY29uc3QgYWRqID0gdGhpcy5nZXRDZWxsKGNvbCArIG4uZGMsIHJvdyArIG4uZHIpO1xuICAgICAgICAgIGlmIChhZGogJiYgdGhpcy5pc0NvbmR1Y3RpdmUoYWRqKSkge1xuICAgICAgICAgICAgbWFzayB8PSBuLmRpcjtcbiAgICAgICAgICAgIGlmIChhZGoua2luZCA9PT0gJ3dpcmUnKSB7XG4gICAgICAgICAgICAgIGFkai5tYXNrIHw9IG4ub3BwO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAobWFzayA9PT0gMCkge1xuICAgICAgICAgIG1hc2sgPSBESVJfRSB8IERJUl9XO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2V0V2lyZShjb2wsIHJvdywgbWFzayk7XG4gICAgICAgIHRoaXMucmVjb21wdXRlTGl2ZVBhdGhzKCk7XG4gICAgICAgIHRoaXMuZXZlbnRzLnB1c2goeyB0eXBlOiAncGxhY2UnLCBjb2wsIHJvdyB9KTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9IGVsc2UgaWYgKGNlbGwua2luZCA9PT0gJ3dpcmUnKSB7XG4gICAgICAgIGlmIChpc0RyYWcgJiYgcHJldkNvb3JkKSB7XG4gICAgICAgICAgY29uc3QgZGMgPSBwcmV2Q29vcmQuY29sIC0gY29sO1xuICAgICAgICAgIGNvbnN0IGRyID0gcHJldkNvb3JkLnJvdyAtIHJvdztcbiAgICAgICAgICBjb25zdCBuYiA9IE5FSUdIQk9SUy5maW5kKChuKSA9PiBuLmRjID09PSBkYyAmJiBuLmRyID09PSBkcik7XG4gICAgICAgICAgaWYgKG5iKSB7XG4gICAgICAgICAgICBjb25zdCBiZWZvcmUgPSBjZWxsLm1hc2s7XG4gICAgICAgICAgICBjZWxsLm1hc2sgfD0gbmIuZGlyO1xuICAgICAgICAgICAgY29uc3QgcHJldkNlbGwgPSB0aGlzLmdldENlbGwocHJldkNvb3JkLmNvbCwgcHJldkNvb3JkLnJvdyk7XG4gICAgICAgICAgICBpZiAocHJldkNlbGwgJiYgcHJldkNlbGwua2luZCA9PT0gJ3dpcmUnKSB7XG4gICAgICAgICAgICAgIHByZXZDZWxsLm1hc2sgfD0gbmIub3BwO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGNlbGwubWFzayAhPT0gYmVmb3JlKSB7XG4gICAgICAgICAgICAgIHRoaXMucmVjb21wdXRlTGl2ZVBhdGhzKCk7XG4gICAgICAgICAgICAgIHRoaXMuZXZlbnRzLnB1c2goeyB0eXBlOiAncGxhY2UnLCBjb2wsIHJvdyB9KTtcbiAgICAgICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgICAgfSBlbHNlIGlmICghaXNEcmFnKSB7XG4gICAgICAgICAgLy8gUm90YXRlIHdpcmUgOTAgZGVncmVlcyBjbG9ja3dpc2UsIG9yIGN5Y2xlIHRvIG5leHQgc2hhcGUgaWYgc3ltbWV0cmljXG4gICAgICAgICAgY29uc3Qgcm90YXRlZCA9IHRoaXMucm90YXRlTWFza0NXKGNlbGwubWFzayk7XG4gICAgICAgICAgaWYgKHJvdGF0ZWQgPT09IGNlbGwubWFzaykge1xuICAgICAgICAgICAgY29uc3QgaWR4ID0gUk9UQVRFX1NIQVBFUy5pbmRleE9mKGNlbGwubWFzayk7XG4gICAgICAgICAgICBjZWxsLm1hc2sgPSBST1RBVEVfU0hBUEVTWyhpZHggKyAxKSAlIFJPVEFURV9TSEFQRVMubGVuZ3RoXTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgY2VsbC5tYXNrID0gcm90YXRlZDtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5yZWNvbXB1dGVMaXZlUGF0aHMoKTtcbiAgICAgICAgICB0aGlzLmV2ZW50cy5wdXNoKHsgdHlwZTogJ3JvdGF0ZScsIGNvbCwgcm93IH0pO1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBjb25uZWN0TmVpZ2hib3JzVG8oY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBuIG9mIE5FSUdIQk9SUykge1xuICAgICAgY29uc3QgYWRqID0gdGhpcy5nZXRDZWxsKGNvbCArIG4uZGMsIHJvdyArIG4uZHIpO1xuICAgICAgaWYgKGFkaiAmJiBhZGoua2luZCA9PT0gJ3dpcmUnKSB7XG4gICAgICAgIGFkai5tYXNrIHw9IG4ub3BwO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcm90YXRlTWFza0NXKG1hc2s6IG51bWJlcik6IG51bWJlciB7XG4gICAgbGV0IG5leHQgPSAwO1xuICAgIGlmIChtYXNrICYgRElSX04pIG5leHQgfD0gRElSX0U7XG4gICAgaWYgKG1hc2sgJiBESVJfRSkgbmV4dCB8PSBESVJfUztcbiAgICBpZiAobWFzayAmIERJUl9TKSBuZXh0IHw9IERJUl9XO1xuICAgIGlmIChtYXNrICYgRElSX1cpIG5leHQgfD0gRElSX047XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwcml2YXRlIHZlbnRTdG9ybUNlbGwoY2VsbDogR3JpZENlbGwpOiBib29sZWFuIHtcbiAgICBpZiAoY2VsbC52ZW50Q29vbGRvd24gPiAwIHx8IGNlbGwuY2hhcmdlIDwgOCkgcmV0dXJuIGZhbHNlO1xuICAgIGNlbGwuY2hhcmdlID0gTWF0aC5tYXgoMCwgY2VsbC5jaGFyZ2UgLSAzMCk7XG4gICAgY2VsbC52ZW50Q29vbGRvd24gPSAxLjI1O1xuICAgIGNlbGwuZmxhc2hUaW1lciA9IDAuMztcbiAgICB0aGlzLnNjb3JlICs9IDI1O1xuICAgIHRoaXMuZXZlbnRzLnB1c2goe1xuICAgICAgdHlwZTogJ3ZlbnQnLFxuICAgICAgY29sOiBjZWxsLmNvbCxcbiAgICAgIHJvdzogY2VsbC5yb3csXG4gICAgICB2YWx1ZTogMjUsXG4gICAgICBsYWJlbDogJ1VQRFJBRlQgVkVOVEVEJyxcbiAgICB9KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUmVhZHlEaXNjaGFyZ2VzKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMubG9ja291dFRpbWVyID4gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGxldCBmaXJlZCA9IGZhbHNlO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKGNlbGwua2luZCA9PT0gJ3N0b3JtJyAmJiBjZWxsLmhhc0dyb3VuZGVkUGF0aCAmJiBjZWxsLmNoYXJnZSA+PSA1NSkge1xuICAgICAgICAgIHRoaXMuZXhlY3V0ZVN0b3JtRGlzY2hhcmdlKGNlbGwpO1xuICAgICAgICAgIGZpcmVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZmlyZWQ7XG4gIH1cblxuICBwdWJsaWMgY291bnRSZWFkeURpc2NoYXJnZXMoKTogbnVtYmVyIHtcbiAgICBsZXQgY291bnQgPSAwO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKGNlbGwua2luZCA9PT0gJ3N0b3JtJyAmJiBjZWxsLmhhc0dyb3VuZGVkUGF0aCAmJiBjZWxsLmNoYXJnZSA+PSA1NSkge1xuICAgICAgICAgIGNvdW50Kys7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGNvdW50O1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjEpO1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgLy8gRGVjYXkgdmlzdWFsIHRpbWVycyBldmVuIG9uIHRpdGxlIHNjcmVlblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKGNlbGwuZmxhc2hUaW1lciA+IDApIGNlbGwuZmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIGNlbGwuZmxhc2hUaW1lciAtIGNsYW1wZWREdCk7XG4gICAgICAgIGlmIChjZWxsLmRhbWFnZVRpbWVyID4gMCkgY2VsbC5kYW1hZ2VUaW1lciA9IE1hdGgubWF4KDAsIGNlbGwuZGFtYWdlVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgICAgICBpZiAoY2VsbC52ZW50Q29vbGRvd24gPiAwKSBjZWxsLnZlbnRDb29sZG93biA9IE1hdGgubWF4KDAsIGNlbGwudmVudENvb2xkb3duIC0gY2xhbXBlZER0KTtcbiAgICAgICAgaWYgKGNlbGwua2luZCA9PT0gJ3dpcmUnICYmIGNlbGwub3ZlcmxvYWQgPiAwKSB7XG4gICAgICAgICAgY2VsbC5vdmVybG9hZCA9IE1hdGgubWF4KDAsIGNlbGwub3ZlcmxvYWQgLSA5LjUgKiBjbGFtcGVkRHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBHZW50bGUgcHJldmlldyBhbmltYXRpb24gb24gdGl0bGUgc2NyZWVuXG4gICAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICAgIGlmIChjZWxsLmtpbmQgPT09ICdzdG9ybScpIHtcbiAgICAgICAgICAgIGNlbGwuY2hhcmdlICs9IDEyICogY2xhbXBlZER0O1xuICAgICAgICAgICAgaWYgKGNlbGwuY2hhcmdlID49IDEwMCkge1xuICAgICAgICAgICAgICBjZWxsLmNoYXJnZSA9IDA7XG4gICAgICAgICAgICAgIGNvbnN0IHBhdGggPSB0aGlzLmZpbmRHcm91bmRlZFBhdGgoY2VsbC5jb2wsIGNlbGwucm93KTtcbiAgICAgICAgICAgICAgaWYgKHBhdGgpIHtcbiAgICAgICAgICAgICAgICB0aGlzLmV2ZW50cy5wdXNoKHsgdHlwZTogJ2Rpc2NoYXJnZScsIGNvbDogY2VsbC5jb2wsIHJvdzogY2VsbC5yb3csIHBhdGggfSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgLy8gTG9ja291dCBjb3VudGRvd25cbiAgICBpZiAodGhpcy5sb2Nrb3V0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmxvY2tvdXRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMubG9ja291dFRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICAgIGlmICh0aGlzLmxvY2tvdXRUaW1lciA9PT0gMCkge1xuICAgICAgICB0aGlzLnN1cmdlTWV0ZXIgPSAyMjtcbiAgICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgICAgICBpZiAoY2VsbC5raW5kID09PSAnd2lyZScpIHtcbiAgICAgICAgICAgICAgY2VsbC5vdmVybG9hZCA9IE1hdGgubWF4KDAsIGNlbGwub3ZlcmxvYWQgLSA0NSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnN1cmdlTWV0ZXIgPiAwKSB7XG4gICAgICB0aGlzLnN1cmdlTWV0ZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN1cmdlTWV0ZXIgLSA1LjUgKiBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIHN0b3JtIHVwZHJhZnQgY2hhcmdlIHNlcGFyYXRpb25cbiAgICBjb25zdCByZWFkeVRvRmlyZTogR3JpZENlbGxbXSA9IFtdO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKGNlbGwua2luZCA9PT0gJ3N0b3JtJykge1xuICAgICAgICAgIGNlbGwuY2hhcmdlICs9IGNlbGwuY2hhcmdlUmF0ZSAqIGNsYW1wZWREdDtcbiAgICAgICAgICBpZiAoY2VsbC5jaGFyZ2UgPj0gMTAwKSB7XG4gICAgICAgICAgICByZWFkeVRvRmlyZS5wdXNoKGNlbGwpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3Qgc3Rvcm1DZWxsIG9mIHJlYWR5VG9GaXJlKSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgYnJlYWs7XG4gICAgICB0aGlzLmV4ZWN1dGVTdG9ybURpc2NoYXJnZShzdG9ybUNlbGwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXhlY3V0ZVN0b3JtRGlzY2hhcmdlKHN0b3JtQ2VsbDogR3JpZENlbGwpOiB2b2lkIHtcbiAgICBzdG9ybUNlbGwuY2hhcmdlID0gMDtcbiAgICBzdG9ybUNlbGwuZmxhc2hUaW1lciA9IDAuNTU7XG4gICAgY29uc3QgcGF0aCA9IHRoaXMuZmluZEdyb3VuZGVkUGF0aChzdG9ybUNlbGwuY29sLCBzdG9ybUNlbGwucm93KTtcblxuICAgIGlmIChwYXRoICYmIHBhdGgubGVuZ3RoID49IDIpIHtcbiAgICAgIC8vIENvbnRyb2xsZWQgR3JvdW5kIFN0cmlrZSFcbiAgICAgIHRoaXMuZ3JvdW5kZWRDb3VudCsrO1xuICAgICAgdGhpcy53YXZlRGlzY2hhcmdlcysrO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG5cbiAgICAgIC8vIExpZ2h0IHVwIHBhdGggYW5kIGFjY3VtdWxhdGUgdGhlcm1hbCBvdmVybG9hZCBvbiB3aXJlc1xuICAgICAgY29uc3Qgb3ZlcmxvYWRlZFdpcmVzOiBHcmlkQ2VsbFtdID0gW107XG4gICAgICBjb25zdCBzaGllbGRlZFZlaGljbGVzID0gbmV3IFNldDxHcmlkQ2VsbD4oKTtcblxuICAgICAgZm9yIChjb25zdCBjb29yZCBvZiBwYXRoKSB7XG4gICAgICAgIGNvbnN0IGMgPSB0aGlzLmdldENlbGwoY29vcmQuY29sLCBjb29yZC5yb3cpO1xuICAgICAgICBpZiAoIWMpIGNvbnRpbnVlO1xuICAgICAgICBjLmZsYXNoVGltZXIgPSAwLjU1O1xuICAgICAgICBpZiAoYy5raW5kID09PSAnd2lyZScpIHtcbiAgICAgICAgICBjLm92ZXJsb2FkICs9IDM2O1xuICAgICAgICAgIGlmIChjLm92ZXJsb2FkID4gMTAwKSB7XG4gICAgICAgICAgICBvdmVybG9hZGVkV2lyZXMucHVzaChjKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gQ2hlY2sgYWRqYWNlbnQgY2FycyAmIGFpcnBsYW5lcyBmb3IgRmFyYWRheS1jYWdlIGJvbnVzIVxuICAgICAgICAgIGZvciAoY29uc3QgbiBvZiBORUlHSEJPUlMpIHtcbiAgICAgICAgICAgIGNvbnN0IGFkaiA9IHRoaXMuZ2V0Q2VsbChjLmNvbCArIG4uZGMsIGMucm93ICsgbi5kcik7XG4gICAgICAgICAgICBpZiAoYWRqICYmIChhZGoua2luZCA9PT0gJ2NhcicgfHwgYWRqLmtpbmQgPT09ICdhaXJwbGFuZScpKSB7XG4gICAgICAgICAgICAgIHNoaWVsZGVkVmVoaWNsZXMuYWRkKGFkaik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZXZlbnRzLnB1c2goe1xuICAgICAgICB0eXBlOiAnZGlzY2hhcmdlJyxcbiAgICAgICAgY29sOiBzdG9ybUNlbGwuY29sLFxuICAgICAgICByb3c6IHN0b3JtQ2VsbC5yb3csXG4gICAgICAgIHBhdGgsXG4gICAgICAgIHZhbHVlOiAxMDAsXG4gICAgICAgIGxhYmVsOiAnR1JPVU5ERUQgKzEwMCcsXG4gICAgICB9KTtcblxuICAgICAgLy8gQXdhcmQgRmFyYWRheS1jYWdlIHNoaWVsZGluZyBib251c2VzXG4gICAgICBmb3IgKGNvbnN0IHYgb2Ygc2hpZWxkZWRWZWhpY2xlcykge1xuICAgICAgICB0aGlzLmZhcmFkYXlDb3VudCsrO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgICAgdi5mbGFzaFRpbWVyID0gMC43O1xuICAgICAgICB0aGlzLmV2ZW50cy5wdXNoKHtcbiAgICAgICAgICB0eXBlOiAnZmFyYWRheScsXG4gICAgICAgICAgY29sOiB2LmNvbCxcbiAgICAgICAgICByb3c6IHYucm93LFxuICAgICAgICAgIHZhbHVlOiAxNTAsXG4gICAgICAgICAgbGFiZWw6ICdGQVJBREFZICsxNTAnLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2FzY2FkaW5nIGdyaWQgc3VyZ2VzIGlmIGFueSB3aXJlIG92ZXJoZWF0ZWRcbiAgICAgIGlmIChvdmVybG9hZGVkV2lyZXMubGVuZ3RoID4gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJDYXNjYWRpbmdTdXJnZShvdmVybG9hZGVkV2lyZXMpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayB3YXZlIGNsZWFyXG4gICAgICBpZiAodGhpcy53YXZlRGlzY2hhcmdlcyA+PSB0aGlzLndhdmVUYXJnZXQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCBuZXh0V2F2ZSA9IHRoaXMud2F2ZSArIDE7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMjUwICogdGhpcy53YXZlO1xuICAgICAgICB0aGlzLmludGVncml0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5pbnRlZ3JpdHkgKyAxMik7XG4gICAgICAgIHRoaXMucm9kc0F2YWlsYWJsZSA9IE1hdGgubWluKDUsIHRoaXMucm9kc0F2YWlsYWJsZSArIDIpO1xuICAgICAgICB0aGlzLnN1cmdlTWV0ZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN1cmdlTWV0ZXIgLSAyNSk7XG4gICAgICAgIHRoaXMuZXZlbnRzLnB1c2goe1xuICAgICAgICAgIHR5cGU6ICd3YXZlQ2xlYXInLFxuICAgICAgICAgIHZhbHVlOiBuZXh0V2F2ZSxcbiAgICAgICAgICBsYWJlbDogYFNRVUFMTCBDTEVBUkVEIFx1MjAxNCBXQVZFICR7bmV4dFdhdmV9YCxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuc2V0dXBXYXZlKG5leHRXYXZlLCBmYWxzZSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVW5jb250cm9sbGVkIFN0cmlrZSEgQ2hlY2sgaWYgYSBMaWdodG5pbmcgUm9kIGNhbiBpbnRlcmNlcHQgaXRcbiAgICBjb25zdCB0YXJnZXRzID0gdGhpcy5jb2xsZWN0VnVsbmVyYWJsZVRhcmdldHMoKTtcbiAgICBjb25zdCBwcmltYXJ5VGFyZ2V0ID0gdGhpcy5maW5kTmVhcmVzdENlbGwoc3Rvcm1DZWxsLCB0YXJnZXRzKTtcbiAgICBjb25zdCBpbnRlcmNlcHRvciA9IHRoaXMuZmluZEludGVyY2VwdGluZ1JvZChzdG9ybUNlbGwsIHByaW1hcnlUYXJnZXQpO1xuXG4gICAgaWYgKGludGVyY2VwdG9yKSB7XG4gICAgICBpbnRlcmNlcHRvci5yb2RDaGFyZ2VzLS07XG4gICAgICBpbnRlcmNlcHRvci5mbGFzaFRpbWVyID0gMC42NTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNzU7XG4gICAgICB0aGlzLmdyb3VuZGVkQ291bnQrKztcbiAgICAgIHRoaXMud2F2ZURpc2NoYXJnZXMrKztcbiAgICAgIHRoaXMuYWRkU3VyZ2UoMTIpO1xuICAgICAgdGhpcy5ldmVudHMucHVzaCh7XG4gICAgICAgIHR5cGU6ICdpbnRlcmNlcHQnLFxuICAgICAgICBjb2w6IHN0b3JtQ2VsbC5jb2wsXG4gICAgICAgIHJvdzogc3Rvcm1DZWxsLnJvdyxcbiAgICAgICAgdGFyZ2V0OiB7IGNvbDogaW50ZXJjZXB0b3IuY29sLCByb3c6IGludGVyY2VwdG9yLnJvdyB9LFxuICAgICAgICB2YWx1ZTogNzUsXG4gICAgICAgIGxhYmVsOiAnUk9EIElOVEVSQ0VQVCArNzUnLFxuICAgICAgfSk7XG4gICAgICBpZiAoaW50ZXJjZXB0b3Iucm9kQ2hhcmdlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMuZ3JpZFtpbnRlcmNlcHRvci5yb3ddW2ludGVyY2VwdG9yLmNvbF0gPSB0aGlzLm1ha2VDZWxsKFxuICAgICAgICAgIGludGVyY2VwdG9yLmNvbCxcbiAgICAgICAgICBpbnRlcmNlcHRvci5yb3csXG4gICAgICAgICAgJ2VtcHR5J1xuICAgICAgICApO1xuICAgICAgICB0aGlzLnJlY29tcHV0ZUxpdmVQYXRocygpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMud2F2ZURpc2NoYXJnZXMgPj0gdGhpcy53YXZlVGFyZ2V0ICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY29uc3QgbmV4dFdhdmUgPSB0aGlzLndhdmUgKyAxO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDI1MCAqIHRoaXMud2F2ZTtcbiAgICAgICAgdGhpcy5pbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuaW50ZWdyaXR5ICsgMTIpO1xuICAgICAgICB0aGlzLnJvZHNBdmFpbGFibGUgPSBNYXRoLm1pbig1LCB0aGlzLnJvZHNBdmFpbGFibGUgKyAyKTtcbiAgICAgICAgdGhpcy5ldmVudHMucHVzaCh7XG4gICAgICAgICAgdHlwZTogJ3dhdmVDbGVhcicsXG4gICAgICAgICAgdmFsdWU6IG5leHRXYXZlLFxuICAgICAgICAgIGxhYmVsOiBgU1FVQUxMIENMRUFSRUQgXHUyMDE0IFdBVkUgJHtuZXh0V2F2ZX1gLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5zZXR1cFdhdmUobmV4dFdhdmUsIGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBEaXJlY3QgdW5jb250cm9sbGVkIHN0cmlrZSBvbiBPYnNlcnZhdG9yeSBvciBWZWhpY2xlIVxuICAgIGNvbnN0IHZpY3RpbSA9IHByaW1hcnlUYXJnZXQgPz8gc3Rvcm1DZWxsO1xuICAgIGNvbnN0IGRtZyA9IHZpY3RpbS5raW5kID09PSAnb2JzZXJ2YXRvcnknID8gMjAgOiAxNTtcbiAgICB2aWN0aW0uZGFtYWdlVGltZXIgPSAwLjY1O1xuICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5pbnRlZ3JpdHkgLSBkbWcpO1xuICAgIHRoaXMuYWRkU3VyZ2UoMzQpO1xuICAgIHRoaXMuZXZlbnRzLnB1c2goe1xuICAgICAgdHlwZTogJ2RhbWFnZScsXG4gICAgICBjb2w6IHN0b3JtQ2VsbC5jb2wsXG4gICAgICByb3c6IHN0b3JtQ2VsbC5yb3csXG4gICAgICB0YXJnZXQ6IHsgY29sOiB2aWN0aW0uY29sLCByb3c6IHZpY3RpbS5yb3cgfSxcbiAgICAgIHZhbHVlOiBkbWcsXG4gICAgICBsYWJlbDogYFNUUklLRSAtJHtkbWd9JWAsXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5pbnRlZ3JpdHkgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5ldmVudHMucHVzaCh7IHR5cGU6ICdnYW1lb3ZlcicgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ2FzY2FkaW5nU3VyZ2Uob3ZlcmxvYWRlZFdpcmVzOiBHcmlkQ2VsbFtdKTogdm9pZCB7XG4gICAgY29uc3Qgc3VyZ2VEcmFpbiA9IE1hdGgubWluKDE4LCA2ICsgb3ZlcmxvYWRlZFdpcmVzLmxlbmd0aCAqIDMpO1xuICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5pbnRlZ3JpdHkgLSBzdXJnZURyYWluKTtcbiAgICB0aGlzLmFkZFN1cmdlKDI2ICsgb3ZlcmxvYWRlZFdpcmVzLmxlbmd0aCAqIDEwKTtcblxuICAgIGZvciAoY29uc3QgdyBvZiBvdmVybG9hZGVkV2lyZXMpIHtcbiAgICAgIHcub3ZlcmxvYWQgPSA4NTtcbiAgICAgIHcuZGFtYWdlVGltZXIgPSAwLjY7XG4gICAgICAvLyBDYXNjYWRlIHRoZXJtYWwgbG9hZCBpbnRvIG5laWdoYm9yaW5nIHdpcmVzXG4gICAgICBmb3IgKGNvbnN0IG4gb2YgTkVJR0hCT1JTKSB7XG4gICAgICAgIGNvbnN0IGFkaiA9IHRoaXMuZ2V0Q2VsbCh3LmNvbCArIG4uZGMsIHcucm93ICsgbi5kcik7XG4gICAgICAgIGlmIChhZGogJiYgYWRqLmtpbmQgPT09ICd3aXJlJykge1xuICAgICAgICAgIGFkai5vdmVybG9hZCA9IE1hdGgubWluKDExNSwgYWRqLm92ZXJsb2FkICsgMjQpO1xuICAgICAgICAgIGFkai5kYW1hZ2VUaW1lciA9IDAuNDU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBmaXJzdCA9IG92ZXJsb2FkZWRXaXJlc1swXTtcbiAgICB0aGlzLmV2ZW50cy5wdXNoKHtcbiAgICAgIHR5cGU6ICdzdXJnZScsXG4gICAgICBjb2w6IGZpcnN0LmNvbCxcbiAgICAgIHJvdzogZmlyc3Qucm93LFxuICAgICAgdmFsdWU6IHN1cmdlRHJhaW4sXG4gICAgICBsYWJlbDogYENBU0NBRElORyBTVVJHRSAtJHtzdXJnZURyYWlufSVgLFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuaW50ZWdyaXR5IDw9IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZXZlbnRzLnB1c2goeyB0eXBlOiAnZ2FtZW92ZXInIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWRkU3VyZ2UoYW1vdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sb2Nrb3V0VGltZXIgPiAwKSByZXR1cm47XG4gICAgdGhpcy5zdXJnZU1ldGVyID0gTWF0aC5taW4oMTAwLCB0aGlzLnN1cmdlTWV0ZXIgKyBhbW91bnQpO1xuICAgIGlmICh0aGlzLnN1cmdlTWV0ZXIgPj0gMTAwKSB7XG4gICAgICB0aGlzLmxvY2tvdXRUaW1lciA9IDMuNTtcbiAgICAgIHRoaXMuZXZlbnRzLnB1c2goe1xuICAgICAgICB0eXBlOiAnbG9ja291dCcsXG4gICAgICAgIGxhYmVsOiAnU1lTVEVNIExPQ0tPVVQhJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29sbGVjdFZ1bG5lcmFibGVUYXJnZXRzKCk6IEdyaWRDZWxsW10ge1xuICAgIGNvbnN0IGxpc3Q6IEdyaWRDZWxsW10gPSBbXTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmIChcbiAgICAgICAgICBjZWxsLmtpbmQgPT09ICdvYnNlcnZhdG9yeScgfHxcbiAgICAgICAgICBjZWxsLmtpbmQgPT09ICdjYXInIHx8XG4gICAgICAgICAgY2VsbC5raW5kID09PSAnYWlycGxhbmUnXG4gICAgICAgICkge1xuICAgICAgICAgIGxpc3QucHVzaChjZWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbGlzdDtcbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJlc3RDZWxsKGZyb206IEdyaWRDZWxsLCBsaXN0OiBHcmlkQ2VsbFtdKTogR3JpZENlbGwgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogR3JpZENlbGwgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgbGlzdCkge1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoaXRlbS5jb2wgLSBmcm9tLmNvbCwgaXRlbS5yb3cgLSBmcm9tLnJvdyk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IGl0ZW07XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kSW50ZXJjZXB0aW5nUm9kKFxuICAgIHN0b3JtOiBHcmlkQ2VsbCxcbiAgICB0YXJnZXQ6IEdyaWRDZWxsIHwgbnVsbFxuICApOiBHcmlkQ2VsbCB8IG51bGwge1xuICAgIGNvbnN0IHJvZHM6IEdyaWRDZWxsW10gPSBbXTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmIChjZWxsLmtpbmQgPT09ICdyb2QnICYmIGNlbGwucm9kQ2hhcmdlcyA+IDApIHtcbiAgICAgICAgICByb2RzLnB1c2goY2VsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCByb2Qgb2Ygcm9kcykge1xuICAgICAgY29uc3QgbmVhclRhcmdldCA9XG4gICAgICAgIHRhcmdldCAhPT0gbnVsbCAmJlxuICAgICAgICBNYXRoLmFicyhyb2QuY29sIC0gdGFyZ2V0LmNvbCkgPD0gMSAmJlxuICAgICAgICBNYXRoLmFicyhyb2Qucm93IC0gdGFyZ2V0LnJvdykgPD0gMTtcbiAgICAgIGNvbnN0IG5lYXJTdG9ybSA9XG4gICAgICAgIE1hdGguYWJzKHJvZC5jb2wgLSBzdG9ybS5jb2wpIDw9IDEgJiYgTWF0aC5hYnMocm9kLnJvdyAtIHN0b3JtLnJvdykgPD0gMTtcbiAgICAgIGlmIChuZWFyVGFyZ2V0IHx8IG5lYXJTdG9ybSkge1xuICAgICAgICByZXR1cm4gcm9kO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBmaW5kR3JvdW5kZWRQYXRoKHN0YXJ0Q29sOiBudW1iZXIsIHN0YXJ0Um93OiBudW1iZXIpOiBHcmlkQ29vcmRbXSB8IG51bGwge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5nZXRDZWxsKHN0YXJ0Q29sLCBzdGFydFJvdyk7XG4gICAgaWYgKCFzdGFydCkgcmV0dXJuIG51bGw7XG5cbiAgICBjb25zdCBxdWV1ZTogR3JpZENvb3JkW10gPSBbeyBjb2w6IHN0YXJ0Q29sLCByb3c6IHN0YXJ0Um93IH1dO1xuICAgIGNvbnN0IHBhcmVudCA9IG5ldyBNYXA8c3RyaW5nLCBHcmlkQ29vcmQgfCBudWxsPigpO1xuICAgIGNvbnN0IGtleSA9IChjOiBudW1iZXIsIHI6IG51bWJlcikgPT4gYCR7Y30sJHtyfWA7XG4gICAgcGFyZW50LnNldChrZXkoc3RhcnRDb2wsIHN0YXJ0Um93KSwgbnVsbCk7XG5cbiAgICB3aGlsZSAocXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY3VyciA9IHF1ZXVlLnNoaWZ0KCkhO1xuICAgICAgY29uc3QgY3VyckNlbGwgPSB0aGlzLmdldENlbGwoY3Vyci5jb2wsIGN1cnIucm93KTtcbiAgICAgIGlmICghY3VyckNlbGwpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoXG4gICAgICAgIChjdXJyLmNvbCAhPT0gc3RhcnRDb2wgfHwgY3Vyci5yb3cgIT09IHN0YXJ0Um93KSAmJlxuICAgICAgICAoY3VyckNlbGwua2luZCA9PT0gJ2dyb3VuZCcgfHwgY3VyckNlbGwua2luZCA9PT0gJ3JvZCcpXG4gICAgICApIHtcbiAgICAgICAgLy8gUmVjb25zdHJ1Y3QgcGF0aFxuICAgICAgICBjb25zdCBwYXRoOiBHcmlkQ29vcmRbXSA9IFtdO1xuICAgICAgICBsZXQgbm9kZTogR3JpZENvb3JkIHwgbnVsbCA9IGN1cnI7XG4gICAgICAgIHdoaWxlIChub2RlKSB7XG4gICAgICAgICAgcGF0aC5wdXNoKG5vZGUpO1xuICAgICAgICAgIG5vZGUgPSBwYXJlbnQuZ2V0KGtleShub2RlLmNvbCwgbm9kZS5yb3cpKSA/PyBudWxsO1xuICAgICAgICB9XG4gICAgICAgIHBhdGgucmV2ZXJzZSgpO1xuICAgICAgICByZXR1cm4gcGF0aDtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBuIG9mIE5FSUdIQk9SUykge1xuICAgICAgICBpZiAoKGN1cnJDZWxsLm1hc2sgJiBuLmRpcikgPT09IDApIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBuYyA9IGN1cnIuY29sICsgbi5kYztcbiAgICAgICAgY29uc3QgbnIgPSBjdXJyLnJvdyArIG4uZHI7XG4gICAgICAgIGNvbnN0IG5leHRDZWxsID0gdGhpcy5nZXRDZWxsKG5jLCBucik7XG4gICAgICAgIGlmICghbmV4dENlbGwpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoIXRoaXMuaXNDb25kdWN0aXZlKG5leHRDZWxsKSkgY29udGludWU7XG4gICAgICAgIGlmIChuZXh0Q2VsbC5raW5kID09PSAnc3Rvcm0nKSBjb250aW51ZTtcbiAgICAgICAgaWYgKChuZXh0Q2VsbC5tYXNrICYgbi5vcHApID09PSAwKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBuS2V5ID0ga2V5KG5jLCBucik7XG4gICAgICAgIGlmIChwYXJlbnQuaGFzKG5LZXkpKSBjb250aW51ZTtcbiAgICAgICAgcGFyZW50LnNldChuS2V5LCBjdXJyKTtcbiAgICAgICAgcXVldWUucHVzaCh7IGNvbDogbmMsIHJvdzogbnIgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwdWJsaWMgcmVjb21wdXRlTGl2ZVBhdGhzKCk6IHZvaWQge1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgY2VsbC5oYXNHcm91bmRlZFBhdGggPSBmYWxzZTtcbiAgICAgICAgY2VsbC5lbmVyZ2l6ZWQgPSBmYWxzZTtcbiAgICAgICAgY2VsbC5mYXJhZGF5U2hpZWxkZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmIChjZWxsLmtpbmQgIT09ICdzdG9ybScpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBwYXRoID0gdGhpcy5maW5kR3JvdW5kZWRQYXRoKGMsIHIpO1xuICAgICAgICBpZiAocGF0aCkge1xuICAgICAgICAgIGNlbGwuaGFzR3JvdW5kZWRQYXRoID0gdHJ1ZTtcbiAgICAgICAgICBmb3IgKGNvbnN0IHAgb2YgcGF0aCkge1xuICAgICAgICAgICAgY29uc3QgcGMgPSB0aGlzLmdldENlbGwocC5jb2wsIHAucm93KTtcbiAgICAgICAgICAgIGlmICghcGMpIGNvbnRpbnVlO1xuICAgICAgICAgICAgcGMuZW5lcmdpemVkID0gdHJ1ZTtcbiAgICAgICAgICAgIGlmIChwYy5raW5kID09PSAnd2lyZScpIHtcbiAgICAgICAgICAgICAgZm9yIChjb25zdCBuIG9mIE5FSUdIQk9SUykge1xuICAgICAgICAgICAgICAgIGNvbnN0IGFkaiA9IHRoaXMuZ2V0Q2VsbChwYy5jb2wgKyBuLmRjLCBwYy5yb3cgKyBuLmRyKTtcbiAgICAgICAgICAgICAgICBpZiAoYWRqICYmIChhZGoua2luZCA9PT0gJ2NhcicgfHwgYWRqLmtpbmQgPT09ICdhaXJwbGFuZScpKSB7XG4gICAgICAgICAgICAgICAgICBhZGouZmFyYWRheVNoaWVsZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZHJhaW5FdmVudHMoKTogU2ltRXZlbnRbXSB7XG4gICAgaWYgKHRoaXMuZXZlbnRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuICAgIGNvbnN0IGNvcHkgPSB0aGlzLmV2ZW50cztcbiAgICB0aGlzLmV2ZW50cyA9IFtdO1xuICAgIHJldHVybiBjb3B5O1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHdhdmU6IHRoaXMud2F2ZSxcbiAgICAgIHdhdmVEaXNjaGFyZ2VzOiB0aGlzLndhdmVEaXNjaGFyZ2VzLFxuICAgICAgd2F2ZVRhcmdldDogdGhpcy53YXZlVGFyZ2V0LFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBpbnRlZ3JpdHk6IE1hdGgucm91bmQodGhpcy5pbnRlZ3JpdHkpLFxuICAgICAgc3VyZ2VNZXRlcjogTWF0aC5yb3VuZCh0aGlzLnN1cmdlTWV0ZXIpLFxuICAgICAgbG9ja291dFRpbWVyOiBOdW1iZXIodGhpcy5sb2Nrb3V0VGltZXIudG9GaXhlZCgyKSksXG4gICAgICByb2RzQXZhaWxhYmxlOiB0aGlzLnJvZHNBdmFpbGFibGUsXG4gICAgICBzZWxlY3RlZFRvb2w6IHRoaXMuc2VsZWN0ZWRUb29sLFxuICAgICAgZ3JvdW5kZWRDb3VudDogdGhpcy5ncm91bmRlZENvdW50LFxuICAgICAgZmFyYWRheUNvdW50OiB0aGlzLmZhcmFkYXlDb3VudCxcbiAgICAgIHJlYWR5RGlzY2hhcmdlczogdGhpcy5jb3VudFJlYWR5RGlzY2hhcmdlcygpLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLmludGVncml0eSAvIDIwKSksXG4gICAgICBwbGF5ZXI6IHsgLi4udGhpcy5jdXJzb3IgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgbG9hZFN0YXRlLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlU3RhdGUsXG59IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgc3Rvcm1BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGVTbmFwc2hvdCwgUGVyc2lzdGVkUmVjb3JkcywgVG9vbE1vZGUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9SRUNPUkRTOiBQZXJzaXN0ZWRSZWNvcmRzID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RXYXZlOiAxLFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBVaUNhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RUb29sOiAodG9vbDogVG9vbE1vZGUpID0+IHZvaWQ7XG4gIG9uVHJpZ2dlckRpc2NoYXJnZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBVaUNhbGxiYWNrcztcbiAgcHJpdmF0ZSByZWNvcmRzOiBQZXJzaXN0ZWRSZWNvcmRzID0geyAuLi5ERUZBVUxUX1JFQ09SRFMgfTtcbiAgcHJpdmF0ZSB3YXZlQmFubmVyVGltZXIgPSAwO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuICBwcml2YXRlIGh1ZFdhdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdhdmUnKSE7XG4gIHByaXZhdGUgaHVkV2F2ZVByb2cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdhdmUtcHJvZycpITtcbiAgcHJpdmF0ZSBodWRJbnRlZ3JpdHlWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWludGVncml0eS12YWwnKSE7XG4gIHByaXZhdGUgaHVkSW50ZWdyaXR5QmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1pbnRlZ3JpdHktYmFyJykhO1xuICBwcml2YXRlIGh1ZFN1cmdlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdXJnZS12YWwnKSE7XG4gIHByaXZhdGUgaHVkU3VyZ2VCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN1cmdlLWJhcicpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgcm9kQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm9kLWNvdW50JykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5EaXNjaGFyZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRpc2NoYXJnZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJhbm5lckxvY2tvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFubmVyLWxvY2tvdXQnKSE7XG4gIHByaXZhdGUgYmFubmVyV2F2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYW5uZXItd2F2ZScpITtcbiAgcHJpdmF0ZSBjb250cm9sSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUJlc3RXYXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtd2F2ZScpITtcbiAgcHJpdmF0ZSB0aXRsZUhpZ2hTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1oaWdoLXNjb3JlJykhO1xuXG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZ29XYXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXdhdmUnKSE7XG4gIHByaXZhdGUgZ29TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zY29yZScpITtcbiAgcHJpdmF0ZSBnb0dyb3VuZGVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWdyb3VuZGVkJykhO1xuICBwcml2YXRlIGdvRmFyYWRheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1mYXJhZGF5JykhO1xuICBwcml2YXRlIGdvQmVzdFdhdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tYmVzdC13YXZlJykhO1xuICBwcml2YXRlIGdvSGlnaFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWhpZ2gtc2NvcmUnKSE7XG4gIHByaXZhdGUgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9vbEJ1dHRvbnM6IFJlY29yZDxUb29sTW9kZSwgSFRNTEJ1dHRvbkVsZW1lbnQ+ID0ge1xuICAgIHdpcmU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXdpcmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICByb2Q6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXJvZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIHZlbnQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXZlbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBlcmFzZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtZXJhc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgfTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVpQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5hcHBseURldmljZUNvcHkoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVJlY29yZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlEZXZpY2VDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGNvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoY29hcnNlKSB7XG4gICAgICB0aGlzLmNvbnRyb2xIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RhcC9kcmFnIGNlbGxzIHRvIHJvdXRlIHdpcmVzIFx1MDBCNyBUYXAgd2lyZSB0byByb3RhdGUgXHUwMEI3IFRhcCBzdG9ybSB0byB2ZW50JztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSByZXR1cm47XG4gICAgICBzdG9ybUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgaWYgKGV2LnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkgJiYgIXRoaXMuYnRuU3RhcnQuZGlzYWJsZWQpIHtcbiAgICAgICAgc3Rvcm1BdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzdG9ybUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gc3Rvcm1BdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EaXNjaGFyZ2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzdG9ybUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRyaWdnZXJEaXNjaGFyZ2UoKTtcbiAgICB9KTtcblxuICAgIChPYmplY3Qua2V5cyh0aGlzLnRvb2xCdXR0b25zKSBhcyBUb29sTW9kZVtdKS5mb3JFYWNoKCh0b29sKSA9PiB7XG4gICAgICB0aGlzLnRvb2xCdXR0b25zW3Rvb2xdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBzdG9ybUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0VG9vbCh0b29sKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlUmVjb3JkcygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFBlcnNpc3RlZFJlY29yZHM+KFxuICAgICAgICAndGh1bmRlcmhlYWRfcmVjb3Jkc192MScsXG4gICAgICAgIERFRkFVTFRfUkVDT1JEU1xuICAgICAgKTtcbiAgICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5yZWNvcmRzID0ge1xuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5oaWdoU2NvcmUpID8gbG9hZGVkLmhpZ2hTY29yZSA6IDAsXG4gICAgICAgICAgYmVzdFdhdmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdFdhdmUpID8gTWF0aC5tYXgoMSwgbG9hZGVkLmJlc3RXYXZlKSA6IDEsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnJlY29yZHMgPSB7IC4uLkRFRkFVTFRfUkVDT1JEUyB9O1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVJlY29yZExhYmVscygpO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IHRodW5kZXJoZWFkX3JlY29yZHNfdjE6IHRoaXMucmVjb3JkcyB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NlbmVSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTVEFSVCBHQU1FJztcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBzdG9ybUF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHVibGljIHNob3dXYXZlQmFubmVyKHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYmFubmVyV2F2ZS50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy5iYW5uZXJXYXZlLmNsYXNzTGlzdC5hZGQoJ3Nob3cnKTtcbiAgICB0aGlzLndhdmVCYW5uZXJUaW1lciA9IDIuNjtcbiAgfVxuXG4gIHB1YmxpYyBjb21taXRSZWNvcmRzKHNjb3JlOiBudW1iZXIsIHdhdmU6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG4gICAgaWYgKHNjb3JlID4gdGhpcy5yZWNvcmRzLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5yZWNvcmRzLmhpZ2hTY29yZSA9IHNjb3JlO1xuICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmICh3YXZlID4gdGhpcy5yZWNvcmRzLmJlc3RXYXZlKSB7XG4gICAgICB0aGlzLnJlY29yZHMuYmVzdFdhdmUgPSB3YXZlO1xuICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlUmVjb3JkTGFiZWxzKCk7XG4gICAgaWYgKGNoYW5nZWQpIHtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCd0aHVuZGVyaGVhZF9yZWNvcmRzX3YxJywgdGhpcy5yZWNvcmRzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJlY29yZExhYmVscygpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlSGlnaFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUpO1xuICAgIHRoaXMudGl0bGVCZXN0V2F2ZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnJlY29yZHMuYmVzdFdhdmUpO1xuICAgIHRoaXMuZ29IaWdoU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5yZWNvcmRzLmhpZ2hTY29yZSk7XG4gICAgdGhpcy5nb0Jlc3RXYXZlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMucmVjb3Jkcy5iZXN0V2F2ZSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIE92ZXJsYXkgdmlzaWJpbGl0eVxuICAgIGNvbnN0IGlzVGl0bGUgPSBzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgaXNPdmVyID0gc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc092ZXIpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBpc1BsYXlpbmcgfHwgaXNPdmVyKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgaXNQbGF5aW5nKTtcblxuICAgIC8vIFRvcCBIVUQgdmFsdWVzXG4gICAgdGhpcy5odWRXYXZlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLndhdmUpO1xuICAgIHRoaXMuaHVkV2F2ZVByb2cudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS53YXZlRGlzY2hhcmdlc30vJHtzdGF0ZS53YXZlVGFyZ2V0fWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zY29yZSk7XG5cbiAgICB0aGlzLmh1ZEludGVncml0eVZhbC50ZXh0Q29udGVudCA9IGAke3N0YXRlLmludGVncml0eX0lYDtcbiAgICB0aGlzLmh1ZEludGVncml0eUJhci5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgc3RhdGUuaW50ZWdyaXR5KSl9JWA7XG4gICAgdGhpcy5odWRJbnRlZ3JpdHlCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnbG93Jywgc3RhdGUuaW50ZWdyaXR5IDw9IDM1KTtcbiAgICB0aGlzLmh1ZEludGVncml0eVZhbC5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCBzdGF0ZS5pbnRlZ3JpdHkgPD0gMzUpO1xuXG4gICAgdGhpcy5odWRTdXJnZVZhbC50ZXh0Q29udGVudCA9IGAke3N0YXRlLnN1cmdlTWV0ZXJ9JWA7XG4gICAgdGhpcy5odWRTdXJnZUJhci5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgc3RhdGUuc3VyZ2VNZXRlcikpfSVgO1xuICAgIHRoaXMuaHVkU3VyZ2VCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaG90Jywgc3RhdGUuc3VyZ2VNZXRlciA+PSA3MCB8fCBzdGF0ZS5sb2Nrb3V0VGltZXIgPiAwKTtcblxuICAgIC8vIExvY2tvdXQgYmFubmVyXG4gICAgaWYgKHN0YXRlLmxvY2tvdXRUaW1lciA+IDAgJiYgaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLmJhbm5lckxvY2tvdXQudGV4dENvbnRlbnQgPSBgU1lTVEVNIExPQ0tPVVQgXHUyMDE0IEJSRUFLRVJTIFJFU0VUVElORyAoJHtzdGF0ZS5sb2Nrb3V0VGltZXIudG9GaXhlZCgxKX1zKWA7XG4gICAgICB0aGlzLmJhbm5lckxvY2tvdXQuY2xhc3NMaXN0LmFkZCgnc2hvdycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJhbm5lckxvY2tvdXQuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH1cblxuICAgIC8vIFdhdmUgY2xlYXIgYmFubmVyIHRpbWVyXG4gICAgaWYgKHRoaXMud2F2ZUJhbm5lclRpbWVyID4gMCkge1xuICAgICAgdGhpcy53YXZlQmFubmVyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLndhdmVCYW5uZXJUaW1lciAtIGR0KTtcbiAgICAgIGlmICh0aGlzLndhdmVCYW5uZXJUaW1lciA9PT0gMCkge1xuICAgICAgICB0aGlzLmJhbm5lcldhdmUuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRvb2wgZG9jayBzdGF0ZVxuICAgIHRoaXMucm9kQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUucm9kc0F2YWlsYWJsZSk7XG4gICAgKE9iamVjdC5rZXlzKHRoaXMudG9vbEJ1dHRvbnMpIGFzIFRvb2xNb2RlW10pLmZvckVhY2goKHRvb2wpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMudG9vbEJ1dHRvbnNbdG9vbF07XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUuc2VsZWN0ZWRUb29sID09PSB0b29sKTtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IHN0YXRlLmxvY2tvdXRUaW1lciA+IDAgfHwgKHRvb2wgPT09ICdyb2QnICYmIHN0YXRlLnJvZHNBdmFpbGFibGUgPD0gMCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBoYXNSZWFkeSA9IHN0YXRlLnJlYWR5RGlzY2hhcmdlcyA+IDAgJiYgc3RhdGUubG9ja291dFRpbWVyIDw9IDA7XG4gICAgdGhpcy5idG5EaXNjaGFyZ2UuY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCBoYXNSZWFkeSk7XG4gICAgdGhpcy5idG5EaXNjaGFyZ2UuZGlzYWJsZWQgPSAhaGFzUmVhZHk7XG4gICAgdGhpcy5idG5EaXNjaGFyZ2UudGV4dENvbnRlbnQgPSBoYXNSZWFkeVxuICAgICAgPyBgRElTQ0hBUkdFICgke3N0YXRlLnJlYWR5RGlzY2hhcmdlc30pYFxuICAgICAgOiAnRElTQ0hBUkdFJztcblxuICAgIC8vIEdhbWUgT3ZlciBzdW1tYXJ5IHZhbHVlc1xuICAgIGlmIChpc092ZXIpIHtcbiAgICAgIHRoaXMuZ29XYXZlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLndhdmUpO1xuICAgICAgdGhpcy5nb1Njb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcbiAgICAgIHRoaXMuZ29Hcm91bmRlZC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5ncm91bmRlZENvdW50KTtcbiAgICAgIHRoaXMuZ29GYXJhZGF5LnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLmZhcmFkYXlDb3VudCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1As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QUFDLEtBQUs7QUFBQSxJQUNmLENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxNQUFNLE1BQ1QsTUFBTSxJQUFJLFlBQVksSUFDdEI7QUFBQSxVQUNFLFFBQVE7QUFBQSxVQUNSLE1BQU07QUFBQSxVQUNOLGdCQUFnQjtBQUFBLFVBQ2hCLFlBQVk7QUFBQSxVQUNaLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLFlBQVk7QUFBQSxVQUNaLGNBQWM7QUFBQSxVQUNkLGVBQWU7QUFBQSxVQUNmLGNBQWM7QUFBQSxVQUNkLGVBQWU7QUFBQSxVQUNmLGNBQWM7QUFBQSxVQUNkLGlCQUFpQjtBQUFBLFVBQ2pCLE9BQU87QUFBQSxVQUNQLFFBQVEsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsUUFDM0I7QUFBQSxNQUNOO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLFlBQUksTUFBTSxLQUFLO0FBQ2IsZ0JBQU0sZUFBZSxPQUFPO0FBQUEsUUFDOUI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxNQUFNLElBQUssT0FBTSxJQUFJLFNBQVM7QUFBQSxNQUNwQztBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksTUFBTSxJQUFLLE9BQU0sSUFBSSxTQUFTO0FBQUEsTUFDcEM7QUFBQSxNQUNBLFlBQVk7QUFDVixjQUFNLFVBQVU7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsY0FBYztBQUNaLGNBQU0sWUFBWTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxXQUFXLE1BQWdCO0FBQ3pCLGNBQU0sV0FBVyxJQUFJO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUdBLE1BQU0sWUFDSixTQUFTLE9BQU8sT0FBTyxNQUFNLE1BQU0sTUFBUyxLQUFLLFFBQVEsUUFBUTtBQUNuRSxNQUFNLFVBQVUsSUFBSSxRQUFjLENBQUMsWUFBWSxXQUFXLFNBQVMsR0FBRyxDQUFDO0FBQ3ZFLFVBQVEsS0FBSyxDQUFDLFdBQVcsT0FBTyxDQUFDLEVBQUUsS0FBSyxRQUFROyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
