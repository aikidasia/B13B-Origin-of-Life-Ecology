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

  // ../tmp/pf-build-phaser-shim-VTouWj/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VTouWj/phaser-global-shim.cjs"(exports, module) {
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
  var SFX_PATHS = {
    place: "assets/audio/place_microbe.wav",
    cull: "assets/audio/cull_microbe.wav",
    mutate: "assets/audio/mutate.wav",
    symbiosis: "assets/audio/symbiosis.wav",
    rift: "assets/audio/rift_open.wav",
    thaw: "assets/audio/methane_thaw.wav",
    frost: "assets/audio/frost_warn.wav",
    click: "assets/audio/ui_click.wav",
    victory: "assets/audio/victory.wav",
    collapse: "assets/audio/collapse.wav"
  };
  var BGM_KEY = "bgm";
  var BGM_PATH = "assets/audio/deep_time_bgm.mp3";
  var AudioController = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "dawn_of_oxygen_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          [BGM_KEY]: BGM_PATH,
          ...SFX_PATHS
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm(BGM_KEY, { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(key, opts) {
      if (this.manager.isMuted()) return;
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.65,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.05
      });
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/renderer.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/types.ts
  var MICROBE_CONFIGS = {
    cyanobacteria: {
      id: "cyanobacteria",
      name: "Cyanobacteria",
      shortName: "Cyano",
      cost: 15,
      role: "Photosynthesizes sunlight to vent O2 & generate Bio-Energy.",
      color: 1697448,
      hex: "#19e6a8",
      accentHex: "#a7ffeb",
      radius: 20,
      o2Rate: 1.55,
      ch4Rate: 0,
      feBuffer: 0,
      energyRate: 1.55,
      o2Sensitivity: 0.05
    },
    methanogen: {
      id: "methanogen",
      name: "Methanogen",
      shortName: "Methano",
      cost: 15,
      role: "Produces CH4 greenhouse gas to keep Earth warm. Vulnerable to high O2.",
      color: 14253055,
      hex: "#d97bff",
      accentHex: "#ffd166",
      radius: 19,
      o2Rate: 0,
      ch4Rate: 2.1,
      feBuffer: 0,
      energyRate: 1.15,
      o2Sensitivity: 1
    },
    iron_oxidizer: {
      id: "iron_oxidizer",
      name: "Iron-Oxidizer",
      shortName: "Fe-Sink",
      cost: 20,
      role: "Binds free O2 with dissolved Iron, buffering O2 spikes & stabilizing rust.",
      color: 16747586,
      hex: "#ff8c42",
      accentHex: "#ffd399",
      radius: 21,
      o2Rate: -0.9,
      ch4Rate: 0.15,
      feBuffer: 1.1,
      energyRate: 0.9,
      o2Sensitivity: 0.18
    },
    aerobe: {
      id: "aerobe",
      name: "Aerobic Protist",
      shortName: "Aerobe",
      cost: 25,
      role: "Harnesses O2 for high energy & drives the Aerobic Biosphere victory.",
      color: 3725055,
      hex: "#38d6ff",
      accentHex: "#e0faff",
      radius: 22,
      o2Rate: -0.55,
      ch4Rate: 0.25,
      feBuffer: 0,
      energyRate: 2.25,
      o2Sensitivity: 0,
      requiresMutation: "aerobic_respiration"
    }
  };
  var MUTATION_CONFIGS = [
    {
      id: "o2_tolerance",
      name: "O2 Tolerance",
      shortName: "O2 Tol.",
      cost: 40,
      description: "Anaerobes & Methanogens gain +55% resistance to Oxygen toxicity."
    },
    {
      id: "symbiotic_membrane",
      name: "Symbiotic Membrane",
      shortName: "Symb.+",
      cost: 45,
      description: "+40% pairing range, 2 links per colony, and +25% paired vigor."
    },
    {
      id: "cryo_adaptation",
      name: "Cryo-Adaptation",
      shortName: "Cryo",
      cost: 50,
      description: "Halves Snowball Earth metabolic slowdown and glacial cold damage."
    },
    {
      id: "aerobic_respiration",
      name: "Aerobic Respiration",
      shortName: "Aerobic",
      cost: 60,
      minO2: 18,
      description: "Requires 18% O2. Unlocks Aerobic Protists to win the Oxidation Event."
    }
  ];

  // src/renderer.ts
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function lerpColor(c1, c2, t) {
    const clamped = Math.max(0, Math.min(1, t));
    const r1 = c1 >> 16 & 255;
    const g1 = c1 >> 8 & 255;
    const b1 = c1 & 255;
    const r2 = c2 >> 16 & 255;
    const g2 = c2 >> 8 & 255;
    const b2 = c2 & 255;
    const r = Math.round(lerp(r1, r2, clamped));
    const g = Math.round(lerp(g1, g2, clamped));
    const b = Math.round(lerp(b1, b2, clamped));
    return r << 16 | g << 8 | b;
  }
  var OceanScene = class extends import_phaser.default.Scene {
    sim;
    onUiSync;
    bgGfx;
    worldGfx;
    fxGfx;
    frostGfx;
    motes = [];
    bursts = [];
    animTime = 0;
    // Pointer & drag-to-pair state
    pointerScreen = { x: -1e3, y: -1e3, inside: false };
    dragSourceId = null;
    linkFirstId = null;
    pointerDownPos = { x: 0, y: 0 };
    isDraggingLink = false;
    // Playfield screen rect (inside HUD safe area)
    field = { x: 0, y: 64, w: 1280, h: 560 };
    onResizeBound;
    onColonyRemovedBound;
    onEventSpawnedBound;
    constructor() {
      super({ key: "OceanScene" });
    }
    init(data) {
      if (data?.sim) this.sim = data.sim;
      if (data?.onUiSync) this.onUiSync = data.onUiSync;
      this.dragSourceId = null;
      this.linkFirstId = null;
      this.isDraggingLink = false;
      this.bursts = [];
    }
    create() {
      this.bgGfx = this.add.graphics().setDepth(0);
      this.worldGfx = this.add.graphics().setDepth(10);
      this.fxGfx = this.add.graphics().setDepth(20);
      this.frostGfx = this.add.graphics().setDepth(30);
      this.initMotes();
      this.updateLayout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.onColonyRemovedBound = (col) => {
        const p = this.normToScreen(col.x, col.y);
        this.bursts.push({
          x: p.x,
          y: p.y,
          radius: 10,
          maxRadius: 56,
          color: MICROBE_CONFIGS[col.type].color,
          alpha: 0.85
        });
      };
      this.onEventSpawnedBound = (ev) => {
        const p = this.normToScreen(ev.x, ev.y);
        this.bursts.push({
          x: p.x,
          y: p.y,
          radius: 14,
          maxRadius: 110,
          color: ev.kind === "tectonic_rift" ? 16743209 : 14711807,
          alpha: 0.9
        });
      };
      this.sim.on("colonyRemoved", this.onColonyRemovedBound);
      this.sim.on("eventSpawned", this.onEventSpawnedBound);
      this.setupInput();
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.onColonyRemovedBound) this.sim.off("colonyRemoved", this.onColonyRemovedBound);
        if (this.onEventSpawnedBound) this.sim.off("eventSpawned", this.onEventSpawnedBound);
      });
    }
    initMotes() {
      this.motes = [];
      const kinds = ["fe", "o2", "ch4", "ice"];
      for (let i = 0; i < 76; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.012,
          vy: -8e-3 - Math.random() * 0.016,
          size: 1.5 + Math.random() * 2.8,
          phase: Math.random() * Math.PI * 2,
          kind: kinds[i % kinds.length]
        });
      }
    }
    updateLayout(w, h) {
      const compact = h < 480 || w < 640;
      const topMargin = compact ? 52 : 70;
      const bottomMargin = compact ? 74 : 92;
      this.field = {
        x: 0,
        y: topMargin,
        w: Math.max(200, w),
        h: Math.max(180, h - topMargin - bottomMargin)
      };
    }
    normToScreen(nx, ny) {
      return {
        x: this.field.x + nx * this.field.w,
        y: this.field.y + ny * this.field.h
      };
    }
    screenToNorm(sx, sy) {
      return {
        nx: (sx - this.field.x) / this.field.w,
        ny: (sy - this.field.y) / this.field.h
      };
    }
    setupInput() {
      this.input.mouse?.disableContextMenu();
      this.input.on("pointermove", (p) => {
        this.pointerScreen = { x: p.x, y: p.y, inside: true };
        if (this.dragSourceId !== null && p.isDown) {
          if (Math.hypot(p.x - this.pointerDownPos.x, p.y - this.pointerDownPos.y) > 14) {
            this.isDraggingLink = true;
          }
        }
      });
      this.input.on("pointerout", () => {
        this.pointerScreen.inside = false;
      });
      this.input.on("pointerdown", (p) => {
        if (this.sim.screen !== "playing") return;
        this.pointerDownPos = { x: p.x, y: p.y };
        this.isDraggingLink = false;
        const { nx, ny } = this.screenToNorm(p.x, p.y);
        if (ny < 0.02 || ny > 0.98) return;
        if (p.rightButtonDown()) {
          const hit2 = this.sim.findColonyAt(nx, ny, 0.045);
          if (hit2) {
            this.sim.cullColony(hit2.id);
            this.onUiSync?.();
          }
          return;
        }
        const hit = this.sim.findColonyAt(nx, ny, 0.045);
        if (hit) {
          this.dragSourceId = hit.id;
        } else {
          this.dragSourceId = null;
        }
      });
      this.input.on("pointerup", (p) => {
        if (this.sim.screen !== "playing") return;
        if (p.rightButtonReleased()) return;
        const { nx, ny } = this.screenToNorm(p.x, p.y);
        const hit = this.sim.findColonyAt(nx, ny, 0.048);
        if (this.isDraggingLink && this.dragSourceId !== null) {
          if (hit && hit.id !== this.dragSourceId) {
            const ok = this.sim.createSymbiosis(this.dragSourceId, hit.id);
            if (ok) {
              const pos = this.normToScreen(hit.x, hit.y);
              this.bursts.push({ x: pos.x, y: pos.y, radius: 12, maxRadius: 68, color: 7077866, alpha: 0.9 });
            }
            this.onUiSync?.();
          }
          this.dragSourceId = null;
          this.isDraggingLink = false;
          return;
        }
        this.dragSourceId = null;
        this.isDraggingLink = false;
        if (ny < 0.02 || ny > 0.98) return;
        const tool = this.sim.selectedTool;
        if (tool === "symbiosis") {
          if (!hit) {
            this.linkFirstId = null;
            this.sim.selectedColonyId = null;
            this.onUiSync?.();
            return;
          }
          if (this.linkFirstId === null) {
            this.linkFirstId = hit.id;
            this.sim.selectedColonyId = hit.id;
          } else if (this.linkFirstId === hit.id) {
            this.linkFirstId = null;
          } else {
            const ok = this.sim.createSymbiosis(this.linkFirstId, hit.id);
            if (ok) {
              const pos = this.normToScreen(hit.x, hit.y);
              this.bursts.push({ x: pos.x, y: pos.y, radius: 12, maxRadius: 68, color: 7077866, alpha: 0.9 });
            }
            this.linkFirstId = null;
          }
          this.onUiSync?.();
          return;
        }
        this.linkFirstId = null;
        if (tool === "cull") {
          if (hit) {
            this.sim.cullColony(hit.id);
            this.onUiSync?.();
          }
          return;
        }
        if (tool === "nurture") {
          if (hit) {
            this.sim.selectedColonyId = hit.id;
            const ok = this.sim.nurtureColony(hit.id);
            if (ok) {
              const pos = this.normToScreen(hit.x, hit.y);
              this.bursts.push({ x: pos.x, y: pos.y, radius: 10, maxRadius: 52, color: 8126389, alpha: 0.85 });
            }
            this.onUiSync?.();
          } else {
            this.sim.selectedColonyId = null;
            this.onUiSync?.();
          }
          return;
        }
        if (hit) {
          this.sim.selectedColonyId = hit.id;
          this.onUiSync?.();
        } else {
          const ok = this.sim.placeColony(tool, nx, ny);
          if (ok) {
            const pos = this.normToScreen(nx, ny);
            this.bursts.push({
              x: pos.x,
              y: pos.y,
              radius: 10,
              maxRadius: 58,
              color: MICROBE_CONFIGS[tool].color,
              alpha: 0.88
            });
          }
          this.onUiSync?.();
        }
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.animTime += dt;
      this.sim.step(dt);
      const speedScale = this.sim.paused ? 0.15 : 1 - this.sim.freezeLevel * 0.45;
      for (const m of this.motes) {
        m.phase += dt * 1.8;
        m.x += (m.vx + Math.sin(m.phase) * 4e-3) * dt * speedScale;
        m.y += m.vy * dt * speedScale;
        if (m.y < -0.02) {
          m.y = 1.02;
          m.x = Math.random();
        }
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      }
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.radius += dt * 135;
        b.alpha -= dt * 1.9;
        if (b.alpha <= 0 || b.radius >= b.maxRadius) {
          this.bursts.splice(i, 1);
        }
      }
      this.renderBackdrop();
      this.renderWorld();
      this.renderFx();
      this.renderGlacialFrost();
      this.onUiSync?.();
    }
    getPalette() {
      const blueT = Math.max(0, Math.min(1, (this.sim.o2 - 10) / 48));
      const iceT = Math.max(0, Math.min(1, this.sim.freezeLevel * 1.1));
      const deepBase = lerpColor(2626057, 466232, blueT);
      const midBase = lerpColor(5908242, 869739, blueT);
      const lightBase = lerpColor(10898721, 1868973, blueT);
      const contourBase = lerpColor(14252856, 4572392, blueT);
      return {
        deep: lerpColor(deepBase, 1585220, iceT * 0.8),
        mid: lerpColor(midBase, 3497080, iceT * 0.85),
        light: lerpColor(lightBase, 8104132, iceT * 0.88),
        contour: lerpColor(contourBase, 13955583, iceT * 0.9),
        ironVein: lerpColor(9186585, 4857108, blueT * 0.6)
      };
    }
    renderBackdrop() {
      const g = this.bgGfx;
      g.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      const pal = this.getPalette();
      g.fillGradientStyle(pal.light, pal.light, pal.mid, pal.mid, 1);
      g.fillRect(0, 0, w, h * 0.52);
      g.fillGradientStyle(pal.mid, pal.mid, pal.deep, pal.deep, 1);
      g.fillRect(0, h * 0.5, w, h * 0.52);
      const cx = this.field.x + this.field.w * 0.5;
      const cy = this.field.y + this.field.h * 0.5;
      const rx = this.field.w * 0.44;
      const ry = this.field.h * 0.44;
      for (let ring = 1; ring <= 4; ring++) {
        const frac = ring * 0.24;
        const sway = Math.sin(this.animTime * 0.4 + ring * 1.1) * 6;
        g.lineStyle(1.4, pal.contour, 0.14 + (ring === 4 ? 0.08 : 0));
        g.strokeEllipse(cx + sway, cy, rx * 2 * frac, ry * 2 * frac);
      }
      const rustAlpha = 0.08 + (1 - this.sim.ironSink / 100) * 0.22;
      g.lineStyle(2.5, pal.ironVein, rustAlpha);
      for (let s = 0; s < 5; s++) {
        const yOff = this.field.y + this.field.h * (0.14 + s * 0.18);
        g.beginPath();
        for (let x = 0; x <= w; x += 48) {
          const wy = yOff + Math.sin(x * 8e-3 + s * 1.3 + this.animTime * 0.25) * 14;
          if (x === 0) g.moveTo(x, wy);
          else g.lineTo(x, wy);
        }
        g.strokePath();
      }
      for (const m of this.motes) {
        const sx = m.x * w;
        const sy = m.y * h;
        if (m.kind === "o2") {
          const a = Math.min(0.65, this.sim.o2 / 80 * 0.6);
          if (a < 0.04) continue;
          g.lineStyle(1.2, 9368575, a);
          g.strokeCircle(sx, sy, m.size + 0.8);
        } else if (m.kind === "fe") {
          const a = Math.min(0.55, this.sim.ironSink / 100 * 0.45);
          if (a < 0.04) continue;
          g.fillStyle(16751693, a);
          g.fillCircle(sx, sy, m.size);
        } else if (m.kind === "ch4") {
          const a = Math.min(0.45, this.sim.methane / 100 * 0.36);
          if (a < 0.04) continue;
          g.fillStyle(14257407, a);
          g.fillCircle(sx, sy, m.size * 1.15);
        } else if (m.kind === "ice") {
          const a = Math.min(0.85, this.sim.freezeLevel * 0.9);
          if (a < 0.05) continue;
          g.fillStyle(15268351, a);
          g.fillRect(sx - m.size * 0.7, sy - m.size * 0.7, m.size * 1.4, m.size * 1.4);
        }
      }
    }
    renderWorld() {
      const g = this.worldGfx;
      g.clear();
      const scaleUnit = Math.min(this.field.w, this.field.h) / 560;
      for (const ev of this.sim.events) {
        const pos = this.normToScreen(ev.x, ev.y);
        const radPx = ev.radius * Math.min(this.field.w, this.field.h);
        const pulse = this.animTime * 1.6 % 1;
        if (ev.kind === "tectonic_rift") {
          g.fillStyle(16739098, 0.12 * ev.intensity);
          g.fillCircle(pos.x, pos.y, radPx);
          g.lineStyle(2, 16751164, (1 - pulse) * 0.55 * ev.intensity);
          g.strokeCircle(pos.x, pos.y, radPx * (0.35 + pulse * 0.65));
          const len = 34 * scaleUnit;
          g.lineStyle(7 * scaleUnit, 16734751, 0.45 * ev.intensity);
          g.beginPath();
          g.moveTo(pos.x - len, pos.y + 8 * scaleUnit);
          g.lineTo(pos.x - len * 0.3, pos.y - 6 * scaleUnit);
          g.lineTo(pos.x + len * 0.25, pos.y + 5 * scaleUnit);
          g.lineTo(pos.x + len, pos.y - 9 * scaleUnit);
          g.strokePath();
          g.lineStyle(2.5 * scaleUnit, 16769154, 0.92 * ev.intensity);
          g.beginPath();
          g.moveTo(pos.x - len, pos.y + 8 * scaleUnit);
          g.lineTo(pos.x - len * 0.3, pos.y - 6 * scaleUnit);
          g.lineTo(pos.x + len * 0.25, pos.y + 5 * scaleUnit);
          g.lineTo(pos.x + len, pos.y - 9 * scaleUnit);
          g.strokePath();
        } else {
          g.fillStyle(13134847, 0.14 * ev.intensity);
          g.fillCircle(pos.x, pos.y, radPx * 0.85);
          g.lineStyle(2, 15247103, (1 - pulse) * 0.65 * ev.intensity);
          g.strokeCircle(pos.x, pos.y, radPx * (0.2 + pulse * 0.75));
          g.lineStyle(1.6, 16765286, 0.55 * ev.intensity);
          g.strokeCircle(pos.x, pos.y, 16 * scaleUnit + Math.sin(this.animTime * 4) * 3);
        }
      }
      const byId = /* @__PURE__ */ new Map();
      for (const c of this.sim.colonies) byId.set(c.id, c);
      for (const link of this.sim.links) {
        const a = byId.get(link.aId);
        const b = byId.get(link.bId);
        if (!a || !b) continue;
        const pa = this.normToScreen(a.x, a.y);
        const pb = this.normToScreen(b.x, b.y);
        g.lineStyle(6 * scaleUnit, 5439464, 0.2);
        g.lineBetween(pa.x, pa.y, pb.x, pb.y);
        g.lineStyle(2 * scaleUnit, 10420204, 0.82);
        g.lineBetween(pa.x, pa.y, pb.x, pb.y);
        const t1 = (this.animTime * 0.55 + link.id * 0.23) % 1;
        const t2 = 1 - (this.animTime * 0.55 + link.id * 0.23 + 0.5) % 1;
        const o1x = lerp(pa.x, pb.x, t1);
        const o1y = lerp(pa.y, pb.y, t1);
        const o2x = lerp(pa.x, pb.x, t2);
        const o2y = lerp(pa.y, pb.y, t2);
        g.fillStyle(16777215, 0.95);
        g.fillCircle(o1x, o1y, 3.6 * scaleUnit);
        g.fillStyle(6553574, 0.9);
        g.fillCircle(o2x, o2y, 3.2 * scaleUnit);
      }
      for (const col of this.sim.colonies) {
        this.drawColony(g, col, scaleUnit);
      }
    }
    drawColony(g, col, scaleUnit) {
      const pos = this.normToScreen(col.x, col.y);
      const cfg = MICROBE_CONFIGS[col.type];
      const r = cfg.radius * Math.max(0.75, Math.min(1.18, scaleUnit));
      const pulse = 1 + Math.sin(col.phase) * 0.08 + col.pulseFlash * 0.16;
      const pr = r * pulse;
      const isSelected = this.sim.selectedColonyId === col.id || this.linkFirstId === col.id;
      if (isSelected) {
        g.lineStyle(2.2, 16777215, 0.9);
        g.strokeCircle(pos.x, pos.y, pr + 10);
        if (this.sim.selectedTool === "symbiosis" || this.linkFirstId === col.id) {
          const rangePx = this.sim.getLinkRange() * Math.min(this.field.w, this.field.h);
          g.lineStyle(1.4, 7077866, 0.35);
          g.strokeCircle(pos.x, pos.y, rangePx);
        }
      }
      if (col.symbioticO2Resist || col.symbioticColdResist) {
        g.lineStyle(1.6, 7602154, 0.45);
        g.strokeCircle(pos.x, pos.y, pr + 5.5);
      }
      g.fillStyle(cfg.color, 0.18 + col.pulseFlash * 0.2);
      g.fillCircle(pos.x, pos.y, pr * 1.45);
      if (col.type === "cyanobacteria") {
        for (let i = -2; i <= 2; i++) {
          const ang = col.phase * 0.55 + i * 0.55;
          const bx = pos.x + i * pr * 0.42;
          const by = pos.y + Math.sin(ang) * pr * 0.34;
          const br = pr * (i === 0 ? 0.5 : 0.38);
          g.fillStyle(741953, 0.95);
          g.fillCircle(bx, by, br + 2);
          g.fillStyle(1697448, 0.95);
          g.fillCircle(bx, by, br);
          g.fillStyle(13172720, 0.85);
          g.fillCircle(bx - br * 0.25, by - br * 0.25, br * 0.32);
        }
        const bubY = pos.y - pr * (0.9 + col.phase * 0.35 % 0.8);
        g.lineStyle(1.4, 11074047, 0.8);
        g.strokeCircle(pos.x + Math.sin(col.phase) * 5, bubY, 3.2);
      } else if (col.type === "methanogen") {
        const spikes = 8;
        g.lineStyle(2.4, 15906303, 0.85);
        for (let i = 0; i < spikes; i++) {
          const a = i / spikes * Math.PI * 2 + col.phase * 0.22;
          const tip = pr * (1.08 + Math.sin(col.phase * 1.5 + i) * 0.14);
          g.lineBetween(
            pos.x + Math.cos(a) * pr * 0.55,
            pos.y + Math.sin(a) * pr * 0.55,
            pos.x + Math.cos(a) * tip,
            pos.y + Math.sin(a) * tip
          );
        }
        g.fillStyle(4921955, 0.95);
        g.fillCircle(pos.x, pos.y, pr * 0.78);
        g.fillStyle(14253055, 0.95);
        g.fillCircle(pos.x, pos.y, pr * 0.62);
        g.fillStyle(16765286, 0.92);
        g.fillCircle(pos.x, pos.y, pr * 0.28);
      } else if (col.type === "iron_oxidizer") {
        const hexPts = [];
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2 + col.phase * 0.12;
          hexPts.push(new import_phaser.default.Math.Vector2(pos.x + Math.cos(a) * pr * 0.96, pos.y + Math.sin(a) * pr * 0.96));
        }
        g.fillStyle(6497292, 0.95);
        g.fillPoints(hexPts, true);
        g.lineStyle(2.4, 16754268, 0.95);
        g.strokePoints(hexPts, true);
        g.fillStyle(16747586, 0.95);
        g.fillCircle(pos.x, pos.y, pr * 0.52);
        g.fillStyle(16769464, 0.9);
        g.fillCircle(pos.x - pr * 0.12, pos.y - pr * 0.12, pr * 0.22);
      } else {
        const heading = Math.atan2(col.vy, col.vx);
        g.lineStyle(2, 10416383, 0.85);
        for (const side of [-1, 1]) {
          g.beginPath();
          for (let seg = 0; seg <= 4; seg++) {
            const d = pr * (0.6 + seg * 0.32);
            const wave = Math.sin(col.phase * 2.2 - seg * 1.1) * 4.5 * side;
            const fx = pos.x - Math.cos(heading) * d - Math.sin(heading) * wave;
            const fy = pos.y - Math.sin(heading) * d + Math.cos(heading) * wave;
            if (seg === 0) g.moveTo(fx, fy);
            else g.lineTo(fx, fy);
          }
          g.strokePath();
        }
        g.fillStyle(735846, 0.9);
        g.fillCircle(pos.x, pos.y, pr * 0.92);
        g.lineStyle(2.4, 6087167, 0.95);
        g.strokeCircle(pos.x, pos.y, pr * 0.92);
        g.fillStyle(3725055, 0.95);
        g.fillCircle(pos.x, pos.y, pr * 0.52);
        g.fillStyle(16777215, 0.95);
        g.fillCircle(pos.x, pos.y, pr * 0.24);
        const orbA = col.phase * 1.4;
        g.fillStyle(16770669, 0.95);
        g.fillCircle(pos.x + Math.cos(orbA) * pr * 1.12, pos.y + Math.sin(orbA) * pr * 1.12, 3);
      }
      if (col.stressO2 > 0.18) {
        const a = 0.4 + Math.sin(this.animTime * 9) * 0.35;
        g.lineStyle(2.2, 16731501, a);
        g.strokeCircle(pos.x, pos.y, pr + 3);
      } else if (col.stressCold > 0.18) {
        g.lineStyle(2.2, 12120831, 0.78);
        g.strokeCircle(pos.x, pos.y, pr + 3);
      }
      if (col.health < col.maxHealth - 2) {
        const frac = Math.max(0, col.health / col.maxHealth);
        const barW = pr * 1.7;
        const barY = pos.y + pr + 7;
        g.fillStyle(529183, 0.75);
        g.fillRect(pos.x - barW / 2, barY, barW, 4);
        g.fillStyle(frac > 0.45 ? 5439400 : 16735351, 0.95);
        g.fillRect(pos.x - barW / 2, barY, barW * frac, 4);
      }
    }
    renderFx() {
      const g = this.fxGfx;
      g.clear();
      for (const b of this.bursts) {
        g.lineStyle(2.4, b.color, Math.max(0, b.alpha));
        g.strokeCircle(b.x, b.y, b.radius);
      }
      if (this.sim.screen !== "playing" || !this.pointerScreen.inside) return;
      const activeSourceId = this.isDraggingLink ? this.dragSourceId : this.linkFirstId;
      if (activeSourceId !== null) {
        const src = this.sim.colonies.find((c) => c.id === activeSourceId);
        if (src) {
          const ps = this.normToScreen(src.x, src.y);
          const rangePx = this.sim.getLinkRange() * Math.min(this.field.w, this.field.h);
          g.lineStyle(1.4, 7077866, 0.35);
          g.strokeCircle(ps.x, ps.y, rangePx);
          g.lineStyle(2.4, 10420204, 0.85);
          g.lineBetween(ps.x, ps.y, this.pointerScreen.x, this.pointerScreen.y);
          return;
        }
      }
      const tool = this.sim.selectedTool;
      if (tool === "cyanobacteria" || tool === "methanogen" || tool === "iron_oxidizer" || tool === "aerobe") {
        const { nx, ny } = this.screenToNorm(this.pointerScreen.x, this.pointerScreen.y);
        if (ny > 0.04 && ny < 0.96) {
          const check = this.sim.canPlaceColony(tool, nx, ny);
          const cfg = MICROBE_CONFIGS[tool];
          g.lineStyle(2, check.ok ? cfg.color : 16734564, check.ok ? 0.78 : 0.6);
          g.strokeCircle(this.pointerScreen.x, this.pointerScreen.y, cfg.radius * 0.95);
          g.fillStyle(check.ok ? cfg.color : 16734564, 0.14);
          g.fillCircle(this.pointerScreen.x, this.pointerScreen.y, cfg.radius * 0.95);
        }
      }
    }
    renderGlacialFrost() {
      const g = this.frostGfx;
      g.clear();
      const f = this.sim.freezeLevel;
      if (f <= 0.02) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const depth = Math.min(w, h) * (0.04 + f * 0.24);
      const layers = 5;
      for (let i = 0; i < layers; i++) {
        const frac = (i + 1) / layers;
        const thick = depth * frac;
        const alpha = (1 - frac * 0.72) * f * 0.42;
        g.fillStyle(14480895, alpha);
        g.fillRect(0, 0, w, thick * 0.75);
        g.fillRect(0, h - thick * 0.75, w, thick * 0.75);
        g.fillRect(0, 0, thick, h);
        g.fillRect(w - thick, 0, thick, h);
      }
      const shardCount = 14;
      g.fillStyle(15661823, Math.min(0.65, f * 0.7));
      g.lineStyle(1.4, 10281983, Math.min(0.75, f * 0.8));
      for (let i = 0; i < shardCount; i++) {
        const t = (i + 0.5) / shardCount;
        const spikeLen = depth * (0.55 + i * 37 % 10 * 0.065);
        const halfBase = 16 + i * 19 % 14;
        const ly = t * h;
        g.fillTriangle(0, ly - halfBase, 0, ly + halfBase, spikeLen, ly);
        const ry = (1 - t) * h;
        g.fillTriangle(w, ry - halfBase, w, ry + halfBase, w - spikeLen, ry);
      }
      const corner = depth * 1.45;
      g.fillStyle(16777215, Math.min(0.55, f * 0.55));
      g.fillTriangle(0, 0, corner, 0, 0, corner);
      g.fillTriangle(w, 0, w - corner, 0, w, corner);
      g.fillTriangle(0, h, corner, h, 0, h - corner);
      g.fillTriangle(w, h, w - corner, h, w, h - corner);
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var BASE_LINK_RANGE = 0.24;
  var EXTENDED_LINK_RANGE = 0.34;
  var MIN_COLONY_SPACING = 0.052;
  var MAX_COLONIES = 32;
  var BiosphereSim = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    speed = 1;
    // Global planetary chemistry
    o2 = 4;
    // 0..100%
    ironSink = 86;
    // 0..100%
    methane = 76;
    // 0..100%
    temperatureC = 21.5;
    // -35..+38 C
    freezeLevel = 0;
    // 0..1 Snowball Earth intensity
    aerobicProgress = 0;
    // 0..100% Win tracker
    eraMa = 2450;
    // 2450 Ma -> 2100 Ma
    // Player economy & tools
    energy = 60;
    maxEnergy = 200;
    energyRate = 0;
    selectedTool = "cyanobacteria";
    selectedColonyId = null;
    unlockedMutations = /* @__PURE__ */ new Set();
    // Entities
    colonies = [];
    links = [];
    events = [];
    activeToast = null;
    lossReason = "";
    stats = {
      coloniesPlaced: 0,
      coloniesLost: 0,
      linksFormed: 0,
      riftsSurvived: 0,
      thawsTriggered: 0,
      peakO2: 4,
      lowestTemp: 21.5,
      elapsedSeconds: 0
    };
    nextId = 1;
    riftTimer = 14;
    thawTimer = 24;
    snowballWarningCooldown = 0;
    snowballWasActive = false;
    rngState = 133742;
    constructor() {
      super();
      this.seedInitialBiosphere();
    }
    rand() {
      this.rngState = this.rngState + 1831565813 | 0;
      let t = Math.imul(this.rngState ^ this.rngState >>> 15, 1 | this.rngState);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    reset(startPlaying = false) {
      this.screen = startPlaying ? "playing" : "title";
      this.paused = false;
      this.speed = 1;
      this.o2 = 4;
      this.ironSink = 86;
      this.methane = 76;
      this.temperatureC = 21.5;
      this.freezeLevel = 0;
      this.aerobicProgress = 0;
      this.eraMa = 2450;
      this.energy = 60;
      this.energyRate = 0;
      this.selectedTool = "cyanobacteria";
      this.selectedColonyId = null;
      this.unlockedMutations.clear();
      this.colonies = [];
      this.links = [];
      this.events = [];
      this.activeToast = null;
      this.lossReason = "";
      this.nextId = 1;
      this.riftTimer = 13;
      this.thawTimer = 22;
      this.snowballWarningCooldown = 0;
      this.snowballWasActive = false;
      this.rngState = 133742;
      this.stats = {
        coloniesPlaced: 0,
        coloniesLost: 0,
        linksFormed: 0,
        riftsSurvived: 0,
        thawsTriggered: 0,
        peakO2: 4,
        lowestTemp: 21.5,
        elapsedSeconds: 0
      };
      this.seedInitialBiosphere();
      if (startPlaying) {
        this.pushToast(
          "Great Oxidation Begins",
          "Balance O2, Iron sinks & Methane. Evolve Aerobic Respiration to thrive!",
          "info",
          6.5
        );
      }
      this.emit("stateChanged");
    }
    seedInitialBiosphere() {
      const c1 = this.spawnColonyInternal("cyanobacteria", 0.34, 0.44);
      const c2 = this.spawnColonyInternal("cyanobacteria", 0.56, 0.36);
      const m1 = this.spawnColonyInternal("methanogen", 0.44, 0.58);
      const m2 = this.spawnColonyInternal("methanogen", 0.65, 0.54);
      const f1 = this.spawnColonyInternal("iron_oxidizer", 0.48, 0.45);
      this.links.push({
        id: this.nextId++,
        aId: m1.id,
        bId: f1.id,
        age: 0,
        strength: 1
      });
      void c1;
      void c2;
      void m2;
    }
    spawnColonyInternal(type, x, y) {
      const angle = this.rand() * Math.PI * 2;
      const speed = 4e-3 + this.rand() * 5e-3;
      const col = {
        id: this.nextId++,
        type,
        x: Math.max(0.08, Math.min(0.92, x)),
        y: Math.max(0.14, Math.min(0.84, y)),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        health: 100,
        maxHealth: 100,
        age: 0,
        phase: this.rand() * Math.PI * 2,
        stressO2: 0,
        stressCold: 0,
        warmedByRift: false,
        symbioticO2Resist: false,
        symbioticColdResist: false,
        symbioticEnergyBoost: false,
        pulseFlash: 1
      };
      this.colonies.push(col);
      return col;
    }
    getLinkRange() {
      return this.unlockedMutations.has("symbiotic_membrane") ? EXTENDED_LINK_RANGE : BASE_LINK_RANGE;
    }
    getMaxLinksPerColony() {
      return this.unlockedMutations.has("symbiotic_membrane") ? 2 : 1;
    }
    getLinksForColony(colonyId) {
      return this.links.filter((l) => l.aId === colonyId || l.bId === colonyId);
    }
    canPlaceColony(type, nx, ny) {
      if (this.screen !== "playing") return { ok: false, reason: "Not in active game" };
      const cfg = MICROBE_CONFIGS[type];
      if (cfg.requiresMutation && !this.unlockedMutations.has(cfg.requiresMutation)) {
        return { ok: false, reason: "Requires Aerobic Respiration mutation" };
      }
      if (this.energy < cfg.cost) {
        return { ok: false, reason: `Needs ${cfg.cost} Bio-Energy` };
      }
      if (this.colonies.length >= MAX_COLONIES) {
        return { ok: false, reason: "Ocean colony capacity reached" };
      }
      if (nx < 0.06 || nx > 0.94 || ny < 0.12 || ny > 0.86) {
        return { ok: false, reason: "Outside habitable ocean basin" };
      }
      for (const c of this.colonies) {
        const dx = c.x - nx;
        const dy = c.y - ny;
        if (Math.hypot(dx, dy) < MIN_COLONY_SPACING) {
          return { ok: false, reason: "Too close to another colony" };
        }
      }
      return { ok: true };
    }
    placeColony(type, nx, ny) {
      const check = this.canPlaceColony(type, nx, ny);
      if (!check.ok) {
        if (check.reason) {
          this.pushToast("Cannot Place Colony", check.reason, "danger", 2.4);
        }
        return false;
      }
      const cfg = MICROBE_CONFIGS[type];
      this.energy -= cfg.cost;
      const col = this.spawnColonyInternal(type, nx, ny);
      this.selectedColonyId = col.id;
      this.stats.coloniesPlaced += 1;
      this.emit("sfx", "place");
      this.emit("stateChanged");
      return true;
    }
    cullColony(colonyId) {
      if (this.screen !== "playing") return false;
      const idx = this.colonies.findIndex((c) => c.id === colonyId);
      if (idx === -1) return false;
      const col = this.colonies[idx];
      const refund = Math.round(MICROBE_CONFIGS[col.type].cost * 0.5);
      this.energy = Math.min(this.maxEnergy, this.energy + refund);
      this.colonies.splice(idx, 1);
      this.links = this.links.filter((l) => l.aId !== colonyId && l.bId !== colonyId);
      if (this.selectedColonyId === colonyId) {
        this.selectedColonyId = null;
      }
      this.emit("colonyRemoved", col);
      this.emit("sfx", "cull");
      this.emit("stateChanged");
      return true;
    }
    nurtureColony(colonyId) {
      if (this.screen !== "playing") return false;
      const col = this.colonies.find((c) => c.id === colonyId);
      if (!col) return false;
      const cost = 8;
      if (this.energy < cost) {
        this.pushToast("Low Bio-Energy", `Nurturing requires ${cost} Energy.`, "danger", 2.2);
        return false;
      }
      this.energy -= cost;
      col.health = Math.min(col.maxHealth, col.health + 38);
      col.pulseFlash = 1;
      this.emit("sfx", "place");
      this.emit("stateChanged");
      return true;
    }
    createSymbiosis(aId, bId) {
      if (this.screen !== "playing") return false;
      if (aId === bId) return false;
      const a = this.colonies.find((c) => c.id === aId);
      const b = this.colonies.find((c) => c.id === bId);
      if (!a || !b) return false;
      if (this.links.some((l) => l.aId === aId && l.bId === bId || l.aId === bId && l.bId === aId)) {
        this.pushToast("Already Paired", "These two colonies already share a symbiotic bond.", "info", 2.2);
        return false;
      }
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist > this.getLinkRange()) {
        this.pushToast("Out of Range", "Move closer or evolve Symbiotic Membrane for wider range.", "danger", 2.5);
        return false;
      }
      const maxLinks = this.getMaxLinksPerColony();
      if (this.getLinksForColony(aId).length >= maxLinks || this.getLinksForColony(bId).length >= maxLinks) {
        this.pushToast("Link Limit Reached", "Evolve Symbiotic Membrane to hold 2 links per colony.", "danger", 2.5);
        return false;
      }
      const cost = 10;
      if (this.energy < cost) {
        this.pushToast("Low Bio-Energy", `Symbiotic Pairing requires ${cost} Energy.`, "danger", 2.2);
        return false;
      }
      this.energy -= cost;
      this.links.push({
        id: this.nextId++,
        aId,
        bId,
        age: 0,
        strength: 1
      });
      a.pulseFlash = 1;
      b.pulseFlash = 1;
      this.stats.linksFormed += 1;
      this.emit("sfx", "symbiosis");
      this.pushToast(
        "Symbiosis Formed",
        `${MICROBE_CONFIGS[a.type].shortName} + ${MICROBE_CONFIGS[b.type].shortName} now share chemical resistances.`,
        "good",
        3.4
      );
      this.emit("stateChanged");
      return true;
    }
    buyMutation(id) {
      if (this.screen !== "playing") return false;
      if (this.unlockedMutations.has(id)) return false;
      const cfg = MUTATION_CONFIGS.find((m) => m.id === id);
      if (!cfg) return false;
      if (cfg.minO2 !== void 0 && this.o2 < cfg.minO2) {
        this.pushToast("Mutation Locked", `Requires at least ${cfg.minO2}% Dissolved O2.`, "danger", 2.6);
        return false;
      }
      if (this.energy < cfg.cost) {
        this.pushToast("Low Bio-Energy", `${cfg.name} costs ${cfg.cost} Energy.`, "danger", 2.4);
        return false;
      }
      this.energy -= cfg.cost;
      this.unlockedMutations.add(id);
      for (const c of this.colonies) {
        c.health = Math.min(c.maxHealth, c.health + 12);
        c.pulseFlash = 1;
      }
      if (id === "aerobic_respiration") {
        this.selectedTool = "aerobe";
      }
      this.emit("sfx", "mutate");
      this.pushToast(`Mutation: ${cfg.name}`, cfg.description, "good", 4.8);
      this.emit("stateChanged");
      return true;
    }
    findColonyAt(nx, ny, hitRadius = 0.042) {
      let best = null;
      let bestDist = hitRadius;
      for (const c of this.colonies) {
        const d = Math.hypot(c.x - nx, c.y - ny);
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
      return best;
    }
    pushToast(title, detail, tone, duration = 4) {
      this.activeToast = {
        id: this.nextId++,
        title,
        detail,
        tone,
        remaining: duration
      };
    }
    spawnEvent(kind) {
      const x = 0.16 + this.rand() * 0.68;
      const y = 0.22 + this.rand() * 0.56;
      const ev = {
        id: this.nextId++,
        kind,
        x,
        y,
        radius: kind === "tectonic_rift" ? 0.2 : 0.16,
        duration: kind === "tectonic_rift" ? 22 : 12,
        remaining: kind === "tectonic_rift" ? 22 : 12,
        intensity: 1
      };
      this.events.push(ev);
      if (kind === "tectonic_rift") {
        this.stats.riftsSurvived += 1;
        this.emit("sfx", "rift");
        this.pushToast(
          "Tectonic Rift Opened",
          "Fresh dissolved Iron & geothermal heat pour into the deep ocean.",
          "warm",
          4.6
        );
      } else {
        this.stats.thawsTriggered += 1;
        this.methane = Math.min(100, this.methane + 16);
        this.emit("sfx", "thaw");
        this.pushToast(
          "Ancient Seabed Thaw",
          "Subsea clathrates erupt, releasing a sudden Methane greenhouse spike!",
          "warm",
          4.6
        );
      }
      this.emit("eventSpawned", ev);
      return ev;
    }
    step(rawDt) {
      if (this.screen === "title") {
        const dt2 = Math.min(rawDt, 0.05);
        for (const c of this.colonies) {
          c.phase += dt2 * 1.9;
          c.x += c.vx * dt2 * 0.5;
          c.y += c.vy * dt2 * 0.5;
          if (c.x < 0.12 || c.x > 0.88) c.vx *= -1;
          if (c.y < 0.2 || c.y > 0.8) c.vy *= -1;
        }
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      const dt = Math.min(rawDt, 0.05) * this.speed;
      this.stats.elapsedSeconds += dt;
      this.eraMa = Math.max(2100, 2450 - this.stats.elapsedSeconds * 1.4);
      if (this.activeToast) {
        this.activeToast.remaining -= rawDt;
        if (this.activeToast.remaining <= 0) {
          this.activeToast = null;
        }
      }
      if (this.snowballWarningCooldown > 0) {
        this.snowballWarningCooldown -= dt;
      }
      this.riftTimer -= dt;
      if (this.riftTimer <= 0) {
        this.spawnEvent("tectonic_rift");
        this.riftTimer = 26 + this.rand() * 14;
      }
      this.thawTimer -= dt;
      if (this.thawTimer <= 0) {
        if (this.temperatureC > 10 || this.temperatureC < -2 && this.rand() < 0.6) {
          this.spawnEvent("seabed_thaw");
        }
        this.thawTimer = 24 + this.rand() * 16;
      }
      let riftIronGain = 0;
      let riftGlobalHeat = 0;
      let thawMethaneGain = 0;
      for (let i = this.events.length - 1; i >= 0; i--) {
        const ev = this.events[i];
        ev.remaining -= dt;
        const fadeIn = Math.min(1, (ev.duration - ev.remaining) / 1.5);
        const fadeOut = Math.min(1, ev.remaining / 2);
        ev.intensity = Math.max(0, Math.min(fadeIn, fadeOut));
        if (ev.kind === "tectonic_rift") {
          riftIronGain += 2.35 * ev.intensity;
          riftGlobalHeat += 2.4 * ev.intensity;
        } else {
          thawMethaneGain += 1.9 * ev.intensity;
        }
        if (ev.remaining <= 0) {
          this.events.splice(i, 1);
        }
      }
      const colonyById = /* @__PURE__ */ new Map();
      for (const c of this.colonies) {
        colonyById.set(c.id, c);
        c.symbioticO2Resist = false;
        c.symbioticColdResist = false;
        c.symbioticEnergyBoost = false;
        c.warmedByRift = false;
      }
      const maxRange = this.getLinkRange() * 1.25;
      for (let i = this.links.length - 1; i >= 0; i--) {
        const link = this.links[i];
        const a = colonyById.get(link.aId);
        const b = colonyById.get(link.bId);
        if (!a || !b || Math.hypot(a.x - b.x, a.y - b.y) > maxRange) {
          this.links.splice(i, 1);
          continue;
        }
        link.age += dt;
        if (a.type === "cyanobacteria" || a.type === "iron_oxidizer" || a.type === "aerobe") {
          b.symbioticO2Resist = true;
        }
        if (b.type === "cyanobacteria" || b.type === "iron_oxidizer" || b.type === "aerobe") {
          a.symbioticO2Resist = true;
        }
        if (a.type === "methanogen" || a.type === "iron_oxidizer") {
          b.symbioticColdResist = true;
        }
        if (b.type === "methanogen" || b.type === "iron_oxidizer") {
          a.symbioticColdResist = true;
        }
        if (a.type !== b.type) {
          a.symbioticEnergyBoost = true;
          b.symbioticEnergyBoost = true;
        }
      }
      const hasO2Tol = this.unlockedMutations.has("o2_tolerance");
      const hasSymbPlus = this.unlockedMutations.has("symbiotic_membrane");
      const hasCryo = this.unlockedMutations.has("cryo_adaptation");
      const hasAerobic = this.unlockedMutations.has("aerobic_respiration");
      const coldSlowdown = 1 - this.freezeLevel * (hasCryo ? 0.24 : 0.52);
      let grossO2Prod = 0;
      let o2BioConsumption = 0;
      let ch4Prod = 0;
      let feBioBuffer = 0;
      let totalEnergyRate = 0.85;
      let aerobeCount = 0;
      for (const c of this.colonies) {
        const cfg = MICROBE_CONFIGS[c.type];
        const vigor = Math.max(0.25, c.health / c.maxHealth);
        for (const ev of this.events) {
          if (ev.kind === "tectonic_rift" && Math.hypot(c.x - ev.x, c.y - ev.y) <= ev.radius * 1.15) {
            c.warmedByRift = true;
            break;
          }
        }
        const localActivity = vigor * (c.warmedByRift ? 1.12 : coldSlowdown);
        const symbMult = c.symbioticEnergyBoost ? hasSymbPlus ? 1.32 : 1.16 : 1;
        if (cfg.o2Rate > 0) grossO2Prod += cfg.o2Rate * localActivity;
        else if (cfg.o2Rate < 0) o2BioConsumption += -cfg.o2Rate * localActivity;
        ch4Prod += cfg.ch4Rate * localActivity;
        feBioBuffer += cfg.feBuffer * localActivity;
        let eRate = cfg.energyRate * localActivity * symbMult;
        if (c.type === "aerobe") {
          aerobeCount += 1;
          eRate *= 0.6 + Math.min(1.4, this.o2 / 45);
        } else if (hasAerobic && c.symbioticEnergyBoost && this.o2 > 22) {
          eRate *= 1.2;
        }
        totalEnergyRate += eRate;
      }
      const ironCaptureRatio = this.ironSink / 100 * 0.72 + Math.min(0.22, feBioBuffer * 0.06);
      const o2AbsorbedByIron = grossO2Prod * Math.min(0.92, ironCaptureRatio);
      const freeO2Net = grossO2Prod - o2AbsorbedByIron - o2BioConsumption;
      const ironRustDraw = o2AbsorbedByIron * 0.58;
      this.ironSink = Math.max(0, Math.min(100, this.ironSink + (riftIronGain + feBioBuffer * 0.35 - ironRustDraw) * dt));
      const methaneOxidation = this.o2 / 100 * (this.methane / 100) * 11.5;
      const o2Decay = this.o2 * 0.012;
      this.o2 = Math.max(0, Math.min(100, this.o2 + (freeO2Net - methaneOxidation * 0.24 - o2Decay) * dt));
      const naturalCh4Decay = 0.75 + this.methane / 100 * 0.85;
      this.methane = Math.max(0, Math.min(100, this.methane + (ch4Prod + thawMethaneGain - methaneOxidation - naturalCh4Decay) * dt));
      const targetTemp = -26 + this.methane / 100 * 58 + riftGlobalHeat - this.freezeLevel * 6.5;
      this.temperatureC += (targetTemp - this.temperatureC) * Math.min(1, dt * 0.42);
      this.temperatureC = Math.max(-35, Math.min(38, this.temperatureC));
      if (this.temperatureC < 0) {
        const freezeRate = Math.min(0.14, -this.temperatureC / 24 * 0.085);
        this.freezeLevel = Math.min(1, this.freezeLevel + freezeRate * dt);
        if (!this.snowballWasActive && this.freezeLevel > 0.14) {
          this.snowballWasActive = true;
          if (this.snowballWarningCooldown <= 0) {
            this.snowballWarningCooldown = 18;
            this.emit("sfx", "frost");
            this.pushToast(
              "Snowball Earth Advancing",
              "Methane collapsed! Add Methanogens, pair colonies, or evolve Cryo-Adaptation.",
              "cold",
              5.2
            );
          }
        }
      } else {
        const thawRate = 0.055 + this.temperatureC / 22 * 0.08;
        this.freezeLevel = Math.max(0, this.freezeLevel - thawRate * dt);
        if (this.freezeLevel < 0.06) {
          this.snowballWasActive = false;
        }
      }
      this.stats.peakO2 = Math.max(this.stats.peakO2, this.o2);
      this.stats.lowestTemp = Math.min(this.stats.lowestTemp, this.temperatureC);
      this.energyRate = totalEnergyRate;
      this.energy = Math.min(this.maxEnergy, this.energy + totalEnergyRate * dt);
      for (let i = this.colonies.length - 1; i >= 0; i--) {
        const c = this.colonies[i];
        const cfg = MICROBE_CONFIGS[c.type];
        c.age += dt;
        c.phase += dt * (2.4 * coldSlowdown);
        if (c.pulseFlash > 0) c.pulseFlash = Math.max(0, c.pulseFlash - dt * 2.2);
        let fx = 0;
        let fy = 0;
        for (const other of this.colonies) {
          if (other.id === c.id) continue;
          const dx = c.x - other.x;
          const dy = c.y - other.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1e-3 && dist < 0.075) {
            const push = (0.075 - dist) * 0.14;
            fx += dx / dist * push;
            fy += dy / dist * push;
          }
        }
        for (const l of this.links) {
          if (l.aId === c.id || l.bId === c.id) {
            const partner = colonyById.get(l.aId === c.id ? l.bId : l.aId);
            if (partner) {
              const dx = partner.x - c.x;
              const dy = partner.y - c.y;
              const dist = Math.hypot(dx, dy);
              const ideal = this.getLinkRange() * 0.72;
              if (dist > ideal) {
                fx += dx / dist * (dist - ideal) * 0.09;
                fy += dy / dist * (dist - ideal) * 0.09;
              }
            }
          }
        }
        c.vx = (c.vx + fx * dt) * 0.992;
        c.vy = (c.vy + fy * dt) * 0.992;
        const spd = Math.hypot(c.vx, c.vy);
        if (spd > 0.012) {
          c.vx = c.vx / spd * 0.012;
          c.vy = c.vy / spd * 0.012;
        }
        c.x += c.vx * dt * coldSlowdown;
        c.y += c.vy * dt * coldSlowdown;
        if (c.x < 0.08) {
          c.x = 0.08;
          c.vx = Math.abs(c.vx);
        } else if (c.x > 0.92) {
          c.x = 0.92;
          c.vx = -Math.abs(c.vx);
        }
        if (c.y < 0.15) {
          c.y = 0.15;
          c.vy = Math.abs(c.vy);
        } else if (c.y > 0.84) {
          c.y = 0.84;
          c.vy = -Math.abs(c.vy);
        }
        let o2Damage = 0;
        if (cfg.o2Sensitivity > 0 && this.o2 > 22) {
          let resist = 1;
          if (hasO2Tol) resist *= 0.45;
          if (c.symbioticO2Resist) resist *= 0.45;
          o2Damage = (this.o2 - 22) / 26 * 5.2 * cfg.o2Sensitivity * resist;
        }
        if (c.type === "aerobe" && this.o2 < 12) {
          o2Damage += (12 - this.o2) * 0.35;
        }
        c.stressO2 = Math.min(1, o2Damage / 5.5);
        let coldDamage = 0;
        if (this.freezeLevel > 0.25 && !c.warmedByRift) {
          let coldResist = 1;
          if (hasCryo) coldResist *= 0.48;
          if (c.symbioticColdResist) coldResist *= 0.52;
          if (c.type === "aerobe") coldResist *= 0.72;
          coldDamage = (this.freezeLevel - 0.25) * 6.4 * coldResist;
        }
        c.stressCold = Math.min(1, coldDamage / 4);
        let regen = 0;
        if (o2Damage < 0.8 && coldDamage < 0.8) {
          regen = 1.9 + (c.symbioticEnergyBoost && hasSymbPlus ? 0.9 : 0) + (c.warmedByRift ? 0.8 : 0);
        }
        c.health += (regen - o2Damage - coldDamage) * dt;
        if (c.health > c.maxHealth) c.health = c.maxHealth;
        if (c.health <= 0) {
          this.colonies.splice(i, 1);
          this.links = this.links.filter((l) => l.aId !== c.id && l.bId !== c.id);
          if (this.selectedColonyId === c.id) this.selectedColonyId = null;
          this.stats.coloniesLost += 1;
          this.emit("colonyRemoved", c);
        }
      }
      const aerobicThriving = hasAerobic && aerobeCount >= 3 && this.o2 >= 38 && this.temperatureC >= 0 && this.freezeLevel < 0.35;
      if (aerobicThriving) {
        const rate = 2.6 + Math.min(3.5, (aerobeCount - 2) * 0.85) + (this.o2 >= 48 ? 1.1 : 0);
        this.aerobicProgress = Math.min(100, this.aerobicProgress + rate * dt);
      } else if (this.aerobicProgress > 0 && (aerobeCount === 0 || this.freezeLevel > 0.65)) {
        this.aerobicProgress = Math.max(0, this.aerobicProgress - 1.2 * dt);
      }
      if (this.aerobicProgress >= 100) {
        this.screen = "victory";
        this.emit("sfx", "victory");
        this.emit("stateChanged");
        return;
      }
      if (this.colonies.length === 0) {
        this.screen = "gameover";
        this.lossReason = this.freezeLevel > 0.55 ? "Permanent Snowball Earth froze the Precambrian ocean solid." : "Unchecked Oxygen toxicity wiped out the anaerobic biosphere.";
        this.emit("sfx", "collapse");
        this.emit("stateChanged");
        return;
      }
    }
    getSnapshot() {
      const aerobeCount = this.colonies.filter((c) => c.type === "aerobe").length;
      const score = Math.round(
        this.aerobicProgress * 10 + this.colonies.length * 25 + this.unlockedMutations.size * 120 + this.links.length * 40
      );
      return {
        screen: this.screen,
        paused: this.paused,
        speed: this.speed,
        score,
        lives: this.colonies.length,
        eraMa: Math.round(this.eraMa),
        o2: Math.round(this.o2 * 10) / 10,
        ironSink: Math.round(this.ironSink * 10) / 10,
        methane: Math.round(this.methane * 10) / 10,
        temperatureC: Math.round(this.temperatureC * 10) / 10,
        freezeLevel: Math.round(this.freezeLevel * 1e3) / 1e3,
        aerobicProgress: Math.round(this.aerobicProgress * 10) / 10,
        energy: Math.floor(this.energy),
        maxEnergy: this.maxEnergy,
        energyRate: Math.round(this.energyRate * 10) / 10,
        colonyCount: this.colonies.length,
        aerobeCount,
        linkCount: this.links.length,
        unlockedMutations: Array.from(this.unlockedMutations),
        selectedTool: this.selectedTool,
        selectedColonyId: this.selectedColonyId,
        activeToast: this.activeToast ? { ...this.activeToast } : null,
        snowballActive: this.freezeLevel > 0.14,
        lossReason: this.lossReason,
        stats: { ...this.stats },
        player: {
          energy: Math.floor(this.energy),
          colonies: this.colonies.length,
          aerobes: aerobeCount,
          mutations: this.unlockedMutations.size
        }
      };
    }
  };

  // src/ui.ts
  var TOOL_LIST = [
    {
      id: "cyanobacteria",
      label: "Cyano",
      cost: "15E",
      hotkey: "1",
      accent: "#19e6a8",
      tooltip: "Cyanobacteria (15E): Produces O2 & Energy. Triggers Great Oxidation."
    },
    {
      id: "methanogen",
      label: "Methano",
      cost: "15E",
      hotkey: "2",
      accent: "#d97bff",
      tooltip: "Methanogen (15E): Produces CH4 greenhouse heat. Vulnerable to high O2."
    },
    {
      id: "iron_oxidizer",
      label: "Fe-Sink",
      cost: "20E",
      hotkey: "3",
      accent: "#ff8c42",
      tooltip: "Iron-Oxidizer (20E): Absorbs O2 spikes & reinforces Iron-Ocean sink."
    },
    {
      id: "aerobe",
      label: "Aerobe",
      cost: "25E",
      hotkey: "4",
      accent: "#38d6ff",
      tooltip: "Aerobic Protist (25E): Unlocks via Aerobic Respiration. Thrives on O2 to win!"
    },
    {
      id: "symbiosis",
      label: "Pair",
      cost: "10E",
      hotkey: "5",
      accent: "#6bffea",
      tooltip: "Symbiosis Link (10E): Click or drag between 2 neighbors to share O2/cold resistances."
    },
    {
      id: "nurture",
      label: "Nurture",
      cost: "8E",
      hotkey: "6",
      accent: "#7bffb5",
      tooltip: "Nurture (8E): Restore +38% health to a stressed colony."
    },
    {
      id: "cull",
      label: "Cull",
      cost: "+50%",
      hotkey: "7",
      accent: "#ff6b7a",
      tooltip: "Cull Colony: Remove a colony (or right-click) to reclaim 50% Bio-Energy."
    }
  ];
  var GameUI = class {
    sim;
    audio;
    lastScreen = "";
    lastToastId = -1;
    lastSyncMs = 0;
    // Cached DOM refs
    rootEl;
    hudEl;
    titleOverlay;
    endOverlay;
    toastEl;
    inspectorEl;
    tooltipBar;
    o2Val;
    o2Bar;
    feVal;
    feBar;
    ch4Val;
    ch4Bar;
    progVal;
    progBar;
    energyVal;
    eraVal;
    pauseBtn;
    speedBtn;
    muteBtn;
    toolButtons = /* @__PURE__ */ new Map();
    mutationButtons = /* @__PURE__ */ new Map();
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.buildDom();
    }
    buildDom() {
      const root = document.getElementById("ui-root");
      if (!root) throw new Error("#ui-root missing in index.html");
      this.rootEl = root;
      this.rootEl.innerHTML = "";
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.hudEl = document.createElement("div");
      this.hudEl.className = "hud-layer hidden";
      this.hudEl.innerHTML = `
      <header class="hud-top">
        <div class="hud-gauges">
          <div class="gauge" title="Dissolved Oxygen (Target 42%+ with Aerobes to win)">
            <div class="gauge-head"><span class="g-lbl">O\u2082</span><span class="g-val" id="g-o2-val">4%</span></div>
            <div class="gauge-track"><div class="gauge-fill fill-o2" id="g-o2-bar"></div></div>
          </div>
          <div class="gauge" title="Iron-Ocean Oxygen Sink (Absorbs O2 until saturated; Tectonic Rifts replenish Fe)">
            <div class="gauge-head"><span class="g-lbl">Fe Sink</span><span class="g-val" id="g-fe-val">86%</span></div>
            <div class="gauge-track"><div class="gauge-fill fill-fe" id="g-fe-bar"></div></div>
          </div>
          <div class="gauge" title="Methane Greenhouse & Global Temperature (Below 0\xB0C triggers Snowball Earth)">
            <div class="gauge-head"><span class="g-lbl">CH\u2084 / Temp</span><span class="g-val" id="g-ch4-val">+22\xB0C</span></div>
            <div class="gauge-track"><div class="gauge-fill fill-ch4" id="g-ch4-bar"></div></div>
          </div>
          <div class="gauge gauge-win" title="Aerobic Biosphere Stability (Requires Aerobic Respiration + 3 Aerobes + 38% O2 + Temp \u2265 0\xB0C)">
            <div class="gauge-head"><span class="g-lbl">Aerobic Era</span><span class="g-val" id="g-prog-val">0%</span></div>
            <div class="gauge-track"><div class="gauge-fill fill-prog" id="g-prog-bar"></div></div>
          </div>
        </div>
        <div class="hud-meta">
          <div class="meta-pill energy-pill" title="Bio-Energy generated by colonies">
            <span class="pill-k">ENERGY</span>
            <span class="pill-v" id="hud-energy">60</span>
          </div>
          <div class="meta-pill era-pill" title="Precambrian Geological Timeline">
            <span class="pill-v" id="hud-era">2450 Ma</span>
          </div>
          <div class="hud-controls">
            <button class="ctrl-btn" id="btn-pause" title="Pause / Resume (Space)">\u275A\u275A</button>
            <button class="ctrl-btn" id="btn-speed" title="Toggle 1x / 2x Speed (F)">1\xD7</button>
            <button class="ctrl-btn" id="btn-mute" title="Mute / Unmute Audio (M)" aria-label="Toggle Mute">ON</button>
          </div>
        </div>
      </header>

      <div class="toast-slot">
        <div class="event-toast hidden" id="event-toast"></div>
      </div>

      <aside class="inspector-card hidden" id="colony-inspector"></aside>

      <footer class="hud-bottom">
        <div class="tooltip-strip" id="tooltip-strip">${isTouch ? "Tap ocean to place colony \u2022 Drag between 2 neighbors to form Symbiosis" : "Click ocean to place colony \u2022 Drag between 2 neighbors to pair \u2022 Right-click to cull"}</div>
        <div class="dock-row">
          <div class="tool-group" id="tool-group"></div>
          <div class="dock-divider"></div>
          <div class="mutation-group" id="mutation-group"></div>
        </div>
      </footer>
    `;
      this.rootEl.appendChild(this.hudEl);
      this.o2Val = this.hudEl.querySelector("#g-o2-val");
      this.o2Bar = this.hudEl.querySelector("#g-o2-bar");
      this.feVal = this.hudEl.querySelector("#g-fe-val");
      this.feBar = this.hudEl.querySelector("#g-fe-bar");
      this.ch4Val = this.hudEl.querySelector("#g-ch4-val");
      this.ch4Bar = this.hudEl.querySelector("#g-ch4-bar");
      this.progVal = this.hudEl.querySelector("#g-prog-val");
      this.progBar = this.hudEl.querySelector("#g-prog-bar");
      this.energyVal = this.hudEl.querySelector("#hud-energy");
      this.eraVal = this.hudEl.querySelector("#hud-era");
      this.pauseBtn = this.hudEl.querySelector("#btn-pause");
      this.speedBtn = this.hudEl.querySelector("#btn-speed");
      this.muteBtn = this.hudEl.querySelector("#btn-mute");
      this.toastEl = this.hudEl.querySelector("#event-toast");
      this.inspectorEl = this.hudEl.querySelector("#colony-inspector");
      this.tooltipBar = this.hudEl.querySelector("#tooltip-strip");
      this.pauseBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.sim.paused = !this.sim.paused;
        this.sync(true);
      });
      this.speedBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.sim.speed = this.sim.speed === 1 ? 2 : 1;
        this.sync(true);
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.sync(true);
      });
      const toolGroup = this.hudEl.querySelector("#tool-group");
      for (const t of TOOL_LIST) {
        const btn = document.createElement("button");
        btn.className = "dock-btn tool-btn";
        btn.style.setProperty("--accent", t.accent);
        btn.title = t.tooltip;
        btn.innerHTML = `
        <span class="btn-dot"></span>
        <span class="btn-main">${t.label}</span>
        <span class="btn-sub">${t.cost}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("click");
          this.sim.selectedTool = t.id;
          this.tooltipBar.textContent = t.tooltip;
          this.sync(true);
        });
        btn.addEventListener("mouseenter", () => {
          this.tooltipBar.textContent = t.tooltip;
        });
        toolGroup.appendChild(btn);
        this.toolButtons.set(t.id, btn);
      }
      const mutGroup = this.hudEl.querySelector("#mutation-group");
      for (const m of MUTATION_CONFIGS) {
        const btn = document.createElement("button");
        btn.className = "dock-btn mut-btn";
        btn.title = `${m.name} (${m.cost}E): ${m.description}`;
        btn.innerHTML = `
        <span class="btn-tag">DNA</span>
        <span class="btn-main">${m.shortName}</span>
        <span class="btn-sub">${m.cost}E</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.sim.buyMutation(m.id);
          this.sync(true);
        });
        btn.addEventListener("mouseenter", () => {
          this.tooltipBar.textContent = `${m.name} (${m.cost}E): ${m.description}`;
        });
        mutGroup.appendChild(btn);
        this.mutationButtons.set(m.id, btn);
      }
      this.titleOverlay = document.createElement("div");
      this.titleOverlay.className = "modal-overlay title-overlay";
      this.titleOverlay.innerHTML = `
      <div class="modal-card title-card">
        <div class="era-eyebrow">PRECAMBRIAN BIOSPHERE SIM \u2022 2,450 MA</div>
        <h1 class="game-title">DAWN OF OXYGEN</h1>
        <p class="game-lead">
          Guide Earth's ancient ocean through the Great Oxidation Event. Balance dissolved Iron sinks, Methane warmth, and symbiotic microbes until Aerobic Respiration thrives.
        </p>
        <div class="legend-pills">
          <span class="l-pill"><i style="background:#19e6a8"></i>Cyano: O\u2082</span>
          <span class="l-pill"><i style="background:#d97bff"></i>Methano: CH\u2084 Heat</span>
          <span class="l-pill"><i style="background:#ff8c42"></i>Fe-Sink: Buffer</span>
          <span class="l-pill"><i style="background:#38d6ff"></i>Aerobe: Victory</span>
        </div>
        <button class="primary-cta" id="btn-start-game">BEGIN OXIDATION</button>
      </div>
    `;
      this.rootEl.appendChild(this.titleOverlay);
      const startBtn = this.titleOverlay.querySelector("#btn-start-game");
      startBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("mutate");
        this.sim.reset(true);
        this.sync(true);
      });
      this.endOverlay = document.createElement("div");
      this.endOverlay.className = "modal-overlay end-overlay hidden";
      this.endOverlay.innerHTML = `
      <div class="modal-card end-card">
        <div class="era-eyebrow" id="end-eyebrow">BIOSPHERE REPORT</div>
        <h2 class="end-title" id="end-title">DAWN OF COMPLEX LIFE</h2>
        <p class="game-lead" id="end-desc"></p>
        <div class="stats-grid" id="end-stats"></div>
        <button class="primary-cta" id="btn-restart-game">PLAY AGAIN</button>
      </div>
    `;
      this.rootEl.appendChild(this.endOverlay);
      const restartBtn = this.endOverlay.querySelector("#btn-restart-game");
      restartBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.sim.reset(true);
        this.sync(true);
      });
      this.sync(true);
    }
    sync(force = false) {
      const now = performance.now();
      if (!force && now - this.lastSyncMs < 80) return;
      this.lastSyncMs = now;
      const snap = this.sim.getSnapshot();
      if (snap.screen !== this.lastScreen || force) {
        this.lastScreen = snap.screen;
        this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
        this.hudEl.classList.toggle("hidden", snap.screen !== "playing");
        const isEnd = snap.screen === "victory" || snap.screen === "gameover";
        this.endOverlay.classList.toggle("hidden", !isEnd);
        if (isEnd) {
          this.renderEndScreen(snap);
        }
      }
      if (snap.screen !== "playing") return;
      this.o2Val.textContent = `${Math.round(snap.o2)}%`;
      this.o2Bar.style.width = `${Math.min(100, snap.o2)}%`;
      this.feVal.textContent = `${Math.round(snap.ironSink)}%`;
      this.feBar.style.width = `${Math.min(100, snap.ironSink)}%`;
      const tempSign = snap.temperatureC >= 0 ? "+" : "";
      this.ch4Val.textContent = `${tempSign}${Math.round(snap.temperatureC)}\xB0C`;
      this.ch4Val.classList.toggle("cold-alert", snap.temperatureC < 0);
      this.ch4Bar.style.width = `${Math.min(100, snap.methane)}%`;
      this.progVal.textContent = `${Math.round(snap.aerobicProgress)}%`;
      this.progBar.style.width = `${Math.min(100, snap.aerobicProgress)}%`;
      this.energyVal.textContent = `${snap.energy} (+${snap.energyRate.toFixed(1)}/s)`;
      this.eraVal.textContent = `${snap.eraMa} Ma`;
      this.pauseBtn.textContent = snap.paused ? "\u25B6" : "\u275A\u275A";
      this.pauseBtn.classList.toggle("active", snap.paused);
      this.speedBtn.textContent = `${snap.speed}\xD7`;
      this.speedBtn.classList.toggle("active", snap.speed === 2);
      this.muteBtn.textContent = this.audio.isMuted() ? "MUTE" : "SFX";
      this.muteBtn.classList.toggle("active", this.audio.isMuted());
      if (snap.activeToast) {
        if (snap.activeToast.id !== this.lastToastId) {
          this.lastToastId = snap.activeToast.id;
          this.toastEl.className = `event-toast tone-${snap.activeToast.tone}`;
          this.toastEl.innerHTML = `<strong>${snap.activeToast.title}</strong><span>${snap.activeToast.detail}</span>`;
        }
        this.toastEl.classList.remove("hidden");
      } else {
        this.toastEl.classList.add("hidden");
      }
      const hasAerobic = snap.unlockedMutations.includes("aerobic_respiration");
      for (const [id, btn] of this.toolButtons.entries()) {
        const selected = snap.selectedTool === id;
        const locked = id === "aerobe" && !hasAerobic;
        let affordable = true;
        if (id === "cyanobacteria" || id === "methanogen" || id === "iron_oxidizer" || id === "aerobe") {
          affordable = snap.energy >= MICROBE_CONFIGS[id].cost;
        } else if (id === "symbiosis") {
          affordable = snap.energy >= 10;
        } else if (id === "nurture") {
          affordable = snap.energy >= 8;
        }
        btn.classList.toggle("selected", selected);
        btn.classList.toggle("locked", locked);
        btn.classList.toggle("unaffordable", !locked && !affordable);
        btn.disabled = locked;
      }
      for (const m of MUTATION_CONFIGS) {
        const btn = this.mutationButtons.get(m.id);
        if (!btn) continue;
        const owned = snap.unlockedMutations.includes(m.id);
        const o2Locked = m.minO2 !== void 0 && snap.o2 < m.minO2;
        const canBuy = !owned && !o2Locked && snap.energy >= m.cost;
        btn.classList.toggle("owned", owned);
        btn.classList.toggle("ready", canBuy);
        btn.classList.toggle("locked", !owned && o2Locked);
        const sub = btn.querySelector(".btn-sub");
        if (sub) {
          sub.textContent = owned ? "\u2713" : o2Locked ? `${m.minO2}%O\u2082` : `${m.cost}E`;
        }
      }
      this.renderInspector(snap);
    }
    renderInspector(snap) {
      const col = snap.selectedColonyId !== null ? this.sim.colonies.find((c) => c.id === snap.selectedColonyId) : null;
      if (!col) {
        this.inspectorEl.classList.add("hidden");
        return;
      }
      const cfg = MICROBE_CONFIGS[col.type];
      const linkCount = this.sim.getLinksForColony(col.id).length;
      const tags = [];
      if (col.symbioticO2Resist) tags.push("O\u2082 Shield");
      if (col.symbioticColdResist) tags.push("Warm Bond");
      if (col.warmedByRift) tags.push("Rift Heat");
      if (col.stressO2 > 0.2) tags.push("O\u2082 Toxic!");
      if (col.stressCold > 0.2) tags.push("Freezing!");
      this.inspectorEl.classList.remove("hidden");
      this.inspectorEl.innerHTML = `
      <div class="insp-head">
        <span class="insp-dot" style="background:${cfg.hex}"></span>
        <span class="insp-name">${cfg.name}</span>
        <span class="insp-hp">${Math.round(col.health)}%</span>
      </div>
      <div class="insp-tags">
        <span>Links: ${linkCount}/${this.sim.getMaxLinksPerColony()}</span>
        ${tags.map((t) => `<span class="insp-tag">${t}</span>`).join("")}
      </div>
      <div class="insp-actions">
        <button class="insp-btn" id="insp-nurture">Nurture (8E)</button>
        <button class="insp-btn danger" id="insp-cull">Cull</button>
      </div>
    `;
      this.inspectorEl.querySelector("#insp-nurture")?.addEventListener("click", () => {
        this.sim.nurtureColony(col.id);
        this.sync(true);
      });
      this.inspectorEl.querySelector("#insp-cull")?.addEventListener("click", () => {
        this.sim.cullColony(col.id);
        this.sync(true);
      });
    }
    renderEndScreen(snap) {
      const eyebrow = this.endOverlay.querySelector("#end-eyebrow");
      const title = this.endOverlay.querySelector("#end-title");
      const desc = this.endOverlay.querySelector("#end-desc");
      const stats = this.endOverlay.querySelector("#end-stats");
      if (snap.screen === "victory") {
        eyebrow.textContent = `PROTEROZOIC DAWN \u2022 ${snap.eraMa} MA`;
        title.textContent = "AEROBIC BIOSPHERE THRIVES";
        desc.textContent = "You guided life across the Great Oxidation Event. Oxygenated blue oceans now power complex aerobic metabolism across the planet.";
      } else {
        eyebrow.textContent = `EXTINCTION EVENT \u2022 ${snap.eraMa} MA`;
        title.textContent = "BIOSPHERE COLLAPSE";
        desc.textContent = snap.lossReason || "The Precambrian biosphere succumbed to chemical upheaval.";
      }
      stats.innerHTML = `
      <div class="stat-box"><span>Peak O\u2082</span><strong>${Math.round(snap.stats.peakO2)}%</strong></div>
      <div class="stat-box"><span>Lowest Temp</span><strong>${Math.round(snap.stats.lowestTemp)}\xB0C</strong></div>
      <div class="stat-box"><span>Symbioses</span><strong>${snap.stats.linksFormed}</strong></div>
      <div class="stat-box"><span>Mutations</span><strong>${snap.unlockedMutations.length}/4</strong></div>
    `;
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const sim = new BiosphereSim();
    const audio = new AudioController();
    void audio.preload();
    const ui = new GameUI(sim, audio);
    sim.on("sfx", (name) => {
      audio.play(name);
    });
    sim.on("stateChanged", () => {
      ui.sync(true);
    });
    const container = document.getElementById("game-container");
    if (!container) throw new Error("#game-container missing");
    const scene = new OceanScene();
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#281209",
      antialias: true,
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    phaserGame.scene.start("OceanScene", {
      sim,
      onUiSync: () => ui.sync(false)
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      sim.paused = true;
      ui.sync(true);
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing") {
        if (sim.screen === "title" && (e.code === "Enter" || e.code === "Space")) {
          audio.unlockAndStartBgm();
          audio.play("mutate");
          sim.reset(true);
          ui.sync(true);
        }
        return;
      }
      const keyToolMap = {
        Digit1: "cyanobacteria",
        Digit2: "methanogen",
        Digit3: "iron_oxidizer",
        Digit4: "aerobe",
        Digit5: "symbiosis",
        Digit6: "nurture",
        Digit7: "cull"
      };
      if (keyToolMap[e.code]) {
        const t = keyToolMap[e.code];
        if (t !== "aerobe" || sim.unlockedMutations.has("aerobic_respiration")) {
          sim.selectedTool = t;
          audio.play("click");
          ui.sync(true);
        }
      } else if (e.code === "Space") {
        e.preventDefault();
        sim.paused = !sim.paused;
        audio.play("click");
        ui.sync(true);
      } else if (e.code === "KeyF") {
        sim.speed = sim.speed === 1 ? 2 : 1;
        audio.play("click");
        ui.sync(true);
      } else if (e.code === "KeyM") {
        audio.toggleMute();
        ui.sync(true);
      }
    });
    const handle = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        ui.sync(true);
      },
      pause() {
        sim.paused = true;
        ui.sync(true);
      },
      resume() {
        sim.paused = false;
        ui.sync(true);
      },
      start() {
        sim.reset(true);
        ui.sync(true);
      },
      restart() {
        sim.reset(true);
        ui.sync(true);
      },
      selectTool(tool) {
        sim.selectedTool = tool;
        ui.sync(true);
      },
      placeColony(type, nx, ny) {
        const ok = sim.placeColony(type, nx, ny);
        ui.sync(true);
        return ok;
      },
      buyMutation(id) {
        const ok = sim.buyMutation(id);
        ui.sync(true);
        return ok;
      },
      setSpeed(speed) {
        sim.speed = speed;
        ui.sync(true);
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZUb3VXai9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvdHlwZXMudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgT2NlYW5TY2VuZSB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHsgQmlvc3BoZXJlU2ltIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIE1pY3JvYmVUeXBlLCBNdXRhdGlvbklkLCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgQmlvc3BoZXJlU2ltKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvQ29udHJvbGxlcigpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCB1aSA9IG5ldyBHYW1lVUkoc2ltLCBhdWRpbyk7XG5cbiAgc2ltLm9uKCdzZngnLCAobmFtZSkgPT4ge1xuICAgIGF1ZGlvLnBsYXkobmFtZSk7XG4gIH0pO1xuICBzaW0ub24oJ3N0YXRlQ2hhbmdlZCcsICgpID0+IHtcbiAgICB1aS5zeW5jKHRydWUpO1xuICB9KTtcblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKTtcbiAgaWYgKCFjb250YWluZXIpIHRocm93IG5ldyBFcnJvcignI2dhbWUtY29udGFpbmVyIG1pc3NpbmcnKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBPY2VhblNjZW5lKCk7XG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMjgxMjA5JyxcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgcGhhc2VyR2FtZS5zY2VuZS5zdGFydCgnT2NlYW5TY2VuZScsIHtcbiAgICBzaW0sXG4gICAgb25VaVN5bmM6ICgpID0+IHVpLnN5bmMoZmFsc2UpLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB1aS5zeW5jKHRydWUpO1xuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnU3BhY2UnKSkge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBhdWRpby5wbGF5KCdtdXRhdGUnKTtcbiAgICAgICAgc2ltLnJlc2V0KHRydWUpO1xuICAgICAgICB1aS5zeW5jKHRydWUpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGtleVRvb2xNYXA6IFJlY29yZDxzdHJpbmcsIFRvb2xJZD4gPSB7XG4gICAgICBEaWdpdDE6ICdjeWFub2JhY3RlcmlhJyxcbiAgICAgIERpZ2l0MjogJ21ldGhhbm9nZW4nLFxuICAgICAgRGlnaXQzOiAnaXJvbl9veGlkaXplcicsXG4gICAgICBEaWdpdDQ6ICdhZXJvYmUnLFxuICAgICAgRGlnaXQ1OiAnc3ltYmlvc2lzJyxcbiAgICAgIERpZ2l0NjogJ251cnR1cmUnLFxuICAgICAgRGlnaXQ3OiAnY3VsbCcsXG4gICAgfTtcblxuICAgIGlmIChrZXlUb29sTWFwW2UuY29kZV0pIHtcbiAgICAgIGNvbnN0IHQgPSBrZXlUb29sTWFwW2UuY29kZV07XG4gICAgICBpZiAodCAhPT0gJ2Flcm9iZScgfHwgc2ltLnVubG9ja2VkTXV0YXRpb25zLmhhcygnYWVyb2JpY19yZXNwaXJhdGlvbicpKSB7XG4gICAgICAgIHNpbS5zZWxlY3RlZFRvb2wgPSB0O1xuICAgICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB1aS5zeW5jKHRydWUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0ucGF1c2VkID0gIXNpbS5wYXVzZWQ7XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdWkuc3luYyh0cnVlKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleUYnKSB7XG4gICAgICBzaW0uc3BlZWQgPSBzaW0uc3BlZWQgPT09IDEgPyAyIDogMTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB1aS5zeW5jKHRydWUpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5TScpIHtcbiAgICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHVpLnN5bmModHJ1ZSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBEZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICB1aS5zeW5jKHRydWUpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHVpLnN5bmModHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB1aS5zeW5jKHRydWUpO1xuICAgIH0sXG4gICAgc3RhcnQoKSB7XG4gICAgICBzaW0ucmVzZXQodHJ1ZSk7XG4gICAgICB1aS5zeW5jKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIHNpbS5yZXNldCh0cnVlKTtcbiAgICAgIHVpLnN5bmModHJ1ZSk7XG4gICAgfSxcbiAgICBzZWxlY3RUb29sKHRvb2w6IFRvb2xJZCkge1xuICAgICAgc2ltLnNlbGVjdGVkVG9vbCA9IHRvb2w7XG4gICAgICB1aS5zeW5jKHRydWUpO1xuICAgIH0sXG4gICAgcGxhY2VDb2xvbnkodHlwZTogTWljcm9iZVR5cGUsIG54OiBudW1iZXIsIG55OiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IG9rID0gc2ltLnBsYWNlQ29sb255KHR5cGUsIG54LCBueSk7XG4gICAgICB1aS5zeW5jKHRydWUpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgYnV5TXV0YXRpb24oaWQ6IE11dGF0aW9uSWQpIHtcbiAgICAgIGNvbnN0IG9rID0gc2ltLmJ1eU11dGF0aW9uKGlkKTtcbiAgICAgIHVpLnN5bmModHJ1ZSk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfSxcbiAgICBzZXRTcGVlZChzcGVlZDogMSB8IDIpIHtcbiAgICAgIHNpbS5zcGVlZCA9IHNwZWVkO1xuICAgICAgdWkuc3luYyh0cnVlKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3BsYWNlJ1xuICB8ICdjdWxsJ1xuICB8ICdtdXRhdGUnXG4gIHwgJ3N5bWJpb3NpcydcbiAgfCAncmlmdCdcbiAgfCAndGhhdydcbiAgfCAnZnJvc3QnXG4gIHwgJ2NsaWNrJ1xuICB8ICd2aWN0b3J5J1xuICB8ICdjb2xsYXBzZSc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAgcGxhY2U6ICdhc3NldHMvYXVkaW8vcGxhY2VfbWljcm9iZS53YXYnLFxuICBjdWxsOiAnYXNzZXRzL2F1ZGlvL2N1bGxfbWljcm9iZS53YXYnLFxuICBtdXRhdGU6ICdhc3NldHMvYXVkaW8vbXV0YXRlLndhdicsXG4gIHN5bWJpb3NpczogJ2Fzc2V0cy9hdWRpby9zeW1iaW9zaXMud2F2JyxcbiAgcmlmdDogJ2Fzc2V0cy9hdWRpby9yaWZ0X29wZW4ud2F2JyxcbiAgdGhhdzogJ2Fzc2V0cy9hdWRpby9tZXRoYW5lX3RoYXcud2F2JyxcbiAgZnJvc3Q6ICdhc3NldHMvYXVkaW8vZnJvc3Rfd2Fybi53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3ZpY3Rvcnkud2F2JyxcbiAgY29sbGFwc2U6ICdhc3NldHMvYXVkaW8vY29sbGFwc2Uud2F2Jyxcbn07XG5cbmNvbnN0IEJHTV9LRVkgPSAnYmdtJztcbmNvbnN0IEJHTV9QQVRIID0gJ2Fzc2V0cy9hdWRpby9kZWVwX3RpbWVfYmdtLm1wMyc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdkYXduX29mX294eWdlbl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgW0JHTV9LRVldOiBCR01fUEFUSCxcbiAgICAgICAgLi4uU0ZYX1BBVEhTLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gbG9hZCBmYWlsdXJlcyBpbiBoZWFkbGVzcy9vZmZsaW5lIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKEJHTV9LRVksIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNjUsXG4gICAgICByYXRlOiBvcHRzPy5yYXRlID8/IDEsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA1LFxuICAgIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCaW9zcGhlcmVTaW0gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgQ29sb255LCBNSUNST0JFX0NPTkZJR1MsIE1pY3JvYmVUeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBBbWJpZW50TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGtpbmQ6ICdvMicgfCAnZmUnIHwgJ2NoNCcgfCAnaWNlJztcbn1cblxuaW50ZXJmYWNlIEJ1cnN0UmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmZ1bmN0aW9uIGxlcnAoYTogbnVtYmVyLCBiOiBudW1iZXIsIHQ6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBhICsgKGIgLSBhKSAqIHQ7XG59XG5cbmZ1bmN0aW9uIGxlcnBDb2xvcihjMTogbnVtYmVyLCBjMjogbnVtYmVyLCB0OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpO1xuICBjb25zdCByMSA9IChjMSA+PiAxNikgJiAweGZmO1xuICBjb25zdCBnMSA9IChjMSA+PiA4KSAmIDB4ZmY7XG4gIGNvbnN0IGIxID0gYzEgJiAweGZmO1xuICBjb25zdCByMiA9IChjMiA+PiAxNikgJiAweGZmO1xuICBjb25zdCBnMiA9IChjMiA+PiA4KSAmIDB4ZmY7XG4gIGNvbnN0IGIyID0gYzIgJiAweGZmO1xuICBjb25zdCByID0gTWF0aC5yb3VuZChsZXJwKHIxLCByMiwgY2xhbXBlZCkpO1xuICBjb25zdCBnID0gTWF0aC5yb3VuZChsZXJwKGcxLCBnMiwgY2xhbXBlZCkpO1xuICBjb25zdCBiID0gTWF0aC5yb3VuZChsZXJwKGIxLCBiMiwgY2xhbXBlZCkpO1xuICByZXR1cm4gKHIgPDwgMTYpIHwgKGcgPDwgOCkgfCBiO1xufVxuXG5leHBvcnQgY2xhc3MgT2NlYW5TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogQmlvc3BoZXJlU2ltO1xuICBwcml2YXRlIG9uVWlTeW5jPzogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGJnR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdvcmxkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZyb3N0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgbW90ZXM6IEFtYmllbnRNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBidXJzdHM6IEJ1cnN0UmluZ1tdID0gW107XG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuXG4gIC8vIFBvaW50ZXIgJiBkcmFnLXRvLXBhaXIgc3RhdGVcbiAgcHJpdmF0ZSBwb2ludGVyU2NyZWVuID0geyB4OiAtMTAwMCwgeTogLTEwMDAsIGluc2lkZTogZmFsc2UgfTtcbiAgcHJpdmF0ZSBkcmFnU291cmNlSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxpbmtGaXJzdElkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blBvcyA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGlzRHJhZ2dpbmdMaW5rID0gZmFsc2U7XG5cbiAgLy8gUGxheWZpZWxkIHNjcmVlbiByZWN0IChpbnNpZGUgSFVEIHNhZmUgYXJlYSlcbiAgcHJpdmF0ZSBmaWVsZCA9IHsgeDogMCwgeTogNjQsIHc6IDEyODAsIGg6IDU2MCB9O1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uQ29sb255UmVtb3ZlZEJvdW5kPzogKGNvbDogQ29sb255KSA9PiB2b2lkO1xuICBwcml2YXRlIG9uRXZlbnRTcGF3bmVkQm91bmQ/OiAoZXY6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGtpbmQ6IHN0cmluZyB9KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnT2NlYW5TY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE/OiB7IHNpbT86IEJpb3NwaGVyZVNpbTsgb25VaVN5bmM/OiAoKSA9PiB2b2lkIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uc2ltKSB0aGlzLnNpbSA9IGRhdGEuc2ltO1xuICAgIGlmIChkYXRhPy5vblVpU3luYykgdGhpcy5vblVpU3luYyA9IGRhdGEub25VaVN5bmM7XG4gICAgdGhpcy5kcmFnU291cmNlSWQgPSBudWxsO1xuICAgIHRoaXMubGlua0ZpcnN0SWQgPSBudWxsO1xuICAgIHRoaXMuaXNEcmFnZ2luZ0xpbmsgPSBmYWxzZTtcbiAgICB0aGlzLmJ1cnN0cyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDApO1xuICAgIHRoaXMud29ybGRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5mcm9zdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgdGhpcy5pbml0TW90ZXMoKTtcbiAgICB0aGlzLnVwZGF0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMub25Db2xvbnlSZW1vdmVkQm91bmQgPSAoY29sOiBDb2xvbnkpID0+IHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLm5vcm1Ub1NjcmVlbihjb2wueCwgY29sLnkpO1xuICAgICAgdGhpcy5idXJzdHMucHVzaCh7XG4gICAgICAgIHg6IHAueCxcbiAgICAgICAgeTogcC55LFxuICAgICAgICByYWRpdXM6IDEwLFxuICAgICAgICBtYXhSYWRpdXM6IDU2LFxuICAgICAgICBjb2xvcjogTUlDUk9CRV9DT05GSUdTW2NvbC50eXBlXS5jb2xvcixcbiAgICAgICAgYWxwaGE6IDAuODUsXG4gICAgICB9KTtcbiAgICB9O1xuICAgIHRoaXMub25FdmVudFNwYXduZWRCb3VuZCA9IChldjogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsga2luZDogc3RyaW5nIH0pID0+IHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLm5vcm1Ub1NjcmVlbihldi54LCBldi55KTtcbiAgICAgIHRoaXMuYnVyc3RzLnB1c2goe1xuICAgICAgICB4OiBwLngsXG4gICAgICAgIHk6IHAueSxcbiAgICAgICAgcmFkaXVzOiAxNCxcbiAgICAgICAgbWF4UmFkaXVzOiAxMTAsXG4gICAgICAgIGNvbG9yOiBldi5raW5kID09PSAndGVjdG9uaWNfcmlmdCcgPyAweGZmN2IyOSA6IDB4ZTA3YmZmLFxuICAgICAgICBhbHBoYTogMC45LFxuICAgICAgfSk7XG4gICAgfTtcbiAgICB0aGlzLnNpbS5vbignY29sb255UmVtb3ZlZCcsIHRoaXMub25Db2xvbnlSZW1vdmVkQm91bmQpO1xuICAgIHRoaXMuc2ltLm9uKCdldmVudFNwYXduZWQnLCB0aGlzLm9uRXZlbnRTcGF3bmVkQm91bmQpO1xuXG4gICAgdGhpcy5zZXR1cElucHV0KCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgaWYgKHRoaXMub25Db2xvbnlSZW1vdmVkQm91bmQpIHRoaXMuc2ltLm9mZignY29sb255UmVtb3ZlZCcsIHRoaXMub25Db2xvbnlSZW1vdmVkQm91bmQpO1xuICAgICAgaWYgKHRoaXMub25FdmVudFNwYXduZWRCb3VuZCkgdGhpcy5zaW0ub2ZmKCdldmVudFNwYXduZWQnLCB0aGlzLm9uRXZlbnRTcGF3bmVkQm91bmQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0TW90ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIGNvbnN0IGtpbmRzOiBBbWJpZW50TW90ZVsna2luZCddW10gPSBbJ2ZlJywgJ28yJywgJ2NoNCcsICdpY2UnXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDc2OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAxMixcbiAgICAgICAgdnk6IC0wLjAwOCAtIE1hdGgucmFuZG9tKCkgKiAwLjAxNixcbiAgICAgICAgc2l6ZTogMS41ICsgTWF0aC5yYW5kb20oKSAqIDIuOCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAga2luZDoga2luZHNbaSAlIGtpbmRzLmxlbmd0aF0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA2NDA7XG4gICAgY29uc3QgdG9wTWFyZ2luID0gY29tcGFjdCA/IDUyIDogNzA7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luID0gY29tcGFjdCA/IDc0IDogOTI7XG4gICAgdGhpcy5maWVsZCA9IHtcbiAgICAgIHg6IDAsXG4gICAgICB5OiB0b3BNYXJnaW4sXG4gICAgICB3OiBNYXRoLm1heCgyMDAsIHcpLFxuICAgICAgaDogTWF0aC5tYXgoMTgwLCBoIC0gdG9wTWFyZ2luIC0gYm90dG9tTWFyZ2luKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBub3JtVG9TY3JlZW4obng6IG51bWJlciwgbnk6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMuZmllbGQueCArIG54ICogdGhpcy5maWVsZC53LFxuICAgICAgeTogdGhpcy5maWVsZC55ICsgbnkgKiB0aGlzLmZpZWxkLmgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9Ob3JtKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiB7IG54OiBudW1iZXI7IG55OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG54OiAoc3ggLSB0aGlzLmZpZWxkLngpIC8gdGhpcy5maWVsZC53LFxuICAgICAgbnk6IChzeSAtIHRoaXMuZmllbGQueSkgLyB0aGlzLmZpZWxkLmgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm1vdXNlPy5kaXNhYmxlQ29udGV4dE1lbnUoKTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJTY3JlZW4gPSB7IHg6IHAueCwgeTogcC55LCBpbnNpZGU6IHRydWUgfTtcbiAgICAgIGlmICh0aGlzLmRyYWdTb3VyY2VJZCAhPT0gbnVsbCAmJiBwLmlzRG93bikge1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChwLnggLSB0aGlzLnBvaW50ZXJEb3duUG9zLngsIHAueSAtIHRoaXMucG9pbnRlckRvd25Qb3MueSkgPiAxNCkge1xuICAgICAgICAgIHRoaXMuaXNEcmFnZ2luZ0xpbmsgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyU2NyZWVuLmluc2lkZSA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5wb2ludGVyRG93blBvcyA9IHsgeDogcC54LCB5OiBwLnkgfTtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0xpbmsgPSBmYWxzZTtcbiAgICAgIGNvbnN0IHsgbngsIG55IH0gPSB0aGlzLnNjcmVlblRvTm9ybShwLngsIHAueSk7XG4gICAgICBpZiAobnkgPCAwLjAyIHx8IG55ID4gMC45OCkgcmV0dXJuO1xuXG4gICAgICAvLyBSaWdodC1jbGljayBxdWljayBjdWxsXG4gICAgICBpZiAocC5yaWdodEJ1dHRvbkRvd24oKSkge1xuICAgICAgICBjb25zdCBoaXQgPSB0aGlzLnNpbS5maW5kQ29sb255QXQobngsIG55LCAwLjA0NSk7XG4gICAgICAgIGlmIChoaXQpIHtcbiAgICAgICAgICB0aGlzLnNpbS5jdWxsQ29sb255KGhpdC5pZCk7XG4gICAgICAgICAgdGhpcy5vblVpU3luYz8uKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnNpbS5maW5kQ29sb255QXQobngsIG55LCAwLjA0NSk7XG4gICAgICBpZiAoaGl0KSB7XG4gICAgICAgIHRoaXMuZHJhZ1NvdXJjZUlkID0gaGl0LmlkO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kcmFnU291cmNlSWQgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChwLnJpZ2h0QnV0dG9uUmVsZWFzZWQoKSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCB7IG54LCBueSB9ID0gdGhpcy5zY3JlZW5Ub05vcm0ocC54LCBwLnkpO1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5zaW0uZmluZENvbG9ueUF0KG54LCBueSwgMC4wNDgpO1xuXG4gICAgICAvLyBEcmFnLXRvLXBhaXIgYmV0d2VlbiB0d28gY29sb25pZXMgd29ya3MgcmVnYXJkbGVzcyBvZiBzZWxlY3RlZCB0b29sIVxuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZ0xpbmsgJiYgdGhpcy5kcmFnU291cmNlSWQgIT09IG51bGwpIHtcbiAgICAgICAgaWYgKGhpdCAmJiBoaXQuaWQgIT09IHRoaXMuZHJhZ1NvdXJjZUlkKSB7XG4gICAgICAgICAgY29uc3Qgb2sgPSB0aGlzLnNpbS5jcmVhdGVTeW1iaW9zaXModGhpcy5kcmFnU291cmNlSWQsIGhpdC5pZCk7XG4gICAgICAgICAgaWYgKG9rKSB7XG4gICAgICAgICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1NjcmVlbihoaXQueCwgaGl0LnkpO1xuICAgICAgICAgICAgdGhpcy5idXJzdHMucHVzaCh7IHg6IHBvcy54LCB5OiBwb3MueSwgcmFkaXVzOiAxMiwgbWF4UmFkaXVzOiA2OCwgY29sb3I6IDB4NmJmZmVhLCBhbHBoYTogMC45IH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLm9uVWlTeW5jPy4oKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmRyYWdTb3VyY2VJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ0xpbmsgPSBmYWxzZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmFnU291cmNlSWQgPSBudWxsO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nTGluayA9IGZhbHNlO1xuXG4gICAgICBpZiAobnkgPCAwLjAyIHx8IG55ID4gMC45OCkgcmV0dXJuO1xuXG4gICAgICBjb25zdCB0b29sID0gdGhpcy5zaW0uc2VsZWN0ZWRUb29sO1xuXG4gICAgICBpZiAodG9vbCA9PT0gJ3N5bWJpb3NpcycpIHtcbiAgICAgICAgaWYgKCFoaXQpIHtcbiAgICAgICAgICB0aGlzLmxpbmtGaXJzdElkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLnNpbS5zZWxlY3RlZENvbG9ueUlkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLm9uVWlTeW5jPy4oKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMubGlua0ZpcnN0SWQgPT09IG51bGwpIHtcbiAgICAgICAgICB0aGlzLmxpbmtGaXJzdElkID0gaGl0LmlkO1xuICAgICAgICAgIHRoaXMuc2ltLnNlbGVjdGVkQ29sb255SWQgPSBoaXQuaWQ7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5saW5rRmlyc3RJZCA9PT0gaGl0LmlkKSB7XG4gICAgICAgICAgdGhpcy5saW5rRmlyc3RJZCA9IG51bGw7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3Qgb2sgPSB0aGlzLnNpbS5jcmVhdGVTeW1iaW9zaXModGhpcy5saW5rRmlyc3RJZCwgaGl0LmlkKTtcbiAgICAgICAgICBpZiAob2spIHtcbiAgICAgICAgICAgIGNvbnN0IHBvcyA9IHRoaXMubm9ybVRvU2NyZWVuKGhpdC54LCBoaXQueSk7XG4gICAgICAgICAgICB0aGlzLmJ1cnN0cy5wdXNoKHsgeDogcG9zLngsIHk6IHBvcy55LCByYWRpdXM6IDEyLCBtYXhSYWRpdXM6IDY4LCBjb2xvcjogMHg2YmZmZWEsIGFscGhhOiAwLjkgfSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMubGlua0ZpcnN0SWQgPSBudWxsO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMub25VaVN5bmM/LigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHRoaXMubGlua0ZpcnN0SWQgPSBudWxsO1xuXG4gICAgICBpZiAodG9vbCA9PT0gJ2N1bGwnKSB7XG4gICAgICAgIGlmIChoaXQpIHtcbiAgICAgICAgICB0aGlzLnNpbS5jdWxsQ29sb255KGhpdC5pZCk7XG4gICAgICAgICAgdGhpcy5vblVpU3luYz8uKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodG9vbCA9PT0gJ251cnR1cmUnKSB7XG4gICAgICAgIGlmIChoaXQpIHtcbiAgICAgICAgICB0aGlzLnNpbS5zZWxlY3RlZENvbG9ueUlkID0gaGl0LmlkO1xuICAgICAgICAgIGNvbnN0IG9rID0gdGhpcy5zaW0ubnVydHVyZUNvbG9ueShoaXQuaWQpO1xuICAgICAgICAgIGlmIChvaykge1xuICAgICAgICAgICAgY29uc3QgcG9zID0gdGhpcy5ub3JtVG9TY3JlZW4oaGl0LngsIGhpdC55KTtcbiAgICAgICAgICAgIHRoaXMuYnVyc3RzLnB1c2goeyB4OiBwb3MueCwgeTogcG9zLnksIHJhZGl1czogMTAsIG1heFJhZGl1czogNTIsIGNvbG9yOiAweDdiZmZiNSwgYWxwaGE6IDAuODUgfSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMub25VaVN5bmM/LigpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2ltLnNlbGVjdGVkQ29sb255SWQgPSBudWxsO1xuICAgICAgICAgIHRoaXMub25VaVN5bmM/LigpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gTWljcm9iZSBwbGFjZW1lbnQgdG9vbHM6IGNsaWNraW5nIGFuIGV4aXN0aW5nIGNvbG9ueSBzZWxlY3RzIGl0OyBlbXB0eSB3YXRlciBwbGFjZXMgYSBuZXcgY29sb255XG4gICAgICBpZiAoaGl0KSB7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdGVkQ29sb255SWQgPSBoaXQuaWQ7XG4gICAgICAgIHRoaXMub25VaVN5bmM/LigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgb2sgPSB0aGlzLnNpbS5wbGFjZUNvbG9ueSh0b29sIGFzIE1pY3JvYmVUeXBlLCBueCwgbnkpO1xuICAgICAgICBpZiAob2spIHtcbiAgICAgICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1NjcmVlbihueCwgbnkpO1xuICAgICAgICAgIHRoaXMuYnVyc3RzLnB1c2goe1xuICAgICAgICAgICAgeDogcG9zLngsXG4gICAgICAgICAgICB5OiBwb3MueSxcbiAgICAgICAgICAgIHJhZGl1czogMTAsXG4gICAgICAgICAgICBtYXhSYWRpdXM6IDU4LFxuICAgICAgICAgICAgY29sb3I6IE1JQ1JPQkVfQ09ORklHU1t0b29sIGFzIE1pY3JvYmVUeXBlXS5jb2xvcixcbiAgICAgICAgICAgIGFscGhhOiAwLjg4LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMub25VaVN5bmM/LigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIC8vIFVwZGF0ZSBhbWJpZW50IG1vdGVzXG4gICAgY29uc3Qgc3BlZWRTY2FsZSA9IHRoaXMuc2ltLnBhdXNlZCA/IDAuMTUgOiAxIC0gdGhpcy5zaW0uZnJlZXplTGV2ZWwgKiAwLjQ1O1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLnBoYXNlICs9IGR0ICogMS44O1xuICAgICAgbS54ICs9IChtLnZ4ICsgTWF0aC5zaW4obS5waGFzZSkgKiAwLjAwNCkgKiBkdCAqIHNwZWVkU2NhbGU7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0ICogc3BlZWRTY2FsZTtcbiAgICAgIGlmIChtLnkgPCAtMC4wMikge1xuICAgICAgICBtLnkgPSAxLjAyO1xuICAgICAgICBtLnggPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgfVxuICAgICAgaWYgKG0ueCA8IC0wLjAyKSBtLnggPSAxLjAyO1xuICAgICAgaWYgKG0ueCA+IDEuMDIpIG0ueCA9IC0wLjAyO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBidXJzdCByaW5nc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmJ1cnN0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYnVyc3RzW2ldO1xuICAgICAgYi5yYWRpdXMgKz0gZHQgKiAxMzU7XG4gICAgICBiLmFscGhhIC09IGR0ICogMS45O1xuICAgICAgaWYgKGIuYWxwaGEgPD0gMCB8fCBiLnJhZGl1cyA+PSBiLm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLmJ1cnN0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJCYWNrZHJvcCgpO1xuICAgIHRoaXMucmVuZGVyV29ybGQoKTtcbiAgICB0aGlzLnJlbmRlckZ4KCk7XG4gICAgdGhpcy5yZW5kZXJHbGFjaWFsRnJvc3QoKTtcbiAgICB0aGlzLm9uVWlTeW5jPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UGFsZXR0ZSgpOiB7XG4gICAgZGVlcDogbnVtYmVyO1xuICAgIG1pZDogbnVtYmVyO1xuICAgIGxpZ2h0OiBudW1iZXI7XG4gICAgY29udG91cjogbnVtYmVyO1xuICAgIGlyb25WZWluOiBudW1iZXI7XG4gIH0ge1xuICAgIC8vIFNtb290aCBkZWVwLXRpbWUgcGxhbmV0YXJ5IGNvbG9yIHRyYW5zaXRpb246XG4gICAgLy8gQXJjaGVhbiBydXN0eS1vcmFuZ2UgLT4gUHJvdGVyb3pvaWMgdml2aWQgYmx1ZSAtPiBTbm93YmFsbCBpY3kgd2hpdGUvc2xhdGVcbiAgICBjb25zdCBibHVlVCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICh0aGlzLnNpbS5vMiAtIDEwKSAvIDQ4KSk7XG4gICAgY29uc3QgaWNlVCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRoaXMuc2ltLmZyZWV6ZUxldmVsICogMS4xKSk7XG5cbiAgICBjb25zdCBkZWVwQmFzZSA9IGxlcnBDb2xvcigweDI4MTIwOSwgMHgwNzFkMzgsIGJsdWVUKTtcbiAgICBjb25zdCBtaWRCYXNlID0gbGVycENvbG9yKDB4NWEyNzEyLCAweDBkNDU2YiwgYmx1ZVQpO1xuICAgIGNvbnN0IGxpZ2h0QmFzZSA9IGxlcnBDb2xvcigweGE2NGQyMSwgMHgxYzg0YWQsIGJsdWVUKTtcbiAgICBjb25zdCBjb250b3VyQmFzZSA9IGxlcnBDb2xvcigweGQ5N2IzOCwgMHg0NWM0ZTgsIGJsdWVUKTtcblxuICAgIHJldHVybiB7XG4gICAgICBkZWVwOiBsZXJwQ29sb3IoZGVlcEJhc2UsIDB4MTgzMDQ0LCBpY2VUICogMC44KSxcbiAgICAgIG1pZDogbGVycENvbG9yKG1pZEJhc2UsIDB4MzU1Yzc4LCBpY2VUICogMC44NSksXG4gICAgICBsaWdodDogbGVycENvbG9yKGxpZ2h0QmFzZSwgMHg3YmE4YzQsIGljZVQgKiAwLjg4KSxcbiAgICAgIGNvbnRvdXI6IGxlcnBDb2xvcihjb250b3VyQmFzZSwgMHhkNGYxZmYsIGljZVQgKiAwLjkpLFxuICAgICAgaXJvblZlaW46IGxlcnBDb2xvcigweDhjMmQxOSwgMHg0YTFkMTQsIGJsdWVUICogMC42KSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJCYWNrZHJvcCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5iZ0dmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHBhbCA9IHRoaXMuZ2V0UGFsZXR0ZSgpO1xuXG4gICAgLy8gU21vb3RoIGRlZXAtdGltZSBvY2VhbiBncmFkaWVudCAodG9wIHBlbGFnaWMgbGlnaHQgLT4gbWlkIC0+IGRlZXAgYWJ5c3NhbCB0cmVuY2gpXG4gICAgZy5maWxsR3JhZGllbnRTdHlsZShwYWwubGlnaHQsIHBhbC5saWdodCwgcGFsLm1pZCwgcGFsLm1pZCwgMSk7XG4gICAgZy5maWxsUmVjdCgwLCAwLCB3LCBoICogMC41Mik7XG4gICAgZy5maWxsR3JhZGllbnRTdHlsZShwYWwubWlkLCBwYWwubWlkLCBwYWwuZGVlcCwgcGFsLmRlZXAsIDEpO1xuICAgIGcuZmlsbFJlY3QoMCwgaCAqIDAuNSwgdywgaCAqIDAuNTIpO1xuXG4gICAgLy8gU3VidGxlIGRlZXAtdGltZSBiYXRoeW1ldHJpYyBjb250b3VyIHJpbmdzIChjcmlzcCBnZW9tZXRyaWMgdmVjdG9yIGJhc2lucylcbiAgICBjb25zdCBjeCA9IHRoaXMuZmllbGQueCArIHRoaXMuZmllbGQudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuZmllbGQueSArIHRoaXMuZmllbGQuaCAqIDAuNTtcbiAgICBjb25zdCByeCA9IHRoaXMuZmllbGQudyAqIDAuNDQ7XG4gICAgY29uc3QgcnkgPSB0aGlzLmZpZWxkLmggKiAwLjQ0O1xuXG4gICAgZm9yIChsZXQgcmluZyA9IDE7IHJpbmcgPD0gNDsgcmluZysrKSB7XG4gICAgICBjb25zdCBmcmFjID0gcmluZyAqIDAuMjQ7XG4gICAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDAuNCArIHJpbmcgKiAxLjEpICogNjtcbiAgICAgIGcubGluZVN0eWxlKDEuNCwgcGFsLmNvbnRvdXIsIDAuMTQgKyAocmluZyA9PT0gNCA/IDAuMDggOiAwKSk7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UoY3ggKyBzd2F5LCBjeSwgcnggKiAyICogZnJhYywgcnkgKiAyICogZnJhYyk7XG4gICAgfVxuXG4gICAgLy8gQmFuZGVkIElyb24gRm9ybWF0aW9uIHN0cmF0YSBhbG9uZyBzZWFiZWQgY29ybmVycyAodmlzaWJsZSBydXN0IGRlcG9zaXRpb24hKVxuICAgIGNvbnN0IHJ1c3RBbHBoYSA9IDAuMDggKyAoMSAtIHRoaXMuc2ltLmlyb25TaW5rIC8gMTAwKSAqIDAuMjI7XG4gICAgZy5saW5lU3R5bGUoMi41LCBwYWwuaXJvblZlaW4sIHJ1c3RBbHBoYSk7XG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCA1OyBzKyspIHtcbiAgICAgIGNvbnN0IHlPZmYgPSB0aGlzLmZpZWxkLnkgKyB0aGlzLmZpZWxkLmggKiAoMC4xNCArIHMgKiAwLjE4KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDQ4KSB7XG4gICAgICAgIGNvbnN0IHd5ID0geU9mZiArIE1hdGguc2luKHggKiAwLjAwOCArIHMgKiAxLjMgKyB0aGlzLmFuaW1UaW1lICogMC4yNSkgKiAxNDtcbiAgICAgICAgaWYgKHggPT09IDApIGcubW92ZVRvKHgsIHd5KTtcbiAgICAgICAgZWxzZSBnLmxpbmVUbyh4LCB3eSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBBbWJpZW50IGNoZW1pY2FsIG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIGNvbnN0IHN4ID0gbS54ICogdztcbiAgICAgIGNvbnN0IHN5ID0gbS55ICogaDtcbiAgICAgIGlmIChtLmtpbmQgPT09ICdvMicpIHtcbiAgICAgICAgY29uc3QgYSA9IE1hdGgubWluKDAuNjUsICh0aGlzLnNpbS5vMiAvIDgwKSAqIDAuNik7XG4gICAgICAgIGlmIChhIDwgMC4wNCkgY29udGludWU7XG4gICAgICAgIGcubGluZVN0eWxlKDEuMiwgMHg4ZWYzZmYsIGEpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShzeCwgc3ksIG0uc2l6ZSArIDAuOCk7XG4gICAgICB9IGVsc2UgaWYgKG0ua2luZCA9PT0gJ2ZlJykge1xuICAgICAgICBjb25zdCBhID0gTWF0aC5taW4oMC41NSwgKHRoaXMuc2ltLmlyb25TaW5rIC8gMTAwKSAqIDAuNDUpO1xuICAgICAgICBpZiAoYSA8IDAuMDQpIGNvbnRpbnVlO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmOWM0ZCwgYSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIG0uc2l6ZSk7XG4gICAgICB9IGVsc2UgaWYgKG0ua2luZCA9PT0gJ2NoNCcpIHtcbiAgICAgICAgY29uc3QgYSA9IE1hdGgubWluKDAuNDUsICh0aGlzLnNpbS5tZXRoYW5lIC8gMTAwKSAqIDAuMzYpO1xuICAgICAgICBpZiAoYSA8IDAuMDQpIGNvbnRpbnVlO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGQ5OGNmZiwgYSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIG0uc2l6ZSAqIDEuMTUpO1xuICAgICAgfSBlbHNlIGlmIChtLmtpbmQgPT09ICdpY2UnKSB7XG4gICAgICAgIGNvbnN0IGEgPSBNYXRoLm1pbigwLjg1LCB0aGlzLnNpbS5mcmVlemVMZXZlbCAqIDAuOSk7XG4gICAgICAgIGlmIChhIDwgMC4wNSkgY29udGludWU7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZThmOWZmLCBhKTtcbiAgICAgICAgZy5maWxsUmVjdChzeCAtIG0uc2l6ZSAqIDAuNywgc3kgLSBtLnNpemUgKiAwLjcsIG0uc2l6ZSAqIDEuNCwgbS5zaXplICogMS40KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldvcmxkKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLndvcmxkR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBzY2FsZVVuaXQgPSBNYXRoLm1pbih0aGlzLmZpZWxkLncsIHRoaXMuZmllbGQuaCkgLyA1NjA7XG5cbiAgICAvLyAxLiBEeW5hbWljIEdlb2xvZ2ljYWwgRXZlbnRzIChUZWN0b25pYyBSaWZ0cyAmIEFuY2llbnQgU2VhYmVkIFRoYXdzKVxuICAgIGZvciAoY29uc3QgZXYgb2YgdGhpcy5zaW0uZXZlbnRzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1NjcmVlbihldi54LCBldi55KTtcbiAgICAgIGNvbnN0IHJhZFB4ID0gZXYucmFkaXVzICogTWF0aC5taW4odGhpcy5maWVsZC53LCB0aGlzLmZpZWxkLmgpO1xuICAgICAgY29uc3QgcHVsc2UgPSAodGhpcy5hbmltVGltZSAqIDEuNikgJSAxO1xuXG4gICAgICBpZiAoZXYua2luZCA9PT0gJ3RlY3RvbmljX3JpZnQnKSB7XG4gICAgICAgIC8vIEdlb3RoZXJtYWwgaGVhdCB6b25lXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmY2YjFhLCAwLjEyICogZXYuaW50ZW5zaXR5KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkUHgpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGZmOWEzYywgKDEgLSBwdWxzZSkgKiAwLjU1ICogZXYuaW50ZW5zaXR5KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCByYWRQeCAqICgwLjM1ICsgcHVsc2UgKiAwLjY1KSk7XG5cbiAgICAgICAgLy8gSmFnZ2VkIG1vbHRlbiBzZWFiZWQgZmlzc3VyZVxuICAgICAgICBjb25zdCBsZW4gPSAzNCAqIHNjYWxlVW5pdDtcbiAgICAgICAgZy5saW5lU3R5bGUoNyAqIHNjYWxlVW5pdCwgMHhmZjVhMWYsIDAuNDUgKiBldi5pbnRlbnNpdHkpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwb3MueCAtIGxlbiwgcG9zLnkgKyA4ICogc2NhbGVVbml0KTtcbiAgICAgICAgZy5saW5lVG8ocG9zLnggLSBsZW4gKiAwLjMsIHBvcy55IC0gNiAqIHNjYWxlVW5pdCk7XG4gICAgICAgIGcubGluZVRvKHBvcy54ICsgbGVuICogMC4yNSwgcG9zLnkgKyA1ICogc2NhbGVVbml0KTtcbiAgICAgICAgZy5saW5lVG8ocG9zLnggKyBsZW4sIHBvcy55IC0gOSAqIHNjYWxlVW5pdCk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIGcubGluZVN0eWxlKDIuNSAqIHNjYWxlVW5pdCwgMHhmZmUwODIsIDAuOTIgKiBldi5pbnRlbnNpdHkpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwb3MueCAtIGxlbiwgcG9zLnkgKyA4ICogc2NhbGVVbml0KTtcbiAgICAgICAgZy5saW5lVG8ocG9zLnggLSBsZW4gKiAwLjMsIHBvcy55IC0gNiAqIHNjYWxlVW5pdCk7XG4gICAgICAgIGcubGluZVRvKHBvcy54ICsgbGVuICogMC4yNSwgcG9zLnkgKyA1ICogc2NhbGVVbml0KTtcbiAgICAgICAgZy5saW5lVG8ocG9zLnggKyBsZW4sIHBvcy55IC0gOSAqIHNjYWxlVW5pdCk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQW5jaWVudCBTZWFiZWQgVGhhdyAobWV0aGFuZSBjbGF0aHJhdGUgcGx1bWUpXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4Yzg2YmZmLCAwLjE0ICogZXYuaW50ZW5zaXR5KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkUHggKiAwLjg1KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHhlOGE2ZmYsICgxIC0gcHVsc2UpICogMC42NSAqIGV2LmludGVuc2l0eSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkUHggKiAoMC4yICsgcHVsc2UgKiAwLjc1KSk7XG4gICAgICAgIGcubGluZVN0eWxlKDEuNiwgMHhmZmQxNjYsIDAuNTUgKiBldi5pbnRlbnNpdHkpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIDE2ICogc2NhbGVVbml0ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDQpICogMyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gU3ltYmlvdGljIFBhaXJpbmcgTGlua3NcbiAgICBjb25zdCBieUlkID0gbmV3IE1hcDxudW1iZXIsIENvbG9ueT4oKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5zaW0uY29sb25pZXMpIGJ5SWQuc2V0KGMuaWQsIGMpO1xuXG4gICAgZm9yIChjb25zdCBsaW5rIG9mIHRoaXMuc2ltLmxpbmtzKSB7XG4gICAgICBjb25zdCBhID0gYnlJZC5nZXQobGluay5hSWQpO1xuICAgICAgY29uc3QgYiA9IGJ5SWQuZ2V0KGxpbmsuYklkKTtcbiAgICAgIGlmICghYSB8fCAhYikgY29udGludWU7XG4gICAgICBjb25zdCBwYSA9IHRoaXMubm9ybVRvU2NyZWVuKGEueCwgYS55KTtcbiAgICAgIGNvbnN0IHBiID0gdGhpcy5ub3JtVG9TY3JlZW4oYi54LCBiLnkpO1xuXG4gICAgICAvLyBPdXRlciBsdW1pbm91cyBnbG93IHN0cmFuZFxuICAgICAgZy5saW5lU3R5bGUoNiAqIHNjYWxlVW5pdCwgMHg1MmZmZTgsIDAuMik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHBhLngsIHBhLnksIHBiLngsIHBiLnkpO1xuXG4gICAgICAvLyBDcmlzcCBpbm5lciB2ZWN0b3IgdGV0aGVyXG4gICAgICBnLmxpbmVTdHlsZSgyICogc2NhbGVVbml0LCAweDllZmZlYywgMC44Mik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHBhLngsIHBhLnksIHBiLngsIHBiLnkpO1xuXG4gICAgICAvLyBUd28gdHJhdmVsaW5nIG51dHJpZW50L3Jlc2lzdGFuY2Ugb3JicyBtb3ZpbmcgaW4gb3Bwb3NpdGUgZGlyZWN0aW9uc1xuICAgICAgY29uc3QgdDEgPSAodGhpcy5hbmltVGltZSAqIDAuNTUgKyBsaW5rLmlkICogMC4yMykgJSAxO1xuICAgICAgY29uc3QgdDIgPSAxIC0gKCh0aGlzLmFuaW1UaW1lICogMC41NSArIGxpbmsuaWQgKiAwLjIzICsgMC41KSAlIDEpO1xuICAgICAgY29uc3QgbzF4ID0gbGVycChwYS54LCBwYi54LCB0MSk7XG4gICAgICBjb25zdCBvMXkgPSBsZXJwKHBhLnksIHBiLnksIHQxKTtcbiAgICAgIGNvbnN0IG8yeCA9IGxlcnAocGEueCwgcGIueCwgdDIpO1xuICAgICAgY29uc3QgbzJ5ID0gbGVycChwYS55LCBwYi55LCB0Mik7XG5cbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgIGcuZmlsbENpcmNsZShvMXgsIG8xeSwgMy42ICogc2NhbGVVbml0KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4NjNmZmU2LCAwLjkpO1xuICAgICAgZy5maWxsQ2lyY2xlKG8yeCwgbzJ5LCAzLjIgKiBzY2FsZVVuaXQpO1xuICAgIH1cblxuICAgIC8vIDMuIE1pY3JvYmUgQ29sb25pZXNcbiAgICBmb3IgKGNvbnN0IGNvbCBvZiB0aGlzLnNpbS5jb2xvbmllcykge1xuICAgICAgdGhpcy5kcmF3Q29sb255KGcsIGNvbCwgc2NhbGVVbml0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb2xvbnkoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCBjb2w6IENvbG9ueSwgc2NhbGVVbml0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1NjcmVlbihjb2wueCwgY29sLnkpO1xuICAgIGNvbnN0IGNmZyA9IE1JQ1JPQkVfQ09ORklHU1tjb2wudHlwZV07XG4gICAgY29uc3QgciA9IGNmZy5yYWRpdXMgKiBNYXRoLm1heCgwLjc1LCBNYXRoLm1pbigxLjE4LCBzY2FsZVVuaXQpKTtcbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbihjb2wucGhhc2UpICogMC4wOCArIGNvbC5wdWxzZUZsYXNoICogMC4xNjtcbiAgICBjb25zdCBwciA9IHIgKiBwdWxzZTtcblxuICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNpbS5zZWxlY3RlZENvbG9ueUlkID09PSBjb2wuaWQgfHwgdGhpcy5saW5rRmlyc3RJZCA9PT0gY29sLmlkO1xuXG4gICAgLy8gU2VsZWN0aW9uIG9yIHN5bWJpb3Npcy1yZWFkeSByaW5nXG4gICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgIGcubGluZVN0eWxlKDIuMiwgMHhmZmZmZmYsIDAuOSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHByICsgMTApO1xuICAgICAgaWYgKHRoaXMuc2ltLnNlbGVjdGVkVG9vbCA9PT0gJ3N5bWJpb3NpcycgfHwgdGhpcy5saW5rRmlyc3RJZCA9PT0gY29sLmlkKSB7XG4gICAgICAgIGNvbnN0IHJhbmdlUHggPSB0aGlzLnNpbS5nZXRMaW5rUmFuZ2UoKSAqIE1hdGgubWluKHRoaXMuZmllbGQudywgdGhpcy5maWVsZC5oKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMS40LCAweDZiZmZlYSwgMC4zNSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFuZ2VQeCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3ltYmlvdGljIHByb3RlY3RpdmUgc2hpZWxkIGF1cmFcbiAgICBpZiAoY29sLnN5bWJpb3RpY08yUmVzaXN0IHx8IGNvbC5zeW1iaW90aWNDb2xkUmVzaXN0KSB7XG4gICAgICBnLmxpbmVTdHlsZSgxLjYsIDB4NzNmZmVhLCAwLjQ1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcHIgKyA1LjUpO1xuICAgIH1cblxuICAgIC8vIFNvZnQgb3V0ZXIgYmlvLWdsb3dcbiAgICBnLmZpbGxTdHlsZShjZmcuY29sb3IsIDAuMTggKyBjb2wucHVsc2VGbGFzaCAqIDAuMik7XG4gICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcHIgKiAxLjQ1KTtcblxuICAgIC8vIERpc3RpbmN0IHZlY3RvciBzaWxob3VldHRlIHBlciBtaWNyb2JlIHN0cmFpblxuICAgIGlmIChjb2wudHlwZSA9PT0gJ2N5YW5vYmFjdGVyaWEnKSB7XG4gICAgICAvLyBGaWxhbWVudG91cyBlbWVyYWxkLXRlYWwgY2hhaW4gb2YgNSB1bmR1bGF0aW5nIHBob3Rvc3ludGhldGljIGJlYWRzXG4gICAgICBmb3IgKGxldCBpID0gLTI7IGkgPD0gMjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IGNvbC5waGFzZSAqIDAuNTUgKyBpICogMC41NTtcbiAgICAgICAgY29uc3QgYnggPSBwb3MueCArIGkgKiBwciAqIDAuNDI7XG4gICAgICAgIGNvbnN0IGJ5ID0gcG9zLnkgKyBNYXRoLnNpbihhbmcpICogcHIgKiAwLjM0O1xuICAgICAgICBjb25zdCBiciA9IHByICogKGkgPT09IDAgPyAwLjUgOiAwLjM4KTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHgwYjUyNDEsIDAuOTUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYngsIGJ5LCBiciArIDIpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweDE5ZTZhOCwgMC45NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShieCwgYnksIGJyKTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhjOGZmZjAsIDAuODUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYnggLSBiciAqIDAuMjUsIGJ5IC0gYnIgKiAwLjI1LCBiciAqIDAuMzIpO1xuICAgICAgfVxuICAgICAgLy8gUmlzaW5nIE8yIG1pY3JvLWJ1YmJsZSBhY2NlbnRcbiAgICAgIGNvbnN0IGJ1YlkgPSBwb3MueSAtIHByICogKDAuOSArICgoY29sLnBoYXNlICogMC4zNSkgJSAwLjgpKTtcbiAgICAgIGcubGluZVN0eWxlKDEuNCwgMHhhOGY5ZmYsIDAuOCk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShwb3MueCArIE1hdGguc2luKGNvbC5waGFzZSkgKiA1LCBidWJZLCAzLjIpO1xuICAgIH0gZWxzZSBpZiAoY29sLnR5cGUgPT09ICdtZXRoYW5vZ2VuJykge1xuICAgICAgLy8gU3Bpa3kgYXJjaGFlYWwgc3RhcmJ1cnN0IHdpdGggd2FybSB2aW9sZXQtZ29sZCBjb3JlXG4gICAgICBjb25zdCBzcGlrZXMgPSA4O1xuICAgICAgZy5saW5lU3R5bGUoMi40LCAweGYyYjVmZiwgMC44NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNwaWtlczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAvIHNwaWtlcykgKiBNYXRoLlBJICogMiArIGNvbC5waGFzZSAqIDAuMjI7XG4gICAgICAgIGNvbnN0IHRpcCA9IHByICogKDEuMDggKyBNYXRoLnNpbihjb2wucGhhc2UgKiAxLjUgKyBpKSAqIDAuMTQpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIHBvcy54ICsgTWF0aC5jb3MoYSkgKiBwciAqIDAuNTUsXG4gICAgICAgICAgcG9zLnkgKyBNYXRoLnNpbihhKSAqIHByICogMC41NSxcbiAgICAgICAgICBwb3MueCArIE1hdGguY29zKGEpICogdGlwLFxuICAgICAgICAgIHBvcy55ICsgTWF0aC5zaW4oYSkgKiB0aXBcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIGcuZmlsbFN0eWxlKDB4NGIxYTYzLCAwLjk1KTtcbiAgICAgIGcuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIHByICogMC43OCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGQ5N2JmZiwgMC45NSk7XG4gICAgICBnLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCBwciAqIDAuNjIpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmQxNjYsIDAuOTIpO1xuICAgICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcHIgKiAwLjI4KTtcbiAgICB9IGVsc2UgaWYgKGNvbC50eXBlID09PSAnaXJvbl9veGlkaXplcicpIHtcbiAgICAgIC8vIEFybW9yZWQgaGV4YWdvbmFsIG1pbmVyYWwtcGxhdGVkIGNsdXN0ZXJcbiAgICAgIGNvbnN0IGhleFB0czogUGhhc2VyLk1hdGguVmVjdG9yMltdID0gW107XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgLyA2KSAqIE1hdGguUEkgKiAyICsgY29sLnBoYXNlICogMC4xMjtcbiAgICAgICAgaGV4UHRzLnB1c2gobmV3IFBoYXNlci5NYXRoLlZlY3RvcjIocG9zLnggKyBNYXRoLmNvcyhhKSAqIHByICogMC45NiwgcG9zLnkgKyBNYXRoLnNpbihhKSAqIHByICogMC45NikpO1xuICAgICAgfVxuICAgICAgZy5maWxsU3R5bGUoMHg2MzI0MGMsIDAuOTUpO1xuICAgICAgZy5maWxsUG9pbnRzKGhleFB0cywgdHJ1ZSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjQsIDB4ZmZhNjVjLCAwLjk1KTtcbiAgICAgIGcuc3Ryb2tlUG9pbnRzKGhleFB0cywgdHJ1ZSk7XG5cbiAgICAgIC8vIElubmVyIGNvcHBlciBtaW5lcmFsIGNvcmVcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmY4YzQyLCAwLjk1KTtcbiAgICAgIGcuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIHByICogMC41Mik7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZTFiOCwgMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZShwb3MueCAtIHByICogMC4xMiwgcG9zLnkgLSBwciAqIDAuMTIsIHByICogMC4yMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEFlcm9iaWMgUHJvdGlzdDogc2xlZWsgZWxlY3RyaWMtYmx1ZSBldWthcnlvdGljIGNlbGwgd2l0aCB0d2luIHN3aW1taW5nIGZsYWdlbGxhXG4gICAgICBjb25zdCBoZWFkaW5nID0gTWF0aC5hdGFuMihjb2wudnksIGNvbC52eCk7XG4gICAgICAvLyBUd2luIHVuZHVsYXRpbmcgZmxhZ2VsbGEgdHJhaWxpbmcgYmVoaW5kXG4gICAgICBnLmxpbmVTdHlsZSgyLjAsIDB4OWVmMGZmLCAwLjg1KTtcbiAgICAgIGZvciAoY29uc3Qgc2lkZSBvZiBbLTEsIDFdKSB7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IHNlZyA9IDA7IHNlZyA8PSA0OyBzZWcrKykge1xuICAgICAgICAgIGNvbnN0IGQgPSBwciAqICgwLjYgKyBzZWcgKiAwLjMyKTtcbiAgICAgICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4oY29sLnBoYXNlICogMi4yIC0gc2VnICogMS4xKSAqIDQuNSAqIHNpZGU7XG4gICAgICAgICAgY29uc3QgZnggPSBwb3MueCAtIE1hdGguY29zKGhlYWRpbmcpICogZCAtIE1hdGguc2luKGhlYWRpbmcpICogd2F2ZTtcbiAgICAgICAgICBjb25zdCBmeSA9IHBvcy55IC0gTWF0aC5zaW4oaGVhZGluZykgKiBkICsgTWF0aC5jb3MoaGVhZGluZykgKiB3YXZlO1xuICAgICAgICAgIGlmIChzZWcgPT09IDApIGcubW92ZVRvKGZ4LCBmeSk7XG4gICAgICAgICAgZWxzZSBnLmxpbmVUbyhmeCwgZnkpO1xuICAgICAgICB9XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgICAgLy8gVHJhbnNsdWNlbnQgb3V0ZXIgbWVtYnJhbmVcbiAgICAgIGcuZmlsbFN0eWxlKDB4MGIzYTY2LCAwLjkpO1xuICAgICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcHIgKiAwLjkyKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNCwgMHg1Y2UxZmYsIDAuOTUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCBwciAqIDAuOTIpO1xuICAgICAgLy8gUmFkaWFudCBldWthcnlvdGljIG51Y2xldXNcbiAgICAgIGcuZmlsbFN0eWxlKDB4MzhkNmZmLCAwLjk1KTtcbiAgICAgIGcuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIHByICogMC41Mik7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gICAgICBnLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCBwciAqIDAuMjQpO1xuICAgICAgLy8gT3JiaXRpbmcgZ29sZGVuIEFUUCBlbmVyZ3kgc3BhcmtcbiAgICAgIGNvbnN0IG9yYkEgPSBjb2wucGhhc2UgKiAxLjQ7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZTY2ZCwgMC45NSk7XG4gICAgICBnLmZpbGxDaXJjbGUocG9zLnggKyBNYXRoLmNvcyhvcmJBKSAqIHByICogMS4xMiwgcG9zLnkgKyBNYXRoLnNpbihvcmJBKSAqIHByICogMS4xMiwgMy4wKTtcbiAgICB9XG5cbiAgICAvLyBTdHJlc3Mgd2FybmluZyBpbmRpY2F0b3JzIChPMiB0b3hpY2l0eSByZWQtYW1iZXIgcHVsc2Ugb3IgZ2xhY2lhbCBmcm9zdCByaW5nKVxuICAgIGlmIChjb2wuc3RyZXNzTzIgPiAwLjE4KSB7XG4gICAgICBjb25zdCBhID0gMC40ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDkpICogMC4zNTtcbiAgICAgIGcubGluZVN0eWxlKDIuMiwgMHhmZjRkNmQsIGEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCBwciArIDMpO1xuICAgIH0gZWxzZSBpZiAoY29sLnN0cmVzc0NvbGQgPiAwLjE4KSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLjIsIDB4YjhmMmZmLCAwLjc4KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcHIgKyAzKTtcbiAgICB9XG5cbiAgICAvLyBDb21wYWN0IGhlYWx0aCBhcmMgdW5kZXJuZWF0aCBpZiBkYW1hZ2VkXG4gICAgaWYgKGNvbC5oZWFsdGggPCBjb2wubWF4SGVhbHRoIC0gMikge1xuICAgICAgY29uc3QgZnJhYyA9IE1hdGgubWF4KDAsIGNvbC5oZWFsdGggLyBjb2wubWF4SGVhbHRoKTtcbiAgICAgIGNvbnN0IGJhclcgPSBwciAqIDEuNztcbiAgICAgIGNvbnN0IGJhclkgPSBwb3MueSArIHByICsgNztcbiAgICAgIGcuZmlsbFN0eWxlKDB4MDgxMzFmLCAwLjc1KTtcbiAgICAgIGcuZmlsbFJlY3QocG9zLnggLSBiYXJXIC8gMiwgYmFyWSwgYmFyVywgNCk7XG4gICAgICBnLmZpbGxTdHlsZShmcmFjID4gMC40NSA/IDB4NTJmZmE4IDogMHhmZjVjNzcsIDAuOTUpO1xuICAgICAgZy5maWxsUmVjdChwb3MueCAtIGJhclcgLyAyLCBiYXJZLCBiYXJXICogZnJhYywgNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGeCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBFeHBhbmRpbmcgZmVlZGJhY2sgYnVyc3QgcmluZ3NcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idXJzdHMpIHtcbiAgICAgIGcubGluZVN0eWxlKDIuNCwgYi5jb2xvciwgTWF0aC5tYXgoMCwgYi5hbHBoYSkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoYi54LCBiLnksIGIucmFkaXVzKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMucG9pbnRlclNjcmVlbi5pbnNpZGUpIHJldHVybjtcblxuICAgIC8vIExpdmUgZHJhZy10by1wYWlyIHRldGhlciBwcmV2aWV3XG4gICAgY29uc3QgYWN0aXZlU291cmNlSWQgPSB0aGlzLmlzRHJhZ2dpbmdMaW5rID8gdGhpcy5kcmFnU291cmNlSWQgOiB0aGlzLmxpbmtGaXJzdElkO1xuICAgIGlmIChhY3RpdmVTb3VyY2VJZCAhPT0gbnVsbCkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5zaW0uY29sb25pZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gYWN0aXZlU291cmNlSWQpO1xuICAgICAgaWYgKHNyYykge1xuICAgICAgICBjb25zdCBwcyA9IHRoaXMubm9ybVRvU2NyZWVuKHNyYy54LCBzcmMueSk7XG4gICAgICAgIGNvbnN0IHJhbmdlUHggPSB0aGlzLnNpbS5nZXRMaW5rUmFuZ2UoKSAqIE1hdGgubWluKHRoaXMuZmllbGQudywgdGhpcy5maWVsZC5oKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMS40LCAweDZiZmZlYSwgMC4zNSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBzLngsIHBzLnksIHJhbmdlUHgpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjQsIDB4OWVmZmVjLCAwLjg1KTtcbiAgICAgICAgZy5saW5lQmV0d2Vlbihwcy54LCBwcy55LCB0aGlzLnBvaW50ZXJTY3JlZW4ueCwgdGhpcy5wb2ludGVyU2NyZWVuLnkpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUGxhY2VtZW50IGdob3N0IHJldGljbGUgZm9yIG1pY3JvYmUgcGxhY2VtZW50IHRvb2xzXG4gICAgY29uc3QgdG9vbCA9IHRoaXMuc2ltLnNlbGVjdGVkVG9vbDtcbiAgICBpZiAodG9vbCA9PT0gJ2N5YW5vYmFjdGVyaWEnIHx8IHRvb2wgPT09ICdtZXRoYW5vZ2VuJyB8fCB0b29sID09PSAnaXJvbl9veGlkaXplcicgfHwgdG9vbCA9PT0gJ2Flcm9iZScpIHtcbiAgICAgIGNvbnN0IHsgbngsIG55IH0gPSB0aGlzLnNjcmVlblRvTm9ybSh0aGlzLnBvaW50ZXJTY3JlZW4ueCwgdGhpcy5wb2ludGVyU2NyZWVuLnkpO1xuICAgICAgaWYgKG55ID4gMC4wNCAmJiBueSA8IDAuOTYpIHtcbiAgICAgICAgY29uc3QgY2hlY2sgPSB0aGlzLnNpbS5jYW5QbGFjZUNvbG9ueSh0b29sLCBueCwgbnkpO1xuICAgICAgICBjb25zdCBjZmcgPSBNSUNST0JFX0NPTkZJR1NbdG9vbF07XG4gICAgICAgIGcubGluZVN0eWxlKDIsIGNoZWNrLm9rID8gY2ZnLmNvbG9yIDogMHhmZjU5NjQsIGNoZWNrLm9rID8gMC43OCA6IDAuNik7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHRoaXMucG9pbnRlclNjcmVlbi54LCB0aGlzLnBvaW50ZXJTY3JlZW4ueSwgY2ZnLnJhZGl1cyAqIDAuOTUpO1xuICAgICAgICBnLmZpbGxTdHlsZShjaGVjay5vayA/IGNmZy5jb2xvciA6IDB4ZmY1OTY0LCAwLjE0KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHRoaXMucG9pbnRlclNjcmVlbi54LCB0aGlzLnBvaW50ZXJTY3JlZW4ueSwgY2ZnLnJhZGl1cyAqIDAuOTUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2xhY2lhbEZyb3N0KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZyb3N0R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBmID0gdGhpcy5zaW0uZnJlZXplTGV2ZWw7XG4gICAgaWYgKGYgPD0gMC4wMikgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGRlcHRoID0gTWF0aC5taW4odywgaCkgKiAoMC4wNCArIGYgKiAwLjI0KTtcblxuICAgIC8vIExheWVyZWQgY3JlZXBpbmcgaWN5IHZpZ25ldHRlIGJhbmRzIGFsb25nIGFsbCA0IHZpZXdwb3J0IGVkZ2VzXG4gICAgY29uc3QgbGF5ZXJzID0gNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxheWVyczsgaSsrKSB7XG4gICAgICBjb25zdCBmcmFjID0gKGkgKyAxKSAvIGxheWVycztcbiAgICAgIGNvbnN0IHRoaWNrID0gZGVwdGggKiBmcmFjO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIGZyYWMgKiAwLjcyKSAqIGYgKiAwLjQyO1xuICAgICAgZy5maWxsU3R5bGUoMHhkY2Y1ZmYsIGFscGhhKTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgdywgdGhpY2sgKiAwLjc1KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgaCAtIHRoaWNrICogMC43NSwgdywgdGhpY2sgKiAwLjc1KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgdGhpY2ssIGgpO1xuICAgICAgZy5maWxsUmVjdCh3IC0gdGhpY2ssIDAsIHRoaWNrLCBoKTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCBnZW9tZXRyaWMgZnJvc3QgY3J5c3RhbCBzaGFyZHMganV0dGluZyBpbndhcmQgZnJvbSBzY3JlZW4gZWRnZXNcbiAgICBjb25zdCBzaGFyZENvdW50ID0gMTQ7XG4gICAgZy5maWxsU3R5bGUoMHhlZWZhZmYsIE1hdGgubWluKDAuNjUsIGYgKiAwLjcpKTtcbiAgICBnLmxpbmVTdHlsZSgxLjQsIDB4OWNlM2ZmLCBNYXRoLm1pbigwLjc1LCBmICogMC44KSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNoYXJkQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgdCA9IChpICsgMC41KSAvIHNoYXJkQ291bnQ7XG4gICAgICBjb25zdCBzcGlrZUxlbiA9IGRlcHRoICogKDAuNTUgKyAoKGkgKiAzNykgJSAxMCkgKiAwLjA2NSk7XG4gICAgICBjb25zdCBoYWxmQmFzZSA9IDE2ICsgKChpICogMTkpICUgMTQpO1xuXG4gICAgICAvLyBMZWZ0IGVkZ2UgY3J5c3RhbFxuICAgICAgY29uc3QgbHkgPSB0ICogaDtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKDAsIGx5IC0gaGFsZkJhc2UsIDAsIGx5ICsgaGFsZkJhc2UsIHNwaWtlTGVuLCBseSk7XG4gICAgICAvLyBSaWdodCBlZGdlIGNyeXN0YWxcbiAgICAgIGNvbnN0IHJ5ID0gKDEgLSB0KSAqIGg7XG4gICAgICBnLmZpbGxUcmlhbmdsZSh3LCByeSAtIGhhbGZCYXNlLCB3LCByeSArIGhhbGZCYXNlLCB3IC0gc3Bpa2VMZW4sIHJ5KTtcbiAgICB9XG5cbiAgICAvLyBDb3JuZXIgaWNlIHNoZWx2ZXNcbiAgICBjb25zdCBjb3JuZXIgPSBkZXB0aCAqIDEuNDU7XG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIE1hdGgubWluKDAuNTUsIGYgKiAwLjU1KSk7XG4gICAgZy5maWxsVHJpYW5nbGUoMCwgMCwgY29ybmVyLCAwLCAwLCBjb3JuZXIpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKHcsIDAsIHcgLSBjb3JuZXIsIDAsIHcsIGNvcm5lcik7XG4gICAgZy5maWxsVHJpYW5nbGUoMCwgaCwgY29ybmVyLCBoLCAwLCBoIC0gY29ybmVyKTtcbiAgICBnLmZpbGxUcmlhbmdsZSh3LCBoLCB3IC0gY29ybmVyLCBoLCB3LCBoIC0gY29ybmVyKTtcbiAgfVxufVxuIiwgImV4cG9ydCB0eXBlIFNjcmVlblN0YXRlID0gJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICd2aWN0b3J5JyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCB0eXBlIE1pY3JvYmVUeXBlID0gJ2N5YW5vYmFjdGVyaWEnIHwgJ21ldGhhbm9nZW4nIHwgJ2lyb25fb3hpZGl6ZXInIHwgJ2Flcm9iZSc7XG5cbmV4cG9ydCB0eXBlIFRvb2xJZCA9XG4gIHwgJ2N5YW5vYmFjdGVyaWEnXG4gIHwgJ21ldGhhbm9nZW4nXG4gIHwgJ2lyb25fb3hpZGl6ZXInXG4gIHwgJ2Flcm9iZSdcbiAgfCAnc3ltYmlvc2lzJ1xuICB8ICdudXJ0dXJlJ1xuICB8ICdjdWxsJztcblxuZXhwb3J0IHR5cGUgTXV0YXRpb25JZCA9XG4gIHwgJ28yX3RvbGVyYW5jZSdcbiAgfCAnc3ltYmlvdGljX21lbWJyYW5lJ1xuICB8ICdjcnlvX2FkYXB0YXRpb24nXG4gIHwgJ2Flcm9iaWNfcmVzcGlyYXRpb24nO1xuXG5leHBvcnQgdHlwZSBFdmVudEtpbmQgPSAndGVjdG9uaWNfcmlmdCcgfCAnc2VhYmVkX3RoYXcnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE1pY3JvYmVDb25maWcge1xuICBpZDogTWljcm9iZVR5cGU7XG4gIG5hbWU6IHN0cmluZztcbiAgc2hvcnROYW1lOiBzdHJpbmc7XG4gIGNvc3Q6IG51bWJlcjtcbiAgcm9sZTogc3RyaW5nO1xuICBjb2xvcjogbnVtYmVyO1xuICBoZXg6IHN0cmluZztcbiAgYWNjZW50SGV4OiBzdHJpbmc7XG4gIHJhZGl1czogbnVtYmVyO1xuICBvMlJhdGU6IG51bWJlcjsgICAgICAvLyBPMiB1bml0cy9zZWMgcHJvZHVjZWQgKG5lZ2F0aXZlID0gY29uc3VtZWQpXG4gIGNoNFJhdGU6IG51bWJlcjsgICAgIC8vIENINCB1bml0cy9zZWMgcHJvZHVjZWRcbiAgZmVCdWZmZXI6IG51bWJlcjsgICAgLy8gRXh0cmEgTzIgc2NydWJiaW5nIHZpYSBGZSBveGlkYXRpb25cbiAgZW5lcmd5UmF0ZTogbnVtYmVyOyAgLy8gQmlvLUVuZXJneS9zZWNcbiAgbzJTZW5zaXRpdml0eTogbnVtYmVyOyAvLyBEYW1hZ2UgbXVsdGlwbGllciB1bmRlciBoaWdoIGZyZWUgTzJcbiAgcmVxdWlyZXNNdXRhdGlvbj86IE11dGF0aW9uSWQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTXV0YXRpb25Db25maWcge1xuICBpZDogTXV0YXRpb25JZDtcbiAgbmFtZTogc3RyaW5nO1xuICBzaG9ydE5hbWU6IHN0cmluZztcbiAgY29zdDogbnVtYmVyO1xuICBtaW5PMj86IG51bWJlcjtcbiAgZGVzY3JpcHRpb246IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDb2xvbnkge1xuICBpZDogbnVtYmVyO1xuICB0eXBlOiBNaWNyb2JlVHlwZTtcbiAgeDogbnVtYmVyOyAvLyBOb3JtYWxpemVkIDAuLjEgd29ybGQgWCAobWFwcGVkIHRvIG9jZWFuIHBsYXlmaWVsZClcbiAgeTogbnVtYmVyOyAvLyBOb3JtYWxpemVkIDAuLjEgd29ybGQgWVxuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBoZWFsdGg6IG51bWJlcjsgLy8gMC4uMTAwXG4gIG1heEhlYWx0aDogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjsgLy8gQW5pbWF0aW9uIHBoYXNlXG4gIHN0cmVzc08yOiBudW1iZXI7IC8vIDAuLjEgdmlzdWFsIGluZGljYXRvclxuICBzdHJlc3NDb2xkOiBudW1iZXI7IC8vIDAuLjEgdmlzdWFsIGluZGljYXRvclxuICB3YXJtZWRCeVJpZnQ6IGJvb2xlYW47XG4gIHN5bWJpb3RpY08yUmVzaXN0OiBib29sZWFuO1xuICBzeW1iaW90aWNDb2xkUmVzaXN0OiBib29sZWFuO1xuICBzeW1iaW90aWNFbmVyZ3lCb29zdDogYm9vbGVhbjtcbiAgcHVsc2VGbGFzaDogbnVtYmVyOyAvLyAwLi4xIGhpdC9udXJ0dXJlIGZsYXNoXG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3ltYmlvc2lzTGluayB7XG4gIGlkOiBudW1iZXI7XG4gIGFJZDogbnVtYmVyO1xuICBiSWQ6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIHN0cmVuZ3RoOiBudW1iZXI7IC8vIDAuLjFcbn1cblxuZXhwb3J0IGludGVyZmFjZSBXb3JsZEV2ZW50IHtcbiAgaWQ6IG51bWJlcjtcbiAga2luZDogRXZlbnRLaW5kO1xuICB4OiBudW1iZXI7IC8vIE5vcm1hbGl6ZWQgMC4uMVxuICB5OiBudW1iZXI7IC8vIE5vcm1hbGl6ZWQgMC4uMVxuICByYWRpdXM6IG51bWJlcjsgLy8gTm9ybWFsaXplZFxuICBkdXJhdGlvbjogbnVtYmVyO1xuICByZW1haW5pbmc6IG51bWJlcjtcbiAgaW50ZW5zaXR5OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQWN0aXZlVG9hc3Qge1xuICBpZDogbnVtYmVyO1xuICB0aXRsZTogc3RyaW5nO1xuICBkZXRhaWw6IHN0cmluZztcbiAgdG9uZTogJ2luZm8nIHwgJ3dhcm0nIHwgJ2NvbGQnIHwgJ2dvb2QnIHwgJ2Rhbmdlcic7XG4gIHJlbWFpbmluZzogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNpbVN0YXRzIHtcbiAgY29sb25pZXNQbGFjZWQ6IG51bWJlcjtcbiAgY29sb25pZXNMb3N0OiBudW1iZXI7XG4gIGxpbmtzRm9ybWVkOiBudW1iZXI7XG4gIHJpZnRzU3Vydml2ZWQ6IG51bWJlcjtcbiAgdGhhd3NUcmlnZ2VyZWQ6IG51bWJlcjtcbiAgcGVha08yOiBudW1iZXI7XG4gIGxvd2VzdFRlbXA6IG51bWJlcjtcbiAgZWxhcHNlZFNlY29uZHM6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTaW1TbmFwc2hvdCB7XG4gIHNjcmVlbjogU2NyZWVuU3RhdGU7XG4gIHBhdXNlZDogYm9vbGVhbjtcbiAgc3BlZWQ6IDEgfCAyO1xuICBzY29yZTogbnVtYmVyO1xuICBsaXZlczogbnVtYmVyO1xuICBlcmFNYTogbnVtYmVyOyAvLyAyNDUwIC0+IDIxMDAgTWFcbiAgbzI6IG51bWJlcjsgLy8gMC4uMTAwJVxuICBpcm9uU2luazogbnVtYmVyOyAvLyAwLi4xMDAlXG4gIG1ldGhhbmU6IG51bWJlcjsgLy8gMC4uMTAwJVxuICB0ZW1wZXJhdHVyZUM6IG51bWJlcjsgLy8gLTM1Li4rMzggQ1xuICBmcmVlemVMZXZlbDogbnVtYmVyOyAvLyAwLi4xIChTbm93YmFsbCBFYXJ0aCBmcm9zdCBzZXZlcml0eSlcbiAgYWVyb2JpY1Byb2dyZXNzOiBudW1iZXI7IC8vIDAuLjEwMCUgKFdpbiBtZXRlcilcbiAgZW5lcmd5OiBudW1iZXI7XG4gIG1heEVuZXJneTogbnVtYmVyO1xuICBlbmVyZ3lSYXRlOiBudW1iZXI7XG4gIGNvbG9ueUNvdW50OiBudW1iZXI7XG4gIGFlcm9iZUNvdW50OiBudW1iZXI7XG4gIGxpbmtDb3VudDogbnVtYmVyO1xuICB1bmxvY2tlZE11dGF0aW9uczogTXV0YXRpb25JZFtdO1xuICBzZWxlY3RlZFRvb2w6IFRvb2xJZDtcbiAgc2VsZWN0ZWRDb2xvbnlJZDogbnVtYmVyIHwgbnVsbDtcbiAgYWN0aXZlVG9hc3Q6IEFjdGl2ZVRvYXN0IHwgbnVsbDtcbiAgc25vd2JhbGxBY3RpdmU6IGJvb2xlYW47XG4gIGxvc3NSZWFzb246IHN0cmluZztcbiAgc3RhdHM6IFNpbVN0YXRzO1xuICBwbGF5ZXI6IHtcbiAgICBlbmVyZ3k6IG51bWJlcjtcbiAgICBjb2xvbmllczogbnVtYmVyO1xuICAgIGFlcm9iZXM6IG51bWJlcjtcbiAgICBtdXRhdGlvbnM6IG51bWJlcjtcbiAgfTtcbn1cblxuZXhwb3J0IGNvbnN0IE1JQ1JPQkVfQ09ORklHUzogUmVjb3JkPE1pY3JvYmVUeXBlLCBNaWNyb2JlQ29uZmlnPiA9IHtcbiAgY3lhbm9iYWN0ZXJpYToge1xuICAgIGlkOiAnY3lhbm9iYWN0ZXJpYScsXG4gICAgbmFtZTogJ0N5YW5vYmFjdGVyaWEnLFxuICAgIHNob3J0TmFtZTogJ0N5YW5vJyxcbiAgICBjb3N0OiAxNSxcbiAgICByb2xlOiAnUGhvdG9zeW50aGVzaXplcyBzdW5saWdodCB0byB2ZW50IE8yICYgZ2VuZXJhdGUgQmlvLUVuZXJneS4nLFxuICAgIGNvbG9yOiAweDE5ZTZhOCxcbiAgICBoZXg6ICcjMTllNmE4JyxcbiAgICBhY2NlbnRIZXg6ICcjYTdmZmViJyxcbiAgICByYWRpdXM6IDIwLFxuICAgIG8yUmF0ZTogMS41NSxcbiAgICBjaDRSYXRlOiAwLFxuICAgIGZlQnVmZmVyOiAwLFxuICAgIGVuZXJneVJhdGU6IDEuNTUsXG4gICAgbzJTZW5zaXRpdml0eTogMC4wNSxcbiAgfSxcbiAgbWV0aGFub2dlbjoge1xuICAgIGlkOiAnbWV0aGFub2dlbicsXG4gICAgbmFtZTogJ01ldGhhbm9nZW4nLFxuICAgIHNob3J0TmFtZTogJ01ldGhhbm8nLFxuICAgIGNvc3Q6IDE1LFxuICAgIHJvbGU6ICdQcm9kdWNlcyBDSDQgZ3JlZW5ob3VzZSBnYXMgdG8ga2VlcCBFYXJ0aCB3YXJtLiBWdWxuZXJhYmxlIHRvIGhpZ2ggTzIuJyxcbiAgICBjb2xvcjogMHhkOTdiZmYsXG4gICAgaGV4OiAnI2Q5N2JmZicsXG4gICAgYWNjZW50SGV4OiAnI2ZmZDE2NicsXG4gICAgcmFkaXVzOiAxOSxcbiAgICBvMlJhdGU6IDAsXG4gICAgY2g0UmF0ZTogMi4xLFxuICAgIGZlQnVmZmVyOiAwLFxuICAgIGVuZXJneVJhdGU6IDEuMTUsXG4gICAgbzJTZW5zaXRpdml0eTogMS4wLFxuICB9LFxuICBpcm9uX294aWRpemVyOiB7XG4gICAgaWQ6ICdpcm9uX294aWRpemVyJyxcbiAgICBuYW1lOiAnSXJvbi1PeGlkaXplcicsXG4gICAgc2hvcnROYW1lOiAnRmUtU2luaycsXG4gICAgY29zdDogMjAsXG4gICAgcm9sZTogJ0JpbmRzIGZyZWUgTzIgd2l0aCBkaXNzb2x2ZWQgSXJvbiwgYnVmZmVyaW5nIE8yIHNwaWtlcyAmIHN0YWJpbGl6aW5nIHJ1c3QuJyxcbiAgICBjb2xvcjogMHhmZjhjNDIsXG4gICAgaGV4OiAnI2ZmOGM0MicsXG4gICAgYWNjZW50SGV4OiAnI2ZmZDM5OScsXG4gICAgcmFkaXVzOiAyMSxcbiAgICBvMlJhdGU6IC0wLjksXG4gICAgY2g0UmF0ZTogMC4xNSxcbiAgICBmZUJ1ZmZlcjogMS4xLFxuICAgIGVuZXJneVJhdGU6IDAuOSxcbiAgICBvMlNlbnNpdGl2aXR5OiAwLjE4LFxuICB9LFxuICBhZXJvYmU6IHtcbiAgICBpZDogJ2Flcm9iZScsXG4gICAgbmFtZTogJ0Flcm9iaWMgUHJvdGlzdCcsXG4gICAgc2hvcnROYW1lOiAnQWVyb2JlJyxcbiAgICBjb3N0OiAyNSxcbiAgICByb2xlOiAnSGFybmVzc2VzIE8yIGZvciBoaWdoIGVuZXJneSAmIGRyaXZlcyB0aGUgQWVyb2JpYyBCaW9zcGhlcmUgdmljdG9yeS4nLFxuICAgIGNvbG9yOiAweDM4ZDZmZixcbiAgICBoZXg6ICcjMzhkNmZmJyxcbiAgICBhY2NlbnRIZXg6ICcjZTBmYWZmJyxcbiAgICByYWRpdXM6IDIyLFxuICAgIG8yUmF0ZTogLTAuNTUsXG4gICAgY2g0UmF0ZTogMC4yNSxcbiAgICBmZUJ1ZmZlcjogMCxcbiAgICBlbmVyZ3lSYXRlOiAyLjI1LFxuICAgIG8yU2Vuc2l0aXZpdHk6IDAsXG4gICAgcmVxdWlyZXNNdXRhdGlvbjogJ2Flcm9iaWNfcmVzcGlyYXRpb24nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE1VVEFUSU9OX0NPTkZJR1M6IE11dGF0aW9uQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ28yX3RvbGVyYW5jZScsXG4gICAgbmFtZTogJ08yIFRvbGVyYW5jZScsXG4gICAgc2hvcnROYW1lOiAnTzIgVG9sLicsXG4gICAgY29zdDogNDAsXG4gICAgZGVzY3JpcHRpb246ICdBbmFlcm9iZXMgJiBNZXRoYW5vZ2VucyBnYWluICs1NSUgcmVzaXN0YW5jZSB0byBPeHlnZW4gdG94aWNpdHkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3ltYmlvdGljX21lbWJyYW5lJyxcbiAgICBuYW1lOiAnU3ltYmlvdGljIE1lbWJyYW5lJyxcbiAgICBzaG9ydE5hbWU6ICdTeW1iLisnLFxuICAgIGNvc3Q6IDQ1LFxuICAgIGRlc2NyaXB0aW9uOiAnKzQwJSBwYWlyaW5nIHJhbmdlLCAyIGxpbmtzIHBlciBjb2xvbnksIGFuZCArMjUlIHBhaXJlZCB2aWdvci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjcnlvX2FkYXB0YXRpb24nLFxuICAgIG5hbWU6ICdDcnlvLUFkYXB0YXRpb24nLFxuICAgIHNob3J0TmFtZTogJ0NyeW8nLFxuICAgIGNvc3Q6IDUwLFxuICAgIGRlc2NyaXB0aW9uOiAnSGFsdmVzIFNub3diYWxsIEVhcnRoIG1ldGFib2xpYyBzbG93ZG93biBhbmQgZ2xhY2lhbCBjb2xkIGRhbWFnZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZXJvYmljX3Jlc3BpcmF0aW9uJyxcbiAgICBuYW1lOiAnQWVyb2JpYyBSZXNwaXJhdGlvbicsXG4gICAgc2hvcnROYW1lOiAnQWVyb2JpYycsXG4gICAgY29zdDogNjAsXG4gICAgbWluTzI6IDE4LFxuICAgIGRlc2NyaXB0aW9uOiAnUmVxdWlyZXMgMTglIE8yLiBVbmxvY2tzIEFlcm9iaWMgUHJvdGlzdHMgdG8gd2luIHRoZSBPeGlkYXRpb24gRXZlbnQuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiBTaW1TbmFwc2hvdDtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBzdGFydCgpOiB2b2lkO1xuICByZXN0YXJ0KCk6IHZvaWQ7XG4gIHNlbGVjdFRvb2wodG9vbDogVG9vbElkKTogdm9pZDtcbiAgcGxhY2VDb2xvbnkodHlwZTogTWljcm9iZVR5cGUsIG54OiBudW1iZXIsIG55OiBudW1iZXIpOiBib29sZWFuO1xuICBidXlNdXRhdGlvbihpZDogTXV0YXRpb25JZCk6IGJvb2xlYW47XG4gIHNldFNwZWVkKHNwZWVkOiAxIHwgMik6IHZvaWQ7XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQWN0aXZlVG9hc3QsXG4gIENvbG9ueSxcbiAgRXZlbnRLaW5kLFxuICBNSUNST0JFX0NPTkZJR1MsXG4gIE1pY3JvYmVUeXBlLFxuICBNVVRBVElPTl9DT05GSUdTLFxuICBNdXRhdGlvbklkLFxuICBTY3JlZW5TdGF0ZSxcbiAgU2ltU25hcHNob3QsXG4gIFNpbVN0YXRzLFxuICBTeW1iaW9zaXNMaW5rLFxuICBUb29sSWQsXG4gIFdvcmxkRXZlbnQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIHNmeDogKG5hbWU6ICdwbGFjZScgfCAnY3VsbCcgfCAnbXV0YXRlJyB8ICdzeW1iaW9zaXMnIHwgJ3JpZnQnIHwgJ3RoYXcnIHwgJ2Zyb3N0JyB8ICd2aWN0b3J5JyB8ICdjb2xsYXBzZScpID0+IHZvaWQ7XG4gIGNvbG9ueVJlbW92ZWQ6IChjb2xvbnk6IENvbG9ueSkgPT4gdm9pZDtcbiAgZXZlbnRTcGF3bmVkOiAoZXY6IFdvcmxkRXZlbnQpID0+IHZvaWQ7XG4gIHN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbn1cblxuY29uc3QgQkFTRV9MSU5LX1JBTkdFID0gMC4yNDtcbmNvbnN0IEVYVEVOREVEX0xJTktfUkFOR0UgPSAwLjM0O1xuY29uc3QgTUlOX0NPTE9OWV9TUEFDSU5HID0gMC4wNTI7XG5jb25zdCBNQVhfQ09MT05JRVMgPSAzMjtcblxuZXhwb3J0IGNsYXNzIEJpb3NwaGVyZVNpbSBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHBhdXNlZCA9IGZhbHNlO1xuICBzcGVlZDogMSB8IDIgPSAxO1xuXG4gIC8vIEdsb2JhbCBwbGFuZXRhcnkgY2hlbWlzdHJ5XG4gIG8yID0gNC4wOyAgICAgICAgICAgLy8gMC4uMTAwJVxuICBpcm9uU2luayA9IDg2LjA7ICAgIC8vIDAuLjEwMCVcbiAgbWV0aGFuZSA9IDc2LjA7ICAgICAvLyAwLi4xMDAlXG4gIHRlbXBlcmF0dXJlQyA9IDIxLjU7IC8vIC0zNS4uKzM4IENcbiAgZnJlZXplTGV2ZWwgPSAwLjA7ICAvLyAwLi4xIFNub3diYWxsIEVhcnRoIGludGVuc2l0eVxuICBhZXJvYmljUHJvZ3Jlc3MgPSAwLjA7IC8vIDAuLjEwMCUgV2luIHRyYWNrZXJcbiAgZXJhTWEgPSAyNDUwOyAgICAgICAvLyAyNDUwIE1hIC0+IDIxMDAgTWFcblxuICAvLyBQbGF5ZXIgZWNvbm9teSAmIHRvb2xzXG4gIGVuZXJneSA9IDYwO1xuICBtYXhFbmVyZ3kgPSAyMDA7XG4gIGVuZXJneVJhdGUgPSAwO1xuICBzZWxlY3RlZFRvb2w6IFRvb2xJZCA9ICdjeWFub2JhY3RlcmlhJztcbiAgc2VsZWN0ZWRDb2xvbnlJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHVubG9ja2VkTXV0YXRpb25zID0gbmV3IFNldDxNdXRhdGlvbklkPigpO1xuXG4gIC8vIEVudGl0aWVzXG4gIGNvbG9uaWVzOiBDb2xvbnlbXSA9IFtdO1xuICBsaW5rczogU3ltYmlvc2lzTGlua1tdID0gW107XG4gIGV2ZW50czogV29ybGRFdmVudFtdID0gW107XG4gIGFjdGl2ZVRvYXN0OiBBY3RpdmVUb2FzdCB8IG51bGwgPSBudWxsO1xuICBsb3NzUmVhc29uID0gJyc7XG5cbiAgc3RhdHM6IFNpbVN0YXRzID0ge1xuICAgIGNvbG9uaWVzUGxhY2VkOiAwLFxuICAgIGNvbG9uaWVzTG9zdDogMCxcbiAgICBsaW5rc0Zvcm1lZDogMCxcbiAgICByaWZ0c1N1cnZpdmVkOiAwLFxuICAgIHRoYXdzVHJpZ2dlcmVkOiAwLFxuICAgIHBlYWtPMjogNCxcbiAgICBsb3dlc3RUZW1wOiAyMS41LFxuICAgIGVsYXBzZWRTZWNvbmRzOiAwLFxuICB9O1xuXG4gIHByaXZhdGUgbmV4dElkID0gMTtcbiAgcHJpdmF0ZSByaWZ0VGltZXIgPSAxNDtcbiAgcHJpdmF0ZSB0aGF3VGltZXIgPSAyNDtcbiAgcHJpdmF0ZSBzbm93YmFsbFdhcm5pbmdDb29sZG93biA9IDA7XG4gIHByaXZhdGUgc25vd2JhbGxXYXNBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBybmdTdGF0ZSA9IDEzMzc0MjtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuc2VlZEluaXRpYWxCaW9zcGhlcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZCgpOiBudW1iZXIge1xuICAgIC8vIE11bGJlcnJ5MzIgZGV0ZXJtaW5pc3RpYyBQUk5HXG4gICAgdGhpcy5ybmdTdGF0ZSA9ICh0aGlzLnJuZ1N0YXRlICsgMHg2ZDJiNzlmNSkgfCAwO1xuICAgIGxldCB0ID0gTWF0aC5pbXVsKHRoaXMucm5nU3RhdGUgXiAodGhpcy5ybmdTdGF0ZSA+Pj4gMTUpLCAxIHwgdGhpcy5ybmdTdGF0ZSk7XG4gICAgdCA9ICh0ICsgTWF0aC5pbXVsKHQgXiAodCA+Pj4gNyksIDYxIHwgdCkpIF4gdDtcbiAgICByZXR1cm4gKCh0IF4gKHQgPj4+IDE0KSkgPj4+IDApIC8gNDI5NDk2NzI5NjtcbiAgfVxuXG4gIHJlc2V0KHN0YXJ0UGxheWluZyA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBzdGFydFBsYXlpbmcgPyAncGxheWluZycgOiAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zcGVlZCA9IDE7XG4gICAgdGhpcy5vMiA9IDQuMDtcbiAgICB0aGlzLmlyb25TaW5rID0gODYuMDtcbiAgICB0aGlzLm1ldGhhbmUgPSA3Ni4wO1xuICAgIHRoaXMudGVtcGVyYXR1cmVDID0gMjEuNTtcbiAgICB0aGlzLmZyZWV6ZUxldmVsID0gMC4wO1xuICAgIHRoaXMuYWVyb2JpY1Byb2dyZXNzID0gMC4wO1xuICAgIHRoaXMuZXJhTWEgPSAyNDUwO1xuICAgIHRoaXMuZW5lcmd5ID0gNjA7XG4gICAgdGhpcy5lbmVyZ3lSYXRlID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkVG9vbCA9ICdjeWFub2JhY3RlcmlhJztcbiAgICB0aGlzLnNlbGVjdGVkQ29sb255SWQgPSBudWxsO1xuICAgIHRoaXMudW5sb2NrZWRNdXRhdGlvbnMuY2xlYXIoKTtcbiAgICB0aGlzLmNvbG9uaWVzID0gW107XG4gICAgdGhpcy5saW5rcyA9IFtdO1xuICAgIHRoaXMuZXZlbnRzID0gW107XG4gICAgdGhpcy5hY3RpdmVUb2FzdCA9IG51bGw7XG4gICAgdGhpcy5sb3NzUmVhc29uID0gJyc7XG4gICAgdGhpcy5uZXh0SWQgPSAxO1xuICAgIHRoaXMucmlmdFRpbWVyID0gMTM7XG4gICAgdGhpcy50aGF3VGltZXIgPSAyMjtcbiAgICB0aGlzLnNub3diYWxsV2FybmluZ0Nvb2xkb3duID0gMDtcbiAgICB0aGlzLnNub3diYWxsV2FzQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IDEzMzc0MjtcbiAgICB0aGlzLnN0YXRzID0ge1xuICAgICAgY29sb25pZXNQbGFjZWQ6IDAsXG4gICAgICBjb2xvbmllc0xvc3Q6IDAsXG4gICAgICBsaW5rc0Zvcm1lZDogMCxcbiAgICAgIHJpZnRzU3Vydml2ZWQ6IDAsXG4gICAgICB0aGF3c1RyaWdnZXJlZDogMCxcbiAgICAgIHBlYWtPMjogNCxcbiAgICAgIGxvd2VzdFRlbXA6IDIxLjUsXG4gICAgICBlbGFwc2VkU2Vjb25kczogMCxcbiAgICB9O1xuICAgIHRoaXMuc2VlZEluaXRpYWxCaW9zcGhlcmUoKTtcbiAgICBpZiAoc3RhcnRQbGF5aW5nKSB7XG4gICAgICB0aGlzLnB1c2hUb2FzdChcbiAgICAgICAgJ0dyZWF0IE94aWRhdGlvbiBCZWdpbnMnLFxuICAgICAgICAnQmFsYW5jZSBPMiwgSXJvbiBzaW5rcyAmIE1ldGhhbmUuIEV2b2x2ZSBBZXJvYmljIFJlc3BpcmF0aW9uIHRvIHRocml2ZSEnLFxuICAgICAgICAnaW5mbycsXG4gICAgICAgIDYuNVxuICAgICAgKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VlZEluaXRpYWxCaW9zcGhlcmUoKTogdm9pZCB7XG4gICAgLy8gU2VlZCBhIGxpdmVseSBQcmVjYW1icmlhbiBlY29zeXN0ZW0gcmlnaHQgYXdheSBzbyB0aXRsZSBzY3JlZW4gJiBzdGFydCBsb29rIGFsaXZlXG4gICAgY29uc3QgYzEgPSB0aGlzLnNwYXduQ29sb255SW50ZXJuYWwoJ2N5YW5vYmFjdGVyaWEnLCAwLjM0LCAwLjQ0KTtcbiAgICBjb25zdCBjMiA9IHRoaXMuc3Bhd25Db2xvbnlJbnRlcm5hbCgnY3lhbm9iYWN0ZXJpYScsIDAuNTYsIDAuMzYpO1xuICAgIGNvbnN0IG0xID0gdGhpcy5zcGF3bkNvbG9ueUludGVybmFsKCdtZXRoYW5vZ2VuJywgMC40NCwgMC41OCk7XG4gICAgY29uc3QgbTIgPSB0aGlzLnNwYXduQ29sb255SW50ZXJuYWwoJ21ldGhhbm9nZW4nLCAwLjY1LCAwLjU0KTtcbiAgICBjb25zdCBmMSA9IHRoaXMuc3Bhd25Db2xvbnlJbnRlcm5hbCgnaXJvbl9veGlkaXplcicsIDAuNDgsIDAuNDUpO1xuICAgIC8vIFN0YXJ0IHdpdGggb25lIGV4YW1wbGUgc3ltYmlvc2lzIGxpbmsgc28gcGxheWVycyBpbW1lZGlhdGVseSBzZWUgaG93IHBhaXJpbmcgbG9va3NcbiAgICB0aGlzLmxpbmtzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICBhSWQ6IG0xLmlkLFxuICAgICAgYklkOiBmMS5pZCxcbiAgICAgIGFnZTogMCxcbiAgICAgIHN0cmVuZ3RoOiAxLFxuICAgIH0pO1xuICAgIC8vIFN1cHByZXNzIHVudXNlZCB2YXJpYWJsZSB3YXJuaW5nc1xuICAgIHZvaWQgYzE7XG4gICAgdm9pZCBjMjtcbiAgICB2b2lkIG0yO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNvbG9ueUludGVybmFsKHR5cGU6IE1pY3JvYmVUeXBlLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IENvbG9ueSB7XG4gICAgY29uc3QgYW5nbGUgPSB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IHNwZWVkID0gMC4wMDQgKyB0aGlzLnJhbmQoKSAqIDAuMDA1O1xuICAgIGNvbnN0IGNvbDogQ29sb255ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB0eXBlLFxuICAgICAgeDogTWF0aC5tYXgoMC4wOCwgTWF0aC5taW4oMC45MiwgeCkpLFxuICAgICAgeTogTWF0aC5tYXgoMC4xNCwgTWF0aC5taW4oMC44NCwgeSkpLFxuICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgaGVhbHRoOiAxMDAsXG4gICAgICBtYXhIZWFsdGg6IDEwMCxcbiAgICAgIGFnZTogMCxcbiAgICAgIHBoYXNlOiB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgc3RyZXNzTzI6IDAsXG4gICAgICBzdHJlc3NDb2xkOiAwLFxuICAgICAgd2FybWVkQnlSaWZ0OiBmYWxzZSxcbiAgICAgIHN5bWJpb3RpY08yUmVzaXN0OiBmYWxzZSxcbiAgICAgIHN5bWJpb3RpY0NvbGRSZXNpc3Q6IGZhbHNlLFxuICAgICAgc3ltYmlvdGljRW5lcmd5Qm9vc3Q6IGZhbHNlLFxuICAgICAgcHVsc2VGbGFzaDogMSxcbiAgICB9O1xuICAgIHRoaXMuY29sb25pZXMucHVzaChjb2wpO1xuICAgIHJldHVybiBjb2w7XG4gIH1cblxuICBnZXRMaW5rUmFuZ2UoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy51bmxvY2tlZE11dGF0aW9ucy5oYXMoJ3N5bWJpb3RpY19tZW1icmFuZScpXG4gICAgICA/IEVYVEVOREVEX0xJTktfUkFOR0VcbiAgICAgIDogQkFTRV9MSU5LX1JBTkdFO1xuICB9XG5cbiAgZ2V0TWF4TGlua3NQZXJDb2xvbnkoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy51bmxvY2tlZE11dGF0aW9ucy5oYXMoJ3N5bWJpb3RpY19tZW1icmFuZScpID8gMiA6IDE7XG4gIH1cblxuICBnZXRMaW5rc0ZvckNvbG9ueShjb2xvbnlJZDogbnVtYmVyKTogU3ltYmlvc2lzTGlua1tdIHtcbiAgICByZXR1cm4gdGhpcy5saW5rcy5maWx0ZXIoKGwpID0+IGwuYUlkID09PSBjb2xvbnlJZCB8fCBsLmJJZCA9PT0gY29sb255SWQpO1xuICB9XG5cbiAgY2FuUGxhY2VDb2xvbnkodHlwZTogTWljcm9iZVR5cGUsIG54OiBudW1iZXIsIG55OiBudW1iZXIpOiB7IG9rOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmcgfSB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnTm90IGluIGFjdGl2ZSBnYW1lJyB9O1xuICAgIGNvbnN0IGNmZyA9IE1JQ1JPQkVfQ09ORklHU1t0eXBlXTtcbiAgICBpZiAoY2ZnLnJlcXVpcmVzTXV0YXRpb24gJiYgIXRoaXMudW5sb2NrZWRNdXRhdGlvbnMuaGFzKGNmZy5yZXF1aXJlc011dGF0aW9uKSkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdSZXF1aXJlcyBBZXJvYmljIFJlc3BpcmF0aW9uIG11dGF0aW9uJyB9O1xuICAgIH1cbiAgICBpZiAodGhpcy5lbmVyZ3kgPCBjZmcuY29zdCkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246IGBOZWVkcyAke2NmZy5jb3N0fSBCaW8tRW5lcmd5YCB9O1xuICAgIH1cbiAgICBpZiAodGhpcy5jb2xvbmllcy5sZW5ndGggPj0gTUFYX0NPTE9OSUVTKSB7XG4gICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ09jZWFuIGNvbG9ueSBjYXBhY2l0eSByZWFjaGVkJyB9O1xuICAgIH1cbiAgICBpZiAobnggPCAwLjA2IHx8IG54ID4gMC45NCB8fCBueSA8IDAuMTIgfHwgbnkgPiAwLjg2KSB7XG4gICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ091dHNpZGUgaGFiaXRhYmxlIG9jZWFuIGJhc2luJyB9O1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb2xvbmllcykge1xuICAgICAgY29uc3QgZHggPSBjLnggLSBueDtcbiAgICAgIGNvbnN0IGR5ID0gYy55IC0gbnk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpIDwgTUlOX0NPTE9OWV9TUEFDSU5HKSB7XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVG9vIGNsb3NlIHRvIGFub3RoZXIgY29sb255JyB9O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICB9XG5cbiAgcGxhY2VDb2xvbnkodHlwZTogTWljcm9iZVR5cGUsIG54OiBudW1iZXIsIG55OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBjaGVjayA9IHRoaXMuY2FuUGxhY2VDb2xvbnkodHlwZSwgbngsIG55KTtcbiAgICBpZiAoIWNoZWNrLm9rKSB7XG4gICAgICBpZiAoY2hlY2sucmVhc29uKSB7XG4gICAgICAgIHRoaXMucHVzaFRvYXN0KCdDYW5ub3QgUGxhY2UgQ29sb255JywgY2hlY2sucmVhc29uLCAnZGFuZ2VyJywgMi40KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgY29uc3QgY2ZnID0gTUlDUk9CRV9DT05GSUdTW3R5cGVdO1xuICAgIHRoaXMuZW5lcmd5IC09IGNmZy5jb3N0O1xuICAgIGNvbnN0IGNvbCA9IHRoaXMuc3Bhd25Db2xvbnlJbnRlcm5hbCh0eXBlLCBueCwgbnkpO1xuICAgIHRoaXMuc2VsZWN0ZWRDb2xvbnlJZCA9IGNvbC5pZDtcbiAgICB0aGlzLnN0YXRzLmNvbG9uaWVzUGxhY2VkICs9IDE7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAncGxhY2UnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgY3VsbENvbG9ueShjb2xvbnlJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBpZHggPSB0aGlzLmNvbG9uaWVzLmZpbmRJbmRleCgoYykgPT4gYy5pZCA9PT0gY29sb255SWQpO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29sID0gdGhpcy5jb2xvbmllc1tpZHhdO1xuICAgIGNvbnN0IHJlZnVuZCA9IE1hdGgucm91bmQoTUlDUk9CRV9DT05GSUdTW2NvbC50eXBlXS5jb3N0ICogMC41KTtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIHJlZnVuZCk7XG4gICAgdGhpcy5jb2xvbmllcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB0aGlzLmxpbmtzID0gdGhpcy5saW5rcy5maWx0ZXIoKGwpID0+IGwuYUlkICE9PSBjb2xvbnlJZCAmJiBsLmJJZCAhPT0gY29sb255SWQpO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkQ29sb255SWQgPT09IGNvbG9ueUlkKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkQ29sb255SWQgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ2NvbG9ueVJlbW92ZWQnLCBjb2wpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2N1bGwnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgbnVydHVyZUNvbG9ueShjb2xvbnlJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb2wgPSB0aGlzLmNvbG9uaWVzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNvbG9ueUlkKTtcbiAgICBpZiAoIWNvbCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvc3QgPSA4O1xuICAgIGlmICh0aGlzLmVuZXJneSA8IGNvc3QpIHtcbiAgICAgIHRoaXMucHVzaFRvYXN0KCdMb3cgQmlvLUVuZXJneScsIGBOdXJ0dXJpbmcgcmVxdWlyZXMgJHtjb3N0fSBFbmVyZ3kuYCwgJ2RhbmdlcicsIDIuMik7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuZW5lcmd5IC09IGNvc3Q7XG4gICAgY29sLmhlYWx0aCA9IE1hdGgubWluKGNvbC5tYXhIZWFsdGgsIGNvbC5oZWFsdGggKyAzOCk7XG4gICAgY29sLnB1bHNlRmxhc2ggPSAxLjA7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAncGxhY2UnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgY3JlYXRlU3ltYmlvc2lzKGFJZDogbnVtYmVyLCBiSWQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKGFJZCA9PT0gYklkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgYSA9IHRoaXMuY29sb25pZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gYUlkKTtcbiAgICBjb25zdCBiID0gdGhpcy5jb2xvbmllcy5maW5kKChjKSA9PiBjLmlkID09PSBiSWQpO1xuICAgIGlmICghYSB8fCAhYikgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gUHJldmVudCBkdXBsaWNhdGUgbGlua1xuICAgIGlmICh0aGlzLmxpbmtzLnNvbWUoKGwpID0+IChsLmFJZCA9PT0gYUlkICYmIGwuYklkID09PSBiSWQpIHx8IChsLmFJZCA9PT0gYklkICYmIGwuYklkID09PSBhSWQpKSkge1xuICAgICAgdGhpcy5wdXNoVG9hc3QoJ0FscmVhZHkgUGFpcmVkJywgJ1RoZXNlIHR3byBjb2xvbmllcyBhbHJlYWR5IHNoYXJlIGEgc3ltYmlvdGljIGJvbmQuJywgJ2luZm8nLCAyLjIpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGEueCAtIGIueCwgYS55IC0gYi55KTtcbiAgICBpZiAoZGlzdCA+IHRoaXMuZ2V0TGlua1JhbmdlKCkpIHtcbiAgICAgIHRoaXMucHVzaFRvYXN0KCdPdXQgb2YgUmFuZ2UnLCAnTW92ZSBjbG9zZXIgb3IgZXZvbHZlIFN5bWJpb3RpYyBNZW1icmFuZSBmb3Igd2lkZXIgcmFuZ2UuJywgJ2RhbmdlcicsIDIuNSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgbWF4TGlua3MgPSB0aGlzLmdldE1heExpbmtzUGVyQ29sb255KCk7XG4gICAgaWYgKHRoaXMuZ2V0TGlua3NGb3JDb2xvbnkoYUlkKS5sZW5ndGggPj0gbWF4TGlua3MgfHwgdGhpcy5nZXRMaW5rc0ZvckNvbG9ueShiSWQpLmxlbmd0aCA+PSBtYXhMaW5rcykge1xuICAgICAgdGhpcy5wdXNoVG9hc3QoJ0xpbmsgTGltaXQgUmVhY2hlZCcsICdFdm9sdmUgU3ltYmlvdGljIE1lbWJyYW5lIHRvIGhvbGQgMiBsaW5rcyBwZXIgY29sb255LicsICdkYW5nZXInLCAyLjUpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGNvc3QgPSAxMDtcbiAgICBpZiAodGhpcy5lbmVyZ3kgPCBjb3N0KSB7XG4gICAgICB0aGlzLnB1c2hUb2FzdCgnTG93IEJpby1FbmVyZ3knLCBgU3ltYmlvdGljIFBhaXJpbmcgcmVxdWlyZXMgJHtjb3N0fSBFbmVyZ3kuYCwgJ2RhbmdlcicsIDIuMik7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5lbmVyZ3kgLT0gY29zdDtcbiAgICB0aGlzLmxpbmtzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICBhSWQsXG4gICAgICBiSWQsXG4gICAgICBhZ2U6IDAsXG4gICAgICBzdHJlbmd0aDogMSxcbiAgICB9KTtcbiAgICBhLnB1bHNlRmxhc2ggPSAxO1xuICAgIGIucHVsc2VGbGFzaCA9IDE7XG4gICAgdGhpcy5zdGF0cy5saW5rc0Zvcm1lZCArPSAxO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3N5bWJpb3NpcycpO1xuICAgIHRoaXMucHVzaFRvYXN0KFxuICAgICAgJ1N5bWJpb3NpcyBGb3JtZWQnLFxuICAgICAgYCR7TUlDUk9CRV9DT05GSUdTW2EudHlwZV0uc2hvcnROYW1lfSArICR7TUlDUk9CRV9DT05GSUdTW2IudHlwZV0uc2hvcnROYW1lfSBub3cgc2hhcmUgY2hlbWljYWwgcmVzaXN0YW5jZXMuYCxcbiAgICAgICdnb29kJyxcbiAgICAgIDMuNFxuICAgICk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGJ1eU11dGF0aW9uKGlkOiBNdXRhdGlvbklkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy51bmxvY2tlZE11dGF0aW9ucy5oYXMoaWQpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2ZnID0gTVVUQVRJT05fQ09ORklHUy5maW5kKChtKSA9PiBtLmlkID09PSBpZCk7XG4gICAgaWYgKCFjZmcpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoY2ZnLm1pbk8yICE9PSB1bmRlZmluZWQgJiYgdGhpcy5vMiA8IGNmZy5taW5PMikge1xuICAgICAgdGhpcy5wdXNoVG9hc3QoJ011dGF0aW9uIExvY2tlZCcsIGBSZXF1aXJlcyBhdCBsZWFzdCAke2NmZy5taW5PMn0lIERpc3NvbHZlZCBPMi5gLCAnZGFuZ2VyJywgMi42KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZW5lcmd5IDwgY2ZnLmNvc3QpIHtcbiAgICAgIHRoaXMucHVzaFRvYXN0KCdMb3cgQmlvLUVuZXJneScsIGAke2NmZy5uYW1lfSBjb3N0cyAke2NmZy5jb3N0fSBFbmVyZ3kuYCwgJ2RhbmdlcicsIDIuNCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5lbmVyZ3kgLT0gY2ZnLmNvc3Q7XG4gICAgdGhpcy51bmxvY2tlZE11dGF0aW9ucy5hZGQoaWQpO1xuICAgIC8vIEJvb3N0IGFsbCBsaXZpbmcgY29sb25pZXMgc2xpZ2h0bHkgb24gZXZvbHV0aW9uYXJ5IGJyZWFrdGhyb3VnaFxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbG9uaWVzKSB7XG4gICAgICBjLmhlYWx0aCA9IE1hdGgubWluKGMubWF4SGVhbHRoLCBjLmhlYWx0aCArIDEyKTtcbiAgICAgIGMucHVsc2VGbGFzaCA9IDE7XG4gICAgfVxuICAgIGlmIChpZCA9PT0gJ2Flcm9iaWNfcmVzcGlyYXRpb24nKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkVG9vbCA9ICdhZXJvYmUnO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdtdXRhdGUnKTtcbiAgICB0aGlzLnB1c2hUb2FzdChgTXV0YXRpb246ICR7Y2ZnLm5hbWV9YCwgY2ZnLmRlc2NyaXB0aW9uLCAnZ29vZCcsIDQuOCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGZpbmRDb2xvbnlBdChueDogbnVtYmVyLCBueTogbnVtYmVyLCBoaXRSYWRpdXMgPSAwLjA0Mik6IENvbG9ueSB8IG51bGwge1xuICAgIGxldCBiZXN0OiBDb2xvbnkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBoaXRSYWRpdXM7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29sb25pZXMpIHtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGMueCAtIG54LCBjLnkgLSBueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IGM7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHVzaFRvYXN0KFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgZGV0YWlsOiBzdHJpbmcsXG4gICAgdG9uZTogQWN0aXZlVG9hc3RbJ3RvbmUnXSxcbiAgICBkdXJhdGlvbiA9IDQuMFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVRvYXN0ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB0aXRsZSxcbiAgICAgIGRldGFpbCxcbiAgICAgIHRvbmUsXG4gICAgICByZW1haW5pbmc6IGR1cmF0aW9uLFxuICAgIH07XG4gIH1cblxuICBzcGF3bkV2ZW50KGtpbmQ6IEV2ZW50S2luZCk6IFdvcmxkRXZlbnQge1xuICAgIGNvbnN0IHggPSAwLjE2ICsgdGhpcy5yYW5kKCkgKiAwLjY4O1xuICAgIGNvbnN0IHkgPSAwLjIyICsgdGhpcy5yYW5kKCkgKiAwLjU2O1xuICAgIGNvbnN0IGV2OiBXb3JsZEV2ZW50ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICBraW5kLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IGtpbmQgPT09ICd0ZWN0b25pY19yaWZ0JyA/IDAuMiA6IDAuMTYsXG4gICAgICBkdXJhdGlvbjoga2luZCA9PT0gJ3RlY3RvbmljX3JpZnQnID8gMjIgOiAxMixcbiAgICAgIHJlbWFpbmluZzoga2luZCA9PT0gJ3RlY3RvbmljX3JpZnQnID8gMjIgOiAxMixcbiAgICAgIGludGVuc2l0eTogMSxcbiAgICB9O1xuICAgIHRoaXMuZXZlbnRzLnB1c2goZXYpO1xuICAgIGlmIChraW5kID09PSAndGVjdG9uaWNfcmlmdCcpIHtcbiAgICAgIHRoaXMuc3RhdHMucmlmdHNTdXJ2aXZlZCArPSAxO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAncmlmdCcpO1xuICAgICAgdGhpcy5wdXNoVG9hc3QoXG4gICAgICAgICdUZWN0b25pYyBSaWZ0IE9wZW5lZCcsXG4gICAgICAgICdGcmVzaCBkaXNzb2x2ZWQgSXJvbiAmIGdlb3RoZXJtYWwgaGVhdCBwb3VyIGludG8gdGhlIGRlZXAgb2NlYW4uJyxcbiAgICAgICAgJ3dhcm0nLFxuICAgICAgICA0LjZcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHMudGhhd3NUcmlnZ2VyZWQgKz0gMTtcbiAgICAgIHRoaXMubWV0aGFuZSA9IE1hdGgubWluKDEwMCwgdGhpcy5tZXRoYW5lICsgMTYpO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAndGhhdycpO1xuICAgICAgdGhpcy5wdXNoVG9hc3QoXG4gICAgICAgICdBbmNpZW50IFNlYWJlZCBUaGF3JyxcbiAgICAgICAgJ1N1YnNlYSBjbGF0aHJhdGVzIGVydXB0LCByZWxlYXNpbmcgYSBzdWRkZW4gTWV0aGFuZSBncmVlbmhvdXNlIHNwaWtlIScsXG4gICAgICAgICd3YXJtJyxcbiAgICAgICAgNC42XG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ2V2ZW50U3Bhd25lZCcsIGV2KTtcbiAgICByZXR1cm4gZXY7XG4gIH1cblxuICBzdGVwKHJhd0R0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBUaXRsZSBzY3JlZW4gc3RpbGwgZ2VudGx5IGFuaW1hdGVzIGNvbG9ueSBkcmlmdCAmIHBoYXNlXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHJhd0R0LCAwLjA1KTtcbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbG9uaWVzKSB7XG4gICAgICAgIGMucGhhc2UgKz0gZHQgKiAxLjk7XG4gICAgICAgIGMueCArPSBjLnZ4ICogZHQgKiAwLjU7XG4gICAgICAgIGMueSArPSBjLnZ5ICogZHQgKiAwLjU7XG4gICAgICAgIGlmIChjLnggPCAwLjEyIHx8IGMueCA+IDAuODgpIGMudnggKj0gLTE7XG4gICAgICAgIGlmIChjLnkgPCAwLjIgfHwgYy55ID4gMC44KSBjLnZ5ICo9IC0xO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHJhd0R0LCAwLjA1KSAqIHRoaXMuc3BlZWQ7XG4gICAgdGhpcy5zdGF0cy5lbGFwc2VkU2Vjb25kcyArPSBkdDtcbiAgICB0aGlzLmVyYU1hID0gTWF0aC5tYXgoMjEwMCwgMjQ1MCAtIHRoaXMuc3RhdHMuZWxhcHNlZFNlY29uZHMgKiAxLjQpO1xuXG4gICAgaWYgKHRoaXMuYWN0aXZlVG9hc3QpIHtcbiAgICAgIHRoaXMuYWN0aXZlVG9hc3QucmVtYWluaW5nIC09IHJhd0R0O1xuICAgICAgaWYgKHRoaXMuYWN0aXZlVG9hc3QucmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5hY3RpdmVUb2FzdCA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLnNub3diYWxsV2FybmluZ0Nvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5zbm93YmFsbFdhcm5pbmdDb29sZG93biAtPSBkdDtcbiAgICB9XG5cbiAgICAvLyAxLiBVcGRhdGUgZHluYW1pYyBnZW9sb2dpY2FsIGV2ZW50c1xuICAgIHRoaXMucmlmdFRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnJpZnRUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnNwYXduRXZlbnQoJ3RlY3RvbmljX3JpZnQnKTtcbiAgICAgIHRoaXMucmlmdFRpbWVyID0gMjYgKyB0aGlzLnJhbmQoKSAqIDE0O1xuICAgIH1cblxuICAgIHRoaXMudGhhd1RpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnRoYXdUaW1lciA8PSAwKSB7XG4gICAgICAvLyBTZWFiZWQgdGhhd3MgdHJpZ2dlciByZWFkaWx5IHdoZW4gd2FybSBvciBvY2Nhc2lvbmFsbHkgYXMgdGhlcm1hbCByZWxpZWZcbiAgICAgIGlmICh0aGlzLnRlbXBlcmF0dXJlQyA+IDEwIHx8ICh0aGlzLnRlbXBlcmF0dXJlQyA8IC0yICYmIHRoaXMucmFuZCgpIDwgMC42KSkge1xuICAgICAgICB0aGlzLnNwYXduRXZlbnQoJ3NlYWJlZF90aGF3Jyk7XG4gICAgICB9XG4gICAgICB0aGlzLnRoYXdUaW1lciA9IDI0ICsgdGhpcy5yYW5kKCkgKiAxNjtcbiAgICB9XG5cbiAgICBsZXQgcmlmdElyb25HYWluID0gMDtcbiAgICBsZXQgcmlmdEdsb2JhbEhlYXQgPSAwO1xuICAgIGxldCB0aGF3TWV0aGFuZUdhaW4gPSAwO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZXZlbnRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBldiA9IHRoaXMuZXZlbnRzW2ldO1xuICAgICAgZXYucmVtYWluaW5nIC09IGR0O1xuICAgICAgY29uc3QgZmFkZUluID0gTWF0aC5taW4oMSwgKGV2LmR1cmF0aW9uIC0gZXYucmVtYWluaW5nKSAvIDEuNSk7XG4gICAgICBjb25zdCBmYWRlT3V0ID0gTWF0aC5taW4oMSwgZXYucmVtYWluaW5nIC8gMi4wKTtcbiAgICAgIGV2LmludGVuc2l0eSA9IE1hdGgubWF4KDAsIE1hdGgubWluKGZhZGVJbiwgZmFkZU91dCkpO1xuICAgICAgaWYgKGV2LmtpbmQgPT09ICd0ZWN0b25pY19yaWZ0Jykge1xuICAgICAgICByaWZ0SXJvbkdhaW4gKz0gMi4zNSAqIGV2LmludGVuc2l0eTtcbiAgICAgICAgcmlmdEdsb2JhbEhlYXQgKz0gMi40ICogZXYuaW50ZW5zaXR5O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhhd01ldGhhbmVHYWluICs9IDEuOSAqIGV2LmludGVuc2l0eTtcbiAgICAgIH1cbiAgICAgIGlmIChldi5yZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLmV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gUmVmcmVzaCBzeW1iaW90aWMgcmVzaXN0YW5jZSBmbGFncyBvbiBjb2xvbmllc1xuICAgIGNvbnN0IGNvbG9ueUJ5SWQgPSBuZXcgTWFwPG51bWJlciwgQ29sb255PigpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbG9uaWVzKSB7XG4gICAgICBjb2xvbnlCeUlkLnNldChjLmlkLCBjKTtcbiAgICAgIGMuc3ltYmlvdGljTzJSZXNpc3QgPSBmYWxzZTtcbiAgICAgIGMuc3ltYmlvdGljQ29sZFJlc2lzdCA9IGZhbHNlO1xuICAgICAgYy5zeW1iaW90aWNFbmVyZ3lCb29zdCA9IGZhbHNlO1xuICAgICAgYy53YXJtZWRCeVJpZnQgPSBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBtYXhSYW5nZSA9IHRoaXMuZ2V0TGlua1JhbmdlKCkgKiAxLjI1O1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmxpbmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBsaW5rID0gdGhpcy5saW5rc1tpXTtcbiAgICAgIGNvbnN0IGEgPSBjb2xvbnlCeUlkLmdldChsaW5rLmFJZCk7XG4gICAgICBjb25zdCBiID0gY29sb255QnlJZC5nZXQobGluay5iSWQpO1xuICAgICAgaWYgKCFhIHx8ICFiIHx8IE1hdGguaHlwb3QoYS54IC0gYi54LCBhLnkgLSBiLnkpID4gbWF4UmFuZ2UpIHtcbiAgICAgICAgdGhpcy5saW5rcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgbGluay5hZ2UgKz0gZHQ7XG4gICAgICAvLyBTaGFyZSByZXNpc3RhbmNlcyBhY3Jvc3Mgc3RyYWluc1xuICAgICAgaWYgKGEudHlwZSA9PT0gJ2N5YW5vYmFjdGVyaWEnIHx8IGEudHlwZSA9PT0gJ2lyb25fb3hpZGl6ZXInIHx8IGEudHlwZSA9PT0gJ2Flcm9iZScpIHtcbiAgICAgICAgYi5zeW1iaW90aWNPMlJlc2lzdCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAoYi50eXBlID09PSAnY3lhbm9iYWN0ZXJpYScgfHwgYi50eXBlID09PSAnaXJvbl9veGlkaXplcicgfHwgYi50eXBlID09PSAnYWVyb2JlJykge1xuICAgICAgICBhLnN5bWJpb3RpY08yUmVzaXN0ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChhLnR5cGUgPT09ICdtZXRoYW5vZ2VuJyB8fCBhLnR5cGUgPT09ICdpcm9uX294aWRpemVyJykge1xuICAgICAgICBiLnN5bWJpb3RpY0NvbGRSZXNpc3QgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKGIudHlwZSA9PT0gJ21ldGhhbm9nZW4nIHx8IGIudHlwZSA9PT0gJ2lyb25fb3hpZGl6ZXInKSB7XG4gICAgICAgIGEuc3ltYmlvdGljQ29sZFJlc2lzdCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAoYS50eXBlICE9PSBiLnR5cGUpIHtcbiAgICAgICAgYS5zeW1iaW90aWNFbmVyZ3lCb29zdCA9IHRydWU7XG4gICAgICAgIGIuc3ltYmlvdGljRW5lcmd5Qm9vc3QgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIEFnZ3JlZ2F0ZSBjb2xvbnkgY2hlbWlzdHJ5ICYgZW5lcmd5XG4gICAgY29uc3QgaGFzTzJUb2wgPSB0aGlzLnVubG9ja2VkTXV0YXRpb25zLmhhcygnbzJfdG9sZXJhbmNlJyk7XG4gICAgY29uc3QgaGFzU3ltYlBsdXMgPSB0aGlzLnVubG9ja2VkTXV0YXRpb25zLmhhcygnc3ltYmlvdGljX21lbWJyYW5lJyk7XG4gICAgY29uc3QgaGFzQ3J5byA9IHRoaXMudW5sb2NrZWRNdXRhdGlvbnMuaGFzKCdjcnlvX2FkYXB0YXRpb24nKTtcbiAgICBjb25zdCBoYXNBZXJvYmljID0gdGhpcy51bmxvY2tlZE11dGF0aW9ucy5oYXMoJ2Flcm9iaWNfcmVzcGlyYXRpb24nKTtcblxuICAgIGNvbnN0IGNvbGRTbG93ZG93biA9IDEgLSB0aGlzLmZyZWV6ZUxldmVsICogKGhhc0NyeW8gPyAwLjI0IDogMC41Mik7XG5cbiAgICBsZXQgZ3Jvc3NPMlByb2QgPSAwO1xuICAgIGxldCBvMkJpb0NvbnN1bXB0aW9uID0gMDtcbiAgICBsZXQgY2g0UHJvZCA9IDA7XG4gICAgbGV0IGZlQmlvQnVmZmVyID0gMDtcbiAgICBsZXQgdG90YWxFbmVyZ3lSYXRlID0gMC44NTsgLy8gU21hbGwgYmFzZWxpbmUgZ2VvdGhlcm1hbC9zb2xhciB0cmlja2xlXG4gICAgbGV0IGFlcm9iZUNvdW50ID0gMDtcblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbG9uaWVzKSB7XG4gICAgICBjb25zdCBjZmcgPSBNSUNST0JFX0NPTkZJR1NbYy50eXBlXTtcbiAgICAgIGNvbnN0IHZpZ29yID0gTWF0aC5tYXgoMC4yNSwgYy5oZWFsdGggLyBjLm1heEhlYWx0aCk7XG5cbiAgICAgIC8vIENoZWNrIHJpZnQgd2FybXRoXG4gICAgICBmb3IgKGNvbnN0IGV2IG9mIHRoaXMuZXZlbnRzKSB7XG4gICAgICAgIGlmIChldi5raW5kID09PSAndGVjdG9uaWNfcmlmdCcgJiYgTWF0aC5oeXBvdChjLnggLSBldi54LCBjLnkgLSBldi55KSA8PSBldi5yYWRpdXMgKiAxLjE1KSB7XG4gICAgICAgICAgYy53YXJtZWRCeVJpZnQgPSB0cnVlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGxvY2FsQWN0aXZpdHkgPSB2aWdvciAqIChjLndhcm1lZEJ5UmlmdCA/IDEuMTIgOiBjb2xkU2xvd2Rvd24pO1xuICAgICAgY29uc3Qgc3ltYk11bHQgPSBjLnN5bWJpb3RpY0VuZXJneUJvb3N0ID8gKGhhc1N5bWJQbHVzID8gMS4zMiA6IDEuMTYpIDogMS4wO1xuXG4gICAgICBpZiAoY2ZnLm8yUmF0ZSA+IDApIGdyb3NzTzJQcm9kICs9IGNmZy5vMlJhdGUgKiBsb2NhbEFjdGl2aXR5O1xuICAgICAgZWxzZSBpZiAoY2ZnLm8yUmF0ZSA8IDApIG8yQmlvQ29uc3VtcHRpb24gKz0gLWNmZy5vMlJhdGUgKiBsb2NhbEFjdGl2aXR5O1xuXG4gICAgICBjaDRQcm9kICs9IGNmZy5jaDRSYXRlICogbG9jYWxBY3Rpdml0eTtcbiAgICAgIGZlQmlvQnVmZmVyICs9IGNmZy5mZUJ1ZmZlciAqIGxvY2FsQWN0aXZpdHk7XG5cbiAgICAgIGxldCBlUmF0ZSA9IGNmZy5lbmVyZ3lSYXRlICogbG9jYWxBY3Rpdml0eSAqIHN5bWJNdWx0O1xuICAgICAgaWYgKGMudHlwZSA9PT0gJ2Flcm9iZScpIHtcbiAgICAgICAgYWVyb2JlQ291bnQgKz0gMTtcbiAgICAgICAgLy8gQWVyb2JlcyB0aHJpdmUgb24gYWJ1bmRhbnQgTzJcbiAgICAgICAgZVJhdGUgKj0gMC42ICsgTWF0aC5taW4oMS40LCB0aGlzLm8yIC8gNDUpO1xuICAgICAgfSBlbHNlIGlmIChoYXNBZXJvYmljICYmIGMuc3ltYmlvdGljRW5lcmd5Qm9vc3QgJiYgdGhpcy5vMiA+IDIyKSB7XG4gICAgICAgIGVSYXRlICo9IDEuMjtcbiAgICAgIH1cbiAgICAgIHRvdGFsRW5lcmd5UmF0ZSArPSBlUmF0ZTtcbiAgICB9XG5cbiAgICAvLyA0LiBDaGVtaWNhbCByZWFjdGlvbnM6IElyb24gU2luayArIE8yICsgTWV0aGFuZSBHcmVlbmhvdXNlXG4gICAgLy8gRGlzc29sdmVkIElyb24gYWJzb3JicyB2ZW50ZWQgTzIgdW50aWwgdGhlIGlyb24gc2luayBzYXR1cmF0ZXMvZGVwbGV0ZXMhXG4gICAgY29uc3QgaXJvbkNhcHR1cmVSYXRpbyA9ICh0aGlzLmlyb25TaW5rIC8gMTAwKSAqIDAuNzIgKyBNYXRoLm1pbigwLjIyLCBmZUJpb0J1ZmZlciAqIDAuMDYpO1xuICAgIGNvbnN0IG8yQWJzb3JiZWRCeUlyb24gPSBncm9zc08yUHJvZCAqIE1hdGgubWluKDAuOTIsIGlyb25DYXB0dXJlUmF0aW8pO1xuICAgIGNvbnN0IGZyZWVPMk5ldCA9IGdyb3NzTzJQcm9kIC0gbzJBYnNvcmJlZEJ5SXJvbiAtIG8yQmlvQ29uc3VtcHRpb247XG5cbiAgICAvLyBJcm9uIGRlcGxldGVzIGFzIGl0IHJ1c3RzIHdpdGggTzIsIHJlcGxlbmlzaGVkIGJ5IFRlY3RvbmljIFJpZnRzIGFuZCBJcm9uLU94aWRpemVyIGN5Y2xpbmdcbiAgICBjb25zdCBpcm9uUnVzdERyYXcgPSBvMkFic29yYmVkQnlJcm9uICogMC41ODtcbiAgICB0aGlzLmlyb25TaW5rID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0aGlzLmlyb25TaW5rICsgKHJpZnRJcm9uR2FpbiArIGZlQmlvQnVmZmVyICogMC4zNSAtIGlyb25SdXN0RHJhdykgKiBkdCkpO1xuXG4gICAgLy8gRnJlZSBPMiByZWFjdHMgd2l0aCBNZXRoYW5lOiBDSDQgKyAyIE8yIC0+IENPMiArIDIgSDJPIChjb2xsYXBzaW5nIGdyZWVuaG91c2UhKVxuICAgIGNvbnN0IG1ldGhhbmVPeGlkYXRpb24gPSAodGhpcy5vMiAvIDEwMCkgKiAodGhpcy5tZXRoYW5lIC8gMTAwKSAqIDExLjU7XG4gICAgY29uc3QgbzJEZWNheSA9IHRoaXMubzIgKiAwLjAxMjtcbiAgICB0aGlzLm8yID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0aGlzLm8yICsgKGZyZWVPMk5ldCAtIG1ldGhhbmVPeGlkYXRpb24gKiAwLjI0IC0gbzJEZWNheSkgKiBkdCkpO1xuXG4gICAgLy8gTWV0aGFuZSBiYWxhbmNlXG4gICAgY29uc3QgbmF0dXJhbENoNERlY2F5ID0gMC43NSArICh0aGlzLm1ldGhhbmUgLyAxMDApICogMC44NTtcbiAgICB0aGlzLm1ldGhhbmUgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHRoaXMubWV0aGFuZSArIChjaDRQcm9kICsgdGhhd01ldGhhbmVHYWluIC0gbWV0aGFuZU94aWRhdGlvbiAtIG5hdHVyYWxDaDREZWNheSkgKiBkdCkpO1xuXG4gICAgLy8gR2xvYmFsIFRlbXBlcmF0dXJlIGRyaXZlbiBieSBNZXRoYW5lIEdyZWVuaG91c2UgKyBSaWZ0IGhlYXQgKyBtaW5vciBPMiBhbGJlZG8gZmVlZGJhY2tcbiAgICBjb25zdCB0YXJnZXRUZW1wID0gLTI2ICsgKHRoaXMubWV0aGFuZSAvIDEwMCkgKiA1OCArIHJpZnRHbG9iYWxIZWF0IC0gKHRoaXMuZnJlZXplTGV2ZWwgKiA2LjUpO1xuICAgIHRoaXMudGVtcGVyYXR1cmVDICs9ICh0YXJnZXRUZW1wIC0gdGhpcy50ZW1wZXJhdHVyZUMpICogTWF0aC5taW4oMSwgZHQgKiAwLjQyKTtcbiAgICB0aGlzLnRlbXBlcmF0dXJlQyA9IE1hdGgubWF4KC0zNSwgTWF0aC5taW4oMzgsIHRoaXMudGVtcGVyYXR1cmVDKSk7XG5cbiAgICAvLyBTbm93YmFsbCBFYXJ0aCBmcmVlemUgcHJvZ3Jlc3Npb24gKGNyZWVwcyBpbiB3aGVuIFRlbXAgPCAwIEMsIHRoYXdzIHdoZW4gVGVtcCA+IDEgQylcbiAgICBpZiAodGhpcy50ZW1wZXJhdHVyZUMgPCAwKSB7XG4gICAgICBjb25zdCBmcmVlemVSYXRlID0gTWF0aC5taW4oMC4xNCwgKC10aGlzLnRlbXBlcmF0dXJlQyAvIDI0KSAqIDAuMDg1KTtcbiAgICAgIHRoaXMuZnJlZXplTGV2ZWwgPSBNYXRoLm1pbigxLCB0aGlzLmZyZWV6ZUxldmVsICsgZnJlZXplUmF0ZSAqIGR0KTtcbiAgICAgIGlmICghdGhpcy5zbm93YmFsbFdhc0FjdGl2ZSAmJiB0aGlzLmZyZWV6ZUxldmVsID4gMC4xNCkge1xuICAgICAgICB0aGlzLnNub3diYWxsV2FzQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgaWYgKHRoaXMuc25vd2JhbGxXYXJuaW5nQ29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIHRoaXMuc25vd2JhbGxXYXJuaW5nQ29vbGRvd24gPSAxODtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdmcm9zdCcpO1xuICAgICAgICAgIHRoaXMucHVzaFRvYXN0KFxuICAgICAgICAgICAgJ1Nub3diYWxsIEVhcnRoIEFkdmFuY2luZycsXG4gICAgICAgICAgICAnTWV0aGFuZSBjb2xsYXBzZWQhIEFkZCBNZXRoYW5vZ2VucywgcGFpciBjb2xvbmllcywgb3IgZXZvbHZlIENyeW8tQWRhcHRhdGlvbi4nLFxuICAgICAgICAgICAgJ2NvbGQnLFxuICAgICAgICAgICAgNS4yXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB0aGF3UmF0ZSA9IDAuMDU1ICsgKHRoaXMudGVtcGVyYXR1cmVDIC8gMjIpICogMC4wODtcbiAgICAgIHRoaXMuZnJlZXplTGV2ZWwgPSBNYXRoLm1heCgwLCB0aGlzLmZyZWV6ZUxldmVsIC0gdGhhd1JhdGUgKiBkdCk7XG4gICAgICBpZiAodGhpcy5mcmVlemVMZXZlbCA8IDAuMDYpIHtcbiAgICAgICAgdGhpcy5zbm93YmFsbFdhc0FjdGl2ZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRyYWNrIHN0YXRzXG4gICAgdGhpcy5zdGF0cy5wZWFrTzIgPSBNYXRoLm1heCh0aGlzLnN0YXRzLnBlYWtPMiwgdGhpcy5vMik7XG4gICAgdGhpcy5zdGF0cy5sb3dlc3RUZW1wID0gTWF0aC5taW4odGhpcy5zdGF0cy5sb3dlc3RUZW1wLCB0aGlzLnRlbXBlcmF0dXJlQyk7XG5cbiAgICAvLyBVcGRhdGUgQmlvLUVuZXJneVxuICAgIHRoaXMuZW5lcmd5UmF0ZSA9IHRvdGFsRW5lcmd5UmF0ZTtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIHRvdGFsRW5lcmd5UmF0ZSAqIGR0KTtcblxuICAgIC8vIDUuIFVwZGF0ZSBjb2xvbmllczogZHJpZnQsIE8yIHRveGljaXR5LCBjb2xkIHN0cmVzcywgcmVnZW5lcmF0aW9uXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY29sb25pZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNvbG9uaWVzW2ldO1xuICAgICAgY29uc3QgY2ZnID0gTUlDUk9CRV9DT05GSUdTW2MudHlwZV07XG4gICAgICBjLmFnZSArPSBkdDtcbiAgICAgIGMucGhhc2UgKz0gZHQgKiAoMi40ICogY29sZFNsb3dkb3duKTtcbiAgICAgIGlmIChjLnB1bHNlRmxhc2ggPiAwKSBjLnB1bHNlRmxhc2ggPSBNYXRoLm1heCgwLCBjLnB1bHNlRmxhc2ggLSBkdCAqIDIuMik7XG5cbiAgICAgIC8vIEdlbnRsZSBvY2VhbiBjdXJyZW50IGRyaWZ0ICsgc29mdCByZXB1bHNpb24gc28gY29sb25pZXMgc3RheSBsZWdpYmxlXG4gICAgICBsZXQgZnggPSAwO1xuICAgICAgbGV0IGZ5ID0gMDtcbiAgICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy5jb2xvbmllcykge1xuICAgICAgICBpZiAob3RoZXIuaWQgPT09IGMuaWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkeCA9IGMueCAtIG90aGVyLng7XG4gICAgICAgIGNvbnN0IGR5ID0gYy55IC0gb3RoZXIueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGRpc3QgPiAwLjAwMSAmJiBkaXN0IDwgMC4wNzUpIHtcbiAgICAgICAgICBjb25zdCBwdXNoID0gKDAuMDc1IC0gZGlzdCkgKiAwLjE0O1xuICAgICAgICAgIGZ4ICs9IChkeCAvIGRpc3QpICogcHVzaDtcbiAgICAgICAgICBmeSArPSAoZHkgLyBkaXN0KSAqIHB1c2g7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIC8vIEdlbnRsZSBzcHJpbmcgYWxvbmcgc3ltYmlvc2lzIGxpbmtzIHNvIHBhaXJzIHN0YXkgaW4gZnJpZW5kbHkgbmVpZ2hib3Job29kXG4gICAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5saW5rcykge1xuICAgICAgICBpZiAobC5hSWQgPT09IGMuaWQgfHwgbC5iSWQgPT09IGMuaWQpIHtcbiAgICAgICAgICBjb25zdCBwYXJ0bmVyID0gY29sb255QnlJZC5nZXQobC5hSWQgPT09IGMuaWQgPyBsLmJJZCA6IGwuYUlkKTtcbiAgICAgICAgICBpZiAocGFydG5lcikge1xuICAgICAgICAgICAgY29uc3QgZHggPSBwYXJ0bmVyLnggLSBjLng7XG4gICAgICAgICAgICBjb25zdCBkeSA9IHBhcnRuZXIueSAtIGMueTtcbiAgICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgICAgICBjb25zdCBpZGVhbCA9IHRoaXMuZ2V0TGlua1JhbmdlKCkgKiAwLjcyO1xuICAgICAgICAgICAgaWYgKGRpc3QgPiBpZGVhbCkge1xuICAgICAgICAgICAgICBmeCArPSAoZHggLyBkaXN0KSAqIChkaXN0IC0gaWRlYWwpICogMC4wOTtcbiAgICAgICAgICAgICAgZnkgKz0gKGR5IC8gZGlzdCkgKiAoZGlzdCAtIGlkZWFsKSAqIDAuMDk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGMudnggPSAoYy52eCArIGZ4ICogZHQpICogMC45OTI7XG4gICAgICBjLnZ5ID0gKGMudnkgKyBmeSAqIGR0KSAqIDAuOTkyO1xuICAgICAgY29uc3Qgc3BkID0gTWF0aC5oeXBvdChjLnZ4LCBjLnZ5KTtcbiAgICAgIGlmIChzcGQgPiAwLjAxMikge1xuICAgICAgICBjLnZ4ID0gKGMudnggLyBzcGQpICogMC4wMTI7XG4gICAgICAgIGMudnkgPSAoYy52eSAvIHNwZCkgKiAwLjAxMjtcbiAgICAgIH1cblxuICAgICAgYy54ICs9IGMudnggKiBkdCAqIGNvbGRTbG93ZG93bjtcbiAgICAgIGMueSArPSBjLnZ5ICogZHQgKiBjb2xkU2xvd2Rvd247XG5cbiAgICAgIGlmIChjLnggPCAwLjA4KSB7XG4gICAgICAgIGMueCA9IDAuMDg7XG4gICAgICAgIGMudnggPSBNYXRoLmFicyhjLnZ4KTtcbiAgICAgIH0gZWxzZSBpZiAoYy54ID4gMC45Mikge1xuICAgICAgICBjLnggPSAwLjkyO1xuICAgICAgICBjLnZ4ID0gLU1hdGguYWJzKGMudngpO1xuICAgICAgfVxuICAgICAgaWYgKGMueSA8IDAuMTUpIHtcbiAgICAgICAgYy55ID0gMC4xNTtcbiAgICAgICAgYy52eSA9IE1hdGguYWJzKGMudnkpO1xuICAgICAgfSBlbHNlIGlmIChjLnkgPiAwLjg0KSB7XG4gICAgICAgIGMueSA9IDAuODQ7XG4gICAgICAgIGMudnkgPSAtTWF0aC5hYnMoYy52eSk7XG4gICAgICB9XG5cbiAgICAgIC8vIE94eWdlbiB0b3hpY2l0eSBvbiB1bnByb3RlY3RlZCBhbmFlcm9iZXNcbiAgICAgIGxldCBvMkRhbWFnZSA9IDA7XG4gICAgICBpZiAoY2ZnLm8yU2Vuc2l0aXZpdHkgPiAwICYmIHRoaXMubzIgPiAyMikge1xuICAgICAgICBsZXQgcmVzaXN0ID0gMS4wO1xuICAgICAgICBpZiAoaGFzTzJUb2wpIHJlc2lzdCAqPSAwLjQ1O1xuICAgICAgICBpZiAoYy5zeW1iaW90aWNPMlJlc2lzdCkgcmVzaXN0ICo9IDAuNDU7XG4gICAgICAgIG8yRGFtYWdlID0gKCh0aGlzLm8yIC0gMjIpIC8gMjYpICogNS4yICogY2ZnLm8yU2Vuc2l0aXZpdHkgKiByZXNpc3Q7XG4gICAgICB9XG4gICAgICAvLyBBZXJvYmVzIHN0YXJ2ZSBpZiBPMiBpcyBuZWFybHkgemVyb1xuICAgICAgaWYgKGMudHlwZSA9PT0gJ2Flcm9iZScgJiYgdGhpcy5vMiA8IDEyKSB7XG4gICAgICAgIG8yRGFtYWdlICs9ICgxMiAtIHRoaXMubzIpICogMC4zNTtcbiAgICAgIH1cbiAgICAgIGMuc3RyZXNzTzIgPSBNYXRoLm1pbigxLCBvMkRhbWFnZSAvIDUuNSk7XG5cbiAgICAgIC8vIEdsYWNpYWwgY29sZCBkYW1hZ2UgZHVyaW5nIGRlZXAgU25vd2JhbGwgRWFydGhcbiAgICAgIGxldCBjb2xkRGFtYWdlID0gMDtcbiAgICAgIGlmICh0aGlzLmZyZWV6ZUxldmVsID4gMC4yNSAmJiAhYy53YXJtZWRCeVJpZnQpIHtcbiAgICAgICAgbGV0IGNvbGRSZXNpc3QgPSAxLjA7XG4gICAgICAgIGlmIChoYXNDcnlvKSBjb2xkUmVzaXN0ICo9IDAuNDg7XG4gICAgICAgIGlmIChjLnN5bWJpb3RpY0NvbGRSZXNpc3QpIGNvbGRSZXNpc3QgKj0gMC41MjtcbiAgICAgICAgaWYgKGMudHlwZSA9PT0gJ2Flcm9iZScpIGNvbGRSZXNpc3QgKj0gMC43MjtcbiAgICAgICAgY29sZERhbWFnZSA9ICh0aGlzLmZyZWV6ZUxldmVsIC0gMC4yNSkgKiA2LjQgKiBjb2xkUmVzaXN0O1xuICAgICAgfVxuICAgICAgYy5zdHJlc3NDb2xkID0gTWF0aC5taW4oMSwgY29sZERhbWFnZSAvIDQuMCk7XG5cbiAgICAgIC8vIE5hdHVyYWwgcmVjb3Zlcnkgd2hlbiBjb25kaXRpb25zIGFyZSBoZWFsdGh5XG4gICAgICBsZXQgcmVnZW4gPSAwO1xuICAgICAgaWYgKG8yRGFtYWdlIDwgMC44ICYmIGNvbGREYW1hZ2UgPCAwLjgpIHtcbiAgICAgICAgcmVnZW4gPSAxLjkgKyAoYy5zeW1iaW90aWNFbmVyZ3lCb29zdCAmJiBoYXNTeW1iUGx1cyA/IDAuOSA6IDApICsgKGMud2FybWVkQnlSaWZ0ID8gMC44IDogMCk7XG4gICAgICB9XG5cbiAgICAgIGMuaGVhbHRoICs9IChyZWdlbiAtIG8yRGFtYWdlIC0gY29sZERhbWFnZSkgKiBkdDtcbiAgICAgIGlmIChjLmhlYWx0aCA+IGMubWF4SGVhbHRoKSBjLmhlYWx0aCA9IGMubWF4SGVhbHRoO1xuXG4gICAgICBpZiAoYy5oZWFsdGggPD0gMCkge1xuICAgICAgICB0aGlzLmNvbG9uaWVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgdGhpcy5saW5rcyA9IHRoaXMubGlua3MuZmlsdGVyKChsKSA9PiBsLmFJZCAhPT0gYy5pZCAmJiBsLmJJZCAhPT0gYy5pZCk7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ29sb255SWQgPT09IGMuaWQpIHRoaXMuc2VsZWN0ZWRDb2xvbnlJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuc3RhdHMuY29sb25pZXNMb3N0ICs9IDE7XG4gICAgICAgIHRoaXMuZW1pdCgnY29sb255UmVtb3ZlZCcsIGMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIEFlcm9iaWMgQmlvc3BoZXJlIFZpY3RvcnkgUHJvZ3Jlc3NcbiAgICBjb25zdCBhZXJvYmljVGhyaXZpbmcgPVxuICAgICAgaGFzQWVyb2JpYyAmJlxuICAgICAgYWVyb2JlQ291bnQgPj0gMyAmJlxuICAgICAgdGhpcy5vMiA+PSAzOCAmJlxuICAgICAgdGhpcy50ZW1wZXJhdHVyZUMgPj0gMCAmJlxuICAgICAgdGhpcy5mcmVlemVMZXZlbCA8IDAuMzU7XG5cbiAgICBpZiAoYWVyb2JpY1Rocml2aW5nKSB7XG4gICAgICBjb25zdCByYXRlID0gMi42ICsgTWF0aC5taW4oMy41LCAoYWVyb2JlQ291bnQgLSAyKSAqIDAuODUpICsgKHRoaXMubzIgPj0gNDggPyAxLjEgOiAwKTtcbiAgICAgIHRoaXMuYWVyb2JpY1Byb2dyZXNzID0gTWF0aC5taW4oMTAwLCB0aGlzLmFlcm9iaWNQcm9ncmVzcyArIHJhdGUgKiBkdCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFlcm9iaWNQcm9ncmVzcyA+IDAgJiYgKGFlcm9iZUNvdW50ID09PSAwIHx8IHRoaXMuZnJlZXplTGV2ZWwgPiAwLjY1KSkge1xuICAgICAgdGhpcy5hZXJvYmljUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCB0aGlzLmFlcm9iaWNQcm9ncmVzcyAtIDEuMiAqIGR0KTtcbiAgICB9XG5cbiAgICAvLyA3LiBXaW4gLyBMb3NzIENoZWNrc1xuICAgIGlmICh0aGlzLmFlcm9iaWNQcm9ncmVzcyA+PSAxMDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAndmljdG9yeScpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jb2xvbmllcy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMubG9zc1JlYXNvbiA9XG4gICAgICAgIHRoaXMuZnJlZXplTGV2ZWwgPiAwLjU1XG4gICAgICAgICAgPyAnUGVybWFuZW50IFNub3diYWxsIEVhcnRoIGZyb3plIHRoZSBQcmVjYW1icmlhbiBvY2VhbiBzb2xpZC4nXG4gICAgICAgICAgOiAnVW5jaGVja2VkIE94eWdlbiB0b3hpY2l0eSB3aXBlZCBvdXQgdGhlIGFuYWVyb2JpYyBiaW9zcGhlcmUuJztcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NvbGxhcHNlJyk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfVxuXG4gIGdldFNuYXBzaG90KCk6IFNpbVNuYXBzaG90IHtcbiAgICBjb25zdCBhZXJvYmVDb3VudCA9IHRoaXMuY29sb25pZXMuZmlsdGVyKChjKSA9PiBjLnR5cGUgPT09ICdhZXJvYmUnKS5sZW5ndGg7XG4gICAgY29uc3Qgc2NvcmUgPSBNYXRoLnJvdW5kKFxuICAgICAgdGhpcy5hZXJvYmljUHJvZ3Jlc3MgKiAxMCArXG4gICAgICAgIHRoaXMuY29sb25pZXMubGVuZ3RoICogMjUgK1xuICAgICAgICB0aGlzLnVubG9ja2VkTXV0YXRpb25zLnNpemUgKiAxMjAgK1xuICAgICAgICB0aGlzLmxpbmtzLmxlbmd0aCAqIDQwXG4gICAgKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBzcGVlZDogdGhpcy5zcGVlZCxcbiAgICAgIHNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMuY29sb25pZXMubGVuZ3RoLFxuICAgICAgZXJhTWE6IE1hdGgucm91bmQodGhpcy5lcmFNYSksXG4gICAgICBvMjogTWF0aC5yb3VuZCh0aGlzLm8yICogMTApIC8gMTAsXG4gICAgICBpcm9uU2luazogTWF0aC5yb3VuZCh0aGlzLmlyb25TaW5rICogMTApIC8gMTAsXG4gICAgICBtZXRoYW5lOiBNYXRoLnJvdW5kKHRoaXMubWV0aGFuZSAqIDEwKSAvIDEwLFxuICAgICAgdGVtcGVyYXR1cmVDOiBNYXRoLnJvdW5kKHRoaXMudGVtcGVyYXR1cmVDICogMTApIC8gMTAsXG4gICAgICBmcmVlemVMZXZlbDogTWF0aC5yb3VuZCh0aGlzLmZyZWV6ZUxldmVsICogMTAwMCkgLyAxMDAwLFxuICAgICAgYWVyb2JpY1Byb2dyZXNzOiBNYXRoLnJvdW5kKHRoaXMuYWVyb2JpY1Byb2dyZXNzICogMTApIC8gMTAsXG4gICAgICBlbmVyZ3k6IE1hdGguZmxvb3IodGhpcy5lbmVyZ3kpLFxuICAgICAgbWF4RW5lcmd5OiB0aGlzLm1heEVuZXJneSxcbiAgICAgIGVuZXJneVJhdGU6IE1hdGgucm91bmQodGhpcy5lbmVyZ3lSYXRlICogMTApIC8gMTAsXG4gICAgICBjb2xvbnlDb3VudDogdGhpcy5jb2xvbmllcy5sZW5ndGgsXG4gICAgICBhZXJvYmVDb3VudCxcbiAgICAgIGxpbmtDb3VudDogdGhpcy5saW5rcy5sZW5ndGgsXG4gICAgICB1bmxvY2tlZE11dGF0aW9uczogQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkTXV0YXRpb25zKSxcbiAgICAgIHNlbGVjdGVkVG9vbDogdGhpcy5zZWxlY3RlZFRvb2wsXG4gICAgICBzZWxlY3RlZENvbG9ueUlkOiB0aGlzLnNlbGVjdGVkQ29sb255SWQsXG4gICAgICBhY3RpdmVUb2FzdDogdGhpcy5hY3RpdmVUb2FzdCA/IHsgLi4udGhpcy5hY3RpdmVUb2FzdCB9IDogbnVsbCxcbiAgICAgIHNub3diYWxsQWN0aXZlOiB0aGlzLmZyZWV6ZUxldmVsID4gMC4xNCxcbiAgICAgIGxvc3NSZWFzb246IHRoaXMubG9zc1JlYXNvbixcbiAgICAgIHN0YXRzOiB7IC4uLnRoaXMuc3RhdHMgfSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBlbmVyZ3k6IE1hdGguZmxvb3IodGhpcy5lbmVyZ3kpLFxuICAgICAgICBjb2xvbmllczogdGhpcy5jb2xvbmllcy5sZW5ndGgsXG4gICAgICAgIGFlcm9iZXM6IGFlcm9iZUNvdW50LFxuICAgICAgICBtdXRhdGlvbnM6IHRoaXMudW5sb2NrZWRNdXRhdGlvbnMuc2l6ZSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQmlvc3BoZXJlU2ltIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7XG4gIE1JQ1JPQkVfQ09ORklHUyxcbiAgTVVUQVRJT05fQ09ORklHUyxcbiAgTXV0YXRpb25JZCxcbiAgU2ltU25hcHNob3QsXG4gIFRvb2xJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBUb29sTWV0YSB7XG4gIGlkOiBUb29sSWQ7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGNvc3Q6IHN0cmluZztcbiAgaG90a2V5OiBzdHJpbmc7XG4gIGFjY2VudDogc3RyaW5nO1xuICB0b29sdGlwOiBzdHJpbmc7XG59XG5cbmNvbnN0IFRPT0xfTElTVDogVG9vbE1ldGFbXSA9IFtcbiAge1xuICAgIGlkOiAnY3lhbm9iYWN0ZXJpYScsXG4gICAgbGFiZWw6ICdDeWFubycsXG4gICAgY29zdDogJzE1RScsXG4gICAgaG90a2V5OiAnMScsXG4gICAgYWNjZW50OiAnIzE5ZTZhOCcsXG4gICAgdG9vbHRpcDogJ0N5YW5vYmFjdGVyaWEgKDE1RSk6IFByb2R1Y2VzIE8yICYgRW5lcmd5LiBUcmlnZ2VycyBHcmVhdCBPeGlkYXRpb24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWV0aGFub2dlbicsXG4gICAgbGFiZWw6ICdNZXRoYW5vJyxcbiAgICBjb3N0OiAnMTVFJyxcbiAgICBob3RrZXk6ICcyJyxcbiAgICBhY2NlbnQ6ICcjZDk3YmZmJyxcbiAgICB0b29sdGlwOiAnTWV0aGFub2dlbiAoMTVFKTogUHJvZHVjZXMgQ0g0IGdyZWVuaG91c2UgaGVhdC4gVnVsbmVyYWJsZSB0byBoaWdoIE8yLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2lyb25fb3hpZGl6ZXInLFxuICAgIGxhYmVsOiAnRmUtU2luaycsXG4gICAgY29zdDogJzIwRScsXG4gICAgaG90a2V5OiAnMycsXG4gICAgYWNjZW50OiAnI2ZmOGM0MicsXG4gICAgdG9vbHRpcDogJ0lyb24tT3hpZGl6ZXIgKDIwRSk6IEFic29yYnMgTzIgc3Bpa2VzICYgcmVpbmZvcmNlcyBJcm9uLU9jZWFuIHNpbmsuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWVyb2JlJyxcbiAgICBsYWJlbDogJ0Flcm9iZScsXG4gICAgY29zdDogJzI1RScsXG4gICAgaG90a2V5OiAnNCcsXG4gICAgYWNjZW50OiAnIzM4ZDZmZicsXG4gICAgdG9vbHRpcDogJ0Flcm9iaWMgUHJvdGlzdCAoMjVFKTogVW5sb2NrcyB2aWEgQWVyb2JpYyBSZXNwaXJhdGlvbi4gVGhyaXZlcyBvbiBPMiB0byB3aW4hJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3ltYmlvc2lzJyxcbiAgICBsYWJlbDogJ1BhaXInLFxuICAgIGNvc3Q6ICcxMEUnLFxuICAgIGhvdGtleTogJzUnLFxuICAgIGFjY2VudDogJyM2YmZmZWEnLFxuICAgIHRvb2x0aXA6ICdTeW1iaW9zaXMgTGluayAoMTBFKTogQ2xpY2sgb3IgZHJhZyBiZXR3ZWVuIDIgbmVpZ2hib3JzIHRvIHNoYXJlIE8yL2NvbGQgcmVzaXN0YW5jZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbnVydHVyZScsXG4gICAgbGFiZWw6ICdOdXJ0dXJlJyxcbiAgICBjb3N0OiAnOEUnLFxuICAgIGhvdGtleTogJzYnLFxuICAgIGFjY2VudDogJyM3YmZmYjUnLFxuICAgIHRvb2x0aXA6ICdOdXJ0dXJlICg4RSk6IFJlc3RvcmUgKzM4JSBoZWFsdGggdG8gYSBzdHJlc3NlZCBjb2xvbnkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3VsbCcsXG4gICAgbGFiZWw6ICdDdWxsJyxcbiAgICBjb3N0OiAnKzUwJScsXG4gICAgaG90a2V5OiAnNycsXG4gICAgYWNjZW50OiAnI2ZmNmI3YScsXG4gICAgdG9vbHRpcDogJ0N1bGwgQ29sb255OiBSZW1vdmUgYSBjb2xvbnkgKG9yIHJpZ2h0LWNsaWNrKSB0byByZWNsYWltIDUwJSBCaW8tRW5lcmd5LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSByZWFkb25seSBzaW06IEJpb3NwaGVyZVNpbTtcbiAgcHJpdmF0ZSByZWFkb25seSBhdWRpbzogQXVkaW9Db250cm9sbGVyO1xuICBwcml2YXRlIGxhc3RTY3JlZW4gPSAnJztcbiAgcHJpdmF0ZSBsYXN0VG9hc3RJZCA9IC0xO1xuICBwcml2YXRlIGxhc3RTeW5jTXMgPSAwO1xuXG4gIC8vIENhY2hlZCBET00gcmVmc1xuICBwcml2YXRlIHJvb3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnNwZWN0b3JFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvb2x0aXBCYXIhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIG8yVmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbzJCYXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZVZhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlQmFyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2g0VmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2g0QmFyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvZ1ZhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByb2dCYXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmVyZ3lWYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlcmFWYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXVzZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNwZWVkQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9vbEJ1dHRvbnMgPSBuZXcgTWFwPFRvb2xJZCwgSFRNTEJ1dHRvbkVsZW1lbnQ+KCk7XG4gIHByaXZhdGUgbXV0YXRpb25CdXR0b25zID0gbmV3IE1hcDxNdXRhdGlvbklkLCBIVE1MQnV0dG9uRWxlbWVudD4oKTtcblxuICBjb25zdHJ1Y3RvcihzaW06IEJpb3NwaGVyZVNpbSwgYXVkaW86IEF1ZGlvQ29udHJvbGxlcikge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmJ1aWxkRG9tKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRG9tKCk6IHZvaWQge1xuICAgIGNvbnN0IHJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpO1xuICAgIGlmICghcm9vdCkgdGhyb3cgbmV3IEVycm9yKCcjdWktcm9vdCBtaXNzaW5nIGluIGluZGV4Lmh0bWwnKTtcbiAgICB0aGlzLnJvb3RFbCA9IHJvb3Q7XG4gICAgdGhpcy5yb290RWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuXG4gICAgLy8gMS4gQWN0aXZlIEdhbWVwbGF5IEhVRFxuICAgIHRoaXMuaHVkRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLmh1ZEVsLmNsYXNzTmFtZSA9ICdodWQtbGF5ZXIgaGlkZGVuJztcbiAgICB0aGlzLmh1ZEVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxoZWFkZXIgY2xhc3M9XCJodWQtdG9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtZ2F1Z2VzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlXCIgdGl0bGU9XCJEaXNzb2x2ZWQgT3h5Z2VuIChUYXJnZXQgNDIlKyB3aXRoIEFlcm9iZXMgdG8gd2luKVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLWhlYWRcIj48c3BhbiBjbGFzcz1cImctbGJsXCI+T1x1MjA4Mjwvc3Bhbj48c3BhbiBjbGFzcz1cImctdmFsXCIgaWQ9XCJnLW8yLXZhbFwiPjQlPC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLXRyYWNrXCI+PGRpdiBjbGFzcz1cImdhdWdlLWZpbGwgZmlsbC1vMlwiIGlkPVwiZy1vMi1iYXJcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2VcIiB0aXRsZT1cIklyb24tT2NlYW4gT3h5Z2VuIFNpbmsgKEFic29yYnMgTzIgdW50aWwgc2F0dXJhdGVkOyBUZWN0b25pYyBSaWZ0cyByZXBsZW5pc2ggRmUpXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtaGVhZFwiPjxzcGFuIGNsYXNzPVwiZy1sYmxcIj5GZSBTaW5rPC9zcGFuPjxzcGFuIGNsYXNzPVwiZy12YWxcIiBpZD1cImctZmUtdmFsXCI+ODYlPC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLXRyYWNrXCI+PGRpdiBjbGFzcz1cImdhdWdlLWZpbGwgZmlsbC1mZVwiIGlkPVwiZy1mZS1iYXJcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2VcIiB0aXRsZT1cIk1ldGhhbmUgR3JlZW5ob3VzZSAmIEdsb2JhbCBUZW1wZXJhdHVyZSAoQmVsb3cgMFx1MDBCMEMgdHJpZ2dlcnMgU25vd2JhbGwgRWFydGgpXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtaGVhZFwiPjxzcGFuIGNsYXNzPVwiZy1sYmxcIj5DSFx1MjA4NCAvIFRlbXA8L3NwYW4+PHNwYW4gY2xhc3M9XCJnLXZhbFwiIGlkPVwiZy1jaDQtdmFsXCI+KzIyXHUwMEIwQzwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS10cmFja1wiPjxkaXYgY2xhc3M9XCJnYXVnZS1maWxsIGZpbGwtY2g0XCIgaWQ9XCJnLWNoNC1iYXJcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UgZ2F1Z2Utd2luXCIgdGl0bGU9XCJBZXJvYmljIEJpb3NwaGVyZSBTdGFiaWxpdHkgKFJlcXVpcmVzIEFlcm9iaWMgUmVzcGlyYXRpb24gKyAzIEFlcm9iZXMgKyAzOCUgTzIgKyBUZW1wIFx1MjI2NSAwXHUwMEIwQylcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS1oZWFkXCI+PHNwYW4gY2xhc3M9XCJnLWxibFwiPkFlcm9iaWMgRXJhPC9zcGFuPjxzcGFuIGNsYXNzPVwiZy12YWxcIiBpZD1cImctcHJvZy12YWxcIj4wJTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS10cmFja1wiPjxkaXYgY2xhc3M9XCJnYXVnZS1maWxsIGZpbGwtcHJvZ1wiIGlkPVwiZy1wcm9nLWJhclwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1tZXRhXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGEtcGlsbCBlbmVyZ3ktcGlsbFwiIHRpdGxlPVwiQmlvLUVuZXJneSBnZW5lcmF0ZWQgYnkgY29sb25pZXNcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlsbC1rXCI+RU5FUkdZPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsLXZcIiBpZD1cImh1ZC1lbmVyZ3lcIj42MDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0YS1waWxsIGVyYS1waWxsXCIgdGl0bGU9XCJQcmVjYW1icmlhbiBHZW9sb2dpY2FsIFRpbWVsaW5lXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBpbGwtdlwiIGlkPVwiaHVkLWVyYVwiPjI0NTAgTWE8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1jb250cm9sc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImN0cmwtYnRuXCIgaWQ9XCJidG4tcGF1c2VcIiB0aXRsZT1cIlBhdXNlIC8gUmVzdW1lIChTcGFjZSlcIj5cdTI3NUFcdTI3NUE8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJjdHJsLWJ0blwiIGlkPVwiYnRuLXNwZWVkXCIgdGl0bGU9XCJUb2dnbGUgMXggLyAyeCBTcGVlZCAoRilcIj4xXHUwMEQ3PC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY3RybC1idG5cIiBpZD1cImJ0bi1tdXRlXCIgdGl0bGU9XCJNdXRlIC8gVW5tdXRlIEF1ZGlvIChNKVwiIGFyaWEtbGFiZWw9XCJUb2dnbGUgTXV0ZVwiPk9OPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9oZWFkZXI+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJ0b2FzdC1zbG90XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJldmVudC10b2FzdCBoaWRkZW5cIiBpZD1cImV2ZW50LXRvYXN0XCI+PC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGFzaWRlIGNsYXNzPVwiaW5zcGVjdG9yLWNhcmQgaGlkZGVuXCIgaWQ9XCJjb2xvbnktaW5zcGVjdG9yXCI+PC9hc2lkZT5cblxuICAgICAgPGZvb3RlciBjbGFzcz1cImh1ZC1ib3R0b21cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvb2x0aXAtc3RyaXBcIiBpZD1cInRvb2x0aXAtc3RyaXBcIj4ke1xuICAgICAgICAgIGlzVG91Y2hcbiAgICAgICAgICAgID8gJ1RhcCBvY2VhbiB0byBwbGFjZSBjb2xvbnkgXHUyMDIyIERyYWcgYmV0d2VlbiAyIG5laWdoYm9ycyB0byBmb3JtIFN5bWJpb3NpcydcbiAgICAgICAgICAgIDogJ0NsaWNrIG9jZWFuIHRvIHBsYWNlIGNvbG9ueSBcdTIwMjIgRHJhZyBiZXR3ZWVuIDIgbmVpZ2hib3JzIHRvIHBhaXIgXHUyMDIyIFJpZ2h0LWNsaWNrIHRvIGN1bGwnXG4gICAgICAgIH08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRvY2stcm93XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRvb2wtZ3JvdXBcIiBpZD1cInRvb2wtZ3JvdXBcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZG9jay1kaXZpZGVyXCI+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm11dGF0aW9uLWdyb3VwXCIgaWQ9XCJtdXRhdGlvbi1ncm91cFwiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZm9vdGVyPlxuICAgIGA7XG4gICAgdGhpcy5yb290RWwuYXBwZW5kQ2hpbGQodGhpcy5odWRFbCk7XG5cbiAgICAvLyBDYWNoZSBIVUQgcmVmc1xuICAgIHRoaXMubzJWYWwgPSB0aGlzLmh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNnLW8yLXZhbCcpITtcbiAgICB0aGlzLm8yQmFyID0gdGhpcy5odWRFbC5xdWVyeVNlbGVjdG9yKCcjZy1vMi1iYXInKSE7XG4gICAgdGhpcy5mZVZhbCA9IHRoaXMuaHVkRWwucXVlcnlTZWxlY3RvcignI2ctZmUtdmFsJykhO1xuICAgIHRoaXMuZmVCYXIgPSB0aGlzLmh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNnLWZlLWJhcicpITtcbiAgICB0aGlzLmNoNFZhbCA9IHRoaXMuaHVkRWwucXVlcnlTZWxlY3RvcignI2ctY2g0LXZhbCcpITtcbiAgICB0aGlzLmNoNEJhciA9IHRoaXMuaHVkRWwucXVlcnlTZWxlY3RvcignI2ctY2g0LWJhcicpITtcbiAgICB0aGlzLnByb2dWYWwgPSB0aGlzLmh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNnLXByb2ctdmFsJykhO1xuICAgIHRoaXMucHJvZ0JhciA9IHRoaXMuaHVkRWwucXVlcnlTZWxlY3RvcignI2ctcHJvZy1iYXInKSE7XG4gICAgdGhpcy5lbmVyZ3lWYWwgPSB0aGlzLmh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNodWQtZW5lcmd5JykhO1xuICAgIHRoaXMuZXJhVmFsID0gdGhpcy5odWRFbC5xdWVyeVNlbGVjdG9yKCcjaHVkLWVyYScpITtcbiAgICB0aGlzLnBhdXNlQnRuID0gdGhpcy5odWRFbC5xdWVyeVNlbGVjdG9yKCcjYnRuLXBhdXNlJykhO1xuICAgIHRoaXMuc3BlZWRCdG4gPSB0aGlzLmh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3BlZWQnKSE7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5odWRFbC5xdWVyeVNlbGVjdG9yKCcjYnRuLW11dGUnKSE7XG4gICAgdGhpcy50b2FzdEVsID0gdGhpcy5odWRFbC5xdWVyeVNlbGVjdG9yKCcjZXZlbnQtdG9hc3QnKSE7XG4gICAgdGhpcy5pbnNwZWN0b3JFbCA9IHRoaXMuaHVkRWwucXVlcnlTZWxlY3RvcignI2NvbG9ueS1pbnNwZWN0b3InKSE7XG4gICAgdGhpcy50b29sdGlwQmFyID0gdGhpcy5odWRFbC5xdWVyeVNlbGVjdG9yKCcjdG9vbHRpcC1zdHJpcCcpITtcblxuICAgIHRoaXMucGF1c2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5wYXVzZWQgPSAhdGhpcy5zaW0ucGF1c2VkO1xuICAgICAgdGhpcy5zeW5jKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zcGVlZEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNwZWVkID0gdGhpcy5zaW0uc3BlZWQgPT09IDEgPyAyIDogMTtcbiAgICAgIHRoaXMuc3luYyh0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jKHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gUG9wdWxhdGUgVG9vbCBidXR0b25zXG4gICAgY29uc3QgdG9vbEdyb3VwID0gdGhpcy5odWRFbC5xdWVyeVNlbGVjdG9yKCcjdG9vbC1ncm91cCcpITtcbiAgICBmb3IgKGNvbnN0IHQgb2YgVE9PTF9MSVNUKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZG9jay1idG4gdG9vbC1idG4nO1xuICAgICAgYnRuLnN0eWxlLnNldFByb3BlcnR5KCctLWFjY2VudCcsIHQuYWNjZW50KTtcbiAgICAgIGJ0bi50aXRsZSA9IHQudG9vbHRpcDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYnRuLWRvdFwiPjwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJidG4tbWFpblwiPiR7dC5sYWJlbH08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYnRuLXN1YlwiPiR7dC5jb3N0fTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3RlZFRvb2wgPSB0LmlkO1xuICAgICAgICB0aGlzLnRvb2x0aXBCYXIudGV4dENvbnRlbnQgPSB0LnRvb2x0aXA7XG4gICAgICAgIHRoaXMuc3luYyh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ21vdXNlZW50ZXInLCAoKSA9PiB7XG4gICAgICAgIHRoaXMudG9vbHRpcEJhci50ZXh0Q29udGVudCA9IHQudG9vbHRpcDtcbiAgICAgIH0pO1xuICAgICAgdG9vbEdyb3VwLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnRvb2xCdXR0b25zLnNldCh0LmlkLCBidG4pO1xuICAgIH1cblxuICAgIC8vIFBvcHVsYXRlIE11dGF0aW9uIGJ1dHRvbnNcbiAgICBjb25zdCBtdXRHcm91cCA9IHRoaXMuaHVkRWwucXVlcnlTZWxlY3RvcignI211dGF0aW9uLWdyb3VwJykhO1xuICAgIGZvciAoY29uc3QgbSBvZiBNVVRBVElPTl9DT05GSUdTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZG9jay1idG4gbXV0LWJ0bic7XG4gICAgICBidG4udGl0bGUgPSBgJHttLm5hbWV9ICgke20uY29zdH1FKTogJHttLmRlc2NyaXB0aW9ufWA7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImJ0bi10YWdcIj5ETkE8L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYnRuLW1haW5cIj4ke20uc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJidG4tc3ViXCI+JHttLmNvc3R9RTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zaW0uYnV5TXV0YXRpb24obS5pZCk7XG4gICAgICAgIHRoaXMuc3luYyh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ21vdXNlZW50ZXInLCAoKSA9PiB7XG4gICAgICAgIHRoaXMudG9vbHRpcEJhci50ZXh0Q29udGVudCA9IGAke20ubmFtZX0gKCR7bS5jb3N0fUUpOiAke20uZGVzY3JpcHRpb259YDtcbiAgICAgIH0pO1xuICAgICAgbXV0R3JvdXAuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMubXV0YXRpb25CdXR0b25zLnNldChtLmlkLCBidG4pO1xuICAgIH1cblxuICAgIC8vIDIuIFN0YXJ0IFRpdGxlIE92ZXJsYXkgKGNsZWFuLCAyLXNlbnRlbmNlIGdvYWwsIG92ZXIgbGl2ZSBhbmltYXRlZCBvY2VhbilcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTmFtZSA9ICdtb2RhbC1vdmVybGF5IHRpdGxlLW92ZXJsYXknO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIHRpdGxlLWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVyYS1leWVicm93XCI+UFJFQ0FNQlJJQU4gQklPU1BIRVJFIFNJTSBcdTIwMjIgMiw0NTAgTUE8L2Rpdj5cbiAgICAgICAgPGgxIGNsYXNzPVwiZ2FtZS10aXRsZVwiPkRBV04gT0YgT1hZR0VOPC9oMT5cbiAgICAgICAgPHAgY2xhc3M9XCJnYW1lLWxlYWRcIj5cbiAgICAgICAgICBHdWlkZSBFYXJ0aCdzIGFuY2llbnQgb2NlYW4gdGhyb3VnaCB0aGUgR3JlYXQgT3hpZGF0aW9uIEV2ZW50LiBCYWxhbmNlIGRpc3NvbHZlZCBJcm9uIHNpbmtzLCBNZXRoYW5lIHdhcm10aCwgYW5kIHN5bWJpb3RpYyBtaWNyb2JlcyB1bnRpbCBBZXJvYmljIFJlc3BpcmF0aW9uIHRocml2ZXMuXG4gICAgICAgIDwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2VuZC1waWxsc1wiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibC1waWxsXCI+PGkgc3R5bGU9XCJiYWNrZ3JvdW5kOiMxOWU2YThcIj48L2k+Q3lhbm86IE9cdTIwODI8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJsLXBpbGxcIj48aSBzdHlsZT1cImJhY2tncm91bmQ6I2Q5N2JmZlwiPjwvaT5NZXRoYW5vOiBDSFx1MjA4NCBIZWF0PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibC1waWxsXCI+PGkgc3R5bGU9XCJiYWNrZ3JvdW5kOiNmZjhjNDJcIj48L2k+RmUtU2luazogQnVmZmVyPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibC1waWxsXCI+PGkgc3R5bGU9XCJiYWNrZ3JvdW5kOiMzOGQ2ZmZcIj48L2k+QWVyb2JlOiBWaWN0b3J5PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tc3RhcnQtZ2FtZVwiPkJFR0lOIE9YSURBVElPTjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnJvb3RFbC5hcHBlbmRDaGlsZCh0aGlzLnRpdGxlT3ZlcmxheSk7XG5cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMudGl0bGVPdmVybGF5LnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdtdXRhdGUnKTtcbiAgICAgIHRoaXMuc2ltLnJlc2V0KHRydWUpO1xuICAgICAgdGhpcy5zeW5jKHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gMy4gVmljdG9yeSAvIENvbGxhcHNlIEVuZCBPdmVybGF5XG4gICAgdGhpcy5lbmRPdmVybGF5ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTmFtZSA9ICdtb2RhbC1vdmVybGF5IGVuZC1vdmVybGF5IGhpZGRlbic7XG4gICAgdGhpcy5lbmRPdmVybGF5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGVuZC1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlcmEtZXllYnJvd1wiIGlkPVwiZW5kLWV5ZWJyb3dcIj5CSU9TUEhFUkUgUkVQT1JUPC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cImVuZC10aXRsZVwiIGlkPVwiZW5kLXRpdGxlXCI+REFXTiBPRiBDT01QTEVYIExJRkU8L2gyPlxuICAgICAgICA8cCBjbGFzcz1cImdhbWUtbGVhZFwiIGlkPVwiZW5kLWRlc2NcIj48L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0cy1ncmlkXCIgaWQ9XCJlbmQtc3RhdHNcIj48L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tcmVzdGFydC1nYW1lXCI+UExBWSBBR0FJTjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnJvb3RFbC5hcHBlbmRDaGlsZCh0aGlzLmVuZE92ZXJsYXkpO1xuXG4gICAgY29uc3QgcmVzdGFydEJ0biA9IHRoaXMuZW5kT3ZlcmxheS5xdWVyeVNlbGVjdG9yKCcjYnRuLXJlc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHJlc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5yZXNldCh0cnVlKTtcbiAgICAgIHRoaXMuc3luYyh0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luYyh0cnVlKTtcbiAgfVxuXG4gIHN5bmMoZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmICghZm9yY2UgJiYgbm93IC0gdGhpcy5sYXN0U3luY01zIDwgODApIHJldHVybjtcbiAgICB0aGlzLmxhc3RTeW5jTXMgPSBub3c7XG5cbiAgICBjb25zdCBzbmFwOiBTaW1TbmFwc2hvdCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG5cbiAgICAvLyBTY3JlZW4gb3ZlcmxheXNcbiAgICBpZiAoc25hcC5zY3JlZW4gIT09IHRoaXMubGFzdFNjcmVlbiB8fCBmb3JjZSkge1xuICAgICAgdGhpcy5sYXN0U2NyZWVuID0gc25hcC5zY3JlZW47XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgICB0aGlzLmh1ZEVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAncGxheWluZycpO1xuICAgICAgY29uc3QgaXNFbmQgPSBzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc0VuZCk7XG4gICAgICBpZiAoaXNFbmQpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJFbmRTY3JlZW4oc25hcCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIFRvcCBjaGVtaWNhbCBnYXVnZXNcbiAgICB0aGlzLm8yVmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzbmFwLm8yKX0lYDtcbiAgICB0aGlzLm8yQmFyLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCBzbmFwLm8yKX0lYDtcblxuICAgIHRoaXMuZmVWYWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHNuYXAuaXJvblNpbmspfSVgO1xuICAgIHRoaXMuZmVCYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIHNuYXAuaXJvblNpbmspfSVgO1xuXG4gICAgY29uc3QgdGVtcFNpZ24gPSBzbmFwLnRlbXBlcmF0dXJlQyA+PSAwID8gJysnIDogJyc7XG4gICAgdGhpcy5jaDRWYWwudGV4dENvbnRlbnQgPSBgJHt0ZW1wU2lnbn0ke01hdGgucm91bmQoc25hcC50ZW1wZXJhdHVyZUMpfVx1MDBCMENgO1xuICAgIHRoaXMuY2g0VmFsLmNsYXNzTGlzdC50b2dnbGUoJ2NvbGQtYWxlcnQnLCBzbmFwLnRlbXBlcmF0dXJlQyA8IDApO1xuICAgIHRoaXMuY2g0QmFyLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCBzbmFwLm1ldGhhbmUpfSVgO1xuXG4gICAgdGhpcy5wcm9nVmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzbmFwLmFlcm9iaWNQcm9ncmVzcyl9JWA7XG4gICAgdGhpcy5wcm9nQmFyLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCBzbmFwLmFlcm9iaWNQcm9ncmVzcyl9JWA7XG5cbiAgICB0aGlzLmVuZXJneVZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAuZW5lcmd5fSAoKyR7c25hcC5lbmVyZ3lSYXRlLnRvRml4ZWQoMSl9L3MpYDtcbiAgICB0aGlzLmVyYVZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAuZXJhTWF9IE1hYDtcblxuICAgIHRoaXMucGF1c2VCdG4udGV4dENvbnRlbnQgPSBzbmFwLnBhdXNlZCA/ICdcdTI1QjYnIDogJ1x1Mjc1QVx1Mjc1QSc7XG4gICAgdGhpcy5wYXVzZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnBhdXNlZCk7XG4gICAgdGhpcy5zcGVlZEJ0bi50ZXh0Q29udGVudCA9IGAke3NuYXAuc3BlZWR9XHUwMEQ3YDtcbiAgICB0aGlzLnNwZWVkQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuc3BlZWQgPT09IDIpO1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCc7XG4gICAgdGhpcy5tdXRlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcblxuICAgIC8vIEV2ZW50IHRvYXN0XG4gICAgaWYgKHNuYXAuYWN0aXZlVG9hc3QpIHtcbiAgICAgIGlmIChzbmFwLmFjdGl2ZVRvYXN0LmlkICE9PSB0aGlzLmxhc3RUb2FzdElkKSB7XG4gICAgICAgIHRoaXMubGFzdFRvYXN0SWQgPSBzbmFwLmFjdGl2ZVRvYXN0LmlkO1xuICAgICAgICB0aGlzLnRvYXN0RWwuY2xhc3NOYW1lID0gYGV2ZW50LXRvYXN0IHRvbmUtJHtzbmFwLmFjdGl2ZVRvYXN0LnRvbmV9YDtcbiAgICAgICAgdGhpcy50b2FzdEVsLmlubmVySFRNTCA9IGA8c3Ryb25nPiR7c25hcC5hY3RpdmVUb2FzdC50aXRsZX08L3N0cm9uZz48c3Bhbj4ke3NuYXAuYWN0aXZlVG9hc3QuZGV0YWlsfTwvc3Bhbj5gO1xuICAgICAgfVxuICAgICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gVG9vbCBidXR0b25zXG4gICAgY29uc3QgaGFzQWVyb2JpYyA9IHNuYXAudW5sb2NrZWRNdXRhdGlvbnMuaW5jbHVkZXMoJ2Flcm9iaWNfcmVzcGlyYXRpb24nKTtcbiAgICBmb3IgKGNvbnN0IFtpZCwgYnRuXSBvZiB0aGlzLnRvb2xCdXR0b25zLmVudHJpZXMoKSkge1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSBzbmFwLnNlbGVjdGVkVG9vbCA9PT0gaWQ7XG4gICAgICBjb25zdCBsb2NrZWQgPSBpZCA9PT0gJ2Flcm9iZScgJiYgIWhhc0Flcm9iaWM7XG4gICAgICBsZXQgYWZmb3JkYWJsZSA9IHRydWU7XG4gICAgICBpZiAoaWQgPT09ICdjeWFub2JhY3RlcmlhJyB8fCBpZCA9PT0gJ21ldGhhbm9nZW4nIHx8IGlkID09PSAnaXJvbl9veGlkaXplcicgfHwgaWQgPT09ICdhZXJvYmUnKSB7XG4gICAgICAgIGFmZm9yZGFibGUgPSBzbmFwLmVuZXJneSA+PSBNSUNST0JFX0NPTkZJR1NbaWRdLmNvc3Q7XG4gICAgICB9IGVsc2UgaWYgKGlkID09PSAnc3ltYmlvc2lzJykge1xuICAgICAgICBhZmZvcmRhYmxlID0gc25hcC5lbmVyZ3kgPj0gMTA7XG4gICAgICB9IGVsc2UgaWYgKGlkID09PSAnbnVydHVyZScpIHtcbiAgICAgICAgYWZmb3JkYWJsZSA9IHNuYXAuZW5lcmd5ID49IDg7XG4gICAgICB9XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBzZWxlY3RlZCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgbG9ja2VkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCd1bmFmZm9yZGFibGUnLCAhbG9ja2VkICYmICFhZmZvcmRhYmxlKTtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IGxvY2tlZDtcbiAgICB9XG5cbiAgICAvLyBNdXRhdGlvbiBidXR0b25zXG4gICAgZm9yIChjb25zdCBtIG9mIE1VVEFUSU9OX0NPTkZJR1MpIHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMubXV0YXRpb25CdXR0b25zLmdldChtLmlkKTtcbiAgICAgIGlmICghYnRuKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG93bmVkID0gc25hcC51bmxvY2tlZE11dGF0aW9ucy5pbmNsdWRlcyhtLmlkKTtcbiAgICAgIGNvbnN0IG8yTG9ja2VkID0gbS5taW5PMiAhPT0gdW5kZWZpbmVkICYmIHNuYXAubzIgPCBtLm1pbk8yO1xuICAgICAgY29uc3QgY2FuQnV5ID0gIW93bmVkICYmICFvMkxvY2tlZCAmJiBzbmFwLmVuZXJneSA+PSBtLmNvc3Q7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnb3duZWQnLCBvd25lZCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCBjYW5CdXkpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFvd25lZCAmJiBvMkxvY2tlZCk7XG4gICAgICBjb25zdCBzdWIgPSBidG4ucXVlcnlTZWxlY3RvcignLmJ0bi1zdWInKTtcbiAgICAgIGlmIChzdWIpIHtcbiAgICAgICAgc3ViLnRleHRDb250ZW50ID0gb3duZWQgPyAnXHUyNzEzJyA6IG8yTG9ja2VkID8gYCR7bS5taW5PMn0lT1x1MjA4MmAgOiBgJHttLmNvc3R9RWA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2VsZWN0ZWQgY29sb255IGluc3BlY3RvclxuICAgIHRoaXMucmVuZGVySW5zcGVjdG9yKHNuYXApO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJJbnNwZWN0b3Ioc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBjb2wgPVxuICAgICAgc25hcC5zZWxlY3RlZENvbG9ueUlkICE9PSBudWxsXG4gICAgICAgID8gdGhpcy5zaW0uY29sb25pZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gc25hcC5zZWxlY3RlZENvbG9ueUlkKVxuICAgICAgICA6IG51bGw7XG5cbiAgICBpZiAoIWNvbCkge1xuICAgICAgdGhpcy5pbnNwZWN0b3JFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjZmcgPSBNSUNST0JFX0NPTkZJR1NbY29sLnR5cGVdO1xuICAgIGNvbnN0IGxpbmtDb3VudCA9IHRoaXMuc2ltLmdldExpbmtzRm9yQ29sb255KGNvbC5pZCkubGVuZ3RoO1xuICAgIGNvbnN0IHRhZ3M6IHN0cmluZ1tdID0gW107XG4gICAgaWYgKGNvbC5zeW1iaW90aWNPMlJlc2lzdCkgdGFncy5wdXNoKCdPXHUyMDgyIFNoaWVsZCcpO1xuICAgIGlmIChjb2wuc3ltYmlvdGljQ29sZFJlc2lzdCkgdGFncy5wdXNoKCdXYXJtIEJvbmQnKTtcbiAgICBpZiAoY29sLndhcm1lZEJ5UmlmdCkgdGFncy5wdXNoKCdSaWZ0IEhlYXQnKTtcbiAgICBpZiAoY29sLnN0cmVzc08yID4gMC4yKSB0YWdzLnB1c2goJ09cdTIwODIgVG94aWMhJyk7XG4gICAgaWYgKGNvbC5zdHJlc3NDb2xkID4gMC4yKSB0YWdzLnB1c2goJ0ZyZWV6aW5nIScpO1xuXG4gICAgdGhpcy5pbnNwZWN0b3JFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmluc3BlY3RvckVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJpbnNwLWhlYWRcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJpbnNwLWRvdFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke2NmZy5oZXh9XCI+PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImluc3AtbmFtZVwiPiR7Y2ZnLm5hbWV9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImluc3AtaHBcIj4ke01hdGgucm91bmQoY29sLmhlYWx0aCl9JTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImluc3AtdGFnc1wiPlxuICAgICAgICA8c3Bhbj5MaW5rczogJHtsaW5rQ291bnR9LyR7dGhpcy5zaW0uZ2V0TWF4TGlua3NQZXJDb2xvbnkoKX08L3NwYW4+XG4gICAgICAgICR7dGFncy5tYXAoKHQpID0+IGA8c3BhbiBjbGFzcz1cImluc3AtdGFnXCI+JHt0fTwvc3Bhbj5gKS5qb2luKCcnKX1cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImluc3AtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaW5zcC1idG5cIiBpZD1cImluc3AtbnVydHVyZVwiPk51cnR1cmUgKDhFKTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaW5zcC1idG4gZGFuZ2VyXCIgaWQ9XCJpbnNwLWN1bGxcIj5DdWxsPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5pbnNwZWN0b3JFbC5xdWVyeVNlbGVjdG9yKCcjaW5zcC1udXJ0dXJlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0ubnVydHVyZUNvbG9ueShjb2wuaWQpO1xuICAgICAgdGhpcy5zeW5jKHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5zcGVjdG9yRWwucXVlcnlTZWxlY3RvcignI2luc3AtY3VsbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLmN1bGxDb2xvbnkoY29sLmlkKTtcbiAgICAgIHRoaXMuc3luYyh0cnVlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRW5kU2NyZWVuKHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgZXllYnJvdyA9IHRoaXMuZW5kT3ZlcmxheS5xdWVyeVNlbGVjdG9yKCcjZW5kLWV5ZWJyb3cnKSE7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmVuZE92ZXJsYXkucXVlcnlTZWxlY3RvcignI2VuZC10aXRsZScpITtcbiAgICBjb25zdCBkZXNjID0gdGhpcy5lbmRPdmVybGF5LnF1ZXJ5U2VsZWN0b3IoJyNlbmQtZGVzYycpITtcbiAgICBjb25zdCBzdGF0cyA9IHRoaXMuZW5kT3ZlcmxheS5xdWVyeVNlbGVjdG9yKCcjZW5kLXN0YXRzJykhO1xuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIGV5ZWJyb3cudGV4dENvbnRlbnQgPSBgUFJPVEVST1pPSUMgREFXTiBcdTIwMjIgJHtzbmFwLmVyYU1hfSBNQWA7XG4gICAgICB0aXRsZS50ZXh0Q29udGVudCA9ICdBRVJPQklDIEJJT1NQSEVSRSBUSFJJVkVTJztcbiAgICAgIGRlc2MudGV4dENvbnRlbnQgPVxuICAgICAgICAnWW91IGd1aWRlZCBsaWZlIGFjcm9zcyB0aGUgR3JlYXQgT3hpZGF0aW9uIEV2ZW50LiBPeHlnZW5hdGVkIGJsdWUgb2NlYW5zIG5vdyBwb3dlciBjb21wbGV4IGFlcm9iaWMgbWV0YWJvbGlzbSBhY3Jvc3MgdGhlIHBsYW5ldC4nO1xuICAgIH0gZWxzZSB7XG4gICAgICBleWVicm93LnRleHRDb250ZW50ID0gYEVYVElOQ1RJT04gRVZFTlQgXHUyMDIyICR7c25hcC5lcmFNYX0gTUFgO1xuICAgICAgdGl0bGUudGV4dENvbnRlbnQgPSAnQklPU1BIRVJFIENPTExBUFNFJztcbiAgICAgIGRlc2MudGV4dENvbnRlbnQgPSBzbmFwLmxvc3NSZWFzb24gfHwgJ1RoZSBQcmVjYW1icmlhbiBiaW9zcGhlcmUgc3VjY3VtYmVkIHRvIGNoZW1pY2FsIHVwaGVhdmFsLic7XG4gICAgfVxuXG4gICAgc3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PHNwYW4+UGVhayBPXHUyMDgyPC9zcGFuPjxzdHJvbmc+JHtNYXRoLnJvdW5kKHNuYXAuc3RhdHMucGVha08yKX0lPC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj48c3Bhbj5Mb3dlc3QgVGVtcDwvc3Bhbj48c3Ryb25nPiR7TWF0aC5yb3VuZChzbmFwLnN0YXRzLmxvd2VzdFRlbXApfVx1MDBCMEM8L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxzcGFuPlN5bWJpb3Nlczwvc3Bhbj48c3Ryb25nPiR7c25hcC5zdGF0cy5saW5rc0Zvcm1lZH08L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxzcGFuPk11dGF0aW9uczwvc3Bhbj48c3Ryb25nPiR7c25hcC51bmxvY2tlZE11dGF0aW9ucy5sZW5ndGh9LzQ8L3N0cm9uZz48L2Rpdj5cbiAgICBgO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FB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N0IsVUFBRSxlQUFlO0FBQ2pCLFlBQUksU0FBUyxDQUFDLElBQUk7QUFDbEIsY0FBTSxLQUFLLE9BQU87QUFDbEIsV0FBRyxLQUFLLElBQUk7QUFBQSxNQUNkLFdBQVcsRUFBRSxTQUFTLFFBQVE7QUFDNUIsWUFBSSxRQUFRLElBQUksVUFBVSxJQUFJLElBQUk7QUFDbEMsY0FBTSxLQUFLLE9BQU87QUFDbEIsV0FBRyxLQUFLLElBQUk7QUFBQSxNQUNkLFdBQVcsRUFBRSxTQUFTLFFBQVE7QUFDNUIsY0FBTSxXQUFXO0FBQ2pCLFdBQUcsS0FBSyxJQUFJO0FBQUEsTUFDZDtBQUFBLElBQ0YsQ0FBQztBQUdELFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixlQUFPLElBQUksWUFBWTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQUksS0FBSyxFQUFFO0FBQUEsUUFDYjtBQUNBLFdBQUcsS0FBSyxJQUFJO0FBQUEsTUFDZDtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksU0FBUztBQUNiLFdBQUcsS0FBSyxJQUFJO0FBQUEsTUFDZDtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUztBQUNiLFdBQUcsS0FBSyxJQUFJO0FBQUEsTUFDZDtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksTUFBTSxJQUFJO0FBQ2QsV0FBRyxLQUFLLElBQUk7QUFBQSxNQUNkO0FBQUEsTUFDQSxVQUFVO0FBQ1IsWUFBSSxNQUFNLElBQUk7QUFDZCxXQUFHLEtBQUssSUFBSTtBQUFBLE1BQ2Q7QUFBQSxNQUNBLFdBQVcsTUFBYztBQUN2QixZQUFJLGVBQWU7QUFDbkIsV0FBRyxLQUFLLElBQUk7QUFBQSxNQUNkO0FBQUEsTUFDQSxZQUFZLE1BQW1CLElBQVksSUFBWTtBQUNyRCxjQUFNLEtBQUssSUFBSSxZQUFZLE1BQU0sSUFBSSxFQUFFO0FBQ3ZDLFdBQUcsS0FBSyxJQUFJO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLFlBQVksSUFBZ0I7QUFDMUIsY0FBTSxLQUFLLElBQUksWUFBWSxFQUFFO0FBQzdCLFdBQUcsS0FBSyxJQUFJO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLFNBQVMsT0FBYztBQUNyQixZQUFJLFFBQVE7QUFDWixXQUFHLEtBQUssSUFBSTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJoaXQiLCAiRXZlbnRFbWl0dGVyIiwgImR0IiwgIlBoYXNlciJdCn0K
