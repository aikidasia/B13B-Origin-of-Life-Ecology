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

  // ../tmp/pf-build-phaser-shim-wcUJ7c/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-wcUJ7c/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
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
  var AUDIO_TRACKS = {
    bgm: "assets/audio/reef_bgm.mp3",
    cool: "assets/audio/sfx_cool.wav",
    carbonate: "assets/audio/sfx_carbonate.wav",
    parrotfish: "assets/audio/sfx_parrotfish.wav",
    debris_clear: "assets/audio/sfx_debris_clear.wav",
    heatwave: "assets/audio/sfx_heatwave.wav",
    recover: "assets/audio/sfx_recover.wav",
    win: "assets/audio/sfx_win.wav",
    lose: "assets/audio/sfx_lose.wav",
    click: "assets/audio/sfx_click.wav"
  };
  var ReefAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "reef_symbiosis_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load(AUDIO_TRACKS);
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      const next = !this.manager.isMuted();
      this.manager.setMuted(next);
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/config.ts
  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;
  var MISSION_DURATION_SEC = 120;
  var VICTORY_MIN_HEALTH = 60;
  var DEFEAT_MAX_ALGAE = 95;
  var MAX_ENERGY = 100;
  var STARTING_ENERGY = 65;
  var ENERGY_REGEN_PER_SEC = 6.5;
  var COOL_COST = 22;
  var COOL_DELTA = -0.68;
  var COOL_COOLDOWN = 2;
  var PH_COST = 20;
  var PH_DELTA = 0.14;
  var PH_COOLDOWN = 2.2;
  var FISH_COST = 26;
  var MAX_PARROTFISH = 6;
  var FISH_LIFETIME = 36;
  var FISH_COOLDOWN = 1.8;
  var DEBRIS_CLEAR_ENERGY = 18;
  var DEBRIS_CLEAR_SCORE = 55;
  var DEBRIS_BLOCK_RADIUS = 165;
  var MAX_DEBRIS = 4;
  var PHASES = [
    {
      phase: 1,
      name: "Thermal Swell",
      startElapsed: 0,
      targetTemp: 1.65,
      tempDriftRate: 0.16,
      acidificationRate: 0.011,
      algaeGrowthMult: 1,
      debrisInterval: 17,
      banner: "Phase 1: Thermal Swell \u2014 Keep temperature below +1.2\xB0C!"
    },
    {
      phase: 2,
      name: "Acidification Surge",
      startElapsed: 40,
      targetTemp: 2.35,
      tempDriftRate: 0.22,
      acidificationRate: 0.018,
      algaeGrowthMult: 1.35,
      debrisInterval: 14,
      banner: "Phase 2: Acidification Surge \u2014 Dose carbonate & clear storm debris!"
    },
    {
      phase: 3,
      name: "Peak Heatwave",
      startElapsed: 80,
      targetTemp: 3.05,
      tempDriftRate: 0.28,
      acidificationRate: 0.023,
      algaeGrowthMult: 1.65,
      debrisInterval: 12,
      banner: "Phase 3: Peak Marine Heatwave \u2014 Hold the reef symbiosis until calm returns!"
    }
  ];
  var CORAL_PLACEMENTS = [
    { species: "branching", x: 425, y: 245, scale: 0.44, rotation: -0.15 },
    { species: "brain", x: 635, y: 215, scale: 0.42, rotation: 0.2 },
    { species: "table", x: 845, y: 250, scale: 0.46, rotation: 0.12 },
    { species: "table", x: 345, y: 385, scale: 0.45, rotation: -0.3 },
    { species: "branching", x: 545, y: 355, scale: 0.48, rotation: 0.35 },
    { species: "brain", x: 745, y: 365, scale: 0.45, rotation: -0.22 },
    { species: "branching", x: 930, y: 390, scale: 0.43, rotation: 0.45 },
    { species: "brain", x: 475, y: 495, scale: 0.43, rotation: 0.1 },
    { species: "table", x: 765, y: 500, scale: 0.47, rotation: -0.18 }
  ];
  var DEBRIS_SLOTS = [
    { x: 455, y: 295 },
    { x: 795, y: 295 },
    { x: 415, y: 445 },
    { x: 855, y: 445 },
    { x: 640, y: 345 },
    { x: 625, y: 480 }
  ];

  // src/hud.ts
  var ReefHudController = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isTouchDevice = window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window;
      const debrisCopy = document.getElementById("debris-instruction-copy");
      if (debrisCopy && this.isTouchDevice) {
        debrisCopy.textContent = "Tap debris piles blocking currents to restore flow & gain energy.";
      }
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.btnResume.addEventListener("click", () => this.callbacks.onResume());
      this.btnRestartPause.addEventListener("click", () => this.callbacks.onRestart());
      this.btnReplay.addEventListener("click", () => this.callbacks.onRestart());
      this.btnPause.addEventListener("click", () => this.callbacks.onPause());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      this.btnCool.addEventListener("click", () => this.callbacks.onCool());
      this.btnPh.addEventListener("click", () => this.callbacks.onCarbonate());
      this.btnFish.addEventListener("click", () => this.callbacks.onDeployFish());
    }
    callbacks;
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    overlayTitle = document.getElementById("overlay-title");
    overlayPause = document.getElementById("overlay-pause");
    overlayEnd = document.getElementById("overlay-end");
    btnStart = document.getElementById("btn-start");
    btnResume = document.getElementById("btn-resume");
    btnRestartPause = document.getElementById("btn-restart-pause");
    btnReplay = document.getElementById("btn-replay");
    btnPause = document.getElementById("btn-pause");
    btnMute = document.getElementById("btn-mute");
    btnCool = document.getElementById("btn-cool");
    btnPh = document.getElementById("btn-ph");
    btnFish = document.getElementById("btn-fish");
    valHealth = document.getElementById("val-health");
    barHealth = document.getElementById("bar-health");
    valTemp = document.getElementById("val-temp");
    barTemp = document.getElementById("bar-temp");
    valPh = document.getElementById("val-ph");
    barPh = document.getElementById("bar-ph");
    valAlgae = document.getElementById("val-algae");
    barAlgae = document.getElementById("bar-algae");
    fulcrumBeam = document.getElementById("fulcrum-beam");
    valFulcrumStatus = document.getElementById("val-fulcrum-status");
    valPhase = document.getElementById("val-phase");
    valTimer = document.getElementById("val-timer");
    valScore = document.getElementById("val-score");
    valEnergy = document.getElementById("val-energy");
    barEnergy = document.getElementById("bar-energy");
    valFishCount = document.getElementById("val-fish-count");
    valDebris = document.getElementById("val-debris");
    eventBanner = document.getElementById("event-banner");
    titleHighscore = document.getElementById("title-highscore");
    endBadge = document.getElementById("end-badge");
    endTitle = document.getElementById("end-title");
    endDesc = document.getElementById("end-desc");
    endHealth = document.getElementById("end-health");
    endScore = document.getElementById("end-score");
    endBest = document.getElementById("end-best");
    bannerTimeout = null;
    isTouchDevice = false;
    setReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Rescue";
    }
    setMuted(muted) {
      this.btnMute.innerHTML = muted ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    }
    showBanner(text, tone = "info") {
      this.eventBanner.textContent = text;
      this.eventBanner.classList.remove("danger", "positive", "visible");
      if (tone === "danger") this.eventBanner.classList.add("danger");
      if (tone === "positive") this.eventBanner.classList.add("positive");
      this.eventBanner.classList.add("visible");
      if (this.bannerTimeout !== null) {
        window.clearTimeout(this.bannerTimeout);
      }
      this.bannerTimeout = window.setTimeout(() => {
        this.eventBanner.classList.remove("visible");
      }, 4500);
    }
    render(snap) {
      const showHud = snap.screen === "playing" || snap.screen === "paused";
      this.hudTop.classList.toggle("hud-hidden", !showHud);
      this.hudBottom.classList.toggle("hud-hidden", !showHud);
      this.overlayTitle.classList.toggle("hidden", snap.screen !== "title");
      this.overlayPause.classList.toggle("hidden", snap.screen !== "paused");
      this.overlayEnd.classList.toggle(
        "hidden",
        snap.screen !== "victory" && snap.screen !== "gameover"
      );
      if (snap.screen === "title" && snap.highScore > 0) {
        this.titleHighscore.textContent = `Best Conservation Score: ${snap.highScore}`;
      }
      if (snap.screen === "victory" || snap.screen === "gameover") {
        const won = snap.screen === "victory";
        this.endBadge.textContent = won ? "Reef Saved" : "Reef Collapsed";
        this.endTitle.textContent = won ? "Symbiosis Restored!" : "Reef Bleached";
        this.endDesc.textContent = snap.endReason;
        this.endHealth.textContent = `${Math.round(snap.reefHealth)}%`;
        this.endScore.textContent = `${snap.score}`;
        this.endBest.textContent = `${snap.highScore}`;
      }
      const healthPct = Math.round(snap.reefHealth);
      this.valHealth.textContent = `${healthPct}%`;
      this.barHealth.style.width = `${healthPct}%`;
      const healthColor = healthPct >= 65 ? "#2dd4bf" : healthPct >= 35 ? "#fbbf24" : "#fb7185";
      this.valHealth.style.color = healthColor;
      this.barHealth.style.backgroundColor = healthColor;
      this.valTemp.textContent = `+${snap.tempAnomaly.toFixed(1)}\xB0C`;
      const tempPct = Math.min(100, Math.round(snap.tempAnomaly / 3.5 * 100));
      this.barTemp.style.width = `${tempPct}%`;
      const tempColor = snap.tempAnomaly <= 1.1 ? "#38bdf8" : snap.tempAnomaly <= 1.8 ? "#fbbf24" : "#fb7185";
      this.valTemp.style.color = tempColor;
      this.barTemp.style.backgroundColor = tempColor;
      this.valPh.textContent = snap.oceanPh.toFixed(2);
      const phPct = Math.min(100, Math.max(0, Math.round((snap.oceanPh - 7.6) / 0.6 * 100)));
      this.barPh.style.width = `${phPct}%`;
      const phColor = snap.oceanPh >= 8 ? "#c084fc" : snap.oceanPh >= 7.85 ? "#fbbf24" : "#fb7185";
      this.valPh.style.color = phColor;
      this.barPh.style.backgroundColor = phColor;
      const algaePct = Math.round(snap.avgMacroalgae);
      this.valAlgae.textContent = `${algaePct}%`;
      this.barAlgae.style.width = `${algaePct}%`;
      const algaeColor = algaePct <= 30 ? "#84cc16" : algaePct <= 60 ? "#fbbf24" : "#fb7185";
      this.valAlgae.style.color = algaeColor;
      this.barAlgae.style.backgroundColor = algaeColor;
      const angleDeg = (snap.fulcrumTilt * 16).toFixed(1);
      this.fulcrumBeam.setAttribute("transform", `rotate(${angleDeg} 92 15)`);
      if (snap.fulcrumTilt >= 0.25) {
        this.valFulcrumStatus.textContent = "Thriving";
        this.valFulcrumStatus.style.color = "#2dd4bf";
      } else if (snap.fulcrumTilt >= -0.18) {
        this.valFulcrumStatus.textContent = "Balanced";
        this.valFulcrumStatus.style.color = "#fde68a";
      } else {
        this.valFulcrumStatus.textContent = "Bleaching!";
        this.valFulcrumStatus.style.color = "#fb7185";
      }
      this.valPhase.textContent = `Phase ${snap.phase} / ${snap.totalPhases}`;
      const totalSec = Math.ceil(snap.timeRemaining);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      this.valTimer.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
      this.valScore.textContent = `${snap.score}`;
      const energyInt = Math.floor(snap.energy);
      this.valEnergy.textContent = `${energyInt}`;
      this.barEnergy.style.width = `${Math.round(snap.energy / snap.maxEnergy * 100)}%`;
      this.btnCool.disabled = snap.energy < COOL_COST || snap.coolCooldown > 0;
      this.btnPh.disabled = snap.energy < PH_COST || snap.phCooldown > 0;
      this.btnFish.disabled = snap.energy < FISH_COST || snap.fishCooldown > 0 || snap.parrotfishCount >= snap.maxParrotfish;
      this.valFishCount.textContent = `(${snap.parrotfishCount}/${snap.maxParrotfish})`;
      if (snap.debrisCount === 0) {
        this.valDebris.textContent = "Currents Clear";
        this.valDebris.style.color = "#5eead4";
      } else {
        this.valDebris.textContent = `${snap.debrisCount} Blocking!`;
        this.valDebris.style.color = "#fb7185";
      }
    }
  };

  // src/scenes/ReefScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ReefScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    onReadyCallback;
    onHudSync;
    bgImage;
    causticGfx;
    fxGfx;
    heatTintRect;
    coralVisuals = /* @__PURE__ */ new Map();
    debrisVisuals = /* @__PURE__ */ new Map();
    fishVisuals = /* @__PURE__ */ new Map();
    ripples = [];
    particles = [];
    ambientSpecks = [];
    sceneTime = 0;
    hudSyncAccum = 0;
    isTouch = false;
    resizeHandler;
    prevGamepadButtons = [];
    constructor() {
      super({ key: "ReefScene" });
    }
    bindExternal(sim, audio, onReady, onHudSync) {
      this.sim = sim;
      this.audio = audio;
      this.onReadyCallback = onReady;
      this.onHudSync = onHudSync;
    }
    preload() {
      this.load.image("reef_floor", "assets/backgrounds/reef_floor.png");
      this.load.image("coral_branching", "assets/sprites/coral_branching.png");
      this.load.image("coral_branching_bleached", "assets/sprites/coral_branching_bleached.png");
      this.load.image("coral_brain", "assets/sprites/coral_brain.png");
      this.load.image("coral_brain_bleached", "assets/sprites/coral_brain_bleached.png");
      this.load.image("coral_table", "assets/sprites/coral_table.png");
      this.load.image("coral_table_bleached", "assets/sprites/coral_table_bleached.png");
      this.load.image("parrotfish", "assets/sprites/parrotfish.png");
      this.load.image("macroalgae", "assets/sprites/macroalgae.png");
      this.load.image("storm_debris", "assets/sprites/storm_debris.png");
    }
    create() {
      this.isTouch = window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window;
      this.coralVisuals.clear();
      this.debrisVisuals.clear();
      this.fishVisuals.clear();
      this.ripples = [];
      this.particles = [];
      this.sceneTime = 0;
      this.hudSyncAccum = 0;
      this.bgImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "reef_floor").setDisplaySize(WORLD_WIDTH * 1.18, WORLD_HEIGHT * 1.18).setDepth(0);
      this.causticGfx = this.add.graphics().setDepth(2);
      this.ambientSpecks = [];
      for (let i = 0; i < 34; i++) {
        this.ambientSpecks.push({
          x: i * 197 % WORLD_WIDTH,
          y: i * 113 % WORLD_HEIGHT,
          r: 1.5 + i % 3 * 0.9,
          speed: 10 + i % 5 * 4,
          phase: i * 0.7
        });
      }
      this.rebuildCoralVisuals();
      this.fxGfx = this.add.graphics().setDepth(40);
      this.heatTintRect = this.add.rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH * 1.4, WORLD_HEIGHT * 1.4, 16734774, 0).setDepth(45).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.bindSimulationEvents();
      this.syncDynamicEntities();
      this.layoutCamera(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutCamera(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.input.on("pointerdown", (pointer) => {
        this.audio?.unlockAndStartBgm();
        if (this.sim?.screen === "playing") {
          const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          this.ripples.push({
            x: worldPt.x,
            y: worldPt.y,
            radius: 6,
            maxRadius: 34,
            color: 10090212,
            alpha: 0.4,
            lineWidth: 2
          });
        }
      });
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.sim?.events.removeAllListeners();
      });
      this.onReadyCallback?.();
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.sceneTime += dt;
      this.pollGamepad();
      if (this.sim) {
        this.sim.step(dt);
        this.syncVisuals(dt);
      }
      this.hudSyncAccum += dt;
      if (this.hudSyncAccum >= 0.08) {
        this.hudSyncAccum = 0;
        this.onHudSync?.();
      }
    }
    stepDeterministic(seconds) {
      const stepSize = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(stepSize, remaining);
        this.sceneTime += dt;
        this.sim.step(dt);
        this.syncVisuals(dt);
        remaining -= dt;
      }
      this.onHudSync?.();
    }
    layoutCamera(viewW, viewH) {
      const cam = this.cameras.main;
      if (!cam) return;
      const zoomX = viewW / WORLD_WIDTH;
      const zoomY = viewH / WORLD_HEIGHT;
      const zoom = Math.max(0.35, Math.min(zoomX, zoomY));
      cam.setZoom(zoom);
      cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
    }
    rebuildCoralVisuals() {
      for (const v of this.coralVisuals.values()) {
        v.shadow.destroy();
        v.bleached.destroy();
        v.vibrant.destroy();
        v.algae.destroy();
        v.statusGfx.destroy();
      }
      this.coralVisuals.clear();
      if (!this.sim) return;
      for (const coral of this.sim.corals) {
        const shadow = this.add.ellipse(coral.x + 5, coral.y + 8, 220 * coral.scale, 185 * coral.scale, 271156, 0.36).setDepth(8);
        const bleached = this.add.image(coral.x, coral.y, `coral_${coral.species}_bleached`).setScale(coral.scale).setRotation(coral.rotation).setDepth(10);
        const vibrant = this.add.image(coral.x, coral.y, `coral_${coral.species}`).setScale(coral.scale).setRotation(coral.rotation).setDepth(11);
        const algae = this.add.image(coral.x, coral.y, "macroalgae").setScale(coral.scale * 0.5).setRotation(coral.rotation + 0.6).setAlpha(0).setDepth(13);
        const statusGfx = this.add.graphics().setDepth(15);
        this.coralVisuals.set(coral.id, { shadow, bleached, vibrant, algae, statusGfx });
      }
    }
    bindSimulationEvents() {
      this.sim.events.removeAllListeners();
      this.sim.events.on("coolPulse", (x, y) => {
        this.audio?.playSfx("cool", { volume: 0.72 });
        this.ripples.push({
          x,
          y,
          radius: 25,
          maxRadius: 560,
          color: 3718648,
          alpha: 0.85,
          lineWidth: 6
        });
        this.spawnBurst(x, y, 22, 8246268, 130, 0.9);
        if (navigator.vibrate) navigator.vibrate(14);
      });
      this.sim.events.on("carbonatePulse", (x, y) => {
        this.audio?.playSfx("carbonate", { volume: 0.72 });
        this.ripples.push({
          x,
          y,
          radius: 25,
          maxRadius: 540,
          color: 14202110,
          alpha: 0.85,
          lineWidth: 6
        });
        this.spawnBurst(x, y, 24, 15324671, 115, 0.95);
        if (navigator.vibrate) navigator.vibrate(14);
      });
      this.sim.events.on("fishDeployed", (fish) => {
        this.audio?.playSfx("parrotfish", { volume: 0.72 });
        this.ripples.push({
          x: fish.x,
          y: fish.y,
          radius: 10,
          maxRadius: 72,
          color: 3003583,
          alpha: 0.85,
          lineWidth: 4
        });
        this.spawnBurst(fish.x, fish.y, 10, 6220500, 70, 0.65);
      });
      this.sim.events.on("fishGrazed", (fish, coral) => {
        this.spawnBurst(
          (fish.x + coral.x) * 0.5,
          (fish.y + coral.y) * 0.5,
          6,
          8702998,
          55,
          0.55
        );
      });
      this.sim.events.on("debrisSpawned", (debris) => {
        this.audio?.playSfx("heatwave", { volume: 0.45, rate: 1.15 });
        this.ripples.push({
          x: debris.x,
          y: debris.y,
          radius: 14,
          maxRadius: debris.radius,
          color: 16478597,
          alpha: 0.75,
          lineWidth: 4
        });
      });
      this.sim.events.on("debrisCleared", (debris) => {
        this.audio?.playSfx("debris_clear", { volume: 0.78 });
        this.ripples.push({
          x: debris.x,
          y: debris.y,
          radius: 18,
          maxRadius: 140,
          color: 3003583,
          alpha: 0.9,
          lineWidth: 5
        });
        this.spawnBurst(debris.x, debris.y, 18, 16639626, 120, 0.75);
        if (navigator.vibrate) navigator.vibrate(18);
      });
      this.sim.events.on("coralRecovered", (coral) => {
        this.audio?.playSfx("recover", { volume: 0.65 });
        this.ripples.push({
          x: coral.x,
          y: coral.y,
          radius: 16,
          maxRadius: 96,
          color: 6220500,
          alpha: 0.9,
          lineWidth: 4
        });
        this.spawnBurst(coral.x, coral.y, 14, 10090212, 75, 0.85);
      });
      this.sim.events.on("coralStressSpark", (coral) => {
        this.spawnBurst(coral.x, coral.y, 4, 16478597, 48, 0.7);
        this.spawnBurst(coral.x, coral.y, 3, 16498468, 38, 0.65);
      });
      this.sim.events.on("phaseChanged", (phase, _banner, isDanger) => {
        if (phase > 1 && isDanger) {
          this.audio?.playSfx("heatwave", { volume: 0.62 });
        }
      });
      this.sim.events.on("gameEnded", (victory) => {
        this.audio?.playSfx(victory ? "win" : "lose", { volume: 0.78 });
        this.onHudSync?.();
      });
    }
    syncVisuals(dt) {
      for (const coral of this.sim.corals) {
        const vis = this.coralVisuals.get(coral.id);
        if (!vis) continue;
        const symNorm = import_phaser.default.Math.Clamp(coral.symbiosis / 100, 0, 1);
        const healthNorm = import_phaser.default.Math.Clamp(coral.health / 100, 0, 1);
        const algaeNorm = import_phaser.default.Math.Clamp(coral.macroalgae / 100, 0, 1);
        const breathe = 1 + Math.sin(this.sceneTime * 1.8 + coral.id * 1.1) * 0.018 * symNorm;
        vis.bleached.setScale(coral.scale * breathe);
        vis.vibrant.setScale(coral.scale * breathe);
        vis.vibrant.setAlpha(Math.pow(symNorm, 0.85));
        vis.bleached.setAlpha(0.72 + 0.28 * healthNorm);
        if (algaeNorm > 0.08) {
          vis.algae.setVisible(true);
          vis.algae.setAlpha(import_phaser.default.Math.Clamp((algaeNorm - 0.06) * 1.05, 0, 0.94));
          vis.algae.setScale(coral.scale * (0.42 + algaeNorm * 0.68));
        } else {
          vis.algae.setVisible(false);
        }
        vis.statusGfx.clear();
        const ringY = coral.y + 52 * coral.scale + 22;
        const barW = 54;
        const barH = 5;
        if (coral.symbiosis < 75 || coral.macroalgae > 25 || coral.blocked) {
          vis.statusGfx.fillStyle(269867, 0.75);
          vis.statusGfx.fillRoundedRect(coral.x - barW / 2 - 1, ringY - 1, barW + 2, barH + 2, 3);
          const fillCol = coral.symbiosis >= 55 ? 3003583 : coral.symbiosis >= 28 ? 16498468 : 16478597;
          vis.statusGfx.fillStyle(fillCol, 0.95);
          vis.statusGfx.fillRoundedRect(
            coral.x - barW / 2,
            ringY,
            Math.max(3, barW * symNorm),
            barH,
            2
          );
        }
        if (coral.blocked) {
          const pulse = 0.45 + 0.35 * Math.sin(this.sceneTime * 6 + coral.id);
          vis.statusGfx.lineStyle(2.5, 16478597, pulse);
          vis.statusGfx.strokeCircle(coral.x, coral.y, 128 * coral.scale);
        }
      }
      this.syncDynamicEntities();
      this.drawCaustics(dt);
      this.drawEffects(dt);
      const heatAlpha = import_phaser.default.Math.Clamp((this.sim.tempAnomaly - 1.25) / 2.25, 0, 1) * 0.22;
      this.heatTintRect.setAlpha(heatAlpha);
    }
    syncDynamicEntities() {
      const activeDebrisIds = new Set(this.sim.debris.map((d) => d.id));
      for (const [id, vis] of this.debrisVisuals.entries()) {
        if (!activeDebrisIds.has(id)) {
          vis.zoneGfx.destroy();
          vis.sprite.destroy();
          vis.label.destroy();
          this.debrisVisuals.delete(id);
        }
      }
      for (const d of this.sim.debris) {
        let vis = this.debrisVisuals.get(d.id);
        if (!vis) {
          vis = this.createDebrisVisual(d);
          this.debrisVisuals.set(d.id, vis);
        }
        const bob = Math.sin(this.sceneTime * 2.6 + d.id) * 3;
        vis.sprite.setPosition(d.x, d.y + bob);
        vis.label.setPosition(d.x, d.y - 46 + bob * 0.5);
        const pulse = 0.22 + 0.12 * Math.sin(this.sceneTime * 4.5 + d.id);
        vis.zoneGfx.clear();
        vis.zoneGfx.fillStyle(16478597, pulse * 0.42);
        vis.zoneGfx.fillCircle(d.x, d.y, d.radius);
        vis.zoneGfx.lineStyle(2.5, 16478597, pulse + 0.3);
        vis.zoneGfx.strokeCircle(d.x, d.y, d.radius);
      }
      const activeFishIds = new Set(this.sim.parrotfish.map((f) => f.id));
      for (const [id, vis] of this.fishVisuals.entries()) {
        if (!activeFishIds.has(id)) {
          vis.shadow.destroy();
          vis.sprite.destroy();
          this.fishVisuals.delete(id);
        }
      }
      for (const f of this.sim.parrotfish) {
        let vis = this.fishVisuals.get(f.id);
        if (!vis) {
          vis = this.createFishVisual(f);
          this.fishVisuals.set(f.id, vis);
        }
        const wag = Math.sin(f.swimPhase) * 0.08;
        const baseScale = 0.31;
        vis.sprite.setPosition(f.x, f.y);
        vis.sprite.setRotation(f.angle + wag);
        vis.sprite.setScale(baseScale, baseScale * (1 + Math.sin(f.swimPhase * 2) * 0.04));
        const fadeIn = import_phaser.default.Math.Clamp(f.lifetime / 0.5, 0.25, 1);
        const fadeOut = this.sim.screen === "title" ? 1 : import_phaser.default.Math.Clamp((f.maxLifetime - f.lifetime) / 2.2, 0, 1);
        const alpha = Math.min(fadeIn, fadeOut);
        vis.sprite.setAlpha(alpha);
        vis.shadow.setPosition(f.x + 8, f.y + 14);
        vis.shadow.setRotation(f.angle);
        vis.shadow.setAlpha(alpha * 0.28);
      }
    }
    createDebrisVisual(d) {
      const zoneGfx = this.add.graphics().setDepth(18);
      const sprite = this.add.image(d.x, d.y, "storm_debris").setScale(0.36).setRotation(d.rotation).setDepth(26).setInteractive({
        hitArea: new import_phaser.default.Geom.Circle(128, 128, 138),
        hitAreaCallback: import_phaser.default.Geom.Circle.Contains,
        useHandCursor: true
      });
      sprite.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        this.audio?.unlockAndStartBgm();
        this.sim.clearDebrisById(d.id);
      });
      const label = this.add.text(d.x, d.y - 46, this.isTouch ? "TAP TO CLEAR" : "CLICK TO CLEAR", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#fff1f2",
        backgroundColor: "#9f1239",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5).setDepth(32);
      return { zoneGfx, sprite, label };
    }
    createFishVisual(f) {
      const shadow = this.add.ellipse(f.x + 8, f.y + 14, 62, 24, 204848, 0.28).setDepth(20);
      const sprite = this.add.image(f.x, f.y, "parrotfish").setScale(0.31).setRotation(f.angle).setDepth(28);
      return { shadow, sprite };
    }
    drawCaustics(dt) {
      this.causticGfx.clear();
      for (let i = 0; i < 6; i++) {
        const cx = 240 + i * 165 + Math.sin(this.sceneTime * 0.45 + i * 1.4) * 32;
        const cy = 220 + i % 2 * 260 + Math.cos(this.sceneTime * 0.38 + i) * 28;
        const rad = 58 + Math.sin(this.sceneTime * 0.9 + i * 2) * 14;
        this.causticGfx.lineStyle(2, 13630206, 0.085);
        this.causticGfx.strokeCircle(cx, cy, rad);
      }
      this.causticGfx.fillStyle(14743546, 0.32);
      for (const s of this.ambientSpecks) {
        s.x += s.speed * dt;
        s.y += Math.sin(this.sceneTime * 0.9 + s.phase) * 6 * dt;
        if (s.x > WORLD_WIDTH + 10) s.x = -10;
        if (s.y < -10) s.y = WORLD_HEIGHT + 10;
        if (s.y > WORLD_HEIGHT + 10) s.y = -10;
        this.causticGfx.fillCircle(s.x, s.y, s.r);
      }
    }
    drawEffects(dt) {
      this.fxGfx.clear();
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.5) + 45 * dt;
        r.alpha -= dt * 1.15;
        if (r.alpha <= 0.01 || r.radius >= r.maxRadius) {
          this.ripples.splice(i, 1);
          continue;
        }
        this.fxGfx.lineStyle(r.lineWidth, r.color, r.alpha);
        this.fxGfx.strokeCircle(r.x, r.y, r.radius);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        const t = 1 - p.life / p.maxLife;
        this.fxGfx.fillStyle(p.color, p.alpha * t);
        this.fxGfx.fillCircle(p.x, p.y, p.radius * (0.5 + 0.5 * t));
      }
    }
    spawnBurst(x, y, count, color, speed, maxLife) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.45;
        const spd = speed * (0.4 + Math.random() * 0.75);
        this.particles.push({
          x: x + (Math.random() - 0.5) * 24,
          y: y + (Math.random() - 0.5) * 24,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          radius: 2.5 + Math.random() * 3.5,
          color,
          alpha: 0.92,
          life: 0,
          maxLife: maxLife * (0.7 + Math.random() * 0.5)
        });
      }
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const pressed = (idx) => {
        const now = Boolean(pad.buttons[idx]?.pressed);
        const prev = this.prevGamepadButtons[idx] ?? false;
        this.prevGamepadButtons[idx] = now;
        return now && !prev;
      };
      if (this.sim.screen === "playing") {
        if (pressed(0)) this.sim.useCool();
        if (pressed(1)) this.sim.useCarbonate();
        if (pressed(2)) this.sim.deployParrotfish();
        if (pressed(3)) this.sim.clearFirstDebris();
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var ReefSimulation = class {
    events = new eventemitter3_default();
    screen = "title";
    corals = [];
    debris = [];
    parrotfish = [];
    tempAnomaly = 0.45;
    // °C above baseline (0.0 .. 3.5)
    oceanPh = 8.12;
    // 7.60 .. 8.20
    energy = STARTING_ENERGY;
    score = 0;
    highScore = 0;
    elapsed = 0;
    currentPhase = 1;
    debrisCleared = 0;
    endReason = "";
    coolCooldown = 0;
    phCooldown = 0;
    fishCooldown = 0;
    nextDebrisId = 1;
    nextFishId = 1;
    debrisTimer = 8.5;
    heatwaveWarningCooldown = 0;
    stressSparkTimer = 0;
    scoreAccum = 0;
    constructor() {
      this.reset("title");
    }
    reset(targetScreen = "playing") {
      this.screen = targetScreen;
      this.tempAnomaly = 0.45;
      this.oceanPh = 8.12;
      this.energy = STARTING_ENERGY;
      this.score = 0;
      this.elapsed = 0;
      this.currentPhase = 1;
      this.debrisCleared = 0;
      this.endReason = "";
      this.coolCooldown = 0;
      this.phCooldown = 0;
      this.fishCooldown = 0;
      this.debrisTimer = 7.5;
      this.heatwaveWarningCooldown = 0;
      this.stressSparkTimer = 0;
      this.scoreAccum = 0;
      this.nextDebrisId = 1;
      this.nextFishId = 1;
      this.corals = CORAL_PLACEMENTS.map((p, idx) => ({
        id: idx + 1,
        species: p.species,
        x: p.x,
        y: p.y,
        scale: p.scale,
        rotation: p.rotation,
        symbiosis: 82 + idx % 3 * 4,
        health: 86 + idx % 2 * 4,
        macroalgae: 8 + idx % 3 * 3,
        stress: 0,
        blocked: false,
        recoveredRecently: false
      }));
      this.debris = [];
      this.parrotfish = [];
      this.spawnParrotfishInternal(310, 310);
      this.spawnParrotfishInternal(960, 420);
      if (targetScreen === "playing") {
        this.events.emit("phaseChanged", 1, PHASES[0].banner, false);
      }
    }
    start() {
      this.reset("playing");
    }
    setHighScore(score) {
      if (Number.isFinite(score) && score > this.highScore) {
        this.highScore = Math.floor(score);
      }
    }
    step(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      if (this.screen === "title") {
        this.updateParrotfish(clampedDt, true);
        return;
      }
      if (this.screen !== "playing") {
        return;
      }
      this.elapsed += clampedDt;
      this.coolCooldown = Math.max(0, this.coolCooldown - clampedDt);
      this.phCooldown = Math.max(0, this.phCooldown - clampedDt);
      this.fishCooldown = Math.max(0, this.fishCooldown - clampedDt);
      this.heatwaveWarningCooldown = Math.max(0, this.heatwaveWarningCooldown - clampedDt);
      const phaseCfg = this.getActivePhaseConfig();
      if (phaseCfg.phase !== this.currentPhase) {
        this.currentPhase = phaseCfg.phase;
        this.events.emit(
          "phaseChanged",
          phaseCfg.phase,
          phaseCfg.banner,
          phaseCfg.phase >= 2
        );
        this.score += 120;
      }
      this.energy = Math.min(MAX_ENERGY, this.energy + ENERGY_REGEN_PER_SEC * clampedDt);
      const wavePulse = Math.sin(this.elapsed * 0.42) * 0.22;
      const desiredTemp = phaseCfg.targetTemp + wavePulse;
      const tempDelta = (desiredTemp - this.tempAnomaly) * phaseCfg.tempDriftRate * clampedDt;
      this.tempAnomaly = clamp(this.tempAnomaly + tempDelta, 0, 3.5);
      const heatAcidBoost = this.tempAnomaly > 1.3 ? (this.tempAnomaly - 1.3) * 5e-3 : 0;
      this.oceanPh = clamp(
        this.oceanPh - (phaseCfg.acidificationRate + heatAcidBoost) * clampedDt,
        7.6,
        8.2
      );
      this.debrisTimer -= clampedDt;
      if (this.debrisTimer <= 0 && this.debris.length < MAX_DEBRIS) {
        this.spawnDebris();
        this.debrisTimer = phaseCfg.debrisInterval;
      }
      for (const d of this.debris) {
        d.age += clampedDt;
      }
      for (const coral of this.corals) {
        coral.blocked = this.isPointBlocked(coral.x, coral.y);
      }
      this.stressSparkTimer -= clampedDt;
      const emitSparks = this.stressSparkTimer <= 0;
      if (emitSparks) {
        this.stressSparkTimer = 0.48;
      }
      for (const coral of this.corals) {
        const localTemp = this.tempAnomaly + (coral.blocked ? 0.35 : 0);
        const localPh = this.oceanPh - (coral.blocked ? 0.05 : 0);
        const thermalStress = clamp((localTemp - 1.1) / 1.85, 0, 1);
        const phStress = clamp((7.96 - localPh) / 0.32, 0, 1);
        coral.stress = clamp(thermalStress * 0.78 + phStress * 0.32, 0, 1);
        const wasBleached = coral.symbiosis < 38;
        if (thermalStress > 0.04) {
          const bleachRate = (3.4 + thermalStress * 10.5) * (coral.blocked ? 1.25 : 1);
          coral.symbiosis = clamp(coral.symbiosis - bleachRate * clampedDt, 0, 100);
          if (emitSparks && thermalStress > 0.22 && coral.symbiosis > 4) {
            this.events.emit("coralStressSpark", coral);
          }
        } else if (localPh >= 7.98 && coral.macroalgae < 65) {
          const phBonus = clamp((localPh - 7.96) / 0.22, 0.25, 1.35);
          const recoverRate = 5.4 * phBonus * (coral.blocked ? 0.45 : 1);
          coral.symbiosis = clamp(coral.symbiosis + recoverRate * clampedDt, 0, 100);
        }
        if (wasBleached && coral.symbiosis >= 52 && !coral.recoveredRecently) {
          coral.recoveredRecently = true;
          this.score += 45;
          this.events.emit("coralRecovered", coral);
        } else if (coral.symbiosis < 30) {
          coral.recoveredRecently = false;
        }
        const bleachedVulnerability = 1 + (100 - coral.symbiosis) / 100 * 1.45;
        const algaeGrowth = (1.05 + (localTemp > 1.2 ? 0.45 : 0)) * bleachedVulnerability * phaseCfg.algaeGrowthMult * (coral.blocked ? 1.25 : 1);
        coral.macroalgae = clamp(coral.macroalgae + algaeGrowth * clampedDt, 0, 100);
        let healthDelta = 0;
        if (coral.symbiosis < 35) {
          healthDelta -= (35 - coral.symbiosis) * 0.14;
        } else if (coral.symbiosis > 62 && localPh >= 7.96 && coral.macroalgae < 45) {
          healthDelta += 2.6 * ((localPh - 7.92) / 0.25);
        }
        if (coral.macroalgae > 40) {
          healthDelta -= (coral.macroalgae - 40) * 0.095;
        }
        coral.health = clamp(coral.health + healthDelta * clampedDt, 0, 100);
      }
      this.updateParrotfish(clampedDt, false);
      const avgHealth = this.getAverageHealth();
      const avgAlgae = this.getAverageMacroalgae();
      this.scoreAccum += avgHealth / 100 * 12 * clampedDt;
      if (this.scoreAccum >= 1) {
        const pts = Math.floor(this.scoreAccum);
        this.score += pts;
        this.scoreAccum -= pts;
      }
      if (this.tempAnomaly >= 1.85 && this.heatwaveWarningCooldown <= 0) {
        this.heatwaveWarningCooldown = 14;
        this.events.emit(
          "banner",
          "Heatwave Spike! Corals are expelling algae \u2014 trigger Cool Pulse!",
          "danger"
        );
      }
      if (avgHealth <= 1) {
        this.finishGame(false, "All coral colonies collapsed under prolonged bleaching.");
        return;
      }
      if (avgAlgae >= DEFEAT_MAX_ALGAE) {
        this.finishGame(false, "Invasive macroalgae completely smothered the reef.");
        return;
      }
      if (this.elapsed >= MISSION_DURATION_SEC) {
        if (avgHealth >= VICTORY_MIN_HEALTH && avgAlgae < 65) {
          this.score += Math.round(avgHealth * 5);
          this.finishGame(
            true,
            `You balanced the reef through all 3 heatwave phases with ${Math.round(avgHealth)}% living coral health!`
          );
        } else {
          this.finishGame(
            false,
            `Heatwaves subsided, but reef health (${Math.round(avgHealth)}%) fell short of the ${VICTORY_MIN_HEALTH}% recovery threshold.`
          );
        }
      }
    }
    useCool(originX = WORLD_WIDTH / 2, originY = WORLD_HEIGHT / 2) {
      if (this.screen !== "playing") return false;
      if (this.energy < COOL_COST || this.coolCooldown > 0) return false;
      this.energy -= COOL_COST;
      this.coolCooldown = COOL_COOLDOWN;
      const blockedCount = this.corals.filter((c) => c.blocked).length;
      const flowEfficiency = 1 - blockedCount / this.corals.length * 0.45;
      this.tempAnomaly = clamp(this.tempAnomaly + COOL_DELTA * flowEfficiency, 0, 3.5);
      for (const coral of this.corals) {
        const mult = coral.blocked ? 0.35 : 1;
        coral.symbiosis = clamp(coral.symbiosis + 4.5 * mult, 0, 100);
      }
      this.score += 15;
      this.events.emit("coolPulse", originX, originY, blockedCount);
      if (blockedCount >= 3) {
        this.events.emit(
          "banner",
          "Storm debris is blocking cooling currents \u2014 click debris to clear it!",
          "info"
        );
      }
      return true;
    }
    useCarbonate(originX = WORLD_WIDTH / 2, originY = WORLD_HEIGHT / 2) {
      if (this.screen !== "playing") return false;
      if (this.energy < PH_COST || this.phCooldown > 0) return false;
      this.energy -= PH_COST;
      this.phCooldown = PH_COOLDOWN;
      const blockedCount = this.corals.filter((c) => c.blocked).length;
      const flowEfficiency = 1 - blockedCount / this.corals.length * 0.45;
      this.oceanPh = clamp(this.oceanPh + PH_DELTA * flowEfficiency, 7.6, 8.2);
      for (const coral of this.corals) {
        const mult = coral.blocked ? 0.35 : 1;
        if (this.tempAnomaly < 1.55) {
          coral.symbiosis = clamp(coral.symbiosis + 5 * mult, 0, 100);
        }
        coral.health = clamp(coral.health + 4 * mult, 0, 100);
      }
      this.score += 15;
      this.events.emit("carbonatePulse", originX, originY, blockedCount);
      return true;
    }
    deployParrotfish(targetX, targetY) {
      if (this.screen !== "playing") return false;
      if (this.energy < FISH_COST || this.fishCooldown > 0) return false;
      if (this.parrotfish.length >= MAX_PARROTFISH) return false;
      this.energy -= FISH_COST;
      this.fishCooldown = FISH_COOLDOWN;
      const fromLeft = this.nextFishId % 2 === 1;
      const sx = fromLeft ? 130 : WORLD_WIDTH - 130;
      const sy = targetY ?? 220 + this.nextFishId * 97 % 300;
      const fish = this.spawnParrotfishInternal(sx, sy);
      if (targetX !== void 0 && targetY !== void 0) {
        let best = null;
        let bestDist = Infinity;
        for (const c of this.corals) {
          const d = Math.hypot(c.x - targetX, c.y - targetY);
          if (d < bestDist) {
            bestDist = d;
            best = c;
          }
        }
        if (best) fish.targetCoralId = best.id;
      }
      this.score += 20;
      this.events.emit("fishDeployed", fish);
      return true;
    }
    clearDebrisById(id) {
      if (this.screen !== "playing") return false;
      const idx = this.debris.findIndex((d) => d.id === id);
      if (idx === -1) return false;
      const [removed] = this.debris.splice(idx, 1);
      this.debrisCleared += 1;
      this.energy = Math.min(MAX_ENERGY, this.energy + DEBRIS_CLEAR_ENERGY);
      this.score += DEBRIS_CLEAR_SCORE;
      this.events.emit("debrisCleared", removed);
      this.events.emit(
        "banner",
        `Current restored! +${DEBRIS_CLEAR_ENERGY} Flow Energy`,
        "positive"
      );
      return true;
    }
    clearFirstDebris() {
      if (this.debris.length === 0) return false;
      return this.clearDebrisById(this.debris[0].id);
    }
    isPointBlocked(x, y) {
      for (const d of this.debris) {
        if (Math.hypot(x - d.x, y - d.y) <= d.radius) {
          return true;
        }
      }
      return false;
    }
    getAverageHealth() {
      if (this.corals.length === 0) return 0;
      return this.corals.reduce((sum, c) => sum + c.health, 0) / this.corals.length;
    }
    getAverageSymbiosis() {
      if (this.corals.length === 0) return 0;
      return this.corals.reduce((sum, c) => sum + c.symbiosis, 0) / this.corals.length;
    }
    getAverageMacroalgae() {
      if (this.corals.length === 0) return 0;
      return this.corals.reduce((sum, c) => sum + c.macroalgae, 0) / this.corals.length;
    }
    getFulcrumTilt() {
      const tempScore = clamp(1 - (this.tempAnomaly - 0.5) / 2.2, -1, 1);
      const phScore = clamp((this.oceanPh - 7.92) / 0.24, -1, 1);
      const algaeScore = clamp(1 - this.getAverageMacroalgae() / 55, -1, 1);
      const symbiosisScore = clamp((this.getAverageSymbiosis() - 45) / 45, -1, 1);
      return clamp(tempScore * 0.35 + phScore * 0.2 + algaeScore * 0.25 + symbiosisScore * 0.2, -1, 1);
    }
    getSnapshot() {
      return {
        screen: this.screen,
        reefHealth: this.getAverageHealth(),
        avgSymbiosis: this.getAverageSymbiosis(),
        tempAnomaly: this.tempAnomaly,
        oceanPh: this.oceanPh,
        avgMacroalgae: this.getAverageMacroalgae(),
        fulcrumTilt: this.getFulcrumTilt(),
        energy: this.energy,
        maxEnergy: MAX_ENERGY,
        phase: this.currentPhase,
        totalPhases: PHASES.length,
        timeRemaining: Math.max(0, MISSION_DURATION_SEC - this.elapsed),
        score: Math.floor(this.score),
        highScore: Math.max(this.highScore, Math.floor(this.score)),
        parrotfishCount: this.parrotfish.length,
        maxParrotfish: MAX_PARROTFISH,
        debrisCount: this.debris.length,
        debrisCleared: this.debrisCleared,
        coolCooldown: this.coolCooldown,
        phCooldown: this.phCooldown,
        fishCooldown: this.fishCooldown,
        endReason: this.endReason
      };
    }
    getActivePhaseConfig() {
      let active = PHASES[0];
      for (const p of PHASES) {
        if (this.elapsed >= p.startElapsed) {
          active = p;
        }
      }
      return active;
    }
    spawnDebris() {
      const freeSlots = DEBRIS_SLOTS.filter(
        (slot2) => !this.debris.some((d2) => Math.hypot(d2.x - slot2.x, d2.y - slot2.y) < 110)
      );
      if (freeSlots.length === 0) return;
      const slot = freeSlots[(this.nextDebrisId - 1) % freeSlots.length];
      const d = {
        id: this.nextDebrisId++,
        x: slot.x + this.nextDebrisId * 23 % 30 - 15,
        y: slot.y + this.nextDebrisId * 17 % 24 - 12,
        radius: DEBRIS_BLOCK_RADIUS,
        rotation: this.nextDebrisId * 1.1 % (Math.PI * 2),
        age: 0
      };
      this.debris.push(d);
      this.events.emit("debrisSpawned", d);
      this.events.emit(
        "banner",
        "Storm surge debris washed in! Click or tap it to unblock reef currents.",
        "danger"
      );
    }
    spawnParrotfishInternal(x, y) {
      const fish = {
        id: this.nextFishId++,
        x,
        y,
        vx: x < WORLD_WIDTH / 2 ? 95 : -95,
        vy: 0,
        angle: x < WORLD_WIDTH / 2 ? 0 : Math.PI,
        targetCoralId: null,
        lifetime: 0,
        maxLifetime: FISH_LIFETIME,
        grazeCooldown: 0,
        swimPhase: this.nextFishId * 1.3
      };
      this.parrotfish.push(fish);
      return fish;
    }
    updateParrotfish(dt, ambientOnly) {
      for (let i = this.parrotfish.length - 1; i >= 0; i--) {
        const fish = this.parrotfish[i];
        fish.swimPhase += dt * 7.2;
        fish.grazeCooldown = Math.max(0, fish.grazeCooldown - dt);
        if (!ambientOnly) {
          fish.lifetime += dt;
          if (fish.lifetime >= fish.maxLifetime) {
            this.parrotfish.splice(i, 1);
            continue;
          }
        }
        let target = this.corals.find((c) => c.id === fish.targetCoralId) ?? null;
        if (!target || !ambientOnly && target.macroalgae < 8) {
          target = this.pickBestAlgaeCoral(fish);
          fish.targetCoralId = target ? target.id : null;
        }
        if (target) {
          const dx = target.x - fish.x;
          const dy = target.y - fish.y;
          const dist = Math.hypot(dx, dy);
          const speed = ambientOnly ? 72 : 122;
          if (dist > 34) {
            const desiredVx = dx / dist * speed;
            const desiredVy = dy / dist * speed;
            fish.vx += (desiredVx - fish.vx) * Math.min(1, dt * 3.8);
            fish.vy += (desiredVy - fish.vy) * Math.min(1, dt * 3.8);
          } else {
            const tangentX = -dy / Math.max(1, dist);
            const tangentY = dx / Math.max(1, dist);
            fish.vx += (tangentX * speed * 0.55 - fish.vx) * Math.min(1, dt * 4.2);
            fish.vy += (tangentY * speed * 0.55 - fish.vy) * Math.min(1, dt * 4.2);
            if (!ambientOnly && fish.grazeCooldown <= 0 && target.macroalgae > 1) {
              const eaten = Math.min(target.macroalgae, 9.5);
              target.macroalgae = clamp(target.macroalgae - eaten, 0, 100);
              fish.grazeCooldown = 0.62;
              this.score += Math.round(eaten * 1.2);
              this.events.emit("fishGrazed", fish, target, eaten);
            }
          }
        }
        fish.x = clamp(fish.x + fish.vx * dt, 90, WORLD_WIDTH - 90);
        fish.y = clamp(fish.y + fish.vy * dt, 110, WORLD_HEIGHT - 110);
        if (Math.hypot(fish.vx, fish.vy) > 6) {
          const desiredAngle = Math.atan2(fish.vy, fish.vx);
          fish.angle = lerpAngle(fish.angle, desiredAngle, Math.min(1, dt * 6.5));
        }
      }
    }
    pickBestAlgaeCoral(fish) {
      let best = null;
      let bestScore = -Infinity;
      for (const c of this.corals) {
        const dist = Math.hypot(c.x - fish.x, c.y - fish.y);
        const priority = c.macroalgae * 2.4 - dist * 0.06;
        if (priority > bestScore) {
          bestScore = priority;
          best = c;
        }
      }
      return best;
    }
    finishGame(victory, reason) {
      this.screen = victory ? "victory" : "gameover";
      this.endReason = reason;
      if (this.score > this.highScore) {
        this.highScore = Math.floor(this.score);
      }
      this.events.emit("gameEnded", victory, reason);
    }
  };
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function lerpAngle(a, b, t) {
    let diff = (b - a + Math.PI) % (Math.PI * 2) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  // src/main.ts
  var HIGH_SCORE_KEY = "reef_symbiosis_high_score";
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200))
      ]);
    }
    const sim = new ReefSimulation();
    const audio = new ReefAudio();
    void audio.preload();
    const savedBest = await loadState(HIGH_SCORE_KEY, 0);
    if (Number.isFinite(savedBest) && savedBest > 0) {
      sim.setHighScore(savedBest);
    }
    const syncWindowState = () => {
      const snap = sim.getSnapshot();
      const mappedScreen = snap.screen === "victory" ? "gameover" : snap.screen === "paused" ? "playing" : snap.screen;
      if (window.game) {
        window.game.state.screen = mappedScreen;
        window.game.state.score = snap.score;
        window.game.state.lives = Math.max(0, Math.round(snap.reefHealth));
        window.game.state.reefHealth = Math.round(snap.reefHealth);
        window.game.state.tempAnomaly = Number(snap.tempAnomaly.toFixed(2));
        window.game.state.oceanPh = Number(snap.oceanPh.toFixed(2));
        window.game.state.macroalgae = Math.round(snap.avgMacroalgae);
        window.game.state.energy = Math.round(snap.energy);
        window.game.state.phase = snap.phase;
        window.game.state.timeRemaining = Math.round(snap.timeRemaining);
        window.game.state.parrotfishCount = snap.parrotfishCount;
        window.game.state.debrisCount = snap.debrisCount;
        window.game.state.rawScreen = snap.screen;
      }
    };
    let hud;
    const startOrRestart = () => {
      audio.unlockAndStartBgm();
      audio.playSfx("click");
      sim.start();
      hud.render(sim.getSnapshot());
      syncWindowState();
    };
    hud = new ReefHudController({
      onStart: startOrRestart,
      onResume: () => {
        audio.playSfx("click");
        if (sim.screen === "paused") {
          sim.screen = "playing";
          hud.render(sim.getSnapshot());
          syncWindowState();
        }
      },
      onRestart: startOrRestart,
      onPause: () => {
        audio.playSfx("click");
        if (sim.screen === "playing") {
          sim.screen = "paused";
        } else if (sim.screen === "paused") {
          sim.screen = "playing";
        }
        hud.render(sim.getSnapshot());
        syncWindowState();
      },
      onToggleMute: () => {
        audio.unlockAndStartBgm();
        const muted = audio.toggleMute();
        hud.setMuted(muted);
      },
      onCool: () => {
        audio.unlockAndStartBgm();
        if (sim.useCool()) {
          hud.render(sim.getSnapshot());
          syncWindowState();
        }
      },
      onCarbonate: () => {
        audio.unlockAndStartBgm();
        if (sim.useCarbonate()) {
          hud.render(sim.getSnapshot());
          syncWindowState();
        }
      },
      onDeployFish: () => {
        audio.unlockAndStartBgm();
        if (sim.deployParrotfish()) {
          hud.render(sim.getSnapshot());
          syncWindowState();
        }
      }
    });
    hud.setMuted(audio.isMuted());
    const reefScene = new ReefScene();
    reefScene.bindExternal(
      sim,
      audio,
      () => {
        sim.events.on("phaseChanged", (_phase, banner, isDanger) => {
          hud.showBanner(banner, isDanger ? "danger" : "info");
        });
        sim.events.on("banner", (text, tone) => {
          hud.showBanner(text, tone);
        });
        sim.events.on("gameEnded", () => {
          const snap = sim.getSnapshot();
          void saveState(HIGH_SCORE_KEY, snap.highScore);
          hud.render(snap);
          syncWindowState();
        });
        hud.setReady();
        hud.render(sim.getSnapshot());
        syncWindowState();
      },
      () => {
        hud.render(sim.getSnapshot());
        syncWindowState();
      }
    );
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#062a3a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        maxTextures: 1
      },
      scene: [reefScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.key === "1") {
        audio.unlockAndStartBgm();
        sim.useCool();
        hud.render(sim.getSnapshot());
        syncWindowState();
      } else if (e.key === "2") {
        audio.unlockAndStartBgm();
        sim.useCarbonate();
        hud.render(sim.getSnapshot());
        syncWindowState();
      } else if (e.key === "3") {
        audio.unlockAndStartBgm();
        sim.deployParrotfish();
        hud.render(sim.getSnapshot());
        syncWindowState();
      } else if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        if (sim.screen === "playing") {
          sim.screen = "paused";
          hud.render(sim.getSnapshot());
          syncWindowState();
        } else if (sim.screen === "paused") {
          sim.screen = "playing";
          hud.render(sim.getSnapshot());
          syncWindowState();
        }
      } else if (e.key === "m" || e.key === "M") {
        audio.unlockAndStartBgm();
        hud.setMuted(audio.toggleMute());
      } else if (e.key === "Enter" || e.key === " ") {
        if (sim.screen === "title" && !document.getElementById("btn-start")?.hasAttribute("disabled")) {
          e.preventDefault();
          startOrRestart();
        }
      }
    });
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 88,
        reefHealth: 88,
        tempAnomaly: 0.45,
        oceanPh: 8.12,
        macroalgae: 10,
        energy: 65,
        phase: 1,
        timeRemaining: 120,
        parrotfishCount: 2,
        debrisCount: 0,
        player: { x: 640, y: 360 }
      },
      sim(seconds) {
        reefScene.stepDeterministic(seconds);
      },
      pause() {
        if (sim.screen === "playing") {
          sim.screen = "paused";
          hud.render(sim.getSnapshot());
          syncWindowState();
        }
      },
      resume() {
        if (sim.screen === "paused") {
          sim.screen = "playing";
          hud.render(sim.getSnapshot());
          syncWindowState();
        }
      },
      startGame() {
        startOrRestart();
      },
      useCool() {
        const ok = sim.useCool();
        hud.render(sim.getSnapshot());
        syncWindowState();
        return ok;
      },
      useCarbonate() {
        const ok = sim.useCarbonate();
        hud.render(sim.getSnapshot());
        syncWindowState();
        return ok;
      },
      deployParrotfish() {
        const ok = sim.deployParrotfish();
        hud.render(sim.getSnapshot());
        syncWindowState();
        return ok;
      },
      clearFirstDebris() {
        const ok = sim.clearFirstDebris();
        hud.render(sim.getSnapshot());
        syncWindowState();
        return ok;
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXdjVUo3Yy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvc2NlbmVzL1JlZWZTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUmVlZkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBSZWVmSHVkQ29udHJvbGxlciB9IGZyb20gJy4vaHVkJztcbmltcG9ydCB7IFJlZWZTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1JlZWZTY2VuZSc7XG5pbXBvcnQgeyBSZWVmU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5cbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ3JlZWZfc3ltYmlvc2lzX2hpZ2hfc2NvcmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIHRvIHJlZ2lzdGVyIGJlZm9yZSByZW5kZXJpbmdcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiB3aW5kb3cuc2V0VGltZW91dChyZXNvbHZlLCAxMjAwKSksXG4gICAgXSk7XG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgUmVlZlNpbXVsYXRpb24oKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgUmVlZkF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHNhdmVkQmVzdCA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KEhJR0hfU0NPUkVfS0VZLCAwKTtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShzYXZlZEJlc3QpICYmIHNhdmVkQmVzdCA+IDApIHtcbiAgICBzaW0uc2V0SGlnaFNjb3JlKHNhdmVkQmVzdCk7XG4gIH1cblxuICBjb25zdCBzeW5jV2luZG93U3RhdGUgPSAoKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IG1hcHBlZFNjcmVlbiA9XG4gICAgICBzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknXG4gICAgICAgID8gJ2dhbWVvdmVyJ1xuICAgICAgICA6IHNuYXAuc2NyZWVuID09PSAncGF1c2VkJ1xuICAgICAgICAgID8gJ3BsYXlpbmcnXG4gICAgICAgICAgOiBzbmFwLnNjcmVlbjtcblxuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gbWFwcGVkU2NyZWVuO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSBzbmFwLnNjb3JlO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUubGl2ZXMgPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHNuYXAucmVlZkhlYWx0aCkpO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUucmVlZkhlYWx0aCA9IE1hdGgucm91bmQoc25hcC5yZWVmSGVhbHRoKTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnRlbXBBbm9tYWx5ID0gTnVtYmVyKHNuYXAudGVtcEFub21hbHkudG9GaXhlZCgyKSk7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5vY2VhblBoID0gTnVtYmVyKHNuYXAub2NlYW5QaC50b0ZpeGVkKDIpKTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1hY3JvYWxnYWUgPSBNYXRoLnJvdW5kKHNuYXAuYXZnTWFjcm9hbGdhZSk7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5lbmVyZ3kgPSBNYXRoLnJvdW5kKHNuYXAuZW5lcmd5KTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBoYXNlID0gc25hcC5waGFzZTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnRpbWVSZW1haW5pbmcgPSBNYXRoLnJvdW5kKHNuYXAudGltZVJlbWFpbmluZyk7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wYXJyb3RmaXNoQ291bnQgPSBzbmFwLnBhcnJvdGZpc2hDb3VudDtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLmRlYnJpc0NvdW50ID0gc25hcC5kZWJyaXNDb3VudDtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnJhd1NjcmVlbiA9IHNuYXAuc2NyZWVuO1xuICAgIH1cbiAgfTtcblxuICBsZXQgaHVkITogUmVlZkh1ZENvbnRyb2xsZXI7XG5cbiAgY29uc3Qgc3RhcnRPclJlc3RhcnQgPSAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHNpbS5zdGFydCgpO1xuICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9O1xuXG4gIGh1ZCA9IG5ldyBSZWVmSHVkQ29udHJvbGxlcih7XG4gICAgb25TdGFydDogc3RhcnRPclJlc3RhcnQsXG4gICAgb25SZXN1bWU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHtcbiAgICAgICAgc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25SZXN0YXJ0OiBzdGFydE9yUmVzdGFydCxcbiAgICBvblBhdXNlOiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBzaW0uc2NyZWVuID0gJ3BhdXNlZCc7XG4gICAgICB9IGVsc2UgaWYgKHNpbS5zY3JlZW4gPT09ICdwYXVzZWQnKSB7XG4gICAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB9XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBodWQuc2V0TXV0ZWQobXV0ZWQpO1xuICAgIH0sXG4gICAgb25Db29sOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHNpbS51c2VDb29sKCkpIHtcbiAgICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25DYXJib25hdGU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAoc2ltLnVzZUNhcmJvbmF0ZSgpKSB7XG4gICAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uRGVwbG95RmlzaDogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmIChzaW0uZGVwbG95UGFycm90ZmlzaCgpKSB7XG4gICAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9LFxuICB9KTtcblxuICBodWQuc2V0TXV0ZWQoYXVkaW8uaXNNdXRlZCgpKTtcblxuICBjb25zdCByZWVmU2NlbmUgPSBuZXcgUmVlZlNjZW5lKCk7XG4gIHJlZWZTY2VuZS5iaW5kRXh0ZXJuYWwoXG4gICAgc2ltLFxuICAgIGF1ZGlvLFxuICAgICgpID0+IHtcbiAgICAgIC8vIFNjZW5lIGNyZWF0ZWQgJiByZWFkeVxuICAgICAgc2ltLmV2ZW50cy5vbigncGhhc2VDaGFuZ2VkJywgKF9waGFzZSwgYmFubmVyLCBpc0RhbmdlcikgPT4ge1xuICAgICAgICBodWQuc2hvd0Jhbm5lcihiYW5uZXIsIGlzRGFuZ2VyID8gJ2RhbmdlcicgOiAnaW5mbycpO1xuICAgICAgfSk7XG4gICAgICBzaW0uZXZlbnRzLm9uKCdiYW5uZXInLCAodGV4dCwgdG9uZSkgPT4ge1xuICAgICAgICBodWQuc2hvd0Jhbm5lcih0ZXh0LCB0b25lKTtcbiAgICAgIH0pO1xuICAgICAgc2ltLmV2ZW50cy5vbignZ2FtZUVuZGVkJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgICAgIHZvaWQgc2F2ZVN0YXRlKEhJR0hfU0NPUkVfS0VZLCBzbmFwLmhpZ2hTY29yZSk7XG4gICAgICAgIGh1ZC5yZW5kZXIoc25hcCk7XG4gICAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSk7XG5cbiAgICAgIGh1ZC5zZXRSZWFkeSgpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgICgpID0+IHtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgKTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODAsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjJhM2EnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgbWF4VGV4dHVyZXM6IDEsXG4gICAgfSxcbiAgICBzY2VuZTogW3JlZWZTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEd1YXJkIGFnYWluc3QgV2ViR0wgY29udGV4dCBsb3NzXG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUucmVwZWF0KSByZXR1cm47XG4gICAgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0udXNlQ29vbCgpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0udXNlQ2FyYm9uYXRlKCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJykge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS5kZXBsb3lQYXJyb3RmaXNoKCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdwJyB8fCBlLmtleSA9PT0gJ1AnIHx8IGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBzaW0uc2NyZWVuID0gJ3BhdXNlZCc7XG4gICAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH0gZWxzZSBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHtcbiAgICAgICAgc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaHVkLnNldE11dGVkKGF1ZGlvLnRvZ2dsZU11dGUoKSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAhZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpPy5oYXNBdHRyaWJ1dGUoJ2Rpc2FibGVkJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzdGFydE9yUmVzdGFydCgpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDg4LFxuICAgICAgcmVlZkhlYWx0aDogODgsXG4gICAgICB0ZW1wQW5vbWFseTogMC40NSxcbiAgICAgIG9jZWFuUGg6IDguMTIsXG4gICAgICBtYWNyb2FsZ2FlOiAxMCxcbiAgICAgIGVuZXJneTogNjUsXG4gICAgICBwaGFzZTogMSxcbiAgICAgIHRpbWVSZW1haW5pbmc6IDEyMCxcbiAgICAgIHBhcnJvdGZpc2hDb3VudDogMixcbiAgICAgIGRlYnJpc0NvdW50OiAwLFxuICAgICAgcGxheWVyOiB7IHg6IDY0MCwgeTogMzYwIH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICByZWVmU2NlbmUuc3RlcERldGVybWluaXN0aWMoc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgc2ltLnNjcmVlbiA9ICdwYXVzZWQnO1xuICAgICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHtcbiAgICAgICAgc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc3RhcnRPclJlc3RhcnQoKTtcbiAgICB9LFxuICAgIHVzZUNvb2woKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS51c2VDb29sKCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgdXNlQ2FyYm9uYXRlKCkge1xuICAgICAgY29uc3Qgb2sgPSBzaW0udXNlQ2FyYm9uYXRlKCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgZGVwbG95UGFycm90ZmlzaCgpIHtcbiAgICAgIGNvbnN0IG9rID0gc2ltLmRlcGxveVBhcnJvdGZpc2goKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfSxcbiAgICBjbGVhckZpcnN0RGVicmlzKCkge1xuICAgICAgY29uc3Qgb2sgPSBzaW0uY2xlYXJGaXJzdERlYnJpcygpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjb25zdCBBVURJT19UUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9yZWVmX2JnbS5tcDMnLFxuICBjb29sOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb29sLndhdicsXG4gIGNhcmJvbmF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2FyYm9uYXRlLndhdicsXG4gIHBhcnJvdGZpc2g6ICdhc3NldHMvYXVkaW8vc2Z4X3BhcnJvdGZpc2gud2F2JyxcbiAgZGVicmlzX2NsZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9kZWJyaXNfY2xlYXIud2F2JyxcbiAgaGVhdHdhdmU6ICdhc3NldHMvYXVkaW8vc2Z4X2hlYXR3YXZlLndhdicsXG4gIHJlY292ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3JlY292ZXIud2F2JyxcbiAgd2luOiAnYXNzZXRzL2F1ZGlvL3NmeF93aW4ud2F2JyxcbiAgbG9zZTogJ2Fzc2V0cy9hdWRpby9zZnhfbG9zZS53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBSZWVmQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdyZWVmX3N5bWJpb3Npc19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDYwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKEFVRElPX1RSQUNLUyk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChcbiAgICBrZXk6IGtleW9mIHR5cGVvZiBBVURJT19UUkFDS1MsXG4gICAgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm1hbmFnZXIuc2V0TXV0ZWQobmV4dCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENvcmFsU3BlY2llcyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV09STERfV0lEVEggPSAxMjgwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDcyMDtcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05fRFVSQVRJT05fU0VDID0gMTIwO1xuZXhwb3J0IGNvbnN0IFZJQ1RPUllfTUlOX0hFQUxUSCA9IDYwO1xuZXhwb3J0IGNvbnN0IERFRkVBVF9NQVhfQUxHQUUgPSA5NTtcblxuZXhwb3J0IGNvbnN0IE1BWF9FTkVSR1kgPSAxMDA7XG5leHBvcnQgY29uc3QgU1RBUlRJTkdfRU5FUkdZID0gNjU7XG5leHBvcnQgY29uc3QgRU5FUkdZX1JFR0VOX1BFUl9TRUMgPSA2LjU7XG5cbmV4cG9ydCBjb25zdCBDT09MX0NPU1QgPSAyMjtcbmV4cG9ydCBjb25zdCBDT09MX0RFTFRBID0gLTAuNjg7XG5leHBvcnQgY29uc3QgQ09PTF9DT09MRE9XTiA9IDIuMDtcblxuZXhwb3J0IGNvbnN0IFBIX0NPU1QgPSAyMDtcbmV4cG9ydCBjb25zdCBQSF9ERUxUQSA9IDAuMTQ7XG5leHBvcnQgY29uc3QgUEhfQ09PTERPV04gPSAyLjI7XG5cbmV4cG9ydCBjb25zdCBGSVNIX0NPU1QgPSAyNjtcbmV4cG9ydCBjb25zdCBNQVhfUEFSUk9URklTSCA9IDY7XG5leHBvcnQgY29uc3QgRklTSF9MSUZFVElNRSA9IDM2O1xuZXhwb3J0IGNvbnN0IEZJU0hfQ09PTERPV04gPSAxLjg7XG5cbmV4cG9ydCBjb25zdCBERUJSSVNfQ0xFQVJfRU5FUkdZID0gMTg7XG5leHBvcnQgY29uc3QgREVCUklTX0NMRUFSX1NDT1JFID0gNTU7XG5leHBvcnQgY29uc3QgREVCUklTX0JMT0NLX1JBRElVUyA9IDE2NTtcbmV4cG9ydCBjb25zdCBNQVhfREVCUklTID0gNDtcblxuZXhwb3J0IGludGVyZmFjZSBQaGFzZUNvbmZpZyB7XG4gIHBoYXNlOiBudW1iZXI7XG4gIG5hbWU6IHN0cmluZztcbiAgc3RhcnRFbGFwc2VkOiBudW1iZXI7XG4gIHRhcmdldFRlbXA6IG51bWJlcjtcbiAgdGVtcERyaWZ0UmF0ZTogbnVtYmVyO1xuICBhY2lkaWZpY2F0aW9uUmF0ZTogbnVtYmVyO1xuICBhbGdhZUdyb3d0aE11bHQ6IG51bWJlcjtcbiAgZGVicmlzSW50ZXJ2YWw6IG51bWJlcjtcbiAgYmFubmVyOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBQSEFTRVM6IFBoYXNlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBwaGFzZTogMSxcbiAgICBuYW1lOiAnVGhlcm1hbCBTd2VsbCcsXG4gICAgc3RhcnRFbGFwc2VkOiAwLFxuICAgIHRhcmdldFRlbXA6IDEuNjUsXG4gICAgdGVtcERyaWZ0UmF0ZTogMC4xNixcbiAgICBhY2lkaWZpY2F0aW9uUmF0ZTogMC4wMTEsXG4gICAgYWxnYWVHcm93dGhNdWx0OiAxLjAsXG4gICAgZGVicmlzSW50ZXJ2YWw6IDE3LFxuICAgIGJhbm5lcjogJ1BoYXNlIDE6IFRoZXJtYWwgU3dlbGwgXHUyMDE0IEtlZXAgdGVtcGVyYXR1cmUgYmVsb3cgKzEuMlx1MDBCMEMhJyxcbiAgfSxcbiAge1xuICAgIHBoYXNlOiAyLFxuICAgIG5hbWU6ICdBY2lkaWZpY2F0aW9uIFN1cmdlJyxcbiAgICBzdGFydEVsYXBzZWQ6IDQwLFxuICAgIHRhcmdldFRlbXA6IDIuMzUsXG4gICAgdGVtcERyaWZ0UmF0ZTogMC4yMixcbiAgICBhY2lkaWZpY2F0aW9uUmF0ZTogMC4wMTgsXG4gICAgYWxnYWVHcm93dGhNdWx0OiAxLjM1LFxuICAgIGRlYnJpc0ludGVydmFsOiAxNCxcbiAgICBiYW5uZXI6ICdQaGFzZSAyOiBBY2lkaWZpY2F0aW9uIFN1cmdlIFx1MjAxNCBEb3NlIGNhcmJvbmF0ZSAmIGNsZWFyIHN0b3JtIGRlYnJpcyEnLFxuICB9LFxuICB7XG4gICAgcGhhc2U6IDMsXG4gICAgbmFtZTogJ1BlYWsgSGVhdHdhdmUnLFxuICAgIHN0YXJ0RWxhcHNlZDogODAsXG4gICAgdGFyZ2V0VGVtcDogMy4wNSxcbiAgICB0ZW1wRHJpZnRSYXRlOiAwLjI4LFxuICAgIGFjaWRpZmljYXRpb25SYXRlOiAwLjAyMyxcbiAgICBhbGdhZUdyb3d0aE11bHQ6IDEuNjUsXG4gICAgZGVicmlzSW50ZXJ2YWw6IDEyLFxuICAgIGJhbm5lcjogJ1BoYXNlIDM6IFBlYWsgTWFyaW5lIEhlYXR3YXZlIFx1MjAxNCBIb2xkIHRoZSByZWVmIHN5bWJpb3NpcyB1bnRpbCBjYWxtIHJldHVybnMhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ29yYWxQbGFjZW1lbnQge1xuICBzcGVjaWVzOiBDb3JhbFNwZWNpZXM7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzY2FsZTogbnVtYmVyO1xuICByb3RhdGlvbjogbnVtYmVyO1xufVxuXG4vLyBPcmdhbmljIGFycmFuZ2VtZW50IGFjcm9zcyB0aGUgY2VudHJhbCByb2NreSByZWVmIHBsYXRlYXUgKHdvcmxkIDEyODB4NzIwKVxuZXhwb3J0IGNvbnN0IENPUkFMX1BMQUNFTUVOVFM6IENvcmFsUGxhY2VtZW50W10gPSBbXG4gIHsgc3BlY2llczogJ2JyYW5jaGluZycsIHg6IDQyNSwgeTogMjQ1LCBzY2FsZTogMC40NCwgcm90YXRpb246IC0wLjE1IH0sXG4gIHsgc3BlY2llczogJ2JyYWluJywgICAgIHg6IDYzNSwgeTogMjE1LCBzY2FsZTogMC40Miwgcm90YXRpb246IDAuMiB9LFxuICB7IHNwZWNpZXM6ICd0YWJsZScsICAgICB4OiA4NDUsIHk6IDI1MCwgc2NhbGU6IDAuNDYsIHJvdGF0aW9uOiAwLjEyIH0sXG4gIHsgc3BlY2llczogJ3RhYmxlJywgICAgIHg6IDM0NSwgeTogMzg1LCBzY2FsZTogMC40NSwgcm90YXRpb246IC0wLjMgfSxcbiAgeyBzcGVjaWVzOiAnYnJhbmNoaW5nJywgeDogNTQ1LCB5OiAzNTUsIHNjYWxlOiAwLjQ4LCByb3RhdGlvbjogMC4zNSB9LFxuICB7IHNwZWNpZXM6ICdicmFpbicsICAgICB4OiA3NDUsIHk6IDM2NSwgc2NhbGU6IDAuNDUsIHJvdGF0aW9uOiAtMC4yMiB9LFxuICB7IHNwZWNpZXM6ICdicmFuY2hpbmcnLCB4OiA5MzAsIHk6IDM5MCwgc2NhbGU6IDAuNDMsIHJvdGF0aW9uOiAwLjQ1IH0sXG4gIHsgc3BlY2llczogJ2JyYWluJywgICAgIHg6IDQ3NSwgeTogNDk1LCBzY2FsZTogMC40Mywgcm90YXRpb246IDAuMSB9LFxuICB7IHNwZWNpZXM6ICd0YWJsZScsICAgICB4OiA3NjUsIHk6IDUwMCwgc2NhbGU6IDAuNDcsIHJvdGF0aW9uOiAtMC4xOCB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IERFQlJJU19TTE9UUzogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IFtcbiAgeyB4OiA0NTUsIHk6IDI5NSB9LFxuICB7IHg6IDc5NSwgeTogMjk1IH0sXG4gIHsgeDogNDE1LCB5OiA0NDUgfSxcbiAgeyB4OiA4NTUsIHk6IDQ0NSB9LFxuICB7IHg6IDY0MCwgeTogMzQ1IH0sXG4gIHsgeDogNjI1LCB5OiA0ODAgfSxcbl07XG4iLCAiaW1wb3J0IHsgQ09PTF9DT1NULCBGSVNIX0NPU1QsIFBIX0NPU1QgfSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQgeyBSZWVmSHVkU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJlc3VtZTogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblBhdXNlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uQ29vbDogKCkgPT4gdm9pZDtcbiAgb25DYXJib25hdGU6ICgpID0+IHZvaWQ7XG4gIG9uRGVwbG95RmlzaDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFJlZWZIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBvdmVybGF5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS10aXRsZScpITtcbiAgcHJpdmF0ZSBvdmVybGF5UGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1wYXVzZScpITtcbiAgcHJpdmF0ZSBvdmVybGF5RW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktZW5kJykhO1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN1bWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0UGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQtcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJ0bkNvb2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvb2wnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGgnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5GaXNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maXNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2YWxIZWFsdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWhlYWx0aCcpITtcbiAgcHJpdmF0ZSBiYXJIZWFsdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWhlYWx0aCcpITtcbiAgcHJpdmF0ZSB2YWxUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC10ZW1wJykhO1xuICBwcml2YXRlIGJhclRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXRlbXAnKSE7XG4gIHByaXZhdGUgdmFsUGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXBoJykhO1xuICBwcml2YXRlIGJhclBoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1waCcpITtcbiAgcHJpdmF0ZSB2YWxBbGdhZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYWxnYWUnKSE7XG4gIHByaXZhdGUgYmFyQWxnYWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWFsZ2FlJykhO1xuXG4gIHByaXZhdGUgZnVsY3J1bUJlYW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnVsY3J1bS1iZWFtJykhO1xuICBwcml2YXRlIHZhbEZ1bGNydW1TdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWZ1bGNydW0tc3RhdHVzJykhO1xuXG4gIHByaXZhdGUgdmFsUGhhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXBoYXNlJykhO1xuICBwcml2YXRlIHZhbFRpbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC10aW1lcicpITtcbiAgcHJpdmF0ZSB2YWxTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc2NvcmUnKSE7XG5cbiAgcHJpdmF0ZSB2YWxFbmVyZ3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWVuZXJneScpITtcbiAgcHJpdmF0ZSBiYXJFbmVyZ3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWVuZXJneScpITtcbiAgcHJpdmF0ZSB2YWxGaXNoQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWZpc2gtY291bnQnKSE7XG4gIHByaXZhdGUgdmFsRGVicmlzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1kZWJyaXMnKSE7XG5cbiAgcHJpdmF0ZSBldmVudEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdGl0bGVIaWdoc2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtaGlnaHNjb3JlJykhO1xuXG4gIHByaXZhdGUgZW5kQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWJhZGdlJykhO1xuICBwcml2YXRlIGVuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbmREZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1kZXNjJykhO1xuICBwcml2YXRlIGVuZEhlYWx0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtaGVhbHRoJykhO1xuICBwcml2YXRlIGVuZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zY29yZScpITtcbiAgcHJpdmF0ZSBlbmRCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1iZXN0JykhO1xuXG4gIHByaXZhdGUgYmFubmVyVGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPVxuICAgICAgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzIHx8ICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdztcblxuICAgIGNvbnN0IGRlYnJpc0NvcHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVicmlzLWluc3RydWN0aW9uLWNvcHknKTtcbiAgICBpZiAoZGVicmlzQ29weSAmJiB0aGlzLmlzVG91Y2hEZXZpY2UpIHtcbiAgICAgIGRlYnJpc0NvcHkudGV4dENvbnRlbnQgPVxuICAgICAgICAnVGFwIGRlYnJpcyBwaWxlcyBibG9ja2luZyBjdXJyZW50cyB0byByZXN0b3JlIGZsb3cgJiBnYWluIGVuZXJneS4nO1xuICAgIH1cblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuUmVzdW1lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXN1bWUoKSk7XG4gICAgdGhpcy5idG5SZXN0YXJ0UGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnQoKSk7XG4gICAgdGhpcy5idG5SZXBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnQoKSk7XG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUGF1c2UoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuXG4gICAgdGhpcy5idG5Db29sLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Db29sKCkpO1xuICAgIHRoaXMuYnRuUGguYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkNhcmJvbmF0ZSgpKTtcbiAgICB0aGlzLmJ0bkZpc2guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkRlcGxveUZpc2goKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnU3RhcnQgUmVzY3VlJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS5pbm5lckhUTUwgPSBtdXRlZFxuICAgICAgPyAnPHN2ZyB3aWR0aD1cIjIwXCIgaGVpZ2h0PVwiMjBcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyLjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cG9seWdvbiBwb2ludHM9XCIxMSA1IDYgOSAyIDkgMiAxNSA2IDE1IDExIDE5IDExIDVcIi8+PGxpbmUgeDE9XCIyM1wiIHkxPVwiOVwiIHgyPVwiMTdcIiB5Mj1cIjE1XCIvPjxsaW5lIHgxPVwiMTdcIiB5MT1cIjlcIiB4Mj1cIjIzXCIgeTI9XCIxNVwiLz48L3N2Zz4nXG4gICAgICA6ICc8c3ZnIHdpZHRoPVwiMjBcIiBoZWlnaHQ9XCIyMFwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiLz48cGF0aCBkPVwiTTE1LjU0IDguNDZhNSA1IDAgMCAxIDAgNy4wN1wiLz48cGF0aCBkPVwiTTE5LjA3IDQuOTNhMTAgMTAgMCAwIDEgMCAxNC4xNFwiLz48L3N2Zz4nO1xuICB9XG5cbiAgcHVibGljIHNob3dCYW5uZXIodGV4dDogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnZGFuZ2VyJyB8ICdwb3NpdGl2ZScgPSAnaW5mbycpOiB2b2lkIHtcbiAgICB0aGlzLmV2ZW50QmFubmVyLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2RhbmdlcicsICdwb3NpdGl2ZScsICd2aXNpYmxlJyk7XG4gICAgaWYgKHRvbmUgPT09ICdkYW5nZXInKSB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2RhbmdlcicpO1xuICAgIGlmICh0b25lID09PSAncG9zaXRpdmUnKSB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Bvc2l0aXZlJyk7XG4gICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG5cbiAgICBpZiAodGhpcy5iYW5uZXJUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuYmFubmVyVGltZW91dCk7XG4gICAgfVxuICAgIHRoaXMuYmFubmVyVGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIDQ1MDApO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzbmFwOiBSZWVmSHVkU25hcHNob3QpOiB2b2lkIHtcbiAgICAvLyBTY3JlZW4gdmlzaWJpbGl0eVxuICAgIGNvbnN0IHNob3dIdWQgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHNuYXAuc2NyZWVuID09PSAncGF1c2VkJztcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIXNob3dIdWQpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhc2hvd0h1ZCk7XG5cbiAgICB0aGlzLm92ZXJsYXlUaXRsZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5vdmVybGF5UGF1c2UuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdwYXVzZWQnKTtcbiAgICB0aGlzLm92ZXJsYXlFbmQuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdoaWRkZW4nLFxuICAgICAgc25hcC5zY3JlZW4gIT09ICd2aWN0b3J5JyAmJiBzbmFwLnNjcmVlbiAhPT0gJ2dhbWVvdmVyJyxcbiAgICApO1xuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnICYmIHNuYXAuaGlnaFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUhpZ2hzY29yZS50ZXh0Q29udGVudCA9IGBCZXN0IENvbnNlcnZhdGlvbiBTY29yZTogJHtzbmFwLmhpZ2hTY29yZX1gO1xuICAgIH1cblxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBjb25zdCB3b24gPSBzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5lbmRCYWRnZS50ZXh0Q29udGVudCA9IHdvbiA/ICdSZWVmIFNhdmVkJyA6ICdSZWVmIENvbGxhcHNlZCc7XG4gICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gd29uID8gJ1N5bWJpb3NpcyBSZXN0b3JlZCEnIDogJ1JlZWYgQmxlYWNoZWQnO1xuICAgICAgdGhpcy5lbmREZXNjLnRleHRDb250ZW50ID0gc25hcC5lbmRSZWFzb247XG4gICAgICB0aGlzLmVuZEhlYWx0aC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc25hcC5yZWVmSGVhbHRoKX0lYDtcbiAgICAgIHRoaXMuZW5kU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNjb3JlfWA7XG4gICAgICB0aGlzLmVuZEJlc3QudGV4dENvbnRlbnQgPSBgJHtzbmFwLmhpZ2hTY29yZX1gO1xuICAgIH1cblxuICAgIC8vIE1ldHJpY3NcbiAgICBjb25zdCBoZWFsdGhQY3QgPSBNYXRoLnJvdW5kKHNuYXAucmVlZkhlYWx0aCk7XG4gICAgdGhpcy52YWxIZWFsdGgudGV4dENvbnRlbnQgPSBgJHtoZWFsdGhQY3R9JWA7XG4gICAgdGhpcy5iYXJIZWFsdGguc3R5bGUud2lkdGggPSBgJHtoZWFsdGhQY3R9JWA7XG4gICAgY29uc3QgaGVhbHRoQ29sb3IgPVxuICAgICAgaGVhbHRoUGN0ID49IDY1ID8gJyMyZGQ0YmYnIDogaGVhbHRoUGN0ID49IDM1ID8gJyNmYmJmMjQnIDogJyNmYjcxODUnO1xuICAgIHRoaXMudmFsSGVhbHRoLnN0eWxlLmNvbG9yID0gaGVhbHRoQ29sb3I7XG4gICAgdGhpcy5iYXJIZWFsdGguc3R5bGUuYmFja2dyb3VuZENvbG9yID0gaGVhbHRoQ29sb3I7XG5cbiAgICB0aGlzLnZhbFRlbXAudGV4dENvbnRlbnQgPSBgKyR7c25hcC50ZW1wQW5vbWFseS50b0ZpeGVkKDEpfVx1MDBCMENgO1xuICAgIGNvbnN0IHRlbXBQY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHNuYXAudGVtcEFub21hbHkgLyAzLjUpICogMTAwKSk7XG4gICAgdGhpcy5iYXJUZW1wLnN0eWxlLndpZHRoID0gYCR7dGVtcFBjdH0lYDtcbiAgICBjb25zdCB0ZW1wQ29sb3IgPVxuICAgICAgc25hcC50ZW1wQW5vbWFseSA8PSAxLjEgPyAnIzM4YmRmOCcgOiBzbmFwLnRlbXBBbm9tYWx5IDw9IDEuOCA/ICcjZmJiZjI0JyA6ICcjZmI3MTg1JztcbiAgICB0aGlzLnZhbFRlbXAuc3R5bGUuY29sb3IgPSB0ZW1wQ29sb3I7XG4gICAgdGhpcy5iYXJUZW1wLnN0eWxlLmJhY2tncm91bmRDb2xvciA9IHRlbXBDb2xvcjtcblxuICAgIHRoaXMudmFsUGgudGV4dENvbnRlbnQgPSBzbmFwLm9jZWFuUGgudG9GaXhlZCgyKTtcbiAgICBjb25zdCBwaFBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgoKHNuYXAub2NlYW5QaCAtIDcuNikgLyAwLjYpICogMTAwKSkpO1xuICAgIHRoaXMuYmFyUGguc3R5bGUud2lkdGggPSBgJHtwaFBjdH0lYDtcbiAgICBjb25zdCBwaENvbG9yID1cbiAgICAgIHNuYXAub2NlYW5QaCA+PSA4LjAgPyAnI2MwODRmYycgOiBzbmFwLm9jZWFuUGggPj0gNy44NSA/ICcjZmJiZjI0JyA6ICcjZmI3MTg1JztcbiAgICB0aGlzLnZhbFBoLnN0eWxlLmNvbG9yID0gcGhDb2xvcjtcbiAgICB0aGlzLmJhclBoLnN0eWxlLmJhY2tncm91bmRDb2xvciA9IHBoQ29sb3I7XG5cbiAgICBjb25zdCBhbGdhZVBjdCA9IE1hdGgucm91bmQoc25hcC5hdmdNYWNyb2FsZ2FlKTtcbiAgICB0aGlzLnZhbEFsZ2FlLnRleHRDb250ZW50ID0gYCR7YWxnYWVQY3R9JWA7XG4gICAgdGhpcy5iYXJBbGdhZS5zdHlsZS53aWR0aCA9IGAke2FsZ2FlUGN0fSVgO1xuICAgIGNvbnN0IGFsZ2FlQ29sb3IgPVxuICAgICAgYWxnYWVQY3QgPD0gMzAgPyAnIzg0Y2MxNicgOiBhbGdhZVBjdCA8PSA2MCA/ICcjZmJiZjI0JyA6ICcjZmI3MTg1JztcbiAgICB0aGlzLnZhbEFsZ2FlLnN0eWxlLmNvbG9yID0gYWxnYWVDb2xvcjtcbiAgICB0aGlzLmJhckFsZ2FlLnN0eWxlLmJhY2tncm91bmRDb2xvciA9IGFsZ2FlQ29sb3I7XG5cbiAgICAvLyBCYWxhbmNlIFNjYWxlIEZ1bGNydW0gcm90YXRpb24gKC0xOGRlZyA9IHN0cmVzcyB0aXBwaW5nIGxlZnQsICsxOGRlZyA9IHN5bWJpb3NpcyByaWdodClcbiAgICBjb25zdCBhbmdsZURlZyA9IChzbmFwLmZ1bGNydW1UaWx0ICogMTYpLnRvRml4ZWQoMSk7XG4gICAgdGhpcy5mdWxjcnVtQmVhbS5zZXRBdHRyaWJ1dGUoJ3RyYW5zZm9ybScsIGByb3RhdGUoJHthbmdsZURlZ30gOTIgMTUpYCk7XG4gICAgaWYgKHNuYXAuZnVsY3J1bVRpbHQgPj0gMC4yNSkge1xuICAgICAgdGhpcy52YWxGdWxjcnVtU3RhdHVzLnRleHRDb250ZW50ID0gJ1Rocml2aW5nJztcbiAgICAgIHRoaXMudmFsRnVsY3J1bVN0YXR1cy5zdHlsZS5jb2xvciA9ICcjMmRkNGJmJztcbiAgICB9IGVsc2UgaWYgKHNuYXAuZnVsY3J1bVRpbHQgPj0gLTAuMTgpIHtcbiAgICAgIHRoaXMudmFsRnVsY3J1bVN0YXR1cy50ZXh0Q29udGVudCA9ICdCYWxhbmNlZCc7XG4gICAgICB0aGlzLnZhbEZ1bGNydW1TdGF0dXMuc3R5bGUuY29sb3IgPSAnI2ZkZTY4YSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudmFsRnVsY3J1bVN0YXR1cy50ZXh0Q29udGVudCA9ICdCbGVhY2hpbmchJztcbiAgICAgIHRoaXMudmFsRnVsY3J1bVN0YXR1cy5zdHlsZS5jb2xvciA9ICcjZmI3MTg1JztcbiAgICB9XG5cbiAgICAvLyBQaGFzZSwgdGltZXIsIHNjb3JlXG4gICAgdGhpcy52YWxQaGFzZS50ZXh0Q29udGVudCA9IGBQaGFzZSAke3NuYXAucGhhc2V9IC8gJHtzbmFwLnRvdGFsUGhhc2VzfWA7XG4gICAgY29uc3QgdG90YWxTZWMgPSBNYXRoLmNlaWwoc25hcC50aW1lUmVtYWluaW5nKTtcbiAgICBjb25zdCBtaW5zID0gTWF0aC5mbG9vcih0b3RhbFNlYyAvIDYwKTtcbiAgICBjb25zdCBzZWNzID0gdG90YWxTZWMgJSA2MDtcbiAgICB0aGlzLnZhbFRpbWVyLnRleHRDb250ZW50ID0gYCR7U3RyaW5nKG1pbnMpLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKHNlY3MpLnBhZFN0YXJ0KDIsICcwJyl9YDtcbiAgICB0aGlzLnZhbFNjb3JlLnRleHRDb250ZW50ID0gYCR7c25hcC5zY29yZX1gO1xuXG4gICAgLy8gRW5lcmd5ICYgdG9vbCBzdGF0ZXNcbiAgICBjb25zdCBlbmVyZ3lJbnQgPSBNYXRoLmZsb29yKHNuYXAuZW5lcmd5KTtcbiAgICB0aGlzLnZhbEVuZXJneS50ZXh0Q29udGVudCA9IGAke2VuZXJneUludH1gO1xuICAgIHRoaXMuYmFyRW5lcmd5LnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZCgoc25hcC5lbmVyZ3kgLyBzbmFwLm1heEVuZXJneSkgKiAxMDApfSVgO1xuXG4gICAgdGhpcy5idG5Db29sLmRpc2FibGVkID0gc25hcC5lbmVyZ3kgPCBDT09MX0NPU1QgfHwgc25hcC5jb29sQ29vbGRvd24gPiAwO1xuICAgIHRoaXMuYnRuUGguZGlzYWJsZWQgPSBzbmFwLmVuZXJneSA8IFBIX0NPU1QgfHwgc25hcC5waENvb2xkb3duID4gMDtcbiAgICB0aGlzLmJ0bkZpc2guZGlzYWJsZWQgPVxuICAgICAgc25hcC5lbmVyZ3kgPCBGSVNIX0NPU1QgfHxcbiAgICAgIHNuYXAuZmlzaENvb2xkb3duID4gMCB8fFxuICAgICAgc25hcC5wYXJyb3RmaXNoQ291bnQgPj0gc25hcC5tYXhQYXJyb3RmaXNoO1xuXG4gICAgdGhpcy52YWxGaXNoQ291bnQudGV4dENvbnRlbnQgPSBgKCR7c25hcC5wYXJyb3RmaXNoQ291bnR9LyR7c25hcC5tYXhQYXJyb3RmaXNofSlgO1xuXG4gICAgaWYgKHNuYXAuZGVicmlzQ291bnQgPT09IDApIHtcbiAgICAgIHRoaXMudmFsRGVicmlzLnRleHRDb250ZW50ID0gJ0N1cnJlbnRzIENsZWFyJztcbiAgICAgIHRoaXMudmFsRGVicmlzLnN0eWxlLmNvbG9yID0gJyM1ZWVhZDQnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZhbERlYnJpcy50ZXh0Q29udGVudCA9IGAke3NuYXAuZGVicmlzQ291bnR9IEJsb2NraW5nIWA7XG4gICAgICB0aGlzLnZhbERlYnJpcy5zdHlsZS5jb2xvciA9ICcjZmI3MTg1JztcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBSZWVmQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBXT1JMRF9IRUlHSFQsIFdPUkxEX1dJRFRIIH0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB7IFJlZWZTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBDb3JhbFN0YXRlLCBEZWJyaXNTdGF0ZSwgUGFycm90ZmlzaFN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQ29yYWxWaXN1YWwge1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBibGVhY2hlZDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2aWJyYW50OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGFsZ2FlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHN0YXR1c0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xufVxuXG5pbnRlcmZhY2UgRGVicmlzVmlzdWFsIHtcbiAgem9uZUdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgRmlzaFZpc3VhbCB7XG4gIHNoYWRvdzogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5pbnRlcmZhY2UgUmlwcGxlRWZmZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGluZVdpZHRoOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFJlZWZTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogUmVlZlNpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW8hOiBSZWVmQXVkaW87XG4gIHByaXZhdGUgb25SZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkh1ZFN5bmM/OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjYXVzdGljR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhlYXRUaW50UmVjdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgcHJpdmF0ZSBjb3JhbFZpc3VhbHMgPSBuZXcgTWFwPG51bWJlciwgQ29yYWxWaXN1YWw+KCk7XG4gIHByaXZhdGUgZGVicmlzVmlzdWFscyA9IG5ldyBNYXA8bnVtYmVyLCBEZWJyaXNWaXN1YWw+KCk7XG4gIHByaXZhdGUgZmlzaFZpc3VhbHMgPSBuZXcgTWFwPG51bWJlciwgRmlzaFZpc3VhbD4oKTtcblxuICBwcml2YXRlIHJpcHBsZXM6IFJpcHBsZUVmZmVjdFtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBGbG9hdGluZ1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBhbWJpZW50U3BlY2tzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcblxuICBwcml2YXRlIHNjZW5lVGltZSA9IDA7XG4gIHByaXZhdGUgaHVkU3luY0FjY3VtID0gMDtcbiAgcHJpdmF0ZSBpc1RvdWNoID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnUmVlZlNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kRXh0ZXJuYWwoXG4gICAgc2ltOiBSZWVmU2ltdWxhdGlvbixcbiAgICBhdWRpbzogUmVlZkF1ZGlvLFxuICAgIG9uUmVhZHk6ICgpID0+IHZvaWQsXG4gICAgb25IdWRTeW5jOiAoKSA9PiB2b2lkLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5vblJlYWR5Q2FsbGJhY2sgPSBvblJlYWR5O1xuICAgIHRoaXMub25IdWRTeW5jID0gb25IdWRTeW5jO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyZWVmX2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9yZWVmX2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29yYWxfYnJhbmNoaW5nJywgJ2Fzc2V0cy9zcHJpdGVzL2NvcmFsX2JyYW5jaGluZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvcmFsX2JyYW5jaGluZ19ibGVhY2hlZCcsICdhc3NldHMvc3ByaXRlcy9jb3JhbF9icmFuY2hpbmdfYmxlYWNoZWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3JhbF9icmFpbicsICdhc3NldHMvc3ByaXRlcy9jb3JhbF9icmFpbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvcmFsX2JyYWluX2JsZWFjaGVkJywgJ2Fzc2V0cy9zcHJpdGVzL2NvcmFsX2JyYWluX2JsZWFjaGVkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29yYWxfdGFibGUnLCAnYXNzZXRzL3Nwcml0ZXMvY29yYWxfdGFibGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3JhbF90YWJsZV9ibGVhY2hlZCcsICdhc3NldHMvc3ByaXRlcy9jb3JhbF90YWJsZV9ibGVhY2hlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BhcnJvdGZpc2gnLCAnYXNzZXRzL3Nwcml0ZXMvcGFycm90ZmlzaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hY3JvYWxnYWUnLCAnYXNzZXRzL3Nwcml0ZXMvbWFjcm9hbGdhZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0b3JtX2RlYnJpcycsICdhc3NldHMvc3ByaXRlcy9zdG9ybV9kZWJyaXMucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuaXNUb3VjaCA9XG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHwgJ29udG91Y2hzdGFydCcgaW4gd2luZG93O1xuXG4gICAgdGhpcy5jb3JhbFZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmRlYnJpc1Zpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmZpc2hWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5yaXBwbGVzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnNjZW5lVGltZSA9IDA7XG4gICAgdGhpcy5odWRTeW5jQWNjdW0gPSAwO1xuXG4gICAgLy8gQmFja2dyb3VuZCByZWVmIGZsb29yIHdpdGggc2xpZ2h0IG92ZXJzaXplIGJsZWVkIGZvciB1bHRyYS13aWRlIHZpZXdwb3J0c1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyLCAncmVlZl9mbG9vcicpXG4gICAgICAuc2V0RGlzcGxheVNpemUoV09STERfV0lEVEggKiAxLjE4LCBXT1JMRF9IRUlHSFQgKiAxLjE4KVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gR2VudGxlIGFuaW1hdGVkIHVuZGVyd2F0ZXIgY2F1c3RpY3MgbGF5ZXJcbiAgICB0aGlzLmNhdXN0aWNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gU2VlZCBkcmlmdGluZyBwbGFua3RvbiAvIG1hcmluZSBzbm93IHNwZWNrc1xuICAgIHRoaXMuYW1iaWVudFNwZWNrcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzQ7IGkrKykge1xuICAgICAgdGhpcy5hbWJpZW50U3BlY2tzLnB1c2goe1xuICAgICAgICB4OiAoaSAqIDE5NykgJSBXT1JMRF9XSURUSCxcbiAgICAgICAgeTogKGkgKiAxMTMpICUgV09STERfSEVJR0hULFxuICAgICAgICByOiAxLjUgKyAoaSAlIDMpICogMC45LFxuICAgICAgICBzcGVlZDogMTAgKyAoaSAlIDUpICogNCxcbiAgICAgICAgcGhhc2U6IGkgKiAwLjcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBCdWlsZCBjb3JhbCBjb2xvbmllc1xuICAgIHRoaXMucmVidWlsZENvcmFsVmlzdWFscygpO1xuXG4gICAgLy8gRWZmZWN0cyBncmFwaGljcyBsYXllciAocmlwcGxlcywgUk9TIHNwYXJrcywgYnViYmxlcywgZ3JhemluZyBmbGVja3MpXG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDApO1xuXG4gICAgLy8gU3VidGxlIGhlYXR3YXZlIHRpbnQgb3ZlcmxheVxuICAgIHRoaXMuaGVhdFRpbnRSZWN0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyLCBXT1JMRF9XSURUSCAqIDEuNCwgV09STERfSEVJR0hUICogMS40LCAweGZmNWEzNiwgMClcbiAgICAgIC5zZXREZXB0aCg0NSlcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgIC8vIEJpbmQgc2ltdWxhdGlvbiB2aXN1YWwgJiBhdWRpbyBldmVudHNcbiAgICB0aGlzLmJpbmRTaW11bGF0aW9uRXZlbnRzKCk7XG5cbiAgICAvLyBTeW5jIGluaXRpYWwgZmlzaCB2aXN1YWxzXG4gICAgdGhpcy5zeW5jRHluYW1pY0VudGl0aWVzKCk7XG5cbiAgICAvLyBDYW1lcmEgZnJhbWluZ1xuICAgIHRoaXMubGF5b3V0Q2FtZXJhKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0Q2FtZXJhKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIENsaWNraW5nIGVtcHR5IHJlZWYgd2hpbGUgcGxheWluZyB1bmxvY2tzIGF1ZGlvICYgc3Bhd25zIGdlbnRsZSB3YXRlciByaXBwbGVcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNpbT8uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgICAgeDogd29ybGRQdC54LFxuICAgICAgICAgIHk6IHdvcmxkUHQueSxcbiAgICAgICAgICByYWRpdXM6IDYsXG4gICAgICAgICAgbWF4UmFkaXVzOiAzNCxcbiAgICAgICAgICBjb2xvcjogMHg5OWY2ZTQsXG4gICAgICAgICAgYWxwaGE6IDAuNCxcbiAgICAgICAgICBsaW5lV2lkdGg6IDIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICB0aGlzLnNpbT8uZXZlbnRzLnJlbW92ZUFsbExpc3RlbmVycygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5vblJlYWR5Q2FsbGJhY2s/LigpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnNjZW5lVGltZSArPSBkdDtcblxuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcblxuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgICB0aGlzLnN5bmNWaXN1YWxzKGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZFN5bmNBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5odWRTeW5jQWNjdW0gPj0gMC4wOCkge1xuICAgICAgdGhpcy5odWRTeW5jQWNjdW0gPSAwO1xuICAgICAgdGhpcy5vbkh1ZFN5bmM/LigpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwRGV0ZXJtaW5pc3RpYyhzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwU2l6ZSA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDApIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcFNpemUsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnNjZW5lVGltZSArPSBkdDtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgICAgdGhpcy5zeW5jVmlzdWFscyhkdCk7XG4gICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgfVxuICAgIHRoaXMub25IdWRTeW5jPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Q2FtZXJhKHZpZXdXOiBudW1iZXIsIHZpZXdIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIC8vIEZpdCB0aGUgMTI4MHg3MjAgcmVlZiBhcmVuYSBjb21mb3J0YWJseSB3aXRoIHNsaWdodCBicmVhdGhpbmcgcm9vbSBmb3IgSFVEXG4gICAgY29uc3Qgem9vbVggPSB2aWV3VyAvIFdPUkxEX1dJRFRIO1xuICAgIGNvbnN0IHpvb21ZID0gdmlld0ggLyBXT1JMRF9IRUlHSFQ7XG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWF4KDAuMzUsIE1hdGgubWluKHpvb21YLCB6b29tWSkpO1xuICAgIGNhbS5zZXRab29tKHpvb20pO1xuICAgIGNhbS5jZW50ZXJPbihXT1JMRF9XSURUSCAvIDIsIFdPUkxEX0hFSUdIVCAvIDIpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkQ29yYWxWaXN1YWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLmNvcmFsVmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgdi5zaGFkb3cuZGVzdHJveSgpO1xuICAgICAgdi5ibGVhY2hlZC5kZXN0cm95KCk7XG4gICAgICB2LnZpYnJhbnQuZGVzdHJveSgpO1xuICAgICAgdi5hbGdhZS5kZXN0cm95KCk7XG4gICAgICB2LnN0YXR1c0dmeC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY29yYWxWaXN1YWxzLmNsZWFyKCk7XG5cbiAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IGNvcmFsIG9mIHRoaXMuc2ltLmNvcmFscykge1xuICAgICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGRcbiAgICAgICAgLmVsbGlwc2UoY29yYWwueCArIDUsIGNvcmFsLnkgKyA4LCAyMjAgKiBjb3JhbC5zY2FsZSwgMTg1ICogY29yYWwuc2NhbGUsIDB4MDQyMzM0LCAwLjM2KVxuICAgICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICAgIGNvbnN0IGJsZWFjaGVkID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGNvcmFsLngsIGNvcmFsLnksIGBjb3JhbF8ke2NvcmFsLnNwZWNpZXN9X2JsZWFjaGVkYClcbiAgICAgICAgLnNldFNjYWxlKGNvcmFsLnNjYWxlKVxuICAgICAgICAuc2V0Um90YXRpb24oY29yYWwucm90YXRpb24pXG4gICAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICAgIGNvbnN0IHZpYnJhbnQgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY29yYWwueCwgY29yYWwueSwgYGNvcmFsXyR7Y29yYWwuc3BlY2llc31gKVxuICAgICAgICAuc2V0U2NhbGUoY29yYWwuc2NhbGUpXG4gICAgICAgIC5zZXRSb3RhdGlvbihjb3JhbC5yb3RhdGlvbilcbiAgICAgICAgLnNldERlcHRoKDExKTtcblxuICAgICAgY29uc3QgYWxnYWUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY29yYWwueCwgY29yYWwueSwgJ21hY3JvYWxnYWUnKVxuICAgICAgICAuc2V0U2NhbGUoY29yYWwuc2NhbGUgKiAwLjUpXG4gICAgICAgIC5zZXRSb3RhdGlvbihjb3JhbC5yb3RhdGlvbiArIDAuNilcbiAgICAgICAgLnNldEFscGhhKDApXG4gICAgICAgIC5zZXREZXB0aCgxMyk7XG5cbiAgICAgIGNvbnN0IHN0YXR1c0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuXG4gICAgICB0aGlzLmNvcmFsVmlzdWFscy5zZXQoY29yYWwuaWQsIHsgc2hhZG93LCBibGVhY2hlZCwgdmlicmFudCwgYWxnYWUsIHN0YXR1c0dmeCB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW11bGF0aW9uRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLmV2ZW50cy5yZW1vdmVBbGxMaXN0ZW5lcnMoKTtcblxuICAgIHRoaXMuc2ltLmV2ZW50cy5vbignY29vbFB1bHNlJywgKHgsIHkpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2Nvb2wnLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgcmFkaXVzOiAyNSxcbiAgICAgICAgbWF4UmFkaXVzOiA1NjAsXG4gICAgICAgIGNvbG9yOiAweDM4YmRmOCxcbiAgICAgICAgYWxwaGE6IDAuODUsXG4gICAgICAgIGxpbmVXaWR0aDogNixcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHgsIHksIDIyLCAweDdkZDNmYywgMTMwLCAwLjkpO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxNCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2NhcmJvbmF0ZVB1bHNlJywgKHgsIHkpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2NhcmJvbmF0ZScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICByYWRpdXM6IDI1LFxuICAgICAgICBtYXhSYWRpdXM6IDU0MCxcbiAgICAgICAgY29sb3I6IDB4ZDhiNGZlLFxuICAgICAgICBhbHBoYTogMC44NSxcbiAgICAgICAgbGluZVdpZHRoOiA2LFxuICAgICAgfSk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QoeCwgeSwgMjQsIDB4ZTlkNWZmLCAxMTUsIDAuOTUpO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxNCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2Zpc2hEZXBsb3llZCcsIChmaXNoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdwYXJyb3RmaXNoJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgIHg6IGZpc2gueCxcbiAgICAgICAgeTogZmlzaC55LFxuICAgICAgICByYWRpdXM6IDEwLFxuICAgICAgICBtYXhSYWRpdXM6IDcyLFxuICAgICAgICBjb2xvcjogMHgyZGQ0YmYsXG4gICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICBsaW5lV2lkdGg6IDQsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChmaXNoLngsIGZpc2gueSwgMTAsIDB4NWVlYWQ0LCA3MCwgMC42NSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2Zpc2hHcmF6ZWQnLCAoZmlzaCwgY29yYWwpID0+IHtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChcbiAgICAgICAgKGZpc2gueCArIGNvcmFsLngpICogMC41LFxuICAgICAgICAoZmlzaC55ICsgY29yYWwueSkgKiAwLjUsXG4gICAgICAgIDYsXG4gICAgICAgIDB4ODRjYzE2LFxuICAgICAgICA1NSxcbiAgICAgICAgMC41NSxcbiAgICAgICk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2RlYnJpc1NwYXduZWQnLCAoZGVicmlzKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdoZWF0d2F2ZScsIHsgdm9sdW1lOiAwLjQ1LCByYXRlOiAxLjE1IH0pO1xuICAgICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgICB4OiBkZWJyaXMueCxcbiAgICAgICAgeTogZGVicmlzLnksXG4gICAgICAgIHJhZGl1czogMTQsXG4gICAgICAgIG1heFJhZGl1czogZGVicmlzLnJhZGl1cyxcbiAgICAgICAgY29sb3I6IDB4ZmI3MTg1LFxuICAgICAgICBhbHBoYTogMC43NSxcbiAgICAgICAgbGluZVdpZHRoOiA0LFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2RlYnJpc0NsZWFyZWQnLCAoZGVicmlzKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdkZWJyaXNfY2xlYXInLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgICAgeDogZGVicmlzLngsXG4gICAgICAgIHk6IGRlYnJpcy55LFxuICAgICAgICByYWRpdXM6IDE4LFxuICAgICAgICBtYXhSYWRpdXM6IDE0MCxcbiAgICAgICAgY29sb3I6IDB4MmRkNGJmLFxuICAgICAgICBhbHBoYTogMC45LFxuICAgICAgICBsaW5lV2lkdGg6IDUsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChkZWJyaXMueCwgZGVicmlzLnksIDE4LCAweGZkZTY4YSwgMTIwLCAwLjc1KTtcbiAgICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoMTgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdjb3JhbFJlY292ZXJlZCcsIChjb3JhbCkgPT4ge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgncmVjb3ZlcicsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgICB4OiBjb3JhbC54LFxuICAgICAgICB5OiBjb3JhbC55LFxuICAgICAgICByYWRpdXM6IDE2LFxuICAgICAgICBtYXhSYWRpdXM6IDk2LFxuICAgICAgICBjb2xvcjogMHg1ZWVhZDQsXG4gICAgICAgIGFscGhhOiAwLjksXG4gICAgICAgIGxpbmVXaWR0aDogNCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGNvcmFsLngsIGNvcmFsLnksIDE0LCAweDk5ZjZlNCwgNzUsIDAuODUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdjb3JhbFN0cmVzc1NwYXJrJywgKGNvcmFsKSA9PiB7XG4gICAgICAvLyBTdWJ0bGUgdG94aWMgb3h5Z2VuIHJhZGljYWwgKFJPUykgJiBleHBlbGxlZCB6b294YW50aGVsbGFlIGN1ZVxuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGNvcmFsLngsIGNvcmFsLnksIDQsIDB4ZmI3MTg1LCA0OCwgMC43KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChjb3JhbC54LCBjb3JhbC55LCAzLCAweGZiYmYyNCwgMzgsIDAuNjUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdwaGFzZUNoYW5nZWQnLCAocGhhc2UsIF9iYW5uZXIsIGlzRGFuZ2VyKSA9PiB7XG4gICAgICBpZiAocGhhc2UgPiAxICYmIGlzRGFuZ2VyKSB7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2hlYXR3YXZlJywgeyB2b2x1bWU6IDAuNjIgfSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2dhbWVFbmRlZCcsICh2aWN0b3J5KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KHZpY3RvcnkgPyAnd2luJyA6ICdsb3NlJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gICAgICB0aGlzLm9uSHVkU3luYz8uKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBVcGRhdGUgY29yYWxzOiBkeW5hbWljIHNtb290aCB0cmFuc2l0aW9uIGJldHdlZW4gdmlicmFudCBjb2xvciBhbmQgc3RhcmsgY2hhbGstd2hpdGVcbiAgICBmb3IgKGNvbnN0IGNvcmFsIG9mIHRoaXMuc2ltLmNvcmFscykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5jb3JhbFZpc3VhbHMuZ2V0KGNvcmFsLmlkKTtcbiAgICAgIGlmICghdmlzKSBjb250aW51ZTtcblxuICAgICAgY29uc3Qgc3ltTm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKGNvcmFsLnN5bWJpb3NpcyAvIDEwMCwgMCwgMSk7XG4gICAgICBjb25zdCBoZWFsdGhOb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoY29yYWwuaGVhbHRoIC8gMTAwLCAwLCAxKTtcbiAgICAgIGNvbnN0IGFsZ2FlTm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKGNvcmFsLm1hY3JvYWxnYWUgLyAxMDAsIDAsIDEpO1xuXG4gICAgICAvLyBHZW50bGUgbGl2aW5nIHBvbHlwIGJyZWF0aGluZyBwdWxzZVxuICAgICAgY29uc3QgYnJlYXRoZSA9IDEgKyBNYXRoLnNpbih0aGlzLnNjZW5lVGltZSAqIDEuOCArIGNvcmFsLmlkICogMS4xKSAqIDAuMDE4ICogc3ltTm9ybTtcbiAgICAgIHZpcy5ibGVhY2hlZC5zZXRTY2FsZShjb3JhbC5zY2FsZSAqIGJyZWF0aGUpO1xuICAgICAgdmlzLnZpYnJhbnQuc2V0U2NhbGUoY29yYWwuc2NhbGUgKiBicmVhdGhlKTtcblxuICAgICAgLy8gU21vb3RoIGNyb3NzZmFkZSBmcm9tIHZpYnJhbnQgdG8gc3RhcmsgY2hhbGstd2hpdGVcbiAgICAgIHZpcy52aWJyYW50LnNldEFscGhhKE1hdGgucG93KHN5bU5vcm0sIDAuODUpKTtcbiAgICAgIHZpcy5ibGVhY2hlZC5zZXRBbHBoYSgwLjcyICsgMC4yOCAqIGhlYWx0aE5vcm0pO1xuXG4gICAgICAvLyBNYWNyb2FsZ2FlIHNtb3RoZXJpbmcgb3ZlcmxheSBncm93cyBvdXR3YXJkIGFzIGFsZ2FlJSByaXNlc1xuICAgICAgaWYgKGFsZ2FlTm9ybSA+IDAuMDgpIHtcbiAgICAgICAgdmlzLmFsZ2FlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHZpcy5hbGdhZS5zZXRBbHBoYShQaGFzZXIuTWF0aC5DbGFtcCgoYWxnYWVOb3JtIC0gMC4wNikgKiAxLjA1LCAwLCAwLjk0KSk7XG4gICAgICAgIHZpcy5hbGdhZS5zZXRTY2FsZShjb3JhbC5zY2FsZSAqICgwLjQyICsgYWxnYWVOb3JtICogMC42OCkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdmlzLmFsZ2FlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuXG4gICAgICAvLyBEcmF3IHN1YnRsZSBjb2xvbnkgc3RhdHVzIGFyYyAmIGJsb2NrZWQgcmluZ1xuICAgICAgdmlzLnN0YXR1c0dmeC5jbGVhcigpO1xuICAgICAgY29uc3QgcmluZ1kgPSBjb3JhbC55ICsgNTIgKiBjb3JhbC5zY2FsZSArIDIyO1xuICAgICAgY29uc3QgYmFyVyA9IDU0O1xuICAgICAgY29uc3QgYmFySCA9IDU7XG5cbiAgICAgIC8vIE9ubHkgc2hvdyBtaW5pIGJhciB3aGVuIHN0cmVzc2VkLCBibGVhY2hlZCwgb3IgYWxnYWUgPiAyNSUgc28gaGVhbHRoeSByZWVmIHN0YXlzIGNsZWFuXG4gICAgICBpZiAoY29yYWwuc3ltYmlvc2lzIDwgNzUgfHwgY29yYWwubWFjcm9hbGdhZSA+IDI1IHx8IGNvcmFsLmJsb2NrZWQpIHtcbiAgICAgICAgdmlzLnN0YXR1c0dmeC5maWxsU3R5bGUoMHgwNDFlMmIsIDAuNzUpO1xuICAgICAgICB2aXMuc3RhdHVzR2Z4LmZpbGxSb3VuZGVkUmVjdChjb3JhbC54IC0gYmFyVyAvIDIgLSAxLCByaW5nWSAtIDEsIGJhclcgKyAyLCBiYXJIICsgMiwgMyk7XG4gICAgICAgIGNvbnN0IGZpbGxDb2wgPVxuICAgICAgICAgIGNvcmFsLnN5bWJpb3NpcyA+PSA1NSA/IDB4MmRkNGJmIDogY29yYWwuc3ltYmlvc2lzID49IDI4ID8gMHhmYmJmMjQgOiAweGZiNzE4NTtcbiAgICAgICAgdmlzLnN0YXR1c0dmeC5maWxsU3R5bGUoZmlsbENvbCwgMC45NSk7XG4gICAgICAgIHZpcy5zdGF0dXNHZnguZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgICAgIGNvcmFsLnggLSBiYXJXIC8gMixcbiAgICAgICAgICByaW5nWSxcbiAgICAgICAgICBNYXRoLm1heCgzLCBiYXJXICogc3ltTm9ybSksXG4gICAgICAgICAgYmFySCxcbiAgICAgICAgICAyLFxuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICBpZiAoY29yYWwuYmxvY2tlZCkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNDUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5zY2VuZVRpbWUgKiA2ICsgY29yYWwuaWQpO1xuICAgICAgICB2aXMuc3RhdHVzR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmI3MTg1LCBwdWxzZSk7XG4gICAgICAgIHZpcy5zdGF0dXNHZnguc3Ryb2tlQ2lyY2xlKGNvcmFsLngsIGNvcmFsLnksIDEyOCAqIGNvcmFsLnNjYWxlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBTeW5jIGR5bmFtaWMgZGVicmlzICYgcGFycm90ZmlzaCBzcHJpdGVzXG4gICAgdGhpcy5zeW5jRHluYW1pY0VudGl0aWVzKCk7XG5cbiAgICAvLyAzLiBEcmF3IGFtYmllbnQgY2F1c3RpY3MgJiBkcmlmdGluZyBzcGVja3NcbiAgICB0aGlzLmRyYXdDYXVzdGljcyhkdCk7XG5cbiAgICAvLyA0LiBEcmF3IHJpcHBsZXMgJiBwYXJ0aWNsZXNcbiAgICB0aGlzLmRyYXdFZmZlY3RzKGR0KTtcblxuICAgIC8vIDUuIEhlYXR3YXZlIHdhdGVyIHRpbnQgb3ZlcmxheVxuICAgIGNvbnN0IGhlYXRBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLnNpbS50ZW1wQW5vbWFseSAtIDEuMjUpIC8gMi4yNSwgMCwgMSkgKiAwLjIyO1xuICAgIHRoaXMuaGVhdFRpbnRSZWN0LnNldEFscGhhKGhlYXRBbHBoYSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNEeW5hbWljRW50aXRpZXMoKTogdm9pZCB7XG4gICAgLy8gRGVicmlzXG4gICAgY29uc3QgYWN0aXZlRGVicmlzSWRzID0gbmV3IFNldCh0aGlzLnNpbS5kZWJyaXMubWFwKChkKSA9PiBkLmlkKSk7XG4gICAgZm9yIChjb25zdCBbaWQsIHZpc10gb2YgdGhpcy5kZWJyaXNWaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVEZWJyaXNJZHMuaGFzKGlkKSkge1xuICAgICAgICB2aXMuem9uZUdmeC5kZXN0cm95KCk7XG4gICAgICAgIHZpcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB2aXMubGFiZWwuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmRlYnJpc1Zpc3VhbHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5zaW0uZGVicmlzKSB7XG4gICAgICBsZXQgdmlzID0gdGhpcy5kZWJyaXNWaXN1YWxzLmdldChkLmlkKTtcbiAgICAgIGlmICghdmlzKSB7XG4gICAgICAgIHZpcyA9IHRoaXMuY3JlYXRlRGVicmlzVmlzdWFsKGQpO1xuICAgICAgICB0aGlzLmRlYnJpc1Zpc3VhbHMuc2V0KGQuaWQsIHZpcyk7XG4gICAgICB9XG4gICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnNjZW5lVGltZSAqIDIuNiArIGQuaWQpICogMztcbiAgICAgIHZpcy5zcHJpdGUuc2V0UG9zaXRpb24oZC54LCBkLnkgKyBib2IpO1xuICAgICAgdmlzLmxhYmVsLnNldFBvc2l0aW9uKGQueCwgZC55IC0gNDYgKyBib2IgKiAwLjUpO1xuXG4gICAgICBjb25zdCBwdWxzZSA9IDAuMjIgKyAwLjEyICogTWF0aC5zaW4odGhpcy5zY2VuZVRpbWUgKiA0LjUgKyBkLmlkKTtcbiAgICAgIHZpcy56b25lR2Z4LmNsZWFyKCk7XG4gICAgICB2aXMuem9uZUdmeC5maWxsU3R5bGUoMHhmYjcxODUsIHB1bHNlICogMC40Mik7XG4gICAgICB2aXMuem9uZUdmeC5maWxsQ2lyY2xlKGQueCwgZC55LCBkLnJhZGl1cyk7XG4gICAgICB2aXMuem9uZUdmeC5saW5lU3R5bGUoMi41LCAweGZiNzE4NSwgcHVsc2UgKyAwLjMpO1xuICAgICAgdmlzLnpvbmVHZnguc3Ryb2tlQ2lyY2xlKGQueCwgZC55LCBkLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gUGFycm90ZmlzaFxuICAgIGNvbnN0IGFjdGl2ZUZpc2hJZHMgPSBuZXcgU2V0KHRoaXMuc2ltLnBhcnJvdGZpc2gubWFwKChmKSA9PiBmLmlkKSk7XG4gICAgZm9yIChjb25zdCBbaWQsIHZpc10gb2YgdGhpcy5maXNoVmlzdWFscy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlRmlzaElkcy5oYXMoaWQpKSB7XG4gICAgICAgIHZpcy5zaGFkb3cuZGVzdHJveSgpO1xuICAgICAgICB2aXMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5maXNoVmlzdWFscy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLnNpbS5wYXJyb3RmaXNoKSB7XG4gICAgICBsZXQgdmlzID0gdGhpcy5maXNoVmlzdWFscy5nZXQoZi5pZCk7XG4gICAgICBpZiAoIXZpcykge1xuICAgICAgICB2aXMgPSB0aGlzLmNyZWF0ZUZpc2hWaXN1YWwoZik7XG4gICAgICAgIHRoaXMuZmlzaFZpc3VhbHMuc2V0KGYuaWQsIHZpcyk7XG4gICAgICB9XG4gICAgICBjb25zdCB3YWcgPSBNYXRoLnNpbihmLnN3aW1QaGFzZSkgKiAwLjA4O1xuICAgICAgY29uc3QgYmFzZVNjYWxlID0gMC4zMTtcbiAgICAgIHZpcy5zcHJpdGUuc2V0UG9zaXRpb24oZi54LCBmLnkpO1xuICAgICAgdmlzLnNwcml0ZS5zZXRSb3RhdGlvbihmLmFuZ2xlICsgd2FnKTtcbiAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlLCBiYXNlU2NhbGUgKiAoMSArIE1hdGguc2luKGYuc3dpbVBoYXNlICogMikgKiAwLjA0KSk7XG5cbiAgICAgIC8vIEZhZGUgb3V0IGdlbnRseSBpbiBmaW5hbCAyIHNlY29uZHMgb2YgcGF0cm9sXG4gICAgICBjb25zdCBmYWRlSW4gPSBQaGFzZXIuTWF0aC5DbGFtcChmLmxpZmV0aW1lIC8gMC41LCAwLjI1LCAxKTtcbiAgICAgIGNvbnN0IGZhZGVPdXQgPVxuICAgICAgICB0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICAgICAgICA/IDFcbiAgICAgICAgICA6IFBoYXNlci5NYXRoLkNsYW1wKChmLm1heExpZmV0aW1lIC0gZi5saWZldGltZSkgLyAyLjIsIDAsIDEpO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbihmYWRlSW4sIGZhZGVPdXQpO1xuICAgICAgdmlzLnNwcml0ZS5zZXRBbHBoYShhbHBoYSk7XG5cbiAgICAgIHZpcy5zaGFkb3cuc2V0UG9zaXRpb24oZi54ICsgOCwgZi55ICsgMTQpO1xuICAgICAgdmlzLnNoYWRvdy5zZXRSb3RhdGlvbihmLmFuZ2xlKTtcbiAgICAgIHZpcy5zaGFkb3cuc2V0QWxwaGEoYWxwaGEgKiAwLjI4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZURlYnJpc1Zpc3VhbChkOiBEZWJyaXNTdGF0ZSk6IERlYnJpc1Zpc3VhbCB7XG4gICAgY29uc3Qgem9uZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoZC54LCBkLnksICdzdG9ybV9kZWJyaXMnKVxuICAgICAgLnNldFNjYWxlKDAuMzYpXG4gICAgICAuc2V0Um90YXRpb24oZC5yb3RhdGlvbilcbiAgICAgIC5zZXREZXB0aCgyNilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7XG4gICAgICAgIGhpdEFyZWE6IG5ldyBQaGFzZXIuR2VvbS5DaXJjbGUoMTI4LCAxMjgsIDEzOCksXG4gICAgICAgIGhpdEFyZWFDYWxsYmFjazogUGhhc2VyLkdlb20uQ2lyY2xlLkNvbnRhaW5zLFxuICAgICAgICB1c2VIYW5kQ3Vyc29yOiB0cnVlLFxuICAgICAgfSk7XG5cbiAgICBzcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLmNsZWFyRGVicmlzQnlJZChkLmlkKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGQueCwgZC55IC0gNDYsIHRoaXMuaXNUb3VjaCA/ICdUQVAgVE8gQ0xFQVInIDogJ0NMSUNLIFRPIENMRUFSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmYxZjInLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjOWYxMjM5JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA3LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMzIpO1xuXG4gICAgcmV0dXJuIHsgem9uZUdmeCwgc3ByaXRlLCBsYWJlbCB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVGaXNoVmlzdWFsKGY6IFBhcnJvdGZpc2hTdGF0ZSk6IEZpc2hWaXN1YWwge1xuICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLmVsbGlwc2UoZi54ICsgOCwgZi55ICsgMTQsIDYyLCAyNCwgMHgwMzIwMzAsIDAuMjgpLnNldERlcHRoKDIwKTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKGYueCwgZi55LCAncGFycm90ZmlzaCcpXG4gICAgICAuc2V0U2NhbGUoMC4zMSlcbiAgICAgIC5zZXRSb3RhdGlvbihmLmFuZ2xlKVxuICAgICAgLnNldERlcHRoKDI4KTtcbiAgICByZXR1cm4geyBzaGFkb3csIHNwcml0ZSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2F1c3RpY3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2F1c3RpY0dmeC5jbGVhcigpO1xuICAgIC8vIFN1YnRsZSBzdW5saXQgdW5kZXJ3YXRlciBjYXVzdGljIHNoaW1tZXIgcmluZ3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgY3ggPSAyNDAgKyBpICogMTY1ICsgTWF0aC5zaW4odGhpcy5zY2VuZVRpbWUgKiAwLjQ1ICsgaSAqIDEuNCkgKiAzMjtcbiAgICAgIGNvbnN0IGN5ID0gMjIwICsgKGkgJSAyKSAqIDI2MCArIE1hdGguY29zKHRoaXMuc2NlbmVUaW1lICogMC4zOCArIGkpICogMjg7XG4gICAgICBjb25zdCByYWQgPSA1OCArIE1hdGguc2luKHRoaXMuc2NlbmVUaW1lICogMC45ICsgaSAqIDIpICogMTQ7XG4gICAgICB0aGlzLmNhdXN0aWNHZngubGluZVN0eWxlKDIsIDB4Y2ZmYWZlLCAwLjA4NSk7XG4gICAgICB0aGlzLmNhdXN0aWNHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcmFkKTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgZHJpZnRpbmcgcGxhbmt0b24gcGFydGljbGVzXG4gICAgdGhpcy5jYXVzdGljR2Z4LmZpbGxTdHlsZSgweGUwZjdmYSwgMC4zMik7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuYW1iaWVudFNwZWNrcykge1xuICAgICAgcy54ICs9IHMuc3BlZWQgKiBkdDtcbiAgICAgIHMueSArPSBNYXRoLnNpbih0aGlzLnNjZW5lVGltZSAqIDAuOSArIHMucGhhc2UpICogNiAqIGR0O1xuICAgICAgaWYgKHMueCA+IFdPUkxEX1dJRFRIICsgMTApIHMueCA9IC0xMDtcbiAgICAgIGlmIChzLnkgPCAtMTApIHMueSA9IFdPUkxEX0hFSUdIVCArIDEwO1xuICAgICAgaWYgKHMueSA+IFdPUkxEX0hFSUdIVCArIDEwKSBzLnkgPSAtMTA7XG4gICAgICB0aGlzLmNhdXN0aWNHZnguZmlsbENpcmNsZShzLngsIHMueSwgcy5yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdFZmZlY3RzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaXBwbGVzW2ldO1xuICAgICAgci5yYWRpdXMgKz0gKHIubWF4UmFkaXVzIC0gci5yYWRpdXMpICogTWF0aC5taW4oMSwgZHQgKiA0LjUpICsgNDUgKiBkdDtcbiAgICAgIHIuYWxwaGEgLT0gZHQgKiAxLjE1O1xuICAgICAgaWYgKHIuYWxwaGEgPD0gMC4wMSB8fCByLnJhZGl1cyA+PSByLm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLnJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKHIubGluZVdpZHRoLCByLmNvbG9yLCByLmFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKHIueCwgci55LCByLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ4ICo9IDAuOTY7XG4gICAgICBwLnZ5ICo9IDAuOTY7XG4gICAgICBjb25zdCB0ID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIHAuYWxwaGEgKiB0KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5yYWRpdXMgKiAoMC41ICsgMC41ICogdCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGNvdW50OiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBzcGVlZDogbnVtYmVyLFxuICAgIG1heExpZmU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ1O1xuICAgICAgY29uc3Qgc3BkID0gc3BlZWQgKiAoMC40ICsgTWF0aC5yYW5kb20oKSAqIDAuNzUpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCxcbiAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BkLFxuICAgICAgICByYWRpdXM6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBhbHBoYTogMC45MixcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogbWF4TGlmZSAqICgwLjcgKyBNYXRoLnJhbmRvbSgpICogMC41KSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkcy5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcik6IGJvb2xlYW4gPT4ge1xuICAgICAgY29uc3Qgbm93ID0gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdID8/IGZhbHNlO1xuICAgICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnNbaWR4XSA9IG5vdztcbiAgICAgIHJldHVybiBub3cgJiYgIXByZXY7XG4gICAgfTtcblxuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHByZXNzZWQoMCkpIHRoaXMuc2ltLnVzZUNvb2woKTsgLy8gQSAtPiBDb29sIFB1bHNlXG4gICAgICBpZiAocHJlc3NlZCgxKSkgdGhpcy5zaW0udXNlQ2FyYm9uYXRlKCk7IC8vIEIgLT4gQnVmZmVyIHBIXG4gICAgICBpZiAocHJlc3NlZCgyKSkgdGhpcy5zaW0uZGVwbG95UGFycm90ZmlzaCgpOyAvLyBYIC0+IERlcGxveSBQYXJyb3RmaXNoXG4gICAgICBpZiAocHJlc3NlZCgzKSkgdGhpcy5zaW0uY2xlYXJGaXJzdERlYnJpcygpOyAvLyBZIC0+IENsZWFyIERlYnJpc1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDT09MX0NPT0xET1dOLFxuICBDT09MX0NPU1QsXG4gIENPT0xfREVMVEEsXG4gIENPUkFMX1BMQUNFTUVOVFMsXG4gIERFQlJJU19CTE9DS19SQURJVVMsXG4gIERFQlJJU19DTEVBUl9FTkVSR1ksXG4gIERFQlJJU19DTEVBUl9TQ09SRSxcbiAgREVCUklTX1NMT1RTLFxuICBERUZFQVRfTUFYX0FMR0FFLFxuICBFTkVSR1lfUkVHRU5fUEVSX1NFQyxcbiAgRklTSF9DT09MRE9XTixcbiAgRklTSF9DT1NULFxuICBGSVNIX0xJRkVUSU1FLFxuICBNQVhfREVCUklTLFxuICBNQVhfRU5FUkdZLFxuICBNQVhfUEFSUk9URklTSCxcbiAgTUlTU0lPTl9EVVJBVElPTl9TRUMsXG4gIFBIX0NPT0xET1dOLFxuICBQSF9DT1NULFxuICBQSF9ERUxUQSxcbiAgUEhBU0VTLFxuICBTVEFSVElOR19FTkVSR1ksXG4gIFZJQ1RPUllfTUlOX0hFQUxUSCxcbiAgV09STERfSEVJR0hULFxuICBXT1JMRF9XSURUSCxcbn0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHtcbiAgQ29yYWxTdGF0ZSxcbiAgRGVicmlzU3RhdGUsXG4gIFBhcnJvdGZpc2hTdGF0ZSxcbiAgUmVlZkh1ZFNuYXBzaG90LFxuICBTY3JlZW5TdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltdWxhdGlvbkV2ZW50cyB7XG4gIGNvb2xQdWxzZTogKHg6IG51bWJlciwgeTogbnVtYmVyLCBibG9ja2VkQ291bnQ6IG51bWJlcikgPT4gdm9pZDtcbiAgY2FyYm9uYXRlUHVsc2U6ICh4OiBudW1iZXIsIHk6IG51bWJlciwgYmxvY2tlZENvdW50OiBudW1iZXIpID0+IHZvaWQ7XG4gIGZpc2hEZXBsb3llZDogKGZpc2g6IFBhcnJvdGZpc2hTdGF0ZSkgPT4gdm9pZDtcbiAgZmlzaEdyYXplZDogKGZpc2g6IFBhcnJvdGZpc2hTdGF0ZSwgY29yYWw6IENvcmFsU3RhdGUsIGFtb3VudDogbnVtYmVyKSA9PiB2b2lkO1xuICBkZWJyaXNTcGF3bmVkOiAoZGVicmlzOiBEZWJyaXNTdGF0ZSkgPT4gdm9pZDtcbiAgZGVicmlzQ2xlYXJlZDogKGRlYnJpczogRGVicmlzU3RhdGUpID0+IHZvaWQ7XG4gIGNvcmFsUmVjb3ZlcmVkOiAoY29yYWw6IENvcmFsU3RhdGUpID0+IHZvaWQ7XG4gIGNvcmFsU3RyZXNzU3Bhcms6IChjb3JhbDogQ29yYWxTdGF0ZSkgPT4gdm9pZDtcbiAgcGhhc2VDaGFuZ2VkOiAocGhhc2U6IG51bWJlciwgYmFubmVyOiBzdHJpbmcsIGlzRGFuZ2VyOiBib29sZWFuKSA9PiB2b2lkO1xuICBiYW5uZXI6ICh0ZXh0OiBzdHJpbmcsIHRvbmU6ICdpbmZvJyB8ICdkYW5nZXInIHwgJ3Bvc2l0aXZlJykgPT4gdm9pZDtcbiAgZ2FtZUVuZGVkOiAodmljdG9yeTogYm9vbGVhbiwgcmVhc29uOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBSZWVmU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyByZWFkb25seSBldmVudHMgPSBuZXcgRXZlbnRFbWl0dGVyPFNpbXVsYXRpb25FdmVudHM+KCk7XG5cbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgY29yYWxzOiBDb3JhbFN0YXRlW10gPSBbXTtcbiAgcHVibGljIGRlYnJpczogRGVicmlzU3RhdGVbXSA9IFtdO1xuICBwdWJsaWMgcGFycm90ZmlzaDogUGFycm90ZmlzaFN0YXRlW10gPSBbXTtcblxuICBwdWJsaWMgdGVtcEFub21hbHkgPSAwLjQ1OyAvLyBcdTAwQjBDIGFib3ZlIGJhc2VsaW5lICgwLjAgLi4gMy41KVxuICBwdWJsaWMgb2NlYW5QaCA9IDguMTI7IC8vIDcuNjAgLi4gOC4yMFxuICBwdWJsaWMgZW5lcmd5ID0gU1RBUlRJTkdfRU5FUkdZO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgaGlnaFNjb3JlID0gMDtcbiAgcHVibGljIGVsYXBzZWQgPSAwO1xuICBwdWJsaWMgY3VycmVudFBoYXNlID0gMTtcbiAgcHVibGljIGRlYnJpc0NsZWFyZWQgPSAwO1xuICBwdWJsaWMgZW5kUmVhc29uID0gJyc7XG5cbiAgcHVibGljIGNvb2xDb29sZG93biA9IDA7XG4gIHB1YmxpYyBwaENvb2xkb3duID0gMDtcbiAgcHVibGljIGZpc2hDb29sZG93biA9IDA7XG5cbiAgcHJpdmF0ZSBuZXh0RGVicmlzSWQgPSAxO1xuICBwcml2YXRlIG5leHRGaXNoSWQgPSAxO1xuICBwcml2YXRlIGRlYnJpc1RpbWVyID0gOC41O1xuICBwcml2YXRlIGhlYXR3YXZlV2FybmluZ0Nvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBzdHJlc3NTcGFya1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBzY29yZUFjY3VtID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnJlc2V0KCd0aXRsZScpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KHRhcmdldFNjcmVlbjogU2NyZWVuU3RhdGUgPSAncGxheWluZycpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHRhcmdldFNjcmVlbjtcbiAgICB0aGlzLnRlbXBBbm9tYWx5ID0gMC40NTtcbiAgICB0aGlzLm9jZWFuUGggPSA4LjEyO1xuICAgIHRoaXMuZW5lcmd5ID0gU1RBUlRJTkdfRU5FUkdZO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5jdXJyZW50UGhhc2UgPSAxO1xuICAgIHRoaXMuZGVicmlzQ2xlYXJlZCA9IDA7XG4gICAgdGhpcy5lbmRSZWFzb24gPSAnJztcbiAgICB0aGlzLmNvb2xDb29sZG93biA9IDA7XG4gICAgdGhpcy5waENvb2xkb3duID0gMDtcbiAgICB0aGlzLmZpc2hDb29sZG93biA9IDA7XG4gICAgdGhpcy5kZWJyaXNUaW1lciA9IDcuNTtcbiAgICB0aGlzLmhlYXR3YXZlV2FybmluZ0Nvb2xkb3duID0gMDtcbiAgICB0aGlzLnN0cmVzc1NwYXJrVGltZXIgPSAwO1xuICAgIHRoaXMuc2NvcmVBY2N1bSA9IDA7XG4gICAgdGhpcy5uZXh0RGVicmlzSWQgPSAxO1xuICAgIHRoaXMubmV4dEZpc2hJZCA9IDE7XG5cbiAgICB0aGlzLmNvcmFscyA9IENPUkFMX1BMQUNFTUVOVFMubWFwKChwLCBpZHgpID0+ICh7XG4gICAgICBpZDogaWR4ICsgMSxcbiAgICAgIHNwZWNpZXM6IHAuc3BlY2llcyxcbiAgICAgIHg6IHAueCxcbiAgICAgIHk6IHAueSxcbiAgICAgIHNjYWxlOiBwLnNjYWxlLFxuICAgICAgcm90YXRpb246IHAucm90YXRpb24sXG4gICAgICBzeW1iaW9zaXM6IDgyICsgKGlkeCAlIDMpICogNCxcbiAgICAgIGhlYWx0aDogODYgKyAoaWR4ICUgMikgKiA0LFxuICAgICAgbWFjcm9hbGdhZTogOCArIChpZHggJSAzKSAqIDMsXG4gICAgICBzdHJlc3M6IDAsXG4gICAgICBibG9ja2VkOiBmYWxzZSxcbiAgICAgIHJlY292ZXJlZFJlY2VudGx5OiBmYWxzZSxcbiAgICB9KSk7XG5cbiAgICB0aGlzLmRlYnJpcyA9IFtdO1xuICAgIHRoaXMucGFycm90ZmlzaCA9IFtdO1xuXG4gICAgLy8gU3RhcnQgd2l0aCAyIHBhdHJvbGxpbmcgcGFycm90ZmlzaCBzbyB0aGUgcmVlZiBmZWVscyBpbW1lZGlhdGVseSBhbGl2ZVxuICAgIHRoaXMuc3Bhd25QYXJyb3RmaXNoSW50ZXJuYWwoMzEwLCAzMTApO1xuICAgIHRoaXMuc3Bhd25QYXJyb3RmaXNoSW50ZXJuYWwoOTYwLCA0MjApO1xuXG4gICAgaWYgKHRhcmdldFNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdwaGFzZUNoYW5nZWQnLCAxLCBQSEFTRVNbMF0uYmFubmVyLCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMucmVzZXQoJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRIaWdoU2NvcmUoc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoc2NvcmUpICYmIHNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5mbG9vcihzY29yZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcblxuICAgIC8vIE9uIHRpdGxlIHNjcmVlbiwgZ2VudGx5IGFuaW1hdGUgcGFycm90ZmlzaCBzd2ltbWluZyBhcm91bmQgdGhlIGxpdmluZyByZWVmXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnVwZGF0ZVBhcnJvdGZpc2goY2xhbXBlZER0LCB0cnVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkRHQ7XG4gICAgdGhpcy5jb29sQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmNvb2xDb29sZG93biAtIGNsYW1wZWREdCk7XG4gICAgdGhpcy5waENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5waENvb2xkb3duIC0gY2xhbXBlZER0KTtcbiAgICB0aGlzLmZpc2hDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZmlzaENvb2xkb3duIC0gY2xhbXBlZER0KTtcbiAgICB0aGlzLmhlYXR3YXZlV2FybmluZ0Nvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5oZWF0d2F2ZVdhcm5pbmdDb29sZG93biAtIGNsYW1wZWREdCk7XG5cbiAgICAvLyBQaGFzZSBwcm9ncmVzc2lvblxuICAgIGNvbnN0IHBoYXNlQ2ZnID0gdGhpcy5nZXRBY3RpdmVQaGFzZUNvbmZpZygpO1xuICAgIGlmIChwaGFzZUNmZy5waGFzZSAhPT0gdGhpcy5jdXJyZW50UGhhc2UpIHtcbiAgICAgIHRoaXMuY3VycmVudFBoYXNlID0gcGhhc2VDZmcucGhhc2U7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KFxuICAgICAgICAncGhhc2VDaGFuZ2VkJyxcbiAgICAgICAgcGhhc2VDZmcucGhhc2UsXG4gICAgICAgIHBoYXNlQ2ZnLmJhbm5lcixcbiAgICAgICAgcGhhc2VDZmcucGhhc2UgPj0gMixcbiAgICAgICk7XG4gICAgICAvLyBCb251cyBzY29yZSBmb3Igc3Vydml2aW5nIGludG8gdGhlIG5leHQgcGhhc2VcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgIH1cblxuICAgIC8vIFJlZ2VuZXJhdGUgY29uc2VydmF0aW9uIGVuZXJneVxuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oTUFYX0VORVJHWSwgdGhpcy5lbmVyZ3kgKyBFTkVSR1lfUkVHRU5fUEVSX1NFQyAqIGNsYW1wZWREdCk7XG5cbiAgICAvLyBFbnZpcm9ubWVudGFsIGRyaWZ0OiBoZWF0d2F2ZSBwdXNoZXMgdGVtcCBhbm9tYWx5IHVwOyBhY2lkaWZpY2F0aW9uIHB1bGxzIHBIIGRvd25cbiAgICBjb25zdCB3YXZlUHVsc2UgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjQyKSAqIDAuMjI7XG4gICAgY29uc3QgZGVzaXJlZFRlbXAgPSBwaGFzZUNmZy50YXJnZXRUZW1wICsgd2F2ZVB1bHNlO1xuICAgIGNvbnN0IHRlbXBEZWx0YSA9IChkZXNpcmVkVGVtcCAtIHRoaXMudGVtcEFub21hbHkpICogcGhhc2VDZmcudGVtcERyaWZ0UmF0ZSAqIGNsYW1wZWREdDtcbiAgICB0aGlzLnRlbXBBbm9tYWx5ID0gY2xhbXAodGhpcy50ZW1wQW5vbWFseSArIHRlbXBEZWx0YSwgMC4wLCAzLjUpO1xuXG4gICAgY29uc3QgaGVhdEFjaWRCb29zdCA9IHRoaXMudGVtcEFub21hbHkgPiAxLjMgPyAodGhpcy50ZW1wQW5vbWFseSAtIDEuMykgKiAwLjAwNSA6IDA7XG4gICAgdGhpcy5vY2VhblBoID0gY2xhbXAoXG4gICAgICB0aGlzLm9jZWFuUGggLSAocGhhc2VDZmcuYWNpZGlmaWNhdGlvblJhdGUgKyBoZWF0QWNpZEJvb3N0KSAqIGNsYW1wZWREdCxcbiAgICAgIDcuNjAsXG4gICAgICA4LjIwLFxuICAgICk7XG5cbiAgICAvLyBTdG9ybSBkZWJyaXMgc3Bhd25pbmdcbiAgICB0aGlzLmRlYnJpc1RpbWVyIC09IGNsYW1wZWREdDtcbiAgICBpZiAodGhpcy5kZWJyaXNUaW1lciA8PSAwICYmIHRoaXMuZGVicmlzLmxlbmd0aCA8IE1BWF9ERUJSSVMpIHtcbiAgICAgIHRoaXMuc3Bhd25EZWJyaXMoKTtcbiAgICAgIHRoaXMuZGVicmlzVGltZXIgPSBwaGFzZUNmZy5kZWJyaXNJbnRlcnZhbDtcbiAgICB9XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzKSB7XG4gICAgICBkLmFnZSArPSBjbGFtcGVkRHQ7XG4gICAgfVxuXG4gICAgLy8gTWFyayBjb3JhbHMgYmxvY2tlZCBieSBzdG9ybSBzdXJnZSBkZWJyaXMgZGVhZCB6b25lc1xuICAgIGZvciAoY29uc3QgY29yYWwgb2YgdGhpcy5jb3JhbHMpIHtcbiAgICAgIGNvcmFsLmJsb2NrZWQgPSB0aGlzLmlzUG9pbnRCbG9ja2VkKGNvcmFsLngsIGNvcmFsLnkpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjb3JhbCBzeW1iaW9zaXMsIGJsZWFjaGluZywgcmVjb3ZlcnksIGFuZCBtYWNyb2FsZ2FlIHNtb3RoZXJpbmdcbiAgICB0aGlzLnN0cmVzc1NwYXJrVGltZXIgLT0gY2xhbXBlZER0O1xuICAgIGNvbnN0IGVtaXRTcGFya3MgPSB0aGlzLnN0cmVzc1NwYXJrVGltZXIgPD0gMDtcbiAgICBpZiAoZW1pdFNwYXJrcykge1xuICAgICAgdGhpcy5zdHJlc3NTcGFya1RpbWVyID0gMC40ODtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGNvcmFsIG9mIHRoaXMuY29yYWxzKSB7XG4gICAgICBjb25zdCBsb2NhbFRlbXAgPSB0aGlzLnRlbXBBbm9tYWx5ICsgKGNvcmFsLmJsb2NrZWQgPyAwLjM1IDogMCk7XG4gICAgICBjb25zdCBsb2NhbFBoID0gdGhpcy5vY2VhblBoIC0gKGNvcmFsLmJsb2NrZWQgPyAwLjA1IDogMCk7XG5cbiAgICAgIC8vIFRoZXJtYWwgc3RyZXNzIHRocmVzaG9sZCBhdCArMS4xNVx1MDBCMEM6IHpvb3hhbnRoZWxsYWUgbGVhayB0b3hpYyBveHlnZW4gcmFkaWNhbHMgKFJPUylcbiAgICAgIGNvbnN0IHRoZXJtYWxTdHJlc3MgPSBjbGFtcCgobG9jYWxUZW1wIC0gMS4xKSAvIDEuODUsIDAsIDEpO1xuICAgICAgY29uc3QgcGhTdHJlc3MgPSBjbGFtcCgoNy45NiAtIGxvY2FsUGgpIC8gMC4zMiwgMCwgMSk7XG4gICAgICBjb3JhbC5zdHJlc3MgPSBjbGFtcCh0aGVybWFsU3RyZXNzICogMC43OCArIHBoU3RyZXNzICogMC4zMiwgMCwgMSk7XG5cbiAgICAgIGNvbnN0IHdhc0JsZWFjaGVkID0gY29yYWwuc3ltYmlvc2lzIDwgMzg7XG5cbiAgICAgIGlmICh0aGVybWFsU3RyZXNzID4gMC4wNCkge1xuICAgICAgICAvLyBFeHBlbGxpbmcgem9veGFudGhlbGxhZSAtPiBibGVhY2hpbmcgdG93YXJkIGNoYWxrLXdoaXRlXG4gICAgICAgIGNvbnN0IGJsZWFjaFJhdGUgPSAoMy40ICsgdGhlcm1hbFN0cmVzcyAqIDEwLjUpICogKGNvcmFsLmJsb2NrZWQgPyAxLjI1IDogMS4wKTtcbiAgICAgICAgY29yYWwuc3ltYmlvc2lzID0gY2xhbXAoY29yYWwuc3ltYmlvc2lzIC0gYmxlYWNoUmF0ZSAqIGNsYW1wZWREdCwgMCwgMTAwKTtcbiAgICAgICAgaWYgKGVtaXRTcGFya3MgJiYgdGhlcm1hbFN0cmVzcyA+IDAuMjIgJiYgY29yYWwuc3ltYmlvc2lzID4gNCkge1xuICAgICAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2NvcmFsU3RyZXNzU3BhcmsnLCBjb3JhbCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobG9jYWxQaCA+PSA3Ljk4ICYmIGNvcmFsLm1hY3JvYWxnYWUgPCA2NSkge1xuICAgICAgICAvLyBTdGFibGUgY29vbCB3YXRlciArIGhlYWx0aHkgY2FyYm9uYXRlIGF2YWlsYWJpbGl0eSAtPiB6b294YW50aGVsbGFlIHJlY29sb25pemVcbiAgICAgICAgY29uc3QgcGhCb251cyA9IGNsYW1wKChsb2NhbFBoIC0gNy45NikgLyAwLjIyLCAwLjI1LCAxLjM1KTtcbiAgICAgICAgY29uc3QgcmVjb3ZlclJhdGUgPSA1LjQgKiBwaEJvbnVzICogKGNvcmFsLmJsb2NrZWQgPyAwLjQ1IDogMS4wKTtcbiAgICAgICAgY29yYWwuc3ltYmlvc2lzID0gY2xhbXAoY29yYWwuc3ltYmlvc2lzICsgcmVjb3ZlclJhdGUgKiBjbGFtcGVkRHQsIDAsIDEwMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFRyaWdnZXIgcmVjb3ZlcnkgY2hpbWUgd2hlbiBhIGJsZWFjaGVkIGNvcmFsIGNyb3NzZXMgYmFjayBpbnRvIHZpYnJhbnQgc3ltYmlvc2lzXG4gICAgICBpZiAod2FzQmxlYWNoZWQgJiYgY29yYWwuc3ltYmlvc2lzID49IDUyICYmICFjb3JhbC5yZWNvdmVyZWRSZWNlbnRseSkge1xuICAgICAgICBjb3JhbC5yZWNvdmVyZWRSZWNlbnRseSA9IHRydWU7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNDU7XG4gICAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2NvcmFsUmVjb3ZlcmVkJywgY29yYWwpO1xuICAgICAgfSBlbHNlIGlmIChjb3JhbC5zeW1iaW9zaXMgPCAzMCkge1xuICAgICAgICBjb3JhbC5yZWNvdmVyZWRSZWNlbnRseSA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWNyb2FsZ2FlIGdyb3dzIG11Y2ggZmFzdGVyIG9uIGJsZWFjaGVkL2V4cG9zZWQgcm9jayBhbmQgdW5kZXIgd2FybSBudXRyaWVudCBjb25kaXRpb25zXG4gICAgICBjb25zdCBibGVhY2hlZFZ1bG5lcmFiaWxpdHkgPSAxLjAgKyAoKDEwMCAtIGNvcmFsLnN5bWJpb3NpcykgLyAxMDApICogMS40NTtcbiAgICAgIGNvbnN0IGFsZ2FlR3Jvd3RoID1cbiAgICAgICAgKDEuMDUgKyAobG9jYWxUZW1wID4gMS4yID8gMC40NSA6IDApKSAqXG4gICAgICAgIGJsZWFjaGVkVnVsbmVyYWJpbGl0eSAqXG4gICAgICAgIHBoYXNlQ2ZnLmFsZ2FlR3Jvd3RoTXVsdCAqXG4gICAgICAgIChjb3JhbC5ibG9ja2VkID8gMS4yNSA6IDEuMCk7XG4gICAgICBjb3JhbC5tYWNyb2FsZ2FlID0gY2xhbXAoY29yYWwubWFjcm9hbGdhZSArIGFsZ2FlR3Jvd3RoICogY2xhbXBlZER0LCAwLCAxMDApO1xuXG4gICAgICAvLyBDb3JhbCBzdHJ1Y3R1cmFsIGhlYWx0aCBkZXBlbmRzIG9uIHN5bWJpb3NpcyAoOTAlIG9mIGZvb2QhKSBhbmQgYWJzZW5jZSBvZiBzbW90aGVyaW5nIGFsZ2FlXG4gICAgICBsZXQgaGVhbHRoRGVsdGEgPSAwO1xuICAgICAgaWYgKGNvcmFsLnN5bWJpb3NpcyA8IDM1KSB7XG4gICAgICAgIGhlYWx0aERlbHRhIC09ICgzNSAtIGNvcmFsLnN5bWJpb3NpcykgKiAwLjE0O1xuICAgICAgfSBlbHNlIGlmIChjb3JhbC5zeW1iaW9zaXMgPiA2MiAmJiBsb2NhbFBoID49IDcuOTYgJiYgY29yYWwubWFjcm9hbGdhZSA8IDQ1KSB7XG4gICAgICAgIGhlYWx0aERlbHRhICs9IDIuNiAqICgobG9jYWxQaCAtIDcuOTIpIC8gMC4yNSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChjb3JhbC5tYWNyb2FsZ2FlID4gNDApIHtcbiAgICAgICAgaGVhbHRoRGVsdGEgLT0gKGNvcmFsLm1hY3JvYWxnYWUgLSA0MCkgKiAwLjA5NTtcbiAgICAgIH1cblxuICAgICAgY29yYWwuaGVhbHRoID0gY2xhbXAoY29yYWwuaGVhbHRoICsgaGVhbHRoRGVsdGEgKiBjbGFtcGVkRHQsIDAsIDEwMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGdyYXppbmcgcGFycm90ZmlzaFxuICAgIHRoaXMudXBkYXRlUGFycm90ZmlzaChjbGFtcGVkRHQsIGZhbHNlKTtcblxuICAgIC8vIFBhc3NpdmUgc2NvcmUgYWNjdW11bGF0aW9uIGZvciBoZWFsdGh5IHZpYnJhbnQgcmVlZlxuICAgIGNvbnN0IGF2Z0hlYWx0aCA9IHRoaXMuZ2V0QXZlcmFnZUhlYWx0aCgpO1xuICAgIGNvbnN0IGF2Z0FsZ2FlID0gdGhpcy5nZXRBdmVyYWdlTWFjcm9hbGdhZSgpO1xuICAgIHRoaXMuc2NvcmVBY2N1bSArPSAoYXZnSGVhbHRoIC8gMTAwKSAqIDEyICogY2xhbXBlZER0O1xuICAgIGlmICh0aGlzLnNjb3JlQWNjdW0gPj0gMSkge1xuICAgICAgY29uc3QgcHRzID0gTWF0aC5mbG9vcih0aGlzLnNjb3JlQWNjdW0pO1xuICAgICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgICB0aGlzLnNjb3JlQWNjdW0gLT0gcHRzO1xuICAgIH1cblxuICAgIC8vIEhlYXR3YXZlIHdhcm5pbmcgZmVlZGJhY2tcbiAgICBpZiAodGhpcy50ZW1wQW5vbWFseSA+PSAxLjg1ICYmIHRoaXMuaGVhdHdhdmVXYXJuaW5nQ29vbGRvd24gPD0gMCkge1xuICAgICAgdGhpcy5oZWF0d2F2ZVdhcm5pbmdDb29sZG93biA9IDE0O1xuICAgICAgdGhpcy5ldmVudHMuZW1pdChcbiAgICAgICAgJ2Jhbm5lcicsXG4gICAgICAgICdIZWF0d2F2ZSBTcGlrZSEgQ29yYWxzIGFyZSBleHBlbGxpbmcgYWxnYWUgXHUyMDE0IHRyaWdnZXIgQ29vbCBQdWxzZSEnLFxuICAgICAgICAnZGFuZ2VyJyxcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgbG9zcyBjb25kaXRpb25zXG4gICAgaWYgKGF2Z0hlYWx0aCA8PSAxLjApIHtcbiAgICAgIHRoaXMuZmluaXNoR2FtZShmYWxzZSwgJ0FsbCBjb3JhbCBjb2xvbmllcyBjb2xsYXBzZWQgdW5kZXIgcHJvbG9uZ2VkIGJsZWFjaGluZy4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGF2Z0FsZ2FlID49IERFRkVBVF9NQVhfQUxHQUUpIHtcbiAgICAgIHRoaXMuZmluaXNoR2FtZShmYWxzZSwgJ0ludmFzaXZlIG1hY3JvYWxnYWUgY29tcGxldGVseSBzbW90aGVyZWQgdGhlIHJlZWYuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgbWlzc2lvbiBjb21wbGV0aW9uIGF0IDEyMHNcbiAgICBpZiAodGhpcy5lbGFwc2VkID49IE1JU1NJT05fRFVSQVRJT05fU0VDKSB7XG4gICAgICBpZiAoYXZnSGVhbHRoID49IFZJQ1RPUllfTUlOX0hFQUxUSCAmJiBhdmdBbGdhZSA8IDY1KSB7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gTWF0aC5yb3VuZChhdmdIZWFsdGggKiA1KTtcbiAgICAgICAgdGhpcy5maW5pc2hHYW1lKFxuICAgICAgICAgIHRydWUsXG4gICAgICAgICAgYFlvdSBiYWxhbmNlZCB0aGUgcmVlZiB0aHJvdWdoIGFsbCAzIGhlYXR3YXZlIHBoYXNlcyB3aXRoICR7TWF0aC5yb3VuZChhdmdIZWFsdGgpfSUgbGl2aW5nIGNvcmFsIGhlYWx0aCFgLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5maW5pc2hHYW1lKFxuICAgICAgICAgIGZhbHNlLFxuICAgICAgICAgIGBIZWF0d2F2ZXMgc3Vic2lkZWQsIGJ1dCByZWVmIGhlYWx0aCAoJHtNYXRoLnJvdW5kKGF2Z0hlYWx0aCl9JSkgZmVsbCBzaG9ydCBvZiB0aGUgJHtWSUNUT1JZX01JTl9IRUFMVEh9JSByZWNvdmVyeSB0aHJlc2hvbGQuYCxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXNlQ29vbChvcmlnaW5YID0gV09STERfV0lEVEggLyAyLCBvcmlnaW5ZID0gV09STERfSEVJR0hUIC8gMik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuZW5lcmd5IDwgQ09PTF9DT1NUIHx8IHRoaXMuY29vbENvb2xkb3duID4gMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5lbmVyZ3kgLT0gQ09PTF9DT1NUO1xuICAgIHRoaXMuY29vbENvb2xkb3duID0gQ09PTF9DT09MRE9XTjtcblxuICAgIGNvbnN0IGJsb2NrZWRDb3VudCA9IHRoaXMuY29yYWxzLmZpbHRlcigoYykgPT4gYy5ibG9ja2VkKS5sZW5ndGg7XG4gICAgY29uc3QgZmxvd0VmZmljaWVuY3kgPSAxIC0gKGJsb2NrZWRDb3VudCAvIHRoaXMuY29yYWxzLmxlbmd0aCkgKiAwLjQ1O1xuICAgIHRoaXMudGVtcEFub21hbHkgPSBjbGFtcCh0aGlzLnRlbXBBbm9tYWx5ICsgQ09PTF9ERUxUQSAqIGZsb3dFZmZpY2llbmN5LCAwLjAsIDMuNSk7XG5cbiAgICAvLyBEaXJlY3QgbG9jYWwgcmVsaWVmIG9uIHVuYmxvY2tlZCBjb3JhbHNcbiAgICBmb3IgKGNvbnN0IGNvcmFsIG9mIHRoaXMuY29yYWxzKSB7XG4gICAgICBjb25zdCBtdWx0ID0gY29yYWwuYmxvY2tlZCA/IDAuMzUgOiAxLjA7XG4gICAgICBjb3JhbC5zeW1iaW9zaXMgPSBjbGFtcChjb3JhbC5zeW1iaW9zaXMgKyA0LjUgKiBtdWx0LCAwLCAxMDApO1xuICAgIH1cblxuICAgIHRoaXMuc2NvcmUgKz0gMTU7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnY29vbFB1bHNlJywgb3JpZ2luWCwgb3JpZ2luWSwgYmxvY2tlZENvdW50KTtcbiAgICBpZiAoYmxvY2tlZENvdW50ID49IDMpIHtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoXG4gICAgICAgICdiYW5uZXInLFxuICAgICAgICAnU3Rvcm0gZGVicmlzIGlzIGJsb2NraW5nIGNvb2xpbmcgY3VycmVudHMgXHUyMDE0IGNsaWNrIGRlYnJpcyB0byBjbGVhciBpdCEnLFxuICAgICAgICAnaW5mbycsXG4gICAgICApO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB1c2VDYXJib25hdGUob3JpZ2luWCA9IFdPUkxEX1dJRFRIIC8gMiwgb3JpZ2luWSA9IFdPUkxEX0hFSUdIVCAvIDIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmVuZXJneSA8IFBIX0NPU1QgfHwgdGhpcy5waENvb2xkb3duID4gMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5lbmVyZ3kgLT0gUEhfQ09TVDtcbiAgICB0aGlzLnBoQ29vbGRvd24gPSBQSF9DT09MRE9XTjtcblxuICAgIGNvbnN0IGJsb2NrZWRDb3VudCA9IHRoaXMuY29yYWxzLmZpbHRlcigoYykgPT4gYy5ibG9ja2VkKS5sZW5ndGg7XG4gICAgY29uc3QgZmxvd0VmZmljaWVuY3kgPSAxIC0gKGJsb2NrZWRDb3VudCAvIHRoaXMuY29yYWxzLmxlbmd0aCkgKiAwLjQ1O1xuICAgIHRoaXMub2NlYW5QaCA9IGNsYW1wKHRoaXMub2NlYW5QaCArIFBIX0RFTFRBICogZmxvd0VmZmljaWVuY3ksIDcuNjAsIDguMjApO1xuXG4gICAgZm9yIChjb25zdCBjb3JhbCBvZiB0aGlzLmNvcmFscykge1xuICAgICAgY29uc3QgbXVsdCA9IGNvcmFsLmJsb2NrZWQgPyAwLjM1IDogMS4wO1xuICAgICAgaWYgKHRoaXMudGVtcEFub21hbHkgPCAxLjU1KSB7XG4gICAgICAgIGNvcmFsLnN5bWJpb3NpcyA9IGNsYW1wKGNvcmFsLnN5bWJpb3NpcyArIDUuMCAqIG11bHQsIDAsIDEwMCk7XG4gICAgICB9XG4gICAgICBjb3JhbC5oZWFsdGggPSBjbGFtcChjb3JhbC5oZWFsdGggKyA0LjAgKiBtdWx0LCAwLCAxMDApO1xuICAgIH1cblxuICAgIHRoaXMuc2NvcmUgKz0gMTU7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnY2FyYm9uYXRlUHVsc2UnLCBvcmlnaW5YLCBvcmlnaW5ZLCBibG9ja2VkQ291bnQpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGRlcGxveVBhcnJvdGZpc2godGFyZ2V0WD86IG51bWJlciwgdGFyZ2V0WT86IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuZW5lcmd5IDwgRklTSF9DT1NUIHx8IHRoaXMuZmlzaENvb2xkb3duID4gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnBhcnJvdGZpc2gubGVuZ3RoID49IE1BWF9QQVJST1RGSVNIKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmVuZXJneSAtPSBGSVNIX0NPU1Q7XG4gICAgdGhpcy5maXNoQ29vbGRvd24gPSBGSVNIX0NPT0xET1dOO1xuXG4gICAgLy8gU3Bhd24gZnJvbSBsZWZ0IG9yIHJpZ2h0IHJlZWYgZWRnZVxuICAgIGNvbnN0IGZyb21MZWZ0ID0gdGhpcy5uZXh0RmlzaElkICUgMiA9PT0gMTtcbiAgICBjb25zdCBzeCA9IGZyb21MZWZ0ID8gMTMwIDogV09STERfV0lEVEggLSAxMzA7XG4gICAgY29uc3Qgc3kgPSB0YXJnZXRZID8/IDIyMCArICgodGhpcy5uZXh0RmlzaElkICogOTcpICUgMzAwKTtcbiAgICBjb25zdCBmaXNoID0gdGhpcy5zcGF3blBhcnJvdGZpc2hJbnRlcm5hbChzeCwgc3kpO1xuXG4gICAgaWYgKHRhcmdldFggIT09IHVuZGVmaW5lZCAmJiB0YXJnZXRZICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIC8vIFBpY2sgY2xvc2VzdCBjb3JhbCB0byB0YXAgcG9pbnRcbiAgICAgIGxldCBiZXN0OiBDb3JhbFN0YXRlIHwgbnVsbCA9IG51bGw7XG4gICAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvcmFscykge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChjLnggLSB0YXJnZXRYLCBjLnkgLSB0YXJnZXRZKTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBiZXN0ID0gYztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGJlc3QpIGZpc2gudGFyZ2V0Q29yYWxJZCA9IGJlc3QuaWQ7XG4gICAgfVxuXG4gICAgdGhpcy5zY29yZSArPSAyMDtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdmaXNoRGVwbG95ZWQnLCBmaXNoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckRlYnJpc0J5SWQoaWQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5kZWJyaXMuZmluZEluZGV4KChkKSA9PiBkLmlkID09PSBpZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IFtyZW1vdmVkXSA9IHRoaXMuZGVicmlzLnNwbGljZShpZHgsIDEpO1xuICAgIHRoaXMuZGVicmlzQ2xlYXJlZCArPSAxO1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oTUFYX0VORVJHWSwgdGhpcy5lbmVyZ3kgKyBERUJSSVNfQ0xFQVJfRU5FUkdZKTtcbiAgICB0aGlzLnNjb3JlICs9IERFQlJJU19DTEVBUl9TQ09SRTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdkZWJyaXNDbGVhcmVkJywgcmVtb3ZlZCk7XG4gICAgdGhpcy5ldmVudHMuZW1pdChcbiAgICAgICdiYW5uZXInLFxuICAgICAgYEN1cnJlbnQgcmVzdG9yZWQhICske0RFQlJJU19DTEVBUl9FTkVSR1l9IEZsb3cgRW5lcmd5YCxcbiAgICAgICdwb3NpdGl2ZScsXG4gICAgKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckZpcnN0RGVicmlzKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLmRlYnJpcy5sZW5ndGggPT09IDApIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gdGhpcy5jbGVhckRlYnJpc0J5SWQodGhpcy5kZWJyaXNbMF0uaWQpO1xuICB9XG5cbiAgcHVibGljIGlzUG9pbnRCbG9ja2VkKHg6IG51bWJlciwgeTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzKSB7XG4gICAgICBpZiAoTWF0aC5oeXBvdCh4IC0gZC54LCB5IC0gZC55KSA8PSBkLnJhZGl1cykge1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGdldEF2ZXJhZ2VIZWFsdGgoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5jb3JhbHMubGVuZ3RoID09PSAwKSByZXR1cm4gMDtcbiAgICByZXR1cm4gdGhpcy5jb3JhbHMucmVkdWNlKChzdW0sIGMpID0+IHN1bSArIGMuaGVhbHRoLCAwKSAvIHRoaXMuY29yYWxzLmxlbmd0aDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBdmVyYWdlU3ltYmlvc2lzKCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMuY29yYWxzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIDA7XG4gICAgcmV0dXJuIHRoaXMuY29yYWxzLnJlZHVjZSgoc3VtLCBjKSA9PiBzdW0gKyBjLnN5bWJpb3NpcywgMCkgLyB0aGlzLmNvcmFscy5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgZ2V0QXZlcmFnZU1hY3JvYWxnYWUoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5jb3JhbHMubGVuZ3RoID09PSAwKSByZXR1cm4gMDtcbiAgICByZXR1cm4gdGhpcy5jb3JhbHMucmVkdWNlKChzdW0sIGMpID0+IHN1bSArIGMubWFjcm9hbGdhZSwgMCkgLyB0aGlzLmNvcmFscy5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgZ2V0RnVsY3J1bVRpbHQoKTogbnVtYmVyIHtcbiAgICAvLyBSZXR1cm5zIC0xIChoZWF2eSBzdHJlc3MvY29sbGFwc2UpIHRvICsxICh0aHJpdmluZyBzeW1iaW9zaXMgZXF1aWxpYnJpdW0pXG4gICAgY29uc3QgdGVtcFNjb3JlID0gY2xhbXAoMSAtICh0aGlzLnRlbXBBbm9tYWx5IC0gMC41KSAvIDIuMiwgLTEsIDEpO1xuICAgIGNvbnN0IHBoU2NvcmUgPSBjbGFtcCgodGhpcy5vY2VhblBoIC0gNy45MikgLyAwLjI0LCAtMSwgMSk7XG4gICAgY29uc3QgYWxnYWVTY29yZSA9IGNsYW1wKDEgLSB0aGlzLmdldEF2ZXJhZ2VNYWNyb2FsZ2FlKCkgLyA1NSwgLTEsIDEpO1xuICAgIGNvbnN0IHN5bWJpb3Npc1Njb3JlID0gY2xhbXAoKHRoaXMuZ2V0QXZlcmFnZVN5bWJpb3NpcygpIC0gNDUpIC8gNDUsIC0xLCAxKTtcbiAgICByZXR1cm4gY2xhbXAodGVtcFNjb3JlICogMC4zNSArIHBoU2NvcmUgKiAwLjIgKyBhbGdhZVNjb3JlICogMC4yNSArIHN5bWJpb3Npc1Njb3JlICogMC4yLCAtMSwgMSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogUmVlZkh1ZFNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHJlZWZIZWFsdGg6IHRoaXMuZ2V0QXZlcmFnZUhlYWx0aCgpLFxuICAgICAgYXZnU3ltYmlvc2lzOiB0aGlzLmdldEF2ZXJhZ2VTeW1iaW9zaXMoKSxcbiAgICAgIHRlbXBBbm9tYWx5OiB0aGlzLnRlbXBBbm9tYWx5LFxuICAgICAgb2NlYW5QaDogdGhpcy5vY2VhblBoLFxuICAgICAgYXZnTWFjcm9hbGdhZTogdGhpcy5nZXRBdmVyYWdlTWFjcm9hbGdhZSgpLFxuICAgICAgZnVsY3J1bVRpbHQ6IHRoaXMuZ2V0RnVsY3J1bVRpbHQoKSxcbiAgICAgIGVuZXJneTogdGhpcy5lbmVyZ3ksXG4gICAgICBtYXhFbmVyZ3k6IE1BWF9FTkVSR1ksXG4gICAgICBwaGFzZTogdGhpcy5jdXJyZW50UGhhc2UsXG4gICAgICB0b3RhbFBoYXNlczogUEhBU0VTLmxlbmd0aCxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgubWF4KDAsIE1JU1NJT05fRFVSQVRJT05fU0VDIC0gdGhpcy5lbGFwc2VkKSxcbiAgICAgIHNjb3JlOiBNYXRoLmZsb29yKHRoaXMuc2NvcmUpLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgTWF0aC5mbG9vcih0aGlzLnNjb3JlKSksXG4gICAgICBwYXJyb3RmaXNoQ291bnQ6IHRoaXMucGFycm90ZmlzaC5sZW5ndGgsXG4gICAgICBtYXhQYXJyb3RmaXNoOiBNQVhfUEFSUk9URklTSCxcbiAgICAgIGRlYnJpc0NvdW50OiB0aGlzLmRlYnJpcy5sZW5ndGgsXG4gICAgICBkZWJyaXNDbGVhcmVkOiB0aGlzLmRlYnJpc0NsZWFyZWQsXG4gICAgICBjb29sQ29vbGRvd246IHRoaXMuY29vbENvb2xkb3duLFxuICAgICAgcGhDb29sZG93bjogdGhpcy5waENvb2xkb3duLFxuICAgICAgZmlzaENvb2xkb3duOiB0aGlzLmZpc2hDb29sZG93bixcbiAgICAgIGVuZFJlYXNvbjogdGhpcy5lbmRSZWFzb24sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QWN0aXZlUGhhc2VDb25maWcoKSB7XG4gICAgbGV0IGFjdGl2ZSA9IFBIQVNFU1swXTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgUEhBU0VTKSB7XG4gICAgICBpZiAodGhpcy5lbGFwc2VkID49IHAuc3RhcnRFbGFwc2VkKSB7XG4gICAgICAgIGFjdGl2ZSA9IHA7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBhY3RpdmU7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRGVicmlzKCk6IHZvaWQge1xuICAgIC8vIENob29zZSBhIHNsb3QgdGhhdCBkb2Vzbid0IGFscmVhZHkgaGF2ZSBkZWJyaXMgbmVhcmJ5XG4gICAgY29uc3QgZnJlZVNsb3RzID0gREVCUklTX1NMT1RTLmZpbHRlcihcbiAgICAgIChzbG90KSA9PiAhdGhpcy5kZWJyaXMuc29tZSgoZCkgPT4gTWF0aC5oeXBvdChkLnggLSBzbG90LngsIGQueSAtIHNsb3QueSkgPCAxMTApLFxuICAgICk7XG4gICAgaWYgKGZyZWVTbG90cy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCBzbG90ID0gZnJlZVNsb3RzWyh0aGlzLm5leHREZWJyaXNJZCAtIDEpICUgZnJlZVNsb3RzLmxlbmd0aF07XG4gICAgY29uc3QgZDogRGVicmlzU3RhdGUgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0RGVicmlzSWQrKyxcbiAgICAgIHg6IHNsb3QueCArICgodGhpcy5uZXh0RGVicmlzSWQgKiAyMykgJSAzMCkgLSAxNSxcbiAgICAgIHk6IHNsb3QueSArICgodGhpcy5uZXh0RGVicmlzSWQgKiAxNykgJSAyNCkgLSAxMixcbiAgICAgIHJhZGl1czogREVCUklTX0JMT0NLX1JBRElVUyxcbiAgICAgIHJvdGF0aW9uOiAoKHRoaXMubmV4dERlYnJpc0lkICogMS4xKSAlIChNYXRoLlBJICogMikpLFxuICAgICAgYWdlOiAwLFxuICAgIH07XG4gICAgdGhpcy5kZWJyaXMucHVzaChkKTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdkZWJyaXNTcGF3bmVkJywgZCk7XG4gICAgdGhpcy5ldmVudHMuZW1pdChcbiAgICAgICdiYW5uZXInLFxuICAgICAgJ1N0b3JtIHN1cmdlIGRlYnJpcyB3YXNoZWQgaW4hIENsaWNrIG9yIHRhcCBpdCB0byB1bmJsb2NrIHJlZWYgY3VycmVudHMuJyxcbiAgICAgICdkYW5nZXInLFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGFycm90ZmlzaEludGVybmFsKHg6IG51bWJlciwgeTogbnVtYmVyKTogUGFycm90ZmlzaFN0YXRlIHtcbiAgICBjb25zdCBmaXNoOiBQYXJyb3RmaXNoU3RhdGUgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0RmlzaElkKyssXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ4OiB4IDwgV09STERfV0lEVEggLyAyID8gOTUgOiAtOTUsXG4gICAgICB2eTogMCxcbiAgICAgIGFuZ2xlOiB4IDwgV09STERfV0lEVEggLyAyID8gMCA6IE1hdGguUEksXG4gICAgICB0YXJnZXRDb3JhbElkOiBudWxsLFxuICAgICAgbGlmZXRpbWU6IDAsXG4gICAgICBtYXhMaWZldGltZTogRklTSF9MSUZFVElNRSxcbiAgICAgIGdyYXplQ29vbGRvd246IDAsXG4gICAgICBzd2ltUGhhc2U6IHRoaXMubmV4dEZpc2hJZCAqIDEuMyxcbiAgICB9O1xuICAgIHRoaXMucGFycm90ZmlzaC5wdXNoKGZpc2gpO1xuICAgIHJldHVybiBmaXNoO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJyb3RmaXNoKGR0OiBudW1iZXIsIGFtYmllbnRPbmx5OiBib29sZWFuKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFycm90ZmlzaC5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZmlzaCA9IHRoaXMucGFycm90ZmlzaFtpXTtcbiAgICAgIGZpc2guc3dpbVBoYXNlICs9IGR0ICogNy4yO1xuICAgICAgZmlzaC5ncmF6ZUNvb2xkb3duID0gTWF0aC5tYXgoMCwgZmlzaC5ncmF6ZUNvb2xkb3duIC0gZHQpO1xuXG4gICAgICBpZiAoIWFtYmllbnRPbmx5KSB7XG4gICAgICAgIGZpc2gubGlmZXRpbWUgKz0gZHQ7XG4gICAgICAgIGlmIChmaXNoLmxpZmV0aW1lID49IGZpc2gubWF4TGlmZXRpbWUpIHtcbiAgICAgICAgICB0aGlzLnBhcnJvdGZpc2guc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEZpbmQgYmVzdCBjb3JhbCB0YXJnZXQgKGhpZ2hlc3QgbWFjcm9hbGdhZSwgb3IgZ2VudGxlIG9yYml0IG9uIHRpdGxlKVxuICAgICAgbGV0IHRhcmdldCA9IHRoaXMuY29yYWxzLmZpbmQoKGMpID0+IGMuaWQgPT09IGZpc2gudGFyZ2V0Q29yYWxJZCkgPz8gbnVsbDtcbiAgICAgIGlmICghdGFyZ2V0IHx8ICghYW1iaWVudE9ubHkgJiYgdGFyZ2V0Lm1hY3JvYWxnYWUgPCA4KSkge1xuICAgICAgICB0YXJnZXQgPSB0aGlzLnBpY2tCZXN0QWxnYWVDb3JhbChmaXNoKTtcbiAgICAgICAgZmlzaC50YXJnZXRDb3JhbElkID0gdGFyZ2V0ID8gdGFyZ2V0LmlkIDogbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICBjb25zdCBkeCA9IHRhcmdldC54IC0gZmlzaC54O1xuICAgICAgICBjb25zdCBkeSA9IHRhcmdldC55IC0gZmlzaC55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBjb25zdCBzcGVlZCA9IGFtYmllbnRPbmx5ID8gNzIgOiAxMjI7XG5cbiAgICAgICAgaWYgKGRpc3QgPiAzNCkge1xuICAgICAgICAgIGNvbnN0IGRlc2lyZWRWeCA9IChkeCAvIGRpc3QpICogc3BlZWQ7XG4gICAgICAgICAgY29uc3QgZGVzaXJlZFZ5ID0gKGR5IC8gZGlzdCkgKiBzcGVlZDtcbiAgICAgICAgICBmaXNoLnZ4ICs9IChkZXNpcmVkVnggLSBmaXNoLnZ4KSAqIE1hdGgubWluKDEsIGR0ICogMy44KTtcbiAgICAgICAgICBmaXNoLnZ5ICs9IChkZXNpcmVkVnkgLSBmaXNoLnZ5KSAqIE1hdGgubWluKDEsIGR0ICogMy44KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBPcmJpdCBnZW50bHkgYXJvdW5kIHRoZSBjb3JhbCB3aGlsZSBncmF6aW5nXG4gICAgICAgICAgY29uc3QgdGFuZ2VudFggPSAtZHkgLyBNYXRoLm1heCgxLCBkaXN0KTtcbiAgICAgICAgICBjb25zdCB0YW5nZW50WSA9IGR4IC8gTWF0aC5tYXgoMSwgZGlzdCk7XG4gICAgICAgICAgZmlzaC52eCArPSAodGFuZ2VudFggKiBzcGVlZCAqIDAuNTUgLSBmaXNoLnZ4KSAqIE1hdGgubWluKDEsIGR0ICogNC4yKTtcbiAgICAgICAgICBmaXNoLnZ5ICs9ICh0YW5nZW50WSAqIHNwZWVkICogMC41NSAtIGZpc2gudnkpICogTWF0aC5taW4oMSwgZHQgKiA0LjIpO1xuXG4gICAgICAgICAgaWYgKCFhbWJpZW50T25seSAmJiBmaXNoLmdyYXplQ29vbGRvd24gPD0gMCAmJiB0YXJnZXQubWFjcm9hbGdhZSA+IDEpIHtcbiAgICAgICAgICAgIGNvbnN0IGVhdGVuID0gTWF0aC5taW4odGFyZ2V0Lm1hY3JvYWxnYWUsIDkuNSk7XG4gICAgICAgICAgICB0YXJnZXQubWFjcm9hbGdhZSA9IGNsYW1wKHRhcmdldC5tYWNyb2FsZ2FlIC0gZWF0ZW4sIDAsIDEwMCk7XG4gICAgICAgICAgICBmaXNoLmdyYXplQ29vbGRvd24gPSAwLjYyO1xuICAgICAgICAgICAgdGhpcy5zY29yZSArPSBNYXRoLnJvdW5kKGVhdGVuICogMS4yKTtcbiAgICAgICAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2Zpc2hHcmF6ZWQnLCBmaXNoLCB0YXJnZXQsIGVhdGVuKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgZmlzaC54ID0gY2xhbXAoZmlzaC54ICsgZmlzaC52eCAqIGR0LCA5MCwgV09STERfV0lEVEggLSA5MCk7XG4gICAgICBmaXNoLnkgPSBjbGFtcChmaXNoLnkgKyBmaXNoLnZ5ICogZHQsIDExMCwgV09STERfSEVJR0hUIC0gMTEwKTtcblxuICAgICAgaWYgKE1hdGguaHlwb3QoZmlzaC52eCwgZmlzaC52eSkgPiA2KSB7XG4gICAgICAgIGNvbnN0IGRlc2lyZWRBbmdsZSA9IE1hdGguYXRhbjIoZmlzaC52eSwgZmlzaC52eCk7XG4gICAgICAgIGZpc2guYW5nbGUgPSBsZXJwQW5nbGUoZmlzaC5hbmdsZSwgZGVzaXJlZEFuZ2xlLCBNYXRoLm1pbigxLCBkdCAqIDYuNSkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGlja0Jlc3RBbGdhZUNvcmFsKGZpc2g6IFBhcnJvdGZpc2hTdGF0ZSk6IENvcmFsU3RhdGUgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogQ29yYWxTdGF0ZSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0U2NvcmUgPSAtSW5maW5pdHk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29yYWxzKSB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChjLnggLSBmaXNoLngsIGMueSAtIGZpc2gueSk7XG4gICAgICBjb25zdCBwcmlvcml0eSA9IGMubWFjcm9hbGdhZSAqIDIuNCAtIGRpc3QgKiAwLjA2O1xuICAgICAgaWYgKHByaW9yaXR5ID4gYmVzdFNjb3JlKSB7XG4gICAgICAgIGJlc3RTY29yZSA9IHByaW9yaXR5O1xuICAgICAgICBiZXN0ID0gYztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaEdhbWUodmljdG9yeTogYm9vbGVhbiwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHZpY3RvcnkgPyAndmljdG9yeScgOiAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZW5kUmVhc29uID0gcmVhc29uO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5mbG9vcih0aGlzLnNjb3JlKTtcbiAgICB9XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnZ2FtZUVuZGVkJywgdmljdG9yeSwgcmVhc29uKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG5mdW5jdGlvbiBsZXJwQW5nbGUoYTogbnVtYmVyLCBiOiBudW1iZXIsIHQ6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCBkaWZmID0gKChiIC0gYSArIE1hdGguUEkpICUgKE1hdGguUEkgKiAyKSkgLSBNYXRoLlBJO1xuICBpZiAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IE1hdGguUEkgKiAyO1xuICByZXR1cm4gYSArIGRpZmYgKiB0O1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUcsU0FBUSxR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LE9BQU87QUFBQSxNQUNaLE9BQU87QUFBQSxRQUNMLFFBQVE7QUFBQSxRQUNSLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxRQUNiLFNBQVM7QUFBQSxRQUNULFlBQVk7QUFBQSxRQUNaLFFBQVE7QUFBQSxRQUNSLE9BQU87QUFBQSxRQUNQLGVBQWU7QUFBQSxRQUNmLGlCQUFpQjtBQUFBLFFBQ2pCLGFBQWE7QUFBQSxRQUNiLFFBQVEsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDM0I7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsa0JBQVUsa0JBQWtCLE9BQU87QUFBQSxNQUNyQztBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksSUFBSSxXQUFXLFdBQVc7QUFDNUIsY0FBSSxTQUFTO0FBQ2IsY0FBSSxPQUFPLElBQUksWUFBWSxDQUFDO0FBQzVCLDBCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksSUFBSSxXQUFXLFVBQVU7QUFDM0IsY0FBSSxTQUFTO0FBQ2IsY0FBSSxPQUFPLElBQUksWUFBWSxDQUFDO0FBQzVCLDBCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsWUFBWTtBQUNWLHVCQUFlO0FBQUEsTUFDakI7QUFBQSxNQUNBLFVBQVU7QUFDUixjQUFNLEtBQUssSUFBSSxRQUFRO0FBQ3ZCLFlBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUM1Qix3QkFBZ0I7QUFDaEIsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLGVBQWU7QUFDYixjQUFNLEtBQUssSUFBSSxhQUFhO0FBQzVCLFlBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUM1Qix3QkFBZ0I7QUFDaEIsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLG1CQUFtQjtBQUNqQixjQUFNLEtBQUssSUFBSSxpQkFBaUI7QUFDaEMsWUFBSSxPQUFPLElBQUksWUFBWSxDQUFDO0FBQzVCLHdCQUFnQjtBQUNoQixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsbUJBQW1CO0FBQ2pCLGNBQU0sS0FBSyxJQUFJLGlCQUFpQjtBQUNoQyxZQUFJLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFDNUIsd0JBQWdCO0FBQ2hCLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAic2xvdCIsICJkIiwgIlBoYXNlciJdCn0K
