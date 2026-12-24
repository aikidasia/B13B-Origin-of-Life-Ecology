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

  // ../tmp/pf-build-phaser-shim-qGJJSS/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-qGJJSS/phaser-global-shim.cjs"(exports, module) {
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
  var NestAudio = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    lastPlayed = {};
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.55,
        muteStorageKey: "fungal_nest_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async init() {
      try {
        const res = await this.audio.load({ bgm: "assets/audio/bgm_nest.mp3" });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 700 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    playSfx(name) {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || ctx.state !== "running") return;
      const nowMs = performance.now();
      const minGap = name === "snip" || name === "chirp" || name === "bio" ? 280 : 90;
      if (nowMs - (this.lastPlayed[name] ?? 0) < minGap) return;
      this.lastPlayed[name] = nowMs;
      const t = ctx.currentTime;
      switch (name) {
        case "click":
          this.tone(ctx, dest, 540, 680, 0.055, "triangle", 0.14, t);
          break;
        case "dig":
          this.noiseBurst(ctx, dest, 0.16, 420, 1.4, 0.28, t);
          this.tone(ctx, dest, 150, 78, 0.15, "sine", 0.22, t);
          break;
        case "snip":
          this.noiseBurst(ctx, dest, 0.045, 2200, 3, 0.12, t);
          this.tone(ctx, dest, 920, 620, 0.05, "triangle", 0.09, t);
          break;
        case "chirp":
          this.tone(ctx, dest, 1280, 1620, 0.06, "sine", 0.07, t);
          break;
        case "bio":
          this.tone(ctx, dest, 660, 990, 0.16, "sine", 0.11, t);
          this.tone(ctx, dest, 990, 1320, 0.18, "sine", 0.07, t + 0.05);
          break;
        case "mold":
          this.tone(ctx, dest, 310, 210, 0.26, "sawtooth", 0.12, t);
          this.tone(ctx, dest, 240, 165, 0.26, "triangle", 0.14, t + 0.12);
          break;
        case "swat":
          this.noiseBurst(ctx, dest, 0.07, 1400, 1.8, 0.18, t);
          this.tone(ctx, dest, 460, 260, 0.09, "square", 0.1, t);
          break;
        case "hatch":
          this.tone(ctx, dest, 523.25, 659.25, 0.12, "triangle", 0.14, t);
          this.tone(ctx, dest, 783.99, 1046.5, 0.18, "sine", 0.12, t + 0.07);
          break;
        case "victory": {
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((n, i) => {
            this.tone(ctx, dest, n, n * 1.01, 0.28, "triangle", 0.18, t + i * 0.11);
          });
          break;
        }
        case "gameover": {
          const notes = [392, 349.23, 311.13, 261.63];
          notes.forEach((n, i) => {
            this.tone(ctx, dest, n, n * 0.98, 0.28, "sine", 0.16, t + i * 0.14);
          });
          break;
        }
      }
    }
    tone(ctx, dest, f0, f1, dur, type, vol, startTime) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, startTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), startTime + dur);
      gain.gain.setValueAtTime(1e-4, startTime);
      gain.gain.linearRampToValueAtTime(vol, startTime + Math.min(0.015, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + dur);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.02);
    }
    noiseBurst(ctx, dest, dur, filterFreq, q, vol, startTime) {
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(filterFreq, startTime);
      filter.Q.setValueAtTime(q, startTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(startTime);
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/simulation.ts
  var WORLD_W = 1400;
  var WORLD_H = 860;
  var SURFACE_Y = 190;
  var ENTRANCE_X = 700;
  var COST_SHAFT = 12;
  var COST_GARDEN = 28;
  var COST_WASTE = 20;
  var TARGET_ANTS = 50;
  var TARGET_GARDENS = 3;
  var THRIVING_FUNGUS_THRESHOLD = 65;
  var THRIVING_MOLD_LIMIT = 25;
  var CANOPY_POSITIONS = [260, 470, 955, 1155];
  var ColonySimulation = class {
    screen = "title";
    chambers = [];
    tunnels = [];
    shafts = [];
    ants = [];
    flies = [];
    events = [];
    biomass = 32;
    elapsedSeconds = 0;
    shaftsDug = 0;
    moldPurged = 0;
    fliesSwatted = 0;
    highScore = 0;
    selectedChamberId = null;
    toolMode = "inspect";
    simSpeed = 1;
    endlessMode = false;
    lossReason = "";
    castes = {
      cutters: 4,
      guards: 2,
      gardeners: 5,
      trash: 3
    };
    nextAntId = 1;
    nextFlyId = 1;
    nextChamberNum = 1;
    hatchTimer = 0;
    flySpawnTimer = 18;
    moldCheckTimer = 16;
    starveTimer = 0;
    moldAlertCooldown = 0;
    constructor() {
      this.reset("title");
    }
    reset(initialScreen = "playing") {
      this.screen = initialScreen;
      this.chambers = [];
      this.tunnels = [];
      this.shafts = [];
      this.ants = [];
      this.flies = [];
      this.events = [];
      this.biomass = 32;
      this.elapsedSeconds = 0;
      this.shaftsDug = 0;
      this.moldPurged = 0;
      this.fliesSwatted = 0;
      this.selectedChamberId = null;
      this.toolMode = "inspect";
      this.simSpeed = 1;
      this.endlessMode = false;
      this.lossReason = "";
      this.nextAntId = 1;
      this.nextFlyId = 1;
      this.nextChamberNum = 1;
      this.hatchTimer = 0;
      this.flySpawnTimer = 16;
      this.moldCheckTimer = 14;
      this.starveTimer = 0;
      this.moldAlertCooldown = 0;
      this.castes = {
        cutters: 4,
        guards: 2,
        gardeners: 5,
        trash: 3
      };
      const brood = this.addChamberInternal("brood", "Queen & Brood", 700, 348, 86, 54);
      const westGarden = this.addChamberInternal("garden", "West Fungus Garden", 475, 488, 92, 60);
      westGarden.fungus = 58;
      westGarden.compost = 45;
      westGarden.co2 = 24;
      const eastGarden = this.addChamberInternal("garden", "East Fungus Garden", 925, 502, 88, 58);
      eastGarden.fungus = 42;
      eastGarden.compost = 30;
      eastGarden.co2 = 30;
      const wasteVault = this.addChamberInternal("waste", "Deep Waste Vault", 700, 705, 92, 54);
      wasteVault.waste = 12;
      wasteVault.co2 = 22;
      this.addTunnel("surface", brood.id, ENTRANCE_X, SURFACE_Y, brood.x, brood.y - brood.ry * 0.65);
      this.addTunnel(brood.id, westGarden.id, brood.x - 45, brood.y + 24, westGarden.x + 48, westGarden.y - 26);
      this.addTunnel(brood.id, eastGarden.id, brood.x + 45, brood.y + 24, eastGarden.x - 48, eastGarden.y - 26);
      this.addTunnel(westGarden.id, wasteVault.id, westGarden.x + 42, westGarden.y + 34, wasteVault.x - 52, wasteVault.y - 20);
      this.addTunnel(eastGarden.id, wasteVault.id, eastGarden.x - 42, eastGarden.y + 34, wasteVault.x + 52, wasteVault.y - 20);
      this.shafts.push({
        id: "shaft_starter",
        chamberId: brood.id,
        x1: brood.x + 52,
        y1: brood.y - brood.ry * 0.72,
        x2: brood.x + 86,
        y2: SURFACE_Y,
        strength: 1
      });
      brood.hasShaft = true;
      for (const caste of ["cutters", "guards", "gardeners", "trash"]) {
        for (let i = 0; i < this.castes[caste]; i++) {
          this.spawnAntAgent(caste);
        }
      }
      this.recomputeAirflow();
    }
    start() {
      if (this.screen === "title") {
        this.screen = "playing";
        this.pushEvent({
          type: "toast",
          message: "Colony awakened! Balance workers and dig Air Shafts to vent CO2.",
          tone: "good"
        });
      }
    }
    getTotalAnts() {
      return this.castes.cutters + this.castes.guards + this.castes.gardeners + this.castes.trash;
    }
    getThrivingGardens() {
      return this.chambers.filter(
        (c) => c.type === "garden" && c.fungus >= THRIVING_FUNGUS_THRESHOLD && c.mold < THRIVING_MOLD_LIMIT
      ).length;
    }
    getAverageCo2() {
      const active = this.chambers.filter((c) => c.type !== "waste");
      if (active.length === 0) return 0;
      const sum = active.reduce((acc, c) => acc + c.co2, 0);
      return Math.round(sum / active.length);
    }
    getMaxMold() {
      let m = 0;
      for (const c of this.chambers) {
        if (c.type === "garden" && c.mold > m) m = c.mold;
      }
      return Math.round(m);
    }
    getScore() {
      const totalFungus = this.chambers.filter((c) => c.type === "garden").reduce((acc, c) => acc + c.fungus, 0);
      return Math.round(
        this.getTotalAnts() * 20 + totalFungus * 4 + this.shaftsDug * 45 + this.moldPurged * 30 + this.fliesSwatted * 25
      );
    }
    getSnapshot() {
      const score = this.getScore();
      if (score > this.highScore) this.highScore = score;
      return {
        screen: this.screen,
        score,
        highScore: this.highScore,
        elapsedSeconds: this.elapsedSeconds,
        biomass: Math.floor(this.biomass),
        totalAnts: this.getTotalAnts(),
        targetAnts: TARGET_ANTS,
        thrivingGardens: this.getThrivingGardens(),
        targetGardens: TARGET_GARDENS,
        avgCo2: this.getAverageCo2(),
        maxMold: this.getMaxMold(),
        shaftsDug: this.shaftsDug,
        moldPurged: Math.floor(this.moldPurged),
        fliesSwatted: this.fliesSwatted,
        castes: { ...this.castes },
        selectedChamberId: this.selectedChamberId,
        toolMode: this.toolMode,
        simSpeed: this.simSpeed,
        endlessMode: this.endlessMode,
        lossReason: this.lossReason
      };
    }
    allocateCaste(caste, delta) {
      if (delta === 0) return false;
      const allCastes = ["cutters", "guards", "gardeners", "trash"];
      const total = this.getTotalAnts();
      if (total <= 1) return false;
      if (delta > 0) {
        const donor = allCastes.filter((c) => c !== caste && this.castes[c] > 0).sort((a, b) => this.castes[b] - this.castes[a])[0];
        if (!donor) return false;
        this.castes[donor] -= 1;
        this.castes[caste] += 1;
        this.reassignOneAgent(donor, caste);
        this.pushEvent({ type: "sfx", sfx: "click" });
        return true;
      } else {
        if (this.castes[caste] <= 0) return false;
        const receiver = allCastes.filter((c) => c !== caste).sort((a, b) => this.castes[a] - this.castes[b])[0];
        if (!receiver) return false;
        this.castes[caste] -= 1;
        this.castes[receiver] += 1;
        this.reassignOneAgent(caste, receiver);
        this.pushEvent({ type: "sfx", sfx: "click" });
        return true;
      }
    }
    canDigChamber(type, x, y) {
      const cost = type === "garden" ? COST_GARDEN : COST_WASTE;
      if (this.biomass < cost) {
        return { ok: false, reason: `Need ${cost} Biomass` };
      }
      if (x < 130 || x > WORLD_W - 130) {
        return { ok: false, reason: "Too close to nest boundary" };
      }
      if (type === "garden" && (y < 295 || y > 625)) {
        return { ok: false, reason: "Place Fungus Gardens in mid soil" };
      }
      if (type === "waste" && (y < 575 || y > 790)) {
        return { ok: false, reason: "Place Waste Vaults in deep soil" };
      }
      for (const c of this.chambers) {
        const dx = c.x - x;
        const dy = c.y - y;
        if (Math.hypot(dx, dy) < 155) {
          return { ok: false, reason: "Too close to another chamber" };
        }
      }
      return { ok: true };
    }
    digChamber(type, x, y) {
      const check = this.canDigChamber(type, x, y);
      if (!check.ok) {
        if (check.reason) {
          this.pushEvent({ type: "toast", message: check.reason, tone: "warn" });
        }
        return false;
      }
      const cost = type === "garden" ? COST_GARDEN : COST_WASTE;
      this.biomass -= cost;
      const countOfType = this.chambers.filter((c) => c.type === type).length + 1;
      const label = type === "garden" ? `Fungus Garden #${countOfType}` : `Waste Vault #${countOfType}`;
      const rx = type === "garden" ? 88 : 90;
      const ry = type === "garden" ? 58 : 52;
      const created = this.addChamberInternal(type, label, x, y, rx, ry);
      if (type === "garden") {
        created.fungus = 18;
        created.compost = 18;
        created.co2 = 16;
      } else {
        created.waste = 0;
        created.co2 = 14;
      }
      const nearest = [...this.chambers].filter((c) => c.id !== created.id).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, 2);
      for (const target of nearest) {
        this.addTunnel(created.id, target.id, created.x, created.y, target.x, target.y);
      }
      this.selectedChamberId = created.id;
      this.recomputeAirflow();
      this.pushEvent({ type: "sfx", sfx: "dig" });
      this.pushEvent({ type: "particles", x, y, color: 15115630, count: 18 });
      this.pushEvent({
        type: "toast",
        message: `${label} excavated!`,
        tone: "good"
      });
      return true;
    }
    findChamberAt(x, y, padding = 18) {
      for (const c of this.chambers) {
        const nx = (x - c.x) / (c.rx + padding);
        const ny = (y - c.y) / (c.ry + padding);
        if (nx * nx + ny * ny <= 1) return c;
      }
      return null;
    }
    digAirShaftAt(x, y) {
      if (this.biomass < COST_SHAFT) {
        this.pushEvent({ type: "toast", message: `Need ${COST_SHAFT} Biomass to dig an Air Shaft`, tone: "warn" });
        return false;
      }
      let chamber = this.findChamberAt(x, y, 26);
      if (!chamber) {
        chamber = [...this.chambers].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null;
      }
      if (!chamber) return false;
      return this.digAirShaftForChamber(chamber.id, x);
    }
    digAirShaftForChamber(chamberId, preferredSurfaceX) {
      const chamber = this.chambers.find((c) => c.id === chamberId);
      if (!chamber) return false;
      if (this.biomass < COST_SHAFT) {
        this.pushEvent({ type: "toast", message: `Need ${COST_SHAFT} Biomass to dig an Air Shaft`, tone: "warn" });
        return false;
      }
      const existing = this.shafts.filter((s) => s.chamberId === chamber.id).length;
      if (existing >= 2) {
        this.pushEvent({ type: "toast", message: `${chamber.name} already has maximum ventilation!`, tone: "info" });
        return false;
      }
      this.biomass -= COST_SHAFT;
      this.shaftsDug += 1;
      const offsetSign = existing === 0 ? chamber.x < ENTRANCE_X ? -1 : 1 : chamber.x < ENTRANCE_X ? 1 : -1;
      const x1 = chamber.x + offsetSign * chamber.rx * 0.35;
      const y1 = chamber.y - chamber.ry * 0.78;
      let x2 = preferredSurfaceX !== void 0 ? Math.max(90, Math.min(WORLD_W - 90, preferredSurfaceX)) : Math.max(90, Math.min(WORLD_W - 90, x1 + offsetSign * 36));
      if (Math.abs(x2 - ENTRANCE_X) < 55) {
        x2 = ENTRANCE_X + (x2 < ENTRANCE_X ? -65 : 65);
      }
      this.shafts.push({
        id: `shaft_${Date.now()}_${this.shaftsDug}`,
        chamberId: chamber.id,
        x1,
        y1,
        x2,
        y2: SURFACE_Y,
        strength: 1
      });
      chamber.hasShaft = true;
      this.recomputeAirflow();
      this.pushEvent({ type: "sfx", sfx: "dig" });
      this.pushEvent({ type: "particles", x: x2, y: SURFACE_Y + 8, color: 7271382, count: 14 });
      this.pushEvent({ type: "particles", x: x1, y: y1, color: 15115630, count: 14 });
      this.pushEvent({
        type: "toast",
        message: `Convection Air Shaft opened for ${chamber.name} \u2014 CO2 venting!`,
        tone: "good"
      });
      return true;
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.1);
      if (this.screen === "title") {
        this.updateAntAgents(clampedDt * 0.85, false);
        return;
      }
      if (this.screen !== "playing") return;
      const simDt = clampedDt * this.simSpeed;
      this.elapsedSeconds += simDt;
      if (this.moldAlertCooldown > 0) this.moldAlertCooldown -= simDt;
      this.recomputeAirflow();
      this.updateChambers(simDt);
      this.updateAntAgents(simDt, true);
      this.updateFlies(simDt);
      this.updateHatchingAndEndState(simDt);
    }
    recomputeAirflow() {
      const shaftCounts = /* @__PURE__ */ new Map();
      for (const s of this.shafts) {
        shaftCounts.set(s.chamberId, (shaftCounts.get(s.chamberId) ?? 0) + s.strength);
      }
      for (const c of this.chambers) {
        const direct = shaftCounts.get(c.id) ?? 0;
        let neighborVent = 0;
        for (const t of this.tunnels) {
          const otherId = t.fromId === c.id ? t.toId : t.toId === c.id ? t.fromId : null;
          if (!otherId) continue;
          if (otherId === "surface") neighborVent += 0.35;
          else neighborVent += (shaftCounts.get(otherId) ?? 0) * 0.25;
        }
        c.airflow = Math.min(1.8, 0.18 + direct * 0.85 + neighborVent);
      }
    }
    updateChambers(dt) {
      const gardens = this.chambers.filter((c) => c.type === "garden");
      const vaults = this.chambers.filter((c) => c.type === "waste");
      const gardenerCount = this.castes.gardeners;
      const guardCount = this.castes.guards;
      const trashCount = this.castes.trash;
      this.moldCheckTimer -= dt;
      if (this.moldCheckTimer <= 0 && gardens.length > 0) {
        this.moldCheckTimer = Math.max(9, 18 - this.elapsedSeconds * 0.025);
        const candidate = [...gardens].sort((a, b) => b.co2 + b.waste - (a.co2 + a.waste))[0];
        if (candidate && candidate.fungus > 8) {
          const risk = candidate.co2 * 0.011 + candidate.waste * 0.012 - guardCount * 0.04;
          if (risk > 0.32 || this.elapsedSeconds > 26 && candidate.mold < 4 && Math.random() < 0.45) {
            const boost = 8 + Math.min(12, candidate.co2 * 0.12);
            const wasClean = candidate.mold < 5;
            candidate.mold = Math.min(100, candidate.mold + boost);
            if (wasClean && this.moldAlertCooldown <= 0) {
              this.moldAlertCooldown = 14;
              this.pushEvent({ type: "sfx", sfx: "mold" });
              this.pushEvent({
                type: "toast",
                message: `Escovopsis mold spotted in ${candidate.name}! Gardeners & Trash Crew responding.`,
                tone: "warn"
              });
            }
          }
        }
      }
      for (const c of this.chambers) {
        if (c.bioGlowTimer > 0) c.bioGlowTimer = Math.max(0, c.bioGlowTimer - dt);
        if (c.type === "brood") {
          const co2Gen = 0.7 + this.getTotalAnts() * 0.045;
          const co2Vent = c.airflow * 2.6;
          c.co2 = Math.max(8, Math.min(100, c.co2 + (co2Gen - co2Vent) * dt));
        } else if (c.type === "garden") {
          const shareGardeners = gardens.length > 0 ? gardenerCount / gardens.length : 0;
          const shareTrash = gardens.length > 0 ? trashCount / gardens.length : 0;
          const co2Gen = 1.05 + c.fungus * 0.032 + shareGardeners * 0.16;
          const co2Vent = c.airflow * 3.15;
          c.co2 = Math.max(8, Math.min(100, c.co2 + (co2Gen - co2Vent) * dt));
          const co2Factor = c.co2 < 52 ? 1 : c.co2 < 75 ? 0.52 : 0.15;
          if (c.compost > 0.5 && shareGardeners > 0 && c.fungus > 0) {
            const workRate = Math.min(2.6, 0.55 + shareGardeners * 0.45) * co2Factor;
            const usedCompost = Math.min(c.compost, workRate * 1.15 * dt);
            c.compost -= usedCompost;
            const growth = usedCompost * 0.92;
            c.fungus = Math.min(100, c.fungus + growth);
            this.biomass += usedCompost * 0.36;
            c.waste = Math.min(100, c.waste + usedCompost * 0.42);
          } else if (c.fungus > 0) {
            const decay = (shareGardeners === 0 ? 0.55 : 0.18) * dt;
            c.fungus = Math.max(0, c.fungus - decay);
          }
          if (c.co2 > 78 && c.fungus > 0) {
            c.fungus = Math.max(0, c.fungus - (c.co2 - 75) * 0.06 * dt);
          }
          if (c.mold > 0.2) {
            const moldSpread = (0.55 + c.co2 * 0.015 + c.waste * 0.014) * dt;
            const antibioticSuppress = shareGardeners * 0.72 * dt;
            const guardSpotBonus = guardCount * 0.08 * dt;
            const trashClean = shareTrash * 0.35 * dt;
            const netMold = moldSpread - (antibioticSuppress + guardSpotBonus + trashClean);
            if (antibioticSuppress > 0.01) {
              c.bioGlowTimer = 0.45;
            }
            const prevMold = c.mold;
            c.mold = Math.max(0, Math.min(100, c.mold + netMold));
            if (prevMold > c.mold) {
              this.moldPurged += (prevMold - c.mold) * 0.25;
            }
            c.fungus = Math.max(0, c.fungus - c.mold * 0.032 * dt);
          }
        } else if (c.type === "waste") {
          const co2Gen = 0.5 + c.waste * 0.025;
          const co2Vent = c.airflow * 2.5;
          c.co2 = Math.max(10, Math.min(100, c.co2 + (co2Gen - co2Vent) * dt));
          const decomp = (0.35 + c.airflow * 0.55) * dt;
          c.waste = Math.max(0, c.waste - decomp);
        }
      }
      if (vaults.length === 0) {
        for (const g of gardens) {
          g.waste = Math.min(100, g.waste + 0.15 * dt);
        }
      }
    }
    updateFlies(dt) {
      this.flySpawnTimer -= dt;
      if (this.flySpawnTimer <= 0 && this.flies.length < 2) {
        this.flySpawnTimer = Math.max(15, 28 - this.elapsedSeconds * 0.04);
        const side = Math.random() < 0.5 ? -1 : 1;
        const fly = {
          id: this.nextFlyId++,
          x: side < 0 ? 60 : WORLD_W - 60,
          y: 85 + Math.random() * 55,
          vx: 0,
          vy: 0,
          hp: 100,
          targetX: ENTRANCE_X + (Math.random() - 0.5) * 320,
          targetY: SURFACE_Y - 34,
          harassTimer: 0
        };
        this.flies.push(fly);
        this.pushEvent({
          type: "toast",
          message: "Parasitic phorid fly hovering above the nest! Guards intercepting.",
          tone: "warn"
        });
      }
      const guardsOnSurface = this.castes.guards;
      for (let i = this.flies.length - 1; i >= 0; i--) {
        const fly = this.flies[i];
        const dx = fly.targetX - fly.x;
        const dy = fly.targetY - fly.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 18) {
          fly.targetX = ENTRANCE_X + (Math.random() - 0.5) * 440;
          fly.targetY = SURFACE_Y - 22 - Math.random() * 48;
        } else {
          const speed = 105;
          fly.vx = dx / dist * speed;
          fly.vy = dy / dist * speed + Math.sin(this.elapsedSeconds * 9 + fly.id) * 18;
          fly.x += fly.vx * dt;
          fly.y += fly.vy * dt;
        }
        if (guardsOnSurface > 0) {
          fly.hp -= (14 + guardsOnSurface * 9.5) * dt;
        } else {
          fly.hp -= 3 * dt;
        }
        fly.harassTimer += dt;
        if (fly.harassTimer >= 5.5) {
          fly.harassTimer = 0;
          if (guardsOnSurface < 2) {
            const gardens = this.chambers.filter((c) => c.type === "garden" && c.fungus > 5);
            if (gardens.length > 0) {
              const g = gardens[Math.floor(Math.random() * gardens.length)];
              g.mold = Math.min(100, g.mold + 6);
            }
          }
        }
        if (fly.hp <= 0) {
          this.fliesSwatted += 1;
          this.pushEvent({ type: "sfx", sfx: "swat" });
          this.pushEvent({ type: "particles", x: fly.x, y: fly.y, color: 16106859, count: 10 });
          this.flies.splice(i, 1);
        }
      }
    }
    updateHatchingAndEndState(dt) {
      const gardens = this.chambers.filter((c) => c.type === "garden");
      const totalFungus = gardens.reduce((acc, c) => acc + c.fungus, 0);
      const brood = this.chambers.find((c) => c.type === "brood");
      if (totalFungus > 15 && this.biomass >= 10) {
        const hatchRate = 0.14 + Math.min(0.45, totalFungus * 22e-4);
        this.hatchTimer += dt * hatchRate;
        if (this.hatchTimer >= 1) {
          this.hatchTimer = 0;
          this.biomass = Math.max(0, this.biomass - 4);
          const nextCaste = this.pickBestCasteForNewAnt();
          this.castes[nextCaste] += 1;
          this.spawnAntAgent(nextCaste);
          this.pushEvent({ type: "sfx", sfx: "hatch" });
          if (brood) {
            this.pushEvent({ type: "particles", x: brood.x, y: brood.y, color: 7271382, count: 8 });
          }
        }
      }
      if (gardens.length === 0 || totalFungus <= 0.1) {
        this.starveTimer += dt;
        if (this.starveTimer >= 2.5) {
          this.screen = "gameover";
          this.lossReason = "All fungus gardens perished from neglect, CO2 buildup, or Escovopsis mold.";
          this.pushEvent({ type: "sfx", sfx: "gameover" });
          return;
        }
      } else {
        this.starveTimer = 0;
      }
      if (!this.endlessMode && this.getTotalAnts() >= TARGET_ANTS && this.getThrivingGardens() >= TARGET_GARDENS) {
        this.screen = "victory";
        this.pushEvent({ type: "sfx", sfx: "victory" });
      }
    }
    pickBestCasteForNewAnt() {
      const total = Math.max(1, this.getTotalAnts());
      const targets = {
        cutters: 0.3,
        guards: 0.15,
        gardeners: 0.35,
        trash: 0.2
      };
      let best = "gardeners";
      let maxDeficit = -999;
      for (const c of ["cutters", "guards", "gardeners", "trash"]) {
        const deficit = targets[c] - this.castes[c] / total;
        if (deficit > maxDeficit) {
          maxDeficit = deficit;
          best = c;
        }
      }
      return best;
    }
    updateAntAgents(dt, applyEconomy) {
      const gardens = this.chambers.filter((c) => c.type === "garden");
      const vaults = this.chambers.filter((c) => c.type === "waste");
      const brood = this.chambers.find((c) => c.type === "brood");
      for (const ant of this.ants) {
        if (ant.bioAuraTimer > 0) ant.bioAuraTimer = Math.max(0, ant.bioAuraTimer - dt);
        if (ant.waypoints.length > 0) {
          const wp = ant.waypoints[0];
          const dx = wp.x - ant.x;
          const dy = wp.y - ant.y;
          const dist = Math.hypot(dx, dy);
          const speed = ant.caste === "guards" ? 112 : ant.cargo !== "none" ? 76 : 94;
          if (dist < 8) {
            ant.x = wp.x;
            ant.y = wp.y;
            ant.waypoints.shift();
          } else {
            ant.vx = dx / dist * speed;
            ant.vy = dy / dist * speed;
            ant.x += ant.vx * dt;
            ant.y += ant.vy * dt;
            if (Math.abs(ant.vx) > 4) {
              ant.facing = ant.vx >= 0 ? 1 : -1;
            }
          }
          continue;
        }
        ant.stateTimer -= dt;
        if (ant.stateTimer > 0) continue;
        if (ant.caste === "cutters") {
          if (ant.state === "to_surface") {
            ant.state = "harvesting";
            ant.stateTimer = 0.9;
            ant.cargo = "leaf";
            if (applyEconomy && Math.random() < 0.25) {
              this.pushEvent({ type: "sfx", sfx: "snip" });
            }
          } else if (ant.state === "harvesting") {
            const target = [...gardens].sort((a, b) => a.compost - b.compost)[0];
            if (target && brood) {
              ant.targetChamberId = target.id;
              ant.state = "to_garden";
              ant.waypoints = [
                { x: ENTRANCE_X, y: SURFACE_Y },
                { x: brood.x, y: brood.y },
                { x: target.x + (Math.random() - 0.5) * 44, y: target.y + 14 }
              ];
            } else {
              ant.stateTimer = 1;
            }
          } else {
            if (applyEconomy && ant.cargo === "leaf" && ant.targetChamberId) {
              const g = gardens.find((c) => c.id === ant.targetChamberId);
              if (g) {
                g.compost = Math.min(100, g.compost + 7.5);
              }
            }
            ant.cargo = "none";
            ant.state = "to_surface";
            const canopyX = CANOPY_POSITIONS[ant.id % CANOPY_POSITIONS.length] + (Math.random() - 0.5) * 50;
            ant.waypoints = [
              ...brood ? [{ x: brood.x, y: brood.y }] : [],
              { x: ENTRANCE_X, y: SURFACE_Y },
              { x: canopyX, y: SURFACE_Y - 4 }
            ];
          }
        } else if (ant.caste === "gardeners") {
          const moldy = gardens.filter((g) => g.mold > 3).sort((a, b) => b.mold - a.mold)[0];
          const target = moldy ?? gardens[ant.id % Math.max(1, gardens.length)];
          if (target) {
            ant.targetChamberId = target.id;
            ant.state = "tending";
            ant.stateTimer = 1.1 + Math.random() * 1.1;
            if (target.mold > 3 || Math.random() < 0.35) {
              ant.bioAuraTimer = 1;
              if (applyEconomy && target.mold > 5 && Math.random() < 0.2) {
                this.pushEvent({ type: "sfx", sfx: "bio" });
              }
            }
            const nearTarget = Math.hypot(ant.x - target.x, ant.y - target.y) < 120;
            ant.waypoints = nearTarget ? [{ x: target.x + (Math.random() - 0.5) * (target.rx * 1.1), y: target.y + (Math.random() - 0.5) * (target.ry * 0.65) }] : [
              ...brood ? [{ x: brood.x, y: brood.y }] : [],
              { x: target.x + (Math.random() - 0.5) * 40, y: target.y + 8 }
            ];
          }
        } else if (ant.caste === "trash") {
          if (ant.state !== "to_waste") {
            const dirty = [...gardens].sort((a, b) => b.waste + b.mold * 1.5 - (a.waste + a.mold * 1.5))[0];
            const vault = [...vaults].sort((a, b) => a.waste - b.waste)[0];
            if (dirty && vault) {
              const atGarden = Math.hypot(ant.x - dirty.x, ant.y - dirty.y) < 110;
              if (!atGarden) {
                ant.targetChamberId = dirty.id;
                ant.state = "to_garden";
                ant.waypoints = [
                  ...brood ? [{ x: brood.x, y: brood.y }] : [],
                  { x: dirty.x + (Math.random() - 0.5) * 40, y: dirty.y + 18 }
                ];
              } else {
                if (applyEconomy) {
                  if (dirty.mold > 4) {
                    dirty.mold = Math.max(0, dirty.mold - 4.5);
                    this.moldPurged += 1;
                    ant.cargo = "mold";
                  } else if (dirty.waste > 3) {
                    dirty.waste = Math.max(0, dirty.waste - 6.5);
                    ant.cargo = "waste";
                  }
                } else {
                  ant.cargo = "waste";
                }
                ant.targetChamberId = vault.id;
                ant.state = "to_waste";
                ant.waypoints = [{ x: vault.x + (Math.random() - 0.5) * 52, y: vault.y + 12 }];
              }
            } else {
              ant.stateTimer = 1.2;
            }
          } else {
            if (applyEconomy && ant.cargo !== "none" && ant.targetChamberId) {
              const v = vaults.find((c) => c.id === ant.targetChamberId);
              if (v) v.waste = Math.min(100, v.waste + 5.5);
            }
            ant.cargo = "none";
            ant.state = "to_garden";
            ant.stateTimer = 0.4;
          }
        } else {
          ant.state = "patrol";
          ant.stateTimer = 0.6 + Math.random() * 0.8;
          const goSurface = Math.random() < 0.68 || this.flies.length > 0;
          if (goSurface) {
            const targetX = this.flies.length > 0 ? Math.max(150, Math.min(WORLD_W - 150, this.flies[0].x)) : ENTRANCE_X + (Math.random() - 0.5) * 460;
            ant.waypoints = [
              ...ant.y > SURFACE_Y + 40 && brood ? [{ x: brood.x, y: brood.y }, { x: ENTRANCE_X, y: SURFACE_Y }] : [],
              { x: targetX, y: SURFACE_Y - 3 }
            ];
          } else if (brood) {
            const g = gardens[Math.floor(Math.random() * gardens.length)];
            ant.waypoints = g ? [{ x: ENTRANCE_X, y: SURFACE_Y }, { x: brood.x, y: brood.y }, { x: g.x, y: g.y }] : [{ x: ENTRANCE_X, y: SURFACE_Y }, { x: brood.x, y: brood.y }];
          }
        }
      }
    }
    addChamberInternal(type, name, x, y, rx, ry) {
      const chamber = {
        id: `ch_${this.nextChamberNum++}`,
        name,
        type,
        x,
        y,
        rx,
        ry,
        fungus: 0,
        compost: 0,
        co2: 20,
        waste: 0,
        mold: 0,
        airflow: 0.4,
        hasShaft: false,
        bioGlowTimer: 0
      };
      this.chambers.push(chamber);
      return chamber;
    }
    addTunnel(fromId, toId, x1, y1, x2, y2) {
      this.tunnels.push({
        id: `tun_${this.tunnels.length + 1}`,
        fromId,
        toId,
        x1,
        y1,
        x2,
        y2
      });
    }
    spawnAntAgent(caste) {
      const brood = this.chambers.find((c) => c.type === "brood");
      const startX = (brood?.x ?? ENTRANCE_X) + (Math.random() - 0.5) * 40;
      const startY = (brood?.y ?? 350) + (Math.random() - 0.5) * 20;
      const agent = {
        id: this.nextAntId++,
        caste,
        x: startX,
        y: startY,
        vx: 0,
        vy: 0,
        facing: Math.random() < 0.5 ? 1 : -1,
        cargo: "none",
        targetChamberId: null,
        state: caste === "cutters" ? "to_surface" : caste === "guards" ? "patrol" : "to_garden",
        stateTimer: Math.random() * 0.4,
        waypoints: [],
        bioAuraTimer: 0
      };
      this.ants.push(agent);
    }
    reassignOneAgent(from, to) {
      const agent = this.ants.find((a) => a.caste === from);
      if (!agent) return;
      agent.caste = to;
      agent.cargo = "none";
      agent.waypoints = [];
      agent.stateTimer = 0;
      agent.state = to === "cutters" ? "to_surface" : to === "guards" ? "patrol" : "to_garden";
    }
    pushEvent(ev) {
      this.events.push(ev);
    }
    drainEvents() {
      if (this.events.length === 0) return [];
      const out = this.events;
      this.events = [];
      return out;
    }
  };

  // src/scenes/NestScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var NestScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    ui;
    soilTile;
    skyGraphics;
    archGraphics;
    fxGraphics;
    previewGraphics;
    queenSprite;
    canopySprites = [];
    chamberVisuals = /* @__PURE__ */ new Map();
    antSprites = /* @__PURE__ */ new Map();
    flySprites = /* @__PURE__ */ new Map();
    burstParticles = [];
    airMotes = [];
    isDraggingPan = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartScrollX = 0;
    camStartScrollY = 0;
    pointerMovedDist = 0;
    hoverWorldX = WORLD_W / 2;
    hoverWorldY = WORLD_H / 2;
    isPointerOverCanvas = false;
    uiSyncAccum = 0;
    animTime = 0;
    resizeHandler;
    constructor() {
      super({ key: "NestScene" });
    }
    init(data) {
      if (data?.sim) this.sim = data.sim;
      if (data?.audio) this.audio = data.audio;
      if (data?.ui) this.ui = data.ui;
    }
    preload() {
      this.load.image("soil_tile", "assets/backgrounds/soil_tile.png");
      this.load.image("ant_worker", "assets/sprites/ant_worker.png");
      this.load.image("ant_queen", "assets/sprites/ant_queen.png");
      this.load.image("fungus_garden", "assets/sprites/fungus_garden.png");
      this.load.image("mold_patch", "assets/sprites/mold_patch.png");
      this.load.image("phorid_fly", "assets/sprites/phorid_fly.png");
      this.load.image("leaf_canopy", "assets/sprites/leaf_canopy.png");
    }
    create() {
      this.chamberVisuals.clear();
      this.antSprites.clear();
      this.flySprites.clear();
      this.canopySprites = [];
      this.burstParticles = [];
      this.airMotes = [];
      this.isDraggingPan = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.camStartScrollX = 0;
      this.camStartScrollY = 0;
      this.pointerMovedDist = 0;
      this.hoverWorldX = WORLD_W / 2;
      this.hoverWorldY = WORLD_H / 2;
      this.isPointerOverCanvas = false;
      this.uiSyncAccum = 0;
      this.animTime = 0;
      this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
      this.cameras.main.setBackgroundColor("#f4e2c7");
      this.skyGraphics = this.add.graphics().setDepth(0);
      this.drawSkyAndStrataBackdrop();
      this.soilTile = this.add.tileSprite(0, SURFACE_Y, WORLD_W, WORLD_H - SURFACE_Y, "soil_tile").setOrigin(0, 0).setDepth(1).setAlpha(0.92);
      const strataOverlay = this.add.graphics().setDepth(2);
      strataOverlay.fillStyle(14056530, 0.14);
      strataOverlay.fillRect(0, SURFACE_Y, WORLD_W, 130);
      strataOverlay.fillStyle(10246711, 0.16);
      strataOverlay.fillRect(0, SURFACE_Y + 130, WORLD_W, 290);
      strataOverlay.fillStyle(3809560, 0.34);
      strataOverlay.fillRect(0, SURFACE_Y + 420, WORLD_W, WORLD_H - SURFACE_Y - 420);
      strataOverlay.lineStyle(2, 16245699, 0.16);
      strataOverlay.lineBetween(40, 610, WORLD_W - 40, 610);
      const surfaceGraphics = this.add.graphics().setDepth(3);
      surfaceGraphics.fillStyle(8041592, 1);
      surfaceGraphics.fillRect(0, SURFACE_Y - 10, WORLD_W, 18);
      surfaceGraphics.fillStyle(10014348, 1);
      surfaceGraphics.fillRect(0, SURFACE_Y - 12, WORLD_W, 7);
      surfaceGraphics.fillStyle(12940364, 1);
      surfaceGraphics.fillEllipse(ENTRANCE_X, SURFACE_Y + 2, 120, 44);
      surfaceGraphics.fillStyle(14652519, 1);
      surfaceGraphics.fillEllipse(ENTRANCE_X, SURFACE_Y - 4, 88, 26);
      for (const cx of CANOPY_POSITIONS) {
        const plant = this.add.image(cx, SURFACE_Y - 4, "leaf_canopy").setOrigin(0.5, 0.96).setScale(0.36).setDepth(4);
        this.canopySprites.push(plant);
      }
      this.archGraphics = this.add.graphics().setDepth(5);
      const brood = this.sim.chambers.find((c) => c.type === "brood");
      this.queenSprite = this.add.image(brood?.x ?? ENTRANCE_X, (brood?.y ?? 348) + 8, "ant_queen").setOrigin(0.5, 0.65).setScale(0.22).setDepth(12);
      this.fxGraphics = this.add.graphics().setDepth(22);
      this.previewGraphics = this.add.graphics().setDepth(25);
      this.syncChamberVisuals();
      this.syncAirMotes();
      this.fitCameraToViewport(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.fitCameraToViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.bindInput();
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
    }
    drawSkyAndStrataBackdrop() {
      const g = this.skyGraphics;
      g.clear();
      g.fillStyle(16378836, 1);
      g.fillRect(0, 0, WORLD_W, SURFACE_Y);
      g.fillStyle(16507070, 0.7);
      g.fillRect(0, 95, WORLD_W, SURFACE_Y - 95);
      g.fillStyle(16774620, 0.85);
      g.fillCircle(190, 74, 48);
      g.fillStyle(16775920, 0.45);
      g.fillCircle(190, 74, 74);
      g.fillStyle(13426872, 0.65);
      g.fillEllipse(340, SURFACE_Y + 6, 460, 90);
      g.fillEllipse(1060, SURFACE_Y + 10, 520, 105);
      g.fillStyle(11653020, 0.72);
      g.fillEllipse(720, SURFACE_Y + 8, 420, 72);
    }
    fitCameraToViewport(vw, vh) {
      if (!this.cameras?.main || vw <= 0 || vh <= 0) return;
      const cam = this.cameras.main;
      const zoomX = vw / WORLD_W;
      const zoomY = vh / WORLD_H;
      const baseZoom = Math.max(zoomX, Math.min(zoomX, zoomY) * 1.04);
      const clampedZoom = import_phaser.default.Math.Clamp(baseZoom, 0.48, 1.35);
      cam.setZoom(clampedZoom);
      cam.centerOn(WORLD_W / 2, WORLD_H / 2 + 12);
    }
    bindInput() {
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        this.isPointerOverCanvas = true;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.hoverWorldX = worldPt.x;
        this.hoverWorldY = worldPt.y;
        this.isDraggingPan = true;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartScrollX = this.cameras.main.scrollX;
        this.camStartScrollY = this.cameras.main.scrollY;
        this.pointerMovedDist = 0;
      });
      this.input.on("pointermove", (pointer) => {
        this.isPointerOverCanvas = true;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.hoverWorldX = worldPt.x;
        this.hoverWorldY = worldPt.y;
        if (this.isDraggingPan && pointer.isDown) {
          const dx = pointer.x - this.dragStartX;
          const dy = pointer.y - this.dragStartY;
          this.pointerMovedDist = Math.max(this.pointerMovedDist, Math.hypot(dx, dy));
          if (this.pointerMovedDist > 8) {
            const z = this.cameras.main.zoom;
            this.cameras.main.scrollX = this.camStartScrollX - dx / z;
            this.cameras.main.scrollY = this.camStartScrollY - dy / z;
          }
        }
      });
      this.input.on("pointerup", (pointer) => {
        const wasTap = this.pointerMovedDist <= 10;
        this.isDraggingPan = false;
        if (!wasTap || this.sim.screen !== "playing") return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.handleWorldTap(worldPt.x, worldPt.y);
      });
      this.input.on("wheel", (_pointer, _gos, _dx, dy) => {
        const cam = this.cameras.main;
        const nextZoom = import_phaser.default.Math.Clamp(cam.zoom - dy * 8e-4, 0.52, 1.55);
        cam.setZoom(nextZoom);
      });
    }
    handleWorldTap(wx, wy) {
      const tool = this.sim.toolMode;
      if (tool === "inspect") {
        const chamber = this.sim.findChamberAt(wx, wy, 20);
        this.sim.selectedChamberId = chamber ? chamber.id : null;
        if (chamber) {
          this.audio.playSfx("click");
        }
        this.ui.sync(this.sim, this.audio.isMuted());
        return;
      }
      if (tool === "shaft") {
        const ok = this.sim.digAirShaftAt(wx, wy);
        if (ok) {
          this.syncAirMotes();
          this.sim.toolMode = "inspect";
        }
        this.ui.sync(this.sim, this.audio.isMuted());
        return;
      }
      if (tool === "garden" || tool === "waste") {
        const ok = this.sim.digChamber(tool, wx, wy);
        if (ok) {
          this.syncChamberVisuals();
          this.sim.toolMode = "inspect";
        }
        this.ui.sync(this.sim, this.audio.isMuted());
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.animTime += dt;
      this.sim.step(dt);
      this.processSimEvents();
      this.syncChamberVisuals();
      this.syncAirMotes();
      this.syncAntSprites();
      this.syncFlySprites();
      for (let i = 0; i < this.canopySprites.length; i++) {
        this.canopySprites[i].rotation = Math.sin(this.animTime * 1.4 + i * 1.3) * 0.035;
      }
      if (this.queenSprite) {
        const pulse = 1 + Math.sin(this.animTime * 2.2) * 0.025;
        this.queenSprite.setScale(0.22 * pulse, 0.22 / pulse);
      }
      this.renderArchitecture();
      this.renderFxAndParticles(dt);
      this.renderDigPreview();
      this.uiSyncAccum += dt;
      if (this.uiSyncAccum >= 0.1) {
        this.uiSyncAccum = 0;
        this.ui.sync(this.sim, this.audio.isMuted());
      }
    }
    processSimEvents() {
      const events = this.sim.drainEvents();
      for (const ev of events) {
        if (ev.type === "sfx" && ev.sfx) {
          this.audio.playSfx(ev.sfx);
        } else if (ev.type === "toast" && ev.message) {
          this.ui.showToast(ev.message, ev.tone ?? "info");
        } else if (ev.type === "particles" && ev.x !== void 0 && ev.y !== void 0) {
          const count = ev.count ?? 10;
          const color = ev.color ?? 7271382;
          for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 28 + Math.random() * 68;
            this.burstParticles.push({
              x: ev.x,
              y: ev.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 20,
              life: 0.45 + Math.random() * 0.4,
              maxLife: 0.85,
              color,
              size: 2.5 + Math.random() * 3.5
            });
          }
        }
      }
    }
    syncChamberVisuals() {
      const activeIds = new Set(this.sim.chambers.map((c) => c.id));
      for (const [id, vis] of this.chamberVisuals.entries()) {
        if (!activeIds.has(id)) {
          vis.fungusSprite?.destroy();
          vis.moldSprite?.destroy();
          vis.glowCircle?.destroy();
          vis.labelText.destroy();
          this.chamberVisuals.delete(id);
        }
      }
      for (const c of this.sim.chambers) {
        let vis = this.chamberVisuals.get(c.id);
        if (!vis) {
          const labelText = this.add.text(c.x, c.y - c.ry - 14, c.name, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "13px",
            color: "#fdf6e9",
            stroke: "#2a1a14",
            strokeThickness: 3
          }).setOrigin(0.5, 1).setDepth(20);
          vis = { labelText };
          if (c.type === "garden") {
            vis.glowCircle = this.add.circle(c.x, c.y + 4, c.rx * 0.85, 5436883, 0.16).setDepth(8);
            vis.fungusSprite = this.add.image(c.x, c.y + c.ry * 0.68, "fungus_garden").setOrigin(0.5, 0.94).setDepth(10);
            vis.moldSprite = this.add.image(c.x + 14, c.y + c.ry * 0.56, "mold_patch").setOrigin(0.5, 0.85).setDepth(11).setVisible(false);
          }
          this.chamberVisuals.set(c.id, vis);
        }
        if (c.type === "garden" && vis.fungusSprite && vis.moldSprite && vis.glowCircle) {
          const healthNorm = import_phaser.default.Math.Clamp(c.fungus / 100, 0, 1);
          const pulse = 1 + Math.sin(this.animTime * 2.6 + c.x * 0.01) * 0.03;
          vis.fungusSprite.setVisible(healthNorm > 0.02);
          vis.fungusSprite.setScale((0.14 + healthNorm * 0.25) * pulse);
          vis.fungusSprite.setAlpha(0.55 + healthNorm * 0.45);
          const glowAlpha = (0.06 + healthNorm * 0.22) * (0.9 + Math.sin(this.animTime * 2.6) * 0.12);
          vis.glowCircle.setFillStyle(c.bioGlowTimer > 0 ? 11204607 : 5436883, glowAlpha);
          vis.glowCircle.setScale((0.6 + healthNorm * 0.55) * pulse);
          const moldNorm = import_phaser.default.Math.Clamp(c.mold / 100, 0, 1);
          vis.moldSprite.setVisible(moldNorm > 0.025);
          vis.moldSprite.setScale(0.11 + moldNorm * 0.34);
          vis.moldSprite.setAlpha(0.7 + moldNorm * 0.3);
        }
      }
    }
    syncAirMotes() {
      const shaftIds = new Set(this.sim.shafts.map((s) => s.id));
      this.airMotes = this.airMotes.filter((m) => shaftIds.has(m.shaftId));
      for (const s of this.sim.shafts) {
        const existing = this.airMotes.filter((m) => m.shaftId === s.id).length;
        for (let i = existing; i < 6; i++) {
          this.airMotes.push({
            shaftId: s.id,
            t: Math.random(),
            speed: 0.32 + Math.random() * 0.24,
            offsetX: (Math.random() - 0.5) * 10
          });
        }
      }
    }
    syncAntSprites() {
      const activeIds = new Set(this.sim.ants.map((a) => a.id));
      for (const [id, sp] of this.antSprites.entries()) {
        if (!activeIds.has(id)) {
          sp.destroy();
          this.antSprites.delete(id);
        }
      }
      for (const ant of this.sim.ants) {
        let sp = this.antSprites.get(ant.id);
        if (!sp) {
          sp = this.add.image(ant.x, ant.y, "ant_worker").setOrigin(0.5, 0.75).setDepth(15);
          this.antSprites.set(ant.id, sp);
        }
        this.updateAntSpriteVisual(sp, ant);
      }
    }
    updateAntSpriteVisual(sp, ant) {
      const bob = Math.sin(this.animTime * 14 + ant.id) * 1.2;
      sp.setPosition(ant.x, ant.y + bob);
      sp.setFlipX(ant.facing < 0);
      const scale = ant.caste === "guards" ? 0.105 : ant.caste === "cutters" ? 0.12 : 0.11;
      sp.setScale(scale);
      if (ant.caste === "gardeners" && ant.bioAuraTimer > 0) {
        sp.setTint(11993075);
      } else if (ant.caste === "guards") {
        sp.setTint(16768926);
      } else if (ant.caste === "trash") {
        sp.setTint(14202016);
      } else {
        sp.clearTint();
      }
    }
    syncFlySprites() {
      const activeIds = new Set(this.sim.flies.map((f) => f.id));
      for (const [id, sp] of this.flySprites.entries()) {
        if (!activeIds.has(id)) {
          sp.destroy();
          this.flySprites.delete(id);
        }
      }
      for (const fly of this.sim.flies) {
        let sp = this.flySprites.get(fly.id);
        if (!sp) {
          sp = this.add.image(fly.x, fly.y, "phorid_fly").setOrigin(0.5, 0.5).setScale(0.14).setDepth(18);
          this.flySprites.set(fly.id, sp);
        }
        this.updateFlyVisual(sp, fly);
      }
    }
    updateFlyVisual(sp, fly) {
      sp.setPosition(fly.x, fly.y);
      sp.setFlipX(fly.vx < 0);
      sp.setRotation(Math.sin(this.animTime * 36 + fly.id) * 0.08);
    }
    renderArchitecture() {
      const g = this.archGraphics;
      g.clear();
      for (const t of this.sim.tunnels) {
        g.lineStyle(26, 8079152, 0.95);
        g.lineBetween(t.x1, t.y1, t.x2, t.y2);
        g.lineStyle(18, 15257520, 0.95);
        g.lineBetween(t.x1, t.y1, t.x2, t.y2);
      }
      for (const s of this.sim.shafts) {
        g.lineStyle(22, 7094832, 0.95);
        g.lineBetween(s.x1, s.y1, s.x2, s.y2);
        g.lineStyle(14, 13363941, 0.92);
        g.lineBetween(s.x1, s.y1, s.x2, s.y2);
        g.fillStyle(12940364, 1);
        g.fillRoundedRect(s.x2 - 16, SURFACE_Y - 18, 32, 22, 6);
        g.fillStyle(11465448, 0.9);
        g.fillRoundedRect(s.x2 - 9, SURFACE_Y - 20, 18, 8, 3);
      }
      for (const c of this.sim.chambers) {
        const isSelected = this.sim.selectedChamberId === c.id;
        const borderColor = isSelected ? 7271382 : 8013359;
        const borderWidth = isSelected ? 6 : 5;
        let fill = 16049096;
        if (c.type === "brood") fill = 16312002;
        else if (c.type === "garden") fill = 14478562;
        else if (c.type === "waste") fill = 14205880;
        g.fillStyle(borderColor, 1);
        g.fillRoundedRect(c.x - c.rx - borderWidth, c.y - c.ry - borderWidth, (c.rx + borderWidth) * 2, (c.ry + borderWidth) * 2, 34);
        g.fillStyle(fill, 0.96);
        g.fillRoundedRect(c.x - c.rx, c.y - c.ry, c.rx * 2, c.ry * 2, 30);
        g.fillStyle(9328958, 0.25);
        g.fillRoundedRect(c.x - c.rx + 12, c.y + c.ry - 16, (c.rx - 12) * 2, 12, 6);
        if (c.co2 > 48) {
          const haze = import_phaser.default.Math.Clamp((c.co2 - 48) / 52, 0, 1) * 0.34;
          g.fillStyle(14248771, haze);
          g.fillRoundedRect(c.x - c.rx, c.y - c.ry, c.rx * 2, c.ry * 2, 30);
        }
        if (c.type === "brood") {
          g.fillStyle(16775398, 0.92);
          for (let i = 0; i < 6; i++) {
            const lx = c.x - 44 + i * 16;
            const ly = c.y + c.ry - 18 + i % 2 * 4;
            g.fillEllipse(lx, ly, 12, 7);
          }
        }
        if (c.type === "waste" && c.waste > 3) {
          const pileH = 8 + c.waste / 100 * (c.ry * 0.9);
          g.fillStyle(8149578, 0.85);
          g.fillEllipse(c.x, c.y + c.ry - 10, c.rx * 1.45, pileH);
          g.fillStyle(10181262, 0.38);
          g.fillEllipse(c.x + 12, c.y + c.ry - 12, c.rx * 0.75, pileH * 0.55);
        }
      }
    }
    renderFxAndParticles(dt) {
      const g = this.fxGraphics;
      g.clear();
      for (const m of this.airMotes) {
        const s = this.sim.shafts.find((sh) => sh.id === m.shaftId);
        if (!s) continue;
        m.t = (m.t + m.speed * dt) % 1;
        const x = import_phaser.default.Math.Linear(s.x1, s.x2, m.t) + Math.sin(this.animTime * 4 + m.t * 8) * 3 + m.offsetX * 0.3;
        const y = import_phaser.default.Math.Linear(s.y1, s.y2 - 26, m.t);
        const alpha = Math.sin(m.t * Math.PI) * 0.8;
        g.fillStyle(8978416, alpha);
        g.fillCircle(x, y, 3.2);
        g.lineStyle(2, 13959160, alpha * 0.65);
        g.lineBetween(x, y, x, y + 12);
      }
      for (const ant of this.sim.ants) {
        if (ant.cargo === "leaf") {
          g.fillStyle(6928492, 1);
          g.fillEllipse(ant.x + ant.facing * 7, ant.y - 10, 12, 7);
        } else if (ant.cargo === "waste") {
          g.fillStyle(8280644, 1);
          g.fillCircle(ant.x + ant.facing * 6, ant.y - 8, 4.5);
        } else if (ant.cargo === "mold") {
          g.fillStyle(14245088, 1);
          g.fillCircle(ant.x + ant.facing * 6, ant.y - 8, 5);
        }
        if (ant.caste === "gardeners" && ant.bioAuraTimer > 0) {
          g.fillStyle(10287359, 0.35);
          g.fillCircle(ant.x, ant.y - 4, 11);
        }
      }
      for (const c of this.sim.chambers) {
        const barW = 84;
        const barX = c.x - barW / 2;
        const barY = c.y + c.ry + 8;
        if (c.type === "garden") {
          g.fillStyle(2299409, 0.78);
          g.fillRoundedRect(barX - 2, barY - 2, barW + 4, 15, 5);
          g.fillStyle(7271382, 0.95);
          g.fillRoundedRect(barX, barY, barW * import_phaser.default.Math.Clamp(c.fungus / 100, 0, 1), 5, 2);
          const co2Color = c.co2 >= 65 ? 15885412 : c.co2 >= 45 ? 15710300 : 9159818;
          g.fillStyle(co2Color, 0.95);
          g.fillRoundedRect(barX, barY + 6, barW * import_phaser.default.Math.Clamp(c.co2 / 100, 0, 1), 5, 2);
        } else if (c.type === "waste") {
          g.fillStyle(2299409, 0.78);
          g.fillRoundedRect(barX - 2, barY - 2, barW + 4, 9, 4);
          g.fillStyle(14063468, 0.95);
          g.fillRoundedRect(barX, barY, barW * import_phaser.default.Math.Clamp(c.waste / 100, 0, 1), 5, 2);
        }
      }
      for (let i = this.burstParticles.length - 1; i >= 0; i--) {
        const p = this.burstParticles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.burstParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 90 * dt;
        const alpha = import_phaser.default.Math.Clamp(p.life / p.maxLife, 0, 1);
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.size * alpha);
      }
    }
    renderDigPreview() {
      const g = this.previewGraphics;
      g.clear();
      if (this.sim.screen !== "playing" || !this.isPointerOverCanvas) return;
      const tool = this.sim.toolMode;
      if (tool === "inspect") return;
      const x = this.hoverWorldX;
      const y = this.hoverWorldY;
      if (tool === "garden" || tool === "waste") {
        const check = this.sim.canDigChamber(tool, x, y);
        const color = check.ok ? 7271382 : 15885412;
        const rx = tool === "garden" ? 88 : 90;
        const ry = tool === "garden" ? 58 : 52;
        g.lineStyle(3, color, 0.9);
        g.strokeRoundedRect(x - rx, y - ry, rx * 2, ry * 2, 30);
        g.fillStyle(color, 0.16);
        g.fillRoundedRect(x - rx, y - ry, rx * 2, ry * 2, 30);
      } else if (tool === "shaft") {
        const chamber = this.sim.findChamberAt(x, y, 26) ?? [...this.sim.chambers].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
        if (!chamber) return;
        const canAfford = this.sim.biomass >= 12;
        const color = canAfford ? 7271382 : 15885412;
        g.lineStyle(12, color, 0.38);
        g.lineBetween(chamber.x, chamber.y - chamber.ry * 0.75, Math.max(90, Math.min(WORLD_W - 90, x)), SURFACE_Y);
        g.lineStyle(3, color, 0.95);
        g.strokeCircle(chamber.x, chamber.y, 18);
      }
    }
  };

  // src/ui.ts
  var NestUi = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
    }
    callbacks;
    topBar = document.getElementById("top-bar");
    bottomDock = document.getElementById("bottom-dock");
    titleModal = document.getElementById("title-modal");
    endModal = document.getElementById("end-modal");
    inspectorCard = document.getElementById("inspector-card");
    toastArea = document.getElementById("toast-area");
    hudAnts = document.getElementById("hud-ants");
    hudGardens = document.getElementById("hud-gardens");
    hudBiomass = document.getElementById("hud-biomass");
    hudCo2 = document.getElementById("hud-co2");
    hudMold = document.getElementById("hud-mold");
    cntCutters = document.getElementById("cnt-cutters");
    cntGuards = document.getElementById("cnt-guards");
    cntGardeners = document.getElementById("cnt-gardeners");
    cntTrash = document.getElementById("cnt-trash");
    btnSpeed = document.getElementById("btn-speed");
    btnMute = document.getElementById("btn-mute");
    btnStart = document.getElementById("btn-start");
    btnRetry = document.getElementById("btn-retry");
    btnContinue = document.getElementById("btn-continue");
    inspName = document.getElementById("insp-name");
    inspBody = document.getElementById("insp-body");
    inspClose = document.getElementById("insp-close");
    inspDigShaft = document.getElementById("insp-dig-shaft");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endSubtitle = document.getElementById("end-subtitle");
    endAnts = document.getElementById("end-ants");
    endGardens = document.getElementById("end-gardens");
    endShafts = document.getElementById("end-shafts");
    endScore = document.getElementById("end-score");
    toolButtons = [];
    lastScreen = "";
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.btnRetry.addEventListener("click", () => this.callbacks.onRetry());
      this.btnContinue.addEventListener("click", () => this.callbacks.onContinueEndless());
      this.btnSpeed.addEventListener("click", () => this.callbacks.onToggleSpeed());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      this.inspClose.addEventListener("click", () => this.callbacks.onCloseInspector());
      this.inspDigShaft.addEventListener("click", () => this.callbacks.onDigShaftForSelected());
      document.querySelectorAll(".step-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const caste = btn.dataset.caste;
          const delta = Number(btn.dataset.delta);
          if (caste && Number.isFinite(delta)) {
            this.callbacks.onAllocateCaste(caste, delta);
          }
        });
      });
      this.toolButtons = Array.from(document.querySelectorAll(".tool-btn"));
      for (const btn of this.toolButtons) {
        btn.addEventListener("click", () => {
          const tool = btn.dataset.tool;
          if (tool) this.callbacks.onSelectTool(tool);
        });
      }
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "Muted" : "Sound On";
      this.btnMute.classList.toggle("active", !muted);
    }
    showToast(message, tone = "info") {
      while (this.toastArea.children.length >= 2) {
        this.toastArea.removeChild(this.toastArea.firstChild);
      }
      const el = document.createElement("div");
      el.className = `toast-pill ${tone === "warn" ? "warn" : tone === "good" ? "good" : ""}`;
      el.textContent = message;
      this.toastArea.appendChild(el);
      window.setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 3600);
    }
    sync(sim, muted) {
      const snap = sim.getSnapshot();
      if (snap.screen !== this.lastScreen) {
        this.lastScreen = snap.screen;
        const isTitle = snap.screen === "title";
        const isPlaying = snap.screen === "playing";
        const isEnd = snap.screen === "victory" || snap.screen === "gameover";
        this.titleModal.classList.toggle("hidden", !isTitle);
        this.topBar.classList.toggle("hidden", isTitle);
        this.bottomDock.classList.toggle("hidden", !isPlaying);
        this.endModal.classList.toggle("hidden", !isEnd);
        if (isEnd) {
          const won = snap.screen === "victory";
          this.endKicker.textContent = won ? "50-Million-Year Triumph" : "Colony Collapsed";
          this.endTitle.textContent = won ? "Thriving Supercolony!" : "The Gardens Faded";
          this.endSubtitle.textContent = won ? "Your leafcutter colony reached 50 workers and 3 flourishing bioluminescent fungus gardens with balanced airflow and mold defense." : snap.lossReason || "Keep CO2 low with convection Air Shafts and balance Gardeners & Trash Crew to suppress Escovopsis mold.";
          this.endAnts.textContent = String(snap.totalAnts);
          this.endGardens.textContent = String(snap.thrivingGardens);
          this.endShafts.textContent = String(snap.shaftsDug);
          this.endScore.textContent = String(snap.score);
          this.btnContinue.classList.toggle("hidden", !won);
        }
      }
      this.hudAnts.textContent = `${snap.totalAnts} / ${snap.targetAnts}`;
      this.hudGardens.textContent = `${snap.thrivingGardens} / ${snap.targetGardens}`;
      this.hudBiomass.textContent = String(snap.biomass);
      this.hudCo2.textContent = `${snap.avgCo2}%`;
      this.hudCo2.className = `stat-value ${snap.avgCo2 >= 65 ? "danger" : snap.avgCo2 >= 45 ? "ochre" : "sage"}`;
      this.hudMold.textContent = `${snap.maxMold}%`;
      this.hudMold.className = `stat-value ${snap.maxMold >= 25 ? "danger" : snap.maxMold > 0 ? "mold" : "sage"}`;
      this.cntCutters.textContent = String(snap.castes.cutters);
      this.cntGuards.textContent = String(snap.castes.guards);
      this.cntGardeners.textContent = String(snap.castes.gardeners);
      this.cntTrash.textContent = String(snap.castes.trash);
      this.btnSpeed.textContent = `${snap.simSpeed}x`;
      this.btnSpeed.classList.toggle("active", snap.simSpeed === 2);
      this.setMutedLabel(muted);
      for (const btn of this.toolButtons) {
        btn.classList.toggle("active", btn.dataset.tool === snap.toolMode);
      }
      const selected = snap.selectedChamberId ? sim.chambers.find((c) => c.id === snap.selectedChamberId) ?? null : null;
      if (selected && snap.screen === "playing") {
        this.inspectorCard.classList.remove("hidden");
        this.renderInspector(selected);
      } else {
        this.inspectorCard.classList.add("hidden");
      }
    }
    renderInspector(c) {
      this.inspName.textContent = c.name;
      const rows = [];
      const meter = (label, val, color) => {
        const pct = Math.max(0, Math.min(100, Math.round(val)));
        return `
        <div class="insp-row"><span>${label}</span><span>${pct}%</span></div>
        <div class="meter-track"><div class="meter-fill" style="width:${pct}%;background:${color}"></div></div>
      `;
      };
      if (c.type === "garden") {
        rows.push(meter("Fungus Crop", c.fungus, "#6ef3d6"));
        rows.push(meter("Leaf Compost", c.compost, "#8bc48a"));
        rows.push(meter("CO2 Level", c.co2, c.co2 > 60 ? "#f26464" : "#efb85c"));
        rows.push(meter("Spent Waste", c.waste, "#d6976c"));
        rows.push(meter("Escovopsis Mold", c.mold, "#d95ce0"));
      } else if (c.type === "brood") {
        rows.push(meter("CO2 Level", c.co2, c.co2 > 60 ? "#f26464" : "#efb85c"));
        rows.push(meter("Airflow Vent", Math.min(100, c.airflow * 60), "#7be3ff"));
      } else {
        rows.push(meter("Waste Fill", c.waste, "#d6976c"));
        rows.push(meter("CO2 Level", c.co2, c.co2 > 60 ? "#f26464" : "#efb85c"));
      }
      this.inspBody.innerHTML = rows.join("");
      this.inspDigShaft.classList.toggle("hidden", c.hasShaft && c.airflow > 1.2);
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
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new ColonySimulation();
    const audio = new NestAudio();
    void audio.init();
    const savedHigh = await loadState("fungal_nest_high_score", 0);
    if (Number.isFinite(savedHigh) && savedHigh > 0) {
      sim.highScore = savedHigh;
    }
    const ui = new NestUi({
      onStart: () => {
        audio.unlockAndStartBgm();
        audio.playSfx("click");
        sim.start();
        ui.sync(sim, audio.isMuted());
      },
      onRetry: () => {
        audio.unlockAndStartBgm();
        audio.playSfx("click");
        sim.reset("playing");
        ui.sync(sim, audio.isMuted());
      },
      onContinueEndless: () => {
        audio.playSfx("click");
        sim.endlessMode = true;
        sim.screen = "playing";
        ui.showToast("Endless Supercolony mode active! Expand freely.", "good");
        ui.sync(sim, audio.isMuted());
      },
      onAllocateCaste: (caste, delta) => {
        audio.unlockAndStartBgm();
        sim.allocateCaste(caste, delta);
        ui.sync(sim, audio.isMuted());
      },
      onSelectTool: (tool) => {
        audio.unlockAndStartBgm();
        audio.playSfx("click");
        sim.toolMode = tool;
        ui.sync(sim, audio.isMuted());
      },
      onToggleSpeed: () => {
        audio.playSfx("click");
        sim.simSpeed = sim.simSpeed === 1 ? 2 : 1;
        ui.sync(sim, audio.isMuted());
      },
      onToggleMute: () => {
        const muted = audio.toggleMute();
        ui.setMutedLabel(muted);
      },
      onCloseInspector: () => {
        sim.selectedChamberId = null;
        ui.sync(sim, audio.isMuted());
      },
      onDigShaftForSelected: () => {
        if (sim.selectedChamberId) {
          sim.digAirShaftForChamber(sim.selectedChamberId);
          ui.sync(sim, audio.isMuted());
        }
      }
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        audio.unlockAndStartBgm();
        sim.start();
        ui.sync(sim, audio.isMuted());
        return;
      }
      if (sim.screen !== "playing") return;
      if (e.key === "1") sim.toolMode = "inspect";
      else if (e.key === "2") sim.toolMode = "shaft";
      else if (e.key === "3") sim.toolMode = "garden";
      else if (e.key === "4") sim.toolMode = "waste";
      else if (e.key === "Escape") {
        sim.toolMode = "inspect";
        sim.selectedChamberId = null;
      } else if (e.key.toLowerCase() === "m") {
        audio.toggleMute();
      }
      ui.sync(sim, audio.isMuted());
    });
    const nestScene = new NestScene();
    nestScene.sim = sim;
    nestScene.audio = audio;
    nestScene.ui = ui;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#f4e2c7",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [nestScene],
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      }
    });
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    registerAutoSave(
      () => {
        const score = sim.getScore();
        if (score > sim.highScore) sim.highScore = score;
        return { fungal_nest_high_score: sim.highScore };
      },
      { intervalMs: 12e3 }
    );
    let paused = false;
    const buildStateProxy = () => {
      const snap = sim.getSnapshot();
      const brood = sim.chambers.find((c) => c.type === "brood");
      return {
        screen: snap.screen,
        score: snap.score,
        lives: sim.chambers.filter((c) => c.type === "garden" && c.fungus > 0).length,
        player: { x: brood?.x ?? 700, y: brood?.y ?? 348 },
        ants: snap.totalAnts,
        biomass: snap.biomass,
        avgCo2: snap.avgCo2,
        maxMold: snap.maxMold,
        thrivingGardens: snap.thrivingGardens,
        chambers: sim.chambers.length,
        shafts: sim.shafts.length,
        castes: snap.castes
      };
    };
    window.game = {
      get state() {
        return buildStateProxy();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        ui.sync(sim, audio.isMuted());
        if (sim.getScore() > sim.highScore) {
          sim.highScore = sim.getScore();
          void saveState("fungal_nest_high_score", sim.highScore);
        }
      },
      pause() {
        paused = true;
        game.loop.sleep();
      },
      resume() {
        if (!paused) return;
        paused = false;
        game.loop.wake();
      },
      start() {
        sim.start();
        ui.sync(sim, audio.isMuted());
      },
      allocateCaste(caste, delta) {
        const ok = sim.allocateCaste(caste, delta);
        ui.sync(sim, audio.isMuted());
        return ok;
      },
      digAirShaft(chamberId) {
        const targetId = chamberId ?? sim.chambers.find((c) => c.type === "garden" && !c.hasShaft)?.id ?? sim.chambers[0]?.id;
        if (!targetId) return false;
        const ok = sim.digAirShaftForChamber(targetId);
        ui.sync(sim, audio.isMuted());
        return ok;
      },
      digChamber(type, x, y) {
        const ok = sim.digChamber(type, x, y);
        ui.sync(sim, audio.isMuted());
        return ok;
      }
    };
    ui.sync(sim, audio.isMuted());
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXFHSkpTUy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3NjZW5lcy9OZXN0U2NlbmUudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBOZXN0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENvbG9ueVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgTmVzdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTmVzdFNjZW5lJztcbmltcG9ydCB7IE5lc3RVaSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHR5cGUgeyBDYXN0ZUlkLCBUb29sTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAobmFtZTogc3RyaW5nKSA9PiBhbnkgfSB9KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gcHJvY2VlZCB3aXRoIGZhbGxiYWNrIGlmIGZvbnQgY2hlY2sgZmFpbHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgQ29sb255U2ltdWxhdGlvbigpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBOZXN0QXVkaW8oKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3Qgc2F2ZWRIaWdoID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oJ2Z1bmdhbF9uZXN0X2hpZ2hfc2NvcmUnLCAwKTtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShzYXZlZEhpZ2gpICYmIHNhdmVkSGlnaCA+IDApIHtcbiAgICBzaW0uaGlnaFNjb3JlID0gc2F2ZWRIaWdoO1xuICB9XG5cbiAgY29uc3QgdWkgPSBuZXcgTmVzdFVpKHtcbiAgICBvblN0YXJ0OiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHNpbS5zdGFydCgpO1xuICAgICAgdWkuc3luYyhzaW0sIGF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgfSxcbiAgICBvblJldHJ5OiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHNpbS5yZXNldCgncGxheWluZycpO1xuICAgICAgdWkuc3luYyhzaW0sIGF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgfSxcbiAgICBvbkNvbnRpbnVlRW5kbGVzczogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHNpbS5lbmRsZXNzTW9kZSA9IHRydWU7XG4gICAgICBzaW0uc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdWkuc2hvd1RvYXN0KCdFbmRsZXNzIFN1cGVyY29sb255IG1vZGUgYWN0aXZlISBFeHBhbmQgZnJlZWx5LicsICdnb29kJyk7XG4gICAgICB1aS5zeW5jKHNpbSwgYXVkaW8uaXNNdXRlZCgpKTtcbiAgICB9LFxuICAgIG9uQWxsb2NhdGVDYXN0ZTogKGNhc3RlOiBDYXN0ZUlkLCBkZWx0YTogbnVtYmVyKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2ltLmFsbG9jYXRlQ2FzdGUoY2FzdGUsIGRlbHRhKTtcbiAgICAgIHVpLnN5bmMoc2ltLCBhdWRpby5pc011dGVkKCkpO1xuICAgIH0sXG4gICAgb25TZWxlY3RUb29sOiAodG9vbDogVG9vbE1vZGUpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgc2ltLnRvb2xNb2RlID0gdG9vbDtcbiAgICAgIHVpLnN5bmMoc2ltLCBhdWRpby5pc011dGVkKCkpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVTcGVlZDogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHNpbS5zaW1TcGVlZCA9IHNpbS5zaW1TcGVlZCA9PT0gMSA/IDIgOiAxO1xuICAgICAgdWkuc3luYyhzaW0sIGF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdWkuc2V0TXV0ZWRMYWJlbChtdXRlZCk7XG4gICAgfSxcbiAgICBvbkNsb3NlSW5zcGVjdG9yOiAoKSA9PiB7XG4gICAgICBzaW0uc2VsZWN0ZWRDaGFtYmVySWQgPSBudWxsO1xuICAgICAgdWkuc3luYyhzaW0sIGF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgfSxcbiAgICBvbkRpZ1NoYWZ0Rm9yU2VsZWN0ZWQ6ICgpID0+IHtcbiAgICAgIGlmIChzaW0uc2VsZWN0ZWRDaGFtYmVySWQpIHtcbiAgICAgICAgc2ltLmRpZ0FpclNoYWZ0Rm9yQ2hhbWJlcihzaW0uc2VsZWN0ZWRDaGFtYmVySWQpO1xuICAgICAgICB1aS5zeW5jKHNpbSwgYXVkaW8uaXNNdXRlZCgpKTtcbiAgICAgIH1cbiAgICB9LFxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgZXJnb25vbWljc1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2ltLnN0YXJ0KCk7XG4gICAgICB1aS5zeW5jKHNpbSwgYXVkaW8uaXNNdXRlZCgpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmIChlLmtleSA9PT0gJzEnKSBzaW0udG9vbE1vZGUgPSAnaW5zcGVjdCc7XG4gICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgc2ltLnRvb2xNb2RlID0gJ3NoYWZ0JztcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSBzaW0udG9vbE1vZGUgPSAnZ2FyZGVuJztcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSBzaW0udG9vbE1vZGUgPSAnd2FzdGUnO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgc2ltLnRvb2xNb2RlID0gJ2luc3BlY3QnO1xuICAgICAgc2ltLnNlbGVjdGVkQ2hhbWJlcklkID0gbnVsbDtcbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIH1cbiAgICB1aS5zeW5jKHNpbSwgYXVkaW8uaXNNdXRlZCgpKTtcbiAgfSk7XG5cbiAgY29uc3QgbmVzdFNjZW5lID0gbmV3IE5lc3RTY2VuZSgpO1xuICBuZXN0U2NlbmUuc2ltID0gc2ltO1xuICBuZXN0U2NlbmUuYXVkaW8gPSBhdWRpbztcbiAgbmVzdFNjZW5lLnVpID0gdWk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZjRlMmM3JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbbmVzdFNjZW5lXSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gQXV0by1zYXZlIGhpZ2ggc2NvcmUgY2xlYW5seVxuICByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+IHtcbiAgICAgIGNvbnN0IHNjb3JlID0gc2ltLmdldFNjb3JlKCk7XG4gICAgICBpZiAoc2NvcmUgPiBzaW0uaGlnaFNjb3JlKSBzaW0uaGlnaFNjb3JlID0gc2NvcmU7XG4gICAgICByZXR1cm4geyBmdW5nYWxfbmVzdF9oaWdoX3Njb3JlOiBzaW0uaGlnaFNjb3JlIH07XG4gICAgfSxcbiAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICk7XG5cbiAgbGV0IHBhdXNlZCA9IGZhbHNlO1xuICBjb25zdCBidWlsZFN0YXRlUHJveHkgPSAoKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IGJyb29kID0gc2ltLmNoYW1iZXJzLmZpbmQoKGMpID0+IGMudHlwZSA9PT0gJ2Jyb29kJyk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogc25hcC5zY3JlZW4sXG4gICAgICBzY29yZTogc25hcC5zY29yZSxcbiAgICAgIGxpdmVzOiBzaW0uY2hhbWJlcnMuZmlsdGVyKChjKSA9PiBjLnR5cGUgPT09ICdnYXJkZW4nICYmIGMuZnVuZ3VzID4gMCkubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7IHg6IGJyb29kPy54ID8/IDcwMCwgeTogYnJvb2Q/LnkgPz8gMzQ4IH0sXG4gICAgICBhbnRzOiBzbmFwLnRvdGFsQW50cyxcbiAgICAgIGJpb21hc3M6IHNuYXAuYmlvbWFzcyxcbiAgICAgIGF2Z0NvMjogc25hcC5hdmdDbzIsXG4gICAgICBtYXhNb2xkOiBzbmFwLm1heE1vbGQsXG4gICAgICB0aHJpdmluZ0dhcmRlbnM6IHNuYXAudGhyaXZpbmdHYXJkZW5zLFxuICAgICAgY2hhbWJlcnM6IHNpbS5jaGFtYmVycy5sZW5ndGgsXG4gICAgICBzaGFmdHM6IHNpbS5zaGFmdHMubGVuZ3RoLFxuICAgICAgY2FzdGVzOiBzbmFwLmNhc3RlcyxcbiAgICB9O1xuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBidWlsZFN0YXRlUHJveHkoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHVpLnN5bmMoc2ltLCBhdWRpby5pc011dGVkKCkpO1xuICAgICAgaWYgKHNpbS5nZXRTY29yZSgpID4gc2ltLmhpZ2hTY29yZSkge1xuICAgICAgICBzaW0uaGlnaFNjb3JlID0gc2ltLmdldFNjb3JlKCk7XG4gICAgICAgIHZvaWQgc2F2ZVN0YXRlKCdmdW5nYWxfbmVzdF9oaWdoX3Njb3JlJywgc2ltLmhpZ2hTY29yZSk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHBhdXNlZCA9IHRydWU7XG4gICAgICBnYW1lLmxvb3Auc2xlZXAoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGlmICghcGF1c2VkKSByZXR1cm47XG4gICAgICBwYXVzZWQgPSBmYWxzZTtcbiAgICAgIGdhbWUubG9vcC53YWtlKCk7XG4gICAgfSxcbiAgICBzdGFydCgpIHtcbiAgICAgIHNpbS5zdGFydCgpO1xuICAgICAgdWkuc3luYyhzaW0sIGF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgfSxcbiAgICBhbGxvY2F0ZUNhc3RlKGNhc3RlOiBDYXN0ZUlkLCBkZWx0YTogbnVtYmVyKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS5hbGxvY2F0ZUNhc3RlKGNhc3RlLCBkZWx0YSk7XG4gICAgICB1aS5zeW5jKHNpbSwgYXVkaW8uaXNNdXRlZCgpKTtcbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICAgIGRpZ0FpclNoYWZ0KGNoYW1iZXJJZD86IHN0cmluZykge1xuICAgICAgY29uc3QgdGFyZ2V0SWQgPVxuICAgICAgICBjaGFtYmVySWQgPz9cbiAgICAgICAgc2ltLmNoYW1iZXJzLmZpbmQoKGMpID0+IGMudHlwZSA9PT0gJ2dhcmRlbicgJiYgIWMuaGFzU2hhZnQpPy5pZCA/P1xuICAgICAgICBzaW0uY2hhbWJlcnNbMF0/LmlkO1xuICAgICAgaWYgKCF0YXJnZXRJZCkgcmV0dXJuIGZhbHNlO1xuICAgICAgY29uc3Qgb2sgPSBzaW0uZGlnQWlyU2hhZnRGb3JDaGFtYmVyKHRhcmdldElkKTtcbiAgICAgIHVpLnN5bmMoc2ltLCBhdWRpby5pc011dGVkKCkpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgZGlnQ2hhbWJlcih0eXBlOiAnZ2FyZGVuJyB8ICd3YXN0ZScsIHg6IG51bWJlciwgeTogbnVtYmVyKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS5kaWdDaGFtYmVyKHR5cGUsIHgsIHkpO1xuICAgICAgdWkuc3luYyhzaW0sIGF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfSxcbiAgfTtcblxuICB1aS5zeW5jKHNpbSwgYXVkaW8uaXNNdXRlZCgpKTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdkaWcnXG4gIHwgJ3NuaXAnXG4gIHwgJ2NoaXJwJ1xuICB8ICdiaW8nXG4gIHwgJ21vbGQnXG4gIHwgJ3N3YXQnXG4gIHwgJ2hhdGNoJ1xuICB8ICdjbGljaydcbiAgfCAndmljdG9yeSdcbiAgfCAnZ2FtZW92ZXInO1xuXG5leHBvcnQgY2xhc3MgTmVzdEF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UGxheWVkOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZnVuZ2FsX25lc3RfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vYmdtX25lc3QubXAzJyB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA3MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KG5hbWU6IFNmeE5hbWUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93TXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCBtaW5HYXAgPSBuYW1lID09PSAnc25pcCcgfHwgbmFtZSA9PT0gJ2NoaXJwJyB8fCBuYW1lID09PSAnYmlvJyA/IDI4MCA6IDkwO1xuICAgIGlmIChub3dNcyAtICh0aGlzLmxhc3RQbGF5ZWRbbmFtZV0gPz8gMCkgPCBtaW5HYXApIHJldHVybjtcbiAgICB0aGlzLmxhc3RQbGF5ZWRbbmFtZV0gPSBub3dNcztcblxuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBzd2l0Y2ggKG5hbWUpIHtcbiAgICAgIGNhc2UgJ2NsaWNrJzpcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgNTQwLCA2ODAsIDAuMDU1LCAndHJpYW5nbGUnLCAwLjE0LCB0KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdkaWcnOlxuICAgICAgICB0aGlzLm5vaXNlQnVyc3QoY3R4LCBkZXN0LCAwLjE2LCA0MjAsIDEuNCwgMC4yOCwgdCk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIDE1MCwgNzgsIDAuMTUsICdzaW5lJywgMC4yMiwgdCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnc25pcCc6XG4gICAgICAgIHRoaXMubm9pc2VCdXJzdChjdHgsIGRlc3QsIDAuMDQ1LCAyMjAwLCAzLjAsIDAuMTIsIHQpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCA5MjAsIDYyMCwgMC4wNSwgJ3RyaWFuZ2xlJywgMC4wOSwgdCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY2hpcnAnOlxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCAxMjgwLCAxNjIwLCAwLjA2LCAnc2luZScsIDAuMDcsIHQpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2Jpbyc6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIDY2MCwgOTkwLCAwLjE2LCAnc2luZScsIDAuMTEsIHQpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCA5OTAsIDEzMjAsIDAuMTgsICdzaW5lJywgMC4wNywgdCArIDAuMDUpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21vbGQnOlxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCAzMTAsIDIxMCwgMC4yNiwgJ3Nhd3Rvb3RoJywgMC4xMiwgdCk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIDI0MCwgMTY1LCAwLjI2LCAndHJpYW5nbGUnLCAwLjE0LCB0ICsgMC4xMik7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnc3dhdCc6XG4gICAgICAgIHRoaXMubm9pc2VCdXJzdChjdHgsIGRlc3QsIDAuMDcsIDE0MDAsIDEuOCwgMC4xOCwgdCk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIDQ2MCwgMjYwLCAwLjA5LCAnc3F1YXJlJywgMC4xLCB0KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdoYXRjaCc6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIDUyMy4yNSwgNjU5LjI1LCAwLjEyLCAndHJpYW5nbGUnLCAwLjE0LCB0KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgNzgzLjk5LCAxMDQ2LjUsIDAuMTgsICdzaW5lJywgMC4xMiwgdCArIDAuMDcpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3ZpY3RvcnknOiB7XG4gICAgICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgICAgIG5vdGVzLmZvckVhY2goKG4sIGkpID0+IHtcbiAgICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCBuLCBuICogMS4wMSwgMC4yOCwgJ3RyaWFuZ2xlJywgMC4xOCwgdCArIGkgKiAwLjExKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZ2FtZW92ZXInOiB7XG4gICAgICAgIGNvbnN0IG5vdGVzID0gWzM5MiwgMzQ5LjIzLCAzMTEuMTMsIDI2MS42M107XG4gICAgICAgIG5vdGVzLmZvckVhY2goKG4sIGkpID0+IHtcbiAgICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCBuLCBuICogMC45OCwgMC4yOCwgJ3NpbmUnLCAwLjE2LCB0ICsgaSAqIDAuMTQpO1xuICAgICAgICB9KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0b25lKFxuICAgIGN0eDogQXVkaW9Db250ZXh0LFxuICAgIGRlc3Q6IEF1ZGlvTm9kZSxcbiAgICBmMDogbnVtYmVyLFxuICAgIGYxOiBudW1iZXIsXG4gICAgZHVyOiBudW1iZXIsXG4gICAgdHlwZTogT3NjaWxsYXRvclR5cGUsXG4gICAgdm9sOiBudW1iZXIsXG4gICAgc3RhcnRUaW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSB0eXBlO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZjAsIHN0YXJ0VGltZSk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDQwLCBmMSksIHN0YXJ0VGltZSArIGR1cik7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydFRpbWUpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh2b2wsIHN0YXJ0VGltZSArIE1hdGgubWluKDAuMDE1LCBkdXIgKiAwLjI1KSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydFRpbWUgKyBkdXIpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChzdGFydFRpbWUpO1xuICAgIG9zYy5zdG9wKHN0YXJ0VGltZSArIGR1ciArIDAuMDIpO1xuICB9XG5cbiAgcHJpdmF0ZSBub2lzZUJ1cnN0KFxuICAgIGN0eDogQXVkaW9Db250ZXh0LFxuICAgIGRlc3Q6IEF1ZGlvTm9kZSxcbiAgICBkdXI6IG51bWJlcixcbiAgICBmaWx0ZXJGcmVxOiBudW1iZXIsXG4gICAgcTogbnVtYmVyLFxuICAgIHZvbDogbnVtYmVyLFxuICAgIHN0YXJ0VGltZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzYW1wbGVDb3VudCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiBkdXIpKTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIHNhbXBsZUNvdW50LCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZUNvdW50OyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqICgxIC0gaSAvIHNhbXBsZUNvdW50KTtcbiAgICB9XG5cbiAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmaWx0ZXJGcmVxLCBzdGFydFRpbWUpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKHEsIHN0YXJ0VGltZSk7XG5cbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBzdGFydFRpbWUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lICsgZHVyKTtcblxuICAgIHNyYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIHNyYy5zdGFydChzdGFydFRpbWUpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEFpclNoYWZ0LFxuICBBbnRBZ2VudCxcbiAgQ2FzdGVJZCxcbiAgQ2hhbWJlcixcbiAgQ2hhbWJlclR5cGUsXG4gIENvbG9ueVNuYXBzaG90LFxuICBQaG9yaWRGbHksXG4gIFNjcmVlblN0YXRlLFxuICBTaW1FdmVudCxcbiAgVG9vbE1vZGUsXG4gIFR1bm5lbCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XID0gMTQwMDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IID0gODYwO1xuZXhwb3J0IGNvbnN0IFNVUkZBQ0VfWSA9IDE5MDtcbmV4cG9ydCBjb25zdCBFTlRSQU5DRV9YID0gNzAwO1xuXG5leHBvcnQgY29uc3QgQ09TVF9TSEFGVCA9IDEyO1xuZXhwb3J0IGNvbnN0IENPU1RfR0FSREVOID0gMjg7XG5leHBvcnQgY29uc3QgQ09TVF9XQVNURSA9IDIwO1xuXG5leHBvcnQgY29uc3QgVEFSR0VUX0FOVFMgPSA1MDtcbmV4cG9ydCBjb25zdCBUQVJHRVRfR0FSREVOUyA9IDM7XG5leHBvcnQgY29uc3QgVEhSSVZJTkdfRlVOR1VTX1RIUkVTSE9MRCA9IDY1O1xuZXhwb3J0IGNvbnN0IFRIUklWSU5HX01PTERfTElNSVQgPSAyNTtcblxuZXhwb3J0IGNvbnN0IENBTk9QWV9QT1NJVElPTlMgPSBbMjYwLCA0NzAsIDk1NSwgMTE1NV07XG5cbmV4cG9ydCBjbGFzcyBDb2xvbnlTaW11bGF0aW9uIHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgY2hhbWJlcnM6IENoYW1iZXJbXSA9IFtdO1xuICBwdWJsaWMgdHVubmVsczogVHVubmVsW10gPSBbXTtcbiAgcHVibGljIHNoYWZ0czogQWlyU2hhZnRbXSA9IFtdO1xuICBwdWJsaWMgYW50czogQW50QWdlbnRbXSA9IFtdO1xuICBwdWJsaWMgZmxpZXM6IFBob3JpZEZseVtdID0gW107XG4gIHB1YmxpYyBldmVudHM6IFNpbUV2ZW50W10gPSBbXTtcblxuICBwdWJsaWMgYmlvbWFzcyA9IDMyO1xuICBwdWJsaWMgZWxhcHNlZFNlY29uZHMgPSAwO1xuICBwdWJsaWMgc2hhZnRzRHVnID0gMDtcbiAgcHVibGljIG1vbGRQdXJnZWQgPSAwO1xuICBwdWJsaWMgZmxpZXNTd2F0dGVkID0gMDtcbiAgcHVibGljIGhpZ2hTY29yZSA9IDA7XG4gIHB1YmxpYyBzZWxlY3RlZENoYW1iZXJJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyB0b29sTW9kZTogVG9vbE1vZGUgPSAnaW5zcGVjdCc7XG4gIHB1YmxpYyBzaW1TcGVlZDogMSB8IDIgPSAxO1xuICBwdWJsaWMgZW5kbGVzc01vZGUgPSBmYWxzZTtcbiAgcHVibGljIGxvc3NSZWFzb24gPSAnJztcblxuICBwdWJsaWMgY2FzdGVzOiBSZWNvcmQ8Q2FzdGVJZCwgbnVtYmVyPiA9IHtcbiAgICBjdXR0ZXJzOiA0LFxuICAgIGd1YXJkczogMixcbiAgICBnYXJkZW5lcnM6IDUsXG4gICAgdHJhc2g6IDMsXG4gIH07XG5cbiAgcHJpdmF0ZSBuZXh0QW50SWQgPSAxO1xuICBwcml2YXRlIG5leHRGbHlJZCA9IDE7XG4gIHByaXZhdGUgbmV4dENoYW1iZXJOdW0gPSAxO1xuICBwcml2YXRlIGhhdGNoVGltZXIgPSAwO1xuICBwcml2YXRlIGZseVNwYXduVGltZXIgPSAxODtcbiAgcHJpdmF0ZSBtb2xkQ2hlY2tUaW1lciA9IDE2O1xuICBwcml2YXRlIHN0YXJ2ZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBtb2xkQWxlcnRDb29sZG93biA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5yZXNldCgndGl0bGUnKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChpbml0aWFsU2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gaW5pdGlhbFNjcmVlbjtcbiAgICB0aGlzLmNoYW1iZXJzID0gW107XG4gICAgdGhpcy50dW5uZWxzID0gW107XG4gICAgdGhpcy5zaGFmdHMgPSBbXTtcbiAgICB0aGlzLmFudHMgPSBbXTtcbiAgICB0aGlzLmZsaWVzID0gW107XG4gICAgdGhpcy5ldmVudHMgPSBbXTtcblxuICAgIHRoaXMuYmlvbWFzcyA9IDMyO1xuICAgIHRoaXMuZWxhcHNlZFNlY29uZHMgPSAwO1xuICAgIHRoaXMuc2hhZnRzRHVnID0gMDtcbiAgICB0aGlzLm1vbGRQdXJnZWQgPSAwO1xuICAgIHRoaXMuZmxpZXNTd2F0dGVkID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkQ2hhbWJlcklkID0gbnVsbDtcbiAgICB0aGlzLnRvb2xNb2RlID0gJ2luc3BlY3QnO1xuICAgIHRoaXMuc2ltU3BlZWQgPSAxO1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSBmYWxzZTtcbiAgICB0aGlzLmxvc3NSZWFzb24gPSAnJztcblxuICAgIHRoaXMubmV4dEFudElkID0gMTtcbiAgICB0aGlzLm5leHRGbHlJZCA9IDE7XG4gICAgdGhpcy5uZXh0Q2hhbWJlck51bSA9IDE7XG4gICAgdGhpcy5oYXRjaFRpbWVyID0gMDtcbiAgICB0aGlzLmZseVNwYXduVGltZXIgPSAxNjtcbiAgICB0aGlzLm1vbGRDaGVja1RpbWVyID0gMTQ7XG4gICAgdGhpcy5zdGFydmVUaW1lciA9IDA7XG4gICAgdGhpcy5tb2xkQWxlcnRDb29sZG93biA9IDA7XG5cbiAgICB0aGlzLmNhc3RlcyA9IHtcbiAgICAgIGN1dHRlcnM6IDQsXG4gICAgICBndWFyZHM6IDIsXG4gICAgICBnYXJkZW5lcnM6IDUsXG4gICAgICB0cmFzaDogMyxcbiAgICB9O1xuXG4gICAgLy8gU3RhcnRlciBjaGFtYmVyc1xuICAgIGNvbnN0IGJyb29kID0gdGhpcy5hZGRDaGFtYmVySW50ZXJuYWwoJ2Jyb29kJywgJ1F1ZWVuICYgQnJvb2QnLCA3MDAsIDM0OCwgODYsIDU0KTtcbiAgICBjb25zdCB3ZXN0R2FyZGVuID0gdGhpcy5hZGRDaGFtYmVySW50ZXJuYWwoJ2dhcmRlbicsICdXZXN0IEZ1bmd1cyBHYXJkZW4nLCA0NzUsIDQ4OCwgOTIsIDYwKTtcbiAgICB3ZXN0R2FyZGVuLmZ1bmd1cyA9IDU4O1xuICAgIHdlc3RHYXJkZW4uY29tcG9zdCA9IDQ1O1xuICAgIHdlc3RHYXJkZW4uY28yID0gMjQ7XG5cbiAgICBjb25zdCBlYXN0R2FyZGVuID0gdGhpcy5hZGRDaGFtYmVySW50ZXJuYWwoJ2dhcmRlbicsICdFYXN0IEZ1bmd1cyBHYXJkZW4nLCA5MjUsIDUwMiwgODgsIDU4KTtcbiAgICBlYXN0R2FyZGVuLmZ1bmd1cyA9IDQyO1xuICAgIGVhc3RHYXJkZW4uY29tcG9zdCA9IDMwO1xuICAgIGVhc3RHYXJkZW4uY28yID0gMzA7XG5cbiAgICBjb25zdCB3YXN0ZVZhdWx0ID0gdGhpcy5hZGRDaGFtYmVySW50ZXJuYWwoJ3dhc3RlJywgJ0RlZXAgV2FzdGUgVmF1bHQnLCA3MDAsIDcwNSwgOTIsIDU0KTtcbiAgICB3YXN0ZVZhdWx0Lndhc3RlID0gMTI7XG4gICAgd2FzdGVWYXVsdC5jbzIgPSAyMjtcblxuICAgIC8vIFN0YXJ0ZXIgdHVubmVsc1xuICAgIHRoaXMuYWRkVHVubmVsKCdzdXJmYWNlJywgYnJvb2QuaWQsIEVOVFJBTkNFX1gsIFNVUkZBQ0VfWSwgYnJvb2QueCwgYnJvb2QueSAtIGJyb29kLnJ5ICogMC42NSk7XG4gICAgdGhpcy5hZGRUdW5uZWwoYnJvb2QuaWQsIHdlc3RHYXJkZW4uaWQsIGJyb29kLnggLSA0NSwgYnJvb2QueSArIDI0LCB3ZXN0R2FyZGVuLnggKyA0OCwgd2VzdEdhcmRlbi55IC0gMjYpO1xuICAgIHRoaXMuYWRkVHVubmVsKGJyb29kLmlkLCBlYXN0R2FyZGVuLmlkLCBicm9vZC54ICsgNDUsIGJyb29kLnkgKyAyNCwgZWFzdEdhcmRlbi54IC0gNDgsIGVhc3RHYXJkZW4ueSAtIDI2KTtcbiAgICB0aGlzLmFkZFR1bm5lbCh3ZXN0R2FyZGVuLmlkLCB3YXN0ZVZhdWx0LmlkLCB3ZXN0R2FyZGVuLnggKyA0Miwgd2VzdEdhcmRlbi55ICsgMzQsIHdhc3RlVmF1bHQueCAtIDUyLCB3YXN0ZVZhdWx0LnkgLSAyMCk7XG4gICAgdGhpcy5hZGRUdW5uZWwoZWFzdEdhcmRlbi5pZCwgd2FzdGVWYXVsdC5pZCwgZWFzdEdhcmRlbi54IC0gNDIsIGVhc3RHYXJkZW4ueSArIDM0LCB3YXN0ZVZhdWx0LnggKyA1Miwgd2FzdGVWYXVsdC55IC0gMjApO1xuXG4gICAgLy8gT25lIHN0YXJ0ZXIgY29udmVjdGlvbiBzaGFmdCBuZWFyIEJyb29kIHNvIHBsYXllciBpbW1lZGlhdGVseSBzZWVzIGFpcmZsb3dcbiAgICB0aGlzLnNoYWZ0cy5wdXNoKHtcbiAgICAgIGlkOiAnc2hhZnRfc3RhcnRlcicsXG4gICAgICBjaGFtYmVySWQ6IGJyb29kLmlkLFxuICAgICAgeDE6IGJyb29kLnggKyA1MixcbiAgICAgIHkxOiBicm9vZC55IC0gYnJvb2QucnkgKiAwLjcyLFxuICAgICAgeDI6IGJyb29kLnggKyA4NixcbiAgICAgIHkyOiBTVVJGQUNFX1ksXG4gICAgICBzdHJlbmd0aDogMSxcbiAgICB9KTtcbiAgICBicm9vZC5oYXNTaGFmdCA9IHRydWU7XG5cbiAgICAvLyBTcGF3biBzdGFydGVyIGFudHNcbiAgICBmb3IgKGNvbnN0IGNhc3RlIG9mIFsnY3V0dGVycycsICdndWFyZHMnLCAnZ2FyZGVuZXJzJywgJ3RyYXNoJ10gYXMgQ2FzdGVJZFtdKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY2FzdGVzW2Nhc3RlXTsgaSsrKSB7XG4gICAgICAgIHRoaXMuc3Bhd25BbnRBZ2VudChjYXN0ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVBaXJmbG93KCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMucHVzaEV2ZW50KHtcbiAgICAgICAgdHlwZTogJ3RvYXN0JyxcbiAgICAgICAgbWVzc2FnZTogJ0NvbG9ueSBhd2FrZW5lZCEgQmFsYW5jZSB3b3JrZXJzIGFuZCBkaWcgQWlyIFNoYWZ0cyB0byB2ZW50IENPMi4nLFxuICAgICAgICB0b25lOiAnZ29vZCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0VG90YWxBbnRzKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuY2FzdGVzLmN1dHRlcnMgKyB0aGlzLmNhc3Rlcy5ndWFyZHMgKyB0aGlzLmNhc3Rlcy5nYXJkZW5lcnMgKyB0aGlzLmNhc3Rlcy50cmFzaDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUaHJpdmluZ0dhcmRlbnMoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5jaGFtYmVycy5maWx0ZXIoXG4gICAgICAoYykgPT5cbiAgICAgICAgYy50eXBlID09PSAnZ2FyZGVuJyAmJlxuICAgICAgICBjLmZ1bmd1cyA+PSBUSFJJVklOR19GVU5HVVNfVEhSRVNIT0xEICYmXG4gICAgICAgIGMubW9sZCA8IFRIUklWSU5HX01PTERfTElNSVQsXG4gICAgKS5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgZ2V0QXZlcmFnZUNvMigpOiBudW1iZXIge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuY2hhbWJlcnMuZmlsdGVyKChjKSA9PiBjLnR5cGUgIT09ICd3YXN0ZScpO1xuICAgIGlmIChhY3RpdmUubGVuZ3RoID09PSAwKSByZXR1cm4gMDtcbiAgICBjb25zdCBzdW0gPSBhY3RpdmUucmVkdWNlKChhY2MsIGMpID0+IGFjYyArIGMuY28yLCAwKTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZChzdW0gLyBhY3RpdmUubGVuZ3RoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRNYXhNb2xkKCk6IG51bWJlciB7XG4gICAgbGV0IG0gPSAwO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNoYW1iZXJzKSB7XG4gICAgICBpZiAoYy50eXBlID09PSAnZ2FyZGVuJyAmJiBjLm1vbGQgPiBtKSBtID0gYy5tb2xkO1xuICAgIH1cbiAgICByZXR1cm4gTWF0aC5yb3VuZChtKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTY29yZSgpOiBudW1iZXIge1xuICAgIGNvbnN0IHRvdGFsRnVuZ3VzID0gdGhpcy5jaGFtYmVyc1xuICAgICAgLmZpbHRlcigoYykgPT4gYy50eXBlID09PSAnZ2FyZGVuJylcbiAgICAgIC5yZWR1Y2UoKGFjYywgYykgPT4gYWNjICsgYy5mdW5ndXMsIDApO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKFxuICAgICAgdGhpcy5nZXRUb3RhbEFudHMoKSAqIDIwICtcbiAgICAgICAgdG90YWxGdW5ndXMgKiA0ICtcbiAgICAgICAgdGhpcy5zaGFmdHNEdWcgKiA0NSArXG4gICAgICAgIHRoaXMubW9sZFB1cmdlZCAqIDMwICtcbiAgICAgICAgdGhpcy5mbGllc1N3YXR0ZWQgKiAyNSxcbiAgICApO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IENvbG9ueVNuYXBzaG90IHtcbiAgICBjb25zdCBzY29yZSA9IHRoaXMuZ2V0U2NvcmUoKTtcbiAgICBpZiAoc2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkgdGhpcy5oaWdoU2NvcmUgPSBzY29yZTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGVsYXBzZWRTZWNvbmRzOiB0aGlzLmVsYXBzZWRTZWNvbmRzLFxuICAgICAgYmlvbWFzczogTWF0aC5mbG9vcih0aGlzLmJpb21hc3MpLFxuICAgICAgdG90YWxBbnRzOiB0aGlzLmdldFRvdGFsQW50cygpLFxuICAgICAgdGFyZ2V0QW50czogVEFSR0VUX0FOVFMsXG4gICAgICB0aHJpdmluZ0dhcmRlbnM6IHRoaXMuZ2V0VGhyaXZpbmdHYXJkZW5zKCksXG4gICAgICB0YXJnZXRHYXJkZW5zOiBUQVJHRVRfR0FSREVOUyxcbiAgICAgIGF2Z0NvMjogdGhpcy5nZXRBdmVyYWdlQ28yKCksXG4gICAgICBtYXhNb2xkOiB0aGlzLmdldE1heE1vbGQoKSxcbiAgICAgIHNoYWZ0c0R1ZzogdGhpcy5zaGFmdHNEdWcsXG4gICAgICBtb2xkUHVyZ2VkOiBNYXRoLmZsb29yKHRoaXMubW9sZFB1cmdlZCksXG4gICAgICBmbGllc1N3YXR0ZWQ6IHRoaXMuZmxpZXNTd2F0dGVkLFxuICAgICAgY2FzdGVzOiB7IC4uLnRoaXMuY2FzdGVzIH0sXG4gICAgICBzZWxlY3RlZENoYW1iZXJJZDogdGhpcy5zZWxlY3RlZENoYW1iZXJJZCxcbiAgICAgIHRvb2xNb2RlOiB0aGlzLnRvb2xNb2RlLFxuICAgICAgc2ltU3BlZWQ6IHRoaXMuc2ltU3BlZWQsXG4gICAgICBlbmRsZXNzTW9kZTogdGhpcy5lbmRsZXNzTW9kZSxcbiAgICAgIGxvc3NSZWFzb246IHRoaXMubG9zc1JlYXNvbixcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGFsbG9jYXRlQ2FzdGUoY2FzdGU6IENhc3RlSWQsIGRlbHRhOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAoZGVsdGEgPT09IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBhbGxDYXN0ZXM6IENhc3RlSWRbXSA9IFsnY3V0dGVycycsICdndWFyZHMnLCAnZ2FyZGVuZXJzJywgJ3RyYXNoJ107XG4gICAgY29uc3QgdG90YWwgPSB0aGlzLmdldFRvdGFsQW50cygpO1xuICAgIGlmICh0b3RhbCA8PSAxKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAoZGVsdGEgPiAwKSB7XG4gICAgICAvLyBQdWxsIDEgd29ya2VyIGZyb20gdGhlIGxhcmdlc3Qgb3RoZXIgY2FzdGVcbiAgICAgIGNvbnN0IGRvbm9yID0gYWxsQ2FzdGVzXG4gICAgICAgIC5maWx0ZXIoKGMpID0+IGMgIT09IGNhc3RlICYmIHRoaXMuY2FzdGVzW2NdID4gMClcbiAgICAgICAgLnNvcnQoKGEsIGIpID0+IHRoaXMuY2FzdGVzW2JdIC0gdGhpcy5jYXN0ZXNbYV0pWzBdO1xuICAgICAgaWYgKCFkb25vcikgcmV0dXJuIGZhbHNlO1xuICAgICAgdGhpcy5jYXN0ZXNbZG9ub3JdIC09IDE7XG4gICAgICB0aGlzLmNhc3Rlc1tjYXN0ZV0gKz0gMTtcbiAgICAgIHRoaXMucmVhc3NpZ25PbmVBZ2VudChkb25vciwgY2FzdGUpO1xuICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnY2xpY2snIH0pO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLmNhc3Rlc1tjYXN0ZV0gPD0gMCkgcmV0dXJuIGZhbHNlO1xuICAgICAgLy8gTW92ZSAxIHdvcmtlciB0byB0aGUgc21hbGxlc3Qgb3RoZXIgY2FzdGVcbiAgICAgIGNvbnN0IHJlY2VpdmVyID0gYWxsQ2FzdGVzXG4gICAgICAgIC5maWx0ZXIoKGMpID0+IGMgIT09IGNhc3RlKVxuICAgICAgICAuc29ydCgoYSwgYikgPT4gdGhpcy5jYXN0ZXNbYV0gLSB0aGlzLmNhc3Rlc1tiXSlbMF07XG4gICAgICBpZiAoIXJlY2VpdmVyKSByZXR1cm4gZmFsc2U7XG4gICAgICB0aGlzLmNhc3Rlc1tjYXN0ZV0gLT0gMTtcbiAgICAgIHRoaXMuY2FzdGVzW3JlY2VpdmVyXSArPSAxO1xuICAgICAgdGhpcy5yZWFzc2lnbk9uZUFnZW50KGNhc3RlLCByZWNlaXZlcik7XG4gICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdzZngnLCBzZng6ICdjbGljaycgfSk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY2FuRGlnQ2hhbWJlcih0eXBlOiAnZ2FyZGVuJyB8ICd3YXN0ZScsIHg6IG51bWJlciwgeTogbnVtYmVyKTogeyBvazogYm9vbGVhbjsgcmVhc29uPzogc3RyaW5nIH0ge1xuICAgIGNvbnN0IGNvc3QgPSB0eXBlID09PSAnZ2FyZGVuJyA/IENPU1RfR0FSREVOIDogQ09TVF9XQVNURTtcbiAgICBpZiAodGhpcy5iaW9tYXNzIDwgY29zdCkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246IGBOZWVkICR7Y29zdH0gQmlvbWFzc2AgfTtcbiAgICB9XG4gICAgaWYgKHggPCAxMzAgfHwgeCA+IFdPUkxEX1cgLSAxMzApIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVG9vIGNsb3NlIHRvIG5lc3QgYm91bmRhcnknIH07XG4gICAgfVxuICAgIGlmICh0eXBlID09PSAnZ2FyZGVuJyAmJiAoeSA8IDI5NSB8fCB5ID4gNjI1KSkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdQbGFjZSBGdW5ndXMgR2FyZGVucyBpbiBtaWQgc29pbCcgfTtcbiAgICB9XG4gICAgaWYgKHR5cGUgPT09ICd3YXN0ZScgJiYgKHkgPCA1NzUgfHwgeSA+IDc5MCkpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnUGxhY2UgV2FzdGUgVmF1bHRzIGluIGRlZXAgc29pbCcgfTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2hhbWJlcnMpIHtcbiAgICAgIGNvbnN0IGR4ID0gYy54IC0geDtcbiAgICAgIGNvbnN0IGR5ID0gYy55IC0geTtcbiAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPCAxNTUpIHtcbiAgICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdUb28gY2xvc2UgdG8gYW5vdGhlciBjaGFtYmVyJyB9O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICB9XG5cbiAgcHVibGljIGRpZ0NoYW1iZXIodHlwZTogJ2dhcmRlbicgfCAnd2FzdGUnLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGNoZWNrID0gdGhpcy5jYW5EaWdDaGFtYmVyKHR5cGUsIHgsIHkpO1xuICAgIGlmICghY2hlY2sub2spIHtcbiAgICAgIGlmIChjaGVjay5yZWFzb24pIHtcbiAgICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAndG9hc3QnLCBtZXNzYWdlOiBjaGVjay5yZWFzb24sIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBjb3N0ID0gdHlwZSA9PT0gJ2dhcmRlbicgPyBDT1NUX0dBUkRFTiA6IENPU1RfV0FTVEU7XG4gICAgdGhpcy5iaW9tYXNzIC09IGNvc3Q7XG5cbiAgICBjb25zdCBjb3VudE9mVHlwZSA9IHRoaXMuY2hhbWJlcnMuZmlsdGVyKChjKSA9PiBjLnR5cGUgPT09IHR5cGUpLmxlbmd0aCArIDE7XG4gICAgY29uc3QgbGFiZWwgPSB0eXBlID09PSAnZ2FyZGVuJyA/IGBGdW5ndXMgR2FyZGVuICMke2NvdW50T2ZUeXBlfWAgOiBgV2FzdGUgVmF1bHQgIyR7Y291bnRPZlR5cGV9YDtcbiAgICBjb25zdCByeCA9IHR5cGUgPT09ICdnYXJkZW4nID8gODggOiA5MDtcbiAgICBjb25zdCByeSA9IHR5cGUgPT09ICdnYXJkZW4nID8gNTggOiA1MjtcblxuICAgIGNvbnN0IGNyZWF0ZWQgPSB0aGlzLmFkZENoYW1iZXJJbnRlcm5hbCh0eXBlLCBsYWJlbCwgeCwgeSwgcngsIHJ5KTtcbiAgICBpZiAodHlwZSA9PT0gJ2dhcmRlbicpIHtcbiAgICAgIGNyZWF0ZWQuZnVuZ3VzID0gMTg7XG4gICAgICBjcmVhdGVkLmNvbXBvc3QgPSAxODtcbiAgICAgIGNyZWF0ZWQuY28yID0gMTY7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNyZWF0ZWQud2FzdGUgPSAwO1xuICAgICAgY3JlYXRlZC5jbzIgPSAxNDtcbiAgICB9XG5cbiAgICAvLyBDb25uZWN0IHRvIHRoZSAxXHUyMDEzMiBuZWFyZXN0IGV4aXN0aW5nIGNoYW1iZXJzXG4gICAgY29uc3QgbmVhcmVzdCA9IFsuLi50aGlzLmNoYW1iZXJzXVxuICAgICAgLmZpbHRlcigoYykgPT4gYy5pZCAhPT0gY3JlYXRlZC5pZClcbiAgICAgIC5zb3J0KChhLCBiKSA9PiBNYXRoLmh5cG90KGEueCAtIHgsIGEueSAtIHkpIC0gTWF0aC5oeXBvdChiLnggLSB4LCBiLnkgLSB5KSlcbiAgICAgIC5zbGljZSgwLCAyKTtcblxuICAgIGZvciAoY29uc3QgdGFyZ2V0IG9mIG5lYXJlc3QpIHtcbiAgICAgIHRoaXMuYWRkVHVubmVsKGNyZWF0ZWQuaWQsIHRhcmdldC5pZCwgY3JlYXRlZC54LCBjcmVhdGVkLnksIHRhcmdldC54LCB0YXJnZXQueSk7XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3RlZENoYW1iZXJJZCA9IGNyZWF0ZWQuaWQ7XG4gICAgdGhpcy5yZWNvbXB1dGVBaXJmbG93KCk7XG4gICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnZGlnJyB9KTtcbiAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdwYXJ0aWNsZXMnLCB4LCB5LCBjb2xvcjogMHhlNmE1NmUsIGNvdW50OiAxOCB9KTtcbiAgICB0aGlzLnB1c2hFdmVudCh7XG4gICAgICB0eXBlOiAndG9hc3QnLFxuICAgICAgbWVzc2FnZTogYCR7bGFiZWx9IGV4Y2F2YXRlZCFgLFxuICAgICAgdG9uZTogJ2dvb2QnLFxuICAgIH0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGZpbmRDaGFtYmVyQXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHBhZGRpbmcgPSAxOCk6IENoYW1iZXIgfCBudWxsIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jaGFtYmVycykge1xuICAgICAgY29uc3QgbnggPSAoeCAtIGMueCkgLyAoYy5yeCArIHBhZGRpbmcpO1xuICAgICAgY29uc3QgbnkgPSAoeSAtIGMueSkgLyAoYy5yeSArIHBhZGRpbmcpO1xuICAgICAgaWYgKG54ICogbnggKyBueSAqIG55IDw9IDEpIHJldHVybiBjO1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBkaWdBaXJTaGFmdEF0KHg6IG51bWJlciwgeTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuYmlvbWFzcyA8IENPU1RfU0hBRlQpIHtcbiAgICAgIHRoaXMucHVzaEV2ZW50KHsgdHlwZTogJ3RvYXN0JywgbWVzc2FnZTogYE5lZWQgJHtDT1NUX1NIQUZUfSBCaW9tYXNzIHRvIGRpZyBhbiBBaXIgU2hhZnRgLCB0b25lOiAnd2FybicgfSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gUGljayBjbGlja2VkIGNoYW1iZXIgb3IgbmVhcmVzdCBjaGFtYmVyIGJlbG93IGNsaWNrXG4gICAgbGV0IGNoYW1iZXIgPSB0aGlzLmZpbmRDaGFtYmVyQXQoeCwgeSwgMjYpO1xuICAgIGlmICghY2hhbWJlcikge1xuICAgICAgY2hhbWJlciA9IFsuLi50aGlzLmNoYW1iZXJzXVxuICAgICAgICAuc29ydCgoYSwgYikgPT4gTWF0aC5oeXBvdChhLnggLSB4LCBhLnkgLSB5KSAtIE1hdGguaHlwb3QoYi54IC0geCwgYi55IC0geSkpWzBdID8/IG51bGw7XG4gICAgfVxuICAgIGlmICghY2hhbWJlcikgcmV0dXJuIGZhbHNlO1xuXG4gICAgcmV0dXJuIHRoaXMuZGlnQWlyU2hhZnRGb3JDaGFtYmVyKGNoYW1iZXIuaWQsIHgpO1xuICB9XG5cbiAgcHVibGljIGRpZ0FpclNoYWZ0Rm9yQ2hhbWJlcihjaGFtYmVySWQ6IHN0cmluZywgcHJlZmVycmVkU3VyZmFjZVg/OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBjaGFtYmVyID0gdGhpcy5jaGFtYmVycy5maW5kKChjKSA9PiBjLmlkID09PSBjaGFtYmVySWQpO1xuICAgIGlmICghY2hhbWJlcikgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmJpb21hc3MgPCBDT1NUX1NIQUZUKSB7XG4gICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICd0b2FzdCcsIG1lc3NhZ2U6IGBOZWVkICR7Q09TVF9TSEFGVH0gQmlvbWFzcyB0byBkaWcgYW4gQWlyIFNoYWZ0YCwgdG9uZTogJ3dhcm4nIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENvdW50IHNoYWZ0cyBhbHJlYWR5IGF0dGFjaGVkIHRvIHRoaXMgY2hhbWJlciAobWF4IDIgcGVyIGNoYW1iZXIpXG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLnNoYWZ0cy5maWx0ZXIoKHMpID0+IHMuY2hhbWJlcklkID09PSBjaGFtYmVyLmlkKS5sZW5ndGg7XG4gICAgaWYgKGV4aXN0aW5nID49IDIpIHtcbiAgICAgIHRoaXMucHVzaEV2ZW50KHsgdHlwZTogJ3RvYXN0JywgbWVzc2FnZTogYCR7Y2hhbWJlci5uYW1lfSBhbHJlYWR5IGhhcyBtYXhpbXVtIHZlbnRpbGF0aW9uIWAsIHRvbmU6ICdpbmZvJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmJpb21hc3MgLT0gQ09TVF9TSEFGVDtcbiAgICB0aGlzLnNoYWZ0c0R1ZyArPSAxO1xuXG4gICAgY29uc3Qgb2Zmc2V0U2lnbiA9IGV4aXN0aW5nID09PSAwID8gKGNoYW1iZXIueCA8IEVOVFJBTkNFX1ggPyAtMSA6IDEpIDogKGNoYW1iZXIueCA8IEVOVFJBTkNFX1ggPyAxIDogLTEpO1xuICAgIGNvbnN0IHgxID0gY2hhbWJlci54ICsgb2Zmc2V0U2lnbiAqIGNoYW1iZXIucnggKiAwLjM1O1xuICAgIGNvbnN0IHkxID0gY2hhbWJlci55IC0gY2hhbWJlci5yeSAqIDAuNzg7XG4gICAgbGV0IHgyID0gcHJlZmVycmVkU3VyZmFjZVggIT09IHVuZGVmaW5lZFxuICAgICAgPyBNYXRoLm1heCg5MCwgTWF0aC5taW4oV09STERfVyAtIDkwLCBwcmVmZXJyZWRTdXJmYWNlWCkpXG4gICAgICA6IE1hdGgubWF4KDkwLCBNYXRoLm1pbihXT1JMRF9XIC0gOTAsIHgxICsgb2Zmc2V0U2lnbiAqIDM2KSk7XG4gICAgLy8gS2VlcCBhd2F5IGZyb20gZXhhY3QgbWFpbiBlbnRyYW5jZSBtb3VuZFxuICAgIGlmIChNYXRoLmFicyh4MiAtIEVOVFJBTkNFX1gpIDwgNTUpIHtcbiAgICAgIHgyID0gRU5UUkFOQ0VfWCArICh4MiA8IEVOVFJBTkNFX1ggPyAtNjUgOiA2NSk7XG4gICAgfVxuXG4gICAgdGhpcy5zaGFmdHMucHVzaCh7XG4gICAgICBpZDogYHNoYWZ0XyR7RGF0ZS5ub3coKX1fJHt0aGlzLnNoYWZ0c0R1Z31gLFxuICAgICAgY2hhbWJlcklkOiBjaGFtYmVyLmlkLFxuICAgICAgeDEsXG4gICAgICB5MSxcbiAgICAgIHgyLFxuICAgICAgeTI6IFNVUkZBQ0VfWSxcbiAgICAgIHN0cmVuZ3RoOiAxLFxuICAgIH0pO1xuICAgIGNoYW1iZXIuaGFzU2hhZnQgPSB0cnVlO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVBaXJmbG93KCk7XG4gICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnZGlnJyB9KTtcbiAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdwYXJ0aWNsZXMnLCB4OiB4MiwgeTogU1VSRkFDRV9ZICsgOCwgY29sb3I6IDB4NmVmM2Q2LCBjb3VudDogMTQgfSk7XG4gICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAncGFydGljbGVzJywgeDogeDEsIHk6IHkxLCBjb2xvcjogMHhlNmE1NmUsIGNvdW50OiAxNCB9KTtcbiAgICB0aGlzLnB1c2hFdmVudCh7XG4gICAgICB0eXBlOiAndG9hc3QnLFxuICAgICAgbWVzc2FnZTogYENvbnZlY3Rpb24gQWlyIFNoYWZ0IG9wZW5lZCBmb3IgJHtjaGFtYmVyLm5hbWV9IFx1MjAxNCBDTzIgdmVudGluZyFgLFxuICAgICAgdG9uZTogJ2dvb2QnLFxuICAgIH0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjEpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gR2VudGxlIGxpdmluZyBiYWNrZ3JvdW5kIG1vdGlvbiBvbiB0aXRsZSBzY3JlZW4gd2l0aG91dCByZXNvdXJjZSBkcmFpbiBvciBoYXphcmRzXG4gICAgICB0aGlzLnVwZGF0ZUFudEFnZW50cyhjbGFtcGVkRHQgKiAwLjg1LCBmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBzaW1EdCA9IGNsYW1wZWREdCAqIHRoaXMuc2ltU3BlZWQ7XG4gICAgdGhpcy5lbGFwc2VkU2Vjb25kcyArPSBzaW1EdDtcbiAgICBpZiAodGhpcy5tb2xkQWxlcnRDb29sZG93biA+IDApIHRoaXMubW9sZEFsZXJ0Q29vbGRvd24gLT0gc2ltRHQ7XG5cbiAgICB0aGlzLnJlY29tcHV0ZUFpcmZsb3coKTtcbiAgICB0aGlzLnVwZGF0ZUNoYW1iZXJzKHNpbUR0KTtcbiAgICB0aGlzLnVwZGF0ZUFudEFnZW50cyhzaW1EdCwgdHJ1ZSk7XG4gICAgdGhpcy51cGRhdGVGbGllcyhzaW1EdCk7XG4gICAgdGhpcy51cGRhdGVIYXRjaGluZ0FuZEVuZFN0YXRlKHNpbUR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlQWlyZmxvdygpOiB2b2lkIHtcbiAgICBjb25zdCBzaGFmdENvdW50cyA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2hhZnRzKSB7XG4gICAgICBzaGFmdENvdW50cy5zZXQocy5jaGFtYmVySWQsIChzaGFmdENvdW50cy5nZXQocy5jaGFtYmVySWQpID8/IDApICsgcy5zdHJlbmd0aCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2hhbWJlcnMpIHtcbiAgICAgIGNvbnN0IGRpcmVjdCA9IHNoYWZ0Q291bnRzLmdldChjLmlkKSA/PyAwO1xuICAgICAgLy8gQ2hlY2sgY29ubmVjdGVkIG5laWdoYm9yIHNoYWZ0cyBmb3IgcGFydGlhbCBwYXNzaXZlIGNvbnZlY3Rpb25cbiAgICAgIGxldCBuZWlnaGJvclZlbnQgPSAwO1xuICAgICAgZm9yIChjb25zdCB0IG9mIHRoaXMudHVubmVscykge1xuICAgICAgICBjb25zdCBvdGhlcklkID0gdC5mcm9tSWQgPT09IGMuaWQgPyB0LnRvSWQgOiB0LnRvSWQgPT09IGMuaWQgPyB0LmZyb21JZCA6IG51bGw7XG4gICAgICAgIGlmICghb3RoZXJJZCkgY29udGludWU7XG4gICAgICAgIGlmIChvdGhlcklkID09PSAnc3VyZmFjZScpIG5laWdoYm9yVmVudCArPSAwLjM1O1xuICAgICAgICBlbHNlIG5laWdoYm9yVmVudCArPSAoc2hhZnRDb3VudHMuZ2V0KG90aGVySWQpID8/IDApICogMC4yNTtcbiAgICAgIH1cbiAgICAgIGMuYWlyZmxvdyA9IE1hdGgubWluKDEuOCwgMC4xOCArIGRpcmVjdCAqIDAuODUgKyBuZWlnaGJvclZlbnQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2hhbWJlcnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGdhcmRlbnMgPSB0aGlzLmNoYW1iZXJzLmZpbHRlcigoYykgPT4gYy50eXBlID09PSAnZ2FyZGVuJyk7XG4gICAgY29uc3QgdmF1bHRzID0gdGhpcy5jaGFtYmVycy5maWx0ZXIoKGMpID0+IGMudHlwZSA9PT0gJ3dhc3RlJyk7XG4gICAgY29uc3QgZ2FyZGVuZXJDb3VudCA9IHRoaXMuY2FzdGVzLmdhcmRlbmVycztcbiAgICBjb25zdCBndWFyZENvdW50ID0gdGhpcy5jYXN0ZXMuZ3VhcmRzO1xuICAgIGNvbnN0IHRyYXNoQ291bnQgPSB0aGlzLmNhc3Rlcy50cmFzaDtcblxuICAgIC8vIFBlcmlvZGljIEVzY292b3BzaXMgbW9sZCBvdXRicmVhayBjaGVja1xuICAgIHRoaXMubW9sZENoZWNrVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMubW9sZENoZWNrVGltZXIgPD0gMCAmJiBnYXJkZW5zLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMubW9sZENoZWNrVGltZXIgPSBNYXRoLm1heCg5LCAxOCAtIHRoaXMuZWxhcHNlZFNlY29uZHMgKiAwLjAyNSk7XG4gICAgICAvLyBIaWdoZXIgcmlzayBpbiBnYXJkZW5zIHdpdGggaGlnaCBDTzIgb3Igd2FzdGVcbiAgICAgIGNvbnN0IGNhbmRpZGF0ZSA9IFsuLi5nYXJkZW5zXS5zb3J0KChhLCBiKSA9PiAoYi5jbzIgKyBiLndhc3RlKSAtIChhLmNvMiArIGEud2FzdGUpKVswXTtcbiAgICAgIGlmIChjYW5kaWRhdGUgJiYgY2FuZGlkYXRlLmZ1bmd1cyA+IDgpIHtcbiAgICAgICAgY29uc3QgcmlzayA9IChjYW5kaWRhdGUuY28yICogMC4wMTEgKyBjYW5kaWRhdGUud2FzdGUgKiAwLjAxMikgLSBndWFyZENvdW50ICogMC4wNDtcbiAgICAgICAgaWYgKHJpc2sgPiAwLjMyIHx8ICh0aGlzLmVsYXBzZWRTZWNvbmRzID4gMjYgJiYgY2FuZGlkYXRlLm1vbGQgPCA0ICYmIE1hdGgucmFuZG9tKCkgPCAwLjQ1KSkge1xuICAgICAgICAgIGNvbnN0IGJvb3N0ID0gOCArIE1hdGgubWluKDEyLCBjYW5kaWRhdGUuY28yICogMC4xMik7XG4gICAgICAgICAgY29uc3Qgd2FzQ2xlYW4gPSBjYW5kaWRhdGUubW9sZCA8IDU7XG4gICAgICAgICAgY2FuZGlkYXRlLm1vbGQgPSBNYXRoLm1pbigxMDAsIGNhbmRpZGF0ZS5tb2xkICsgYm9vc3QpO1xuICAgICAgICAgIGlmICh3YXNDbGVhbiAmJiB0aGlzLm1vbGRBbGVydENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMubW9sZEFsZXJ0Q29vbGRvd24gPSAxNDtcbiAgICAgICAgICAgIHRoaXMucHVzaEV2ZW50KHsgdHlwZTogJ3NmeCcsIHNmeDogJ21vbGQnIH0pO1xuICAgICAgICAgICAgdGhpcy5wdXNoRXZlbnQoe1xuICAgICAgICAgICAgICB0eXBlOiAndG9hc3QnLFxuICAgICAgICAgICAgICBtZXNzYWdlOiBgRXNjb3ZvcHNpcyBtb2xkIHNwb3R0ZWQgaW4gJHtjYW5kaWRhdGUubmFtZX0hIEdhcmRlbmVycyAmIFRyYXNoIENyZXcgcmVzcG9uZGluZy5gLFxuICAgICAgICAgICAgICB0b25lOiAnd2FybicsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jaGFtYmVycykge1xuICAgICAgaWYgKGMuYmlvR2xvd1RpbWVyID4gMCkgYy5iaW9HbG93VGltZXIgPSBNYXRoLm1heCgwLCBjLmJpb0dsb3dUaW1lciAtIGR0KTtcblxuICAgICAgaWYgKGMudHlwZSA9PT0gJ2Jyb29kJykge1xuICAgICAgICBjb25zdCBjbzJHZW4gPSAwLjcgKyB0aGlzLmdldFRvdGFsQW50cygpICogMC4wNDU7XG4gICAgICAgIGNvbnN0IGNvMlZlbnQgPSBjLmFpcmZsb3cgKiAyLjY7XG4gICAgICAgIGMuY28yID0gTWF0aC5tYXgoOCwgTWF0aC5taW4oMTAwLCBjLmNvMiArIChjbzJHZW4gLSBjbzJWZW50KSAqIGR0KSk7XG4gICAgICB9IGVsc2UgaWYgKGMudHlwZSA9PT0gJ2dhcmRlbicpIHtcbiAgICAgICAgY29uc3Qgc2hhcmVHYXJkZW5lcnMgPSBnYXJkZW5zLmxlbmd0aCA+IDAgPyBnYXJkZW5lckNvdW50IC8gZ2FyZGVucy5sZW5ndGggOiAwO1xuICAgICAgICBjb25zdCBzaGFyZVRyYXNoID0gZ2FyZGVucy5sZW5ndGggPiAwID8gdHJhc2hDb3VudCAvIGdhcmRlbnMubGVuZ3RoIDogMDtcblxuICAgICAgICAvLyBDTzIgZ2VuZXJhdGlvbiB2cyBjb252ZWN0aW9uIHZlbnRpbmdcbiAgICAgICAgY29uc3QgY28yR2VuID0gMS4wNSArIGMuZnVuZ3VzICogMC4wMzIgKyBzaGFyZUdhcmRlbmVycyAqIDAuMTY7XG4gICAgICAgIGNvbnN0IGNvMlZlbnQgPSBjLmFpcmZsb3cgKiAzLjE1O1xuICAgICAgICBjLmNvMiA9IE1hdGgubWF4KDgsIE1hdGgubWluKDEwMCwgYy5jbzIgKyAoY28yR2VuIC0gY28yVmVudCkgKiBkdCkpO1xuXG4gICAgICAgIC8vIENPMiBlZmZpY2llbmN5IGZhY3RvclxuICAgICAgICBjb25zdCBjbzJGYWN0b3IgPSBjLmNvMiA8IDUyID8gMS4wIDogYy5jbzIgPCA3NSA/IDAuNTIgOiAwLjE1O1xuXG4gICAgICAgIC8vIEdhcmRlbmVycyBjb252ZXJ0IGNvbXBvc3QgaW50byBnbG93aW5nIGZ1bmd1cyArIENvbG9ueSBCaW9tYXNzXG4gICAgICAgIGlmIChjLmNvbXBvc3QgPiAwLjUgJiYgc2hhcmVHYXJkZW5lcnMgPiAwICYmIGMuZnVuZ3VzID4gMCkge1xuICAgICAgICAgIGNvbnN0IHdvcmtSYXRlID0gTWF0aC5taW4oMi42LCAwLjU1ICsgc2hhcmVHYXJkZW5lcnMgKiAwLjQ1KSAqIGNvMkZhY3RvcjtcbiAgICAgICAgICBjb25zdCB1c2VkQ29tcG9zdCA9IE1hdGgubWluKGMuY29tcG9zdCwgd29ya1JhdGUgKiAxLjE1ICogZHQpO1xuICAgICAgICAgIGMuY29tcG9zdCAtPSB1c2VkQ29tcG9zdDtcbiAgICAgICAgICBjb25zdCBncm93dGggPSB1c2VkQ29tcG9zdCAqIDAuOTI7XG4gICAgICAgICAgYy5mdW5ndXMgPSBNYXRoLm1pbigxMDAsIGMuZnVuZ3VzICsgZ3Jvd3RoKTtcbiAgICAgICAgICAvLyBIYXJ2ZXN0IGVkaWJsZSBmdW5nYWwgZ29uZ3lsaWRpYSBpbnRvIGNvbG9ueSBiaW9tYXNzXG4gICAgICAgICAgdGhpcy5iaW9tYXNzICs9IHVzZWRDb21wb3N0ICogMC4zNjtcbiAgICAgICAgICAvLyBTcGVudCBjb21wb3N0IGFjY3VtdWxhdGVzIGFzIHdhc3RlXG4gICAgICAgICAgYy53YXN0ZSA9IE1hdGgubWluKDEwMCwgYy53YXN0ZSArIHVzZWRDb21wb3N0ICogMC40Mik7XG4gICAgICAgIH0gZWxzZSBpZiAoYy5mdW5ndXMgPiAwKSB7XG4gICAgICAgICAgLy8gTWlsZCBuYXR1cmFsIGRlY2F5IGlmIGNvbXBsZXRlbHkgdW50ZW5kZWQgb3Igc3RhcnZlZCBvZiBjb21wb3N0XG4gICAgICAgICAgY29uc3QgZGVjYXkgPSAoc2hhcmVHYXJkZW5lcnMgPT09IDAgPyAwLjU1IDogMC4xOCkgKiBkdDtcbiAgICAgICAgICBjLmZ1bmd1cyA9IE1hdGgubWF4KDAsIGMuZnVuZ3VzIC0gZGVjYXkpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gSGlnaCBDTzIgc3VmZm9jYXRpb24gc3RyZXNzXG4gICAgICAgIGlmIChjLmNvMiA+IDc4ICYmIGMuZnVuZ3VzID4gMCkge1xuICAgICAgICAgIGMuZnVuZ3VzID0gTWF0aC5tYXgoMCwgYy5mdW5ndXMgLSAoYy5jbzIgLSA3NSkgKiAwLjA2ICogZHQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRXNjb3ZvcHNpcyBtb2xkIGR5bmFtaWNzXG4gICAgICAgIGlmIChjLm1vbGQgPiAwLjIpIHtcbiAgICAgICAgICBjb25zdCBtb2xkU3ByZWFkID0gKDAuNTUgKyBjLmNvMiAqIDAuMDE1ICsgYy53YXN0ZSAqIDAuMDE0KSAqIGR0O1xuICAgICAgICAgIGNvbnN0IGFudGliaW90aWNTdXBwcmVzcyA9IHNoYXJlR2FyZGVuZXJzICogMC43MiAqIGR0O1xuICAgICAgICAgIGNvbnN0IGd1YXJkU3BvdEJvbnVzID0gZ3VhcmRDb3VudCAqIDAuMDggKiBkdDtcbiAgICAgICAgICBjb25zdCB0cmFzaENsZWFuID0gc2hhcmVUcmFzaCAqIDAuMzUgKiBkdDtcblxuICAgICAgICAgIGNvbnN0IG5ldE1vbGQgPSBtb2xkU3ByZWFkIC0gKGFudGliaW90aWNTdXBwcmVzcyArIGd1YXJkU3BvdEJvbnVzICsgdHJhc2hDbGVhbik7XG4gICAgICAgICAgaWYgKGFudGliaW90aWNTdXBwcmVzcyA+IDAuMDEpIHtcbiAgICAgICAgICAgIGMuYmlvR2xvd1RpbWVyID0gMC40NTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3QgcHJldk1vbGQgPSBjLm1vbGQ7XG4gICAgICAgICAgYy5tb2xkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBjLm1vbGQgKyBuZXRNb2xkKSk7XG4gICAgICAgICAgaWYgKHByZXZNb2xkID4gYy5tb2xkKSB7XG4gICAgICAgICAgICB0aGlzLm1vbGRQdXJnZWQgKz0gKHByZXZNb2xkIC0gYy5tb2xkKSAqIDAuMjU7XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIE1vbGQgY29uc3VtZXMgZnVuZ3VzXG4gICAgICAgICAgYy5mdW5ndXMgPSBNYXRoLm1heCgwLCBjLmZ1bmd1cyAtIGMubW9sZCAqIDAuMDMyICogZHQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGMudHlwZSA9PT0gJ3dhc3RlJykge1xuICAgICAgICBjb25zdCBjbzJHZW4gPSAwLjUgKyBjLndhc3RlICogMC4wMjU7XG4gICAgICAgIGNvbnN0IGNvMlZlbnQgPSBjLmFpcmZsb3cgKiAyLjU7XG4gICAgICAgIGMuY28yID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDEwMCwgYy5jbzIgKyAoY28yR2VuIC0gY28yVmVudCkgKiBkdCkpO1xuICAgICAgICAvLyBWYXVsdHMgc2xvd2x5IGRlY29tcG9zZSB3YXN0ZSB3aGVuIHZlbnRpbGF0ZWRcbiAgICAgICAgY29uc3QgZGVjb21wID0gKDAuMzUgKyBjLmFpcmZsb3cgKiAwLjU1KSAqIGR0O1xuICAgICAgICBjLndhc3RlID0gTWF0aC5tYXgoMCwgYy53YXN0ZSAtIGRlY29tcCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSWYgYWxsIHdhc3RlIHZhdWx0cyBhcmUgbmVhciBmdWxsICg+OTIlKSwgd2FybiBtaWxkbHkgdmlhIHNsb3dlciB3YXN0ZSBoYXVsaW5nXG4gICAgaWYgKHZhdWx0cy5sZW5ndGggPT09IDApIHtcbiAgICAgIGZvciAoY29uc3QgZyBvZiBnYXJkZW5zKSB7XG4gICAgICAgIGcud2FzdGUgPSBNYXRoLm1pbigxMDAsIGcud2FzdGUgKyAwLjE1ICogZHQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRmxpZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZmx5U3Bhd25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5mbHlTcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5mbGllcy5sZW5ndGggPCAyKSB7XG4gICAgICB0aGlzLmZseVNwYXduVGltZXIgPSBNYXRoLm1heCgxNSwgMjggLSB0aGlzLmVsYXBzZWRTZWNvbmRzICogMC4wNCk7XG4gICAgICBjb25zdCBzaWRlID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IC0xIDogMTtcbiAgICAgIGNvbnN0IGZseTogUGhvcmlkRmx5ID0ge1xuICAgICAgICBpZDogdGhpcy5uZXh0Rmx5SWQrKyxcbiAgICAgICAgeDogc2lkZSA8IDAgPyA2MCA6IFdPUkxEX1cgLSA2MCxcbiAgICAgICAgeTogODUgKyBNYXRoLnJhbmRvbSgpICogNTUsXG4gICAgICAgIHZ4OiAwLFxuICAgICAgICB2eTogMCxcbiAgICAgICAgaHA6IDEwMCxcbiAgICAgICAgdGFyZ2V0WDogRU5UUkFOQ0VfWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMyMCxcbiAgICAgICAgdGFyZ2V0WTogU1VSRkFDRV9ZIC0gMzQsXG4gICAgICAgIGhhcmFzc1RpbWVyOiAwLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZmxpZXMucHVzaChmbHkpO1xuICAgICAgdGhpcy5wdXNoRXZlbnQoe1xuICAgICAgICB0eXBlOiAndG9hc3QnLFxuICAgICAgICBtZXNzYWdlOiAnUGFyYXNpdGljIHBob3JpZCBmbHkgaG92ZXJpbmcgYWJvdmUgdGhlIG5lc3QhIEd1YXJkcyBpbnRlcmNlcHRpbmcuJyxcbiAgICAgICAgdG9uZTogJ3dhcm4nLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgZ3VhcmRzT25TdXJmYWNlID0gdGhpcy5jYXN0ZXMuZ3VhcmRzO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxpZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZseSA9IHRoaXMuZmxpZXNbaV07XG4gICAgICBjb25zdCBkeCA9IGZseS50YXJnZXRYIC0gZmx5Lng7XG4gICAgICBjb25zdCBkeSA9IGZseS50YXJnZXRZIC0gZmx5Lnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuXG4gICAgICBpZiAoZGlzdCA8IDE4KSB7XG4gICAgICAgIGZseS50YXJnZXRYID0gRU5UUkFOQ0VfWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQ0MDtcbiAgICAgICAgZmx5LnRhcmdldFkgPSBTVVJGQUNFX1kgLSAyMiAtIE1hdGgucmFuZG9tKCkgKiA0ODtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gMTA1O1xuICAgICAgICBmbHkudnggPSAoZHggLyBkaXN0KSAqIHNwZWVkO1xuICAgICAgICBmbHkudnkgPSAoZHkgLyBkaXN0KSAqIHNwZWVkICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2Vjb25kcyAqIDkgKyBmbHkuaWQpICogMTg7XG4gICAgICAgIGZseS54ICs9IGZseS52eCAqIGR0O1xuICAgICAgICBmbHkueSArPSBmbHkudnkgKiBkdDtcbiAgICAgIH1cblxuICAgICAgLy8gSGl0Y2hoaWtlciBndWFyZHMgcmVwZWwgZmxpZXNcbiAgICAgIGlmIChndWFyZHNPblN1cmZhY2UgPiAwKSB7XG4gICAgICAgIGZseS5ocCAtPSAoMTQgKyBndWFyZHNPblN1cmZhY2UgKiA5LjUpICogZHQ7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmbHkuaHAgLT0gMyAqIGR0OyAvLyBldmVudHVhbGx5IGxlYXZlc1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB1bmd1YXJkZWQsIGZseSBoYXJhc3NlcyBjdXR0ZXJzIGFuZCBjYW4gc2VlZCBtb2xkIHNwb3Jlc1xuICAgICAgZmx5LmhhcmFzc1RpbWVyICs9IGR0O1xuICAgICAgaWYgKGZseS5oYXJhc3NUaW1lciA+PSA1LjUpIHtcbiAgICAgICAgZmx5LmhhcmFzc1RpbWVyID0gMDtcbiAgICAgICAgaWYgKGd1YXJkc09uU3VyZmFjZSA8IDIpIHtcbiAgICAgICAgICBjb25zdCBnYXJkZW5zID0gdGhpcy5jaGFtYmVycy5maWx0ZXIoKGMpID0+IGMudHlwZSA9PT0gJ2dhcmRlbicgJiYgYy5mdW5ndXMgPiA1KTtcbiAgICAgICAgICBpZiAoZ2FyZGVucy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgICBjb25zdCBnID0gZ2FyZGVuc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBnYXJkZW5zLmxlbmd0aCldO1xuICAgICAgICAgICAgZy5tb2xkID0gTWF0aC5taW4oMTAwLCBnLm1vbGQgKyA2KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGZseS5ocCA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmxpZXNTd2F0dGVkICs9IDE7XG4gICAgICAgIHRoaXMucHVzaEV2ZW50KHsgdHlwZTogJ3NmeCcsIHNmeDogJ3N3YXQnIH0pO1xuICAgICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdwYXJ0aWNsZXMnLCB4OiBmbHkueCwgeTogZmx5LnksIGNvbG9yOiAweGY1YzU2YiwgY291bnQ6IDEwIH0pO1xuICAgICAgICB0aGlzLmZsaWVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhhdGNoaW5nQW5kRW5kU3RhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGdhcmRlbnMgPSB0aGlzLmNoYW1iZXJzLmZpbHRlcigoYykgPT4gYy50eXBlID09PSAnZ2FyZGVuJyk7XG4gICAgY29uc3QgdG90YWxGdW5ndXMgPSBnYXJkZW5zLnJlZHVjZSgoYWNjLCBjKSA9PiBhY2MgKyBjLmZ1bmd1cywgMCk7XG4gICAgY29uc3QgYnJvb2QgPSB0aGlzLmNoYW1iZXJzLmZpbmQoKGMpID0+IGMudHlwZSA9PT0gJ2Jyb29kJyk7XG5cbiAgICAvLyBDb2xvbnkgaGF0Y2hlcyBuZXcgYW50cyBmcm9tIGZ1bmdhbCBiaW9tYXNzIHdoZW4gZ2FyZGVucyBhcmUgYWxpdmVcbiAgICBpZiAodG90YWxGdW5ndXMgPiAxNSAmJiB0aGlzLmJpb21hc3MgPj0gMTApIHtcbiAgICAgIGNvbnN0IGhhdGNoUmF0ZSA9IDAuMTQgKyBNYXRoLm1pbigwLjQ1LCB0b3RhbEZ1bmd1cyAqIDAuMDAyMik7XG4gICAgICB0aGlzLmhhdGNoVGltZXIgKz0gZHQgKiBoYXRjaFJhdGU7XG4gICAgICBpZiAodGhpcy5oYXRjaFRpbWVyID49IDEpIHtcbiAgICAgICAgdGhpcy5oYXRjaFRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5iaW9tYXNzID0gTWF0aC5tYXgoMCwgdGhpcy5iaW9tYXNzIC0gNCk7XG4gICAgICAgIC8vIFNtYXJ0IGF1dG8tYXNzaWduIG5ldyB3b3JrZXIgdG8ga2VlcCByYXRpb3MgaGVhbHRoeVxuICAgICAgICBjb25zdCBuZXh0Q2FzdGUgPSB0aGlzLnBpY2tCZXN0Q2FzdGVGb3JOZXdBbnQoKTtcbiAgICAgICAgdGhpcy5jYXN0ZXNbbmV4dENhc3RlXSArPSAxO1xuICAgICAgICB0aGlzLnNwYXduQW50QWdlbnQobmV4dENhc3RlKTtcbiAgICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnaGF0Y2gnIH0pO1xuICAgICAgICBpZiAoYnJvb2QpIHtcbiAgICAgICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdwYXJ0aWNsZXMnLCB4OiBicm9vZC54LCB5OiBicm9vZC55LCBjb2xvcjogMHg2ZWYzZDYsIGNvdW50OiA4IH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgTG9zcyBDb25kaXRpb25cbiAgICBpZiAoZ2FyZGVucy5sZW5ndGggPT09IDAgfHwgdG90YWxGdW5ndXMgPD0gMC4xKSB7XG4gICAgICB0aGlzLnN0YXJ2ZVRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMuc3RhcnZlVGltZXIgPj0gMi41KSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgdGhpcy5sb3NzUmVhc29uID0gJ0FsbCBmdW5ndXMgZ2FyZGVucyBwZXJpc2hlZCBmcm9tIG5lZ2xlY3QsIENPMiBidWlsZHVwLCBvciBFc2Nvdm9wc2lzIG1vbGQuJztcbiAgICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnZ2FtZW92ZXInIH0pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhcnZlVGltZXIgPSAwO1xuICAgIH1cblxuICAgIC8vIENoZWNrIFZpY3RvcnkgQ29uZGl0aW9uXG4gICAgaWYgKFxuICAgICAgIXRoaXMuZW5kbGVzc01vZGUgJiZcbiAgICAgIHRoaXMuZ2V0VG90YWxBbnRzKCkgPj0gVEFSR0VUX0FOVFMgJiZcbiAgICAgIHRoaXMuZ2V0VGhyaXZpbmdHYXJkZW5zKCkgPj0gVEFSR0VUX0dBUkRFTlNcbiAgICApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAndmljdG9yeScgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwaWNrQmVzdENhc3RlRm9yTmV3QW50KCk6IENhc3RlSWQge1xuICAgIGNvbnN0IHRvdGFsID0gTWF0aC5tYXgoMSwgdGhpcy5nZXRUb3RhbEFudHMoKSk7XG4gICAgY29uc3QgdGFyZ2V0czogUmVjb3JkPENhc3RlSWQsIG51bWJlcj4gPSB7XG4gICAgICBjdXR0ZXJzOiAwLjMwLFxuICAgICAgZ3VhcmRzOiAwLjE1LFxuICAgICAgZ2FyZGVuZXJzOiAwLjM1LFxuICAgICAgdHJhc2g6IDAuMjAsXG4gICAgfTtcbiAgICBsZXQgYmVzdDogQ2FzdGVJZCA9ICdnYXJkZW5lcnMnO1xuICAgIGxldCBtYXhEZWZpY2l0ID0gLTk5OTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgWydjdXR0ZXJzJywgJ2d1YXJkcycsICdnYXJkZW5lcnMnLCAndHJhc2gnXSBhcyBDYXN0ZUlkW10pIHtcbiAgICAgIGNvbnN0IGRlZmljaXQgPSB0YXJnZXRzW2NdIC0gdGhpcy5jYXN0ZXNbY10gLyB0b3RhbDtcbiAgICAgIGlmIChkZWZpY2l0ID4gbWF4RGVmaWNpdCkge1xuICAgICAgICBtYXhEZWZpY2l0ID0gZGVmaWNpdDtcbiAgICAgICAgYmVzdCA9IGM7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbnRBZ2VudHMoZHQ6IG51bWJlciwgYXBwbHlFY29ub215OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZ2FyZGVucyA9IHRoaXMuY2hhbWJlcnMuZmlsdGVyKChjKSA9PiBjLnR5cGUgPT09ICdnYXJkZW4nKTtcbiAgICBjb25zdCB2YXVsdHMgPSB0aGlzLmNoYW1iZXJzLmZpbHRlcigoYykgPT4gYy50eXBlID09PSAnd2FzdGUnKTtcbiAgICBjb25zdCBicm9vZCA9IHRoaXMuY2hhbWJlcnMuZmluZCgoYykgPT4gYy50eXBlID09PSAnYnJvb2QnKTtcblxuICAgIGZvciAoY29uc3QgYW50IG9mIHRoaXMuYW50cykge1xuICAgICAgaWYgKGFudC5iaW9BdXJhVGltZXIgPiAwKSBhbnQuYmlvQXVyYVRpbWVyID0gTWF0aC5tYXgoMCwgYW50LmJpb0F1cmFUaW1lciAtIGR0KTtcblxuICAgICAgLy8gRm9sbG93IHdheXBvaW50cyBpZiBhbnlcbiAgICAgIGlmIChhbnQud2F5cG9pbnRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3Qgd3AgPSBhbnQud2F5cG9pbnRzWzBdO1xuICAgICAgICBjb25zdCBkeCA9IHdwLnggLSBhbnQueDtcbiAgICAgICAgY29uc3QgZHkgPSB3cC55IC0gYW50Lnk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gYW50LmNhc3RlID09PSAnZ3VhcmRzJyA/IDExMiA6IGFudC5jYXJnbyAhPT0gJ25vbmUnID8gNzYgOiA5NDtcblxuICAgICAgICBpZiAoZGlzdCA8IDgpIHtcbiAgICAgICAgICBhbnQueCA9IHdwLng7XG4gICAgICAgICAgYW50LnkgPSB3cC55O1xuICAgICAgICAgIGFudC53YXlwb2ludHMuc2hpZnQoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBhbnQudnggPSAoZHggLyBkaXN0KSAqIHNwZWVkO1xuICAgICAgICAgIGFudC52eSA9IChkeSAvIGRpc3QpICogc3BlZWQ7XG4gICAgICAgICAgYW50LnggKz0gYW50LnZ4ICogZHQ7XG4gICAgICAgICAgYW50LnkgKz0gYW50LnZ5ICogZHQ7XG4gICAgICAgICAgaWYgKE1hdGguYWJzKGFudC52eCkgPiA0KSB7XG4gICAgICAgICAgICBhbnQuZmFjaW5nID0gYW50LnZ4ID49IDAgPyAxIDogLTE7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBTdGF0ZSBtYWNoaW5lIG9uY2UgZGVzdGluYXRpb24gcmVhY2hlZFxuICAgICAgYW50LnN0YXRlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAoYW50LnN0YXRlVGltZXIgPiAwKSBjb250aW51ZTtcblxuICAgICAgaWYgKGFudC5jYXN0ZSA9PT0gJ2N1dHRlcnMnKSB7XG4gICAgICAgIGlmIChhbnQuc3RhdGUgPT09ICd0b19zdXJmYWNlJykge1xuICAgICAgICAgIGFudC5zdGF0ZSA9ICdoYXJ2ZXN0aW5nJztcbiAgICAgICAgICBhbnQuc3RhdGVUaW1lciA9IDAuOTtcbiAgICAgICAgICBhbnQuY2FyZ28gPSAnbGVhZic7XG4gICAgICAgICAgaWYgKGFwcGx5RWNvbm9teSAmJiBNYXRoLnJhbmRvbSgpIDwgMC4yNSkge1xuICAgICAgICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnc25pcCcgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKGFudC5zdGF0ZSA9PT0gJ2hhcnZlc3RpbmcnKSB7XG4gICAgICAgICAgLy8gUGljayBnYXJkZW4gbmVlZGluZyBjb21wb3N0IG1vc3RcbiAgICAgICAgICBjb25zdCB0YXJnZXQgPSBbLi4uZ2FyZGVuc10uc29ydCgoYSwgYikgPT4gYS5jb21wb3N0IC0gYi5jb21wb3N0KVswXTtcbiAgICAgICAgICBpZiAodGFyZ2V0ICYmIGJyb29kKSB7XG4gICAgICAgICAgICBhbnQudGFyZ2V0Q2hhbWJlcklkID0gdGFyZ2V0LmlkO1xuICAgICAgICAgICAgYW50LnN0YXRlID0gJ3RvX2dhcmRlbic7XG4gICAgICAgICAgICBhbnQud2F5cG9pbnRzID0gW1xuICAgICAgICAgICAgICB7IHg6IEVOVFJBTkNFX1gsIHk6IFNVUkZBQ0VfWSB9LFxuICAgICAgICAgICAgICB7IHg6IGJyb29kLngsIHk6IGJyb29kLnkgfSxcbiAgICAgICAgICAgICAgeyB4OiB0YXJnZXQueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQ0LCB5OiB0YXJnZXQueSArIDE0IH0sXG4gICAgICAgICAgICBdO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBhbnQuc3RhdGVUaW1lciA9IDE7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEFycml2ZWQgYXQgZ2FyZGVuIFx1MjAxNCBkZXBvc2l0IGxlYWYgY29tcG9zdFxuICAgICAgICAgIGlmIChhcHBseUVjb25vbXkgJiYgYW50LmNhcmdvID09PSAnbGVhZicgJiYgYW50LnRhcmdldENoYW1iZXJJZCkge1xuICAgICAgICAgICAgY29uc3QgZyA9IGdhcmRlbnMuZmluZCgoYykgPT4gYy5pZCA9PT0gYW50LnRhcmdldENoYW1iZXJJZCk7XG4gICAgICAgICAgICBpZiAoZykge1xuICAgICAgICAgICAgICBnLmNvbXBvc3QgPSBNYXRoLm1pbigxMDAsIGcuY29tcG9zdCArIDcuNSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIGFudC5jYXJnbyA9ICdub25lJztcbiAgICAgICAgICBhbnQuc3RhdGUgPSAndG9fc3VyZmFjZSc7XG4gICAgICAgICAgY29uc3QgY2Fub3B5WCA9IENBTk9QWV9QT1NJVElPTlNbYW50LmlkICUgQ0FOT1BZX1BPU0lUSU9OUy5sZW5ndGhdICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNTA7XG4gICAgICAgICAgYW50LndheXBvaW50cyA9IFtcbiAgICAgICAgICAgIC4uLihicm9vZCA/IFt7IHg6IGJyb29kLngsIHk6IGJyb29kLnkgfV0gOiBbXSksXG4gICAgICAgICAgICB7IHg6IEVOVFJBTkNFX1gsIHk6IFNVUkZBQ0VfWSB9LFxuICAgICAgICAgICAgeyB4OiBjYW5vcHlYLCB5OiBTVVJGQUNFX1kgLSA0IH0sXG4gICAgICAgICAgXTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhbnQuY2FzdGUgPT09ICdnYXJkZW5lcnMnKSB7XG4gICAgICAgIC8vIFBhdHJvbCBpbnNpZGUgZnVuZ3VzIGdhcmRlbnMsIHByaW9yaXRpemluZyBhbnkgd2l0aCBtb2xkXG4gICAgICAgIGNvbnN0IG1vbGR5ID0gZ2FyZGVucy5maWx0ZXIoKGcpID0+IGcubW9sZCA+IDMpLnNvcnQoKGEsIGIpID0+IGIubW9sZCAtIGEubW9sZClbMF07XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IG1vbGR5ID8/IGdhcmRlbnNbYW50LmlkICUgTWF0aC5tYXgoMSwgZ2FyZGVucy5sZW5ndGgpXTtcbiAgICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICAgIGFudC50YXJnZXRDaGFtYmVySWQgPSB0YXJnZXQuaWQ7XG4gICAgICAgICAgYW50LnN0YXRlID0gJ3RlbmRpbmcnO1xuICAgICAgICAgIGFudC5zdGF0ZVRpbWVyID0gMS4xICsgTWF0aC5yYW5kb20oKSAqIDEuMTtcbiAgICAgICAgICBpZiAodGFyZ2V0Lm1vbGQgPiAzIHx8IE1hdGgucmFuZG9tKCkgPCAwLjM1KSB7XG4gICAgICAgICAgICBhbnQuYmlvQXVyYVRpbWVyID0gMS4wO1xuICAgICAgICAgICAgaWYgKGFwcGx5RWNvbm9teSAmJiB0YXJnZXQubW9sZCA+IDUgJiYgTWF0aC5yYW5kb20oKSA8IDAuMikge1xuICAgICAgICAgICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdzZngnLCBzZng6ICdiaW8nIH0pO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCBuZWFyVGFyZ2V0ID0gTWF0aC5oeXBvdChhbnQueCAtIHRhcmdldC54LCBhbnQueSAtIHRhcmdldC55KSA8IDEyMDtcbiAgICAgICAgICBhbnQud2F5cG9pbnRzID0gbmVhclRhcmdldFxuICAgICAgICAgICAgPyBbeyB4OiB0YXJnZXQueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqICh0YXJnZXQucnggKiAxLjEpLCB5OiB0YXJnZXQueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqICh0YXJnZXQucnkgKiAwLjY1KSB9XVxuICAgICAgICAgICAgOiBbXG4gICAgICAgICAgICAgICAgLi4uKGJyb29kID8gW3sgeDogYnJvb2QueCwgeTogYnJvb2QueSB9XSA6IFtdKSxcbiAgICAgICAgICAgICAgICB7IHg6IHRhcmdldC54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDAsIHk6IHRhcmdldC55ICsgOCB9LFxuICAgICAgICAgICAgICBdO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFudC5jYXN0ZSA9PT0gJ3RyYXNoJykge1xuICAgICAgICBpZiAoYW50LnN0YXRlICE9PSAndG9fd2FzdGUnKSB7XG4gICAgICAgICAgLy8gUGljayBkaXJ0aWVzdCBvciBtb2xkaWVzdCBnYXJkZW5cbiAgICAgICAgICBjb25zdCBkaXJ0eSA9IFsuLi5nYXJkZW5zXS5zb3J0KChhLCBiKSA9PiAoYi53YXN0ZSArIGIubW9sZCAqIDEuNSkgLSAoYS53YXN0ZSArIGEubW9sZCAqIDEuNSkpWzBdO1xuICAgICAgICAgIGNvbnN0IHZhdWx0ID0gWy4uLnZhdWx0c10uc29ydCgoYSwgYikgPT4gYS53YXN0ZSAtIGIud2FzdGUpWzBdO1xuICAgICAgICAgIGlmIChkaXJ0eSAmJiB2YXVsdCkge1xuICAgICAgICAgICAgY29uc3QgYXRHYXJkZW4gPSBNYXRoLmh5cG90KGFudC54IC0gZGlydHkueCwgYW50LnkgLSBkaXJ0eS55KSA8IDExMDtcbiAgICAgICAgICAgIGlmICghYXRHYXJkZW4pIHtcbiAgICAgICAgICAgICAgYW50LnRhcmdldENoYW1iZXJJZCA9IGRpcnR5LmlkO1xuICAgICAgICAgICAgICBhbnQuc3RhdGUgPSAndG9fZ2FyZGVuJztcbiAgICAgICAgICAgICAgYW50LndheXBvaW50cyA9IFtcbiAgICAgICAgICAgICAgICAuLi4oYnJvb2QgPyBbeyB4OiBicm9vZC54LCB5OiBicm9vZC55IH1dIDogW10pLFxuICAgICAgICAgICAgICAgIHsgeDogZGlydHkueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQwLCB5OiBkaXJ0eS55ICsgMTggfSxcbiAgICAgICAgICAgICAgXTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIC8vIFBpY2sgdXAgd2FzdGUgb3IgbW9sZCBjbHVtcFxuICAgICAgICAgICAgICBpZiAoYXBwbHlFY29ub215KSB7XG4gICAgICAgICAgICAgICAgaWYgKGRpcnR5Lm1vbGQgPiA0KSB7XG4gICAgICAgICAgICAgICAgICBkaXJ0eS5tb2xkID0gTWF0aC5tYXgoMCwgZGlydHkubW9sZCAtIDQuNSk7XG4gICAgICAgICAgICAgICAgICB0aGlzLm1vbGRQdXJnZWQgKz0gMTtcbiAgICAgICAgICAgICAgICAgIGFudC5jYXJnbyA9ICdtb2xkJztcbiAgICAgICAgICAgICAgICB9IGVsc2UgaWYgKGRpcnR5Lndhc3RlID4gMykge1xuICAgICAgICAgICAgICAgICAgZGlydHkud2FzdGUgPSBNYXRoLm1heCgwLCBkaXJ0eS53YXN0ZSAtIDYuNSk7XG4gICAgICAgICAgICAgICAgICBhbnQuY2FyZ28gPSAnd2FzdGUnO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBhbnQuY2FyZ28gPSAnd2FzdGUnO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIGFudC50YXJnZXRDaGFtYmVySWQgPSB2YXVsdC5pZDtcbiAgICAgICAgICAgICAgYW50LnN0YXRlID0gJ3RvX3dhc3RlJztcbiAgICAgICAgICAgICAgYW50LndheXBvaW50cyA9IFt7IHg6IHZhdWx0LnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA1MiwgeTogdmF1bHQueSArIDEyIH1dO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBhbnQuc3RhdGVUaW1lciA9IDEuMjtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gRGVwb3NpdCBpbiB3YXN0ZSB2YXVsdFxuICAgICAgICAgIGlmIChhcHBseUVjb25vbXkgJiYgYW50LmNhcmdvICE9PSAnbm9uZScgJiYgYW50LnRhcmdldENoYW1iZXJJZCkge1xuICAgICAgICAgICAgY29uc3QgdiA9IHZhdWx0cy5maW5kKChjKSA9PiBjLmlkID09PSBhbnQudGFyZ2V0Q2hhbWJlcklkKTtcbiAgICAgICAgICAgIGlmICh2KSB2Lndhc3RlID0gTWF0aC5taW4oMTAwLCB2Lndhc3RlICsgNS41KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgYW50LmNhcmdvID0gJ25vbmUnO1xuICAgICAgICAgIGFudC5zdGF0ZSA9ICd0b19nYXJkZW4nO1xuICAgICAgICAgIGFudC5zdGF0ZVRpbWVyID0gMC40O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBIaXRjaGhpa2VyIEd1YXJkczogcGF0cm9sIHN1cmZhY2UgZW50cmFuY2UgYW5kIHVwcGVyIHR1bm5lbHNcbiAgICAgICAgYW50LnN0YXRlID0gJ3BhdHJvbCc7XG4gICAgICAgIGFudC5zdGF0ZVRpbWVyID0gMC42ICsgTWF0aC5yYW5kb20oKSAqIDAuODtcbiAgICAgICAgY29uc3QgZ29TdXJmYWNlID0gTWF0aC5yYW5kb20oKSA8IDAuNjggfHwgdGhpcy5mbGllcy5sZW5ndGggPiAwO1xuICAgICAgICBpZiAoZ29TdXJmYWNlKSB7XG4gICAgICAgICAgY29uc3QgdGFyZ2V0WCA9IHRoaXMuZmxpZXMubGVuZ3RoID4gMFxuICAgICAgICAgICAgPyBNYXRoLm1heCgxNTAsIE1hdGgubWluKFdPUkxEX1cgLSAxNTAsIHRoaXMuZmxpZXNbMF0ueCkpXG4gICAgICAgICAgICA6IEVOVFJBTkNFX1ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NjA7XG4gICAgICAgICAgYW50LndheXBvaW50cyA9IFtcbiAgICAgICAgICAgIC4uLihhbnQueSA+IFNVUkZBQ0VfWSArIDQwICYmIGJyb29kID8gW3sgeDogYnJvb2QueCwgeTogYnJvb2QueSB9LCB7IHg6IEVOVFJBTkNFX1gsIHk6IFNVUkZBQ0VfWSB9XSA6IFtdKSxcbiAgICAgICAgICAgIHsgeDogdGFyZ2V0WCwgeTogU1VSRkFDRV9ZIC0gMyB9LFxuICAgICAgICAgIF07XG4gICAgICAgIH0gZWxzZSBpZiAoYnJvb2QpIHtcbiAgICAgICAgICBjb25zdCBnID0gZ2FyZGVuc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBnYXJkZW5zLmxlbmd0aCldO1xuICAgICAgICAgIGFudC53YXlwb2ludHMgPSBnXG4gICAgICAgICAgICA/IFt7IHg6IEVOVFJBTkNFX1gsIHk6IFNVUkZBQ0VfWSB9LCB7IHg6IGJyb29kLngsIHk6IGJyb29kLnkgfSwgeyB4OiBnLngsIHk6IGcueSB9XVxuICAgICAgICAgICAgOiBbeyB4OiBFTlRSQU5DRV9YLCB5OiBTVVJGQUNFX1kgfSwgeyB4OiBicm9vZC54LCB5OiBicm9vZC55IH1dO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZGRDaGFtYmVySW50ZXJuYWwoXG4gICAgdHlwZTogQ2hhbWJlclR5cGUsXG4gICAgbmFtZTogc3RyaW5nLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgcng6IG51bWJlcixcbiAgICByeTogbnVtYmVyLFxuICApOiBDaGFtYmVyIHtcbiAgICBjb25zdCBjaGFtYmVyOiBDaGFtYmVyID0ge1xuICAgICAgaWQ6IGBjaF8ke3RoaXMubmV4dENoYW1iZXJOdW0rK31gLFxuICAgICAgbmFtZSxcbiAgICAgIHR5cGUsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJ4LFxuICAgICAgcnksXG4gICAgICBmdW5ndXM6IDAsXG4gICAgICBjb21wb3N0OiAwLFxuICAgICAgY28yOiAyMCxcbiAgICAgIHdhc3RlOiAwLFxuICAgICAgbW9sZDogMCxcbiAgICAgIGFpcmZsb3c6IDAuNCxcbiAgICAgIGhhc1NoYWZ0OiBmYWxzZSxcbiAgICAgIGJpb0dsb3dUaW1lcjogMCxcbiAgICB9O1xuICAgIHRoaXMuY2hhbWJlcnMucHVzaChjaGFtYmVyKTtcbiAgICByZXR1cm4gY2hhbWJlcjtcbiAgfVxuXG4gIHByaXZhdGUgYWRkVHVubmVsKFxuICAgIGZyb21JZDogc3RyaW5nLFxuICAgIHRvSWQ6IHN0cmluZyxcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgeDI6IG51bWJlcixcbiAgICB5MjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLnR1bm5lbHMucHVzaCh7XG4gICAgICBpZDogYHR1bl8ke3RoaXMudHVubmVscy5sZW5ndGggKyAxfWAsXG4gICAgICBmcm9tSWQsXG4gICAgICB0b0lkLFxuICAgICAgeDEsXG4gICAgICB5MSxcbiAgICAgIHgyLFxuICAgICAgeTIsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQW50QWdlbnQoY2FzdGU6IENhc3RlSWQpOiB2b2lkIHtcbiAgICBjb25zdCBicm9vZCA9IHRoaXMuY2hhbWJlcnMuZmluZCgoYykgPT4gYy50eXBlID09PSAnYnJvb2QnKTtcbiAgICBjb25zdCBzdGFydFggPSAoYnJvb2Q/LnggPz8gRU5UUkFOQ0VfWCkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0MDtcbiAgICBjb25zdCBzdGFydFkgPSAoYnJvb2Q/LnkgPz8gMzUwKSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwO1xuXG4gICAgY29uc3QgYWdlbnQ6IEFudEFnZW50ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dEFudElkKyssXG4gICAgICBjYXN0ZSxcbiAgICAgIHg6IHN0YXJ0WCxcbiAgICAgIHk6IHN0YXJ0WSxcbiAgICAgIHZ4OiAwLFxuICAgICAgdnk6IDAsXG4gICAgICBmYWNpbmc6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAxIDogLTEsXG4gICAgICBjYXJnbzogJ25vbmUnLFxuICAgICAgdGFyZ2V0Q2hhbWJlcklkOiBudWxsLFxuICAgICAgc3RhdGU6IGNhc3RlID09PSAnY3V0dGVycycgPyAndG9fc3VyZmFjZScgOiBjYXN0ZSA9PT0gJ2d1YXJkcycgPyAncGF0cm9sJyA6ICd0b19nYXJkZW4nLFxuICAgICAgc3RhdGVUaW1lcjogTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgIHdheXBvaW50czogW10sXG4gICAgICBiaW9BdXJhVGltZXI6IDAsXG4gICAgfTtcbiAgICB0aGlzLmFudHMucHVzaChhZ2VudCk7XG4gIH1cblxuICBwcml2YXRlIHJlYXNzaWduT25lQWdlbnQoZnJvbTogQ2FzdGVJZCwgdG86IENhc3RlSWQpOiB2b2lkIHtcbiAgICBjb25zdCBhZ2VudCA9IHRoaXMuYW50cy5maW5kKChhKSA9PiBhLmNhc3RlID09PSBmcm9tKTtcbiAgICBpZiAoIWFnZW50KSByZXR1cm47XG4gICAgYWdlbnQuY2FzdGUgPSB0bztcbiAgICBhZ2VudC5jYXJnbyA9ICdub25lJztcbiAgICBhZ2VudC53YXlwb2ludHMgPSBbXTtcbiAgICBhZ2VudC5zdGF0ZVRpbWVyID0gMDtcbiAgICBhZ2VudC5zdGF0ZSA9IHRvID09PSAnY3V0dGVycycgPyAndG9fc3VyZmFjZScgOiB0byA9PT0gJ2d1YXJkcycgPyAncGF0cm9sJyA6ICd0b19nYXJkZW4nO1xuICB9XG5cbiAgcHJpdmF0ZSBwdXNoRXZlbnQoZXY6IFNpbUV2ZW50KTogdm9pZCB7XG4gICAgdGhpcy5ldmVudHMucHVzaChldik7XG4gIH1cblxuICBwdWJsaWMgZHJhaW5FdmVudHMoKTogU2ltRXZlbnRbXSB7XG4gICAgaWYgKHRoaXMuZXZlbnRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuICAgIGNvbnN0IG91dCA9IHRoaXMuZXZlbnRzO1xuICAgIHRoaXMuZXZlbnRzID0gW107XG4gICAgcmV0dXJuIG91dDtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIENBTk9QWV9QT1NJVElPTlMsXG4gIENvbG9ueVNpbXVsYXRpb24sXG4gIEVOVFJBTkNFX1gsXG4gIFNVUkZBQ0VfWSxcbiAgV09STERfSCxcbiAgV09STERfVyxcbn0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IE5lc3RBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgTmVzdFVpIH0gZnJvbSAnLi4vdWknO1xuaW1wb3J0IHR5cGUgeyBBbnRBZ2VudCwgQ2hhbWJlciwgUGhvcmlkRmx5IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQ2hhbWJlclZpc3VhbCB7XG4gIGZ1bmd1c1Nwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbW9sZFNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgZ2xvd0NpcmNsZT86IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmludGVyZmFjZSBCdXJzdFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBaXJNb3RlIHtcbiAgc2hhZnRJZDogc3RyaW5nO1xuICB0OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIG9mZnNldFg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE5lc3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBzaW0hOiBDb2xvbnlTaW11bGF0aW9uO1xuICBwdWJsaWMgYXVkaW8hOiBOZXN0QXVkaW87XG4gIHB1YmxpYyB1aSE6IE5lc3RVaTtcblxuICBwcml2YXRlIHNvaWxUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgc2t5R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYXJjaEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHJldmlld0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgcXVlZW5TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2Fub3B5U3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBjaGFtYmVyVmlzdWFscyA9IG5ldyBNYXA8c3RyaW5nLCBDaGFtYmVyVmlzdWFsPigpO1xuICBwcml2YXRlIGFudFNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGZseVNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuXG4gIHByaXZhdGUgYnVyc3RQYXJ0aWNsZXM6IEJ1cnN0UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGFpck1vdGVzOiBBaXJNb3RlW10gPSBbXTtcblxuICBwcml2YXRlIGlzRHJhZ2dpbmdQYW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBjYW1TdGFydFNjcm9sbFggPSAwO1xuICBwcml2YXRlIGNhbVN0YXJ0U2Nyb2xsWSA9IDA7XG4gIHByaXZhdGUgcG9pbnRlck1vdmVkRGlzdCA9IDA7XG4gIHByaXZhdGUgaG92ZXJXb3JsZFggPSBXT1JMRF9XIC8gMjtcbiAgcHJpdmF0ZSBob3ZlcldvcmxkWSA9IFdPUkxEX0ggLyAyO1xuICBwcml2YXRlIGlzUG9pbnRlck92ZXJDYW52YXMgPSBmYWxzZTtcblxuICBwcml2YXRlIHVpU3luY0FjY3VtID0gMDtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ05lc3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBzaW0/OiBDb2xvbnlTaW11bGF0aW9uOyBhdWRpbz86IE5lc3RBdWRpbzsgdWk/OiBOZXN0VWkgfSk6IHZvaWQge1xuICAgIGlmIChkYXRhPy5zaW0pIHRoaXMuc2ltID0gZGF0YS5zaW07XG4gICAgaWYgKGRhdGE/LmF1ZGlvKSB0aGlzLmF1ZGlvID0gZGF0YS5hdWRpbztcbiAgICBpZiAoZGF0YT8udWkpIHRoaXMudWkgPSBkYXRhLnVpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzb2lsX3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NvaWxfdGlsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FudF93b3JrZXInLCAnYXNzZXRzL3Nwcml0ZXMvYW50X3dvcmtlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FudF9xdWVlbicsICdhc3NldHMvc3ByaXRlcy9hbnRfcXVlZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmdW5ndXNfZ2FyZGVuJywgJ2Fzc2V0cy9zcHJpdGVzL2Z1bmd1c19nYXJkZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtb2xkX3BhdGNoJywgJ2Fzc2V0cy9zcHJpdGVzL21vbGRfcGF0Y2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwaG9yaWRfZmx5JywgJ2Fzc2V0cy9zcHJpdGVzL3Bob3JpZF9mbHkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsZWFmX2Nhbm9weScsICdhc3NldHMvc3ByaXRlcy9sZWFmX2Nhbm9weS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBjb250YWluZXJzIGNsZWFubHkgb24gcmVzdGFydFxuICAgIHRoaXMuY2hhbWJlclZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmFudFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmZseVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmNhbm9weVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmJ1cnN0UGFydGljbGVzID0gW107XG4gICAgdGhpcy5haXJNb3RlcyA9IFtdO1xuICAgIHRoaXMuaXNEcmFnZ2luZ1BhbiA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IDA7XG4gICAgdGhpcy5kcmFnU3RhcnRZID0gMDtcbiAgICB0aGlzLmNhbVN0YXJ0U2Nyb2xsWCA9IDA7XG4gICAgdGhpcy5jYW1TdGFydFNjcm9sbFkgPSAwO1xuICAgIHRoaXMucG9pbnRlck1vdmVkRGlzdCA9IDA7XG4gICAgdGhpcy5ob3ZlcldvcmxkWCA9IFdPUkxEX1cgLyAyO1xuICAgIHRoaXMuaG92ZXJXb3JsZFkgPSBXT1JMRF9IIC8gMjtcbiAgICB0aGlzLmlzUG9pbnRlck92ZXJDYW52YXMgPSBmYWxzZTtcbiAgICB0aGlzLnVpU3luY0FjY3VtID0gMDtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcblxuICAgIC8vIFdvcmxkIGNhbWVyYSBib3VuZHNcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgV09STERfVywgV09STERfSCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjZjRlMmM3Jyk7XG5cbiAgICAvLyAxLiBTa3kgJiBTdXJmYWNlIGJhY2tkcm9wIGdyYXBoaWNzXG4gICAgdGhpcy5za3lHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5kcmF3U2t5QW5kU3RyYXRhQmFja2Ryb3AoKTtcblxuICAgIC8vIDIuIFNlYW1sZXNzIHNvaWwgVGlsZVNwcml0ZSBiZWxvdyBzdXJmYWNlXG4gICAgdGhpcy5zb2lsVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCBTVVJGQUNFX1ksIFdPUkxEX1csIFdPUkxEX0ggLSBTVVJGQUNFX1ksICdzb2lsX3RpbGUnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDEpXG4gICAgICAuc2V0QWxwaGEoMC45Mik7XG5cbiAgICAvLyBTdWJ0bGUgZ2VvbG9naWNhbCBzdHJhdGEgc2hhZGluZyBvdmVyIHNvaWxcbiAgICBjb25zdCBzdHJhdGFPdmVybGF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICAvLyBVcHBlciB0ZXJyYWNvdHRhIGxvYW1cbiAgICBzdHJhdGFPdmVybGF5LmZpbGxTdHlsZSgweGQ2N2M1MiwgMC4xNCk7XG4gICAgc3RyYXRhT3ZlcmxheS5maWxsUmVjdCgwLCBTVVJGQUNFX1ksIFdPUkxEX1csIDEzMCk7XG4gICAgLy8gTWlkIG9jaHJlIGNsYXkgKGlkZWFsIGZvciBmdW5ndXMgZ2FyZGVucylcbiAgICBzdHJhdGFPdmVybGF5LmZpbGxTdHlsZSgweDljNWEzNywgMC4xNik7XG4gICAgc3RyYXRhT3ZlcmxheS5maWxsUmVjdCgwLCBTVVJGQUNFX1kgKyAxMzAsIFdPUkxEX1csIDI5MCk7XG4gICAgLy8gRGVlcCBzaWVubmEgdW1iZXIgKGlkZWFsIGZvciB3YXN0ZSB2YXVsdHMpXG4gICAgc3RyYXRhT3ZlcmxheS5maWxsU3R5bGUoMHgzYTIxMTgsIDAuMzQpO1xuICAgIHN0cmF0YU92ZXJsYXkuZmlsbFJlY3QoMCwgU1VSRkFDRV9ZICsgNDIwLCBXT1JMRF9XLCBXT1JMRF9IIC0gU1VSRkFDRV9ZIC0gNDIwKTtcblxuICAgIC8vIFN1YnRsZSBkYXNoZWQgc29pbCB6b25lIGRpdmlkZXJzXG4gICAgc3RyYXRhT3ZlcmxheS5saW5lU3R5bGUoMiwgMHhmN2UzYzMsIDAuMTYpO1xuICAgIHN0cmF0YU92ZXJsYXkubGluZUJldHdlZW4oNDAsIDYxMCwgV09STERfVyAtIDQwLCA2MTApO1xuXG4gICAgLy8gMy4gU3VyZmFjZSBsdXNoIGdyYXNzIHN0cmlwICYgYm90YW5pY2FsIGNhbm9waWVzXG4gICAgY29uc3Qgc3VyZmFjZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICBzdXJmYWNlR3JhcGhpY3MuZmlsbFN0eWxlKDB4N2FiNDc4LCAxKTtcbiAgICBzdXJmYWNlR3JhcGhpY3MuZmlsbFJlY3QoMCwgU1VSRkFDRV9ZIC0gMTAsIFdPUkxEX1csIDE4KTtcbiAgICBzdXJmYWNlR3JhcGhpY3MuZmlsbFN0eWxlKDB4OThjZThjLCAxKTtcbiAgICBzdXJmYWNlR3JhcGhpY3MuZmlsbFJlY3QoMCwgU1VSRkFDRV9ZIC0gMTIsIFdPUkxEX1csIDcpO1xuXG4gICAgLy8gRW50cmFuY2UgbW91bmRcbiAgICBzdXJmYWNlR3JhcGhpY3MuZmlsbFN0eWxlKDB4YzU3NDRjLCAxKTtcbiAgICBzdXJmYWNlR3JhcGhpY3MuZmlsbEVsbGlwc2UoRU5UUkFOQ0VfWCwgU1VSRkFDRV9ZICsgMiwgMTIwLCA0NCk7XG4gICAgc3VyZmFjZUdyYXBoaWNzLmZpbGxTdHlsZSgweGRmOTQ2NywgMSk7XG4gICAgc3VyZmFjZUdyYXBoaWNzLmZpbGxFbGxpcHNlKEVOVFJBTkNFX1gsIFNVUkZBQ0VfWSAtIDQsIDg4LCAyNik7XG5cbiAgICBmb3IgKGNvbnN0IGN4IG9mIENBTk9QWV9QT1NJVElPTlMpIHtcbiAgICAgIGNvbnN0IHBsYW50ID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGN4LCBTVVJGQUNFX1kgLSA0LCAnbGVhZl9jYW5vcHknKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC45NilcbiAgICAgICAgLnNldFNjYWxlKDAuMzYpXG4gICAgICAgIC5zZXREZXB0aCg0KTtcbiAgICAgIHRoaXMuY2Fub3B5U3ByaXRlcy5wdXNoKHBsYW50KTtcbiAgICB9XG5cbiAgICAvLyA0LiBBcmNoaXRlY3R1cmUgbGF5ZXIgKHR1bm5lbHMsIGFpciBzaGFmdHMsIHBhc3RlbCBnZW9tZXRyaWMgY2hhbWJlcnMpXG4gICAgdGhpcy5hcmNoR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gNS4gUXVlZW4gc3ByaXRlIGluIEJyb29kIGNoYW1iZXJcbiAgICBjb25zdCBicm9vZCA9IHRoaXMuc2ltLmNoYW1iZXJzLmZpbmQoKGMpID0+IGMudHlwZSA9PT0gJ2Jyb29kJyk7XG4gICAgdGhpcy5xdWVlblNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoYnJvb2Q/LnggPz8gRU5UUkFOQ0VfWCwgKGJyb29kPy55ID8/IDM0OCkgKyA4LCAnYW50X3F1ZWVuJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjY1KVxuICAgICAgLnNldFNjYWxlKDAuMjIpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gNi4gRlggbGF5ZXIgKGFpcmZsb3cgc3RyZWFtcywgY2FyZ28gYmFkZ2VzLCBhbnRpYmlvdGljIHNwYXJrbGVzLCBtaWNyby1tZXRlcnMpXG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMik7XG5cbiAgICAvLyA3LiBJbnRlcmFjdGl2ZSBEaWcgcHJldmlldyBibHVlcHJpbnRcbiAgICB0aGlzLnByZXZpZXdHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjUpO1xuXG4gICAgLy8gSW5pdGlhbCBzeW5jIG9mIGNoYW1iZXIgc3ByaXRlcyAmIGFpcmZsb3cgbW90ZXNcbiAgICB0aGlzLnN5bmNDaGFtYmVyVmlzdWFscygpO1xuICAgIHRoaXMuc3luY0Fpck1vdGVzKCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGNhbWVyYSBmcmFtaW5nXG4gICAgdGhpcy5maXRDYW1lcmFUb1ZpZXdwb3J0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuZml0Q2FtZXJhVG9WaWV3cG9ydChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICAvLyBJbnB1dCBoYW5kbGVycyAocGFuLCB6b29tLCBjbGljay10by1pbnNwZWN0IG9yIGRpZylcbiAgICB0aGlzLmJpbmRJbnB1dCgpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTa3lBbmRTdHJhdGFCYWNrZHJvcCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5za3lHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG4gICAgLy8gV2FybSBzdW5saXQgc2t5IGJhbmRzXG4gICAgZy5maWxsU3R5bGUoMHhmOWViZDQsIDEpO1xuICAgIGcuZmlsbFJlY3QoMCwgMCwgV09STERfVywgU1VSRkFDRV9ZKTtcbiAgICBnLmZpbGxTdHlsZSgweGZiZTBiZSwgMC43KTtcbiAgICBnLmZpbGxSZWN0KDAsIDk1LCBXT1JMRF9XLCBTVVJGQUNFX1kgLSA5NSk7XG5cbiAgICAvLyBTb2Z0IHBhc3RlbCBzdW4gZGlzY1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZmNWRjLCAwLjg1KTtcbiAgICBnLmZpbGxDaXJjbGUoMTkwLCA3NCwgNDgpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZmYWYwLCAwLjQ1KTtcbiAgICBnLmZpbGxDaXJjbGUoMTkwLCA3NCwgNzQpO1xuXG4gICAgLy8gU29mdCBkaXN0YW50IGhpbGxzXG4gICAgZy5maWxsU3R5bGUoMHhjY2UwYjgsIDAuNjUpO1xuICAgIGcuZmlsbEVsbGlwc2UoMzQwLCBTVVJGQUNFX1kgKyA2LCA0NjAsIDkwKTtcbiAgICBnLmZpbGxFbGxpcHNlKDEwNjAsIFNVUkZBQ0VfWSArIDEwLCA1MjAsIDEwNSk7XG4gICAgZy5maWxsU3R5bGUoMHhiMWNmOWMsIDAuNzIpO1xuICAgIGcuZmlsbEVsbGlwc2UoNzIwLCBTVVJGQUNFX1kgKyA4LCA0MjAsIDcyKTtcbiAgfVxuXG4gIHByaXZhdGUgZml0Q2FtZXJhVG9WaWV3cG9ydCh2dzogbnVtYmVyLCB2aDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbWVyYXM/Lm1haW4gfHwgdncgPD0gMCB8fCB2aCA8PSAwKSByZXR1cm47XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3Qgem9vbVggPSB2dyAvIFdPUkxEX1c7XG4gICAgY29uc3Qgem9vbVkgPSB2aCAvIFdPUkxEX0g7XG4gICAgLy8gRnJhbWUgdGhlIGNyb3NzLXNlY3Rpb24gY29tZm9ydGFibHkgd2hpbGUgYWx3YXlzIGNvdmVyaW5nIGZ1bGwgdmlld3BvcnQgd2lkdGhcbiAgICBjb25zdCBiYXNlWm9vbSA9IE1hdGgubWF4KHpvb21YLCBNYXRoLm1pbih6b29tWCwgem9vbVkpICogMS4wNCk7XG4gICAgY29uc3QgY2xhbXBlZFpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChiYXNlWm9vbSwgMC40OCwgMS4zNSk7XG4gICAgY2FtLnNldFpvb20oY2xhbXBlZFpvb20pO1xuICAgIGNhbS5jZW50ZXJPbihXT1JMRF9XIC8gMiwgV09STERfSCAvIDIgKyAxMik7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5pc1BvaW50ZXJPdmVyQ2FudmFzID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuaG92ZXJXb3JsZFggPSB3b3JsZFB0Lng7XG4gICAgICB0aGlzLmhvdmVyV29ybGRZID0gd29ybGRQdC55O1xuXG4gICAgICB0aGlzLmlzRHJhZ2dpbmdQYW4gPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5kcmFnU3RhcnRZID0gcG9pbnRlci55O1xuICAgICAgdGhpcy5jYW1TdGFydFNjcm9sbFggPSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxYO1xuICAgICAgdGhpcy5jYW1TdGFydFNjcm9sbFkgPSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxZO1xuICAgICAgdGhpcy5wb2ludGVyTW92ZWREaXN0ID0gMDtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmlzUG9pbnRlck92ZXJDYW52YXMgPSB0cnVlO1xuICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5ob3ZlcldvcmxkWCA9IHdvcmxkUHQueDtcbiAgICAgIHRoaXMuaG92ZXJXb3JsZFkgPSB3b3JsZFB0Lnk7XG5cbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdQYW4gJiYgcG9pbnRlci5pc0Rvd24pIHtcbiAgICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy5kcmFnU3RhcnRZO1xuICAgICAgICB0aGlzLnBvaW50ZXJNb3ZlZERpc3QgPSBNYXRoLm1heCh0aGlzLnBvaW50ZXJNb3ZlZERpc3QsIE1hdGguaHlwb3QoZHgsIGR5KSk7XG4gICAgICAgIGlmICh0aGlzLnBvaW50ZXJNb3ZlZERpc3QgPiA4KSB7XG4gICAgICAgICAgY29uc3QgeiA9IHRoaXMuY2FtZXJhcy5tYWluLnpvb207XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCA9IHRoaXMuY2FtU3RhcnRTY3JvbGxYIC0gZHggLyB6O1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFkgPSB0aGlzLmNhbVN0YXJ0U2Nyb2xsWSAtIGR5IC8gejtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBjb25zdCB3YXNUYXAgPSB0aGlzLnBvaW50ZXJNb3ZlZERpc3QgPD0gMTA7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdQYW4gPSBmYWxzZTtcbiAgICAgIGlmICghd2FzVGFwIHx8IHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuaGFuZGxlV29ybGRUYXAod29ybGRQdC54LCB3b3JsZFB0LnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbignd2hlZWwnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfZ29zOiB1bmtub3duLCBfZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgICBjb25zdCBuZXh0Wm9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKGNhbS56b29tIC0gZHkgKiAwLjAwMDgsIDAuNTIsIDEuNTUpO1xuICAgICAgY2FtLnNldFpvb20obmV4dFpvb20pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXb3JsZFRhcCh3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdG9vbCA9IHRoaXMuc2ltLnRvb2xNb2RlO1xuICAgIGlmICh0b29sID09PSAnaW5zcGVjdCcpIHtcbiAgICAgIGNvbnN0IGNoYW1iZXIgPSB0aGlzLnNpbS5maW5kQ2hhbWJlckF0KHd4LCB3eSwgMjApO1xuICAgICAgdGhpcy5zaW0uc2VsZWN0ZWRDaGFtYmVySWQgPSBjaGFtYmVyID8gY2hhbWJlci5pZCA6IG51bGw7XG4gICAgICBpZiAoY2hhbWJlcikge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnN5bmModGhpcy5zaW0sIHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodG9vbCA9PT0gJ3NoYWZ0Jykge1xuICAgICAgY29uc3Qgb2sgPSB0aGlzLnNpbS5kaWdBaXJTaGFmdEF0KHd4LCB3eSk7XG4gICAgICBpZiAob2spIHtcbiAgICAgICAgdGhpcy5zeW5jQWlyTW90ZXMoKTtcbiAgICAgICAgdGhpcy5zaW0udG9vbE1vZGUgPSAnaW5zcGVjdCc7XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnN5bmModGhpcy5zaW0sIHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodG9vbCA9PT0gJ2dhcmRlbicgfHwgdG9vbCA9PT0gJ3dhc3RlJykge1xuICAgICAgY29uc3Qgb2sgPSB0aGlzLnNpbS5kaWdDaGFtYmVyKHRvb2wsIHd4LCB3eSk7XG4gICAgICBpZiAob2spIHtcbiAgICAgICAgdGhpcy5zeW5jQ2hhbWJlclZpc3VhbHMoKTtcbiAgICAgICAgdGhpcy5zaW0udG9vbE1vZGUgPSAnaW5zcGVjdCc7XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnN5bmModGhpcy5zaW0sIHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcblxuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgIHRoaXMucHJvY2Vzc1NpbUV2ZW50cygpO1xuXG4gICAgdGhpcy5zeW5jQ2hhbWJlclZpc3VhbHMoKTtcbiAgICB0aGlzLnN5bmNBaXJNb3RlcygpO1xuICAgIHRoaXMuc3luY0FudFNwcml0ZXMoKTtcbiAgICB0aGlzLnN5bmNGbHlTcHJpdGVzKCk7XG5cbiAgICAvLyBHZW50bGUgYm90YW5pY2FsICYgcXVlZW4gaWRsZSBtb3Rpb25cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY2Fub3B5U3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5jYW5vcHlTcHJpdGVzW2ldLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDEuNCArIGkgKiAxLjMpICogMC4wMzU7XG4gICAgfVxuICAgIGlmICh0aGlzLnF1ZWVuU3ByaXRlKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMi4yKSAqIDAuMDI1O1xuICAgICAgdGhpcy5xdWVlblNwcml0ZS5zZXRTY2FsZSgwLjIyICogcHVsc2UsIDAuMjIgLyBwdWxzZSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJBcmNoaXRlY3R1cmUoKTtcbiAgICB0aGlzLnJlbmRlckZ4QW5kUGFydGljbGVzKGR0KTtcbiAgICB0aGlzLnJlbmRlckRpZ1ByZXZpZXcoKTtcblxuICAgIHRoaXMudWlTeW5jQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMudWlTeW5jQWNjdW0gPj0gMC4xKSB7XG4gICAgICB0aGlzLnVpU3luY0FjY3VtID0gMDtcbiAgICAgIHRoaXMudWkuc3luYyh0aGlzLnNpbSwgdGhpcy5hdWRpby5pc011dGVkKCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHJvY2Vzc1NpbUV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBldmVudHMgPSB0aGlzLnNpbS5kcmFpbkV2ZW50cygpO1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICBpZiAoZXYudHlwZSA9PT0gJ3NmeCcgJiYgZXYuc2Z4KSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChldi5zZngpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAndG9hc3QnICYmIGV2Lm1lc3NhZ2UpIHtcbiAgICAgICAgdGhpcy51aS5zaG93VG9hc3QoZXYubWVzc2FnZSwgZXYudG9uZSA/PyAnaW5mbycpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAncGFydGljbGVzJyAmJiBldi54ICE9PSB1bmRlZmluZWQgJiYgZXYueSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIGNvbnN0IGNvdW50ID0gZXYuY291bnQgPz8gMTA7XG4gICAgICAgIGNvbnN0IGNvbG9yID0gZXYuY29sb3IgPz8gMHg2ZWYzZDY7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICAgIGNvbnN0IHNwZWVkID0gMjggKyBNYXRoLnJhbmRvbSgpICogNjg7XG4gICAgICAgICAgdGhpcy5idXJzdFBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICAgIHg6IGV2LngsXG4gICAgICAgICAgICB5OiBldi55LFxuICAgICAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gMjAsXG4gICAgICAgICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgICAgIG1heExpZmU6IDAuODUsXG4gICAgICAgICAgICBjb2xvcixcbiAgICAgICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNDaGFtYmVyVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0KHRoaXMuc2ltLmNoYW1iZXJzLm1hcCgoYykgPT4gYy5pZCkpO1xuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMuY2hhbWJlclZpc3VhbHMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHZpcy5mdW5ndXNTcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgICAgdmlzLm1vbGRTcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgICAgdmlzLmdsb3dDaXJjbGU/LmRlc3Ryb3koKTtcbiAgICAgICAgdmlzLmxhYmVsVGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY2hhbWJlclZpc3VhbHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5zaW0uY2hhbWJlcnMpIHtcbiAgICAgIGxldCB2aXMgPSB0aGlzLmNoYW1iZXJWaXN1YWxzLmdldChjLmlkKTtcbiAgICAgIGlmICghdmlzKSB7XG4gICAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoYy54LCBjLnkgLSBjLnJ5IC0gMTQsIGMubmFtZSwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmZGY2ZTknLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzJhMWExNCcsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgICAuc2V0RGVwdGgoMjApO1xuXG4gICAgICAgIHZpcyA9IHsgbGFiZWxUZXh0IH07XG5cbiAgICAgICAgaWYgKGMudHlwZSA9PT0gJ2dhcmRlbicpIHtcbiAgICAgICAgICB2aXMuZ2xvd0NpcmNsZSA9IHRoaXMuYWRkXG4gICAgICAgICAgICAuY2lyY2xlKGMueCwgYy55ICsgNCwgYy5yeCAqIDAuODUsIDB4NTJmNWQzLCAwLjE2KVxuICAgICAgICAgICAgLnNldERlcHRoKDgpO1xuICAgICAgICAgIHZpcy5mdW5ndXNTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAgICAgLmltYWdlKGMueCwgYy55ICsgYy5yeSAqIDAuNjgsICdmdW5ndXNfZ2FyZGVuJylcbiAgICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjk0KVxuICAgICAgICAgICAgLnNldERlcHRoKDEwKTtcbiAgICAgICAgICB2aXMubW9sZFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgICAgICAuaW1hZ2UoYy54ICsgMTQsIGMueSArIGMucnkgKiAwLjU2LCAnbW9sZF9wYXRjaCcpXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC44NSlcbiAgICAgICAgICAgIC5zZXREZXB0aCgxMSlcbiAgICAgICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuY2hhbWJlclZpc3VhbHMuc2V0KGMuaWQsIHZpcyk7XG4gICAgICB9XG5cbiAgICAgIGlmIChjLnR5cGUgPT09ICdnYXJkZW4nICYmIHZpcy5mdW5ndXNTcHJpdGUgJiYgdmlzLm1vbGRTcHJpdGUgJiYgdmlzLmdsb3dDaXJjbGUpIHtcbiAgICAgICAgY29uc3QgaGVhbHRoTm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKGMuZnVuZ3VzIC8gMTAwLCAwLCAxKTtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDIuNiArIGMueCAqIDAuMDEpICogMC4wMztcbiAgICAgICAgdmlzLmZ1bmd1c1Nwcml0ZS5zZXRWaXNpYmxlKGhlYWx0aE5vcm0gPiAwLjAyKTtcbiAgICAgICAgdmlzLmZ1bmd1c1Nwcml0ZS5zZXRTY2FsZSgoMC4xNCArIGhlYWx0aE5vcm0gKiAwLjI1KSAqIHB1bHNlKTtcbiAgICAgICAgdmlzLmZ1bmd1c1Nwcml0ZS5zZXRBbHBoYSgwLjU1ICsgaGVhbHRoTm9ybSAqIDAuNDUpO1xuXG4gICAgICAgIGNvbnN0IGdsb3dBbHBoYSA9ICgwLjA2ICsgaGVhbHRoTm9ybSAqIDAuMjIpICogKDAuOSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjYpICogMC4xMik7XG4gICAgICAgIHZpcy5nbG93Q2lyY2xlLnNldEZpbGxTdHlsZShjLmJpb0dsb3dUaW1lciA+IDAgPyAweGFhZjdmZiA6IDB4NTJmNWQzLCBnbG93QWxwaGEpO1xuICAgICAgICB2aXMuZ2xvd0NpcmNsZS5zZXRTY2FsZSgoMC42ICsgaGVhbHRoTm9ybSAqIDAuNTUpICogcHVsc2UpO1xuXG4gICAgICAgIGNvbnN0IG1vbGROb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoYy5tb2xkIC8gMTAwLCAwLCAxKTtcbiAgICAgICAgdmlzLm1vbGRTcHJpdGUuc2V0VmlzaWJsZShtb2xkTm9ybSA+IDAuMDI1KTtcbiAgICAgICAgdmlzLm1vbGRTcHJpdGUuc2V0U2NhbGUoMC4xMSArIG1vbGROb3JtICogMC4zNCk7XG4gICAgICAgIHZpcy5tb2xkU3ByaXRlLnNldEFscGhhKDAuNyArIG1vbGROb3JtICogMC4zKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNBaXJNb3RlcygpOiB2b2lkIHtcbiAgICBjb25zdCBzaGFmdElkcyA9IG5ldyBTZXQodGhpcy5zaW0uc2hhZnRzLm1hcCgocykgPT4gcy5pZCkpO1xuICAgIHRoaXMuYWlyTW90ZXMgPSB0aGlzLmFpck1vdGVzLmZpbHRlcigobSkgPT4gc2hhZnRJZHMuaGFzKG0uc2hhZnRJZCkpO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2ltLnNoYWZ0cykge1xuICAgICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLmFpck1vdGVzLmZpbHRlcigobSkgPT4gbS5zaGFmdElkID09PSBzLmlkKS5sZW5ndGg7XG4gICAgICBmb3IgKGxldCBpID0gZXhpc3Rpbmc7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgdGhpcy5haXJNb3Rlcy5wdXNoKHtcbiAgICAgICAgICBzaGFmdElkOiBzLmlkLFxuICAgICAgICAgIHQ6IE1hdGgucmFuZG9tKCksXG4gICAgICAgICAgc3BlZWQ6IDAuMzIgKyBNYXRoLnJhbmRvbSgpICogMC4yNCxcbiAgICAgICAgICBvZmZzZXRYOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQW50U3ByaXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0KHRoaXMuc2ltLmFudHMubWFwKChhKSA9PiBhLmlkKSk7XG4gICAgZm9yIChjb25zdCBbaWQsIHNwXSBvZiB0aGlzLmFudFNwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHNwLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5hbnRTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBhbnQgb2YgdGhpcy5zaW0uYW50cykge1xuICAgICAgbGV0IHNwID0gdGhpcy5hbnRTcHJpdGVzLmdldChhbnQuaWQpO1xuICAgICAgaWYgKCFzcCkge1xuICAgICAgICBzcCA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKGFudC54LCBhbnQueSwgJ2FudF93b3JrZXInKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjc1KVxuICAgICAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgICAgIHRoaXMuYW50U3ByaXRlcy5zZXQoYW50LmlkLCBzcCk7XG4gICAgICB9XG4gICAgICB0aGlzLnVwZGF0ZUFudFNwcml0ZVZpc3VhbChzcCwgYW50KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFudFNwcml0ZVZpc3VhbChzcDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlLCBhbnQ6IEFudEFnZW50KTogdm9pZCB7XG4gICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDE0ICsgYW50LmlkKSAqIDEuMjtcbiAgICBzcC5zZXRQb3NpdGlvbihhbnQueCwgYW50LnkgKyBib2IpO1xuICAgIHNwLnNldEZsaXBYKGFudC5mYWNpbmcgPCAwKTtcblxuICAgIC8vIFN1YnRsZSBjYXN0ZSBzY2FsZSAmIHRpbnQgZGlzdGluY3Rpb24gd2hpbGUga2VlcGluZyB0ZXJyYWNvdHRhIGlkZW50aXR5XG4gICAgY29uc3Qgc2NhbGUgPSBhbnQuY2FzdGUgPT09ICdndWFyZHMnID8gMC4xMDUgOiBhbnQuY2FzdGUgPT09ICdjdXR0ZXJzJyA/IDAuMTIgOiAwLjExO1xuICAgIHNwLnNldFNjYWxlKHNjYWxlKTtcblxuICAgIGlmIChhbnQuY2FzdGUgPT09ICdnYXJkZW5lcnMnICYmIGFudC5iaW9BdXJhVGltZXIgPiAwKSB7XG4gICAgICBzcC5zZXRUaW50KDB4YjZmZmYzKTtcbiAgICB9IGVsc2UgaWYgKGFudC5jYXN0ZSA9PT0gJ2d1YXJkcycpIHtcbiAgICAgIHNwLnNldFRpbnQoMHhmZmRmOWUpO1xuICAgIH0gZWxzZSBpZiAoYW50LmNhc3RlID09PSAndHJhc2gnKSB7XG4gICAgICBzcC5zZXRUaW50KDB4ZDhiNGEwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3AuY2xlYXJUaW50KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jRmx5U3ByaXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0KHRoaXMuc2ltLmZsaWVzLm1hcCgoZikgPT4gZi5pZCkpO1xuICAgIGZvciAoY29uc3QgW2lkLCBzcF0gb2YgdGhpcy5mbHlTcHJpdGVzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICBzcC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmx5U3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgZmx5IG9mIHRoaXMuc2ltLmZsaWVzKSB7XG4gICAgICBsZXQgc3AgPSB0aGlzLmZseVNwcml0ZXMuZ2V0KGZseS5pZCk7XG4gICAgICBpZiAoIXNwKSB7XG4gICAgICAgIHNwID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UoZmx5LngsIGZseS55LCAncGhvcmlkX2ZseScpXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgICAuc2V0U2NhbGUoMC4xNClcbiAgICAgICAgICAuc2V0RGVwdGgoMTgpO1xuICAgICAgICB0aGlzLmZseVNwcml0ZXMuc2V0KGZseS5pZCwgc3ApO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVGbHlWaXN1YWwoc3AsIGZseSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGbHlWaXN1YWwoc3A6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSwgZmx5OiBQaG9yaWRGbHkpOiB2b2lkIHtcbiAgICBzcC5zZXRQb3NpdGlvbihmbHkueCwgZmx5LnkpO1xuICAgIHNwLnNldEZsaXBYKGZseS52eCA8IDApO1xuICAgIHNwLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAzNiArIGZseS5pZCkgKiAwLjA4KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQXJjaGl0ZWN0dXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmFyY2hHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyAxLiBUdW5uZWxzICh3YXJtIHRlcnJhY290dGEgb3V0ZXIgcmltICsgc29mdCBjcmVhbSBpbnRlcmlvcilcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy5zaW0udHVubmVscykge1xuICAgICAgZy5saW5lU3R5bGUoMjYsIDB4N2I0NzMwLCAwLjk1KTtcbiAgICAgIGcubGluZUJldHdlZW4odC54MSwgdC55MSwgdC54MiwgdC55Mik7XG4gICAgICBnLmxpbmVTdHlsZSgxOCwgMHhlOGNmYjAsIDAuOTUpO1xuICAgICAgZy5saW5lQmV0d2Vlbih0LngxLCB0LnkxLCB0LngyLCB0LnkyKTtcbiAgICB9XG5cbiAgICAvLyAyLiBDb252ZWN0aW9uIEFpciBTaGFmdHMgKGNvb2wgc2t5LW1pbnQgdmVudGlsYXRpb24gY2hpbW5leXMpXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2ltLnNoYWZ0cykge1xuICAgICAgZy5saW5lU3R5bGUoMjIsIDB4NmM0MjMwLCAwLjk1KTtcbiAgICAgIGcubGluZUJldHdlZW4ocy54MSwgcy55MSwgcy54Miwgcy55Mik7XG4gICAgICBnLmxpbmVTdHlsZSgxNCwgMHhjYmVhZTUsIDAuOTIpO1xuICAgICAgZy5saW5lQmV0d2VlbihzLngxLCBzLnkxLCBzLngyLCBzLnkyKTtcblxuICAgICAgLy8gU3VyZmFjZSB2ZW50aWxhdGlvbiBjaGltbmV5IHR1cnJldFxuICAgICAgZy5maWxsU3R5bGUoMHhjNTc0NGMsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3Qocy54MiAtIDE2LCBTVVJGQUNFX1kgLSAxOCwgMzIsIDIyLCA2KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4YWVmMmU4LCAwLjkpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3Qocy54MiAtIDksIFNVUkZBQ0VfWSAtIDIwLCAxOCwgOCwgMyk7XG4gICAgfVxuXG4gICAgLy8gMy4gUGFzdGVsIEdlb21ldHJpYyBDaGFtYmVyc1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnNpbS5jaGFtYmVycykge1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc2ltLnNlbGVjdGVkQ2hhbWJlcklkID09PSBjLmlkO1xuICAgICAgY29uc3QgYm9yZGVyQ29sb3IgPSBpc1NlbGVjdGVkID8gMHg2ZWYzZDYgOiAweDdhNDYyZjtcbiAgICAgIGNvbnN0IGJvcmRlcldpZHRoID0gaXNTZWxlY3RlZCA/IDYgOiA1O1xuXG4gICAgICAvLyBQYXN0ZWwgaW50ZXJpb3IgZmlsbCBieSBjaGFtYmVyIHR5cGVcbiAgICAgIGxldCBmaWxsID0gMHhmNGUzYzg7XG4gICAgICBpZiAoYy50eXBlID09PSAnYnJvb2QnKSBmaWxsID0gMHhmOGU2YzI7XG4gICAgICBlbHNlIGlmIChjLnR5cGUgPT09ICdnYXJkZW4nKSBmaWxsID0gMHhkY2VjZTI7XG4gICAgICBlbHNlIGlmIChjLnR5cGUgPT09ICd3YXN0ZScpIGZpbGwgPSAweGQ4YzNiODtcblxuICAgICAgLy8gT3V0ZXIgZ2VvbWV0cmljIHJvdW5kZWQgY2hhbWJlclxuICAgICAgZy5maWxsU3R5bGUoYm9yZGVyQ29sb3IsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoYy54IC0gYy5yeCAtIGJvcmRlcldpZHRoLCBjLnkgLSBjLnJ5IC0gYm9yZGVyV2lkdGgsIChjLnJ4ICsgYm9yZGVyV2lkdGgpICogMiwgKGMucnkgKyBib3JkZXJXaWR0aCkgKiAyLCAzNCk7XG4gICAgICBnLmZpbGxTdHlsZShmaWxsLCAwLjk2KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGMueCAtIGMucngsIGMueSAtIGMucnksIGMucnggKiAyLCBjLnJ5ICogMiwgMzApO1xuXG4gICAgICAvLyBTdWJ0bGUgd2FybSBmbG9vciBsZWRnZSBpbnNpZGUgY2hhbWJlclxuICAgICAgZy5maWxsU3R5bGUoMHg4ZTU5M2UsIDAuMjUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoYy54IC0gYy5yeCArIDEyLCBjLnkgKyBjLnJ5IC0gMTYsIChjLnJ4IC0gMTIpICogMiwgMTIsIDYpO1xuXG4gICAgICAvLyBIaWdoIENPMiBoYXp5IHdhcm0gdGludCBpbnNpZGUgY2hhbWJlclxuICAgICAgaWYgKGMuY28yID4gNDgpIHtcbiAgICAgICAgY29uc3QgaGF6ZSA9IFBoYXNlci5NYXRoLkNsYW1wKChjLmNvMiAtIDQ4KSAvIDUyLCAwLCAxKSAqIDAuMzQ7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZDk2YjQzLCBoYXplKTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoYy54IC0gYy5yeCwgYy55IC0gYy5yeSwgYy5yeCAqIDIsIGMucnkgKiAyLCAzMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEJyb29kIGNoYW1iZXIgbGFydmFlIHBvZHNcbiAgICAgIGlmIChjLnR5cGUgPT09ICdicm9vZCcpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmY4ZTYsIDAuOTIpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGx4ID0gYy54IC0gNDQgKyBpICogMTY7XG4gICAgICAgICAgY29uc3QgbHkgPSBjLnkgKyBjLnJ5IC0gMTggKyAoaSAlIDIpICogNDtcbiAgICAgICAgICBnLmZpbGxFbGxpcHNlKGx4LCBseSwgMTIsIDcpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFdhc3RlIHZhdWx0IGZpbGwgcGlsZVxuICAgICAgaWYgKGMudHlwZSA9PT0gJ3dhc3RlJyAmJiBjLndhc3RlID4gMykge1xuICAgICAgICBjb25zdCBwaWxlSCA9IDggKyAoYy53YXN0ZSAvIDEwMCkgKiAoYy5yeSAqIDAuOSk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4N2M1YTRhLCAwLjg1KTtcbiAgICAgICAgZy5maWxsRWxsaXBzZShjLngsIGMueSArIGMucnkgLSAxMCwgYy5yeCAqIDEuNDUsIHBpbGVIKTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHg5YjVhOGUsIDAuMzgpO1xuICAgICAgICBnLmZpbGxFbGxpcHNlKGMueCArIDEyLCBjLnkgKyBjLnJ5IC0gMTIsIGMucnggKiAwLjc1LCBwaWxlSCAqIDAuNTUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnhBbmRQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gMS4gUmlzaW5nIGNvbnZlY3Rpb24gYWlyZmxvdyBtb3RlcyBpbiBBaXIgU2hhZnRzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuYWlyTW90ZXMpIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zaGFmdHMuZmluZCgoc2gpID0+IHNoLmlkID09PSBtLnNoYWZ0SWQpO1xuICAgICAgaWYgKCFzKSBjb250aW51ZTtcbiAgICAgIG0udCA9IChtLnQgKyBtLnNwZWVkICogZHQpICUgMTtcbiAgICAgIGNvbnN0IHggPSBQaGFzZXIuTWF0aC5MaW5lYXIocy54MSwgcy54MiwgbS50KSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0ICsgbS50ICogOCkgKiAzICsgbS5vZmZzZXRYICogMC4zO1xuICAgICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkxpbmVhcihzLnkxLCBzLnkyIC0gMjYsIG0udCk7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGguc2luKG0udCAqIE1hdGguUEkpICogMC44O1xuICAgICAgZy5maWxsU3R5bGUoMHg4OGZmZjAsIGFscGhhKTtcbiAgICAgIGcuZmlsbENpcmNsZSh4LCB5LCAzLjIpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhkNGZmZjgsIGFscGhhICogMC42NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgsIHksIHgsIHkgKyAxMik7XG4gICAgfVxuXG4gICAgLy8gMi4gQW50IGNhcmdvIGJhZGdlcyAmIGFudGliaW90aWMgYmlvLWdsb3dcbiAgICBmb3IgKGNvbnN0IGFudCBvZiB0aGlzLnNpbS5hbnRzKSB7XG4gICAgICBpZiAoYW50LmNhcmdvID09PSAnbGVhZicpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHg2OWI4NmMsIDEpO1xuICAgICAgICBnLmZpbGxFbGxpcHNlKGFudC54ICsgYW50LmZhY2luZyAqIDcsIGFudC55IC0gMTAsIDEyLCA3KTtcbiAgICAgIH0gZWxzZSBpZiAoYW50LmNhcmdvID09PSAnd2FzdGUnKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4N2U1YTQ0LCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGFudC54ICsgYW50LmZhY2luZyAqIDYsIGFudC55IC0gOCwgNC41KTtcbiAgICAgIH0gZWxzZSBpZiAoYW50LmNhcmdvID09PSAnbW9sZCcpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhkOTVjZTAsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYW50LnggKyBhbnQuZmFjaW5nICogNiwgYW50LnkgLSA4LCA1KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGFudC5jYXN0ZSA9PT0gJ2dhcmRlbmVycycgJiYgYW50LmJpb0F1cmFUaW1lciA+IDApIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHg5Y2Y4ZmYsIDAuMzUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYW50LngsIGFudC55IC0gNCwgMTEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIEluLXdvcmxkIG1pY3JvLW1ldGVycyB1bmRlciBlYWNoIGNoYW1iZXJcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5zaW0uY2hhbWJlcnMpIHtcbiAgICAgIGNvbnN0IGJhclcgPSA4NDtcbiAgICAgIGNvbnN0IGJhclggPSBjLnggLSBiYXJXIC8gMjtcbiAgICAgIGNvbnN0IGJhclkgPSBjLnkgKyBjLnJ5ICsgODtcblxuICAgICAgaWYgKGMudHlwZSA9PT0gJ2dhcmRlbicpIHtcbiAgICAgICAgLy8gRnVuZ3VzIGJhciAobWludClcbiAgICAgICAgZy5maWxsU3R5bGUoMHgyMzE2MTEsIDAuNzgpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChiYXJYIC0gMiwgYmFyWSAtIDIsIGJhclcgKyA0LCAxNSwgNSk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4NmVmM2Q2LCAwLjk1KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVyAqIFBoYXNlci5NYXRoLkNsYW1wKGMuZnVuZ3VzIC8gMTAwLCAwLCAxKSwgNSwgMik7XG4gICAgICAgIC8vIENPMiBiYXIgKG9jaHJlL2NvcmFsKVxuICAgICAgICBjb25zdCBjbzJDb2xvciA9IGMuY28yID49IDY1ID8gMHhmMjY0NjQgOiBjLmNvMiA+PSA0NSA/IDB4ZWZiODVjIDogMHg4YmM0OGE7XG4gICAgICAgIGcuZmlsbFN0eWxlKGNvMkNvbG9yLCAwLjk1KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSArIDYsIGJhclcgKiBQaGFzZXIuTWF0aC5DbGFtcChjLmNvMiAvIDEwMCwgMCwgMSksIDUsIDIpO1xuICAgICAgfSBlbHNlIGlmIChjLnR5cGUgPT09ICd3YXN0ZScpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHgyMzE2MTEsIDAuNzgpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChiYXJYIC0gMiwgYmFyWSAtIDIsIGJhclcgKyA0LCA5LCA0KTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhkNjk3NmMsIDAuOTUpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBiYXJXICogUGhhc2VyLk1hdGguQ2xhbXAoYy53YXN0ZSAvIDEwMCwgMCwgMSksIDUsIDIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEJ1cnN0IHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmJ1cnN0UGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5idXJzdFBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmJ1cnN0UGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gOTAgKiBkdDtcbiAgICAgIGNvbnN0IGFscGhhID0gUGhhc2VyLk1hdGguQ2xhbXAocC5saWZlIC8gcC5tYXhMaWZlLCAwLCAxKTtcbiAgICAgIGcuZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIGcuZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogYWxwaGEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRGlnUHJldmlldygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wcmV2aWV3R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5pc1BvaW50ZXJPdmVyQ2FudmFzKSByZXR1cm47XG5cbiAgICBjb25zdCB0b29sID0gdGhpcy5zaW0udG9vbE1vZGU7XG4gICAgaWYgKHRvb2wgPT09ICdpbnNwZWN0JykgcmV0dXJuO1xuXG4gICAgY29uc3QgeCA9IHRoaXMuaG92ZXJXb3JsZFg7XG4gICAgY29uc3QgeSA9IHRoaXMuaG92ZXJXb3JsZFk7XG5cbiAgICBpZiAodG9vbCA9PT0gJ2dhcmRlbicgfHwgdG9vbCA9PT0gJ3dhc3RlJykge1xuICAgICAgY29uc3QgY2hlY2sgPSB0aGlzLnNpbS5jYW5EaWdDaGFtYmVyKHRvb2wsIHgsIHkpO1xuICAgICAgY29uc3QgY29sb3IgPSBjaGVjay5vayA/IDB4NmVmM2Q2IDogMHhmMjY0NjQ7XG4gICAgICBjb25zdCByeCA9IHRvb2wgPT09ICdnYXJkZW4nID8gODggOiA5MDtcbiAgICAgIGNvbnN0IHJ5ID0gdG9vbCA9PT0gJ2dhcmRlbicgPyA1OCA6IDUyO1xuICAgICAgZy5saW5lU3R5bGUoMywgY29sb3IsIDAuOSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHggLSByeCwgeSAtIHJ5LCByeCAqIDIsIHJ5ICogMiwgMzApO1xuICAgICAgZy5maWxsU3R5bGUoY29sb3IsIDAuMTYpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCAtIHJ4LCB5IC0gcnksIHJ4ICogMiwgcnkgKiAyLCAzMCk7XG4gICAgfSBlbHNlIGlmICh0b29sID09PSAnc2hhZnQnKSB7XG4gICAgICBjb25zdCBjaGFtYmVyID1cbiAgICAgICAgdGhpcy5zaW0uZmluZENoYW1iZXJBdCh4LCB5LCAyNikgPz9cbiAgICAgICAgWy4uLnRoaXMuc2ltLmNoYW1iZXJzXS5zb3J0KChhLCBiKSA9PiBNYXRoLmh5cG90KGEueCAtIHgsIGEueSAtIHkpIC0gTWF0aC5oeXBvdChiLnggLSB4LCBiLnkgLSB5KSlbMF07XG4gICAgICBpZiAoIWNoYW1iZXIpIHJldHVybjtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IHRoaXMuc2ltLmJpb21hc3MgPj0gMTI7XG4gICAgICBjb25zdCBjb2xvciA9IGNhbkFmZm9yZCA/IDB4NmVmM2Q2IDogMHhmMjY0NjQ7XG4gICAgICBnLmxpbmVTdHlsZSgxMiwgY29sb3IsIDAuMzgpO1xuICAgICAgZy5saW5lQmV0d2VlbihjaGFtYmVyLngsIGNoYW1iZXIueSAtIGNoYW1iZXIucnkgKiAwLjc1LCBNYXRoLm1heCg5MCwgTWF0aC5taW4oV09STERfVyAtIDkwLCB4KSksIFNVUkZBQ0VfWSk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCBjb2xvciwgMC45NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjaGFtYmVyLngsIGNoYW1iZXIueSwgMTgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29sb255U2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IENhc3RlSWQsIENoYW1iZXIsIFRvb2xNb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVWlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJldHJ5OiAoKSA9PiB2b2lkO1xuICBvbkNvbnRpbnVlRW5kbGVzczogKCkgPT4gdm9pZDtcbiAgb25BbGxvY2F0ZUNhc3RlOiAoY2FzdGU6IENhc3RlSWQsIGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU2VsZWN0VG9vbDogKHRvb2w6IFRvb2xNb2RlKSA9PiB2b2lkO1xuICBvblRvZ2dsZVNwZWVkOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uQ2xvc2VJbnNwZWN0b3I6ICgpID0+IHZvaWQ7XG4gIG9uRGlnU2hhZnRGb3JTZWxlY3RlZDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE5lc3RVaSB7XG4gIHByaXZhdGUgdG9wQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1iYXInKSE7XG4gIHByaXZhdGUgYm90dG9tRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tZG9jaycpITtcbiAgcHJpdmF0ZSB0aXRsZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW1vZGFsJykhO1xuICBwcml2YXRlIGVuZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBpbnNwZWN0b3JDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1jYXJkJykhO1xuICBwcml2YXRlIHRvYXN0QXJlYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1hcmVhJykhO1xuXG4gIHByaXZhdGUgaHVkQW50cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYW50cycpITtcbiAgcHJpdmF0ZSBodWRHYXJkZW5zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1nYXJkZW5zJykhO1xuICBwcml2YXRlIGh1ZEJpb21hc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJpb21hc3MnKSE7XG4gIHByaXZhdGUgaHVkQ28yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jbzInKSE7XG4gIHByaXZhdGUgaHVkTW9sZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbW9sZCcpITtcblxuICBwcml2YXRlIGNudEN1dHRlcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY250LWN1dHRlcnMnKSE7XG4gIHByaXZhdGUgY250R3VhcmRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NudC1ndWFyZHMnKSE7XG4gIHByaXZhdGUgY250R2FyZGVuZXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NudC1nYXJkZW5lcnMnKSE7XG4gIHByaXZhdGUgY250VHJhc2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY250LXRyYXNoJykhO1xuXG4gIHByaXZhdGUgYnRuU3BlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICBwcml2YXRlIGJ0blJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXRyeScpITtcbiAgcHJpdmF0ZSBidG5Db250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29udGludWUnKSE7XG5cbiAgcHJpdmF0ZSBpbnNwTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLW5hbWUnKSE7XG4gIHByaXZhdGUgaW5zcEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1ib2R5JykhO1xuICBwcml2YXRlIGluc3BDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLWNsb3NlJykhO1xuICBwcml2YXRlIGluc3BEaWdTaGFmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLWRpZy1zaGFmdCcpITtcblxuICBwcml2YXRlIGVuZEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQta2lja2VyJykhO1xuICBwcml2YXRlIGVuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbmRTdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3VidGl0bGUnKSE7XG4gIHByaXZhdGUgZW5kQW50cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYW50cycpITtcbiAgcHJpdmF0ZSBlbmRHYXJkZW5zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1nYXJkZW5zJykhO1xuICBwcml2YXRlIGVuZFNoYWZ0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc2hhZnRzJykhO1xuICBwcml2YXRlIGVuZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zY29yZScpITtcblxuICBwcml2YXRlIHRvb2xCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW107XG4gIHByaXZhdGUgbGFzdFNjcmVlbiA9ICcnO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY2FsbGJhY2tzOiBVaUNhbGxiYWNrcykge1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuUmV0cnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJldHJ5KCkpO1xuICAgIHRoaXMuYnRuQ29udGludWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkNvbnRpbnVlRW5kbGVzcygpKTtcbiAgICB0aGlzLmJ0blNwZWVkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVTcGVlZCgpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKSk7XG4gICAgdGhpcy5pbnNwQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkNsb3NlSW5zcGVjdG9yKCkpO1xuICAgIHRoaXMuaW5zcERpZ1NoYWZ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25EaWdTaGFmdEZvclNlbGVjdGVkKCkpO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zdGVwLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBjYXN0ZSA9IGJ0bi5kYXRhc2V0LmNhc3RlIGFzIENhc3RlSWQ7XG4gICAgICAgIGNvbnN0IGRlbHRhID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmRlbHRhKTtcbiAgICAgICAgaWYgKGNhc3RlICYmIE51bWJlci5pc0Zpbml0ZShkZWx0YSkpIHtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkFsbG9jYXRlQ2FzdGUoY2FzdGUsIGRlbHRhKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRvb2xCdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRvb2wtYnRuJykpO1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudG9vbEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdG9vbCA9IGJ0bi5kYXRhc2V0LnRvb2wgYXMgVG9vbE1vZGU7XG4gICAgICAgIGlmICh0b29sKSB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFRvb2wodG9vbCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWRMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTb3VuZCBPbic7XG4gICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFtdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ2luZm8nIHwgJ3dhcm4nIHwgJ2dvb2QnID0gJ2luZm8nKTogdm9pZCB7XG4gICAgLy8gS2VlcCBhdCBtb3N0IDIgdG9hc3RzIHN0YWNrZWQgY2xlYW5seVxuICAgIHdoaWxlICh0aGlzLnRvYXN0QXJlYS5jaGlsZHJlbi5sZW5ndGggPj0gMikge1xuICAgICAgdGhpcy50b2FzdEFyZWEucmVtb3ZlQ2hpbGQodGhpcy50b2FzdEFyZWEuZmlyc3RDaGlsZCEpO1xuICAgIH1cbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGVsLmNsYXNzTmFtZSA9IGB0b2FzdC1waWxsICR7dG9uZSA9PT0gJ3dhcm4nID8gJ3dhcm4nIDogdG9uZSA9PT0gJ2dvb2QnID8gJ2dvb2QnIDogJyd9YDtcbiAgICBlbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEFyZWEuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChlbC5wYXJlbnROb2RlKSBlbC5wYXJlbnROb2RlLnJlbW92ZUNoaWxkKGVsKTtcbiAgICB9LCAzNjAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jKHNpbTogQ29sb255U2ltdWxhdGlvbiwgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gIT09IHRoaXMubGFzdFNjcmVlbikge1xuICAgICAgdGhpcy5sYXN0U2NyZWVuID0gc25hcC5zY3JlZW47XG4gICAgICBjb25zdCBpc1RpdGxlID0gc25hcC5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgICAgY29uc3QgaXNFbmQgPSBzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgICB0aGlzLnRpdGxlTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgICAgdGhpcy50b3BCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgICB0aGlzLmJvdHRvbURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc0VuZCk7XG5cbiAgICAgIGlmIChpc0VuZCkge1xuICAgICAgICBjb25zdCB3b24gPSBzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknO1xuICAgICAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9IHdvbiA/ICc1MC1NaWxsaW9uLVllYXIgVHJpdW1waCcgOiAnQ29sb255IENvbGxhcHNlZCc7XG4gICAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSB3b24gPyAnVGhyaXZpbmcgU3VwZXJjb2xvbnkhJyA6ICdUaGUgR2FyZGVucyBGYWRlZCc7XG4gICAgICAgIHRoaXMuZW5kU3VidGl0bGUudGV4dENvbnRlbnQgPSB3b25cbiAgICAgICAgICA/ICdZb3VyIGxlYWZjdXR0ZXIgY29sb255IHJlYWNoZWQgNTAgd29ya2VycyBhbmQgMyBmbG91cmlzaGluZyBiaW9sdW1pbmVzY2VudCBmdW5ndXMgZ2FyZGVucyB3aXRoIGJhbGFuY2VkIGFpcmZsb3cgYW5kIG1vbGQgZGVmZW5zZS4nXG4gICAgICAgICAgOiBzbmFwLmxvc3NSZWFzb24gfHwgJ0tlZXAgQ08yIGxvdyB3aXRoIGNvbnZlY3Rpb24gQWlyIFNoYWZ0cyBhbmQgYmFsYW5jZSBHYXJkZW5lcnMgJiBUcmFzaCBDcmV3IHRvIHN1cHByZXNzIEVzY292b3BzaXMgbW9sZC4nO1xuICAgICAgICB0aGlzLmVuZEFudHMudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC50b3RhbEFudHMpO1xuICAgICAgICB0aGlzLmVuZEdhcmRlbnMudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC50aHJpdmluZ0dhcmRlbnMpO1xuICAgICAgICB0aGlzLmVuZFNoYWZ0cy50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNoYWZ0c0R1Zyk7XG4gICAgICAgIHRoaXMuZW5kU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgICAgIHRoaXMuYnRuQ29udGludWUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXdvbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5odWRBbnRzLnRleHRDb250ZW50ID0gYCR7c25hcC50b3RhbEFudHN9IC8gJHtzbmFwLnRhcmdldEFudHN9YDtcbiAgICB0aGlzLmh1ZEdhcmRlbnMudGV4dENvbnRlbnQgPSBgJHtzbmFwLnRocml2aW5nR2FyZGVuc30gLyAke3NuYXAudGFyZ2V0R2FyZGVuc31gO1xuICAgIHRoaXMuaHVkQmlvbWFzcy50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmJpb21hc3MpO1xuXG4gICAgdGhpcy5odWRDbzIudGV4dENvbnRlbnQgPSBgJHtzbmFwLmF2Z0NvMn0lYDtcbiAgICB0aGlzLmh1ZENvMi5jbGFzc05hbWUgPSBgc3RhdC12YWx1ZSAke3NuYXAuYXZnQ28yID49IDY1ID8gJ2RhbmdlcicgOiBzbmFwLmF2Z0NvMiA+PSA0NSA/ICdvY2hyZScgOiAnc2FnZSd9YDtcblxuICAgIHRoaXMuaHVkTW9sZC50ZXh0Q29udGVudCA9IGAke3NuYXAubWF4TW9sZH0lYDtcbiAgICB0aGlzLmh1ZE1vbGQuY2xhc3NOYW1lID0gYHN0YXQtdmFsdWUgJHtzbmFwLm1heE1vbGQgPj0gMjUgPyAnZGFuZ2VyJyA6IHNuYXAubWF4TW9sZCA+IDAgPyAnbW9sZCcgOiAnc2FnZSd9YDtcblxuICAgIHRoaXMuY250Q3V0dGVycy50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmNhc3Rlcy5jdXR0ZXJzKTtcbiAgICB0aGlzLmNudEd1YXJkcy50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmNhc3Rlcy5ndWFyZHMpO1xuICAgIHRoaXMuY250R2FyZGVuZXJzLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuY2FzdGVzLmdhcmRlbmVycyk7XG4gICAgdGhpcy5jbnRUcmFzaC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmNhc3Rlcy50cmFzaCk7XG5cbiAgICB0aGlzLmJ0blNwZWVkLnRleHRDb250ZW50ID0gYCR7c25hcC5zaW1TcGVlZH14YDtcbiAgICB0aGlzLmJ0blNwZWVkLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuc2ltU3BlZWQgPT09IDIpO1xuICAgIHRoaXMuc2V0TXV0ZWRMYWJlbChtdXRlZCk7XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnRvb2xCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQudG9vbCA9PT0gc25hcC50b29sTW9kZSk7XG4gICAgfVxuXG4gICAgLy8gQ2hhbWJlciBJbnNwZWN0b3JcbiAgICBjb25zdCBzZWxlY3RlZCA9IHNuYXAuc2VsZWN0ZWRDaGFtYmVySWRcbiAgICAgID8gc2ltLmNoYW1iZXJzLmZpbmQoKGMpID0+IGMuaWQgPT09IHNuYXAuc2VsZWN0ZWRDaGFtYmVySWQpID8/IG51bGxcbiAgICAgIDogbnVsbDtcblxuICAgIGlmIChzZWxlY3RlZCAmJiBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmluc3BlY3RvckNhcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlckluc3BlY3RvcihzZWxlY3RlZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaW5zcGVjdG9yQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckluc3BlY3RvcihjOiBDaGFtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5pbnNwTmFtZS50ZXh0Q29udGVudCA9IGMubmFtZTtcbiAgICBjb25zdCByb3dzOiBzdHJpbmdbXSA9IFtdO1xuXG4gICAgY29uc3QgbWV0ZXIgPSAobGFiZWw6IHN0cmluZywgdmFsOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpID0+IHtcbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCh2YWwpKSk7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcC1yb3dcIj48c3Bhbj4ke2xhYmVsfTwvc3Bhbj48c3Bhbj4ke3BjdH0lPC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItdHJhY2tcIj48ZGl2IGNsYXNzPVwibWV0ZXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtwY3R9JTtiYWNrZ3JvdW5kOiR7Y29sb3J9XCI+PC9kaXY+PC9kaXY+XG4gICAgICBgO1xuICAgIH07XG5cbiAgICBpZiAoYy50eXBlID09PSAnZ2FyZGVuJykge1xuICAgICAgcm93cy5wdXNoKG1ldGVyKCdGdW5ndXMgQ3JvcCcsIGMuZnVuZ3VzLCAnIzZlZjNkNicpKTtcbiAgICAgIHJvd3MucHVzaChtZXRlcignTGVhZiBDb21wb3N0JywgYy5jb21wb3N0LCAnIzhiYzQ4YScpKTtcbiAgICAgIHJvd3MucHVzaChtZXRlcignQ08yIExldmVsJywgYy5jbzIsIGMuY28yID4gNjAgPyAnI2YyNjQ2NCcgOiAnI2VmYjg1YycpKTtcbiAgICAgIHJvd3MucHVzaChtZXRlcignU3BlbnQgV2FzdGUnLCBjLndhc3RlLCAnI2Q2OTc2YycpKTtcbiAgICAgIHJvd3MucHVzaChtZXRlcignRXNjb3ZvcHNpcyBNb2xkJywgYy5tb2xkLCAnI2Q5NWNlMCcpKTtcbiAgICB9IGVsc2UgaWYgKGMudHlwZSA9PT0gJ2Jyb29kJykge1xuICAgICAgcm93cy5wdXNoKG1ldGVyKCdDTzIgTGV2ZWwnLCBjLmNvMiwgYy5jbzIgPiA2MCA/ICcjZjI2NDY0JyA6ICcjZWZiODVjJykpO1xuICAgICAgcm93cy5wdXNoKG1ldGVyKCdBaXJmbG93IFZlbnQnLCBNYXRoLm1pbigxMDAsIGMuYWlyZmxvdyAqIDYwKSwgJyM3YmUzZmYnKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJvd3MucHVzaChtZXRlcignV2FzdGUgRmlsbCcsIGMud2FzdGUsICcjZDY5NzZjJykpO1xuICAgICAgcm93cy5wdXNoKG1ldGVyKCdDTzIgTGV2ZWwnLCBjLmNvMiwgYy5jbzIgPiA2MCA/ICcjZjI2NDY0JyA6ICcjZWZiODVjJykpO1xuICAgIH1cblxuICAgIHRoaXMuaW5zcEJvZHkuaW5uZXJIVE1MID0gcm93cy5qb2luKCcnKTtcbiAgICB0aGlzLmluc3BEaWdTaGFmdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBjLmhhc1NoYWZ0ICYmIGMuYWlyZmxvdyA+IDEuMik7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVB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
