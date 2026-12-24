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

  // ../tmp/pf-build-phaser-shim-JaIMnY/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-JaIMnY/phaser-global-shim.cjs"(exports, module) {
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
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "root_mycelium_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_forest_network.mp3",
        connect: "assets/audio/sfx_connect.wav",
        sever: "assets/audio/sfx_sever.wav",
        hub: "assets/audio/sfx_hub.wav",
        trade: "assets/audio/sfx_trade.wav",
        relay: "assets/audio/sfx_relay.wav",
        alert: "assets/audio/sfx_alert.wav",
        click: "assets/audio/sfx_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(name) {
      const jitter = name === "trade" ? 0.08 : 0.04;
      const minGapMs = name === "trade" ? 180 : 60;
      this.audio.playSfx(name, { jitter, minGapMs });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/NetworkScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/constants.ts
  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;
  var SURFACE_Y = 126;
  var SOIL_TOP_Y = 148;
  var SOIL_BOTTOM_Y = 670;
  var VICTORY_SCORE = 1200;
  var HUB_COST = 45;
  var FILAMENT_COST = 4;
  var MAX_FILAMENT_LENGTH = 360;
  var MIN_HUB_CLEARANCE = 62;
  var SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
  var SEASON_DURATION_SEC = 34;
  var COLORS = {
    gold: 16765286,
    goldBright: 16773299,
    amber: 15244077,
    cyan: 6610911,
    cyanBright: 12516090,
    emerald: 8054146,
    orchid: 14702333,
    orchidDark: 8002700,
    acid: 11067452,
    acidPurple: 7286184,
    warning: 16752412,
    danger: 16734564,
    soilDark: 1773833
  };
  var INITIAL_TREES = [
    { x: 185, y: 150 },
    { x: 435, y: 146 },
    { x: 660, y: 152 },
    { x: 895, y: 146 },
    { x: 1110, y: 150 }
  ];
  var INITIAL_FUNGI = [
    { x: 225, y: 540 },
    { x: 525, y: 590 },
    { x: 790, y: 555 },
    { x: 1055, y: 530 },
    { x: 375, y: 420 },
    { x: 935, y: 405 }
  ];
  var INITIAL_ACID_POCKETS = [
    { x: 350, y: 315, rx: 64, ry: 36 },
    { x: 660, y: 440, rx: 72, ry: 40 },
    { x: 970, y: 295, rx: 62, ry: 35 }
  ];

  // src/scenes/NetworkScene.ts
  var NetworkScene = class extends import_phaser.default.Scene {
    sim;
    onFirstGesture;
    bg;
    fxGraphics;
    packetGraphics;
    overlayGraphics;
    nodeVisuals = /* @__PURE__ */ new Map();
    orchidVisuals = /* @__PURE__ */ new Map();
    acidVisuals = /* @__PURE__ */ new Map();
    calloutTexts = /* @__PURE__ */ new Map();
    selectedNodeId = null;
    draggingFromId = null;
    pointerWorld = { x: WORLD_WIDTH * 0.5, y: WORLD_HEIGHT * 0.5 };
    pointerActive = false;
    rainDrops = [];
    resizeHandler;
    constructor() {
      super("NetworkScene");
    }
    init(data) {
      this.sim = data.sim;
      this.onFirstGesture = data.onFirstGesture;
      this.selectedNodeId = null;
      this.draggingFromId = null;
      this.nodeVisuals.clear();
      this.orchidVisuals.clear();
      this.acidVisuals.clear();
      this.calloutTexts.clear();
    }
    preload() {
      this.load.image("bg_soil", "assets/backgrounds/soil_cutaway.png");
      this.load.image("canopy_tree", "assets/sprites/canopy_tree.png");
      this.load.image("fungal_node", "assets/sprites/fungal_node.png");
      this.load.image("mycelial_hub", "assets/sprites/mycelial_hub.png");
      this.load.image("parasitic_orchid", "assets/sprites/parasitic_orchid.png");
      this.load.image("acid_pocket", "assets/sprites/acid_pocket.png");
      this.load.image("glow_mushroom", "assets/sprites/glow_mushroom.png");
    }
    create() {
      this.bg = this.add.image(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5, "bg_soil");
      this.bg.setDisplaySize(WORLD_WIDTH * 1.18, WORLD_HEIGHT * 1.18);
      this.bg.setDepth(0);
      this.fxGraphics = this.add.graphics().setDepth(10);
      this.packetGraphics = this.add.graphics().setDepth(25);
      this.overlayGraphics = this.add.graphics().setDepth(32);
      this.rainDrops = [];
      for (let i = 0; i < 65; i++) {
        this.rainDrops.push({
          x: Math.random() * WORLD_WIDTH,
          y: Math.random() * WORLD_HEIGHT,
          len: 16 + Math.random() * 18,
          speed: 360 + Math.random() * 220
        });
      }
      this.input.mouse?.disableContextMenu();
      this.setupInput();
      this.applyCameraLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.applyCameraLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.nodeVisuals.clear();
        this.orchidVisuals.clear();
        this.acidVisuals.clear();
        this.calloutTexts.clear();
      });
    }
    applyCameraLayout(viewW, viewH) {
      if (!this.cameras || !this.cameras.main) return;
      const cam = this.cameras.main;
      const zoomX = viewW / WORLD_WIDTH;
      const zoomY = viewH / WORLD_HEIGHT;
      const zoom = Math.min(zoomX, zoomY);
      cam.setZoom(Math.max(0.25, zoom));
      cam.centerOn(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5);
      const coverW = Math.max(WORLD_WIDTH, viewW / Math.max(0.25, zoom)) + 40;
      const coverH = Math.max(WORLD_HEIGHT, viewH / Math.max(0.25, zoom)) + 40;
      this.bg.setDisplaySize(coverW, coverH);
    }
    setupInput() {
      this.input.on("pointerdown", (pointer) => {
        this.onFirstGesture();
        if (this.sim.screen !== "playing") return;
        const wx = pointer.worldX;
        const wy = pointer.worldY;
        this.pointerWorld = { x: wx, y: wy };
        this.pointerActive = true;
        if (pointer.rightButtonDown()) {
          const orchid = this.sim.findOrchidAt(wx, wy, 18);
          if (orchid) {
            this.sim.pruneOrchid(orchid.id);
            return;
          }
          const link = this.sim.findLinkAt(wx, wy, 18);
          if (link) {
            this.sim.pruneLink(link.id);
            return;
          }
          this.selectedNodeId = null;
          this.draggingFromId = null;
          return;
        }
        const hitOrchid = this.sim.findOrchidAt(wx, wy, 18);
        if (hitOrchid) {
          this.sim.pruneOrchid(hitOrchid.id);
          this.selectedNodeId = null;
          this.draggingFromId = null;
          return;
        }
        if (this.sim.mode === "prune") {
          const link = this.sim.findLinkAt(wx, wy, 20);
          if (link) {
            this.sim.pruneLink(link.id);
          }
          return;
        }
        if (this.sim.mode === "hub") {
          this.sim.placeHub(wx, wy);
          return;
        }
        const node = this.sim.findNodeAt(wx, wy, 16);
        if (node) {
          if (this.selectedNodeId && this.selectedNodeId !== node.id) {
            this.sim.connectNodes(this.selectedNodeId, node.id);
            this.selectedNodeId = null;
            this.draggingFromId = null;
          } else {
            this.selectedNodeId = node.id;
            this.draggingFromId = node.id;
          }
        } else {
          this.selectedNodeId = null;
          this.draggingFromId = null;
        }
      });
      this.input.on("pointermove", (pointer) => {
        this.pointerWorld = { x: pointer.worldX, y: pointer.worldY };
      });
      this.input.on("pointerup", (pointer) => {
        this.pointerActive = false;
        if (this.sim.screen !== "playing") return;
        if (!this.draggingFromId) return;
        const wx = pointer.worldX;
        const wy = pointer.worldY;
        const target = this.sim.findNodeAt(wx, wy, 18);
        if (target && target.id !== this.draggingFromId) {
          this.sim.connectNodes(this.draggingFromId, target.id);
          this.selectedNodeId = null;
        }
        this.draggingFromId = null;
      });
      this.input.keyboard?.on("keydown-ONE", () => this.sim.setMode("weave"));
      this.input.keyboard?.on("keydown-TWO", () => this.sim.setMode("hub"));
      this.input.keyboard?.on("keydown-THREE", () => this.sim.setMode("prune"));
      this.input.keyboard?.on("keydown-ESC", () => {
        this.selectedNodeId = null;
        this.draggingFromId = null;
      });
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.1);
      this.sim.step(dt);
      this.syncSprites(dt);
      this.renderNetworkGraphics(dt);
      this.syncCallouts();
    }
    syncSprites(dt) {
      const activeAcidIds = new Set(this.sim.acidPockets.map((a) => a.id));
      for (const [id, vis] of this.acidVisuals.entries()) {
        if (!activeAcidIds.has(id)) {
          vis.sprite.destroy();
          this.acidVisuals.delete(id);
        }
      }
      for (const acid of this.sim.acidPockets) {
        let vis = this.acidVisuals.get(acid.id);
        if (!vis) {
          const sprite = this.add.image(acid.x, acid.y, "acid_pocket");
          sprite.setDepth(5);
          sprite.setDisplaySize(acid.rx * 2.55, acid.ry * 2.35);
          sprite.setAlpha(0.92);
          vis = { sprite };
          this.acidVisuals.set(acid.id, vis);
        }
        const pulse = 1 + Math.sin(acid.pulsePhase) * 0.03;
        vis.sprite.setDisplaySize(acid.rx * 2.55 * pulse, acid.ry * 2.35 * pulse);
      }
      const activeNodeIds = new Set(this.sim.nodes.map((n) => n.id));
      for (const [id, vis] of this.nodeVisuals.entries()) {
        if (!activeNodeIds.has(id)) {
          vis.sprite.destroy();
          for (const m of vis.mushrooms) m.destroy();
          this.nodeVisuals.delete(id);
        }
      }
      for (const node of this.sim.nodes) {
        let vis = this.nodeVisuals.get(node.id);
        if (!vis) {
          let sprite;
          if (node.kind === "tree") {
            sprite = this.add.image(node.x, node.y + 12, "canopy_tree");
            sprite.setOrigin(0.5, 0.88);
            sprite.setScale(0.52);
            sprite.setDepth(16);
          } else if (node.kind === "fungus") {
            sprite = this.add.image(node.x, node.y, "fungal_node");
            sprite.setScale(0.32);
            sprite.setDepth(15);
          } else {
            sprite = this.add.image(node.x, node.y, "mycelial_hub");
            sprite.setScale(0.32);
            sprite.setDepth(17);
          }
          vis = { sprite, mushrooms: [] };
          this.nodeVisuals.set(node.id, vis);
        }
        const breath = 1 + Math.sin(this.sim.elapsed * 2.2 + node.x * 0.02) * 0.022 + node.pulse * 0.08;
        if (node.kind === "tree") {
          vis.sprite.setScale(0.52 * breath);
          if (node.insectTimer > 0) {
            vis.sprite.setTint(16764808);
          } else if (node.health < 35) {
            vis.sprite.setTint(11047544);
          } else {
            vis.sprite.clearTint();
          }
        } else if (node.kind === "fungus") {
          vis.sprite.setScale(0.32 * breath);
          if (node.health < 35) vis.sprite.setTint(8952217);
          else vis.sprite.clearTint();
        } else {
          vis.sprite.setScale(0.32 * breath);
          vis.sprite.rotation += dt * 0.22;
        }
        while (vis.mushrooms.length < node.mushrooms.length) {
          const mData = node.mushrooms[vis.mushrooms.length];
          const mImg = this.add.image(node.x + mData.offsetX, node.y + mData.offsetY, "glow_mushroom");
          mImg.setDepth(18);
          mImg.setScale(mData.scale);
          vis.mushrooms.push(mImg);
        }
        for (let i = 0; i < node.mushrooms.length; i++) {
          const mData = node.mushrooms[i];
          const mImg = vis.mushrooms[i];
          const bob = Math.sin(this.sim.elapsed * 3.1 + i * 1.9 + node.x) * 1.5;
          mImg.setPosition(node.x + mData.offsetX, node.y + mData.offsetY + bob);
          mImg.setAlpha(mData.alpha);
        }
      }
      const activeOrchidIds = new Set(this.sim.orchids.map((o) => o.id));
      for (const [id, vis] of this.orchidVisuals.entries()) {
        if (!activeOrchidIds.has(id)) {
          vis.sprite.destroy();
          this.orchidVisuals.delete(id);
        }
      }
      for (const orchid of this.sim.orchids) {
        let vis = this.orchidVisuals.get(orchid.id);
        if (!vis) {
          const sprite = this.add.image(orchid.x, orchid.y, "parasitic_orchid");
          sprite.setDepth(21);
          vis = { sprite };
          this.orchidVisuals.set(orchid.id, vis);
        }
        const sway = Math.sin(this.sim.elapsed * 4.2 + orchid.x) * 0.08;
        vis.sprite.setRotation(sway);
        vis.sprite.setScale(0.3 * orchid.growth);
      }
    }
    getLinkControlPoint(link, a, b) {
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const hash = link.id.charCodeAt(link.id.length - 1) % 5 - 2;
      const bend = hash * 12 + Math.sin(this.sim.elapsed * 1.5 + mx * 0.01) * 4;
      return {
        cx: mx + -dy / len * bend,
        cy: my + dx / len * bend
      };
    }
    evalQuadBezier(x0, y0, cx, cy, x1, y1, t) {
      const u = 1 - t;
      return {
        x: u * u * x0 + 2 * u * t * cx + t * t * x1,
        y: u * u * y0 + 2 * u * t * cy + t * t * y1
      };
    }
    renderNetworkGraphics(dt) {
      this.fxGraphics.clear();
      this.packetGraphics.clear();
      this.overlayGraphics.clear();
      for (const link of this.sim.links) {
        const a = this.sim.getNode(link.aId);
        const b = this.sim.getNode(link.bId);
        if (!a || !b) continue;
        const { cx, cy } = this.getLinkControlPoint(link, a, b);
        const curve = new import_phaser.default.Curves.QuadraticBezier(
          new import_phaser.default.Math.Vector2(a.x, a.y),
          new import_phaser.default.Math.Vector2(cx, cy),
          new import_phaser.default.Math.Vector2(b.x, b.y)
        );
        const isHubLink = link.speedMult > 1.2;
        const baseColor = link.inAcid ? COLORS.acid : isHubLink ? COLORS.goldBright : COLORS.gold;
        const glowAlpha = link.inAcid ? 0.25 + Math.sin(this.sim.elapsed * 10) * 0.12 : 0.18 + link.activity * 0.25;
        this.fxGraphics.lineStyle(isHubLink ? 12 : 9, baseColor, glowAlpha);
        curve.draw(this.fxGraphics, 20);
        const coreAlpha = Math.max(0.35, link.integrity / 100);
        this.fxGraphics.lineStyle(isHubLink ? 3.8 : 2.8, link.inAcid ? 14286694 : 16774084, coreAlpha);
        curve.draw(this.fxGraphics, 20);
      }
      for (const orchid of this.sim.orchids) {
        const pulse = 0.55 + Math.sin(this.sim.elapsed * 6 + orchid.x) * 0.3;
        this.fxGraphics.lineStyle(2.5, COLORS.orchid, pulse);
        this.fxGraphics.strokeCircle(orchid.x, orchid.y, orchid.radius + 6);
        if (orchid.targetLinkId) {
          const link = this.sim.getLink(orchid.targetLinkId);
          if (link) {
            const a = this.sim.getNode(link.aId);
            const b = this.sim.getNode(link.bId);
            if (a && b) {
              const { cx, cy } = this.getLinkControlPoint(link, a, b);
              const mid = this.evalQuadBezier(a.x, a.y, cx, cy, b.x, b.y, 0.5);
              this.fxGraphics.lineStyle(6, COLORS.orchid, 0.25);
              this.fxGraphics.lineBetween(orchid.x, orchid.y, mid.x, mid.y);
              this.fxGraphics.lineStyle(2.5, 16752375, 0.9);
              this.fxGraphics.lineBetween(orchid.x, orchid.y, mid.x, mid.y);
              this.fxGraphics.fillStyle(COLORS.orchid, 0.85);
              this.fxGraphics.fillCircle(mid.x, mid.y, 5);
            }
          }
        }
      }
      for (const node of this.sim.nodes) {
        const isSelected = this.selectedNodeId === node.id;
        if (node.kind !== "hub" && node.fairness > 0.45 && node.health > 65) {
          const auraColor = node.kind === "tree" ? COLORS.gold : COLORS.cyan;
          this.fxGraphics.fillStyle(auraColor, 0.14 + node.pulse * 0.16);
          this.fxGraphics.fillCircle(node.x, node.y, node.radius + 12);
        }
        if (node.kind === "hub") {
          this.fxGraphics.lineStyle(2, COLORS.goldBright, 0.45 + node.pulse * 0.3);
          this.fxGraphics.strokeCircle(node.x, node.y, node.radius + 7);
        }
        if (isSelected) {
          this.overlayGraphics.lineStyle(3, 16774338, 0.95);
          this.overlayGraphics.strokeCircle(node.x, node.y, node.radius + 10);
          this.overlayGraphics.lineStyle(1.5, COLORS.gold, 0.22);
          this.overlayGraphics.strokeCircle(node.x, node.y, MAX_FILAMENT_LENGTH);
        }
        if (node.kind === "tree" || node.kind === "fungus") {
          const ringR = node.radius + 3;
          const pct = Math.max(0, Math.min(1, node.health / 100));
          const ringColor = pct > 0.6 ? COLORS.emerald : pct > 0.3 ? COLORS.gold : COLORS.danger;
          this.overlayGraphics.lineStyle(4, 1445127, 0.72);
          this.overlayGraphics.strokeCircle(node.x, node.y, ringR);
          this.overlayGraphics.lineStyle(3.5, ringColor, 0.95);
          this.overlayGraphics.beginPath();
          this.overlayGraphics.arc(
            node.x,
            node.y,
            ringR,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * pct,
            false
          );
          this.overlayGraphics.strokePath();
          const lowNeed = node.kind === "tree" ? node.mineral < 26 : node.sugar < 26;
          if (lowNeed) {
            const blink = 0.5 + 0.5 * Math.sin(this.sim.elapsed * 7);
            const needColor = node.kind === "tree" ? COLORS.cyan : COLORS.gold;
            this.overlayGraphics.fillStyle(needColor, 0.45 + blink * 0.55);
            this.overlayGraphics.fillCircle(node.x, node.y - ringR - 7, 5);
          }
          if (node.insectTimer > 0) {
            const pulse = 1 + Math.sin(this.sim.elapsed * 10) * 0.12;
            this.overlayGraphics.lineStyle(3, COLORS.warning, 0.95);
            this.overlayGraphics.strokeCircle(node.x, node.y - 34, 24 * pulse);
          } else if (node.warnedTimer > 0) {
            this.overlayGraphics.lineStyle(2.5, COLORS.emerald, 0.75);
            this.overlayGraphics.strokeCircle(node.x, node.y - 34, 26);
          }
        }
      }
      for (const p of this.sim.packets) {
        const link = this.sim.getLink(p.linkId);
        const from = this.sim.getNode(p.fromId);
        const to = this.sim.getNode(p.toId);
        if (!link || !from || !to) continue;
        const a = this.sim.getNode(link.aId);
        const b = this.sim.getNode(link.bId);
        const { cx, cy } = this.getLinkControlPoint(link, a, b);
        const tCurve = p.fromId === link.aId ? p.t : 1 - p.t;
        const pos = this.evalQuadBezier(a.x, a.y, cx, cy, b.x, b.y, tCurve);
        if (p.kind === "sugar") {
          this.packetGraphics.fillStyle(COLORS.gold, 0.34);
          this.packetGraphics.fillCircle(pos.x, pos.y, 11);
          this.packetGraphics.fillStyle(COLORS.goldBright, 0.98);
          this.packetGraphics.fillCircle(pos.x, pos.y, 5.5);
        } else if (p.kind === "mineral") {
          this.packetGraphics.fillStyle(COLORS.cyan, 0.34);
          this.packetGraphics.fillCircle(pos.x, pos.y, 11);
          this.packetGraphics.fillStyle(COLORS.cyanBright, 0.98);
          this.packetGraphics.fillCircle(pos.x, pos.y, 5.5);
        } else {
          const wave = 9 + Math.sin(this.sim.elapsed * 14) * 3;
          this.packetGraphics.lineStyle(3, COLORS.warning, 0.95);
          this.packetGraphics.strokeCircle(pos.x, pos.y, wave);
          this.packetGraphics.fillStyle(16773544, 1);
          this.packetGraphics.fillCircle(pos.x, pos.y, 5);
        }
      }
      if (this.sim.screen === "playing") {
        if (this.sim.mode === "weave" && this.selectedNodeId) {
          const src = this.sim.getNode(this.selectedNodeId);
          if (src && (this.pointerActive || this.draggingFromId)) {
            const dist = Math.hypot(this.pointerWorld.x - src.x, this.pointerWorld.y - src.y);
            const inRange = dist <= MAX_FILAMENT_LENGTH;
            const hitsAcid = this.sim.segmentHitsAcid(src.x, src.y, this.pointerWorld.x, this.pointerWorld.y);
            const previewColor = !inRange ? COLORS.danger : hitsAcid ? COLORS.acid : COLORS.goldBright;
            this.overlayGraphics.lineStyle(3.5, previewColor, 0.85);
            this.overlayGraphics.lineBetween(src.x, src.y, this.pointerWorld.x, this.pointerWorld.y);
            this.overlayGraphics.fillStyle(previewColor, 0.9);
            this.overlayGraphics.fillCircle(this.pointerWorld.x, this.pointerWorld.y, 6);
          }
        } else if (this.sim.mode === "hub") {
          const check = this.sim.canPlaceHub(this.pointerWorld.x, this.pointerWorld.y);
          const color = check.ok ? COLORS.goldBright : COLORS.danger;
          this.overlayGraphics.lineStyle(2.5, color, 0.85);
          this.overlayGraphics.strokeCircle(this.pointerWorld.x, this.pointerWorld.y, 28);
          this.overlayGraphics.fillStyle(color, 0.16);
          this.overlayGraphics.fillCircle(this.pointerWorld.x, this.pointerWorld.y, 28);
        }
      }
      if (this.sim.activeEvent === "rain") {
        this.overlayGraphics.lineStyle(1.8, 11069168, 0.35);
        for (const drop of this.rainDrops) {
          drop.y += drop.speed * dt;
          drop.x -= drop.speed * 0.22 * dt;
          if (drop.y > WORLD_HEIGHT + 20) {
            drop.y = -20;
            drop.x = Math.random() * (WORLD_WIDTH + 160);
          }
          this.overlayGraphics.lineBetween(drop.x, drop.y, drop.x - drop.len * 0.22, drop.y + drop.len);
        }
      }
    }
    syncCallouts() {
      const activeIds = new Set(this.sim.callouts.map((c) => c.id));
      for (const [id, txt] of this.calloutTexts.entries()) {
        if (!activeIds.has(id)) {
          txt.destroy();
          this.calloutTexts.delete(id);
        }
      }
      for (const c of this.sim.callouts) {
        let txt = this.calloutTexts.get(c.id);
        if (!txt) {
          txt = this.add.text(c.x, c.y, c.text, {
            fontFamily: "VarelaUI, sans-serif",
            fontSize: "15px",
            fontStyle: "bold",
            color: c.color,
            stroke: "#160d07",
            strokeThickness: 4
          });
          txt.setOrigin(0.5, 0.5);
          txt.setDepth(40);
          this.calloutTexts.set(c.id, txt);
        }
        txt.setPosition(c.x, c.y);
        txt.setAlpha(Math.min(1, c.life / c.maxLife * 1.4));
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var ForestNetworkSim = class extends eventemitter3_default {
    screen = "title";
    mode = "weave";
    score = 0;
    bestScore = 0;
    biomass = 65;
    canopyHealth = 100;
    seasonIndex = 0;
    seasonTimer = 0;
    activeEvent = "calm";
    eventTimer = 0;
    endless = false;
    paused = false;
    nodes = [];
    links = [];
    packets = [];
    orchids = [];
    acidPockets = [];
    callouts = [];
    elapsed = 0;
    idCounter = 1;
    orchidSpawnTimer = 14;
    insectAttackTimer = 19;
    nextEventCooldown = 22;
    rngState = 133742;
    constructor() {
      super();
      this.resetWorld("title");
    }
    rand() {
      let x = this.rngState;
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      this.rngState = x >>> 0;
      return this.rngState / 4294967296;
    }
    nextId(prefix) {
      return `${prefix}_${this.idCounter++}`;
    }
    resetWorld(targetScreen = "playing") {
      this.screen = targetScreen;
      this.mode = "weave";
      this.score = 0;
      this.biomass = 65;
      this.canopyHealth = 100;
      this.seasonIndex = 0;
      this.seasonTimer = 0;
      this.activeEvent = "calm";
      this.eventTimer = 0;
      this.endless = false;
      this.paused = false;
      this.elapsed = 0;
      this.idCounter = 1;
      this.rngState = 133742;
      this.orchidSpawnTimer = 15;
      this.insectAttackTimer = 21;
      this.nextEventCooldown = 24;
      this.nodes = [];
      this.links = [];
      this.packets = [];
      this.orchids = [];
      this.acidPockets = [];
      this.callouts = [];
      for (const p of INITIAL_ACID_POCKETS) {
        this.acidPockets.push({
          id: this.nextId("acid"),
          x: p.x,
          y: p.y,
          rx: p.rx,
          ry: p.ry,
          pulsePhase: this.rand() * Math.PI * 2
        });
      }
      for (const t of INITIAL_TREES) {
        this.nodes.push({
          id: this.nextId("tree"),
          kind: "tree",
          x: t.x,
          y: t.y,
          radius: 34,
          health: 86,
          sugar: 60,
          mineral: 55,
          fairness: 0.5,
          emitTimer: 1.2 + this.rand() * 1.4,
          insectTimer: 0,
          warnedTimer: 0,
          pulse: 0.3,
          mushrooms: []
        });
      }
      for (const f of INITIAL_FUNGI) {
        this.nodes.push({
          id: this.nextId("fungus"),
          kind: "fungus",
          x: f.x,
          y: f.y,
          radius: 30,
          health: 84,
          sugar: 50,
          mineral: 65,
          fairness: 0.5,
          emitTimer: 1.4 + this.rand() * 1.5,
          insectTimer: 0,
          warnedTimer: 0,
          pulse: 0.2,
          mushrooms: []
        });
      }
      const starterHub = this.createHubNode(640, 295);
      this.nodes.push(starterHub);
      const trees = this.nodes.filter((n) => n.kind === "tree");
      const fungi = this.nodes.filter((n) => n.kind === "fungus");
      this.addLinkRaw(trees[2].id, starterHub.id);
      this.addLinkRaw(trees[1].id, starterHub.id);
      this.addLinkRaw(starterHub.id, fungi[4].id);
      this.addLinkRaw(starterHub.id, fungi[5].id);
      this.emitPacket(trees[2], "sugar");
      this.emitPacket(fungi[4], "mineral");
      this.emit("stateChanged", this.getSnapshot());
    }
    createHubNode(x, y) {
      return {
        id: this.nextId("hub"),
        kind: "hub",
        x,
        y,
        radius: 28,
        health: 100,
        sugar: 50,
        mineral: 50,
        fairness: 1,
        emitTimer: 99,
        insectTimer: 0,
        warnedTimer: 0,
        pulse: 0.8,
        mushrooms: []
      };
    }
    getSeasonLabel() {
      const name = SEASONS[this.seasonIndex % SEASONS.length];
      const year = Math.floor(this.seasonIndex / SEASONS.length) + 1;
      return `${name} ${year}`;
    }
    getSnapshot() {
      const trees = this.nodes.filter((n) => n.kind === "tree");
      const livingTrees = trees.filter((t) => t.health > 10).length;
      return {
        screen: this.screen,
        score: Math.floor(this.score),
        bestScore: Math.floor(this.bestScore),
        biomass: Math.floor(this.biomass),
        canopyHealth: Math.round(this.canopyHealth),
        seasonIndex: this.seasonIndex,
        seasonName: this.getSeasonLabel(),
        activeEvent: this.activeEvent,
        eventTimer: Math.max(0, Math.ceil(this.eventTimer)),
        mode: this.mode,
        nodeCount: this.nodes.length,
        linkCount: this.links.length,
        orchidCount: this.orchids.length,
        endless: this.endless,
        lives: livingTrees,
        player: { x: 640, y: 295 }
      };
    }
    getNode(id) {
      return this.nodes.find((n) => n.id === id);
    }
    getLink(id) {
      return this.links.find((l) => l.id === id);
    }
    setMode(mode) {
      this.mode = mode;
      this.emit("sfx", "click");
      this.emit("stateChanged", this.getSnapshot());
    }
    canConnect(aId, bId) {
      if (aId === bId) return { ok: false, reason: "Same node" };
      const a = this.getNode(aId);
      const b = this.getNode(bId);
      if (!a || !b) return { ok: false, reason: "Invalid node" };
      const exists = this.links.some(
        (l) => l.aId === aId && l.bId === bId || l.aId === bId && l.bId === aId
      );
      if (exists) return { ok: false, reason: "Already linked" };
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist > MAX_FILAMENT_LENGTH) return { ok: false, reason: "Too far \u2014 build a Hub!" };
      if (this.biomass < FILAMENT_COST) return { ok: false, reason: "Need 4 Biomass" };
      const inAcid = this.segmentHitsAcid(a.x, a.y, b.x, b.y);
      return { ok: true, inAcid };
    }
    connectNodes(aId, bId) {
      if (this.screen !== "playing") return false;
      const check = this.canConnect(aId, bId);
      if (!check.ok) {
        const a2 = this.getNode(aId);
        const b2 = this.getNode(bId);
        if (a2 && b2 && check.reason && check.reason !== "Same node") {
          this.addCallout((a2.x + b2.x) * 0.5, (a2.y + b2.y) * 0.5, check.reason, "#ffb4a2");
        }
        return false;
      }
      this.biomass -= FILAMENT_COST;
      const link = this.addLinkRaw(aId, bId);
      const a = this.getNode(aId);
      const b = this.getNode(bId);
      if (link.inAcid) {
        this.addCallout((a.x + b.x) * 0.5, (a.y + b.y) * 0.5 - 10, "Acid Hazard!", "#c6f64c");
        this.emit("sfx", "alert");
      } else {
        this.emit("sfx", "connect");
      }
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    addLinkRaw(aId, bId) {
      const a = this.getNode(aId);
      const b = this.getNode(bId);
      const hasHub = a.kind === "hub" || b.kind === "hub";
      const link = {
        id: this.nextId("link"),
        aId,
        bId,
        integrity: 100,
        inAcid: this.segmentHitsAcid(a.x, a.y, b.x, b.y),
        speedMult: hasHub ? 1.65 : 1,
        activity: 0.7
      };
      this.links.push(link);
      return link;
    }
    pruneLink(linkId) {
      const idx = this.links.findIndex((l) => l.id === linkId);
      if (idx === -1) return false;
      const link = this.links[idx];
      const a = this.getNode(link.aId);
      const b = this.getNode(link.bId);
      this.links.splice(idx, 1);
      this.packets = this.packets.filter((p) => p.linkId !== linkId);
      for (const o of this.orchids) {
        if (o.targetLinkId === linkId) {
          o.targetLinkId = null;
        }
      }
      this.biomass = Math.min(999, this.biomass + 2);
      if (a && b) {
        this.addCallout((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, "Pruned +2", "#ffd166");
      }
      this.emit("sfx", "sever");
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    canPlaceHub(x, y) {
      if (this.biomass < HUB_COST) return { ok: false, reason: `Need ${HUB_COST} Biomass` };
      if (x < 70 || x > WORLD_WIDTH - 70 || y < SOIL_TOP_Y + 46 || y > SOIL_BOTTOM_Y - 26) {
        return { ok: false, reason: "Place inside soil" };
      }
      for (const acid of this.acidPockets) {
        const dx = (x - acid.x) / (acid.rx + 22);
        const dy = (y - acid.y) / (acid.ry + 22);
        if (dx * dx + dy * dy <= 1) {
          return { ok: false, reason: "Too close to Acid!" };
        }
      }
      for (const node of this.nodes) {
        if (Math.hypot(x - node.x, y - node.y) < MIN_HUB_CLEARANCE) {
          return { ok: false, reason: "Too close to node" };
        }
      }
      return { ok: true };
    }
    placeHub(x, y) {
      if (this.screen !== "playing") return null;
      const check = this.canPlaceHub(x, y);
      if (!check.ok) {
        if (check.reason) this.addCallout(x, y - 12, check.reason, "#ffb4a2");
        return null;
      }
      this.biomass -= HUB_COST;
      const hub = this.createHubNode(x, y);
      this.nodes.push(hub);
      this.addCallout(x, y - 24, "Mycelial Hub!", "#ffe28a");
      this.emit("sfx", "hub");
      this.mode = "weave";
      this.emit("stateChanged", this.getSnapshot());
      return hub;
    }
    pruneOrchid(orchidId) {
      const idx = this.orchids.findIndex((o) => o.id === orchidId);
      if (idx === -1) return false;
      const orchid = this.orchids[idx];
      this.orchids.splice(idx, 1);
      this.score += 22;
      this.biomass = Math.min(999, this.biomass + 14);
      this.bestScore = Math.max(this.bestScore, this.score);
      this.addCallout(orchid.x, orchid.y - 18, "+22 Orchid Pruned!", "#f8b7ff");
      this.emit("sfx", "sever");
      this.checkVictory();
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    findNodeAt(x, y, extraRadius = 12) {
      let best = null;
      let bestDist = Infinity;
      for (const node of this.nodes) {
        const d = Math.hypot(x - node.x, y - node.y);
        if (d <= node.radius + extraRadius && d < bestDist) {
          best = node;
          bestDist = d;
        }
      }
      return best;
    }
    findOrchidAt(x, y, extraRadius = 14) {
      for (const o of this.orchids) {
        if (Math.hypot(x - o.x, y - o.y) <= o.radius + extraRadius) {
          return o;
        }
      }
      return null;
    }
    findLinkAt(x, y, threshold = 16) {
      let best = null;
      let bestDist = threshold;
      for (const link of this.links) {
        const a = this.getNode(link.aId);
        const b = this.getNode(link.bId);
        if (!a || !b) continue;
        const d = this.pointToSegmentDist(x, y, a.x, a.y, b.x, b.y);
        if (d < bestDist) {
          bestDist = d;
          best = link;
        }
      }
      return best;
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(dt, 0.1);
      this.elapsed += clampedDt;
      for (const acid of this.acidPockets) {
        acid.pulsePhase += clampedDt * 2.2;
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life -= clampedDt;
        c.y -= 26 * clampedDt;
        if (c.life <= 0) this.callouts.splice(i, 1);
      }
      if (this.screen !== "playing") {
        this.stepAmbientTitle(clampedDt);
        return;
      }
      this.seasonTimer += clampedDt;
      if (this.seasonTimer >= SEASON_DURATION_SEC) {
        this.seasonTimer -= SEASON_DURATION_SEC;
        this.seasonIndex++;
        this.biomass = Math.min(999, this.biomass + 12);
        this.addCallout(WORLD_WIDTH * 0.5, SURFACE_Y + 34, `${this.getSeasonLabel()} Begins (+12 Biomass)`, "#ffe8a3");
        this.emit("stateChanged", this.getSnapshot());
      }
      if (this.activeEvent !== "calm") {
        this.eventTimer -= clampedDt;
        if (this.eventTimer <= 0) {
          this.activeEvent = "calm";
          this.eventTimer = 0;
          this.nextEventCooldown = 18 + this.rand() * 10;
          this.emit("eventBanner", "", "calm");
        }
      } else {
        this.nextEventCooldown -= clampedDt;
        if (this.nextEventCooldown <= 0) {
          const pick = this.rand() < 0.5 ? "rain" : "outbreak";
          this.triggerEvent(pick);
        }
      }
      const orchidRate = this.activeEvent === "outbreak" ? 1.9 : 1;
      this.orchidSpawnTimer -= clampedDt * orchidRate;
      const maxOrchids = this.activeEvent === "outbreak" ? 4 : 2;
      if (this.orchidSpawnTimer <= 0 && this.orchids.length < maxOrchids && this.links.length > 0) {
        this.spawnOrchid();
        this.orchidSpawnTimer = this.activeEvent === "outbreak" ? 7.5 : 17 + this.rand() * 8;
      }
      this.insectAttackTimer -= clampedDt;
      if (this.insectAttackTimer <= 0) {
        this.triggerInsectAttack();
        this.insectAttackTimer = 22 + this.rand() * 10;
      }
      let treeHealthSum = 0;
      let treeCount = 0;
      for (const node of this.nodes) {
        node.pulse = Math.max(0, node.pulse - clampedDt * 1.1);
        if (node.warnedTimer > 0) node.warnedTimer = Math.max(0, node.warnedTimer - clampedDt);
        const connected = this.links.some((l) => l.aId === node.id || l.bId === node.id);
        if (node.kind === "tree") {
          treeCount++;
          if (node.insectTimer > 0) {
            node.insectTimer = Math.max(0, node.insectTimer - clampedDt);
            const dmg = node.warnedTimer > 0 ? 0.6 : 2.1;
            node.health = Math.max(0, node.health - dmg * clampedDt);
          }
          const drain = connected ? 1.05 : 1.75;
          node.mineral = Math.max(0, node.mineral - drain * clampedDt);
          if (node.mineral < 18) {
            node.health = Math.max(0, node.health - 2.2 * clampedDt);
          } else if (node.mineral > 45) {
            node.health = Math.min(100, node.health + 1.3 * clampedDt);
          }
          node.sugar = Math.min(100, node.sugar + 6.5 * clampedDt);
          node.emitTimer -= clampedDt;
          if (node.emitTimer <= 0 && connected && node.sugar >= 16) {
            if (this.emitPacket(node, "sugar")) {
              node.sugar -= 14;
              node.pulse = 0.85;
            }
            node.emitTimer = 2.6 + this.rand() * 0.8;
          }
          treeHealthSum += node.health;
        } else if (node.kind === "fungus") {
          const drain = connected ? 0.95 : 1.45;
          node.sugar = Math.max(0, node.sugar - drain * clampedDt);
          if (node.sugar < 18) {
            node.health = Math.max(0, node.health - 1.8 * clampedDt);
          } else if (node.sugar > 45) {
            node.health = Math.min(100, node.health + 1.5 * clampedDt);
          }
          const mineralProd = this.activeEvent === "rain" ? 4.2 : 6.8;
          node.mineral = Math.min(100, node.mineral + mineralProd * clampedDt);
          node.emitTimer -= clampedDt;
          if (node.emitTimer <= 0 && connected && node.mineral >= 16) {
            if (this.emitPacket(node, "mineral")) {
              node.mineral -= 14;
              node.pulse = 0.85;
            }
            node.emitTimer = 2.7 + this.rand() * 0.9;
          }
        }
        if (node.kind !== "hub") {
          const thriving = connected && node.health >= 70 && node.fairness >= 0.45;
          if (thriving && node.mushrooms.length < 3 && this.rand() < clampedDt * 0.7) {
            const angle = node.mushrooms.length / 3 * Math.PI * 2 + this.rand() * 0.8;
            const dist = node.radius + 8 + this.rand() * 10;
            node.mushrooms.push({
              offsetX: Math.cos(angle) * dist,
              offsetY: Math.sin(angle) * dist * 0.65 + (node.kind === "tree" ? 12 : 0),
              scale: 0.14 + this.rand() * 0.05,
              alpha: 0.1
            });
          }
          for (const m of node.mushrooms) {
            m.alpha = thriving ? Math.min(1, m.alpha + clampedDt * 1.4) : Math.max(0.15, m.alpha - clampedDt * 0.6);
          }
        }
      }
      this.canopyHealth = treeCount > 0 ? treeHealthSum / treeCount : 0;
      for (let i = this.links.length - 1; i >= 0; i--) {
        const link = this.links[i];
        link.activity = Math.max(0.18, link.activity - clampedDt * 0.55);
        if (link.inAcid) {
          link.integrity -= 13.5 * clampedDt;
          if (link.integrity <= 0) {
            const a = this.getNode(link.aId);
            const b = this.getNode(link.bId);
            if (a && b) {
              this.addCallout((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, "Acid Dissolved Filament!", "#c6f64c");
            }
            this.links.splice(i, 1);
            this.packets = this.packets.filter((p) => p.linkId !== link.id);
            this.emit("sfx", "sever");
          }
        } else {
          link.integrity = Math.min(100, link.integrity + 3.5 * clampedDt);
        }
      }
      for (const o of this.orchids) {
        o.growth = Math.min(1, o.growth + clampedDt * 1.6);
        if (!o.targetLinkId || !this.getLink(o.targetLinkId)) {
          o.targetLinkId = this.findNearestLinkId(o.x, o.y, 175);
        }
        if (o.targetLinkId) {
          const link = this.getLink(o.targetLinkId);
          if (link) {
            link.integrity = Math.max(12, link.integrity - 4.5 * clampedDt);
            o.siphonTimer += clampedDt;
            if (o.siphonTimer >= 3.2) {
              o.siphonTimer = 0;
              this.biomass = Math.max(0, this.biomass - 3);
              this.addCallout(o.x, o.y - 20, "-3 Siphoned!", "#f8b7ff");
            }
          }
        }
      }
      const rainSpeedMult = this.activeEvent === "rain" ? 0.68 : 1;
      for (let i = this.packets.length - 1; i >= 0; i--) {
        const p = this.packets[i];
        const link = this.getLink(p.linkId);
        const from = this.getNode(p.fromId);
        const to = this.getNode(p.toId);
        if (!link || !from || !to) {
          this.packets.splice(i, 1);
          continue;
        }
        const dist = Math.max(40, Math.hypot(to.x - from.x, to.y - from.y));
        const acidSlow = link.inAcid ? 0.65 : 1;
        const stepT = p.speed * link.speedMult * rainSpeedMult * acidSlow / dist * clampedDt;
        p.t += stepT;
        link.activity = Math.min(1, link.activity + clampedDt * 1.4);
        if (p.kind !== "warning" && p.t > 0.42 && p.t < 0.58) {
          const latchedOrchid = this.orchids.find((o) => o.targetLinkId === link.id);
          if (latchedOrchid && this.rand() < clampedDt * 2.4) {
            this.addCallout(latchedOrchid.x, latchedOrchid.y - 16, "Packet Stolen!", "#e056fd");
            this.packets.splice(i, 1);
            continue;
          }
        }
        if (p.t >= 1) {
          this.onPacketArrived(p, to);
          this.packets.splice(i, 1);
        }
      }
      if (this.canopyHealth <= 0) {
        this.screen = "gameover";
        this.bestScore = Math.max(this.bestScore, this.score);
        this.emit("sfx", "alert");
        this.emit("stateChanged", this.getSnapshot());
        return;
      }
      this.checkVictory();
      this.emit("stateChanged", this.getSnapshot());
    }
    stepAmbientTitle(dt) {
      for (let i = this.packets.length - 1; i >= 0; i--) {
        const p = this.packets[i];
        const from = this.getNode(p.fromId);
        const to = this.getNode(p.toId);
        if (!from || !to) {
          this.packets.splice(i, 1);
          continue;
        }
        const dist = Math.max(40, Math.hypot(to.x - from.x, to.y - from.y));
        p.t += p.speed / dist * dt;
        if (p.t >= 1) {
          this.packets.splice(i, 1);
        }
      }
      if (this.packets.length < 4 && this.links.length > 0) {
        const trees = this.nodes.filter((n) => n.kind === "tree");
        const fungi = this.nodes.filter((n) => n.kind === "fungus");
        if (this.rand() < 0.5 && trees[2]) this.emitPacket(trees[2], "sugar");
        else if (fungi[4]) this.emitPacket(fungi[4], "mineral");
      }
    }
    checkVictory() {
      if (!this.endless && this.screen === "playing" && this.score >= VICTORY_SCORE) {
        this.screen = "victory";
        this.bestScore = Math.max(this.bestScore, this.score);
        this.emit("sfx", "relay");
        this.emit("stateChanged", this.getSnapshot());
      }
    }
    onPacketArrived(p, node) {
      if (p.remainingPath.length > 0) {
        const nextNodeId = p.remainingPath.shift();
        const nextLink = this.links.find(
          (l) => l.aId === node.id && l.bId === nextNodeId || l.bId === node.id && l.aId === nextNodeId
        );
        if (nextLink) {
          node.pulse = Math.min(1, node.pulse + 0.5);
          this.packets.push({
            id: this.nextId("pkt"),
            kind: p.kind,
            linkId: nextLink.id,
            fromId: node.id,
            toId: nextNodeId,
            t: 0,
            speed: p.speed,
            amount: p.amount,
            remainingPath: p.remainingPath,
            originId: p.originId
          });
          return;
        }
      }
      if (p.kind === "sugar" && node.kind === "fungus") {
        node.sugar = Math.min(100, node.sugar + p.amount);
        node.health = Math.min(100, node.health + 5);
        node.fairness = Math.min(1, node.fairness + 0.14);
        node.pulse = 1;
        const bonus = node.fairness > 0.7 ? 18 : 12;
        this.score += bonus;
        this.biomass = Math.min(999, this.biomass + 5);
        this.bestScore = Math.max(this.bestScore, this.score);
        this.emit("sfx", "trade");
      } else if (p.kind === "mineral" && node.kind === "tree") {
        const rainMult = this.activeEvent === "rain" ? 0.65 : 1;
        node.mineral = Math.min(100, node.mineral + p.amount * rainMult);
        node.health = Math.min(100, node.health + 5.5 * rainMult);
        node.fairness = Math.min(1, node.fairness + 0.14);
        node.pulse = 1;
        const bonus = node.fairness > 0.7 ? 20 : 14;
        this.score += bonus;
        this.biomass = Math.min(999, this.biomass + 6);
        this.bestScore = Math.max(this.bestScore, this.score);
        this.emit("sfx", "trade");
      } else if (p.kind === "warning" && node.kind === "tree" && node.id !== p.originId) {
        node.warnedTimer = 15;
        node.health = Math.min(100, node.health + 6);
        node.pulse = 1;
        this.score += 35;
        this.biomass = Math.min(999, this.biomass + 10);
        this.bestScore = Math.max(this.bestScore, this.score);
        this.addCallout(node.x, node.y - 24, "+35 Warning Relayed!", "#ffd166");
        this.emit("sfx", "relay");
      }
    }
    emitPacket(source, kind) {
      const targetKind = kind === "sugar" ? "fungus" : "tree";
      const candidates = this.nodes.filter((n) => n.kind === targetKind && n.id !== source.id);
      candidates.sort((a, b) => {
        const needA = kind === "sugar" ? a.sugar : a.mineral;
        const needB = kind === "sugar" ? b.sugar : b.mineral;
        return needA - needB;
      });
      for (const target of candidates) {
        const path = this.findShortestPath(source.id, target.id);
        if (path && path.length >= 2) {
          const firstHop = path[1];
          const link = this.links.find(
            (l) => l.aId === source.id && l.bId === firstHop || l.bId === source.id && l.aId === firstHop
          );
          if (!link) continue;
          this.packets.push({
            id: this.nextId("pkt"),
            kind,
            linkId: link.id,
            fromId: source.id,
            toId: firstHop,
            t: 0,
            speed: kind === "warning" ? 210 : 138,
            amount: 22,
            remainingPath: path.slice(2),
            originId: source.id
          });
          return true;
        }
      }
      return false;
    }
    findShortestPath(startId, goalId) {
      const dist = /* @__PURE__ */ new Map();
      const prev = /* @__PURE__ */ new Map();
      const visited = /* @__PURE__ */ new Set();
      dist.set(startId, 0);
      while (true) {
        let current = null;
        let best = Infinity;
        for (const [id, d] of dist.entries()) {
          if (!visited.has(id) && d < best) {
            best = d;
            current = id;
          }
        }
        if (!current) break;
        if (current === goalId) {
          const path = [];
          let cur = goalId;
          while (cur) {
            path.unshift(cur);
            cur = prev.get(cur);
          }
          return path;
        }
        visited.add(current);
        const curNode = this.getNode(current);
        if (!curNode) continue;
        for (const link of this.links) {
          const neighborId = link.aId === current ? link.bId : link.bId === current ? link.aId : null;
          if (!neighborId || visited.has(neighborId)) continue;
          const nb = this.getNode(neighborId);
          if (!nb) continue;
          const segLen = Math.hypot(nb.x - curNode.x, nb.y - curNode.y);
          const weight = segLen / link.speedMult * (link.inAcid ? 2.4 : 1);
          const alt = best + weight;
          if (alt < (dist.get(neighborId) ?? Infinity)) {
            dist.set(neighborId, alt);
            prev.set(neighborId, current);
          }
        }
      }
      return null;
    }
    triggerEvent(kind) {
      this.activeEvent = kind;
      if (kind === "rain") {
        this.eventTimer = 16;
        this.emit(
          "eventBanner",
          "Heavy Rain \u2014 Minerals diluted & signals slowed across the network!",
          "rain"
        );
        this.emit("sfx", "alert");
      } else if (kind === "outbreak") {
        this.eventTimer = 15;
        this.emit(
          "eventBanner",
          "Spore Outbreak \u2014 Parasitic Orchids spreading fast! Tap them to prune!",
          "outbreak"
        );
        this.spawnOrchid();
        this.emit("sfx", "alert");
      } else if (kind === "insect") {
        this.eventTimer = 10;
        this.triggerInsectAttack();
      } else {
        this.eventTimer = 0;
        this.emit("eventBanner", "", "calm");
      }
      this.emit("stateChanged", this.getSnapshot());
    }
    spawnOrchid() {
      if (this.links.length === 0) return null;
      const link = this.links[Math.floor(this.rand() * this.links.length)];
      const a = this.getNode(link.aId);
      const b = this.getNode(link.bId);
      if (!a || !b) return null;
      const midX = (a.x + b.x) * 0.5;
      const midY = (a.y + b.y) * 0.5;
      const angle = this.rand() * Math.PI * 2;
      const offset = 54 + this.rand() * 28;
      const x = Math.max(95, Math.min(WORLD_WIDTH - 95, midX + Math.cos(angle) * offset));
      const y = Math.max(SOIL_TOP_Y + 60, Math.min(SOIL_BOTTOM_Y - 35, midY + Math.sin(angle) * offset));
      const orchid = {
        id: this.nextId("orchid"),
        x,
        y,
        radius: 28,
        targetLinkId: link.id,
        siphonTimer: 0,
        growth: 0.1,
        hp: 1
      };
      this.orchids.push(orchid);
      this.addCallout(x, y - 24, "Parasitic Orchid!", "#f8b7ff");
      this.emit("sfx", "alert");
      this.emit("stateChanged", this.getSnapshot());
      return orchid;
    }
    triggerInsectAttack() {
      const trees = this.nodes.filter((n) => n.kind === "tree");
      if (trees.length === 0) return;
      const victim = trees[Math.floor(this.rand() * trees.length)];
      victim.insectTimer = 11;
      victim.pulse = 1;
      this.addCallout(victim.x, victim.y - 28, "Insect Attack! Relaying...", "#ffd166");
      this.emit(
        "eventBanner",
        "Insect Alert! Connected trees are relaying chemical defense warnings.",
        "insect"
      );
      if (this.activeEvent === "calm") {
        this.activeEvent = "insect";
        this.eventTimer = 9;
      }
      this.emit("sfx", "relay");
      for (const other of trees) {
        if (other.id === victim.id) continue;
        const path = this.findShortestPath(victim.id, other.id);
        if (path && path.length >= 2) {
          const firstHop = path[1];
          const link = this.links.find(
            (l) => l.aId === victim.id && l.bId === firstHop || l.bId === victim.id && l.aId === firstHop
          );
          if (!link) continue;
          this.packets.push({
            id: this.nextId("warn"),
            kind: "warning",
            linkId: link.id,
            fromId: victim.id,
            toId: firstHop,
            t: 0,
            speed: 225,
            amount: 1,
            remainingPath: path.slice(2),
            originId: victim.id
          });
        }
      }
    }
    findNearestLinkId(x, y, maxDist) {
      let bestId = null;
      let bestDist = maxDist;
      for (const link of this.links) {
        const a = this.getNode(link.aId);
        const b = this.getNode(link.bId);
        if (!a || !b) continue;
        const d = this.pointToSegmentDist(x, y, a.x, a.y, b.x, b.y);
        if (d < bestDist) {
          bestDist = d;
          bestId = link.id;
        }
      }
      return bestId;
    }
    segmentHitsAcid(x1, y1, x2, y2) {
      for (const acid of this.acidPockets) {
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          const px = x1 + (x2 - x1) * t;
          const py = y1 + (y2 - y1) * t;
          const dx = (px - acid.x) / acid.rx;
          const dy = (py - acid.y) / acid.ry;
          if (dx * dx + dy * dy <= 0.92) return true;
        }
      }
      return false;
    }
    pointToSegmentDist(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq === 0) return Math.hypot(px - x1, py - y1);
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
    addCallout(x, y, text, color = "#fff3d6") {
      this.callouts.push({
        id: this.nextId("msg"),
        x,
        y,
        text,
        color,
        life: 1.55,
        maxLife: 1.55
      });
    }
  };

  // src/ui.ts
  var GameUI = class {
    constructor(hooks, initialMuted) {
      this.hooks = hooks;
      this.updateMuteIcon(initialMuted);
      const coarse = window.matchMedia?.("(pointer: coarse)").matches;
      const hintEl = document.getElementById("copy-weave-hint");
      if (hintEl && coarse) {
        hintEl.textContent = "Tap one node then tap another (or drag) to weave glowing golden filaments.";
      }
      this.btnStart.addEventListener("click", () => this.hooks.onStart());
      this.btnRestart.addEventListener("click", () => this.hooks.onRestart());
      this.btnEndless.addEventListener("click", () => this.hooks.onContinueEndless());
      this.btnWeave.addEventListener("click", () => this.hooks.onSelectMode("weave"));
      this.btnHub.addEventListener("click", () => this.hooks.onSelectMode("hub"));
      this.btnPrune.addEventListener("click", () => this.hooks.onSelectMode("prune"));
      this.btnMute.addEventListener("click", () => {
        const muted = this.hooks.onToggleMute();
        this.updateMuteIcon(muted);
      });
      this.btnHelp.addEventListener("click", () => {
        this.modalHelp.classList.remove("hidden");
        this.hooks.onToggleHelp(true);
      });
      this.btnHelpClose.addEventListener("click", () => {
        this.modalHelp.classList.add("hidden");
        this.hooks.onToggleHelp(false);
      });
    }
    hooks;
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    eventBanner = document.getElementById("event-banner");
    scoreEl = document.getElementById("hud-score");
    biomassEl = document.getElementById("hud-biomass");
    canopyBar = document.getElementById("hud-canopy-bar");
    canopyText = document.getElementById("hud-canopy-text");
    seasonEl = document.getElementById("hud-season");
    btnWeave = document.getElementById("btn-mode-weave");
    btnHub = document.getElementById("btn-mode-hub");
    btnPrune = document.getElementById("btn-mode-prune");
    btnMute = document.getElementById("btn-mute");
    btnHelp = document.getElementById("btn-help");
    btnHelpClose = document.getElementById("btn-help-close");
    modalTitle = document.getElementById("modal-title");
    modalHelp = document.getElementById("modal-help");
    modalEnd = document.getElementById("modal-end");
    btnStart = document.getElementById("btn-start");
    btnRestart = document.getElementById("btn-restart");
    btnEndless = document.getElementById("btn-endless");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endDesc = document.getElementById("end-desc");
    endScore = document.getElementById("end-score");
    endBest = document.getElementById("end-best");
    endSeasons = document.getElementById("end-seasons");
    updateMuteIcon(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    showBanner(text, kind) {
      if (!text || kind === "calm") {
        this.eventBanner.style.display = "none";
        this.eventBanner.className = "";
        this.eventBanner.textContent = "";
        return;
      }
      this.eventBanner.textContent = text;
      this.eventBanner.className = kind;
      this.eventBanner.style.display = "block";
    }
    render(snap) {
      const playing = snap.screen === "playing";
      this.hudTop.style.display = playing ? "flex" : "none";
      this.hudBottom.style.display = playing ? "flex" : "none";
      this.modalTitle.classList.toggle("hidden", snap.screen !== "title");
      this.modalEnd.classList.toggle("hidden", snap.screen !== "victory" && snap.screen !== "gameover");
      if (snap.screen === "victory" || snap.screen === "gameover") {
        this.modalHelp.classList.add("hidden");
        this.showBanner("", "calm");
        const isWin = snap.screen === "victory";
        this.endKicker.textContent = isWin ? "Symbiotic Harmony Reached" : "Canopy Collapse";
        this.endTitle.textContent = isWin ? "The Grove Flourishes!" : "The Roots Grew Silent";
        this.endDesc.textContent = isWin ? "Your glowing mycorrhizal network has united the forest floor, nourishing every sunlit canopy tree and deep-soil fungus." : "Too many sunlit trees starved or fell to insects and parasites. Reweave the subterranean web to restore the grove.";
        this.endScore.textContent = String(snap.score);
        this.endBest.textContent = String(snap.bestScore);
        this.endSeasons.textContent = String(snap.seasonIndex + 1);
        this.btnEndless.classList.toggle("hidden", !isWin);
      }
      this.scoreEl.textContent = snap.endless ? `${snap.score} \u2605` : `${snap.score} / ${VICTORY_SCORE}`;
      this.biomassEl.textContent = String(snap.biomass);
      this.seasonEl.textContent = snap.seasonName;
      const health = Math.max(0, Math.min(100, snap.canopyHealth));
      this.canopyBar.style.width = `${health}%`;
      this.canopyText.textContent = `${health}%`;
      if (health > 60) {
        this.canopyBar.style.backgroundColor = "#7ae582";
        this.canopyText.className = "hud-value green";
      } else if (health > 30) {
        this.canopyBar.style.backgroundColor = "#ffd166";
        this.canopyText.className = "hud-value gold";
      } else {
        this.canopyBar.style.backgroundColor = "#ff6b6b";
        this.canopyText.className = "hud-value danger";
      }
      this.btnWeave.classList.toggle("active", snap.mode === "weave");
      this.btnHub.classList.toggle("active", snap.mode === "hub");
      this.btnPrune.classList.toggle("active", snap.mode === "prune");
      this.btnHub.textContent = `\u2742 Build Hub (${HUB_COST})`;
      this.btnHub.style.opacity = snap.biomass >= HUB_COST ? "1" : "0.68";
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const sim = new ForestNetworkSim();
    const audio = new GameAudio();
    void audio.preload();
    const savedBest = await loadState("best_symbiosis", 0);
    if (Number.isFinite(savedBest) && savedBest > 0) {
      sim.bestScore = savedBest;
    }
    const ui = new GameUI(
      {
        onStart: () => {
          audio.unlockAndStartBgm();
          audio.playSfx("click");
          sim.resetWorld("playing");
        },
        onRestart: () => {
          audio.unlockAndStartBgm();
          audio.playSfx("click");
          sim.resetWorld("playing");
        },
        onContinueEndless: () => {
          audio.unlockAndStartBgm();
          audio.playSfx("click");
          sim.endless = true;
          sim.screen = "playing";
          sim.emit("stateChanged", sim.getSnapshot());
        },
        onSelectMode: (mode) => {
          audio.unlockAndStartBgm();
          sim.setMode(mode);
        },
        onToggleMute: () => {
          audio.unlockAndStartBgm();
          return audio.toggleMute();
        },
        onToggleHelp: (open) => {
          audio.unlockAndStartBgm();
          audio.playSfx("click");
          sim.paused = open;
        }
      },
      audio.isMuted()
    );
    let lastSavedBest = sim.bestScore;
    sim.on("sfx", (name) => audio.playSfx(name));
    sim.on("eventBanner", (text, kind) => ui.showBanner(text, kind));
    sim.on("stateChanged", (snap) => {
      ui.render(snap);
      if (snap.bestScore > lastSavedBest + 20 || snap.screen === "victory" || snap.screen === "gameover") {
        lastSavedBest = snap.bestScore;
        void saveState("best_symbiosis", lastSavedBest);
      }
    });
    registerAutoSave(() => ({ best_symbiosis: Math.floor(sim.bestScore) }), {
      intervalMs: 15e3
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "m" || e.key === "M") {
        const muted = audio.toggleMute();
        ui.updateMuteIcon(muted);
      }
    });
    ui.render(sim.getSnapshot());
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#1b1109",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [NetworkScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.scene.start("NetworkScene", {
      sim,
      onFirstGesture: () => audio.unlockAndStartBgm()
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      sim.paused = true;
    });
    phaserGame.canvas?.addEventListener("webglcontextrestored", () => {
      sim.paused = false;
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startGame() {
        sim.resetWorld("playing");
      },
      restartGame() {
        sim.resetWorld("playing");
      },
      setMode(mode) {
        sim.setMode(mode);
      },
      spawnOrchidNow() {
        sim.spawnOrchid();
      },
      triggerEventNow(kind) {
        sim.triggerEvent(kind);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUphSU1uWS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvTmV0d29ya1NjZW5lLnRzIiwgIi4uL3NyYy9jb25zdGFudHMudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IE5ldHdvcmtTY2VuZSB9IGZyb20gJy4vc2NlbmVzL05ldHdvcmtTY2VuZSc7XG5pbXBvcnQgeyBGb3Jlc3ROZXR3b3JrU2ltIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgU2Vhc29uRXZlbnRLaW5kLCBUb29sTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBvZmZsaW5lIGZvbnRzIGJlZm9yZSByZW5kZXJpbmcgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBGb3Jlc3ROZXR3b3JrU2ltKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICAvLyBIeWRyYXRlIHBlcnNpc3RlbnQgbGlmZXRpbWUgYmVzdCBzY29yZVxuICBjb25zdCBzYXZlZEJlc3QgPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPignYmVzdF9zeW1iaW9zaXMnLCAwKTtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShzYXZlZEJlc3QpICYmIHNhdmVkQmVzdCA+IDApIHtcbiAgICBzaW0uYmVzdFNjb3JlID0gc2F2ZWRCZXN0O1xuICB9XG5cbiAgY29uc3QgdWkgPSBuZXcgR2FtZVVJKFxuICAgIHtcbiAgICAgIG9uU3RhcnQ6ICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgc2ltLnJlc2V0V29ybGQoJ3BsYXlpbmcnKTtcbiAgICAgIH0sXG4gICAgICBvblJlc3RhcnQ6ICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgc2ltLnJlc2V0V29ybGQoJ3BsYXlpbmcnKTtcbiAgICAgIH0sXG4gICAgICBvbkNvbnRpbnVlRW5kbGVzczogKCkgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICBzaW0uZW5kbGVzcyA9IHRydWU7XG4gICAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHNpbS5lbWl0KCdzdGF0ZUNoYW5nZWQnLCBzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICB9LFxuICAgICAgb25TZWxlY3RNb2RlOiAobW9kZTogVG9vbE1vZGUpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgc2ltLnNldE1vZGUobW9kZSk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHJldHVybiBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVIZWxwOiAob3BlbjogYm9vbGVhbikgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICBzaW0ucGF1c2VkID0gb3BlbjtcbiAgICAgIH0sXG4gICAgfSxcbiAgICBhdWRpby5pc011dGVkKClcbiAgKTtcblxuICAvLyBTeW5jIHNpbXVsYXRpb24gZXZlbnRzIC0+IEF1ZGlvICYgVUlcbiAgbGV0IGxhc3RTYXZlZEJlc3QgPSBzaW0uYmVzdFNjb3JlO1xuICBzaW0ub24oJ3NmeCcsIChuYW1lKSA9PiBhdWRpby5wbGF5U2Z4KG5hbWUpKTtcbiAgc2ltLm9uKCdldmVudEJhbm5lcicsICh0ZXh0LCBraW5kKSA9PiB1aS5zaG93QmFubmVyKHRleHQsIGtpbmQpKTtcbiAgc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCAoc25hcCkgPT4ge1xuICAgIHVpLnJlbmRlcihzbmFwKTtcbiAgICBpZiAoc25hcC5iZXN0U2NvcmUgPiBsYXN0U2F2ZWRCZXN0ICsgMjAgfHwgc25hcC5zY3JlZW4gPT09ICd2aWN0b3J5JyB8fCBzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgbGFzdFNhdmVkQmVzdCA9IHNuYXAuYmVzdFNjb3JlO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ2Jlc3Rfc3ltYmlvc2lzJywgbGFzdFNhdmVkQmVzdCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBUYWItY2xvc2UgYXV0by1zYXZlIGZvciBiZXN0IHNjb3JlXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgYmVzdF9zeW1iaW9zaXM6IE1hdGguZmxvb3Ioc2ltLmJlc3RTY29yZSkgfSksIHtcbiAgICBpbnRlcnZhbE1zOiAxNTAwMCxcbiAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgbXV0ZSB0b2dnbGVcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdWkudXBkYXRlTXV0ZUljb24obXV0ZWQpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gSW5pdGlhbCBVSSByZW5kZXJcbiAgdWkucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcblxuICAvLyBMYXVuY2ggUGhhc2VyIDQgZ2FtZSB3aXRoIG1pcG1hcHBpbmcgYW5kIHJlc3BvbnNpdmUgUkVTSVpFIHNjYWxpbmdcbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWIxMTA5JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW05ldHdvcmtTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuICBwaGFzZXJHYW1lLnNjZW5lLnN0YXJ0KCdOZXR3b3JrU2NlbmUnLCB7XG4gICAgc2ltLFxuICAgIG9uRmlyc3RHZXN0dXJlOiAoKSA9PiBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICB9KTtcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc2ltLnJlc2V0V29ybGQoJ3BsYXlpbmcnKTtcbiAgICB9LFxuICAgIHJlc3RhcnRHYW1lKCkge1xuICAgICAgc2ltLnJlc2V0V29ybGQoJ3BsYXlpbmcnKTtcbiAgICB9LFxuICAgIHNldE1vZGUobW9kZTogVG9vbE1vZGUpIHtcbiAgICAgIHNpbS5zZXRNb2RlKG1vZGUpO1xuICAgIH0sXG4gICAgc3Bhd25PcmNoaWROb3coKSB7XG4gICAgICBzaW0uc3Bhd25PcmNoaWQoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJFdmVudE5vdyhraW5kOiBTZWFzb25FdmVudEtpbmQpIHtcbiAgICAgIHNpbS50cmlnZ2VyRXZlbnQoa2luZCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3Jvb3RfbXljZWxpdW1fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9mb3Jlc3RfbmV0d29yay5tcDMnLFxuICAgICAgY29ubmVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfY29ubmVjdC53YXYnLFxuICAgICAgc2V2ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3NldmVyLndhdicsXG4gICAgICBodWI6ICdhc3NldHMvYXVkaW8vc2Z4X2h1Yi53YXYnLFxuICAgICAgdHJhZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3RyYWRlLndhdicsXG4gICAgICByZWxheTogJ2Fzc2V0cy9hdWRpby9zZnhfcmVsYXkud2F2JyxcbiAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGVydC53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KG5hbWU6ICdjb25uZWN0JyB8ICdzZXZlcicgfCAnaHViJyB8ICd0cmFkZScgfCAncmVsYXknIHwgJ2FsZXJ0JyB8ICdjbGljaycpOiB2b2lkIHtcbiAgICBjb25zdCBqaXR0ZXIgPSBuYW1lID09PSAndHJhZGUnID8gMC4wOCA6IDAuMDQ7XG4gICAgY29uc3QgbWluR2FwTXMgPSBuYW1lID09PSAndHJhZGUnID8gMTgwIDogNjA7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KG5hbWUsIHsgaml0dGVyLCBtaW5HYXBNcyB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQ09MT1JTLFxuICBNQVhfRklMQU1FTlRfTEVOR1RILFxuICBXT1JMRF9IRUlHSFQsXG4gIFdPUkxEX1dJRFRILFxufSBmcm9tICcuLi9jb25zdGFudHMnO1xuaW1wb3J0IHR5cGUgeyBGb3Jlc3ROZXR3b3JrU2ltIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEZpbGFtZW50TGluaywgTmV0d29ya05vZGUsIFBhcmFzaXRpY09yY2hpZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIE5vZGVWaXN1YWwge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbXVzaHJvb21zOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXTtcbn1cblxuaW50ZXJmYWNlIE9yY2hpZFZpc3VhbCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5pbnRlcmZhY2UgQWNpZFZpc3VhbCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5leHBvcnQgY2xhc3MgTmV0d29ya1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBGb3Jlc3ROZXR3b3JrU2ltO1xuICBwcml2YXRlIG9uRmlyc3RHZXN0dXJlITogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGFja2V0R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3ZlcmxheUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgbm9kZVZpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgTm9kZVZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBvcmNoaWRWaXN1YWxzID0gbmV3IE1hcDxzdHJpbmcsIE9yY2hpZFZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBhY2lkVmlzdWFscyA9IG5ldyBNYXA8c3RyaW5nLCBBY2lkVmlzdWFsPigpO1xuICBwcml2YXRlIGNhbGxvdXRUZXh0cyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4oKTtcblxuICBwcml2YXRlIHNlbGVjdGVkTm9kZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnZ2luZ0Zyb21JZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcG9pbnRlcldvcmxkID0geyB4OiBXT1JMRF9XSURUSCAqIDAuNSwgeTogV09STERfSEVJR0hUICogMC41IH07XG4gIHByaXZhdGUgcG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcmFpbkRyb3BzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBsZW46IG51bWJlcjsgc3BlZWQ6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ05ldHdvcmtTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YTogeyBzaW06IEZvcmVzdE5ldHdvcmtTaW07IG9uRmlyc3RHZXN0dXJlOiAoKSA9PiB2b2lkIH0pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IGRhdGEuc2ltO1xuICAgIHRoaXMub25GaXJzdEdlc3R1cmUgPSBkYXRhLm9uRmlyc3RHZXN0dXJlO1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ2dpbmdGcm9tSWQgPSBudWxsO1xuICAgIHRoaXMubm9kZVZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLm9yY2hpZFZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmFjaWRWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5jYWxsb3V0VGV4dHMuY2xlYXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfc29pbCcsICdhc3NldHMvYmFja2dyb3VuZHMvc29pbF9jdXRhd2F5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2Fub3B5X3RyZWUnLCAnYXNzZXRzL3Nwcml0ZXMvY2Fub3B5X3RyZWUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmdW5nYWxfbm9kZScsICdhc3NldHMvc3ByaXRlcy9mdW5nYWxfbm9kZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ215Y2VsaWFsX2h1YicsICdhc3NldHMvc3ByaXRlcy9teWNlbGlhbF9odWIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYXJhc2l0aWNfb3JjaGlkJywgJ2Fzc2V0cy9zcHJpdGVzL3BhcmFzaXRpY19vcmNoaWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhY2lkX3BvY2tldCcsICdhc3NldHMvc3ByaXRlcy9hY2lkX3BvY2tldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dsb3dfbXVzaHJvb20nLCAnYXNzZXRzL3Nwcml0ZXMvZ2xvd19tdXNocm9vbS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gQmFja2dyb3VuZCBjdXRhd2F5IHNvaWwgd2l0aCBzbGlnaHQgYmxlZWQgc28gcmVzaXplIGNvdmVycyB2aWV3cG9ydCBzbW9vdGhseVxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZShXT1JMRF9XSURUSCAqIDAuNSwgV09STERfSEVJR0hUICogMC41LCAnYmdfc29pbCcpO1xuICAgIHRoaXMuYmcuc2V0RGlzcGxheVNpemUoV09STERfV0lEVEggKiAxLjE4LCBXT1JMRF9IRUlHSFQgKiAxLjE4KTtcbiAgICB0aGlzLmJnLnNldERlcHRoKDApO1xuXG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5wYWNrZXRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjUpO1xuICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMik7XG5cbiAgICAvLyBTZWVkIHJhaW4gZHJvcGxldHMgZm9yIEhlYXZ5IFJhaW4gc2Vhc29uYWwgZXZlbnRcbiAgICB0aGlzLnJhaW5Ecm9wcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5yYWluRHJvcHMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiBXT1JMRF9XSURUSCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIFdPUkxEX0hFSUdIVCxcbiAgICAgICAgbGVuOiAxNiArIE1hdGgucmFuZG9tKCkgKiAxOCxcbiAgICAgICAgc3BlZWQ6IDM2MCArIE1hdGgucmFuZG9tKCkgKiAyMjAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBQcmV2ZW50IHJpZ2h0LWNsaWNrIGNvbnRleHQgbWVudSBvbiBjYW52YXMgc28gcmlnaHQtY2xpY2sgcHJ1bmVzIGZpbGFtZW50cyBjbGVhbmx5XG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG5cbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcbiAgICB0aGlzLmFwcGx5Q2FtZXJhTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUNhbWVyYUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5ub2RlVmlzdWFscy5jbGVhcigpO1xuICAgICAgdGhpcy5vcmNoaWRWaXN1YWxzLmNsZWFyKCk7XG4gICAgICB0aGlzLmFjaWRWaXN1YWxzLmNsZWFyKCk7XG4gICAgICB0aGlzLmNhbGxvdXRUZXh0cy5jbGVhcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUNhbWVyYUxheW91dCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbWVyYXMgfHwgIXRoaXMuY2FtZXJhcy5tYWluKSByZXR1cm47XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3Qgem9vbVggPSB2aWV3VyAvIFdPUkxEX1dJRFRIO1xuICAgIGNvbnN0IHpvb21ZID0gdmlld0ggLyBXT1JMRF9IRUlHSFQ7XG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWluKHpvb21YLCB6b29tWSk7XG4gICAgY2FtLnNldFpvb20oTWF0aC5tYXgoMC4yNSwgem9vbSkpO1xuICAgIGNhbS5jZW50ZXJPbihXT1JMRF9XSURUSCAqIDAuNSwgV09STERfSEVJR0hUICogMC41KTtcblxuICAgIC8vIFN0cmV0Y2ggYmFja2dyb3VuZCBzbW9vdGhseSB0byBjb3ZlciBhbnkgZXh0cmEgbGV0dGVyYm94IGFyZWFcbiAgICBjb25zdCBjb3ZlclcgPSBNYXRoLm1heChXT1JMRF9XSURUSCwgdmlld1cgLyBNYXRoLm1heCgwLjI1LCB6b29tKSkgKyA0MDtcbiAgICBjb25zdCBjb3ZlckggPSBNYXRoLm1heChXT1JMRF9IRUlHSFQsIHZpZXdIIC8gTWF0aC5tYXgoMC4yNSwgem9vbSkpICsgNDA7XG4gICAgdGhpcy5iZy5zZXREaXNwbGF5U2l6ZShjb3ZlclcsIGNvdmVySCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXQoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMub25GaXJzdEdlc3R1cmUoKTtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBjb25zdCB3eCA9IHBvaW50ZXIud29ybGRYO1xuICAgICAgY29uc3Qgd3kgPSBwb2ludGVyLndvcmxkWTtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkID0geyB4OiB3eCwgeTogd3kgfTtcbiAgICAgIHRoaXMucG9pbnRlckFjdGl2ZSA9IHRydWU7XG5cbiAgICAgIC8vIFJpZ2h0LWNsaWNrIGFsd2F5cyBwcnVuZXMgb3JjaGlkIG9yIGZpbGFtZW50IGltbWVkaWF0ZWx5XG4gICAgICBpZiAocG9pbnRlci5yaWdodEJ1dHRvbkRvd24oKSkge1xuICAgICAgICBjb25zdCBvcmNoaWQgPSB0aGlzLnNpbS5maW5kT3JjaGlkQXQod3gsIHd5LCAxOCk7XG4gICAgICAgIGlmIChvcmNoaWQpIHtcbiAgICAgICAgICB0aGlzLnNpbS5wcnVuZU9yY2hpZChvcmNoaWQuaWQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBsaW5rID0gdGhpcy5zaW0uZmluZExpbmtBdCh3eCwgd3ksIDE4KTtcbiAgICAgICAgaWYgKGxpbmspIHtcbiAgICAgICAgICB0aGlzLnNpbS5wcnVuZUxpbmsobGluay5pZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgICAgICB0aGlzLmRyYWdnaW5nRnJvbUlkID0gbnVsbDtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBUYXBwaW5nIGFuIG9yY2hpZCBpbiBBTlkgbW9kZSBwcnVuZXMgaXQgaW1tZWRpYXRlbHkgZm9yIGNyaXNwLCByZXNwb25zaXZlIGZlZWxcbiAgICAgIGNvbnN0IGhpdE9yY2hpZCA9IHRoaXMuc2ltLmZpbmRPcmNoaWRBdCh3eCwgd3ksIDE4KTtcbiAgICAgIGlmIChoaXRPcmNoaWQpIHtcbiAgICAgICAgdGhpcy5zaW0ucHJ1bmVPcmNoaWQoaGl0T3JjaGlkLmlkKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdGcm9tSWQgPSBudWxsO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNpbS5tb2RlID09PSAncHJ1bmUnKSB7XG4gICAgICAgIGNvbnN0IGxpbmsgPSB0aGlzLnNpbS5maW5kTGlua0F0KHd4LCB3eSwgMjApO1xuICAgICAgICBpZiAobGluaykge1xuICAgICAgICAgIHRoaXMuc2ltLnBydW5lTGluayhsaW5rLmlkKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNpbS5tb2RlID09PSAnaHViJykge1xuICAgICAgICB0aGlzLnNpbS5wbGFjZUh1Yih3eCwgd3kpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIFdlYXZlIG1vZGU6IHN1cHBvcnRzIEJPVEggZHJhZy10by1jb25uZWN0IEFORCB0YXAtbm9kZS10aGVuLXRhcC10YXJnZXRcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLnNpbS5maW5kTm9kZUF0KHd4LCB3eSwgMTYpO1xuICAgICAgaWYgKG5vZGUpIHtcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWROb2RlSWQgJiYgdGhpcy5zZWxlY3RlZE5vZGVJZCAhPT0gbm9kZS5pZCkge1xuICAgICAgICAgIHRoaXMuc2ltLmNvbm5lY3ROb2Rlcyh0aGlzLnNlbGVjdGVkTm9kZUlkLCBub2RlLmlkKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmRyYWdnaW5nRnJvbUlkID0gbnVsbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbm9kZS5pZDtcbiAgICAgICAgICB0aGlzLmRyYWdnaW5nRnJvbUlkID0gbm9kZS5pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdGcm9tSWQgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkID0geyB4OiBwb2ludGVyLndvcmxkWCwgeTogcG9pbnRlci53b3JsZFkgfTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyQWN0aXZlID0gZmFsc2U7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ0Zyb21JZCkgcmV0dXJuO1xuXG4gICAgICBjb25zdCB3eCA9IHBvaW50ZXIud29ybGRYO1xuICAgICAgY29uc3Qgd3kgPSBwb2ludGVyLndvcmxkWTtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuc2ltLmZpbmROb2RlQXQod3gsIHd5LCAxOCk7XG4gICAgICBpZiAodGFyZ2V0ICYmIHRhcmdldC5pZCAhPT0gdGhpcy5kcmFnZ2luZ0Zyb21JZCkge1xuICAgICAgICB0aGlzLnNpbS5jb25uZWN0Tm9kZXModGhpcy5kcmFnZ2luZ0Zyb21JZCwgdGFyZ2V0LmlkKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICB9XG4gICAgICB0aGlzLmRyYWdnaW5nRnJvbUlkID0gbnVsbDtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLU9ORScsICgpID0+IHRoaXMuc2ltLnNldE1vZGUoJ3dlYXZlJykpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVRXTycsICgpID0+IHRoaXMuc2ltLnNldE1vZGUoJ2h1YicpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1USFJFRScsICgpID0+IHRoaXMuc2ltLnNldE1vZGUoJ3BydW5lJykpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVTQycsICgpID0+IHtcbiAgICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgICAgdGhpcy5kcmFnZ2luZ0Zyb21JZCA9IG51bGw7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGFNcyAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG5cbiAgICB0aGlzLnN5bmNTcHJpdGVzKGR0KTtcbiAgICB0aGlzLnJlbmRlck5ldHdvcmtHcmFwaGljcyhkdCk7XG4gICAgdGhpcy5zeW5jQ2FsbG91dHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1Nwcml0ZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIDEuIEFjaWQgUG9ja2V0c1xuICAgIGNvbnN0IGFjdGl2ZUFjaWRJZHMgPSBuZXcgU2V0KHRoaXMuc2ltLmFjaWRQb2NrZXRzLm1hcCgoYSkgPT4gYS5pZCkpO1xuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMuYWNpZFZpc3VhbHMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUFjaWRJZHMuaGFzKGlkKSkge1xuICAgICAgICB2aXMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5hY2lkVmlzdWFscy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IGFjaWQgb2YgdGhpcy5zaW0uYWNpZFBvY2tldHMpIHtcbiAgICAgIGxldCB2aXMgPSB0aGlzLmFjaWRWaXN1YWxzLmdldChhY2lkLmlkKTtcbiAgICAgIGlmICghdmlzKSB7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKGFjaWQueCwgYWNpZC55LCAnYWNpZF9wb2NrZXQnKTtcbiAgICAgICAgc3ByaXRlLnNldERlcHRoKDUpO1xuICAgICAgICBzcHJpdGUuc2V0RGlzcGxheVNpemUoYWNpZC5yeCAqIDIuNTUsIGFjaWQucnkgKiAyLjM1KTtcbiAgICAgICAgc3ByaXRlLnNldEFscGhhKDAuOTIpO1xuICAgICAgICB2aXMgPSB7IHNwcml0ZSB9O1xuICAgICAgICB0aGlzLmFjaWRWaXN1YWxzLnNldChhY2lkLmlkLCB2aXMpO1xuICAgICAgfVxuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4oYWNpZC5wdWxzZVBoYXNlKSAqIDAuMDM7XG4gICAgICB2aXMuc3ByaXRlLnNldERpc3BsYXlTaXplKGFjaWQucnggKiAyLjU1ICogcHVsc2UsIGFjaWQucnkgKiAyLjM1ICogcHVsc2UpO1xuICAgIH1cblxuICAgIC8vIDIuIE5ldHdvcmsgTm9kZXMgKFRyZWVzLCBGdW5naSwgSHVicylcbiAgICBjb25zdCBhY3RpdmVOb2RlSWRzID0gbmV3IFNldCh0aGlzLnNpbS5ub2Rlcy5tYXAoKG4pID0+IG4uaWQpKTtcbiAgICBmb3IgKGNvbnN0IFtpZCwgdmlzXSBvZiB0aGlzLm5vZGVWaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVOb2RlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgdmlzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIGZvciAoY29uc3QgbSBvZiB2aXMubXVzaHJvb21zKSBtLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5ub2RlVmlzdWFscy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLnNpbS5ub2Rlcykge1xuICAgICAgbGV0IHZpcyA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KG5vZGUuaWQpO1xuICAgICAgaWYgKCF2aXMpIHtcbiAgICAgICAgbGV0IHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICAgICAgICBpZiAobm9kZS5raW5kID09PSAndHJlZScpIHtcbiAgICAgICAgICBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShub2RlLngsIG5vZGUueSArIDEyLCAnY2Fub3B5X3RyZWUnKTtcbiAgICAgICAgICAvLyBBbmNob3IgYXQgcm9vdCBmbGFyZSBzbyBjcm93biBzaXRzIGFib3ZlIGZvcmVzdCBmbG9vciAmIHJvb3RzIGRpcCBpbnRvIHRvcHNvaWxcbiAgICAgICAgICBzcHJpdGUuc2V0T3JpZ2luKDAuNSwgMC44OCk7XG4gICAgICAgICAgc3ByaXRlLnNldFNjYWxlKDAuNTIpO1xuICAgICAgICAgIHNwcml0ZS5zZXREZXB0aCgxNik7XG4gICAgICAgIH0gZWxzZSBpZiAobm9kZS5raW5kID09PSAnZnVuZ3VzJykge1xuICAgICAgICAgIHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKG5vZGUueCwgbm9kZS55LCAnZnVuZ2FsX25vZGUnKTtcbiAgICAgICAgICBzcHJpdGUuc2V0U2NhbGUoMC4zMik7XG4gICAgICAgICAgc3ByaXRlLnNldERlcHRoKDE1KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShub2RlLngsIG5vZGUueSwgJ215Y2VsaWFsX2h1YicpO1xuICAgICAgICAgIHNwcml0ZS5zZXRTY2FsZSgwLjMyKTtcbiAgICAgICAgICBzcHJpdGUuc2V0RGVwdGgoMTcpO1xuICAgICAgICB9XG4gICAgICAgIHZpcyA9IHsgc3ByaXRlLCBtdXNocm9vbXM6IFtdIH07XG4gICAgICAgIHRoaXMubm9kZVZpc3VhbHMuc2V0KG5vZGUuaWQsIHZpcyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN1YnRsZSBicmVhdGhpbmcgJiBwdWxzZSBzY2FsZVxuICAgICAgY29uc3QgYnJlYXRoID0gMSArIE1hdGguc2luKHRoaXMuc2ltLmVsYXBzZWQgKiAyLjIgKyBub2RlLnggKiAwLjAyKSAqIDAuMDIyICsgbm9kZS5wdWxzZSAqIDAuMDg7XG4gICAgICBpZiAobm9kZS5raW5kID09PSAndHJlZScpIHtcbiAgICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZSgwLjUyICogYnJlYXRoKTtcbiAgICAgICAgLy8gVGludCBzbGlnaHRseSB3YXJtLWFtYmVyIHdoZW4gdW5kZXIgaW5zZWN0IGF0dGFjaywgZGltbWVkIGlmIHN0YXJ2aW5nXG4gICAgICAgIGlmIChub2RlLmluc2VjdFRpbWVyID4gMCkge1xuICAgICAgICAgIHZpcy5zcHJpdGUuc2V0VGludCgweGZmY2Y4OCk7XG4gICAgICAgIH0gZWxzZSBpZiAobm9kZS5oZWFsdGggPCAzNSkge1xuICAgICAgICAgIHZpcy5zcHJpdGUuc2V0VGludCgweGE4OTI3OCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmlzLnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChub2RlLmtpbmQgPT09ICdmdW5ndXMnKSB7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUoMC4zMiAqIGJyZWF0aCk7XG4gICAgICAgIGlmIChub2RlLmhlYWx0aCA8IDM1KSB2aXMuc3ByaXRlLnNldFRpbnQoMHg4ODk5OTkpO1xuICAgICAgICBlbHNlIHZpcy5zcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2aXMuc3ByaXRlLnNldFNjYWxlKDAuMzIgKiBicmVhdGgpO1xuICAgICAgICB2aXMuc3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMC4yMjtcbiAgICAgIH1cblxuICAgICAgLy8gU3luYyB0aW55IGdsb3dpbmcgbXVzaHJvb21zIHNwcm91dGluZyBhcm91bmQgdGhyaXZpbmcgbm9kZXNcbiAgICAgIHdoaWxlICh2aXMubXVzaHJvb21zLmxlbmd0aCA8IG5vZGUubXVzaHJvb21zLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBtRGF0YSA9IG5vZGUubXVzaHJvb21zW3Zpcy5tdXNocm9vbXMubGVuZ3RoXTtcbiAgICAgICAgY29uc3QgbUltZyA9IHRoaXMuYWRkLmltYWdlKG5vZGUueCArIG1EYXRhLm9mZnNldFgsIG5vZGUueSArIG1EYXRhLm9mZnNldFksICdnbG93X211c2hyb29tJyk7XG4gICAgICAgIG1JbWcuc2V0RGVwdGgoMTgpO1xuICAgICAgICBtSW1nLnNldFNjYWxlKG1EYXRhLnNjYWxlKTtcbiAgICAgICAgdmlzLm11c2hyb29tcy5wdXNoKG1JbWcpO1xuICAgICAgfVxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBub2RlLm11c2hyb29tcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBtRGF0YSA9IG5vZGUubXVzaHJvb21zW2ldO1xuICAgICAgICBjb25zdCBtSW1nID0gdmlzLm11c2hyb29tc1tpXTtcbiAgICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZCAqIDMuMSArIGkgKiAxLjkgKyBub2RlLngpICogMS41O1xuICAgICAgICBtSW1nLnNldFBvc2l0aW9uKG5vZGUueCArIG1EYXRhLm9mZnNldFgsIG5vZGUueSArIG1EYXRhLm9mZnNldFkgKyBib2IpO1xuICAgICAgICBtSW1nLnNldEFscGhhKG1EYXRhLmFscGhhKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBQYXJhc2l0aWMgT3JjaGlkc1xuICAgIGNvbnN0IGFjdGl2ZU9yY2hpZElkcyA9IG5ldyBTZXQodGhpcy5zaW0ub3JjaGlkcy5tYXAoKG8pID0+IG8uaWQpKTtcbiAgICBmb3IgKGNvbnN0IFtpZCwgdmlzXSBvZiB0aGlzLm9yY2hpZFZpc3VhbHMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZU9yY2hpZElkcy5oYXMoaWQpKSB7XG4gICAgICAgIHZpcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLm9yY2hpZFZpc3VhbHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBvcmNoaWQgb2YgdGhpcy5zaW0ub3JjaGlkcykge1xuICAgICAgbGV0IHZpcyA9IHRoaXMub3JjaGlkVmlzdWFscy5nZXQob3JjaGlkLmlkKTtcbiAgICAgIGlmICghdmlzKSB7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKG9yY2hpZC54LCBvcmNoaWQueSwgJ3BhcmFzaXRpY19vcmNoaWQnKTtcbiAgICAgICAgc3ByaXRlLnNldERlcHRoKDIxKTtcbiAgICAgICAgdmlzID0geyBzcHJpdGUgfTtcbiAgICAgICAgdGhpcy5vcmNoaWRWaXN1YWxzLnNldChvcmNoaWQuaWQsIHZpcyk7XG4gICAgICB9XG4gICAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZCAqIDQuMiArIG9yY2hpZC54KSAqIDAuMDg7XG4gICAgICB2aXMuc3ByaXRlLnNldFJvdGF0aW9uKHN3YXkpO1xuICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZSgwLjMgKiBvcmNoaWQuZ3Jvd3RoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldExpbmtDb250cm9sUG9pbnQobGluazogRmlsYW1lbnRMaW5rLCBhOiBOZXR3b3JrTm9kZSwgYjogTmV0d29ya05vZGUpOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgbXggPSAoYS54ICsgYi54KSAqIDAuNTtcbiAgICBjb25zdCBteSA9IChhLnkgKyBiLnkpICogMC41O1xuICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgIGNvbnN0IGxlbiA9IE1hdGgubWF4KDEsIE1hdGguaHlwb3QoZHgsIGR5KSk7XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBnZW50bGUgb3JnYW5pYyBjdXJ2ZSBvZmZzZXRcbiAgICBjb25zdCBoYXNoID0gKGxpbmsuaWQuY2hhckNvZGVBdChsaW5rLmlkLmxlbmd0aCAtIDEpICUgNSkgLSAyO1xuICAgIGNvbnN0IGJlbmQgPSBoYXNoICogMTIgKyBNYXRoLnNpbih0aGlzLnNpbS5lbGFwc2VkICogMS41ICsgbXggKiAwLjAxKSAqIDQ7XG4gICAgcmV0dXJuIHtcbiAgICAgIGN4OiBteCArICgtZHkgLyBsZW4pICogYmVuZCxcbiAgICAgIGN5OiBteSArIChkeCAvIGxlbikgKiBiZW5kLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGV2YWxRdWFkQmV6aWVyKFxuICAgIHgwOiBudW1iZXIsXG4gICAgeTA6IG51bWJlcixcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHQ6IG51bWJlclxuICApOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHUgPSAxIC0gdDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdSAqIHUgKiB4MCArIDIgKiB1ICogdCAqIGN4ICsgdCAqIHQgKiB4MSxcbiAgICAgIHk6IHUgKiB1ICogeTAgKyAyICogdSAqIHQgKiBjeSArIHQgKiB0ICogeTEsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTmV0d29ya0dyYXBoaWNzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R3JhcGhpY3MuY2xlYXIoKTtcbiAgICB0aGlzLnBhY2tldEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgdGhpcy5vdmVybGF5R3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIDEuIFJlbmRlciBnbG93aW5nIGZpbGFtZW50c1xuICAgIGZvciAoY29uc3QgbGluayBvZiB0aGlzLnNpbS5saW5rcykge1xuICAgICAgY29uc3QgYSA9IHRoaXMuc2ltLmdldE5vZGUobGluay5hSWQpO1xuICAgICAgY29uc3QgYiA9IHRoaXMuc2ltLmdldE5vZGUobGluay5iSWQpO1xuICAgICAgaWYgKCFhIHx8ICFiKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMuZ2V0TGlua0NvbnRyb2xQb2ludChsaW5rLCBhLCBiKTtcbiAgICAgIGNvbnN0IGN1cnZlID0gbmV3IFBoYXNlci5DdXJ2ZXMuUXVhZHJhdGljQmV6aWVyKFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihhLngsIGEueSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGN4LCBjeSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGIueCwgYi55KVxuICAgICAgKTtcblxuICAgICAgY29uc3QgaXNIdWJMaW5rID0gbGluay5zcGVlZE11bHQgPiAxLjI7XG4gICAgICBjb25zdCBiYXNlQ29sb3IgPSBsaW5rLmluQWNpZCA/IENPTE9SUy5hY2lkIDogaXNIdWJMaW5rID8gQ09MT1JTLmdvbGRCcmlnaHQgOiBDT0xPUlMuZ29sZDtcbiAgICAgIGNvbnN0IGdsb3dBbHBoYSA9IGxpbmsuaW5BY2lkXG4gICAgICAgID8gMC4yNSArIE1hdGguc2luKHRoaXMuc2ltLmVsYXBzZWQgKiAxMCkgKiAwLjEyXG4gICAgICAgIDogMC4xOCArIGxpbmsuYWN0aXZpdHkgKiAwLjI1O1xuXG4gICAgICAvLyBPdXRlciBsdW1pbm91cyBhdXJhXG4gICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVN0eWxlKGlzSHViTGluayA/IDEyIDogOSwgYmFzZUNvbG9yLCBnbG93QWxwaGEpO1xuICAgICAgY3VydmUuZHJhdyh0aGlzLmZ4R3JhcGhpY3MsIDIwKTtcblxuICAgICAgLy8gQ29yZSBnbG93aW5nIHRocmVhZFxuICAgICAgY29uc3QgY29yZUFscGhhID0gTWF0aC5tYXgoMC4zNSwgbGluay5pbnRlZ3JpdHkgLyAxMDApO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZShpc0h1YkxpbmsgPyAzLjggOiAyLjgsIGxpbmsuaW5BY2lkID8gMHhkOWZmNjYgOiAweGZmZjNjNCwgY29yZUFscGhhKTtcbiAgICAgIGN1cnZlLmRyYXcodGhpcy5meEdyYXBoaWNzLCAyMCk7XG4gICAgfVxuXG4gICAgLy8gMi4gUmVuZGVyIHBhcmFzaXRpYyBvcmNoaWQgc2lwaG9uaW5nIHRlbmRyaWxzICYgZGFuZ2VyIHJpbmdzXG4gICAgZm9yIChjb25zdCBvcmNoaWQgb2YgdGhpcy5zaW0ub3JjaGlkcykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZCAqIDYgKyBvcmNoaWQueCkgKiAwLjM7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVN0eWxlKDIuNSwgQ09MT1JTLm9yY2hpZCwgcHVsc2UpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLnN0cm9rZUNpcmNsZShvcmNoaWQueCwgb3JjaGlkLnksIG9yY2hpZC5yYWRpdXMgKyA2KTtcblxuICAgICAgaWYgKG9yY2hpZC50YXJnZXRMaW5rSWQpIHtcbiAgICAgICAgY29uc3QgbGluayA9IHRoaXMuc2ltLmdldExpbmsob3JjaGlkLnRhcmdldExpbmtJZCk7XG4gICAgICAgIGlmIChsaW5rKSB7XG4gICAgICAgICAgY29uc3QgYSA9IHRoaXMuc2ltLmdldE5vZGUobGluay5hSWQpO1xuICAgICAgICAgIGNvbnN0IGIgPSB0aGlzLnNpbS5nZXROb2RlKGxpbmsuYklkKTtcbiAgICAgICAgICBpZiAoYSAmJiBiKSB7XG4gICAgICAgICAgICBjb25zdCB7IGN4LCBjeSB9ID0gdGhpcy5nZXRMaW5rQ29udHJvbFBvaW50KGxpbmssIGEsIGIpO1xuICAgICAgICAgICAgY29uc3QgbWlkID0gdGhpcy5ldmFsUXVhZEJlemllcihhLngsIGEueSwgY3gsIGN5LCBiLngsIGIueSwgMC41KTtcbiAgICAgICAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lU3R5bGUoNiwgQ09MT1JTLm9yY2hpZCwgMC4yNSk7XG4gICAgICAgICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZUJldHdlZW4ob3JjaGlkLngsIG9yY2hpZC55LCBtaWQueCwgbWlkLnkpO1xuICAgICAgICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4ZmY5ZWY3LCAwLjkpO1xuICAgICAgICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVCZXR3ZWVuKG9yY2hpZC54LCBvcmNoaWQueSwgbWlkLngsIG1pZC55KTtcbiAgICAgICAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsU3R5bGUoQ09MT1JTLm9yY2hpZCwgMC44NSk7XG4gICAgICAgICAgICB0aGlzLmZ4R3JhcGhpY3MuZmlsbENpcmNsZShtaWQueCwgbWlkLnksIDUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFJlbmRlciBub2RlIGhhbG9zLCBoZWFsdGggcmluZ3MsIGFuZCBpbnNlY3QvZGVmZW5zZSBzdGF0dXMgcmluZ3NcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5zaW0ubm9kZXMpIHtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkTm9kZUlkID09PSBub2RlLmlkO1xuXG4gICAgICAvLyBUaHJpdmluZyByb290IGJpb2x1bWluZXNjZW50IGdsb3dcbiAgICAgIGlmIChub2RlLmtpbmQgIT09ICdodWInICYmIG5vZGUuZmFpcm5lc3MgPiAwLjQ1ICYmIG5vZGUuaGVhbHRoID4gNjUpIHtcbiAgICAgICAgY29uc3QgYXVyYUNvbG9yID0gbm9kZS5raW5kID09PSAndHJlZScgPyBDT0xPUlMuZ29sZCA6IENPTE9SUy5jeWFuO1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3MuZmlsbFN0eWxlKGF1cmFDb2xvciwgMC4xNCArIG5vZGUucHVsc2UgKiAwLjE2KTtcbiAgICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxDaXJjbGUobm9kZS54LCBub2RlLnksIG5vZGUucmFkaXVzICsgMTIpO1xuICAgICAgfVxuXG4gICAgICBpZiAobm9kZS5raW5kID09PSAnaHViJykge1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVN0eWxlKDIsIENPTE9SUy5nb2xkQnJpZ2h0LCAwLjQ1ICsgbm9kZS5wdWxzZSAqIDAuMyk7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5zdHJva2VDaXJjbGUobm9kZS54LCBub2RlLnksIG5vZGUucmFkaXVzICsgNyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdGVkIHJpbmdcbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmxpbmVTdHlsZSgzLCAweGZmZjRjMiwgMC45NSk7XG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLnN0cm9rZUNpcmNsZShub2RlLngsIG5vZGUueSwgbm9kZS5yYWRpdXMgKyAxMCk7XG4gICAgICAgIC8vIE1heCBmaWxhbWVudCByZWFjaCBndWlkZVxuICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lU3R5bGUoMS41LCBDT0xPUlMuZ29sZCwgMC4yMik7XG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLnN0cm9rZUNpcmNsZShub2RlLngsIG5vZGUueSwgTUFYX0ZJTEFNRU5UX0xFTkdUSCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBhY3QgaGVhbHRoIGFyYyAmIHJlc291cmNlIG5lZWQgaW5kaWNhdG9yIGZvciB0cmVlcyBhbmQgZnVuZ2lcbiAgICAgIGlmIChub2RlLmtpbmQgPT09ICd0cmVlJyB8fCBub2RlLmtpbmQgPT09ICdmdW5ndXMnKSB7XG4gICAgICAgIGNvbnN0IHJpbmdSID0gbm9kZS5yYWRpdXMgKyAzO1xuICAgICAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBub2RlLmhlYWx0aCAvIDEwMCkpO1xuICAgICAgICBjb25zdCByaW5nQ29sb3IgPVxuICAgICAgICAgIHBjdCA+IDAuNiA/IENPTE9SUy5lbWVyYWxkIDogcGN0ID4gMC4zID8gQ09MT1JTLmdvbGQgOiBDT0xPUlMuZGFuZ2VyO1xuXG4gICAgICAgIC8vIFRyYWNrXG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmxpbmVTdHlsZSg0LCAweDE2MGQwNywgMC43Mik7XG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLnN0cm9rZUNpcmNsZShub2RlLngsIG5vZGUueSwgcmluZ1IpO1xuXG4gICAgICAgIC8vIEZpbGwgYXJjXG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmxpbmVTdHlsZSgzLjUsIHJpbmdDb2xvciwgMC45NSk7XG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5hcmMoXG4gICAgICAgICAgbm9kZS54LFxuICAgICAgICAgIG5vZGUueSxcbiAgICAgICAgICByaW5nUixcbiAgICAgICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBwY3QsXG4gICAgICAgICAgZmFsc2VcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIExvdy1yZXNvdXJjZSB1cmdlbnQgcHVsc2UgZG90XG4gICAgICAgIGNvbnN0IGxvd05lZWQgPSBub2RlLmtpbmQgPT09ICd0cmVlJyA/IG5vZGUubWluZXJhbCA8IDI2IDogbm9kZS5zdWdhciA8IDI2O1xuICAgICAgICBpZiAobG93TmVlZCkge1xuICAgICAgICAgIGNvbnN0IGJsaW5rID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZCAqIDcpO1xuICAgICAgICAgIGNvbnN0IG5lZWRDb2xvciA9IG5vZGUua2luZCA9PT0gJ3RyZWUnID8gQ09MT1JTLmN5YW4gOiBDT0xPUlMuZ29sZDtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5maWxsU3R5bGUobmVlZENvbG9yLCAwLjQ1ICsgYmxpbmsgKiAwLjU1KTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5maWxsQ2lyY2xlKG5vZGUueCwgbm9kZS55IC0gcmluZ1IgLSA3LCA1KTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEluc2VjdCBhdHRhY2sgd2FybmluZyByaW5nIHZzIGRlZmVuZGVkIGVtZXJhbGQtZ29sZCBzaGllbGRcbiAgICAgICAgaWYgKG5vZGUuaW5zZWN0VGltZXIgPiAwKSB7XG4gICAgICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZCAqIDEwKSAqIDAuMTI7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVN0eWxlKDMsIENPTE9SUy53YXJuaW5nLCAwLjk1KTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5zdHJva2VDaXJjbGUobm9kZS54LCBub2RlLnkgLSAzNCwgMjQgKiBwdWxzZSk7XG4gICAgICAgIH0gZWxzZSBpZiAobm9kZS53YXJuZWRUaW1lciA+IDApIHtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lU3R5bGUoMi41LCBDT0xPUlMuZW1lcmFsZCwgMC43NSk7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKG5vZGUueCwgbm9kZS55IC0gMzQsIDI2KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFJlbmRlciB0cmF2ZWxpbmcgcmVzb3VyY2UgcGFja2V0c1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNpbS5wYWNrZXRzKSB7XG4gICAgICBjb25zdCBsaW5rID0gdGhpcy5zaW0uZ2V0TGluayhwLmxpbmtJZCk7XG4gICAgICBjb25zdCBmcm9tID0gdGhpcy5zaW0uZ2V0Tm9kZShwLmZyb21JZCk7XG4gICAgICBjb25zdCB0byA9IHRoaXMuc2ltLmdldE5vZGUocC50b0lkKTtcbiAgICAgIGlmICghbGluayB8fCAhZnJvbSB8fCAhdG8pIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBhID0gdGhpcy5zaW0uZ2V0Tm9kZShsaW5rLmFJZCkhO1xuICAgICAgY29uc3QgYiA9IHRoaXMuc2ltLmdldE5vZGUobGluay5iSWQpITtcbiAgICAgIGNvbnN0IHsgY3gsIGN5IH0gPSB0aGlzLmdldExpbmtDb250cm9sUG9pbnQobGluaywgYSwgYik7XG4gICAgICBjb25zdCB0Q3VydmUgPSBwLmZyb21JZCA9PT0gbGluay5hSWQgPyBwLnQgOiAxIC0gcC50O1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ldmFsUXVhZEJlemllcihhLngsIGEueSwgY3gsIGN5LCBiLngsIGIueSwgdEN1cnZlKTtcblxuICAgICAgaWYgKHAua2luZCA9PT0gJ3N1Z2FyJykge1xuICAgICAgICB0aGlzLnBhY2tldEdyYXBoaWNzLmZpbGxTdHlsZShDT0xPUlMuZ29sZCwgMC4zNCk7XG4gICAgICAgIHRoaXMucGFja2V0R3JhcGhpY3MuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDExKTtcbiAgICAgICAgdGhpcy5wYWNrZXRHcmFwaGljcy5maWxsU3R5bGUoQ09MT1JTLmdvbGRCcmlnaHQsIDAuOTgpO1xuICAgICAgICB0aGlzLnBhY2tldEdyYXBoaWNzLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCA1LjUpO1xuICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdtaW5lcmFsJykge1xuICAgICAgICB0aGlzLnBhY2tldEdyYXBoaWNzLmZpbGxTdHlsZShDT0xPUlMuY3lhbiwgMC4zNCk7XG4gICAgICAgIHRoaXMucGFja2V0R3JhcGhpY3MuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDExKTtcbiAgICAgICAgdGhpcy5wYWNrZXRHcmFwaGljcy5maWxsU3R5bGUoQ09MT1JTLmN5YW5CcmlnaHQsIDAuOTgpO1xuICAgICAgICB0aGlzLnBhY2tldEdyYXBoaWNzLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCA1LjUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ2hlbWljYWwgaW5zZWN0LWF0dGFjayB3YXJuaW5nIHdhdmVcbiAgICAgICAgY29uc3Qgd2F2ZSA9IDkgKyBNYXRoLnNpbih0aGlzLnNpbS5lbGFwc2VkICogMTQpICogMztcbiAgICAgICAgdGhpcy5wYWNrZXRHcmFwaGljcy5saW5lU3R5bGUoMywgQ09MT1JTLndhcm5pbmcsIDAuOTUpO1xuICAgICAgICB0aGlzLnBhY2tldEdyYXBoaWNzLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHdhdmUpO1xuICAgICAgICB0aGlzLnBhY2tldEdyYXBoaWNzLmZpbGxTdHlsZSgweGZmZjFhOCwgMSk7XG4gICAgICAgIHRoaXMucGFja2V0R3JhcGhpY3MuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFJlbmRlciBpbnRlcmFjdGl2ZSBwcmV2aWV3cyAoZHJhZyB3ZWF2ZSBsaW5lIG9yIGh1YiBwbGFjZW1lbnQgcHJldmlldylcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmICh0aGlzLnNpbS5tb2RlID09PSAnd2VhdmUnICYmIHRoaXMuc2VsZWN0ZWROb2RlSWQpIHtcbiAgICAgICAgY29uc3Qgc3JjID0gdGhpcy5zaW0uZ2V0Tm9kZSh0aGlzLnNlbGVjdGVkTm9kZUlkKTtcbiAgICAgICAgaWYgKHNyYyAmJiAodGhpcy5wb2ludGVyQWN0aXZlIHx8IHRoaXMuZHJhZ2dpbmdGcm9tSWQpKSB7XG4gICAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QodGhpcy5wb2ludGVyV29ybGQueCAtIHNyYy54LCB0aGlzLnBvaW50ZXJXb3JsZC55IC0gc3JjLnkpO1xuICAgICAgICAgIGNvbnN0IGluUmFuZ2UgPSBkaXN0IDw9IE1BWF9GSUxBTUVOVF9MRU5HVEg7XG4gICAgICAgICAgY29uc3QgaGl0c0FjaWQgPSB0aGlzLnNpbS5zZWdtZW50SGl0c0FjaWQoc3JjLngsIHNyYy55LCB0aGlzLnBvaW50ZXJXb3JsZC54LCB0aGlzLnBvaW50ZXJXb3JsZC55KTtcbiAgICAgICAgICBjb25zdCBwcmV2aWV3Q29sb3IgPSAhaW5SYW5nZSA/IENPTE9SUy5kYW5nZXIgOiBoaXRzQWNpZCA/IENPTE9SUy5hY2lkIDogQ09MT1JTLmdvbGRCcmlnaHQ7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVN0eWxlKDMuNSwgcHJldmlld0NvbG9yLCAwLjg1KTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lQmV0d2VlbihzcmMueCwgc3JjLnksIHRoaXMucG9pbnRlcldvcmxkLngsIHRoaXMucG9pbnRlcldvcmxkLnkpO1xuICAgICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmZpbGxTdHlsZShwcmV2aWV3Q29sb3IsIDAuOSk7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MuZmlsbENpcmNsZSh0aGlzLnBvaW50ZXJXb3JsZC54LCB0aGlzLnBvaW50ZXJXb3JsZC55LCA2KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbS5tb2RlID09PSAnaHViJykge1xuICAgICAgICBjb25zdCBjaGVjayA9IHRoaXMuc2ltLmNhblBsYWNlSHViKHRoaXMucG9pbnRlcldvcmxkLngsIHRoaXMucG9pbnRlcldvcmxkLnkpO1xuICAgICAgICBjb25zdCBjb2xvciA9IGNoZWNrLm9rID8gQ09MT1JTLmdvbGRCcmlnaHQgOiBDT0xPUlMuZGFuZ2VyO1xuICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lU3R5bGUoMi41LCBjb2xvciwgMC44NSk7XG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLnN0cm9rZUNpcmNsZSh0aGlzLnBvaW50ZXJXb3JsZC54LCB0aGlzLnBvaW50ZXJXb3JsZC55LCAyOCk7XG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmZpbGxTdHlsZShjb2xvciwgMC4xNik7XG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmZpbGxDaXJjbGUodGhpcy5wb2ludGVyV29ybGQueCwgdGhpcy5wb2ludGVyV29ybGQueSwgMjgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIEhlYXZ5IFJhaW4gc2Vhc29uYWwgYXRtb3NwaGVyaWMgc3RyZWFrc1xuICAgIGlmICh0aGlzLnNpbS5hY3RpdmVFdmVudCA9PT0gJ3JhaW4nKSB7XG4gICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lU3R5bGUoMS44LCAweGE4ZTZmMCwgMC4zNSk7XG4gICAgICBmb3IgKGNvbnN0IGRyb3Agb2YgdGhpcy5yYWluRHJvcHMpIHtcbiAgICAgICAgZHJvcC55ICs9IGRyb3Auc3BlZWQgKiBkdDtcbiAgICAgICAgZHJvcC54IC09IGRyb3Auc3BlZWQgKiAwLjIyICogZHQ7XG4gICAgICAgIGlmIChkcm9wLnkgPiBXT1JMRF9IRUlHSFQgKyAyMCkge1xuICAgICAgICAgIGRyb3AueSA9IC0yMDtcbiAgICAgICAgICBkcm9wLnggPSBNYXRoLnJhbmRvbSgpICogKFdPUkxEX1dJRFRIICsgMTYwKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lQmV0d2Vlbihkcm9wLngsIGRyb3AueSwgZHJvcC54IC0gZHJvcC5sZW4gKiAwLjIyLCBkcm9wLnkgKyBkcm9wLmxlbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQ2FsbG91dHMoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlSWRzID0gbmV3IFNldCh0aGlzLnNpbS5jYWxsb3V0cy5tYXAoKGMpID0+IGMuaWQpKTtcbiAgICBmb3IgKGNvbnN0IFtpZCwgdHh0XSBvZiB0aGlzLmNhbGxvdXRUZXh0cy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgdHh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jYWxsb3V0VGV4dHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuc2ltLmNhbGxvdXRzKSB7XG4gICAgICBsZXQgdHh0ID0gdGhpcy5jYWxsb3V0VGV4dHMuZ2V0KGMuaWQpO1xuICAgICAgaWYgKCF0eHQpIHtcbiAgICAgICAgdHh0ID0gdGhpcy5hZGQudGV4dChjLngsIGMueSwgYy50ZXh0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBjLmNvbG9yLFxuICAgICAgICAgIHN0cm9rZTogJyMxNjBkMDcnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSk7XG4gICAgICAgIHR4dC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgICB0eHQuc2V0RGVwdGgoNDApO1xuICAgICAgICB0aGlzLmNhbGxvdXRUZXh0cy5zZXQoYy5pZCwgdHh0KTtcbiAgICAgIH1cbiAgICAgIHR4dC5zZXRQb3NpdGlvbihjLngsIGMueSk7XG4gICAgICB0eHQuc2V0QWxwaGEoTWF0aC5taW4oMSwgKGMubGlmZSAvIGMubWF4TGlmZSkgKiAxLjQpKTtcbiAgICB9XG4gIH1cbn1cbiIsICJleHBvcnQgY29uc3QgV09STERfV0lEVEggPSAxMjgwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDcyMDtcblxuZXhwb3J0IGNvbnN0IFNVUkZBQ0VfWSA9IDEyNjsgLy8gRm9yZXN0IGZsb29yIGN1dGF3YXkgbGluZVxuZXhwb3J0IGNvbnN0IFNPSUxfVE9QX1kgPSAxNDg7XG5leHBvcnQgY29uc3QgU09JTF9CT1RUT01fWSA9IDY3MDtcblxuZXhwb3J0IGNvbnN0IFZJQ1RPUllfU0NPUkUgPSAxMjAwO1xuZXhwb3J0IGNvbnN0IEhVQl9DT1NUID0gNDU7XG5leHBvcnQgY29uc3QgRklMQU1FTlRfQ09TVCA9IDQ7XG5leHBvcnQgY29uc3QgTUFYX0ZJTEFNRU5UX0xFTkdUSCA9IDM2MDtcbmV4cG9ydCBjb25zdCBNSU5fSFVCX0NMRUFSQU5DRSA9IDYyO1xuXG5leHBvcnQgY29uc3QgU0VBU09OUyA9IFsnU3ByaW5nJywgJ1N1bW1lcicsICdBdXR1bW4nLCAnV2ludGVyJ10gYXMgY29uc3Q7XG5leHBvcnQgY29uc3QgU0VBU09OX0RVUkFUSU9OX1NFQyA9IDM0O1xuXG5leHBvcnQgY29uc3QgQ09MT1JTID0ge1xuICBnb2xkOiAweGZmZDE2NixcbiAgZ29sZEJyaWdodDogMHhmZmYwYjMsXG4gIGFtYmVyOiAweGU4OWIyZCxcbiAgY3lhbjogMHg2NGRmZGYsXG4gIGN5YW5CcmlnaHQ6IDB4YmVmYWZhLFxuICBlbWVyYWxkOiAweDdhZTU4MixcbiAgb3JjaGlkOiAweGUwNTZmZCxcbiAgb3JjaGlkRGFyazogMHg3YTFjOGMsXG4gIGFjaWQ6IDB4YThlMDNjLFxuICBhY2lkUHVycGxlOiAweDZmMmRhOCxcbiAgd2FybmluZzogMHhmZjlmMWMsXG4gIGRhbmdlcjogMHhmZjU5NjQsXG4gIHNvaWxEYXJrOiAweDFiMTEwOSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVHJlZVNsb3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IElOSVRJQUxfVFJFRVM6IFRyZWVTbG90W10gPSBbXG4gIHsgeDogMTg1LCB5OiAxNTAgfSxcbiAgeyB4OiA0MzUsIHk6IDE0NiB9LFxuICB7IHg6IDY2MCwgeTogMTUyIH0sXG4gIHsgeDogODk1LCB5OiAxNDYgfSxcbiAgeyB4OiAxMTEwLCB5OiAxNTAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBJTklUSUFMX0ZVTkdJOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW1xuICB7IHg6IDIyNSwgeTogNTQwIH0sXG4gIHsgeDogNTI1LCB5OiA1OTAgfSxcbiAgeyB4OiA3OTAsIHk6IDU1NSB9LFxuICB7IHg6IDEwNTUsIHk6IDUzMCB9LFxuICB7IHg6IDM3NSwgeTogNDIwIH0sXG4gIHsgeDogOTM1LCB5OiA0MDUgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBJTklUSUFMX0FDSURfUE9DS0VUUzogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcng6IG51bWJlcjsgcnk6IG51bWJlciB9PiA9IFtcbiAgeyB4OiAzNTAsIHk6IDMxNSwgcng6IDY0LCByeTogMzYgfSxcbiAgeyB4OiA2NjAsIHk6IDQ0MCwgcng6IDcyLCByeTogNDAgfSxcbiAgeyB4OiA5NzAsIHk6IDI5NSwgcng6IDYyLCByeTogMzUgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIENPTE9SUyxcbiAgRklMQU1FTlRfQ09TVCxcbiAgSFVCX0NPU1QsXG4gIElOSVRJQUxfQUNJRF9QT0NLRVRTLFxuICBJTklUSUFMX0ZVTkdJLFxuICBJTklUSUFMX1RSRUVTLFxuICBNQVhfRklMQU1FTlRfTEVOR1RILFxuICBNSU5fSFVCX0NMRUFSQU5DRSxcbiAgU0VBU09OX0RVUkFUSU9OX1NFQyxcbiAgU0VBU09OUyxcbiAgU09JTF9CT1RUT01fWSxcbiAgU09JTF9UT1BfWSxcbiAgU1VSRkFDRV9ZLFxuICBWSUNUT1JZX1NDT1JFLFxuICBXT1JMRF9XSURUSCxcbn0gZnJvbSAnLi9jb25zdGFudHMnO1xuaW1wb3J0IHR5cGUge1xuICBBY2lkUG9ja2V0LFxuICBGaWxhbWVudExpbmssXG4gIEZsb2F0aW5nQ2FsbG91dCxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE5ldHdvcmtOb2RlLFxuICBQYXJhc2l0aWNPcmNoaWQsXG4gIFJlc291cmNlS2luZCxcbiAgUmVzb3VyY2VQYWNrZXQsXG4gIFNjcmVlblN0YXRlLFxuICBTZWFzb25FdmVudEtpbmQsXG4gIFRvb2xNb2RlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzZng6IChuYW1lOiAnY29ubmVjdCcgfCAnc2V2ZXInIHwgJ2h1YicgfCAndHJhZGUnIHwgJ3JlbGF5JyB8ICdhbGVydCcgfCAnY2xpY2snKSA9PiB2b2lkO1xuICBzdGF0ZUNoYW5nZWQ6IChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIGV2ZW50QmFubmVyOiAodGV4dDogc3RyaW5nLCBraW5kOiBTZWFzb25FdmVudEtpbmQpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBGb3Jlc3ROZXR3b3JrU2ltIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBwdWJsaWMgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyBtb2RlOiBUb29sTW9kZSA9ICd3ZWF2ZSc7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBiZXN0U2NvcmUgPSAwO1xuICBwdWJsaWMgYmlvbWFzcyA9IDY1O1xuICBwdWJsaWMgY2Fub3B5SGVhbHRoID0gMTAwO1xuICBwdWJsaWMgc2Vhc29uSW5kZXggPSAwO1xuICBwdWJsaWMgc2Vhc29uVGltZXIgPSAwO1xuICBwdWJsaWMgYWN0aXZlRXZlbnQ6IFNlYXNvbkV2ZW50S2luZCA9ICdjYWxtJztcbiAgcHVibGljIGV2ZW50VGltZXIgPSAwO1xuICBwdWJsaWMgZW5kbGVzcyA9IGZhbHNlO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHVibGljIG5vZGVzOiBOZXR3b3JrTm9kZVtdID0gW107XG4gIHB1YmxpYyBsaW5rczogRmlsYW1lbnRMaW5rW10gPSBbXTtcbiAgcHVibGljIHBhY2tldHM6IFJlc291cmNlUGFja2V0W10gPSBbXTtcbiAgcHVibGljIG9yY2hpZHM6IFBhcmFzaXRpY09yY2hpZFtdID0gW107XG4gIHB1YmxpYyBhY2lkUG9ja2V0czogQWNpZFBvY2tldFtdID0gW107XG4gIHB1YmxpYyBjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W10gPSBbXTtcblxuICBwdWJsaWMgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgaWRDb3VudGVyID0gMTtcbiAgcHJpdmF0ZSBvcmNoaWRTcGF3blRpbWVyID0gMTQ7XG4gIHByaXZhdGUgaW5zZWN0QXR0YWNrVGltZXIgPSAxOTtcbiAgcHJpdmF0ZSBuZXh0RXZlbnRDb29sZG93biA9IDIyO1xuICBwcml2YXRlIHJuZ1N0YXRlID0gMTMzNzQyO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5yZXNldFdvcmxkKCd0aXRsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSByYW5kKCk6IG51bWJlciB7XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyB4b3JzaGlmdDMyIGZvciByZXByb2R1Y2libGUgc2ltKCkgc3RlcHBpbmdcbiAgICBsZXQgeCA9IHRoaXMucm5nU3RhdGU7XG4gICAgeCBePSB4IDw8IDEzO1xuICAgIHggXj0geCA+Pj4gMTc7XG4gICAgeCBePSB4IDw8IDU7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IHggPj4+IDA7XG4gICAgcmV0dXJuIHRoaXMucm5nU3RhdGUgLyA0Mjk0OTY3Mjk2O1xuICB9XG5cbiAgcHJpdmF0ZSBuZXh0SWQocHJlZml4OiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIHJldHVybiBgJHtwcmVmaXh9XyR7dGhpcy5pZENvdW50ZXIrK31gO1xuICB9XG5cbiAgcHVibGljIHJlc2V0V29ybGQodGFyZ2V0U2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gdGFyZ2V0U2NyZWVuO1xuICAgIHRoaXMubW9kZSA9ICd3ZWF2ZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5iaW9tYXNzID0gNjU7XG4gICAgdGhpcy5jYW5vcHlIZWFsdGggPSAxMDA7XG4gICAgdGhpcy5zZWFzb25JbmRleCA9IDA7XG4gICAgdGhpcy5zZWFzb25UaW1lciA9IDA7XG4gICAgdGhpcy5hY3RpdmVFdmVudCA9ICdjYWxtJztcbiAgICB0aGlzLmV2ZW50VGltZXIgPSAwO1xuICAgIHRoaXMuZW5kbGVzcyA9IGZhbHNlO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmlkQ291bnRlciA9IDE7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IDEzMzc0MjtcbiAgICB0aGlzLm9yY2hpZFNwYXduVGltZXIgPSAxNTtcbiAgICB0aGlzLmluc2VjdEF0dGFja1RpbWVyID0gMjE7XG4gICAgdGhpcy5uZXh0RXZlbnRDb29sZG93biA9IDI0O1xuXG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuICAgIHRoaXMubGlua3MgPSBbXTtcbiAgICB0aGlzLnBhY2tldHMgPSBbXTtcbiAgICB0aGlzLm9yY2hpZHMgPSBbXTtcbiAgICB0aGlzLmFjaWRQb2NrZXRzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIElOSVRJQUxfQUNJRF9QT0NLRVRTKSB7XG4gICAgICB0aGlzLmFjaWRQb2NrZXRzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0SWQoJ2FjaWQnKSxcbiAgICAgICAgeDogcC54LFxuICAgICAgICB5OiBwLnksXG4gICAgICAgIHJ4OiBwLnJ4LFxuICAgICAgICByeTogcC5yeSxcbiAgICAgICAgcHVsc2VQaGFzZTogdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgdCBvZiBJTklUSUFMX1RSRUVTKSB7XG4gICAgICB0aGlzLm5vZGVzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0SWQoJ3RyZWUnKSxcbiAgICAgICAga2luZDogJ3RyZWUnLFxuICAgICAgICB4OiB0LngsXG4gICAgICAgIHk6IHQueSxcbiAgICAgICAgcmFkaXVzOiAzNCxcbiAgICAgICAgaGVhbHRoOiA4NixcbiAgICAgICAgc3VnYXI6IDYwLFxuICAgICAgICBtaW5lcmFsOiA1NSxcbiAgICAgICAgZmFpcm5lc3M6IDAuNSxcbiAgICAgICAgZW1pdFRpbWVyOiAxLjIgKyB0aGlzLnJhbmQoKSAqIDEuNCxcbiAgICAgICAgaW5zZWN0VGltZXI6IDAsXG4gICAgICAgIHdhcm5lZFRpbWVyOiAwLFxuICAgICAgICBwdWxzZTogMC4zLFxuICAgICAgICBtdXNocm9vbXM6IFtdLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBmIG9mIElOSVRJQUxfRlVOR0kpIHtcbiAgICAgIHRoaXMubm9kZXMucHVzaCh7XG4gICAgICAgIGlkOiB0aGlzLm5leHRJZCgnZnVuZ3VzJyksXG4gICAgICAgIGtpbmQ6ICdmdW5ndXMnLFxuICAgICAgICB4OiBmLngsXG4gICAgICAgIHk6IGYueSxcbiAgICAgICAgcmFkaXVzOiAzMCxcbiAgICAgICAgaGVhbHRoOiA4NCxcbiAgICAgICAgc3VnYXI6IDUwLFxuICAgICAgICBtaW5lcmFsOiA2NSxcbiAgICAgICAgZmFpcm5lc3M6IDAuNSxcbiAgICAgICAgZW1pdFRpbWVyOiAxLjQgKyB0aGlzLnJhbmQoKSAqIDEuNSxcbiAgICAgICAgaW5zZWN0VGltZXI6IDAsXG4gICAgICAgIHdhcm5lZFRpbWVyOiAwLFxuICAgICAgICBwdWxzZTogMC4yLFxuICAgICAgICBtdXNocm9vbXM6IFtdLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3RhcnRlciBjZW50cmFsIGh1YiBhbmQgdHdvIGNsZWFuIHN0YXJ0ZXIgdHJhZGUgcm91dGVzIHNvIHRoZSBzdWJ0ZXJyYW5lYW4gd29ybGQgaXMgYWxpdmUgb24gZnJhbWUgMVxuICAgIGNvbnN0IHN0YXJ0ZXJIdWIgPSB0aGlzLmNyZWF0ZUh1Yk5vZGUoNjQwLCAyOTUpO1xuICAgIHRoaXMubm9kZXMucHVzaChzdGFydGVySHViKTtcblxuICAgIGNvbnN0IHRyZWVzID0gdGhpcy5ub2Rlcy5maWx0ZXIoKG4pID0+IG4ua2luZCA9PT0gJ3RyZWUnKTtcbiAgICBjb25zdCBmdW5naSA9IHRoaXMubm9kZXMuZmlsdGVyKChuKSA9PiBuLmtpbmQgPT09ICdmdW5ndXMnKTtcbiAgICAvLyBDb25uZWN0IG1pZGRsZSAmIG1pZC1sZWZ0IHRyZWVzIC0+IHN0YXJ0ZXIgaHViIC0+IGxlZnQtbWlkICYgcmlnaHQtbWlkIGZ1bmdpXG4gICAgdGhpcy5hZGRMaW5rUmF3KHRyZWVzWzJdLmlkLCBzdGFydGVySHViLmlkKTtcbiAgICB0aGlzLmFkZExpbmtSYXcodHJlZXNbMV0uaWQsIHN0YXJ0ZXJIdWIuaWQpO1xuICAgIHRoaXMuYWRkTGlua1JhdyhzdGFydGVySHViLmlkLCBmdW5naVs0XS5pZCk7XG4gICAgdGhpcy5hZGRMaW5rUmF3KHN0YXJ0ZXJIdWIuaWQsIGZ1bmdpWzVdLmlkKTtcblxuICAgIC8vIFNlZWQgaW5pdGlhbCB0cmF2ZWxpbmcgcGFja2V0cyBmb3IgaW5zdGFudCB2aXN1YWwgbGlmZVxuICAgIHRoaXMuZW1pdFBhY2tldCh0cmVlc1syXSwgJ3N1Z2FyJyk7XG4gICAgdGhpcy5lbWl0UGFja2V0KGZ1bmdpWzRdLCAnbWluZXJhbCcpO1xuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWJOb2RlKHg6IG51bWJlciwgeTogbnVtYmVyKTogTmV0d29ya05vZGUge1xuICAgIHJldHVybiB7XG4gICAgICBpZDogdGhpcy5uZXh0SWQoJ2h1YicpLFxuICAgICAga2luZDogJ2h1YicsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMjgsXG4gICAgICBoZWFsdGg6IDEwMCxcbiAgICAgIHN1Z2FyOiA1MCxcbiAgICAgIG1pbmVyYWw6IDUwLFxuICAgICAgZmFpcm5lc3M6IDEsXG4gICAgICBlbWl0VGltZXI6IDk5LFxuICAgICAgaW5zZWN0VGltZXI6IDAsXG4gICAgICB3YXJuZWRUaW1lcjogMCxcbiAgICAgIHB1bHNlOiAwLjgsXG4gICAgICBtdXNocm9vbXM6IFtdLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0U2Vhc29uTGFiZWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCBuYW1lID0gU0VBU09OU1t0aGlzLnNlYXNvbkluZGV4ICUgU0VBU09OUy5sZW5ndGhdO1xuICAgIGNvbnN0IHllYXIgPSBNYXRoLmZsb29yKHRoaXMuc2Vhc29uSW5kZXggLyBTRUFTT05TLmxlbmd0aCkgKyAxO1xuICAgIHJldHVybiBgJHtuYW1lfSAke3llYXJ9YDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgdHJlZXMgPSB0aGlzLm5vZGVzLmZpbHRlcigobikgPT4gbi5raW5kID09PSAndHJlZScpO1xuICAgIGNvbnN0IGxpdmluZ1RyZWVzID0gdHJlZXMuZmlsdGVyKCh0KSA9PiB0LmhlYWx0aCA+IDEwKS5sZW5ndGg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogTWF0aC5mbG9vcih0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5mbG9vcih0aGlzLmJlc3RTY29yZSksXG4gICAgICBiaW9tYXNzOiBNYXRoLmZsb29yKHRoaXMuYmlvbWFzcyksXG4gICAgICBjYW5vcHlIZWFsdGg6IE1hdGgucm91bmQodGhpcy5jYW5vcHlIZWFsdGgpLFxuICAgICAgc2Vhc29uSW5kZXg6IHRoaXMuc2Vhc29uSW5kZXgsXG4gICAgICBzZWFzb25OYW1lOiB0aGlzLmdldFNlYXNvbkxhYmVsKCksXG4gICAgICBhY3RpdmVFdmVudDogdGhpcy5hY3RpdmVFdmVudCxcbiAgICAgIGV2ZW50VGltZXI6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLmV2ZW50VGltZXIpKSxcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIG5vZGVDb3VudDogdGhpcy5ub2Rlcy5sZW5ndGgsXG4gICAgICBsaW5rQ291bnQ6IHRoaXMubGlua3MubGVuZ3RoLFxuICAgICAgb3JjaGlkQ291bnQ6IHRoaXMub3JjaGlkcy5sZW5ndGgsXG4gICAgICBlbmRsZXNzOiB0aGlzLmVuZGxlc3MsXG4gICAgICBsaXZlczogbGl2aW5nVHJlZXMsXG4gICAgICBwbGF5ZXI6IHsgeDogNjQwLCB5OiAyOTUgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldE5vZGUoaWQ6IHN0cmluZyk6IE5ldHdvcmtOb2RlIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBpZCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0TGluayhpZDogc3RyaW5nKTogRmlsYW1lbnRMaW5rIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5saW5rcy5maW5kKChsKSA9PiBsLmlkID09PSBpZCk7XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kZShtb2RlOiBUb29sTW9kZSk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgY2FuQ29ubmVjdChhSWQ6IHN0cmluZywgYklkOiBzdHJpbmcpOiB7IG9rOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmc7IGluQWNpZD86IGJvb2xlYW4gfSB7XG4gICAgaWYgKGFJZCA9PT0gYklkKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1NhbWUgbm9kZScgfTtcbiAgICBjb25zdCBhID0gdGhpcy5nZXROb2RlKGFJZCk7XG4gICAgY29uc3QgYiA9IHRoaXMuZ2V0Tm9kZShiSWQpO1xuICAgIGlmICghYSB8fCAhYikgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdJbnZhbGlkIG5vZGUnIH07XG4gICAgY29uc3QgZXhpc3RzID0gdGhpcy5saW5rcy5zb21lKFxuICAgICAgKGwpID0+IChsLmFJZCA9PT0gYUlkICYmIGwuYklkID09PSBiSWQpIHx8IChsLmFJZCA9PT0gYklkICYmIGwuYklkID09PSBhSWQpXG4gICAgKTtcbiAgICBpZiAoZXhpc3RzKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ0FscmVhZHkgbGlua2VkJyB9O1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGEueCAtIGIueCwgYS55IC0gYi55KTtcbiAgICBpZiAoZGlzdCA+IE1BWF9GSUxBTUVOVF9MRU5HVEgpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVG9vIGZhciBcdTIwMTQgYnVpbGQgYSBIdWIhJyB9O1xuICAgIGlmICh0aGlzLmJpb21hc3MgPCBGSUxBTUVOVF9DT1NUKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ05lZWQgNCBCaW9tYXNzJyB9O1xuICAgIGNvbnN0IGluQWNpZCA9IHRoaXMuc2VnbWVudEhpdHNBY2lkKGEueCwgYS55LCBiLngsIGIueSk7XG4gICAgcmV0dXJuIHsgb2s6IHRydWUsIGluQWNpZCB9O1xuICB9XG5cbiAgcHVibGljIGNvbm5lY3ROb2RlcyhhSWQ6IHN0cmluZywgYklkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNoZWNrID0gdGhpcy5jYW5Db25uZWN0KGFJZCwgYklkKTtcbiAgICBpZiAoIWNoZWNrLm9rKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5nZXROb2RlKGFJZCk7XG4gICAgICBjb25zdCBiID0gdGhpcy5nZXROb2RlKGJJZCk7XG4gICAgICBpZiAoYSAmJiBiICYmIGNoZWNrLnJlYXNvbiAmJiBjaGVjay5yZWFzb24gIT09ICdTYW1lIG5vZGUnKSB7XG4gICAgICAgIHRoaXMuYWRkQ2FsbG91dCgoYS54ICsgYi54KSAqIDAuNSwgKGEueSArIGIueSkgKiAwLjUsIGNoZWNrLnJlYXNvbiwgJyNmZmI0YTInKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5iaW9tYXNzIC09IEZJTEFNRU5UX0NPU1Q7XG4gICAgY29uc3QgbGluayA9IHRoaXMuYWRkTGlua1JhdyhhSWQsIGJJZCk7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Tm9kZShhSWQpITtcbiAgICBjb25zdCBiID0gdGhpcy5nZXROb2RlKGJJZCkhO1xuICAgIGlmIChsaW5rLmluQWNpZCkge1xuICAgICAgdGhpcy5hZGRDYWxsb3V0KChhLnggKyBiLngpICogMC41LCAoYS55ICsgYi55KSAqIDAuNSAtIDEwLCAnQWNpZCBIYXphcmQhJywgJyNjNmY2NGMnKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2FsZXJ0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Nvbm5lY3QnKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRMaW5rUmF3KGFJZDogc3RyaW5nLCBiSWQ6IHN0cmluZyk6IEZpbGFtZW50TGluayB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Tm9kZShhSWQpITtcbiAgICBjb25zdCBiID0gdGhpcy5nZXROb2RlKGJJZCkhO1xuICAgIGNvbnN0IGhhc0h1YiA9IGEua2luZCA9PT0gJ2h1YicgfHwgYi5raW5kID09PSAnaHViJztcbiAgICBjb25zdCBsaW5rOiBGaWxhbWVudExpbmsgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0SWQoJ2xpbmsnKSxcbiAgICAgIGFJZCxcbiAgICAgIGJJZCxcbiAgICAgIGludGVncml0eTogMTAwLFxuICAgICAgaW5BY2lkOiB0aGlzLnNlZ21lbnRIaXRzQWNpZChhLngsIGEueSwgYi54LCBiLnkpLFxuICAgICAgc3BlZWRNdWx0OiBoYXNIdWIgPyAxLjY1IDogMS4wLFxuICAgICAgYWN0aXZpdHk6IDAuNyxcbiAgICB9O1xuICAgIHRoaXMubGlua3MucHVzaChsaW5rKTtcbiAgICByZXR1cm4gbGluaztcbiAgfVxuXG4gIHB1YmxpYyBwcnVuZUxpbmsobGlua0lkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLmxpbmtzLmZpbmRJbmRleCgobCkgPT4gbC5pZCA9PT0gbGlua0lkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGxpbmsgPSB0aGlzLmxpbmtzW2lkeF07XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Tm9kZShsaW5rLmFJZCk7XG4gICAgY29uc3QgYiA9IHRoaXMuZ2V0Tm9kZShsaW5rLmJJZCk7XG4gICAgdGhpcy5saW5rcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB0aGlzLnBhY2tldHMgPSB0aGlzLnBhY2tldHMuZmlsdGVyKChwKSA9PiBwLmxpbmtJZCAhPT0gbGlua0lkKTtcbiAgICBmb3IgKGNvbnN0IG8gb2YgdGhpcy5vcmNoaWRzKSB7XG4gICAgICBpZiAoby50YXJnZXRMaW5rSWQgPT09IGxpbmtJZCkge1xuICAgICAgICBvLnRhcmdldExpbmtJZCA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuYmlvbWFzcyA9IE1hdGgubWluKDk5OSwgdGhpcy5iaW9tYXNzICsgMik7XG4gICAgaWYgKGEgJiYgYikge1xuICAgICAgdGhpcy5hZGRDYWxsb3V0KChhLnggKyBiLngpICogMC41LCAoYS55ICsgYi55KSAqIDAuNSwgJ1BydW5lZCArMicsICcjZmZkMTY2Jyk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NldmVyJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGNhblBsYWNlSHViKHg6IG51bWJlciwgeTogbnVtYmVyKTogeyBvazogYm9vbGVhbjsgcmVhc29uPzogc3RyaW5nIH0ge1xuICAgIGlmICh0aGlzLmJpb21hc3MgPCBIVUJfQ09TVCkgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246IGBOZWVkICR7SFVCX0NPU1R9IEJpb21hc3NgIH07XG4gICAgaWYgKHggPCA3MCB8fCB4ID4gV09STERfV0lEVEggLSA3MCB8fCB5IDwgU09JTF9UT1BfWSArIDQ2IHx8IHkgPiBTT0lMX0JPVFRPTV9ZIC0gMjYpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnUGxhY2UgaW5zaWRlIHNvaWwnIH07XG4gICAgfVxuICAgIGZvciAoY29uc3QgYWNpZCBvZiB0aGlzLmFjaWRQb2NrZXRzKSB7XG4gICAgICBjb25zdCBkeCA9ICh4IC0gYWNpZC54KSAvIChhY2lkLnJ4ICsgMjIpO1xuICAgICAgY29uc3QgZHkgPSAoeSAtIGFjaWQueSkgLyAoYWNpZC5yeSArIDIyKTtcbiAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8PSAxKSB7XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVG9vIGNsb3NlIHRvIEFjaWQhJyB9O1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5ub2Rlcykge1xuICAgICAgaWYgKE1hdGguaHlwb3QoeCAtIG5vZGUueCwgeSAtIG5vZGUueSkgPCBNSU5fSFVCX0NMRUFSQU5DRSkge1xuICAgICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1RvbyBjbG9zZSB0byBub2RlJyB9O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICB9XG5cbiAgcHVibGljIHBsYWNlSHViKHg6IG51bWJlciwgeTogbnVtYmVyKTogTmV0d29ya05vZGUgfCBudWxsIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2hlY2sgPSB0aGlzLmNhblBsYWNlSHViKHgsIHkpO1xuICAgIGlmICghY2hlY2sub2spIHtcbiAgICAgIGlmIChjaGVjay5yZWFzb24pIHRoaXMuYWRkQ2FsbG91dCh4LCB5IC0gMTIsIGNoZWNrLnJlYXNvbiwgJyNmZmI0YTInKTtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgICB0aGlzLmJpb21hc3MgLT0gSFVCX0NPU1Q7XG4gICAgY29uc3QgaHViID0gdGhpcy5jcmVhdGVIdWJOb2RlKHgsIHkpO1xuICAgIHRoaXMubm9kZXMucHVzaChodWIpO1xuICAgIHRoaXMuYWRkQ2FsbG91dCh4LCB5IC0gMjQsICdNeWNlbGlhbCBIdWIhJywgJyNmZmUyOGEnKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdodWInKTtcbiAgICAvLyBSZXR1cm4gdG8gd2VhdmUgbW9kZSBhdXRvbWF0aWNhbGx5IGZvciBzbW9vdGggZmxvd1xuICAgIHRoaXMubW9kZSA9ICd3ZWF2ZSc7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiBodWI7XG4gIH1cblxuICBwdWJsaWMgcHJ1bmVPcmNoaWQob3JjaGlkSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMub3JjaGlkcy5maW5kSW5kZXgoKG8pID0+IG8uaWQgPT09IG9yY2hpZElkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG9yY2hpZCA9IHRoaXMub3JjaGlkc1tpZHhdO1xuICAgIHRoaXMub3JjaGlkcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB0aGlzLnNjb3JlICs9IDIyO1xuICAgIHRoaXMuYmlvbWFzcyA9IE1hdGgubWluKDk5OSwgdGhpcy5iaW9tYXNzICsgMTQpO1xuICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuYWRkQ2FsbG91dChvcmNoaWQueCwgb3JjaGlkLnkgLSAxOCwgJysyMiBPcmNoaWQgUHJ1bmVkIScsICcjZjhiN2ZmJyk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc2V2ZXInKTtcbiAgICB0aGlzLmNoZWNrVmljdG9yeSgpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBmaW5kTm9kZUF0KHg6IG51bWJlciwgeTogbnVtYmVyLCBleHRyYVJhZGl1cyA9IDEyKTogTmV0d29ya05vZGUgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogTmV0d29ya05vZGUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5ub2Rlcykge1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoeCAtIG5vZGUueCwgeSAtIG5vZGUueSk7XG4gICAgICBpZiAoZCA8PSBub2RlLnJhZGl1cyArIGV4dHJhUmFkaXVzICYmIGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0ID0gbm9kZTtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHB1YmxpYyBmaW5kT3JjaGlkQXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIGV4dHJhUmFkaXVzID0gMTQpOiBQYXJhc2l0aWNPcmNoaWQgfCBudWxsIHtcbiAgICBmb3IgKGNvbnN0IG8gb2YgdGhpcy5vcmNoaWRzKSB7XG4gICAgICBpZiAoTWF0aC5oeXBvdCh4IC0gby54LCB5IC0gby55KSA8PSBvLnJhZGl1cyArIGV4dHJhUmFkaXVzKSB7XG4gICAgICAgIHJldHVybiBvO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBmaW5kTGlua0F0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0aHJlc2hvbGQgPSAxNik6IEZpbGFtZW50TGluayB8IG51bGwge1xuICAgIGxldCBiZXN0OiBGaWxhbWVudExpbmsgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSB0aHJlc2hvbGQ7XG4gICAgZm9yIChjb25zdCBsaW5rIG9mIHRoaXMubGlua3MpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmdldE5vZGUobGluay5hSWQpO1xuICAgICAgY29uc3QgYiA9IHRoaXMuZ2V0Tm9kZShsaW5rLmJJZCk7XG4gICAgICBpZiAoIWEgfHwgIWIpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IHRoaXMucG9pbnRUb1NlZ21lbnREaXN0KHgsIHksIGEueCwgYS55LCBiLngsIGIueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IGxpbms7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjEpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBVcGRhdGUgYWNpZCBwb2NrZXQgYW5pbWF0aW9uIHBoYXNlc1xuICAgIGZvciAoY29uc3QgYWNpZCBvZiB0aGlzLmFjaWRQb2NrZXRzKSB7XG4gICAgICBhY2lkLnB1bHNlUGhhc2UgKz0gY2xhbXBlZER0ICogMi4yO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmbG9hdGluZyBjYWxsb3V0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMubGlmZSAtPSBjbGFtcGVkRHQ7XG4gICAgICBjLnkgLT0gMjYgKiBjbGFtcGVkRHQ7XG4gICAgICBpZiAoYy5saWZlIDw9IDApIHRoaXMuY2FsbG91dHMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIC8vIE9uIHRpdGxlL2VuZCBzY3JlZW5zLCBydW4gYW1iaWVudCBwYWNrZXQgbW90aW9uIG9ubHkgc28gYmFja2Ryb3Agc3RheXMgYWxpdmVcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zdGVwQW1iaWVudFRpdGxlKGNsYW1wZWREdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMS4gU2Vhc29uICYgUGVyaW9kaWMgRXZlbnRzXG4gICAgdGhpcy5zZWFzb25UaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgaWYgKHRoaXMuc2Vhc29uVGltZXIgPj0gU0VBU09OX0RVUkFUSU9OX1NFQykge1xuICAgICAgdGhpcy5zZWFzb25UaW1lciAtPSBTRUFTT05fRFVSQVRJT05fU0VDO1xuICAgICAgdGhpcy5zZWFzb25JbmRleCsrO1xuICAgICAgdGhpcy5iaW9tYXNzID0gTWF0aC5taW4oOTk5LCB0aGlzLmJpb21hc3MgKyAxMik7XG4gICAgICB0aGlzLmFkZENhbGxvdXQoV09STERfV0lEVEggKiAwLjUsIFNVUkZBQ0VfWSArIDM0LCBgJHt0aGlzLmdldFNlYXNvbkxhYmVsKCl9IEJlZ2lucyAoKzEyIEJpb21hc3MpYCwgJyNmZmU4YTMnKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVFdmVudCAhPT0gJ2NhbG0nKSB7XG4gICAgICB0aGlzLmV2ZW50VGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMuZXZlbnRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlRXZlbnQgPSAnY2FsbSc7XG4gICAgICAgIHRoaXMuZXZlbnRUaW1lciA9IDA7XG4gICAgICAgIHRoaXMubmV4dEV2ZW50Q29vbGRvd24gPSAxOCArIHRoaXMucmFuZCgpICogMTA7XG4gICAgICAgIHRoaXMuZW1pdCgnZXZlbnRCYW5uZXInLCAnJywgJ2NhbG0nKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5uZXh0RXZlbnRDb29sZG93biAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5uZXh0RXZlbnRDb29sZG93biA8PSAwKSB7XG4gICAgICAgIGNvbnN0IHBpY2sgPSB0aGlzLnJhbmQoKSA8IDAuNSA/ICdyYWluJyA6ICdvdXRicmVhayc7XG4gICAgICAgIHRoaXMudHJpZ2dlckV2ZW50KHBpY2spO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFNwYXduIFBhcmFzaXRpYyBPcmNoaWRzXG4gICAgY29uc3Qgb3JjaGlkUmF0ZSA9IHRoaXMuYWN0aXZlRXZlbnQgPT09ICdvdXRicmVhaycgPyAxLjkgOiAxLjA7XG4gICAgdGhpcy5vcmNoaWRTcGF3blRpbWVyIC09IGNsYW1wZWREdCAqIG9yY2hpZFJhdGU7XG4gICAgY29uc3QgbWF4T3JjaGlkcyA9IHRoaXMuYWN0aXZlRXZlbnQgPT09ICdvdXRicmVhaycgPyA0IDogMjtcbiAgICBpZiAodGhpcy5vcmNoaWRTcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5vcmNoaWRzLmxlbmd0aCA8IG1heE9yY2hpZHMgJiYgdGhpcy5saW5rcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNwYXduT3JjaGlkKCk7XG4gICAgICB0aGlzLm9yY2hpZFNwYXduVGltZXIgPSB0aGlzLmFjdGl2ZUV2ZW50ID09PSAnb3V0YnJlYWsnID8gNy41IDogMTcgKyB0aGlzLnJhbmQoKSAqIDg7XG4gICAgfVxuXG4gICAgLy8gMy4gVHJpZ2dlciBJbnNlY3QtQXR0YWNrIFdhcm5pbmdzIG9uIENhbm9weSBUcmVlc1xuICAgIHRoaXMuaW5zZWN0QXR0YWNrVGltZXIgLT0gY2xhbXBlZER0O1xuICAgIGlmICh0aGlzLmluc2VjdEF0dGFja1RpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckluc2VjdEF0dGFjaygpO1xuICAgICAgdGhpcy5pbnNlY3RBdHRhY2tUaW1lciA9IDIyICsgdGhpcy5yYW5kKCkgKiAxMDtcbiAgICB9XG5cbiAgICAvLyA0LiBVcGRhdGUgTm9kZXMgKHByb2R1Y3Rpb24sIHN0YXJ2YXRpb24sIHN5bWJpb3NpcywgZ2xvd2luZyBmdW5naSBzcHJvdXRzKVxuICAgIGxldCB0cmVlSGVhbHRoU3VtID0gMDtcbiAgICBsZXQgdHJlZUNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5ub2Rlcykge1xuICAgICAgbm9kZS5wdWxzZSA9IE1hdGgubWF4KDAsIG5vZGUucHVsc2UgLSBjbGFtcGVkRHQgKiAxLjEpO1xuICAgICAgaWYgKG5vZGUud2FybmVkVGltZXIgPiAwKSBub2RlLndhcm5lZFRpbWVyID0gTWF0aC5tYXgoMCwgbm9kZS53YXJuZWRUaW1lciAtIGNsYW1wZWREdCk7XG5cbiAgICAgIGNvbnN0IGNvbm5lY3RlZCA9IHRoaXMubGlua3Muc29tZSgobCkgPT4gbC5hSWQgPT09IG5vZGUuaWQgfHwgbC5iSWQgPT09IG5vZGUuaWQpO1xuXG4gICAgICBpZiAobm9kZS5raW5kID09PSAndHJlZScpIHtcbiAgICAgICAgdHJlZUNvdW50Kys7XG4gICAgICAgIC8vIEluc2VjdCBhdHRhY2sgZHJhaW5zIHRyZWUgaGVhbHRoIHVubGVzcyBkZWZlbmRlZC93YXJuZWRcbiAgICAgICAgaWYgKG5vZGUuaW5zZWN0VGltZXIgPiAwKSB7XG4gICAgICAgICAgbm9kZS5pbnNlY3RUaW1lciA9IE1hdGgubWF4KDAsIG5vZGUuaW5zZWN0VGltZXIgLSBjbGFtcGVkRHQpO1xuICAgICAgICAgIGNvbnN0IGRtZyA9IG5vZGUud2FybmVkVGltZXIgPiAwID8gMC42IDogMi4xO1xuICAgICAgICAgIG5vZGUuaGVhbHRoID0gTWF0aC5tYXgoMCwgbm9kZS5oZWFsdGggLSBkbWcgKiBjbGFtcGVkRHQpO1xuICAgICAgICB9XG4gICAgICAgIC8vIFBhc3NpdmUgbWluZXJhbCBjb25zdW1wdGlvblxuICAgICAgICBjb25zdCBkcmFpbiA9IGNvbm5lY3RlZCA/IDEuMDUgOiAxLjc1O1xuICAgICAgICBub2RlLm1pbmVyYWwgPSBNYXRoLm1heCgwLCBub2RlLm1pbmVyYWwgLSBkcmFpbiAqIGNsYW1wZWREdCk7XG4gICAgICAgIGlmIChub2RlLm1pbmVyYWwgPCAxOCkge1xuICAgICAgICAgIG5vZGUuaGVhbHRoID0gTWF0aC5tYXgoMCwgbm9kZS5oZWFsdGggLSAyLjIgKiBjbGFtcGVkRHQpO1xuICAgICAgICB9IGVsc2UgaWYgKG5vZGUubWluZXJhbCA+IDQ1KSB7XG4gICAgICAgICAgbm9kZS5oZWFsdGggPSBNYXRoLm1pbigxMDAsIG5vZGUuaGVhbHRoICsgMS4zICogY2xhbXBlZER0KTtcbiAgICAgICAgfVxuICAgICAgICBub2RlLnN1Z2FyID0gTWF0aC5taW4oMTAwLCBub2RlLnN1Z2FyICsgNi41ICogY2xhbXBlZER0KTtcblxuICAgICAgICBub2RlLmVtaXRUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmIChub2RlLmVtaXRUaW1lciA8PSAwICYmIGNvbm5lY3RlZCAmJiBub2RlLnN1Z2FyID49IDE2KSB7XG4gICAgICAgICAgaWYgKHRoaXMuZW1pdFBhY2tldChub2RlLCAnc3VnYXInKSkge1xuICAgICAgICAgICAgbm9kZS5zdWdhciAtPSAxNDtcbiAgICAgICAgICAgIG5vZGUucHVsc2UgPSAwLjg1O1xuICAgICAgICAgIH1cbiAgICAgICAgICBub2RlLmVtaXRUaW1lciA9IDIuNiArIHRoaXMucmFuZCgpICogMC44O1xuICAgICAgICB9XG4gICAgICAgIHRyZWVIZWFsdGhTdW0gKz0gbm9kZS5oZWFsdGg7XG4gICAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ2Z1bmd1cycpIHtcbiAgICAgICAgY29uc3QgZHJhaW4gPSBjb25uZWN0ZWQgPyAwLjk1IDogMS40NTtcbiAgICAgICAgbm9kZS5zdWdhciA9IE1hdGgubWF4KDAsIG5vZGUuc3VnYXIgLSBkcmFpbiAqIGNsYW1wZWREdCk7XG4gICAgICAgIGlmIChub2RlLnN1Z2FyIDwgMTgpIHtcbiAgICAgICAgICBub2RlLmhlYWx0aCA9IE1hdGgubWF4KDAsIG5vZGUuaGVhbHRoIC0gMS44ICogY2xhbXBlZER0KTtcbiAgICAgICAgfSBlbHNlIGlmIChub2RlLnN1Z2FyID4gNDUpIHtcbiAgICAgICAgICBub2RlLmhlYWx0aCA9IE1hdGgubWluKDEwMCwgbm9kZS5oZWFsdGggKyAxLjUgKiBjbGFtcGVkRHQpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IG1pbmVyYWxQcm9kID0gdGhpcy5hY3RpdmVFdmVudCA9PT0gJ3JhaW4nID8gNC4yIDogNi44O1xuICAgICAgICBub2RlLm1pbmVyYWwgPSBNYXRoLm1pbigxMDAsIG5vZGUubWluZXJhbCArIG1pbmVyYWxQcm9kICogY2xhbXBlZER0KTtcblxuICAgICAgICBub2RlLmVtaXRUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmIChub2RlLmVtaXRUaW1lciA8PSAwICYmIGNvbm5lY3RlZCAmJiBub2RlLm1pbmVyYWwgPj0gMTYpIHtcbiAgICAgICAgICBpZiAodGhpcy5lbWl0UGFja2V0KG5vZGUsICdtaW5lcmFsJykpIHtcbiAgICAgICAgICAgIG5vZGUubWluZXJhbCAtPSAxNDtcbiAgICAgICAgICAgIG5vZGUucHVsc2UgPSAwLjg1O1xuICAgICAgICAgIH1cbiAgICAgICAgICBub2RlLmVtaXRUaW1lciA9IDIuNyArIHRoaXMucmFuZCgpICogMC45O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFNwcm91dCB0aW55IGdsb3dpbmcgZnVuZ2kgb24gdGhyaXZpbmcgY29ubmVjdGVkIG5vZGVzXG4gICAgICBpZiAobm9kZS5raW5kICE9PSAnaHViJykge1xuICAgICAgICBjb25zdCB0aHJpdmluZyA9IGNvbm5lY3RlZCAmJiBub2RlLmhlYWx0aCA+PSA3MCAmJiBub2RlLmZhaXJuZXNzID49IDAuNDU7XG4gICAgICAgIGlmICh0aHJpdmluZyAmJiBub2RlLm11c2hyb29tcy5sZW5ndGggPCAzICYmIHRoaXMucmFuZCgpIDwgY2xhbXBlZER0ICogMC43KSB7XG4gICAgICAgICAgY29uc3QgYW5nbGUgPSAobm9kZS5tdXNocm9vbXMubGVuZ3RoIC8gMykgKiBNYXRoLlBJICogMiArIHRoaXMucmFuZCgpICogMC44O1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBub2RlLnJhZGl1cyArIDggKyB0aGlzLnJhbmQoKSAqIDEwO1xuICAgICAgICAgIG5vZGUubXVzaHJvb21zLnB1c2goe1xuICAgICAgICAgICAgb2Zmc2V0WDogTWF0aC5jb3MoYW5nbGUpICogZGlzdCxcbiAgICAgICAgICAgIG9mZnNldFk6IE1hdGguc2luKGFuZ2xlKSAqIGRpc3QgKiAwLjY1ICsgKG5vZGUua2luZCA9PT0gJ3RyZWUnID8gMTIgOiAwKSxcbiAgICAgICAgICAgIHNjYWxlOiAwLjE0ICsgdGhpcy5yYW5kKCkgKiAwLjA1LFxuICAgICAgICAgICAgYWxwaGE6IDAuMSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgICBmb3IgKGNvbnN0IG0gb2Ygbm9kZS5tdXNocm9vbXMpIHtcbiAgICAgICAgICBtLmFscGhhID0gdGhyaXZpbmdcbiAgICAgICAgICAgID8gTWF0aC5taW4oMSwgbS5hbHBoYSArIGNsYW1wZWREdCAqIDEuNClcbiAgICAgICAgICAgIDogTWF0aC5tYXgoMC4xNSwgbS5hbHBoYSAtIGNsYW1wZWREdCAqIDAuNik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNhbm9weUhlYWx0aCA9IHRyZWVDb3VudCA+IDAgPyB0cmVlSGVhbHRoU3VtIC8gdHJlZUNvdW50IDogMDtcblxuICAgIC8vIDUuIFVwZGF0ZSBMaW5rcyAoYWNpZCBkZWNheSAmIHZpc3VhbCBhY3Rpdml0eSlcbiAgICBmb3IgKGxldCBpID0gdGhpcy5saW5rcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbGluayA9IHRoaXMubGlua3NbaV07XG4gICAgICBsaW5rLmFjdGl2aXR5ID0gTWF0aC5tYXgoMC4xOCwgbGluay5hY3Rpdml0eSAtIGNsYW1wZWREdCAqIDAuNTUpO1xuICAgICAgaWYgKGxpbmsuaW5BY2lkKSB7XG4gICAgICAgIGxpbmsuaW50ZWdyaXR5IC09IDEzLjUgKiBjbGFtcGVkRHQ7XG4gICAgICAgIGlmIChsaW5rLmludGVncml0eSA8PSAwKSB7XG4gICAgICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0Tm9kZShsaW5rLmFJZCk7XG4gICAgICAgICAgY29uc3QgYiA9IHRoaXMuZ2V0Tm9kZShsaW5rLmJJZCk7XG4gICAgICAgICAgaWYgKGEgJiYgYikge1xuICAgICAgICAgICAgdGhpcy5hZGRDYWxsb3V0KChhLnggKyBiLngpICogMC41LCAoYS55ICsgYi55KSAqIDAuNSwgJ0FjaWQgRGlzc29sdmVkIEZpbGFtZW50IScsICcjYzZmNjRjJyk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMubGlua3Muc3BsaWNlKGksIDEpO1xuICAgICAgICAgIHRoaXMucGFja2V0cyA9IHRoaXMucGFja2V0cy5maWx0ZXIoKHApID0+IHAubGlua0lkICE9PSBsaW5rLmlkKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdzZXZlcicpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsaW5rLmludGVncml0eSA9IE1hdGgubWluKDEwMCwgbGluay5pbnRlZ3JpdHkgKyAzLjUgKiBjbGFtcGVkRHQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIFVwZGF0ZSBQYXJhc2l0aWMgT3JjaGlkc1xuICAgIGZvciAoY29uc3QgbyBvZiB0aGlzLm9yY2hpZHMpIHtcbiAgICAgIG8uZ3Jvd3RoID0gTWF0aC5taW4oMSwgby5ncm93dGggKyBjbGFtcGVkRHQgKiAxLjYpO1xuICAgICAgaWYgKCFvLnRhcmdldExpbmtJZCB8fCAhdGhpcy5nZXRMaW5rKG8udGFyZ2V0TGlua0lkKSkge1xuICAgICAgICBvLnRhcmdldExpbmtJZCA9IHRoaXMuZmluZE5lYXJlc3RMaW5rSWQoby54LCBvLnksIDE3NSk7XG4gICAgICB9XG4gICAgICBpZiAoby50YXJnZXRMaW5rSWQpIHtcbiAgICAgICAgY29uc3QgbGluayA9IHRoaXMuZ2V0TGluayhvLnRhcmdldExpbmtJZCk7XG4gICAgICAgIGlmIChsaW5rKSB7XG4gICAgICAgICAgbGluay5pbnRlZ3JpdHkgPSBNYXRoLm1heCgxMiwgbGluay5pbnRlZ3JpdHkgLSA0LjUgKiBjbGFtcGVkRHQpO1xuICAgICAgICAgIG8uc2lwaG9uVGltZXIgKz0gY2xhbXBlZER0O1xuICAgICAgICAgIGlmIChvLnNpcGhvblRpbWVyID49IDMuMikge1xuICAgICAgICAgICAgby5zaXBob25UaW1lciA9IDA7XG4gICAgICAgICAgICB0aGlzLmJpb21hc3MgPSBNYXRoLm1heCgwLCB0aGlzLmJpb21hc3MgLSAzKTtcbiAgICAgICAgICAgIHRoaXMuYWRkQ2FsbG91dChvLngsIG8ueSAtIDIwLCAnLTMgU2lwaG9uZWQhJywgJyNmOGI3ZmYnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBVcGRhdGUgUmVzb3VyY2UgUGFja2V0c1xuICAgIGNvbnN0IHJhaW5TcGVlZE11bHQgPSB0aGlzLmFjdGl2ZUV2ZW50ID09PSAncmFpbicgPyAwLjY4IDogMS4wO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhY2tldHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhY2tldHNbaV07XG4gICAgICBjb25zdCBsaW5rID0gdGhpcy5nZXRMaW5rKHAubGlua0lkKTtcbiAgICAgIGNvbnN0IGZyb20gPSB0aGlzLmdldE5vZGUocC5mcm9tSWQpO1xuICAgICAgY29uc3QgdG8gPSB0aGlzLmdldE5vZGUocC50b0lkKTtcbiAgICAgIGlmICghbGluayB8fCAhZnJvbSB8fCAhdG8pIHtcbiAgICAgICAgdGhpcy5wYWNrZXRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5tYXgoNDAsIE1hdGguaHlwb3QodG8ueCAtIGZyb20ueCwgdG8ueSAtIGZyb20ueSkpO1xuICAgICAgY29uc3QgYWNpZFNsb3cgPSBsaW5rLmluQWNpZCA/IDAuNjUgOiAxLjA7XG4gICAgICBjb25zdCBzdGVwVCA9ICgocC5zcGVlZCAqIGxpbmsuc3BlZWRNdWx0ICogcmFpblNwZWVkTXVsdCAqIGFjaWRTbG93KSAvIGRpc3QpICogY2xhbXBlZER0O1xuICAgICAgcC50ICs9IHN0ZXBUO1xuICAgICAgbGluay5hY3Rpdml0eSA9IE1hdGgubWluKDEsIGxpbmsuYWN0aXZpdHkgKyBjbGFtcGVkRHQgKiAxLjQpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhbiBvcmNoaWQgaW50ZXJjZXB0cyBwYXNzaW5nIHN1Z2FyL21pbmVyYWwgcGFja2V0cyBuZWFyIG1pZHBvaW50XG4gICAgICBpZiAocC5raW5kICE9PSAnd2FybmluZycgJiYgcC50ID4gMC40MiAmJiBwLnQgPCAwLjU4KSB7XG4gICAgICAgIGNvbnN0IGxhdGNoZWRPcmNoaWQgPSB0aGlzLm9yY2hpZHMuZmluZCgobykgPT4gby50YXJnZXRMaW5rSWQgPT09IGxpbmsuaWQpO1xuICAgICAgICBpZiAobGF0Y2hlZE9yY2hpZCAmJiB0aGlzLnJhbmQoKSA8IGNsYW1wZWREdCAqIDIuNCkge1xuICAgICAgICAgIHRoaXMuYWRkQ2FsbG91dChsYXRjaGVkT3JjaGlkLngsIGxhdGNoZWRPcmNoaWQueSAtIDE2LCAnUGFja2V0IFN0b2xlbiEnLCAnI2UwNTZmZCcpO1xuICAgICAgICAgIHRoaXMucGFja2V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHAudCA+PSAxKSB7XG4gICAgICAgIHRoaXMub25QYWNrZXRBcnJpdmVkKHAsIHRvKTtcbiAgICAgICAgdGhpcy5wYWNrZXRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA4LiBDaGVjayBXaW4gLyBMb3NzXG4gICAgaWYgKHRoaXMuY2Fub3B5SGVhbHRoIDw9IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmNoZWNrVmljdG9yeSgpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcEFtYmllbnRUaXRsZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFja2V0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFja2V0c1tpXTtcbiAgICAgIGNvbnN0IGZyb20gPSB0aGlzLmdldE5vZGUocC5mcm9tSWQpO1xuICAgICAgY29uc3QgdG8gPSB0aGlzLmdldE5vZGUocC50b0lkKTtcbiAgICAgIGlmICghZnJvbSB8fCAhdG8pIHtcbiAgICAgICAgdGhpcy5wYWNrZXRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5tYXgoNDAsIE1hdGguaHlwb3QodG8ueCAtIGZyb20ueCwgdG8ueSAtIGZyb20ueSkpO1xuICAgICAgcC50ICs9IChwLnNwZWVkIC8gZGlzdCkgKiBkdDtcbiAgICAgIGlmIChwLnQgPj0gMSkge1xuICAgICAgICB0aGlzLnBhY2tldHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5wYWNrZXRzLmxlbmd0aCA8IDQgJiYgdGhpcy5saW5rcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCB0cmVlcyA9IHRoaXMubm9kZXMuZmlsdGVyKChuKSA9PiBuLmtpbmQgPT09ICd0cmVlJyk7XG4gICAgICBjb25zdCBmdW5naSA9IHRoaXMubm9kZXMuZmlsdGVyKChuKSA9PiBuLmtpbmQgPT09ICdmdW5ndXMnKTtcbiAgICAgIGlmICh0aGlzLnJhbmQoKSA8IDAuNSAmJiB0cmVlc1syXSkgdGhpcy5lbWl0UGFja2V0KHRyZWVzWzJdLCAnc3VnYXInKTtcbiAgICAgIGVsc2UgaWYgKGZ1bmdpWzRdKSB0aGlzLmVtaXRQYWNrZXQoZnVuZ2lbNF0sICdtaW5lcmFsJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1ZpY3RvcnkoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmVuZGxlc3MgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnNjb3JlID49IFZJQ1RPUllfU0NPUkUpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdyZWxheScpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25QYWNrZXRBcnJpdmVkKHA6IFJlc291cmNlUGFja2V0LCBub2RlOiBOZXR3b3JrTm9kZSk6IHZvaWQge1xuICAgIC8vIElmIG1vcmUgaG9wcyByZW1haW4sIGZvcndhcmQgcGFja2V0IVxuICAgIGlmIChwLnJlbWFpbmluZ1BhdGgubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgbmV4dE5vZGVJZCA9IHAucmVtYWluaW5nUGF0aC5zaGlmdCgpITtcbiAgICAgIGNvbnN0IG5leHRMaW5rID0gdGhpcy5saW5rcy5maW5kKFxuICAgICAgICAobCkgPT5cbiAgICAgICAgICAobC5hSWQgPT09IG5vZGUuaWQgJiYgbC5iSWQgPT09IG5leHROb2RlSWQpIHx8XG4gICAgICAgICAgKGwuYklkID09PSBub2RlLmlkICYmIGwuYUlkID09PSBuZXh0Tm9kZUlkKVxuICAgICAgKTtcbiAgICAgIGlmIChuZXh0TGluaykge1xuICAgICAgICBub2RlLnB1bHNlID0gTWF0aC5taW4oMSwgbm9kZS5wdWxzZSArIDAuNSk7XG4gICAgICAgIHRoaXMucGFja2V0cy5wdXNoKHtcbiAgICAgICAgICBpZDogdGhpcy5uZXh0SWQoJ3BrdCcpLFxuICAgICAgICAgIGtpbmQ6IHAua2luZCxcbiAgICAgICAgICBsaW5rSWQ6IG5leHRMaW5rLmlkLFxuICAgICAgICAgIGZyb21JZDogbm9kZS5pZCxcbiAgICAgICAgICB0b0lkOiBuZXh0Tm9kZUlkLFxuICAgICAgICAgIHQ6IDAsXG4gICAgICAgICAgc3BlZWQ6IHAuc3BlZWQsXG4gICAgICAgICAgYW1vdW50OiBwLmFtb3VudCxcbiAgICAgICAgICByZW1haW5pbmdQYXRoOiBwLnJlbWFpbmluZ1BhdGgsXG4gICAgICAgICAgb3JpZ2luSWQ6IHAub3JpZ2luSWQsXG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVhY2hlZCBkZXN0aW5hdGlvbiBub2RlXG4gICAgaWYgKHAua2luZCA9PT0gJ3N1Z2FyJyAmJiBub2RlLmtpbmQgPT09ICdmdW5ndXMnKSB7XG4gICAgICBub2RlLnN1Z2FyID0gTWF0aC5taW4oMTAwLCBub2RlLnN1Z2FyICsgcC5hbW91bnQpO1xuICAgICAgbm9kZS5oZWFsdGggPSBNYXRoLm1pbigxMDAsIG5vZGUuaGVhbHRoICsgNSk7XG4gICAgICBub2RlLmZhaXJuZXNzID0gTWF0aC5taW4oMSwgbm9kZS5mYWlybmVzcyArIDAuMTQpO1xuICAgICAgbm9kZS5wdWxzZSA9IDE7XG4gICAgICBjb25zdCBib251cyA9IG5vZGUuZmFpcm5lc3MgPiAwLjcgPyAxOCA6IDEyO1xuICAgICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICAgIHRoaXMuYmlvbWFzcyA9IE1hdGgubWluKDk5OSwgdGhpcy5iaW9tYXNzICsgNSk7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3RyYWRlJyk7XG4gICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdtaW5lcmFsJyAmJiBub2RlLmtpbmQgPT09ICd0cmVlJykge1xuICAgICAgY29uc3QgcmFpbk11bHQgPSB0aGlzLmFjdGl2ZUV2ZW50ID09PSAncmFpbicgPyAwLjY1IDogMS4wO1xuICAgICAgbm9kZS5taW5lcmFsID0gTWF0aC5taW4oMTAwLCBub2RlLm1pbmVyYWwgKyBwLmFtb3VudCAqIHJhaW5NdWx0KTtcbiAgICAgIG5vZGUuaGVhbHRoID0gTWF0aC5taW4oMTAwLCBub2RlLmhlYWx0aCArIDUuNSAqIHJhaW5NdWx0KTtcbiAgICAgIG5vZGUuZmFpcm5lc3MgPSBNYXRoLm1pbigxLCBub2RlLmZhaXJuZXNzICsgMC4xNCk7XG4gICAgICBub2RlLnB1bHNlID0gMTtcbiAgICAgIGNvbnN0IGJvbnVzID0gbm9kZS5mYWlybmVzcyA+IDAuNyA/IDIwIDogMTQ7XG4gICAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgICAgdGhpcy5iaW9tYXNzID0gTWF0aC5taW4oOTk5LCB0aGlzLmJpb21hc3MgKyA2KTtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAndHJhZGUnKTtcbiAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ3dhcm5pbmcnICYmIG5vZGUua2luZCA9PT0gJ3RyZWUnICYmIG5vZGUuaWQgIT09IHAub3JpZ2luSWQpIHtcbiAgICAgIG5vZGUud2FybmVkVGltZXIgPSAxNTtcbiAgICAgIG5vZGUuaGVhbHRoID0gTWF0aC5taW4oMTAwLCBub2RlLmhlYWx0aCArIDYpO1xuICAgICAgbm9kZS5wdWxzZSA9IDE7XG4gICAgICB0aGlzLnNjb3JlICs9IDM1O1xuICAgICAgdGhpcy5iaW9tYXNzID0gTWF0aC5taW4oOTk5LCB0aGlzLmJpb21hc3MgKyAxMCk7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dChub2RlLngsIG5vZGUueSAtIDI0LCAnKzM1IFdhcm5pbmcgUmVsYXllZCEnLCAnI2ZmZDE2NicpO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAncmVsYXknKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVtaXRQYWNrZXQoc291cmNlOiBOZXR3b3JrTm9kZSwga2luZDogUmVzb3VyY2VLaW5kKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdGFyZ2V0S2luZCA9IGtpbmQgPT09ICdzdWdhcicgPyAnZnVuZ3VzJyA6ICd0cmVlJztcbiAgICBjb25zdCBjYW5kaWRhdGVzID0gdGhpcy5ub2Rlcy5maWx0ZXIoKG4pID0+IG4ua2luZCA9PT0gdGFyZ2V0S2luZCAmJiBuLmlkICE9PSBzb3VyY2UuaWQpO1xuICAgIC8vIFByaW9yaXRpemUgbmVlZGllc3QgdGFyZ2V0XG4gICAgY2FuZGlkYXRlcy5zb3J0KChhLCBiKSA9PiB7XG4gICAgICBjb25zdCBuZWVkQSA9IGtpbmQgPT09ICdzdWdhcicgPyBhLnN1Z2FyIDogYS5taW5lcmFsO1xuICAgICAgY29uc3QgbmVlZEIgPSBraW5kID09PSAnc3VnYXInID8gYi5zdWdhciA6IGIubWluZXJhbDtcbiAgICAgIHJldHVybiBuZWVkQSAtIG5lZWRCO1xuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCB0YXJnZXQgb2YgY2FuZGlkYXRlcykge1xuICAgICAgY29uc3QgcGF0aCA9IHRoaXMuZmluZFNob3J0ZXN0UGF0aChzb3VyY2UuaWQsIHRhcmdldC5pZCk7XG4gICAgICBpZiAocGF0aCAmJiBwYXRoLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIGNvbnN0IGZpcnN0SG9wID0gcGF0aFsxXTtcbiAgICAgICAgY29uc3QgbGluayA9IHRoaXMubGlua3MuZmluZChcbiAgICAgICAgICAobCkgPT5cbiAgICAgICAgICAgIChsLmFJZCA9PT0gc291cmNlLmlkICYmIGwuYklkID09PSBmaXJzdEhvcCkgfHxcbiAgICAgICAgICAgIChsLmJJZCA9PT0gc291cmNlLmlkICYmIGwuYUlkID09PSBmaXJzdEhvcClcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKCFsaW5rKSBjb250aW51ZTtcbiAgICAgICAgdGhpcy5wYWNrZXRzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCgncGt0JyksXG4gICAgICAgICAga2luZCxcbiAgICAgICAgICBsaW5rSWQ6IGxpbmsuaWQsXG4gICAgICAgICAgZnJvbUlkOiBzb3VyY2UuaWQsXG4gICAgICAgICAgdG9JZDogZmlyc3RIb3AsXG4gICAgICAgICAgdDogMCxcbiAgICAgICAgICBzcGVlZDoga2luZCA9PT0gJ3dhcm5pbmcnID8gMjEwIDogMTM4LFxuICAgICAgICAgIGFtb3VudDogMjIsXG4gICAgICAgICAgcmVtYWluaW5nUGF0aDogcGF0aC5zbGljZSgyKSxcbiAgICAgICAgICBvcmlnaW5JZDogc291cmNlLmlkLFxuICAgICAgICB9KTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZFNob3J0ZXN0UGF0aChzdGFydElkOiBzdHJpbmcsIGdvYWxJZDogc3RyaW5nKTogc3RyaW5nW10gfCBudWxsIHtcbiAgICAvLyBEaWprc3RyYSB3ZWlnaHRlZCBieSBkaXN0YW5jZSAvIHNwZWVkTXVsdCwgcGVuYWxpemluZyBhY2lkIGxpbmtzXG4gICAgY29uc3QgZGlzdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG4gICAgY29uc3QgcHJldiA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG4gICAgY29uc3QgdmlzaXRlZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGRpc3Quc2V0KHN0YXJ0SWQsIDApO1xuXG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGxldCBjdXJyZW50OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICAgIGxldCBiZXN0ID0gSW5maW5pdHk7XG4gICAgICBmb3IgKGNvbnN0IFtpZCwgZF0gb2YgZGlzdC5lbnRyaWVzKCkpIHtcbiAgICAgICAgaWYgKCF2aXNpdGVkLmhhcyhpZCkgJiYgZCA8IGJlc3QpIHtcbiAgICAgICAgICBiZXN0ID0gZDtcbiAgICAgICAgICBjdXJyZW50ID0gaWQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghY3VycmVudCkgYnJlYWs7XG4gICAgICBpZiAoY3VycmVudCA9PT0gZ29hbElkKSB7XG4gICAgICAgIGNvbnN0IHBhdGg6IHN0cmluZ1tdID0gW107XG4gICAgICAgIGxldCBjdXI6IHN0cmluZyB8IHVuZGVmaW5lZCA9IGdvYWxJZDtcbiAgICAgICAgd2hpbGUgKGN1cikge1xuICAgICAgICAgIHBhdGgudW5zaGlmdChjdXIpO1xuICAgICAgICAgIGN1ciA9IHByZXYuZ2V0KGN1cik7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHBhdGg7XG4gICAgICB9XG4gICAgICB2aXNpdGVkLmFkZChjdXJyZW50KTtcbiAgICAgIGNvbnN0IGN1ck5vZGUgPSB0aGlzLmdldE5vZGUoY3VycmVudCk7XG4gICAgICBpZiAoIWN1ck5vZGUpIGNvbnRpbnVlO1xuXG4gICAgICBmb3IgKGNvbnN0IGxpbmsgb2YgdGhpcy5saW5rcykge1xuICAgICAgICBjb25zdCBuZWlnaGJvcklkID0gbGluay5hSWQgPT09IGN1cnJlbnQgPyBsaW5rLmJJZCA6IGxpbmsuYklkID09PSBjdXJyZW50ID8gbGluay5hSWQgOiBudWxsO1xuICAgICAgICBpZiAoIW5laWdoYm9ySWQgfHwgdmlzaXRlZC5oYXMobmVpZ2hib3JJZCkpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBuYiA9IHRoaXMuZ2V0Tm9kZShuZWlnaGJvcklkKTtcbiAgICAgICAgaWYgKCFuYikgY29udGludWU7XG4gICAgICAgIGNvbnN0IHNlZ0xlbiA9IE1hdGguaHlwb3QobmIueCAtIGN1ck5vZGUueCwgbmIueSAtIGN1ck5vZGUueSk7XG4gICAgICAgIGNvbnN0IHdlaWdodCA9IChzZWdMZW4gLyBsaW5rLnNwZWVkTXVsdCkgKiAobGluay5pbkFjaWQgPyAyLjQgOiAxLjApO1xuICAgICAgICBjb25zdCBhbHQgPSBiZXN0ICsgd2VpZ2h0O1xuICAgICAgICBpZiAoYWx0IDwgKGRpc3QuZ2V0KG5laWdoYm9ySWQpID8/IEluZmluaXR5KSkge1xuICAgICAgICAgIGRpc3Quc2V0KG5laWdoYm9ySWQsIGFsdCk7XG4gICAgICAgICAgcHJldi5zZXQobmVpZ2hib3JJZCwgY3VycmVudCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckV2ZW50KGtpbmQ6IFNlYXNvbkV2ZW50S2luZCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlRXZlbnQgPSBraW5kO1xuICAgIGlmIChraW5kID09PSAncmFpbicpIHtcbiAgICAgIHRoaXMuZXZlbnRUaW1lciA9IDE2O1xuICAgICAgdGhpcy5lbWl0KFxuICAgICAgICAnZXZlbnRCYW5uZXInLFxuICAgICAgICAnSGVhdnkgUmFpbiBcdTIwMTQgTWluZXJhbHMgZGlsdXRlZCAmIHNpZ25hbHMgc2xvd2VkIGFjcm9zcyB0aGUgbmV0d29yayEnLFxuICAgICAgICAncmFpbidcbiAgICAgICk7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ291dGJyZWFrJykge1xuICAgICAgdGhpcy5ldmVudFRpbWVyID0gMTU7XG4gICAgICB0aGlzLmVtaXQoXG4gICAgICAgICdldmVudEJhbm5lcicsXG4gICAgICAgICdTcG9yZSBPdXRicmVhayBcdTIwMTQgUGFyYXNpdGljIE9yY2hpZHMgc3ByZWFkaW5nIGZhc3QhIFRhcCB0aGVtIHRvIHBydW5lIScsXG4gICAgICAgICdvdXRicmVhaydcbiAgICAgICk7XG4gICAgICB0aGlzLnNwYXduT3JjaGlkKCk7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ2luc2VjdCcpIHtcbiAgICAgIHRoaXMuZXZlbnRUaW1lciA9IDEwO1xuICAgICAgdGhpcy50cmlnZ2VySW5zZWN0QXR0YWNrKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXZlbnRUaW1lciA9IDA7XG4gICAgICB0aGlzLmVtaXQoJ2V2ZW50QmFubmVyJywgJycsICdjYWxtJyk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3bk9yY2hpZCgpOiBQYXJhc2l0aWNPcmNoaWQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5saW5rcy5sZW5ndGggPT09IDApIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGxpbmsgPSB0aGlzLmxpbmtzW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiB0aGlzLmxpbmtzLmxlbmd0aCldO1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldE5vZGUobGluay5hSWQpO1xuICAgIGNvbnN0IGIgPSB0aGlzLmdldE5vZGUobGluay5iSWQpO1xuICAgIGlmICghYSB8fCAhYikgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgbWlkWCA9IChhLnggKyBiLngpICogMC41O1xuICAgIGNvbnN0IG1pZFkgPSAoYS55ICsgYi55KSAqIDAuNTtcbiAgICBjb25zdCBhbmdsZSA9IHRoaXMucmFuZCgpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3Qgb2Zmc2V0ID0gNTQgKyB0aGlzLnJhbmQoKSAqIDI4O1xuICAgIGNvbnN0IHggPSBNYXRoLm1heCg5NSwgTWF0aC5taW4oV09STERfV0lEVEggLSA5NSwgbWlkWCArIE1hdGguY29zKGFuZ2xlKSAqIG9mZnNldCkpO1xuICAgIGNvbnN0IHkgPSBNYXRoLm1heChTT0lMX1RPUF9ZICsgNjAsIE1hdGgubWluKFNPSUxfQk9UVE9NX1kgLSAzNSwgbWlkWSArIE1hdGguc2luKGFuZ2xlKSAqIG9mZnNldCkpO1xuXG4gICAgY29uc3Qgb3JjaGlkOiBQYXJhc2l0aWNPcmNoaWQgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0SWQoJ29yY2hpZCcpLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IDI4LFxuICAgICAgdGFyZ2V0TGlua0lkOiBsaW5rLmlkLFxuICAgICAgc2lwaG9uVGltZXI6IDAsXG4gICAgICBncm93dGg6IDAuMSxcbiAgICAgIGhwOiAxLFxuICAgIH07XG4gICAgdGhpcy5vcmNoaWRzLnB1c2gob3JjaGlkKTtcbiAgICB0aGlzLmFkZENhbGxvdXQoeCwgeSAtIDI0LCAnUGFyYXNpdGljIE9yY2hpZCEnLCAnI2Y4YjdmZicpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2FsZXJ0Jyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiBvcmNoaWQ7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJJbnNlY3RBdHRhY2soKTogdm9pZCB7XG4gICAgY29uc3QgdHJlZXMgPSB0aGlzLm5vZGVzLmZpbHRlcigobikgPT4gbi5raW5kID09PSAndHJlZScpO1xuICAgIGlmICh0cmVlcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCB2aWN0aW0gPSB0cmVlc1tNYXRoLmZsb29yKHRoaXMucmFuZCgpICogdHJlZXMubGVuZ3RoKV07XG4gICAgdmljdGltLmluc2VjdFRpbWVyID0gMTE7XG4gICAgdmljdGltLnB1bHNlID0gMTtcbiAgICB0aGlzLmFkZENhbGxvdXQodmljdGltLngsIHZpY3RpbS55IC0gMjgsICdJbnNlY3QgQXR0YWNrISBSZWxheWluZy4uLicsICcjZmZkMTY2Jyk7XG4gICAgdGhpcy5lbWl0KFxuICAgICAgJ2V2ZW50QmFubmVyJyxcbiAgICAgICdJbnNlY3QgQWxlcnQhIENvbm5lY3RlZCB0cmVlcyBhcmUgcmVsYXlpbmcgY2hlbWljYWwgZGVmZW5zZSB3YXJuaW5ncy4nLFxuICAgICAgJ2luc2VjdCdcbiAgICApO1xuICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50ID09PSAnY2FsbScpIHtcbiAgICAgIHRoaXMuYWN0aXZlRXZlbnQgPSAnaW5zZWN0JztcbiAgICAgIHRoaXMuZXZlbnRUaW1lciA9IDk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3JlbGF5Jyk7XG5cbiAgICAvLyBSZWxheSB3YXJuaW5nIHB1bHNlcyB0byBldmVyeSBvdGhlciBjb25uZWN0ZWQgdHJlZVxuICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdHJlZXMpIHtcbiAgICAgIGlmIChvdGhlci5pZCA9PT0gdmljdGltLmlkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBhdGggPSB0aGlzLmZpbmRTaG9ydGVzdFBhdGgodmljdGltLmlkLCBvdGhlci5pZCk7XG4gICAgICBpZiAocGF0aCAmJiBwYXRoLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIGNvbnN0IGZpcnN0SG9wID0gcGF0aFsxXTtcbiAgICAgICAgY29uc3QgbGluayA9IHRoaXMubGlua3MuZmluZChcbiAgICAgICAgICAobCkgPT5cbiAgICAgICAgICAgIChsLmFJZCA9PT0gdmljdGltLmlkICYmIGwuYklkID09PSBmaXJzdEhvcCkgfHxcbiAgICAgICAgICAgIChsLmJJZCA9PT0gdmljdGltLmlkICYmIGwuYUlkID09PSBmaXJzdEhvcClcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKCFsaW5rKSBjb250aW51ZTtcbiAgICAgICAgdGhpcy5wYWNrZXRzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCgnd2FybicpLFxuICAgICAgICAgIGtpbmQ6ICd3YXJuaW5nJyxcbiAgICAgICAgICBsaW5rSWQ6IGxpbmsuaWQsXG4gICAgICAgICAgZnJvbUlkOiB2aWN0aW0uaWQsXG4gICAgICAgICAgdG9JZDogZmlyc3RIb3AsXG4gICAgICAgICAgdDogMCxcbiAgICAgICAgICBzcGVlZDogMjI1LFxuICAgICAgICAgIGFtb3VudDogMSxcbiAgICAgICAgICByZW1haW5pbmdQYXRoOiBwYXRoLnNsaWNlKDIpLFxuICAgICAgICAgIG9yaWdpbklkOiB2aWN0aW0uaWQsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJlc3RMaW5rSWQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1heERpc3Q6IG51bWJlcik6IHN0cmluZyB8IG51bGwge1xuICAgIGxldCBiZXN0SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IG1heERpc3Q7XG4gICAgZm9yIChjb25zdCBsaW5rIG9mIHRoaXMubGlua3MpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmdldE5vZGUobGluay5hSWQpO1xuICAgICAgY29uc3QgYiA9IHRoaXMuZ2V0Tm9kZShsaW5rLmJJZCk7XG4gICAgICBpZiAoIWEgfHwgIWIpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IHRoaXMucG9pbnRUb1NlZ21lbnREaXN0KHgsIHksIGEueCwgYS55LCBiLngsIGIueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdElkID0gbGluay5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3RJZDtcbiAgfVxuXG4gIHB1YmxpYyBzZWdtZW50SGl0c0FjaWQoeDE6IG51bWJlciwgeTE6IG51bWJlciwgeDI6IG51bWJlciwgeTI6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGZvciAoY29uc3QgYWNpZCBvZiB0aGlzLmFjaWRQb2NrZXRzKSB7XG4gICAgICAvLyBTYW1wbGUgMTAgcG9pbnRzIGFsb25nIHNlZ21lbnQgYWdhaW5zdCBlbGxpcHNlXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAxMDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gMTA7XG4gICAgICAgIGNvbnN0IHB4ID0geDEgKyAoeDIgLSB4MSkgKiB0O1xuICAgICAgICBjb25zdCBweSA9IHkxICsgKHkyIC0geTEpICogdDtcbiAgICAgICAgY29uc3QgZHggPSAocHggLSBhY2lkLngpIC8gYWNpZC5yeDtcbiAgICAgICAgY29uc3QgZHkgPSAocHkgLSBhY2lkLnkpIC8gYWNpZC5yeTtcbiAgICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9IDAuOTIpIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIHBvaW50VG9TZWdtZW50RGlzdChcbiAgICBweDogbnVtYmVyLFxuICAgIHB5OiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlclxuICApOiBudW1iZXIge1xuICAgIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgICBjb25zdCBkeSA9IHkyIC0geTE7XG4gICAgY29uc3QgbGVuU3EgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICBpZiAobGVuU3EgPT09IDApIHJldHVybiBNYXRoLmh5cG90KHB4IC0geDEsIHB5IC0geTEpO1xuICAgIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoKHB4IC0geDEpICogZHggKyAocHkgLSB5MSkgKiBkeSkgLyBsZW5TcSkpO1xuICAgIHJldHVybiBNYXRoLmh5cG90KHB4IC0gKHgxICsgdCAqIGR4KSwgcHkgLSAoeTEgKyB0ICogZHkpKTtcbiAgfVxuXG4gIHB1YmxpYyBhZGRDYWxsb3V0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yID0gJyNmZmYzZDYnKTogdm9pZCB7XG4gICAgdGhpcy5jYWxsb3V0cy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCgnbXNnJyksXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICAgIGxpZmU6IDEuNTUsXG4gICAgICBtYXhMaWZlOiAxLjU1LFxuICAgIH0pO1xuICB9XG59XG5cbmV4cG9ydCB7IENPTE9SUyB9O1xuIiwgImltcG9ydCB7IEhVQl9DT1NULCBWSUNUT1JZX1NDT1JFIH0gZnJvbSAnLi9jb25zdGFudHMnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGVTbmFwc2hvdCwgU2Vhc29uRXZlbnRLaW5kLCBUb29sTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJSG9va3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uQ29udGludWVFbmRsZXNzOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdE1vZGU6IChtb2RlOiBUb29sTW9kZSkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvblRvZ2dsZUhlbHA6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXZlbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiaW9tYXNzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJpb21hc3MnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYW5vcHlCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhbm9weS1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYW5vcHlUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jYW5vcHktdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlYXNvbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zZWFzb24nKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0bldlYXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLXdlYXZlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSHViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLWh1YicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBydW5lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLXBydW5lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkhlbHAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhlbHAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IZWxwQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhlbHAtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEhlbHAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtaGVscCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsRW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWVuZCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkVuZGxlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZGxlc3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVuZEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQta2lja2VyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtZGVzYycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZEJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWJlc3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRTZWFzb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zZWFzb25zJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBob29rczogVUlIb29rcywgaW5pdGlhbE11dGVkOiBib29sZWFuKSB7XG4gICAgdGhpcy51cGRhdGVNdXRlSWNvbihpbml0aWFsTXV0ZWQpO1xuXG4gICAgLy8gRGV2aWNlLWF3YXJlIGNvbnRyb2wgaGludFxuICAgIGNvbnN0IGNvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBjb25zdCBoaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29weS13ZWF2ZS1oaW50Jyk7XG4gICAgaWYgKGhpbnRFbCAmJiBjb2Fyc2UpIHtcbiAgICAgIGhpbnRFbC50ZXh0Q29udGVudCA9ICdUYXAgb25lIG5vZGUgdGhlbiB0YXAgYW5vdGhlciAob3IgZHJhZykgdG8gd2VhdmUgZ2xvd2luZyBnb2xkZW4gZmlsYW1lbnRzLic7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaG9va3Mub25TdGFydCgpKTtcbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhvb2tzLm9uUmVzdGFydCgpKTtcbiAgICB0aGlzLmJ0bkVuZGxlc3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhvb2tzLm9uQ29udGludWVFbmRsZXNzKCkpO1xuXG4gICAgdGhpcy5idG5XZWF2ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaG9va3Mub25TZWxlY3RNb2RlKCd3ZWF2ZScpKTtcbiAgICB0aGlzLmJ0bkh1Yi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaG9va3Mub25TZWxlY3RNb2RlKCdodWInKSk7XG4gICAgdGhpcy5idG5QcnVuZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaG9va3Mub25TZWxlY3RNb2RlKCdwcnVuZScpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5ob29rcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUljb24obXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5tb2RhbEhlbHAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmhvb2tzLm9uVG9nZ2xlSGVscCh0cnVlKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkhlbHBDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubW9kYWxIZWxwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5ob29rcy5vblRvZ2dsZUhlbHAoZmFsc2UpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZU11dGVJY29uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICB9XG5cbiAgcHVibGljIHNob3dCYW5uZXIodGV4dDogc3RyaW5nLCBraW5kOiBTZWFzb25FdmVudEtpbmQpOiB2b2lkIHtcbiAgICBpZiAoIXRleHQgfHwga2luZCA9PT0gJ2NhbG0nKSB7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTmFtZSA9ICcnO1xuICAgICAgdGhpcy5ldmVudEJhbm5lci50ZXh0Q29udGVudCA9ICcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmV2ZW50QmFubmVyLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTmFtZSA9IGtpbmQ7XG4gICAgdGhpcy5ldmVudEJhbm5lci5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBwbGF5aW5nID0gc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLmh1ZFRvcC5zdHlsZS5kaXNwbGF5ID0gcGxheWluZyA/ICdmbGV4JyA6ICdub25lJztcbiAgICB0aGlzLmh1ZEJvdHRvbS5zdHlsZS5kaXNwbGF5ID0gcGxheWluZyA/ICdmbGV4JyA6ICdub25lJztcblxuICAgIHRoaXMubW9kYWxUaXRsZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5tb2RhbEVuZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3ZpY3RvcnknICYmIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcblxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLm1vZGFsSGVscC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcignJywgJ2NhbG0nKTtcbiAgICAgIGNvbnN0IGlzV2luID0gc25hcC5zY3JlZW4gPT09ICd2aWN0b3J5JztcbiAgICAgIHRoaXMuZW5kS2lja2VyLnRleHRDb250ZW50ID0gaXNXaW4gPyAnU3ltYmlvdGljIEhhcm1vbnkgUmVhY2hlZCcgOiAnQ2Fub3B5IENvbGxhcHNlJztcbiAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSBpc1dpbiA/ICdUaGUgR3JvdmUgRmxvdXJpc2hlcyEnIDogJ1RoZSBSb290cyBHcmV3IFNpbGVudCc7XG4gICAgICB0aGlzLmVuZERlc2MudGV4dENvbnRlbnQgPSBpc1dpblxuICAgICAgICA/ICdZb3VyIGdsb3dpbmcgbXljb3JyaGl6YWwgbmV0d29yayBoYXMgdW5pdGVkIHRoZSBmb3Jlc3QgZmxvb3IsIG5vdXJpc2hpbmcgZXZlcnkgc3VubGl0IGNhbm9weSB0cmVlIGFuZCBkZWVwLXNvaWwgZnVuZ3VzLidcbiAgICAgICAgOiAnVG9vIG1hbnkgc3VubGl0IHRyZWVzIHN0YXJ2ZWQgb3IgZmVsbCB0byBpbnNlY3RzIGFuZCBwYXJhc2l0ZXMuIFJld2VhdmUgdGhlIHN1YnRlcnJhbmVhbiB3ZWIgdG8gcmVzdG9yZSB0aGUgZ3JvdmUuJztcbiAgICAgIHRoaXMuZW5kU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgICB0aGlzLmVuZEJlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5iZXN0U2NvcmUpO1xuICAgICAgdGhpcy5lbmRTZWFzb25zLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2Vhc29uSW5kZXggKyAxKTtcbiAgICAgIHRoaXMuYnRuRW5kbGVzcy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNXaW4pO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0b3AgSFVEIHZhbHVlc1xuICAgIHRoaXMuc2NvcmVFbC50ZXh0Q29udGVudCA9IHNuYXAuZW5kbGVzc1xuICAgICAgPyBgJHtzbmFwLnNjb3JlfSBcdTI2MDVgXG4gICAgICA6IGAke3NuYXAuc2NvcmV9IC8gJHtWSUNUT1JZX1NDT1JFfWA7XG4gICAgdGhpcy5iaW9tYXNzRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5iaW9tYXNzKTtcbiAgICB0aGlzLnNlYXNvbkVsLnRleHRDb250ZW50ID0gc25hcC5zZWFzb25OYW1lO1xuXG4gICAgY29uc3QgaGVhbHRoID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBzbmFwLmNhbm9weUhlYWx0aCkpO1xuICAgIHRoaXMuY2Fub3B5QmFyLnN0eWxlLndpZHRoID0gYCR7aGVhbHRofSVgO1xuICAgIHRoaXMuY2Fub3B5VGV4dC50ZXh0Q29udGVudCA9IGAke2hlYWx0aH0lYDtcbiAgICBpZiAoaGVhbHRoID4gNjApIHtcbiAgICAgIHRoaXMuY2Fub3B5QmFyLnN0eWxlLmJhY2tncm91bmRDb2xvciA9ICcjN2FlNTgyJztcbiAgICAgIHRoaXMuY2Fub3B5VGV4dC5jbGFzc05hbWUgPSAnaHVkLXZhbHVlIGdyZWVuJztcbiAgICB9IGVsc2UgaWYgKGhlYWx0aCA+IDMwKSB7XG4gICAgICB0aGlzLmNhbm9weUJhci5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPSAnI2ZmZDE2Nic7XG4gICAgICB0aGlzLmNhbm9weVRleHQuY2xhc3NOYW1lID0gJ2h1ZC12YWx1ZSBnb2xkJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYW5vcHlCYXIuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyNmZjZiNmInO1xuICAgICAgdGhpcy5jYW5vcHlUZXh0LmNsYXNzTmFtZSA9ICdodWQtdmFsdWUgZGFuZ2VyJztcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgdG9vbCBidXR0b24gc3RhdGVzXG4gICAgdGhpcy5idG5XZWF2ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLm1vZGUgPT09ICd3ZWF2ZScpO1xuICAgIHRoaXMuYnRuSHViLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAubW9kZSA9PT0gJ2h1YicpO1xuICAgIHRoaXMuYnRuUHJ1bmUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5tb2RlID09PSAncHJ1bmUnKTtcbiAgICB0aGlzLmJ0bkh1Yi50ZXh0Q29udGVudCA9IGBcdTI3NDIgQnVpbGQgSHViICgke0hVQl9DT1NUfSlgO1xuICAgIHRoaXMuYnRuSHViLnN0eWxlLm9wYWNpdHkgPSBzbmFwLmJpb21hc3MgPj0gSFVCX0NPU1QgPyAnMScgOiAnMC42OCc7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFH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QWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxZQUFZO0FBQUEsSUFDdEI7QUFFQSxVQUFNLGFBQWEsSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUN6QyxlQUFXLE1BQU0sTUFBTSxnQkFBZ0I7QUFBQSxNQUNyQztBQUFBLE1BQ0EsZ0JBQWdCLE1BQU0sTUFBTSxrQkFBa0I7QUFBQSxJQUNoRCxDQUFDO0FBR0QsZUFBVyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxPQUFPO0FBQzlELFNBQUcsZUFBZTtBQUNsQixVQUFJLFNBQVM7QUFBQSxJQUNmLENBQUM7QUFDRCxlQUFXLFFBQVEsaUJBQWlCLHdCQUF3QixNQUFNO0FBQ2hFLFVBQUksU0FBUztBQUFBLElBQ2YsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxJQUFJLFlBQVk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTO0FBQUEsTUFDZjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLFdBQVcsU0FBUztBQUFBLE1BQzFCO0FBQUEsTUFDQSxjQUFjO0FBQ1osWUFBSSxXQUFXLFNBQVM7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsUUFBUSxNQUFnQjtBQUN0QixZQUFJLFFBQVEsSUFBSTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxpQkFBaUI7QUFDZixZQUFJLFlBQVk7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsZ0JBQWdCLE1BQXVCO0FBQ3JDLFlBQUksYUFBYSxJQUFJO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJhIiwgImIiLCAiUGhhc2VyIl0KfQo=
