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

  // ../tmp/pf-build-phaser-shim-EcCfSu/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-EcCfSu/phaser-global-shim.cjs"(exports, module) {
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
  var TRACKS = {
    bgm_reef: "assets/audio/cambrian_reef_bgm.mp3",
    ui_click: "assets/audio/sfx_ui_click.wav",
    evolve: "assets/audio/sfx_evolve.wav",
    graze: "assets/audio/sfx_graze.wav",
    dna_pickup: "assets/audio/sfx_dna_pickup.wav",
    ink_cloud: "assets/audio/sfx_ink_cloud.wav",
    shell_tuck: "assets/audio/sfx_shell_tuck.wav",
    fin_swish: "assets/audio/sfx_fin_swish.wav",
    hit: "assets/audio/sfx_hit.wav",
    epoch: "assets/audio/sfx_epoch.wav"
  };
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "cambrian_lab_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm_reef", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    play(key, volume = 0.75, jitter = 0.08) {
      this.mgr.unlock();
      this.mgr.playSfx(key, { volume, jitter });
    }
    toggleMute() {
      const next = !this.mgr.isMuted();
      this.mgr.setMuted(next);
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/scenes/ReefScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/config.ts
  var WORLD_SIZE = 2400;
  var MILESTONE_TIME_SEC = 130;
  var TRAIT_LIST = [
    {
      id: "eyes",
      name: "Compound Eyes",
      shortDesc: "Widens reef FOV, reveals early predator arrows & highlights DNA shards.",
      tierEnergyCost: [0, 15, 25, 35],
      unlockDnaCost: [0, 0, 12, 26],
      accentColor: "#48dbd4"
    },
    {
      id: "shell",
      name: "Mineralized Shell",
      shortDesc: "Adds geometric armor plates, boosts HP & unlocks heavy Shell Tuck defense.",
      tierEnergyCost: [0, 20, 35, 50],
      unlockDnaCost: [0, 0, 14, 30],
      accentColor: "#f5b942"
    },
    {
      id: "limbs",
      name: "Segmented Limbs",
      shortDesc: "Adds articulated scuttling legs for crisp agility & lower travel drain.",
      tierEnergyCost: [0, 15, 25, 35],
      unlockDnaCost: [0, 0, 12, 26],
      accentColor: "#ff8f5c"
    },
    {
      id: "fins",
      name: "Active Fins",
      shortDesc: "Adds undulating side fins for fast swim bursts & faster Ink Cloud recovery.",
      tierEnergyCost: [0, 20, 30, 45],
      unlockDnaCost: [0, 0, 14, 28],
      accentColor: "#7bf1a8"
    }
  ];
  var TRAIT_MAP = {
    eyes: TRAIT_LIST[0],
    shell: TRAIT_LIST[1],
    limbs: TRAIT_LIST[2],
    fins: TRAIT_LIST[3]
  };
  var MUTATIONS = [
    {
      id: "metabolicExpansion",
      name: "Metabolic Expansion",
      desc: "+20 Max Energy Budget in Lab & +15 Reef Energy",
      maxLevel: 3,
      dnaCosts: [15, 30, 50]
    },
    {
      id: "inkPotency",
      name: "Ink Sac Potency",
      desc: "+25% Ink Cloud radius & longer predator confusion",
      maxLevel: 3,
      dnaCosts: [14, 28, 46]
    }
  ];
  var EPOCHS = [
    {
      index: 0,
      name: "Epoch I: Ediacaran Dawn",
      shortName: "Epoch I",
      startTimeSec: 0,
      subtitle: "Graze green microbial mats & catch small Trilobites for DNA shards.",
      dnaBonus: 0
    },
    {
      index: 1,
      name: "Epoch II: The Great Eyesight Boom",
      shortName: "Epoch II",
      startTimeSec: 25,
      subtitle: "Predator vision evolves! Stalker Trilobites now hunt on sight.",
      dnaBonus: 8
    },
    {
      index: 2,
      name: "Epoch III: Armored Arms Race",
      shortName: "Epoch III",
      startTimeSec: 55,
      subtitle: "Spiky Hallucigenia & Charger Trilobites swarm! Use Ink Cloud & Shell Tuck.",
      dnaBonus: 14
    },
    {
      index: 3,
      name: "Epoch IV: Apex Anomalocaris Reign",
      shortName: "Epoch IV",
      startTimeSec: 90,
      subtitle: "Giant segmented Anomalocaris apex predators enter the Cambrian reef!",
      dnaBonus: 20
    }
  ];
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    dnaBank: 12,
    // Start with enough DNA to try an immediate mutation or save for Tier 2
    unlockedTiers: {
      eyes: 1,
      shell: 1,
      limbs: 1,
      fins: 1
    },
    equipped: {
      eyes: 1,
      shell: 1,
      limbs: 1,
      fins: 1
    },
    mutations: {
      metabolicExpansion: 0,
      inkPotency: 0
    },
    highScore: 0,
    bestTimeSec: 0,
    bestEpochIndex: 0
  };
  function getBudgetMax(save) {
    return 100 + save.mutations.metabolicExpansion * 20;
  }
  function getBudgetUsed(plan) {
    return TRAIT_MAP.eyes.tierEnergyCost[plan.eyes] + TRAIT_MAP.shell.tierEnergyCost[plan.shell] + TRAIT_MAP.limbs.tierEnergyCost[plan.limbs] + TRAIT_MAP.fins.tierEnergyCost[plan.fins];
  }
  function computeOrganismStats(plan, save) {
    const budgetMax = getBudgetMax(save);
    const budgetUsed = getBudgetUsed(plan);
    const maxHp = 100 + plan.shell * 30;
    const maxEnergy = 100 + save.mutations.metabolicExpansion * 15;
    const armorReduction = [0, 0.14, 0.28, 0.42][plan.shell] ?? 0;
    const tuckDamageReduction = [0.35, 0.72, 0.82, 0.9][plan.shell] ?? 0.35;
    const moveSpeed = 165 + plan.limbs * 28 + plan.fins * 34;
    const turnRate = 5.5 + plan.limbs * 1.4 + plan.fins * 0.8;
    const visionZoom = [1.06, 0.96, 0.87, 0.78][plan.eyes] ?? 0.96;
    const radarRange = [260, 480, 680, 920][plan.eyes] ?? 480;
    const traitMass = plan.eyes + plan.shell + plan.limbs + plan.fins;
    const passiveDrainPerSec = 1.6 + traitMass * 0.16;
    const moveDrainPerSec = Math.max(1.2, 3.2 + plan.fins * 0.45 - plan.limbs * 0.55);
    const inkCost = 18;
    const inkCooldown = Math.max(2.6, 5.2 - plan.fins * 0.65);
    const inkRadius = 115 * (1 + save.mutations.inkPotency * 0.22);
    const inkDuration = 4.2 + save.mutations.inkPotency * 1.1;
    return {
      maxHp,
      maxEnergy,
      budgetUsed,
      budgetMax,
      armorReduction,
      tuckDamageReduction,
      moveSpeed,
      turnRate,
      visionZoom,
      radarRange,
      passiveDrainPerSec,
      moveDrainPerSec,
      inkCost,
      inkCooldown,
      inkRadius,
      inkDuration,
      hasShell: plan.shell > 0
    };
  }
  function formatTime(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  // src/creatureRenderer.ts
  function drawCreatureCanvas2D(ctx, cx, cy, params) {
    const { plan, phase, speedRatio, tucked, scale = 1 } = params;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    const wiggle = tucked ? 0 : Math.sin(phase * (5 + speedRatio * 6)) * (0.14 + speedRatio * 0.25);
    if (plan.eyes > 0 && !tucked) {
      const arcRadius = 42 + plan.eyes * 16;
      const spread = 0.42 + plan.eyes * 0.14;
      const grad = ctx.createRadialGradient(0, -14, 4, 0, -14, arcRadius);
      grad.addColorStop(0, "rgba(72, 219, 212, 0.28)");
      grad.addColorStop(1, "rgba(72, 219, 212, 0.0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.arc(0, -14, arcRadius, -Math.PI / 2 - spread, -Math.PI / 2 + spread);
      ctx.closePath();
      ctx.fill();
    }
    if (plan.limbs > 0) {
      const pairs = plan.limbs * 2;
      const legLen = tucked ? 10 : 18 + plan.limbs * 4;
      ctx.strokeStyle = "#ff9e64";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 0; i < pairs; i++) {
        const t = pairs === 1 ? 0.5 : i / (pairs - 1);
        const y = -12 + t * 34;
        const stride = tucked ? 0 : Math.sin(phase * 9 + i * 1.4) * (4 + speedRatio * 5);
        for (const side of [-1, 1]) {
          const kneeX = side * (16 + legLen * 0.55);
          const kneeY = y + stride * side * 0.6;
          const footX = side * (16 + legLen);
          const footY = y + 5 + stride * side;
          ctx.beginPath();
          ctx.moveTo(side * 12, y);
          ctx.lineTo(kneeX, kneeY);
          ctx.lineTo(footX, footY);
          ctx.stroke();
          ctx.fillStyle = "#ffe29a";
          ctx.beginPath();
          ctx.arc(kneeX, kneeY, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    if (plan.fins > 0) {
      const finPairs = plan.fins;
      const finSpan = tucked ? 12 : 24 + plan.fins * 8;
      for (let i = 0; i < finPairs; i++) {
        const y = -6 + i * 14;
        const sweep = tucked ? 0 : Math.sin(phase * 8 - i * 1.1) * (6 + speedRatio * 6);
        for (const side of [-1, 1]) {
          ctx.fillStyle = "rgba(123, 241, 168, 0.72)";
          ctx.strokeStyle = "#d4ffe4";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(side * 12, y - 6);
          ctx.lineTo(side * (14 + finSpan), y + sweep);
          ctx.lineTo(side * (10 + finSpan * 0.65), y + 11 + sweep * 0.5);
          ctx.lineTo(side * 11, y + 7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      const tailWag = tucked ? 0 : Math.sin(phase * 10) * (5 + speedRatio * 6);
      ctx.fillStyle = "rgba(72, 219, 212, 0.85)";
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(-10 - plan.fins * 3 + tailWag, 42 + plan.fins * 4);
      ctx.lineTo(tailWag * 0.5, 36 + plan.fins * 2);
      ctx.lineTo(10 + plan.fins * 3 + tailWag, 42 + plan.fins * 4);
      ctx.closePath();
      ctx.fill();
    }
    const bodyScaleX = tucked ? 1.18 : 1;
    const bodyScaleY = tucked ? 0.84 : 1;
    ctx.save();
    ctx.scale(bodyScaleX, bodyScaleY);
    ctx.fillStyle = "#1bb3b8";
    ctx.strokeStyle = "#a8fffb";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(16, -12);
    ctx.lineTo(14 + wiggle * 8, 16);
    ctx.lineTo(0 + wiggle * 10, 30);
    ctx.lineTo(-14 + wiggle * 8, 16);
    ctx.lineTo(-16, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0d5e6e";
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(8, -6);
    ctx.lineTo(6, 16);
    ctx.lineTo(0, 22);
    ctx.lineTo(-6, 16);
    ctx.lineTo(-8, -6);
    ctx.closePath();
    ctx.fill();
    if (plan.shell > 0) {
      const plates = 2 + plan.shell;
      const widthBoost = plan.shell * 3 + (tucked ? 6 : 0);
      for (let i = 0; i < plates; i++) {
        const py = -16 + i * (34 / plates);
        const pw = (17 + widthBoost) * (1 - Math.abs(i - 1) * 0.12);
        ctx.fillStyle = i % 2 === 0 ? "#f5b942" : "#d98324";
        ctx.strokeStyle = "#fff0c2";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, py - 8);
        ctx.lineTo(pw, py);
        ctx.lineTo(pw * 0.78, py + 9);
        ctx.lineTo(0, py + 5);
        ctx.lineTo(-pw * 0.78, py + 9);
        ctx.lineTo(-pw, py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    if (plan.eyes > 0) {
      const eyeR = 4.2 + plan.eyes * 1.4;
      const stalkX = 9 + plan.eyes * 2.5;
      const stalkY = -20 - plan.eyes * 1.8;
      for (const side of [-1, 1]) {
        ctx.strokeStyle = "#7ef9f3";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(side * 6, -16);
        ctx.lineTo(side * stalkX, stalkY);
        ctx.stroke();
        ctx.fillStyle = "#fff5b8";
        ctx.strokeStyle = "#123d49";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = k * Math.PI / 3;
          const ex = side * stalkX + Math.cos(a) * eyeR;
          const ey = stalkY + Math.sin(a) * eyeR;
          if (k === 0) ctx.moveTo(ex, ey);
          else ctx.lineTo(ex, ey);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#07222b";
        ctx.beginPath();
        ctx.arc(side * stalkX, stalkY - 1, eyeR * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = "#07222b";
      ctx.beginPath();
      ctx.arc(-5, -18, 2.2, 0, Math.PI * 2);
      ctx.arc(5, -18, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (tucked) {
      ctx.strokeStyle = plan.shell > 0 ? "rgba(245, 185, 66, 0.85)" : "rgba(155, 197, 202, 0.6)";
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
  function drawCreaturePhaser(g, params) {
    const { plan, phase, speedRatio, tucked, hurtFlash } = params;
    g.clear();
    const wiggle = tucked ? 0 : Math.sin(phase * (5 + speedRatio * 6)) * (0.14 + speedRatio * 0.24);
    const flashWhite = hurtFlash > 0.25;
    if (plan.eyes > 0 && !tucked) {
      const arcRadius = 52 + plan.eyes * 22;
      const spread = 0.42 + plan.eyes * 0.14;
      g.fillStyle(4774868, 0.12 + plan.eyes * 0.03);
      g.slice(0, -14, arcRadius, -Math.PI / 2 - spread, -Math.PI / 2 + spread, false);
      g.fillPath();
    }
    if (plan.limbs > 0) {
      const pairs = plan.limbs * 2;
      const legLen = tucked ? 9 : 16 + plan.limbs * 4;
      g.lineStyle(3, flashWhite ? 16777215 : 16752228, 1);
      for (let i = 0; i < pairs; i++) {
        const t = pairs === 1 ? 0.5 : i / (pairs - 1);
        const y = -11 + t * 30;
        const stride = tucked ? 0 : Math.sin(phase * 10 + i * 1.45) * (4 + speedRatio * 5);
        for (const side of [-1, 1]) {
          const kneeX = side * (14 + legLen * 0.55);
          const kneeY = y + stride * side * 0.6;
          const footX = side * (14 + legLen);
          const footY = y + 4 + stride * side;
          g.beginPath();
          g.moveTo(side * 11, y);
          g.lineTo(kneeX, kneeY);
          g.lineTo(footX, footY);
          g.strokePath();
          g.fillStyle(16769690, 1);
          g.fillCircle(kneeX, kneeY, 2.2);
        }
      }
    }
    if (plan.fins > 0) {
      const finPairs = plan.fins;
      const finSpan = tucked ? 10 : 21 + plan.fins * 7;
      for (let i = 0; i < finPairs; i++) {
        const y = -5 + i * 13;
        const sweep = tucked ? 0 : Math.sin(phase * 9 - i * 1.1) * (5 + speedRatio * 6);
        for (const side of [-1, 1]) {
          g.fillStyle(flashWhite ? 16777215 : 8122792, 0.78);
          g.lineStyle(1.4, 13959140, 0.9);
          g.beginPath();
          g.moveTo(side * 11, y - 5);
          g.lineTo(side * (13 + finSpan), y + sweep);
          g.lineTo(side * (9 + finSpan * 0.65), y + 10 + sweep * 0.5);
          g.lineTo(side * 10, y + 6);
          g.closePath();
          g.fillPath();
          g.strokePath();
        }
      }
      const tailWag = tucked ? 0 : Math.sin(phase * 11) * (5 + speedRatio * 6);
      g.fillStyle(flashWhite ? 16777215 : 4774868, 0.88);
      g.beginPath();
      g.moveTo(0, 22);
      g.lineTo(-9 - plan.fins * 2.5 + tailWag, 36 + plan.fins * 3.5);
      g.lineTo(tailWag * 0.5, 31 + plan.fins * 2);
      g.lineTo(9 + plan.fins * 2.5 + tailWag, 36 + plan.fins * 3.5);
      g.closePath();
      g.fillPath();
    }
    const sx = tucked ? 1.18 : 1;
    const sy = tucked ? 0.82 : 1;
    g.fillStyle(flashWhite ? 16777215 : 1815480, 1);
    g.lineStyle(2, 11075579, 1);
    g.beginPath();
    g.moveTo(0, -25 * sy);
    g.lineTo(14 * sx, -10 * sy);
    g.lineTo((12 + wiggle * 6) * sx, 14 * sy);
    g.lineTo(wiggle * 8 * sx, 26 * sy);
    g.lineTo((-12 + wiggle * 6) * sx, 14 * sy);
    g.lineTo(-14 * sx, -10 * sy);
    g.closePath();
    g.fillPath();
    g.strokePath();
    g.fillStyle(876142, 1);
    g.beginPath();
    g.moveTo(0, -17 * sy);
    g.lineTo(7 * sx, -5 * sy);
    g.lineTo(5 * sx, 14 * sy);
    g.lineTo(0, 19 * sy);
    g.lineTo(-5 * sx, 14 * sy);
    g.lineTo(-7 * sx, -5 * sy);
    g.closePath();
    g.fillPath();
    if (plan.shell > 0) {
      const plates = 2 + plan.shell;
      const widthBoost = plan.shell * 2.6 + (tucked ? 5 : 0);
      for (let i = 0; i < plates; i++) {
        const py = (-14 + i * (30 / plates)) * sy;
        const pw = (15 + widthBoost) * sx * (1 - Math.abs(i - 1) * 0.12);
        g.fillStyle(flashWhite ? 16777215 : i % 2 === 0 ? 16103746 : 14254884, 1);
        g.lineStyle(1.5, 16773314, 1);
        g.beginPath();
        g.moveTo(0, py - 7 * sy);
        g.lineTo(pw, py);
        g.lineTo(pw * 0.78, py + 8 * sy);
        g.lineTo(0, py + 4 * sy);
        g.lineTo(-pw * 0.78, py + 8 * sy);
        g.lineTo(-pw, py);
        g.closePath();
        g.fillPath();
        g.strokePath();
      }
    }
    if (plan.eyes > 0) {
      const eyeR = 3.8 + plan.eyes * 1.25;
      const stalkX = (8 + plan.eyes * 2.2) * sx;
      const stalkY = (-18 - plan.eyes * 1.6) * sy;
      for (const side of [-1, 1]) {
        g.lineStyle(2.2, 8321523, 1);
        g.beginPath();
        g.moveTo(side * 5 * sx, -14 * sy);
        g.lineTo(side * stalkX, stalkY);
        g.strokePath();
        g.fillStyle(16774584, 1);
        g.lineStyle(1.4, 1195337, 1);
        g.fillCircle(side * stalkX, stalkY, eyeR);
        g.strokeCircle(side * stalkX, stalkY, eyeR);
        g.fillStyle(467499, 1);
        g.fillCircle(side * stalkX, stalkY - 0.8, eyeR * 0.4);
      }
    } else {
      g.fillStyle(467499, 1);
      g.fillCircle(-4.5, -16 * sy, 2);
      g.fillCircle(4.5, -16 * sy, 2);
    }
    if (tucked) {
      g.lineStyle(3, plan.shell > 0 ? 16103746 : 10208714, 0.85);
      g.strokeCircle(0, 0, 31 + plan.shell * 2);
      g.fillStyle(plan.shell > 0 ? 16103746 : 10208714, 0.14);
      g.fillCircle(0, 0, 31 + plan.shell * 2);
    }
  }

  // src/scenes/ReefScene.ts
  var ReefScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    audio;
    save;
    stats;
    screen = "title";
    paused = false;
    endlessMode = false;
    // World visuals
    seafloor;
    causticGraphics;
    radarGraphics;
    obstacles = [];
    ambientMotes = [];
    // Player state
    playerContainer;
    playerGraphics;
    playerX = WORLD_SIZE / 2;
    playerY = WORLD_SIZE / 2;
    playerVx = 0;
    playerVy = 0;
    playerAngle = -Math.PI / 2;
    // Facing up initially
    playerPhase = 0;
    hp = 100;
    energy = 100;
    score = 0;
    dnaRun = 0;
    survivalSec = 0;
    epochIndex = 0;
    milestoneTriggered = false;
    hurtFlash = 0;
    invulnTimer = 0;
    inkCooldownTimer = 0;
    tucked = false;
    tuckKeyHeld = false;
    tuckToggled = false;
    swishCooldown = 0;
    // Entities
    enemies = [];
    pickups = [];
    inkClouds = [];
    floatNotes = [];
    spawnTimer = 0;
    pickupTimer = 0;
    hudEmitTimer = 0;
    // Input
    cursors;
    keys;
    dragActive = false;
    dragOriginX = 0;
    dragOriginY = 0;
    dragVecX = 0;
    dragVecY = 0;
    dragGraphics;
    onResizeBound;
    constructor() {
      super({ key: "ReefScene" });
    }
    configure(audio, save) {
      this.audio = audio;
      this.save = save;
      this.stats = computeOrganismStats(save.equipped, save);
    }
    syncSave(save) {
      this.save = save;
      this.stats = computeOrganismStats(save.equipped, save);
    }
    preload() {
      this.load.image("cambrian_seafloor", "assets/backgrounds/cambrian_seafloor.png");
      this.load.image("stromatolite_prop", "assets/sprites/stromatolite_prop.png");
      this.load.image("trilobite", "assets/sprites/trilobite.png");
      this.load.image("hallucigenia", "assets/sprites/hallucigenia.png");
      this.load.image("anomalocaris", "assets/sprites/anomalocaris.png");
      this.load.image("microbial_mat", "assets/sprites/microbial_mat.png");
      this.load.image("fossil_shard", "assets/sprites/fossil_shard.png");
    }
    create() {
      this.cameras.main.setBounds(0, 0, WORLD_SIZE, WORLD_SIZE);
      this.cameras.main.setBackgroundColor("#06212a");
      this.seafloor = this.add.tileSprite(WORLD_SIZE / 2, WORLD_SIZE / 2, WORLD_SIZE, WORLD_SIZE, "cambrian_seafloor").setDepth(0);
      this.causticGraphics = this.add.graphics().setDepth(1);
      this.ambientMotes = [];
      for (let i = 0; i < 65; i++) {
        this.ambientMotes.push({
          x: Math.random() * WORLD_SIZE,
          y: Math.random() * WORLD_SIZE,
          r: 2 + Math.random() * 4,
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 18,
          alpha: 0.14 + Math.random() * 0.22
        });
      }
      this.buildReefObstacles();
      this.playerContainer = this.add.container(this.playerX, this.playerY).setDepth(20);
      this.playerGraphics = this.add.graphics();
      this.playerContainer.add(this.playerGraphics);
      this.radarGraphics = this.add.graphics().setScrollFactor(0).setDepth(40);
      this.dragGraphics = this.add.graphics().setScrollFactor(0).setDepth(41);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          q: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q),
          e: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          shift: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT)
        };
        this.input.keyboard.on("keydown-Q", () => {
          if (this.screen === "playing" && !this.paused) this.triggerInkCloud();
        });
        this.input.keyboard.on("keydown-SPACE", () => {
          if (this.screen === "playing" && !this.paused) this.triggerInkCloud();
        });
        this.input.keyboard.on("keydown-E", () => {
          if (this.screen === "playing" && !this.paused) {
            this.tuckKeyHeld = true;
            this.updateTuckState();
          }
        });
        this.input.keyboard.on("keyup-E", () => {
          this.tuckKeyHeld = false;
          this.updateTuckState();
        });
        this.input.keyboard.on("keydown-SHIFT", () => {
          if (this.screen === "playing" && !this.paused) {
            this.tuckKeyHeld = true;
            this.updateTuckState();
          }
        });
        this.input.keyboard.on("keyup-SHIFT", () => {
          this.tuckKeyHeld = false;
          this.updateTuckState();
        });
      }
      this.input.on("pointerdown", (pointer) => {
        this.audio?.unlockAndStartBgm();
        if (this.screen !== "playing" || this.paused) return;
        this.dragActive = true;
        this.dragOriginX = pointer.x;
        this.dragOriginY = pointer.y;
        this.dragVecX = 0;
        this.dragVecY = 0;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.dragActive) return;
        const dx = pointer.x - this.dragOriginX;
        const dy = pointer.y - this.dragOriginY;
        const dist = Math.hypot(dx, dy);
        const maxR = 64;
        if (dist > 6) {
          const mag = Math.min(1, dist / maxR);
          this.dragVecX = dx / dist * mag;
          this.dragVecY = dy / dist * mag;
        } else {
          this.dragVecX = 0;
          this.dragVecY = 0;
        }
      });
      this.input.on("pointerup", () => {
        this.dragActive = false;
        this.dragVecX = 0;
        this.dragVecY = 0;
      });
      this.onResizeBound = () => this.applyCameraLayout();
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResizeBound);
      });
      this.cameras.main.startFollow(this.playerContainer, true, 0.12, 0.12);
      this.applyCameraLayout();
      this.seedAmbientReef();
    }
    buildReefObstacles() {
      this.obstacles.forEach((o) => o.sprite.destroy());
      this.obstacles = [];
      const count = 18;
      const center = WORLD_SIZE / 2;
      for (let i = 0; i < count; i++) {
        const angle = i / count * Math.PI * 2 + i % 3 * 0.25;
        const dist = 340 + i % 3 * 290 + i * 73 % 140;
        const x = import_phaser.default.Math.Clamp(center + Math.cos(angle) * dist, 160, WORLD_SIZE - 160);
        const y = import_phaser.default.Math.Clamp(center + Math.sin(angle) * dist, 160, WORLD_SIZE - 160);
        const scale = 0.34 + i % 4 * 0.08;
        const sprite = this.add.image(x, y, "stromatolite_prop").setScale(scale).setRotation(i * 1.1 % (Math.PI * 2)).setDepth(5);
        this.obstacles.push({
          sprite,
          x,
          y,
          radius: 105 * scale
        });
      }
    }
    clearDynamicEntities() {
      this.enemies.forEach((e) => {
        e.sprite.destroy();
        e.dizzyRing?.destroy();
      });
      this.enemies = [];
      this.pickups.forEach((p) => p.sprite.destroy());
      this.pickups = [];
      this.inkClouds.forEach((c) => c.graphics.destroy());
      this.inkClouds = [];
      this.floatNotes.forEach((f) => f.text.destroy());
      this.floatNotes = [];
    }
    seedAmbientReef() {
      this.clearDynamicEntities();
      this.playerX = WORLD_SIZE / 2;
      this.playerY = WORLD_SIZE / 2;
      this.playerContainer.setPosition(this.playerX, this.playerY);
      this.playerContainer.setVisible(this.screen === "playing");
      for (let i = 0; i < 6; i++) this.spawnEnemy("prey_trilobite", true);
      for (let i = 0; i < 3; i++) this.spawnEnemy("hallucigenia", true);
      this.spawnEnemy("anomalocaris", true);
      for (let i = 0; i < 14; i++) this.spawnPickup("mat");
      for (let i = 0; i < 5; i++) this.spawnPickup("dna");
    }
    setModeScreen(next) {
      this.screen = next;
      if (next === "title" || next === "lab") {
        this.paused = false;
        this.playerContainer.setVisible(false);
        this.radarGraphics.clear();
        this.dragGraphics.clear();
        if (this.enemies.length === 0) {
          this.seedAmbientReef();
        }
      }
    }
    startNewDive() {
      this.audio?.unlockAndStartBgm();
      this.stats = computeOrganismStats(this.save.equipped, this.save);
      this.screen = "playing";
      this.paused = false;
      this.endlessMode = false;
      this.milestoneTriggered = false;
      this.clearDynamicEntities();
      this.playerX = WORLD_SIZE / 2;
      this.playerY = WORLD_SIZE / 2;
      this.playerVx = 0;
      this.playerVy = 0;
      this.playerAngle = -Math.PI / 2;
      this.playerPhase = 0;
      this.hp = this.stats.maxHp;
      this.energy = this.stats.maxEnergy;
      this.score = 0;
      this.dnaRun = 0;
      this.survivalSec = 0;
      this.epochIndex = 0;
      this.hurtFlash = 0;
      this.invulnTimer = 1;
      this.inkCooldownTimer = 0;
      this.tucked = false;
      this.tuckKeyHeld = false;
      this.tuckToggled = false;
      this.spawnTimer = 0.6;
      this.pickupTimer = 1.2;
      this.playerContainer.setVisible(true);
      this.playerContainer.setPosition(this.playerX, this.playerY);
      this.applyCameraLayout();
      for (let i = 0; i < 18; i++) this.spawnPickup("mat");
      for (let i = 0; i < 5; i++) this.spawnPickup("dna");
      for (let i = 0; i < 5; i++) this.spawnEnemy("prey_trilobite", false);
      for (let i = 0; i < 2; i++) this.spawnEnemy("hallucigenia", false);
      const ep = EPOCHS[0];
      this.bus.emit("epochBanner", "EVOLUTIONARY EPOCH", ep.name, ep.subtitle);
      this.audio?.play("epoch", 0.65, 0.03);
      this.emitHud();
    }
    continueEndless() {
      this.endlessMode = true;
      this.screen = "playing";
      this.paused = false;
      this.hp = Math.min(this.stats.maxHp, this.hp + 35);
      this.energy = Math.min(this.stats.maxEnergy, this.energy + 40);
      this.bus.emit("epochBanner", "ENDLESS EVOLUTION", "Cambrian Apex Survival", "Predator waves intensify indefinitely!");
    }
    setPaused(p) {
      this.paused = p;
    }
    triggerInkCloud() {
      if (this.screen !== "playing" || this.paused) return;
      if (this.inkCooldownTimer > 0) return;
      if (this.energy < this.stats.inkCost) {
        this.spawnFloatText(this.playerX, this.playerY - 26, "LOW ENERGY!", "#f5b942");
        return;
      }
      this.energy = Math.max(0, this.energy - this.stats.inkCost);
      this.inkCooldownTimer = this.stats.inkCooldown;
      const g = this.add.graphics().setDepth(14);
      this.inkClouds.push({
        x: this.playerX,
        y: this.playerY,
        radius: 24,
        maxRadius: this.stats.inkRadius,
        life: this.stats.inkDuration,
        maxLife: this.stats.inkDuration,
        graphics: g
      });
      const boost = 140 + this.save.equipped.fins * 55;
      this.playerVx += Math.cos(this.playerAngle) * boost;
      this.playerVy += Math.sin(this.playerAngle) * boost;
      this.audio?.play("ink_cloud", 0.85, 0.08);
      this.spawnFloatText(this.playerX, this.playerY - 30, "INK CLOUD!", "#c57bff");
      navigator.vibrate?.(18);
    }
    toggleShellTuck(explicit) {
      if (this.screen !== "playing" || this.paused) return;
      this.tuckToggled = explicit !== void 0 ? explicit : !this.tuckToggled;
      this.updateTuckState();
    }
    updateTuckState() {
      const next = this.tuckKeyHeld || this.tuckToggled;
      if (next !== this.tucked) {
        this.tucked = next;
        if (this.tucked) {
          this.audio?.play("shell_tuck", 0.82, 0.06);
          this.spawnFloatText(
            this.playerX,
            this.playerY - 28,
            this.stats.hasShell ? "SHELL TUCK" : "CROUCH",
            "#f5b942"
          );
          navigator.vibrate?.(12);
        }
      }
    }
    applyCameraLayout() {
      if (!this.cameras?.main) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const minDim = Math.min(w, h);
      const responsiveScale = import_phaser.default.Math.Clamp(minDim / 680, 0.68, 1.15);
      const baseZoom = this.screen === "playing" && this.stats ? this.stats.visionZoom : 0.9;
      this.cameras.main.setZoom(baseZoom * responsiveScale);
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    /**
     * Deterministic simulation step (also callable via window.game.sim(seconds)).
     */
    stepSimulation(dt) {
      if (this.paused) return;
      this.updateAmbientMotes(dt);
      if (this.screen !== "playing") {
        this.playerPhase += dt;
        this.playerX = WORLD_SIZE / 2 + Math.cos(this.playerPhase * 0.22) * 260;
        this.playerY = WORLD_SIZE / 2 + Math.sin(this.playerPhase * 0.17) * 210;
        this.playerContainer.setPosition(this.playerX, this.playerY);
        this.updateEnemies(dt, true);
        this.updatePickups(dt, true);
        return;
      }
      this.survivalSec += dt;
      this.score += dt * (8 + this.epochIndex * 5);
      this.hurtFlash = Math.max(0, this.hurtFlash - dt * 3.5);
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      this.inkCooldownTimer = Math.max(0, this.inkCooldownTimer - dt);
      this.swishCooldown = Math.max(0, this.swishCooldown - dt);
      this.checkEpochThresholds();
      this.updatePlayer(dt);
      this.updateInkClouds(dt);
      this.updateSpawners(dt);
      this.updateEnemies(dt, false);
      this.updatePickups(dt, false);
      this.updateFloatNotes(dt);
      this.drawRadarAndTouchGuide();
      this.hudEmitTimer -= dt;
      if (this.hudEmitTimer <= 0) {
        this.hudEmitTimer = 0.065;
        this.emitHud();
      }
    }
    checkEpochThresholds() {
      for (let i = EPOCHS.length - 1; i >= 0; i--) {
        if (this.survivalSec >= EPOCHS[i].startTimeSec && i > this.epochIndex) {
          this.epochIndex = i;
          const ep = EPOCHS[i];
          if (ep.dnaBonus > 0) {
            this.dnaRun += ep.dnaBonus;
            this.score += ep.dnaBonus * 15;
            this.spawnFloatText(this.playerX, this.playerY - 38, `+${ep.dnaBonus} EPOCH DNA!`, "#c57bff");
          }
          this.bus.emit("epochBanner", "EVOLUTIONARY EPOCH", ep.name, ep.subtitle);
          this.audio?.play("epoch", 0.85, 0.02);
          if (i === 1) {
            this.spawnEnemy("hunter_trilobite", false);
            this.spawnEnemy("hunter_trilobite", false);
          } else if (i === 2) {
            this.spawnEnemy("hallucigenia", false);
            this.spawnEnemy("hunter_trilobite", false);
          } else if (i === 3) {
            this.spawnEnemy("anomalocaris", false);
            this.cameras.main.shake(260, 8e-3);
          }
          break;
        }
      }
      if (!this.milestoneTriggered && !this.endlessMode && this.survivalSec >= MILESTONE_TIME_SEC) {
        this.milestoneTriggered = true;
        this.dnaRun += 25;
        this.score += 500;
        this.finishRun(true);
      }
    }
    getInputVector() {
      let ix = 0;
      let iy = 0;
      if (this.cursors) {
        if (this.cursors.left.isDown || this.keys.a.isDown) ix -= 1;
        if (this.cursors.right.isDown || this.keys.d.isDown) ix += 1;
        if (this.cursors.up.isDown || this.keys.w.isDown) iy -= 1;
        if (this.cursors.down.isDown || this.keys.s.isDown) iy += 1;
      }
      if (this.dragActive && (Math.abs(this.dragVecX) > 0.05 || Math.abs(this.dragVecY) > 0.05)) {
        ix += this.dragVecX;
        iy += this.dragVecY;
      }
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          const ax = pad.axes[0] ?? 0;
          const ay = pad.axes[1] ?? 0;
          if (Math.hypot(ax, ay) > 0.2) {
            ix += ax;
            iy += ay;
          }
          if (pad.buttons[0]?.pressed) this.triggerInkCloud();
          if (pad.buttons[1]?.pressed) {
            this.tuckKeyHeld = true;
            this.updateTuckState();
          }
        }
      }
      const len = Math.hypot(ix, iy);
      if (len > 1) {
        ix /= len;
        iy /= len;
      }
      return { ix, iy };
    }
    updatePlayer(dt) {
      const { ix, iy } = this.getInputVector();
      const inputMag = Math.hypot(ix, iy);
      const exhausted = this.energy <= 0.5;
      const speedMult = this.tucked ? 0.14 : exhausted ? 0.52 : 1;
      const targetSpeed = this.stats.moveSpeed * speedMult;
      if (inputMag > 0.06) {
        const targetAngle = Math.atan2(iy, ix);
        const diff = import_phaser.default.Math.Angle.Wrap(targetAngle - this.playerAngle);
        this.playerAngle += import_phaser.default.Math.Clamp(diff, -this.stats.turnRate * dt, this.stats.turnRate * dt);
        const accel = 920;
        this.playerVx = import_phaser.default.Math.Linear(this.playerVx, ix * targetSpeed, Math.min(1, accel * dt / Math.max(1, targetSpeed)));
        this.playerVy = import_phaser.default.Math.Linear(this.playerVy, iy * targetSpeed, Math.min(1, accel * dt / Math.max(1, targetSpeed)));
        if (!this.tucked && this.save.equipped.fins > 0 && this.swishCooldown <= 0 && inputMag > 0.7) {
          this.swishCooldown = 0.65;
          this.audio?.play("fin_swish", 0.22, 0.14);
        }
      } else {
        const drag = this.tucked ? 0.82 : 0.91;
        const factor = Math.pow(drag, dt * 60);
        this.playerVx *= factor;
        this.playerVy *= factor;
      }
      this.playerX = import_phaser.default.Math.Clamp(this.playerX + this.playerVx * dt, 48, WORLD_SIZE - 48);
      this.playerY = import_phaser.default.Math.Clamp(this.playerY + this.playerVy * dt, 48, WORLD_SIZE - 48);
      const playerR = 24;
      for (const obs of this.obstacles) {
        const dx = this.playerX - obs.x;
        const dy = this.playerY - obs.y;
        const dist = Math.hypot(dx, dy);
        const minDist = playerR + obs.radius;
        if (dist < minDist && dist > 1e-3) {
          const push = minDist - dist;
          this.playerX += dx / dist * push;
          this.playerY += dy / dist * push;
        }
      }
      const speedRatio = Math.min(1, Math.hypot(this.playerVx, this.playerVy) / Math.max(1, this.stats.moveSpeed));
      const tuckDrain = this.tucked ? 2.4 : 0;
      const drain = (this.stats.passiveDrainPerSec + speedRatio * this.stats.moveDrainPerSec + tuckDrain) * dt;
      this.energy = Math.max(0, this.energy - drain);
      if (this.energy <= 0.1) {
        this.hp = Math.max(0, this.hp - 4.5 * dt);
        if (this.hp <= 0) {
          this.finishRun(false);
          return;
        }
      }
      this.playerPhase += dt * (1 + speedRatio * 1.4);
      this.playerContainer.setPosition(this.playerX, this.playerY);
      this.playerContainer.setRotation(this.playerAngle + Math.PI / 2);
      drawCreaturePhaser(this.playerGraphics, {
        plan: this.save.equipped,
        phase: this.playerPhase,
        speedRatio,
        tucked: this.tucked,
        hurtFlash: this.hurtFlash
      });
    }
    updateSpawners(dt) {
      this.pickupTimer -= dt;
      if (this.pickupTimer <= 0) {
        this.pickupTimer = 1.6;
        const matCount = this.pickups.filter((p) => p.kind === "mat").length;
        const dnaCount = this.pickups.filter((p) => p.kind === "dna").length;
        if (matCount < 22) this.spawnPickup("mat");
        if (dnaCount < 7) this.spawnPickup("dna");
      }
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const maxEnemies = 9 + this.epochIndex * 4 + (this.endlessMode ? 5 : 0);
        this.spawnTimer = Math.max(1.4, 3.6 - this.epochIndex * 0.55);
        if (this.enemies.length < maxEnemies) {
          const roll = Math.random();
          if (this.epochIndex === 0) {
            this.spawnEnemy(roll < 0.7 ? "prey_trilobite" : "hallucigenia", false);
          } else if (this.epochIndex === 1) {
            if (roll < 0.35) this.spawnEnemy("prey_trilobite", false);
            else if (roll < 0.8) this.spawnEnemy("hunter_trilobite", false);
            else this.spawnEnemy("hallucigenia", false);
          } else if (this.epochIndex === 2) {
            if (roll < 0.22) this.spawnEnemy("prey_trilobite", false);
            else if (roll < 0.62) this.spawnEnemy("hunter_trilobite", false);
            else this.spawnEnemy("hallucigenia", false);
          } else {
            const anomCount = this.enemies.filter((e) => e.kind === "anomalocaris").length;
            const maxAnom = this.endlessMode ? 4 : 2;
            if (anomCount < maxAnom && roll < 0.34) this.spawnEnemy("anomalocaris", false);
            else if (roll < 0.65) this.spawnEnemy("hunter_trilobite", false);
            else if (roll < 0.85) this.spawnEnemy("hallucigenia", false);
            else this.spawnEnemy("prey_trilobite", false);
          }
        }
      }
    }
    findSafeSpawnPos(minDistFromPlayer) {
      for (let attempt = 0; attempt < 20; attempt++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = minDistFromPlayer + Math.random() * 520;
        const x = import_phaser.default.Math.Clamp(this.playerX + Math.cos(angle) * dist, 90, WORLD_SIZE - 90);
        const y = import_phaser.default.Math.Clamp(this.playerY + Math.sin(angle) * dist, 90, WORLD_SIZE - 90);
        if (Math.hypot(x - this.playerX, y - this.playerY) >= minDistFromPlayer * 0.85) {
          return { x, y };
        }
      }
      return { x: 140, y: 140 };
    }
    spawnEnemy(kind, ambient) {
      const pos = ambient ? { x: 180 + Math.random() * (WORLD_SIZE - 360), y: 180 + Math.random() * (WORLD_SIZE - 360) } : this.findSafeSpawnPos(440);
      let key = "trilobite";
      let baseScale = 0.28;
      let radius = 24;
      let baseSpeed = 115;
      let damage = 0;
      let aggroRange = 280;
      let tint = null;
      if (kind === "prey_trilobite") {
        key = "trilobite";
        baseScale = 0.22;
        radius = 20;
        baseSpeed = 115;
        damage = 0;
        aggroRange = 220;
        tint = 8386026;
      } else if (kind === "hunter_trilobite") {
        key = "trilobite";
        baseScale = 0.34;
        radius = 30;
        baseSpeed = 152 + this.epochIndex * 8;
        damage = 18;
        aggroRange = 390;
        tint = 16751466;
      } else if (kind === "hallucigenia") {
        key = "hallucigenia";
        baseScale = 0.34;
        radius = 28;
        baseSpeed = 88;
        damage = 22;
        aggroRange = 200;
      } else if (kind === "anomalocaris") {
        key = "anomalocaris";
        baseScale = 0.44;
        radius = 44;
        baseSpeed = 192;
        damage = 32;
        aggroRange = 540;
      }
      const sprite = this.add.image(pos.x, pos.y, key).setScale(baseScale).setDepth(kind === "anomalocaris" ? 18 : 15);
      if (tint !== null) sprite.setTint(tint);
      this.enemies.push({
        kind,
        sprite,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        angle: Math.random() * Math.PI * 2,
        radius,
        baseSpeed,
        damage,
        aggroRange,
        confusedTimer: 0,
        wanderTimer: 1 + Math.random() * 2,
        wanderAngle: Math.random() * Math.PI * 2,
        phase: Math.random() * 6,
        baseScale
      });
    }
    spawnPickup(kind) {
      const x = 110 + Math.random() * (WORLD_SIZE - 220);
      const y = 110 + Math.random() * (WORLD_SIZE - 220);
      const key = kind === "mat" ? "microbial_mat" : "fossil_shard";
      const baseScale = kind === "mat" ? 0.22 : 0.2;
      const sprite = this.add.image(x, y, key).setScale(baseScale).setDepth(9);
      this.pickups.push({
        kind,
        sprite,
        x,
        y,
        radius: kind === "mat" ? 25 : 22,
        phase: Math.random() * Math.PI * 2,
        baseScale
      });
    }
    updateEnemies(dt, ambient) {
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        e.phase += dt * 6;
        e.confusedTimer = Math.max(0, e.confusedTimer - dt);
        for (const cloud of this.inkClouds) {
          if (Math.hypot(e.x - cloud.x, e.y - cloud.y) < cloud.radius + e.radius * 0.7) {
            e.confusedTimer = Math.max(e.confusedTimer, 2.2);
          }
        }
        const dx = this.playerX - e.x;
        const dy = this.playerY - e.y;
        const dist = Math.hypot(dx, dy);
        const effectiveAggro = this.tucked ? e.aggroRange * 0.32 : e.aggroRange;
        let targetAngle = e.wanderAngle;
        let speed = e.baseSpeed * 0.65;
        if (e.confusedTimer > 0) {
          targetAngle = e.angle + 3.2 * dt;
          speed = e.baseSpeed * 0.32;
          if (!e.dizzyRing) {
            e.dizzyRing = this.add.circle(e.x, e.y, e.radius + 8).setStrokeStyle(2.5, 12942335, 0.85).setDepth(19);
          }
          e.dizzyRing.setPosition(e.x, e.y);
          e.dizzyRing.setScale(0.9 + Math.sin(e.phase * 2) * 0.14);
        } else {
          if (e.dizzyRing) {
            e.dizzyRing.destroy();
            e.dizzyRing = void 0;
          }
          if (!ambient && e.kind === "prey_trilobite" && dist < effectiveAggro) {
            targetAngle = Math.atan2(-dy, -dx);
            speed = e.baseSpeed * 1.05;
          } else if (!ambient && (e.kind === "hunter_trilobite" || e.kind === "anomalocaris") && dist < effectiveAggro) {
            targetAngle = Math.atan2(dy, dx);
            speed = e.baseSpeed * (e.kind === "anomalocaris" ? 1.08 : 1);
          } else {
            e.wanderTimer -= dt;
            if (e.wanderTimer <= 0) {
              e.wanderTimer = 1.6 + Math.random() * 2.4;
              e.wanderAngle += (Math.random() - 0.5) * 2;
            }
            targetAngle = e.wanderAngle;
          }
        }
        const margin = 120;
        if (e.x < margin) targetAngle = 0;
        else if (e.x > WORLD_SIZE - margin) targetAngle = Math.PI;
        else if (e.y < margin) targetAngle = Math.PI / 2;
        else if (e.y > WORLD_SIZE - margin) targetAngle = -Math.PI / 2;
        const diff = import_phaser.default.Math.Angle.Wrap(targetAngle - e.angle);
        e.angle += import_phaser.default.Math.Clamp(diff, -3.5 * dt, 3.5 * dt);
        e.vx = Math.cos(e.angle) * speed;
        e.vy = Math.sin(e.angle) * speed;
        e.x = import_phaser.default.Math.Clamp(e.x + e.vx * dt, 50, WORLD_SIZE - 50);
        e.y = import_phaser.default.Math.Clamp(e.y + e.vy * dt, 50, WORLD_SIZE - 50);
        for (const obs of this.obstacles) {
          const odx = e.x - obs.x;
          const ody = e.y - obs.y;
          const od = Math.hypot(odx, ody);
          const minD = e.radius + obs.radius;
          if (od < minD && od > 0.01) {
            e.x += odx / od * (minD - od);
            e.y += ody / od * (minD - od);
            e.wanderAngle = Math.atan2(ody, odx);
          }
        }
        const undulate = Math.sin(e.phase) * 0.06;
        e.sprite.setPosition(e.x, e.y);
        e.sprite.setRotation(e.angle + Math.PI / 2 + undulate);
        e.sprite.setScale(e.baseScale * (1 + Math.sin(e.phase * 1.2) * 0.04), e.baseScale * (1 - Math.sin(e.phase * 1.2) * 0.04));
        if (!ambient && dist < e.radius + 22) {
          if (e.kind === "prey_trilobite") {
            this.energy = Math.min(this.stats.maxEnergy, this.energy + 24);
            this.dnaRun += 4;
            this.score += 120;
            this.audio?.play("dna_pickup", 0.8, 0.1);
            this.spawnFloatText(e.x, e.y - 16, "+4 DNA  +24 ENG", "#7bf1a8");
            e.sprite.destroy();
            e.dizzyRing?.destroy();
            this.enemies.splice(i, 1);
            continue;
          } else if (this.invulnTimer <= 0 && e.confusedTimer <= 0) {
            const reduction = this.tucked ? this.stats.tuckDamageReduction : this.stats.armorReduction;
            const finalDmg = Math.max(2, Math.round(e.damage * (1 - reduction)));
            this.hp = Math.max(0, this.hp - finalDmg);
            this.invulnTimer = 0.72;
            this.hurtFlash = 1;
            const kb = this.tucked ? 80 : 240;
            const nx = dist > 0.01 ? dx / dist : 1;
            const ny = dist > 0.01 ? dy / dist : 0;
            this.playerVx += nx * kb;
            this.playerVy += ny * kb;
            this.audio?.play(this.tucked ? "shell_tuck" : "hit", 0.85, 0.08);
            this.cameras.main.shake(this.tucked ? 90 : 180, this.tucked ? 3e-3 : 8e-3);
            this.spawnFloatText(
              this.playerX,
              this.playerY - 26,
              this.tucked ? `BLOCKED -${finalDmg}` : `-${finalDmg} HP`,
              this.tucked ? "#f5b942" : "#ff6b4a"
            );
            navigator.vibrate?.(this.tucked ? 10 : 28);
            if (this.hp <= 0) {
              this.finishRun(false);
              return;
            }
          }
        }
      }
    }
    updatePickups(dt, ambient) {
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const p = this.pickups[i];
        p.phase += dt * 3.2;
        const pulse = 1 + Math.sin(p.phase) * 0.07;
        p.sprite.setScale(p.baseScale * pulse);
        if (p.kind === "dna") {
          p.sprite.setRotation(Math.sin(p.phase * 0.7) * 0.25);
        }
        if (ambient) continue;
        const dist = Math.hypot(this.playerX - p.x, this.playerY - p.y);
        const pullRange = 54 + this.save.equipped.eyes * 10;
        if (dist < pullRange && dist > 1) {
          p.x += (this.playerX - p.x) / dist * 180 * dt;
          p.y += (this.playerY - p.y) / dist * 180 * dt;
          p.sprite.setPosition(p.x, p.y);
        }
        if (dist < p.radius + 22) {
          if (p.kind === "mat") {
            this.energy = Math.min(this.stats.maxEnergy, this.energy + 22);
            this.hp = Math.min(this.stats.maxHp, this.hp + 4);
            this.score += 35;
            this.audio?.play("graze", 0.65, 0.12);
            this.spawnFloatText(p.x, p.y - 14, "+22 ENG", "#7bf1a8");
          } else {
            this.dnaRun += 5;
            this.score += 100;
            this.audio?.play("dna_pickup", 0.8, 0.08);
            this.spawnFloatText(p.x, p.y - 14, "+5 DNA", "#c57bff");
          }
          p.sprite.destroy();
          this.pickups.splice(i, 1);
        }
      }
    }
    updateInkClouds(dt) {
      for (let i = this.inkClouds.length - 1; i >= 0; i--) {
        const c = this.inkClouds[i];
        c.life -= dt;
        if (c.life <= 0) {
          c.graphics.destroy();
          this.inkClouds.splice(i, 1);
          continue;
        }
        const progress = 1 - c.life / c.maxLife;
        c.radius = import_phaser.default.Math.Linear(c.radius, c.maxRadius, Math.min(1, dt * 6));
        const alpha = progress < 0.75 ? 0.62 : 0.62 * ((1 - progress) / 0.25);
        c.graphics.clear();
        c.graphics.fillStyle(1773358, alpha);
        c.graphics.fillCircle(c.x, c.y, c.radius);
        c.graphics.fillStyle(3808350, alpha * 0.75);
        for (let k = 0; k < 5; k++) {
          const a = progress * 1.4 + k * Math.PI * 2 / 5;
          const ox = Math.cos(a) * c.radius * 0.36;
          const oy = Math.sin(a) * c.radius * 0.36;
          c.graphics.fillCircle(c.x + ox, c.y + oy, c.radius * 0.45);
        }
        c.graphics.lineStyle(2, 12942335, alpha * 0.7);
        c.graphics.strokeCircle(c.x, c.y, c.radius * 0.92);
      }
    }
    updateAmbientMotes(dt) {
      this.causticGraphics.clear();
      const cam = this.cameras.main;
      const view = cam.worldView;
      for (const m of this.ambientMotes) {
        m.x = (m.x + m.vx * dt + WORLD_SIZE) % WORLD_SIZE;
        m.y = (m.y + m.vy * dt + WORLD_SIZE) % WORLD_SIZE;
        if (m.x < view.x - 40 || m.x > view.right + 40 || m.y < view.y - 40 || m.y > view.bottom + 40) {
          continue;
        }
        this.causticGraphics.fillStyle(10287088, m.alpha);
        this.causticGraphics.fillCircle(m.x, m.y, m.r);
      }
    }
    drawRadarAndTouchGuide() {
      this.radarGraphics.clear();
      this.dragGraphics.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      const cx = w / 2;
      const cy = h / 2;
      const cam = this.cameras.main;
      const radarRange = this.stats.radarRange;
      for (const e of this.enemies) {
        if (e.kind === "prey_trilobite") continue;
        const dist = Math.hypot(e.x - this.playerX, e.y - this.playerY);
        if (dist > radarRange || dist < 120) continue;
        const screenX = (e.x - cam.scrollX) * cam.zoom;
        const screenY = (e.y - cam.scrollY) * cam.zoom;
        const onScreen = screenX > 30 && screenX < w - 30 && screenY > 30 && screenY < h - 30;
        if (onScreen) continue;
        const ang = Math.atan2(e.y - this.playerY, e.x - this.playerX);
        const padX = w * 0.43;
        const padY = h * 0.41;
        const ix = cx + Math.cos(ang) * padX;
        const iy = cy + Math.sin(ang) * padY;
        const color = e.kind === "anomalocaris" ? 16729402 : e.kind === "hallucigenia" ? 16739286 : 16103746;
        const sz = e.kind === "anomalocaris" ? 12 : 9;
        this.radarGraphics.fillStyle(color, 0.9);
        this.radarGraphics.beginPath();
        this.radarGraphics.moveTo(ix + Math.cos(ang) * sz, iy + Math.sin(ang) * sz);
        this.radarGraphics.lineTo(ix + Math.cos(ang + 2.4) * sz, iy + Math.sin(ang + 2.4) * sz);
        this.radarGraphics.lineTo(ix + Math.cos(ang - 2.4) * sz, iy + Math.sin(ang - 2.4) * sz);
        this.radarGraphics.closePath();
        this.radarGraphics.fillPath();
      }
      if (this.dragActive) {
        this.dragGraphics.lineStyle(2, 4774868, 0.55);
        this.dragGraphics.strokeCircle(this.dragOriginX, this.dragOriginY, 44);
        this.dragGraphics.fillStyle(4774868, 0.45);
        this.dragGraphics.fillCircle(
          this.dragOriginX + this.dragVecX * 36,
          this.dragOriginY + this.dragVecY * 36,
          16
        );
      }
    }
    spawnFloatText(x, y, msg, color) {
      const text = this.add.text(x, y, msg, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#041a22",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(35);
      this.floatNotes.push({ text, vy: -42, life: 0.95 });
    }
    updateFloatNotes(dt) {
      for (let i = this.floatNotes.length - 1; i >= 0; i--) {
        const f = this.floatNotes[i];
        f.life -= dt;
        f.text.y += f.vy * dt;
        f.text.setAlpha(Math.max(0, f.life / 0.95));
        if (f.life <= 0) {
          f.text.destroy();
          this.floatNotes.splice(i, 1);
        }
      }
    }
    emitHud() {
      const ep = EPOCHS[this.epochIndex] ?? EPOCHS[0];
      this.bus.emit("hudUpdate", {
        epochName: ep.name,
        epochIndex: this.epochIndex,
        survivalSec: this.survivalSec,
        hp: this.hp,
        maxHp: this.stats.maxHp,
        energy: this.energy,
        maxEnergy: this.stats.maxEnergy,
        dnaRun: this.dnaRun,
        score: this.score,
        inkCooldownRatio: this.stats.inkCooldown > 0 ? this.inkCooldownTimer / this.stats.inkCooldown : 0,
        inkReady: this.inkCooldownTimer <= 0 && this.energy >= this.stats.inkCost,
        tucked: this.tucked,
        hasShell: this.stats.hasShell
      });
    }
    finishRun(victory) {
      this.screen = victory ? "milestone" : "gameover";
      this.paused = true;
      this.dragActive = false;
      this.radarGraphics.clear();
      this.dragGraphics.clear();
      const ep = EPOCHS[this.epochIndex] ?? EPOCHS[0];
      this.bus.emit("dnaBanked", this.dnaRun, Math.floor(this.score), this.survivalSec, this.epochIndex);
      this.bus.emit("runEnded", {
        victory,
        epochName: ep.name,
        survivalSec: this.survivalSec,
        dnaEarned: this.dnaRun,
        score: Math.floor(this.score),
        bestTimeSec: Math.max(this.save.bestTimeSec, this.survivalSec)
      });
    }
    getDebugState() {
      const ep = EPOCHS[this.epochIndex] ?? EPOCHS[0];
      return {
        screen: this.screen,
        score: Math.floor(this.score),
        lives: this.hp > 0 ? 1 : 0,
        hp: Math.round(this.hp),
        maxHp: this.stats?.maxHp ?? 100,
        energy: Math.round(this.energy),
        maxEnergy: this.stats?.maxEnergy ?? 100,
        dnaBank: this.save?.dnaBank ?? 0,
        dnaRun: this.dnaRun,
        epochIndex: this.epochIndex,
        epochName: ep.name,
        survivalSec: Number(this.survivalSec.toFixed(2)),
        tucked: this.tucked,
        player: {
          x: Math.round(this.playerX),
          y: Math.round(this.playerY),
          vx: Math.round(this.playerVx),
          vy: Math.round(this.playerVy)
        },
        enemiesCount: this.enemies.length,
        equipped: { ...this.save?.equipped ?? { eyes: 1, shell: 1, limbs: 1, fins: 1 } }
      };
    }
  };

  // src/storage.ts
  var SAVE_KEY = "cambrian_lab_save_v1";
  function clampTier(val, max = 3) {
    const n = typeof val === "number" && Number.isFinite(val) ? Math.floor(val) : 0;
    return Math.max(0, Math.min(max, n));
  }
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const r = raw;
    const unlockedRaw = r.unlockedTiers ?? {};
    const equippedRaw = r.equipped ?? {};
    const mutRaw = r.mutations ?? {};
    const unlockedTiers = {
      eyes: Math.max(1, clampTier(unlockedRaw.eyes ?? 1)),
      shell: Math.max(1, clampTier(unlockedRaw.shell ?? 1)),
      limbs: Math.max(1, clampTier(unlockedRaw.limbs ?? 1)),
      fins: Math.max(1, clampTier(unlockedRaw.fins ?? 1))
    };
    const equipped = {
      eyes: Math.min(unlockedTiers.eyes, clampTier(equippedRaw.eyes ?? 1)),
      shell: Math.min(unlockedTiers.shell, clampTier(equippedRaw.shell ?? 1)),
      limbs: Math.min(unlockedTiers.limbs, clampTier(equippedRaw.limbs ?? 1)),
      fins: Math.min(unlockedTiers.fins, clampTier(equippedRaw.fins ?? 1))
    };
    const hydrated = {
      schemaVersion: 1,
      dnaBank: Number.isFinite(r.dnaBank) ? Math.max(0, Math.floor(r.dnaBank)) : DEFAULT_SAVE.dnaBank,
      unlockedTiers,
      equipped,
      mutations: {
        metabolicExpansion: clampTier(mutRaw.metabolicExpansion ?? 0, 3),
        inkPotency: clampTier(mutRaw.inkPotency ?? 0, 3)
      },
      highScore: Number.isFinite(r.highScore) ? Math.max(0, Math.floor(r.highScore)) : 0,
      bestTimeSec: Number.isFinite(r.bestTimeSec) ? Math.max(0, r.bestTimeSec) : 0,
      bestEpochIndex: clampTier(r.bestEpochIndex ?? 0, 3)
    };
    const budgetMax = getBudgetMax(hydrated);
    if (getBudgetUsed(hydrated.equipped) > budgetMax) {
      hydrated.equipped = { eyes: 1, shell: 1, limbs: 1, fins: 1 };
    }
    return hydrated;
  }
  async function loadProgression() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    return hydrateSave(raw);
  }
  async function persistProgression(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindAutoSave(getSave) {
    return registerAutoSave(() => getSave(), { intervalMs: 12e3, key: SAVE_KEY });
  }

  // src/ui.ts
  var UIController = class extends eventemitter3_default {
    titleOverlay = document.getElementById("title-overlay");
    labOverlay = document.getElementById("lab-overlay");
    hudOverlay = document.getElementById("hud-overlay");
    summaryOverlay = document.getElementById("summary-overlay");
    epochBanner = document.getElementById("epoch-banner");
    titleRecords = document.getElementById("title-records");
    labDnaPill = document.getElementById("lab-dna-pill");
    labBudgetPill = document.getElementById("lab-budget-pill");
    labBudgetLabel = document.getElementById("lab-budget-label");
    labBudgetBar = document.getElementById("lab-budget-bar");
    labTraitsGrid = document.getElementById("lab-traits-grid");
    labMutationsRow = document.getElementById("lab-mutations-row");
    previewCanvas = document.getElementById("lab-preview-canvas");
    previewCtx = this.previewCanvas.getContext("2d");
    statHp = document.getElementById("stat-hp");
    statArmor = document.getElementById("stat-armor");
    statSpeed = document.getElementById("stat-speed");
    statVision = document.getElementById("stat-vision");
    statTuck = document.getElementById("stat-tuck");
    statDrain = document.getElementById("stat-drain");
    hudEpochName = document.getElementById("hud-epoch-name");
    hudTimer = document.getElementById("hud-timer");
    hudHpFill = document.getElementById("hud-hp-fill");
    hudHpVal = document.getElementById("hud-hp-val");
    hudEngFill = document.getElementById("hud-eng-fill");
    hudEngVal = document.getElementById("hud-eng-val");
    hudDna = document.getElementById("hud-dna");
    hudScore = document.getElementById("hud-score");
    hudHint = document.getElementById("hud-hint");
    btnInk = document.getElementById("btn-ink");
    abInkMeta = document.getElementById("ab-ink-meta");
    abInkCd = document.getElementById("ab-ink-cd");
    btnTuck = document.getElementById("btn-tuck");
    abTuckMeta = document.getElementById("ab-tuck-meta");
    btnLabMute = document.getElementById("btn-lab-mute");
    btnHudMute = document.getElementById("btn-hud-mute");
    bannerKicker = document.getElementById("epoch-banner-kicker");
    bannerTitle = document.getElementById("epoch-banner-title");
    bannerSub = document.getElementById("epoch-banner-sub");
    bannerTimer = null;
    sumTag = document.getElementById("summary-tag");
    sumTitle = document.getElementById("summary-title");
    sumSub = document.getElementById("summary-sub");
    sumEpoch = document.getElementById("sum-epoch");
    sumTime = document.getElementById("sum-time");
    sumDna = document.getElementById("sum-dna");
    sumScore = document.getElementById("sum-score");
    btnSumContinue = document.getElementById("btn-sum-continue");
    save;
    screen = "title";
    previewRaf = null;
    previewPhase = 0;
    isCoarse = false;
    constructor(initialSave) {
      super();
      this.save = initialSave;
      this.isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.bindEvents();
      this.updateDeviceHints();
      this.renderTitleRecords();
    }
    bindEvents() {
      document.getElementById("btn-enter-lab")?.addEventListener("click", () => {
        this.emit("playClick");
        this.emit("enterLab");
      });
      document.getElementById("btn-quick-dive")?.addEventListener("click", () => {
        this.emit("playClick");
        this.emit("startDive");
      });
      document.getElementById("btn-launch-dive")?.addEventListener("click", () => {
        this.emit("playClick");
        this.emit("startDive");
      });
      document.getElementById("btn-hud-lab")?.addEventListener("click", () => {
        this.emit("playClick");
        this.emit("returnToLab");
      });
      document.getElementById("btn-sum-lab")?.addEventListener("click", () => {
        this.emit("playClick");
        this.emit("returnToLab");
      });
      document.getElementById("btn-sum-retry")?.addEventListener("click", () => {
        this.emit("playClick");
        this.emit("startDive");
      });
      document.getElementById("btn-sum-continue")?.addEventListener("click", () => {
        this.emit("playClick");
        this.emit("continueEndless");
      });
      const onMute = () => this.emit("toggleMute");
      this.btnLabMute.addEventListener("click", onMute);
      this.btnHudMute.addEventListener("click", onMute);
      this.btnInk.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this.emit("triggerInk");
      });
      this.btnTuck.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this.emit("toggleTuck");
      });
      window.addEventListener("touchstart", () => {
        if (!this.isCoarse) {
          this.isCoarse = true;
          this.updateDeviceHints();
        }
      }, { passive: true, once: true });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          if (this.screen === "title") {
            this.emit("playClick");
            this.emit("enterLab");
          } else if (this.screen === "lab") {
            this.emit("playClick");
            this.emit("startDive");
          }
        }
      });
    }
    updateDeviceHints() {
      if (this.isCoarse) {
        this.hudHint.textContent = "Drag Reef: Swim \u2022 Tap Buttons: Ink Cloud & Shell Tuck";
        this.abInkMeta.textContent = "Tap \u2022 18 ENG";
        this.abTuckMeta.textContent = "Tap Toggle";
      } else {
        this.hudHint.textContent = "WASD / Arrows: Swim \u2022 Q / Space: Ink Cloud \u2022 E / Shift: Shell Tuck";
        this.abInkMeta.textContent = "[Q / Space] 18 ENG";
        this.abTuckMeta.textContent = "[E / Shift] Hold/Tap";
      }
    }
    setMuted(muted) {
      const label = muted ? "SFX OFF" : "SFX ON";
      this.btnLabMute.textContent = label;
      this.btnHudMute.textContent = label;
    }
    updateSave(save) {
      this.save = save;
      this.renderTitleRecords();
      if (this.screen === "lab") {
        this.renderLab();
      }
    }
    setScreen(screen) {
      this.screen = screen;
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.labOverlay.classList.toggle("hidden", screen !== "lab");
      this.hudOverlay.classList.toggle("hidden", screen !== "playing");
      this.summaryOverlay.classList.toggle("hidden", screen !== "gameover" && screen !== "milestone");
      if (screen === "title") {
        this.renderTitleRecords();
      }
      if (screen === "lab") {
        this.renderLab();
        this.startPreviewLoop();
      } else {
        this.stopPreviewLoop();
      }
    }
    renderTitleRecords() {
      if (this.save.bestTimeSec > 0 || this.save.highScore > 0) {
        const epochName = EPOCHS[this.save.bestEpochIndex]?.shortName ?? "Epoch I";
        this.titleRecords.innerHTML = `
        <span>Best Survival: <strong>${formatTime(this.save.bestTimeSec)}</strong> (${epochName})</span>
        <span>High Score: <strong>${this.save.highScore}</strong></span>
        <span>DNA Bank: <strong>${this.save.dnaBank}</strong></span>
      `;
      } else {
        this.titleRecords.innerHTML = `<span>DNA Bank: <strong>${this.save.dnaBank}</strong> &bull; Ready to Evolve</span>`;
      }
    }
    renderLab() {
      const budgetMax = getBudgetMax(this.save);
      const budgetUsed = getBudgetUsed(this.save.equipped);
      const stats = computeOrganismStats(this.save.equipped, this.save);
      this.labDnaPill.textContent = `DNA: ${this.save.dnaBank}`;
      this.labBudgetPill.textContent = `Budget: ${budgetUsed} / ${budgetMax} E`;
      this.labBudgetPill.classList.toggle("over", budgetUsed > budgetMax);
      this.labBudgetLabel.textContent = `${budgetUsed} / ${budgetMax} E`;
      const pct = Math.min(100, budgetUsed / Math.max(1, budgetMax) * 100);
      this.labBudgetBar.style.width = `${pct}%`;
      this.labBudgetBar.style.background = budgetUsed > budgetMax ? "#ff6b4a" : pct > 85 ? "#f5b942" : "#7bf1a8";
      this.statHp.textContent = `${stats.maxHp}`;
      this.statArmor.textContent = `${Math.round(stats.armorReduction * 100)}%`;
      this.statSpeed.textContent = `${Math.round(stats.moveSpeed)}`;
      this.statVision.textContent = `${(1 / stats.visionZoom).toFixed(2)}x`;
      this.statTuck.textContent = `${Math.round(stats.tuckDamageReduction * 100)}%`;
      this.statDrain.textContent = stats.moveDrainPerSec < 2.3 ? "Low" : stats.moveDrainPerSec < 3.4 ? "Balanced" : "High";
      this.labTraitsGrid.innerHTML = "";
      for (const def of TRAIT_LIST) {
        const id = def.id;
        const eq = this.save.equipped[id];
        const unlocked = this.save.unlockedTiers[id];
        const curCost = def.tierEnergyCost[eq];
        const nextEqCost = eq < unlocked ? def.tierEnergyCost[eq + 1] - curCost : 0;
        const canInc = eq < unlocked && budgetUsed + nextEqCost <= budgetMax;
        const canDec = eq > 0;
        const nextUnlockTier = unlocked + 1;
        const unlockCost = nextUnlockTier <= 3 ? def.unlockDnaCost[nextUnlockTier] : 0;
        const canUnlock = nextUnlockTier <= 3 && this.save.dnaBank >= unlockCost;
        const card = document.createElement("div");
        card.className = `trait-card${eq > 0 ? " active" : ""}`;
        card.innerHTML = `
        <div class="trait-top">
          <span class="trait-name" style="color:${def.accentColor}">${def.name}</span>
          <span class="trait-cost">${curCost} E</span>
        </div>
        <div class="trait-desc">${def.shortDesc}</div>
        <div class="trait-controls">
          <div class="tier-stepper">
            <button class="btn-step" data-act="dec" data-trait="${id}" ${canDec ? "" : "disabled"}>-</button>
            <span class="tier-badge">T${eq} / T${unlocked}</span>
            <button class="btn-step" data-act="inc" data-trait="${id}" ${canInc ? "" : "disabled"}>+</button>
          </div>
          ${nextUnlockTier <= 3 ? `<button class="btn-unlock" data-act="unlock" data-trait="${id}" ${canUnlock ? "" : "disabled"}>Unlock T${nextUnlockTier} (${unlockCost} DNA)</button>` : `<span class="tier-badge" style="color:#7bf1a8">MAXED</span>`}
        </div>
      `;
        this.labTraitsGrid.appendChild(card);
      }
      this.labTraitsGrid.querySelectorAll("button[data-trait]").forEach((el) => {
        el.addEventListener("click", () => {
          const btn = el;
          const trait = btn.dataset.trait;
          const act = btn.dataset.act;
          if (act === "inc") this.adjustTrait(trait, 1);
          else if (act === "dec") this.adjustTrait(trait, -1);
          else if (act === "unlock") this.unlockTrait(trait);
        });
      });
      this.labMutationsRow.innerHTML = "";
      for (const mut of MUTATIONS) {
        const lvl = this.save.mutations[mut.id];
        const maxed = lvl >= mut.maxLevel;
        const cost = maxed ? 0 : mut.dnaCosts[lvl];
        const canBuy = !maxed && this.save.dnaBank >= cost;
        const mCard = document.createElement("div");
        mCard.className = "mutation-card";
        mCard.innerHTML = `
        <div class="mutation-info">
          <strong>${mut.name} (Lv ${lvl}/${mut.maxLevel})</strong>
          <span>${mut.desc}</span>
        </div>
        ${maxed ? `<span class="tier-badge" style="color:#7bf1a8">MAX</span>` : `<button class="btn-unlock" data-mut="${mut.id}" ${canBuy ? "" : "disabled"}>Evolve (${cost} DNA)</button>`}
      `;
        this.labMutationsRow.appendChild(mCard);
      }
      this.labMutationsRow.querySelectorAll("button[data-mut]").forEach((el) => {
        el.addEventListener("click", () => {
          const mutId = el.dataset.mut;
          this.buyMutation(mutId);
        });
      });
    }
    adjustTrait(id, delta) {
      const next = this.save.equipped[id] + delta;
      if (next < 0 || next > this.save.unlockedTiers[id]) return;
      const candidate = { ...this.save.equipped, [id]: next };
      if (getBudgetUsed(candidate) > getBudgetMax(this.save)) return;
      this.save.equipped = candidate;
      this.emit("playClick");
      this.emit("saveChanged", this.save);
      this.renderLab();
    }
    unlockTrait(id) {
      const unlocked = this.save.unlockedTiers[id];
      if (unlocked >= 3) return;
      const nextTier = unlocked + 1;
      const cost = TRAIT_MAP[id].unlockDnaCost[nextTier];
      if (this.save.dnaBank < cost) return;
      this.save.dnaBank -= cost;
      this.save.unlockedTiers[id] = nextTier;
      const candidate = { ...this.save.equipped, [id]: nextTier };
      if (getBudgetUsed(candidate) <= getBudgetMax(this.save)) {
        this.save.equipped = candidate;
      }
      this.emit("playEvolve");
      this.emit("saveChanged", this.save);
      this.renderLab();
    }
    buyMutation(id) {
      const mut = MUTATIONS.find((m) => m.id === id);
      if (!mut) return;
      const lvl = this.save.mutations[id];
      if (lvl >= mut.maxLevel) return;
      const cost = mut.dnaCosts[lvl];
      if (this.save.dnaBank < cost) return;
      this.save.dnaBank -= cost;
      this.save.mutations[id] = lvl + 1;
      this.emit("playEvolve");
      this.emit("saveChanged", this.save);
      this.renderLab();
    }
    startPreviewLoop() {
      if (this.previewRaf !== null) return;
      let last = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, (now - last) / 1e3);
        last = now;
        this.previewPhase += dt;
        this.drawPreview();
        this.previewRaf = requestAnimationFrame(tick);
      };
      this.previewRaf = requestAnimationFrame(tick);
    }
    stopPreviewLoop() {
      if (this.previewRaf !== null) {
        cancelAnimationFrame(this.previewRaf);
        this.previewRaf = null;
      }
    }
    drawPreview() {
      const ctx = this.previewCtx;
      const w = this.previewCanvas.width;
      const h = this.previewCanvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(72, 219, 212, 0.14)";
      ctx.lineWidth = 1;
      for (const r of [36, 62, 86]) {
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawCreatureCanvas2D(ctx, w / 2, h / 2 + 4, {
        plan: this.save.equipped,
        phase: this.previewPhase,
        speedRatio: 0.55,
        tucked: false,
        hurtFlash: 0,
        scale: 1.55
      });
    }
    updateHud(snap) {
      this.hudEpochName.textContent = snap.epochName;
      this.hudTimer.textContent = formatTime(snap.survivalSec);
      const hpPct = Math.max(0, Math.min(100, snap.hp / Math.max(1, snap.maxHp) * 100));
      this.hudHpFill.style.width = `${hpPct}%`;
      this.hudHpFill.style.background = hpPct > 45 ? "#ff6b4a" : "#ff3b30";
      this.hudHpVal.textContent = `${Math.ceil(snap.hp)}/${snap.maxHp}`;
      const engPct = Math.max(0, Math.min(100, snap.energy / Math.max(1, snap.maxEnergy) * 100));
      this.hudEngFill.style.width = `${engPct}%`;
      this.hudEngFill.style.background = engPct > 30 ? "#7bf1a8" : "#f5b942";
      this.hudEngVal.textContent = `${Math.ceil(snap.energy)}/${snap.maxEnergy}`;
      this.hudDna.textContent = `DNA: +${snap.dnaRun}`;
      this.hudScore.textContent = `SCORE: ${Math.floor(snap.score)}`;
      const readyPct = Math.round((1 - Math.max(0, Math.min(1, snap.inkCooldownRatio))) * 100);
      this.abInkCd.style.width = `${readyPct}%`;
      this.abInkCd.style.background = snap.inkReady ? "#c57bff" : "#6c5a8a";
      this.btnInk.style.opacity = snap.inkReady ? "1" : "0.68";
      this.btnTuck.classList.toggle("active", snap.tucked);
      if (!this.isCoarse) {
        this.abTuckMeta.textContent = snap.tucked ? "TUCKED! [Release]" : snap.hasShell ? "[E / Shift] Armor Tuck" : "[E / Shift] Flat Crouch";
      } else {
        this.abTuckMeta.textContent = snap.tucked ? "TUCKED (Tap)" : snap.hasShell ? "Tap Armor Tuck" : "Tap Crouch";
      }
    }
    showEpochBanner(kicker, title, subtitle) {
      this.bannerKicker.textContent = kicker;
      this.bannerTitle.textContent = title;
      this.bannerSub.textContent = subtitle;
      this.epochBanner.classList.add("visible");
      if (this.bannerTimer !== null) {
        window.clearTimeout(this.bannerTimer);
      }
      this.bannerTimer = window.setTimeout(() => {
        this.epochBanner.classList.remove("visible");
      }, 3600);
    }
    showSummary(summary) {
      this.sumTag.textContent = summary.victory ? "CAMBRIAN MILESTONE REACHED" : "SPECIMEN EXTINCT";
      this.sumTitle.textContent = summary.victory ? "Apex Survivor!" : "Dive Complete";
      this.sumSub.textContent = summary.victory ? "You survived the entire Cambrian Explosion arms race! Continue endless or refine your body plan." : "Your collected DNA shards are banked. Adapt your body plan in the Lab and dive again!";
      this.sumEpoch.textContent = summary.epochName;
      this.sumTime.textContent = formatTime(summary.survivalSec);
      this.sumDna.textContent = `+${summary.dnaEarned}`;
      this.sumScore.textContent = `${Math.floor(summary.score)}`;
      this.btnSumContinue.classList.toggle("hidden", !summary.victory);
      this.setScreen(summary.victory ? "milestone" : "gameover");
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
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new GameAudio();
    void audio.preload();
    let save = await loadProgression();
    const ui = new UIController(save);
    ui.setMuted(audio.isMuted());
    const reefScene = new ReefScene();
    reefScene.configure(audio, save);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#06212a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [reefScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    bindAutoSave(() => save);
    const openLab = () => {
      audio.unlockAndStartBgm();
      reefScene.syncSave(save);
      reefScene.setModeScreen("lab");
      ui.updateSave(save);
      ui.setScreen("lab");
    };
    const startDive = () => {
      audio.unlockAndStartBgm();
      reefScene.syncSave(save);
      ui.setScreen("playing");
      reefScene.startNewDive();
    };
    ui.on("enterLab", openLab);
    ui.on("startDive", startDive);
    ui.on("returnToLab", () => {
      if (reefScene.screen === "playing" && reefScene.dnaRun > 0) {
        save.dnaBank += reefScene.dnaRun;
        save.highScore = Math.max(save.highScore, Math.floor(reefScene.score));
        save.bestTimeSec = Math.max(save.bestTimeSec, reefScene.survivalSec);
        save.bestEpochIndex = Math.max(save.bestEpochIndex, reefScene.epochIndex);
        reefScene.dnaRun = 0;
        void persistProgression(save);
      }
      openLab();
    });
    ui.on("continueEndless", () => {
      ui.setScreen("playing");
      reefScene.continueEndless();
    });
    ui.on("toggleMute", () => {
      const muted = audio.toggleMute();
      ui.setMuted(muted);
    });
    ui.on("triggerInk", () => reefScene.triggerInkCloud());
    ui.on("toggleTuck", (active) => reefScene.toggleShellTuck(active));
    ui.on("playClick", () => audio.play("ui_click", 0.65, 0.08));
    ui.on("playEvolve", () => audio.play("evolve", 0.78, 0.04));
    ui.on("saveChanged", (nextSave) => {
      save = nextSave;
      reefScene.syncSave(save);
      void persistProgression(save);
    });
    reefScene.bus.on("hudUpdate", (snap) => ui.updateHud(snap));
    reefScene.bus.on("epochBanner", (kicker, title, sub) => ui.showEpochBanner(kicker, title, sub));
    reefScene.bus.on("dnaBanked", (amount, score, survivalSec, epochIndex) => {
      save.dnaBank += amount;
      save.highScore = Math.max(save.highScore, score);
      save.bestTimeSec = Math.max(save.bestTimeSec, survivalSec);
      save.bestEpochIndex = Math.max(save.bestEpochIndex, epochIndex);
      ui.updateSave(save);
      void persistProgression(save);
    });
    reefScene.bus.on("runEnded", (summary) => ui.showSummary(summary));
    window.game = {
      get state() {
        return reefScene.getDebugState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          reefScene.stepSimulation(dt);
        }
      },
      pause() {
        reefScene.setPaused(true);
      },
      resume() {
        reefScene.setPaused(false);
      },
      openLab,
      startDive
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUVjQ2ZTdS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmVlZlNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi9zcmMvY3JlYXR1cmVSZW5kZXJlci50cyIsICIuLi9zcmMvc3RvcmFnZS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgUmVlZlNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUmVlZlNjZW5lJztcbmltcG9ydCB7IGJpbmRBdXRvU2F2ZSwgbG9hZFByb2dyZXNzaW9uLCBwZXJzaXN0UHJvZ3Jlc3Npb24gfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIG9mZmxpbmUgQ2hha3JhIFBldGNoIGZvbnQgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMvSFVEXG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgY2xlYW5seVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGxldCBzYXZlOiBTYXZlRGF0YSA9IGF3YWl0IGxvYWRQcm9ncmVzc2lvbigpO1xuICBjb25zdCB1aSA9IG5ldyBVSUNvbnRyb2xsZXIoc2F2ZSk7XG4gIHVpLnNldE11dGVkKGF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgY29uc3QgcmVlZlNjZW5lID0gbmV3IFJlZWZTY2VuZSgpO1xuICByZWVmU2NlbmUuY29uZmlndXJlKGF1ZGlvLCBzYXZlKTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjIxMmEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgIH0sXG4gICAgc2NlbmU6IFtyZWVmU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gQXV0by1zYXZlIGxpZmVjeWNsZVxuICBiaW5kQXV0b1NhdmUoKCkgPT4gc2F2ZSk7XG5cbiAgLy8gV2lyZSBVSSAtPiBTY2VuZSAmIEF1ZGlvXG4gIGNvbnN0IG9wZW5MYWIgPSAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICByZWVmU2NlbmUuc3luY1NhdmUoc2F2ZSk7XG4gICAgcmVlZlNjZW5lLnNldE1vZGVTY3JlZW4oJ2xhYicpO1xuICAgIHVpLnVwZGF0ZVNhdmUoc2F2ZSk7XG4gICAgdWkuc2V0U2NyZWVuKCdsYWInKTtcbiAgfTtcblxuICBjb25zdCBzdGFydERpdmUgPSAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICByZWVmU2NlbmUuc3luY1NhdmUoc2F2ZSk7XG4gICAgdWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgcmVlZlNjZW5lLnN0YXJ0TmV3RGl2ZSgpO1xuICB9O1xuXG4gIHVpLm9uKCdlbnRlckxhYicsIG9wZW5MYWIpO1xuICB1aS5vbignc3RhcnREaXZlJywgc3RhcnREaXZlKTtcbiAgdWkub24oJ3JldHVyblRvTGFiJywgKCkgPT4ge1xuICAgIC8vIEJhbmsgYW55IEROQSBlYXJuZWQgbWlkLXJ1biBpZiByZXR1cm5pbmcgZnJvbSBwYXVzZS9IVURcbiAgICBpZiAocmVlZlNjZW5lLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHJlZWZTY2VuZS5kbmFSdW4gPiAwKSB7XG4gICAgICBzYXZlLmRuYUJhbmsgKz0gcmVlZlNjZW5lLmRuYVJ1bjtcbiAgICAgIHNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgoc2F2ZS5oaWdoU2NvcmUsIE1hdGguZmxvb3IocmVlZlNjZW5lLnNjb3JlKSk7XG4gICAgICBzYXZlLmJlc3RUaW1lU2VjID0gTWF0aC5tYXgoc2F2ZS5iZXN0VGltZVNlYywgcmVlZlNjZW5lLnN1cnZpdmFsU2VjKTtcbiAgICAgIHNhdmUuYmVzdEVwb2NoSW5kZXggPSBNYXRoLm1heChzYXZlLmJlc3RFcG9jaEluZGV4LCByZWVmU2NlbmUuZXBvY2hJbmRleCk7XG4gICAgICByZWVmU2NlbmUuZG5hUnVuID0gMDtcbiAgICAgIHZvaWQgcGVyc2lzdFByb2dyZXNzaW9uKHNhdmUpO1xuICAgIH1cbiAgICBvcGVuTGFiKCk7XG4gIH0pO1xuICB1aS5vbignY29udGludWVFbmRsZXNzJywgKCkgPT4ge1xuICAgIHVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHJlZWZTY2VuZS5jb250aW51ZUVuZGxlc3MoKTtcbiAgfSk7XG4gIHVpLm9uKCd0b2dnbGVNdXRlJywgKCkgPT4ge1xuICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHVpLnNldE11dGVkKG11dGVkKTtcbiAgfSk7XG4gIHVpLm9uKCd0cmlnZ2VySW5rJywgKCkgPT4gcmVlZlNjZW5lLnRyaWdnZXJJbmtDbG91ZCgpKTtcbiAgdWkub24oJ3RvZ2dsZVR1Y2snLCAoYWN0aXZlKSA9PiByZWVmU2NlbmUudG9nZ2xlU2hlbGxUdWNrKGFjdGl2ZSkpO1xuICB1aS5vbigncGxheUNsaWNrJywgKCkgPT4gYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjY1LCAwLjA4KSk7XG4gIHVpLm9uKCdwbGF5RXZvbHZlJywgKCkgPT4gYXVkaW8ucGxheSgnZXZvbHZlJywgMC43OCwgMC4wNCkpO1xuICB1aS5vbignc2F2ZUNoYW5nZWQnLCAobmV4dFNhdmUpID0+IHtcbiAgICBzYXZlID0gbmV4dFNhdmU7XG4gICAgcmVlZlNjZW5lLnN5bmNTYXZlKHNhdmUpO1xuICAgIHZvaWQgcGVyc2lzdFByb2dyZXNzaW9uKHNhdmUpO1xuICB9KTtcblxuICAvLyBXaXJlIFNjZW5lIC0+IFVJICYgU3RvcmFnZVxuICByZWVmU2NlbmUuYnVzLm9uKCdodWRVcGRhdGUnLCAoc25hcCkgPT4gdWkudXBkYXRlSHVkKHNuYXApKTtcbiAgcmVlZlNjZW5lLmJ1cy5vbignZXBvY2hCYW5uZXInLCAoa2lja2VyLCB0aXRsZSwgc3ViKSA9PiB1aS5zaG93RXBvY2hCYW5uZXIoa2lja2VyLCB0aXRsZSwgc3ViKSk7XG4gIHJlZWZTY2VuZS5idXMub24oJ2RuYUJhbmtlZCcsIChhbW91bnQsIHNjb3JlLCBzdXJ2aXZhbFNlYywgZXBvY2hJbmRleCkgPT4ge1xuICAgIHNhdmUuZG5hQmFuayArPSBhbW91bnQ7XG4gICAgc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heChzYXZlLmhpZ2hTY29yZSwgc2NvcmUpO1xuICAgIHNhdmUuYmVzdFRpbWVTZWMgPSBNYXRoLm1heChzYXZlLmJlc3RUaW1lU2VjLCBzdXJ2aXZhbFNlYyk7XG4gICAgc2F2ZS5iZXN0RXBvY2hJbmRleCA9IE1hdGgubWF4KHNhdmUuYmVzdEVwb2NoSW5kZXgsIGVwb2NoSW5kZXgpO1xuICAgIHVpLnVwZGF0ZVNhdmUoc2F2ZSk7XG4gICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3Npb24oc2F2ZSk7XG4gIH0pO1xuICByZWVmU2NlbmUuYnVzLm9uKCdydW5FbmRlZCcsIChzdW1tYXJ5KSA9PiB1aS5zaG93U3VtbWFyeShzdW1tYXJ5KSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyBwbGF5dGVzdGluZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gcmVlZlNjZW5lLmdldERlYnVnU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgcmVlZlNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgcmVlZlNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHJlZWZTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgb3BlbkxhYixcbiAgICBzdGFydERpdmUsXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICd1aV9jbGljaydcbiAgfCAnZXZvbHZlJ1xuICB8ICdncmF6ZSdcbiAgfCAnZG5hX3BpY2t1cCdcbiAgfCAnaW5rX2Nsb3VkJ1xuICB8ICdzaGVsbF90dWNrJ1xuICB8ICdmaW5fc3dpc2gnXG4gIHwgJ2hpdCdcbiAgfCAnZXBvY2gnO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbV9yZWVmOiAnYXNzZXRzL2F1ZGlvL2NhbWJyaWFuX3JlZWZfYmdtLm1wMycsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLFxuICBldm9sdmU6ICdhc3NldHMvYXVkaW8vc2Z4X2V2b2x2ZS53YXYnLFxuICBncmF6ZTogJ2Fzc2V0cy9hdWRpby9zZnhfZ3JhemUud2F2JyxcbiAgZG5hX3BpY2t1cDogJ2Fzc2V0cy9hdWRpby9zZnhfZG5hX3BpY2t1cC53YXYnLFxuICBpbmtfY2xvdWQ6ICdhc3NldHMvYXVkaW8vc2Z4X2lua19jbG91ZC53YXYnLFxuICBzaGVsbF90dWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9zaGVsbF90dWNrLndhdicsXG4gIGZpbl9zd2lzaDogJ2Fzc2V0cy9hdWRpby9zZnhfZmluX3N3aXNoLndhdicsXG4gIGhpdDogJ2Fzc2V0cy9hdWRpby9zZnhfaGl0LndhdicsXG4gIGVwb2NoOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcG9jaC53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjYW1icmlhbl9sYWJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZChUUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGlmIGhlYWRsZXNzIG9yIG9mZmxpbmUgYXVkaW8gZGVjb2RlIGZhaWxzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtX3JlZWYnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNzUsIGppdHRlciA9IDAuMDgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgeyB2b2x1bWUsIGppdHRlciB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICAgIHRoaXMubWdyLnNldE11dGVkKG5leHQpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBjb21wdXRlT3JnYW5pc21TdGF0cyxcbiAgRVBPQ0hTLFxuICBNSUxFU1RPTkVfVElNRV9TRUMsXG4gIFdPUkxEX1NJWkUsXG59IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBkcmF3Q3JlYXR1cmVQaGFzZXIgfSBmcm9tICcuLi9jcmVhdHVyZVJlbmRlcmVyJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIEJvZHlQbGFuQ29uZmlnLFxuICBHYW1lU2NyZWVuLFxuICBIdWRTbmFwc2hvdCxcbiAgT3JnYW5pc21TdGF0cyxcbiAgUnVuU3VtbWFyeSxcbiAgU2F2ZURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcblxudHlwZSBFbmVteUtpbmQgPSAncHJleV90cmlsb2JpdGUnIHwgJ2h1bnRlcl90cmlsb2JpdGUnIHwgJ2hhbGx1Y2lnZW5pYScgfCAnYW5vbWFsb2NhcmlzJztcblxuaW50ZXJmYWNlIEVuZW15RW50aXR5IHtcbiAga2luZDogRW5lbXlLaW5kO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBiYXNlU3BlZWQ6IG51bWJlcjtcbiAgZGFtYWdlOiBudW1iZXI7XG4gIGFnZ3JvUmFuZ2U6IG51bWJlcjtcbiAgY29uZnVzZWRUaW1lcjogbnVtYmVyO1xuICB3YW5kZXJUaW1lcjogbnVtYmVyO1xuICB3YW5kZXJBbmdsZTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgZGl6enlSaW5nPzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbn1cblxuaW50ZXJmYWNlIFBpY2t1cEVudGl0eSB7XG4gIGtpbmQ6ICdtYXQnIHwgJ2RuYSc7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGJhc2VTY2FsZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgSW5rQ2xvdWRab25lIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGdyYXBoaWNzOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG59XG5cbmludGVyZmFjZSBPYnN0YWNsZVJvY2sge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdOb3RlIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSZWVmU2NlbmVFdmVudHMge1xuICBodWRVcGRhdGU6IChzbmFwOiBIdWRTbmFwc2hvdCkgPT4gdm9pZDtcbiAgZXBvY2hCYW5uZXI6IChraWNrZXI6IHN0cmluZywgdGl0bGU6IHN0cmluZywgc3VidGl0bGU6IHN0cmluZykgPT4gdm9pZDtcbiAgcnVuRW5kZWQ6IChzdW1tYXJ5OiBSdW5TdW1tYXJ5KSA9PiB2b2lkO1xuICBkbmFCYW5rZWQ6IChhbW91bnQ6IG51bWJlciwgc2NvcmU6IG51bWJlciwgc3Vydml2YWxTZWM6IG51bWJlciwgZXBvY2hJbmRleDogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgUmVlZlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGJ1cyA9IG5ldyBFdmVudEVtaXR0ZXI8UmVlZlNjZW5lRXZlbnRzPigpO1xuXG4gIHByaXZhdGUgYXVkaW8hOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgc2F2ZSE6IFNhdmVEYXRhO1xuICBwcml2YXRlIHN0YXRzITogT3JnYW5pc21TdGF0cztcblxuICBwdWJsaWMgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBlbmRsZXNzTW9kZSA9IGZhbHNlO1xuXG4gIC8vIFdvcmxkIHZpc3VhbHNcbiAgcHJpdmF0ZSBzZWFmbG9vciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGNhdXN0aWNHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByYWRhckdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9ic3RhY2xlczogT2JzdGFjbGVSb2NrW10gPSBbXTtcbiAgcHJpdmF0ZSBhbWJpZW50TW90ZXM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgdng6IG51bWJlcjsgdnk6IG51bWJlcjsgYWxwaGE6IG51bWJlciB9W10gPSBbXTtcblxuICAvLyBQbGF5ZXIgc3RhdGVcbiAgcHJpdmF0ZSBwbGF5ZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBsYXllckdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwdWJsaWMgcGxheWVyWCA9IFdPUkxEX1NJWkUgLyAyO1xuICBwdWJsaWMgcGxheWVyWSA9IFdPUkxEX1NJWkUgLyAyO1xuICBwdWJsaWMgcGxheWVyVnggPSAwO1xuICBwdWJsaWMgcGxheWVyVnkgPSAwO1xuICBwcml2YXRlIHBsYXllckFuZ2xlID0gLU1hdGguUEkgLyAyOyAvLyBGYWNpbmcgdXAgaW5pdGlhbGx5XG4gIHByaXZhdGUgcGxheWVyUGhhc2UgPSAwO1xuICBwdWJsaWMgaHAgPSAxMDA7XG4gIHB1YmxpYyBlbmVyZ3kgPSAxMDA7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBkbmFSdW4gPSAwO1xuICBwdWJsaWMgc3Vydml2YWxTZWMgPSAwO1xuICBwdWJsaWMgZXBvY2hJbmRleCA9IDA7XG4gIHByaXZhdGUgbWlsZXN0b25lVHJpZ2dlcmVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBodXJ0Rmxhc2ggPSAwO1xuICBwcml2YXRlIGludnVsblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBpbmtDb29sZG93blRpbWVyID0gMDtcbiAgcHVibGljIHR1Y2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIHR1Y2tLZXlIZWxkID0gZmFsc2U7XG4gIHByaXZhdGUgdHVja1RvZ2dsZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzd2lzaENvb2xkb3duID0gMDtcblxuICAvLyBFbnRpdGllc1xuICBwcml2YXRlIGVuZW1pZXM6IEVuZW15RW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBwaWNrdXBzOiBQaWNrdXBFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGlua0Nsb3VkczogSW5rQ2xvdWRab25lW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdE5vdGVzOiBGbG9hdGluZ05vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHBpY2t1cFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBodWRFbWl0VGltZXIgPSAwO1xuXG4gIC8vIElucHV0XG4gIHByaXZhdGUgY3Vyc29ycyE6IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleXMhOiB7XG4gICAgdzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBxOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc2hpZnQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgZHJhZ0FjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdPcmlnaW5YID0gMDtcbiAgcHJpdmF0ZSBkcmFnT3JpZ2luWSA9IDA7XG4gIHByaXZhdGUgZHJhZ1ZlY1ggPSAwO1xuICBwcml2YXRlIGRyYWdWZWNZID0gMDtcbiAgcHJpdmF0ZSBkcmFnR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kITogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1JlZWZTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlKGF1ZGlvOiBHYW1lQXVkaW8sIHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuc2F2ZSA9IHNhdmU7XG4gICAgdGhpcy5zdGF0cyA9IGNvbXB1dGVPcmdhbmlzbVN0YXRzKHNhdmUuZXF1aXBwZWQsIHNhdmUpO1xuICB9XG5cbiAgcHVibGljIHN5bmNTYXZlKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlID0gc2F2ZTtcbiAgICB0aGlzLnN0YXRzID0gY29tcHV0ZU9yZ2FuaXNtU3RhdHMoc2F2ZS5lcXVpcHBlZCwgc2F2ZSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhbWJyaWFuX3NlYWZsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jYW1icmlhbl9zZWFmbG9vci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0cm9tYXRvbGl0ZV9wcm9wJywgJ2Fzc2V0cy9zcHJpdGVzL3N0cm9tYXRvbGl0ZV9wcm9wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJpbG9iaXRlJywgJ2Fzc2V0cy9zcHJpdGVzL3RyaWxvYml0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hhbGx1Y2lnZW5pYScsICdhc3NldHMvc3ByaXRlcy9oYWxsdWNpZ2VuaWEucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhbm9tYWxvY2FyaXMnLCAnYXNzZXRzL3Nwcml0ZXMvYW5vbWFsb2NhcmlzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWljcm9iaWFsX21hdCcsICdhc3NldHMvc3ByaXRlcy9taWNyb2JpYWxfbWF0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZm9zc2lsX3NoYXJkJywgJ2Fzc2V0cy9zcHJpdGVzL2Zvc3NpbF9zaGFyZC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIDAsIFdPUkxEX1NJWkUsIFdPUkxEX1NJWkUpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzA2MjEyYScpO1xuXG4gICAgLy8gU2VhbWxlc3Mgc2VhZmxvb3IgVGlsZVNwcml0ZVxuICAgIHRoaXMuc2VhZmxvb3IgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoV09STERfU0laRSAvIDIsIFdPUkxEX1NJWkUgLyAyLCBXT1JMRF9TSVpFLCBXT1JMRF9TSVpFLCAnY2FtYnJpYW5fc2VhZmxvb3InKVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIGdlb21ldHJpYyB3YXRlciBjYXVzdGljcyArIGZsb2F0aW5nIHBsYW5rdG9uIG1vdGVzXG4gICAgdGhpcy5jYXVzdGljR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuYW1iaWVudE1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NTsgaSsrKSB7XG4gICAgICB0aGlzLmFtYmllbnRNb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIFdPUkxEX1NJWkUsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiBXT1JMRF9TSVpFLFxuICAgICAgICByOiAyICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4LFxuICAgICAgICBhbHBoYTogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjIyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3Ryb21hdG9saXRlIGNvcmFsIG9ic3RhY2xlcyBzY2F0dGVyZWQgYWNyb3NzIHRoZSByZWVmXG4gICAgdGhpcy5idWlsZFJlZWZPYnN0YWNsZXMoKTtcblxuICAgIC8vIFBsYXllciBvcmdhbmlzbSBjb250YWluZXJcbiAgICB0aGlzLnBsYXllckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMucGxheWVyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucGxheWVyQ29udGFpbmVyLmFkZCh0aGlzLnBsYXllckdyYXBoaWNzKTtcblxuICAgIC8vIFNjcmVlbi1zcGFjZSByYWRhciAmIHRvdWNoIGRyYWcgaW5kaWNhdG9yXG4gICAgdGhpcy5yYWRhckdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoNDApO1xuICAgIHRoaXMuZHJhZ0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoNDEpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2V0dXBcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleXMgPSB7XG4gICAgICAgIHc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgYTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBzOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIGQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgcTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlEpLFxuICAgICAgICBlOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRSksXG4gICAgICAgIHNwYWNlOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgICBzaGlmdDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNISUZUKSxcbiAgICAgIH07XG5cbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tUScsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB0aGlzLnRyaWdnZXJJbmtDbG91ZCgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHRoaXMudHJpZ2dlcklua0Nsb3VkKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tRScsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAgICAgdGhpcy50dWNrS2V5SGVsZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy51cGRhdGVUdWNrU3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXl1cC1FJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnR1Y2tLZXlIZWxkID0gZmFsc2U7XG4gICAgICAgIHRoaXMudXBkYXRlVHVja1N0YXRlKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tU0hJRlQnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgICAgIHRoaXMudHVja0tleUhlbGQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMudXBkYXRlVHVja1N0YXRlKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5dXAtU0hJRlQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMudHVja0tleUhlbGQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy51cGRhdGVUdWNrU3RhdGUoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFRvdWNoIC8gcG9pbnRlciBkcmFnLWFueXdoZXJlIHN0ZWVyaW5nXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5kcmFnQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ09yaWdpblggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdPcmlnaW5ZID0gcG9pbnRlci55O1xuICAgICAgdGhpcy5kcmFnVmVjWCA9IDA7XG4gICAgICB0aGlzLmRyYWdWZWNZID0gMDtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdBY3RpdmUpIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5kcmFnT3JpZ2luWDtcbiAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy5kcmFnT3JpZ2luWTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBjb25zdCBtYXhSID0gNjQ7XG4gICAgICBpZiAoZGlzdCA+IDYpIHtcbiAgICAgICAgY29uc3QgbWFnID0gTWF0aC5taW4oMSwgZGlzdCAvIG1heFIpO1xuICAgICAgICB0aGlzLmRyYWdWZWNYID0gKGR4IC8gZGlzdCkgKiBtYWc7XG4gICAgICAgIHRoaXMuZHJhZ1ZlY1kgPSAoZHkgLyBkaXN0KSAqIG1hZztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZHJhZ1ZlY1ggPSAwO1xuICAgICAgICB0aGlzLmRyYWdWZWNZID0gMDtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ1ZlY1ggPSAwO1xuICAgICAgdGhpcy5kcmFnVmVjWSA9IDA7XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGNhbWVyYSBsYXlvdXRcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB0aGlzLmFwcGx5Q2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc3RhcnRGb2xsb3codGhpcy5wbGF5ZXJDb250YWluZXIsIHRydWUsIDAuMTIsIDAuMTIpO1xuICAgIHRoaXMuYXBwbHlDYW1lcmFMYXlvdXQoKTtcblxuICAgIC8vIFBvcHVsYXRlIGxpdmUgYW1iaWVudCBkZW1vIHJlZWYgaW1tZWRpYXRlbHkgZm9yIFRpdGxlIC8gTGFiIGJhY2tkcm9wXG4gICAgdGhpcy5zZWVkQW1iaWVudFJlZWYoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRSZWVmT2JzdGFjbGVzKCk6IHZvaWQge1xuICAgIHRoaXMub2JzdGFjbGVzLmZvckVhY2goKG8pID0+IG8uc3ByaXRlLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5vYnN0YWNsZXMgPSBbXTtcblxuICAgIGNvbnN0IGNvdW50ID0gMTg7XG4gICAgY29uc3QgY2VudGVyID0gV09STERfU0laRSAvIDI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAvLyBEZXRlcm1pbmlzdGljIHBsZWFzYW50IHJpbmcgKyBzY2F0dGVyIGxheW91dCBrZWVwaW5nIHNwYXduIGNlbnRlciBjbGVhclxuICAgICAgY29uc3QgYW5nbGUgPSAoaSAvIGNvdW50KSAqIE1hdGguUEkgKiAyICsgKGkgJSAzKSAqIDAuMjU7XG4gICAgICBjb25zdCBkaXN0ID0gMzQwICsgKGkgJSAzKSAqIDI5MCArICgoaSAqIDczKSAlIDE0MCk7XG4gICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguQ2xhbXAoY2VudGVyICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdCwgMTYwLCBXT1JMRF9TSVpFIC0gMTYwKTtcbiAgICAgIGNvbnN0IHkgPSBQaGFzZXIuTWF0aC5DbGFtcChjZW50ZXIgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LCAxNjAsIFdPUkxEX1NJWkUgLSAxNjApO1xuICAgICAgY29uc3Qgc2NhbGUgPSAwLjM0ICsgKGkgJSA0KSAqIDAuMDg7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ3N0cm9tYXRvbGl0ZV9wcm9wJylcbiAgICAgICAgLnNldFNjYWxlKHNjYWxlKVxuICAgICAgICAuc2V0Um90YXRpb24oKGkgKiAxLjEpICUgKE1hdGguUEkgKiAyKSlcbiAgICAgICAgLnNldERlcHRoKDUpO1xuICAgICAgLy8gU29mdCBzaGFkb3cgYmVuZWF0aCByZWVmIG1vdW5kXG4gICAgICB0aGlzLm9ic3RhY2xlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICByYWRpdXM6IDEwNSAqIHNjYWxlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckR5bmFtaWNFbnRpdGllcygpOiB2b2lkIHtcbiAgICB0aGlzLmVuZW1pZXMuZm9yRWFjaCgoZSkgPT4ge1xuICAgICAgZS5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgZS5kaXp6eVJpbmc/LmRlc3Ryb3koKTtcbiAgICB9KTtcbiAgICB0aGlzLmVuZW1pZXMgPSBbXTtcblxuICAgIHRoaXMucGlja3Vwcy5mb3JFYWNoKChwKSA9PiBwLnNwcml0ZS5kZXN0cm95KCkpO1xuICAgIHRoaXMucGlja3VwcyA9IFtdO1xuXG4gICAgdGhpcy5pbmtDbG91ZHMuZm9yRWFjaCgoYykgPT4gYy5ncmFwaGljcy5kZXN0cm95KCkpO1xuICAgIHRoaXMuaW5rQ2xvdWRzID0gW107XG5cbiAgICB0aGlzLmZsb2F0Tm90ZXMuZm9yRWFjaCgoZikgPT4gZi50ZXh0LmRlc3Ryb3koKSk7XG4gICAgdGhpcy5mbG9hdE5vdGVzID0gW107XG4gIH1cblxuICBwcml2YXRlIHNlZWRBbWJpZW50UmVlZigpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyRHluYW1pY0VudGl0aWVzKCk7XG4gICAgdGhpcy5wbGF5ZXJYID0gV09STERfU0laRSAvIDI7XG4gICAgdGhpcy5wbGF5ZXJZID0gV09STERfU0laRSAvIDI7XG4gICAgdGhpcy5wbGF5ZXJDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkpO1xuICAgIHRoaXMucGxheWVyQ29udGFpbmVyLnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykgdGhpcy5zcGF3bkVuZW15KCdwcmV5X3RyaWxvYml0ZScsIHRydWUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB0aGlzLnNwYXduRW5lbXkoJ2hhbGx1Y2lnZW5pYScsIHRydWUpO1xuICAgIHRoaXMuc3Bhd25FbmVteSgnYW5vbWFsb2NhcmlzJywgdHJ1ZSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB0aGlzLnNwYXduUGlja3VwKCdtYXQnKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykgdGhpcy5zcGF3blBpY2t1cCgnZG5hJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kZVNjcmVlbihuZXh0OiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBuZXh0O1xuICAgIGlmIChuZXh0ID09PSAndGl0bGUnIHx8IG5leHQgPT09ICdsYWInKSB7XG4gICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5wbGF5ZXJDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnJhZGFyR3JhcGhpY3MuY2xlYXIoKTtcbiAgICAgIHRoaXMuZHJhZ0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgICBpZiAodGhpcy5lbmVtaWVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLnNlZWRBbWJpZW50UmVlZigpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0RpdmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnN0YXRzID0gY29tcHV0ZU9yZ2FuaXNtU3RhdHModGhpcy5zYXZlLmVxdWlwcGVkLCB0aGlzLnNhdmUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IGZhbHNlO1xuICAgIHRoaXMubWlsZXN0b25lVHJpZ2dlcmVkID0gZmFsc2U7XG5cbiAgICB0aGlzLmNsZWFyRHluYW1pY0VudGl0aWVzKCk7XG5cbiAgICB0aGlzLnBsYXllclggPSBXT1JMRF9TSVpFIC8gMjtcbiAgICB0aGlzLnBsYXllclkgPSBXT1JMRF9TSVpFIC8gMjtcbiAgICB0aGlzLnBsYXllclZ4ID0gMDtcbiAgICB0aGlzLnBsYXllclZ5ID0gMDtcbiAgICB0aGlzLnBsYXllckFuZ2xlID0gLU1hdGguUEkgLyAyO1xuICAgIHRoaXMucGxheWVyUGhhc2UgPSAwO1xuICAgIHRoaXMuaHAgPSB0aGlzLnN0YXRzLm1heEhwO1xuICAgIHRoaXMuZW5lcmd5ID0gdGhpcy5zdGF0cy5tYXhFbmVyZ3k7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5kbmFSdW4gPSAwO1xuICAgIHRoaXMuc3Vydml2YWxTZWMgPSAwO1xuICAgIHRoaXMuZXBvY2hJbmRleCA9IDA7XG4gICAgdGhpcy5odXJ0Rmxhc2ggPSAwO1xuICAgIHRoaXMuaW52dWxuVGltZXIgPSAxLjA7XG4gICAgdGhpcy5pbmtDb29sZG93blRpbWVyID0gMDtcbiAgICB0aGlzLnR1Y2tlZCA9IGZhbHNlO1xuICAgIHRoaXMudHVja0tleUhlbGQgPSBmYWxzZTtcbiAgICB0aGlzLnR1Y2tUb2dnbGVkID0gZmFsc2U7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMC42O1xuICAgIHRoaXMucGlja3VwVGltZXIgPSAxLjI7XG5cbiAgICB0aGlzLnBsYXllckNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucGxheWVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZKTtcbiAgICB0aGlzLmFwcGx5Q2FtZXJhTGF5b3V0KCk7XG5cbiAgICAvLyBJbml0aWFsIHJlZWYgcG9wdWxhdGlvbiBmb3IgRXBvY2ggSTogRWRpYWNhcmFuIERhd25cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHRoaXMuc3Bhd25QaWNrdXAoJ21hdCcpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB0aGlzLnNwYXduUGlja3VwKCdkbmEnKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykgdGhpcy5zcGF3bkVuZW15KCdwcmV5X3RyaWxvYml0ZScsIGZhbHNlKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykgdGhpcy5zcGF3bkVuZW15KCdoYWxsdWNpZ2VuaWEnLCBmYWxzZSk7XG5cbiAgICBjb25zdCBlcCA9IEVQT0NIU1swXTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdlcG9jaEJhbm5lcicsICdFVk9MVVRJT05BUlkgRVBPQ0gnLCBlcC5uYW1lLCBlcC5zdWJ0aXRsZSk7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnZXBvY2gnLCAwLjY1LCAwLjAzKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBjb250aW51ZUVuZGxlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IHRydWU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmhwID0gTWF0aC5taW4odGhpcy5zdGF0cy5tYXhIcCwgdGhpcy5ocCArIDM1KTtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMuc3RhdHMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIDQwKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdlcG9jaEJhbm5lcicsICdFTkRMRVNTIEVWT0xVVElPTicsICdDYW1icmlhbiBBcGV4IFN1cnZpdmFsJywgJ1ByZWRhdG9yIHdhdmVzIGludGVuc2lmeSBpbmRlZmluaXRlbHkhJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlcklua0Nsb3VkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuaW5rQ29vbGRvd25UaW1lciA+IDApIHJldHVybjtcbiAgICBpZiAodGhpcy5lbmVyZ3kgPCB0aGlzLnN0YXRzLmlua0Nvc3QpIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSAyNiwgJ0xPVyBFTkVSR1khJywgJyNmNWI5NDInKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gdGhpcy5zdGF0cy5pbmtDb3N0KTtcbiAgICB0aGlzLmlua0Nvb2xkb3duVGltZXIgPSB0aGlzLnN0YXRzLmlua0Nvb2xkb3duO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMuaW5rQ2xvdWRzLnB1c2goe1xuICAgICAgeDogdGhpcy5wbGF5ZXJYLFxuICAgICAgeTogdGhpcy5wbGF5ZXJZLFxuICAgICAgcmFkaXVzOiAyNCxcbiAgICAgIG1heFJhZGl1czogdGhpcy5zdGF0cy5pbmtSYWRpdXMsXG4gICAgICBsaWZlOiB0aGlzLnN0YXRzLmlua0R1cmF0aW9uLFxuICAgICAgbWF4TGlmZTogdGhpcy5zdGF0cy5pbmtEdXJhdGlvbixcbiAgICAgIGdyYXBoaWNzOiBnLFxuICAgIH0pO1xuXG4gICAgLy8gU21hbGwgZm9yd2FyZCBlc2NhcGUgYnVyc3Qgd2hlbiBBY3RpdmUgRmlucyBhcmUgZXF1aXBwZWRcbiAgICBjb25zdCBib29zdCA9IDE0MCArIHRoaXMuc2F2ZS5lcXVpcHBlZC5maW5zICogNTU7XG4gICAgdGhpcy5wbGF5ZXJWeCArPSBNYXRoLmNvcyh0aGlzLnBsYXllckFuZ2xlKSAqIGJvb3N0O1xuICAgIHRoaXMucGxheWVyVnkgKz0gTWF0aC5zaW4odGhpcy5wbGF5ZXJBbmdsZSkgKiBib29zdDtcblxuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2lua19jbG91ZCcsIDAuODUsIDAuMDgpO1xuICAgIHRoaXMuc3Bhd25GbG9hdFRleHQodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSAzMCwgJ0lOSyBDTE9VRCEnLCAnI2M1N2JmZicpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVNoZWxsVHVjayhleHBsaWNpdD86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMudHVja1RvZ2dsZWQgPSBleHBsaWNpdCAhPT0gdW5kZWZpbmVkID8gZXhwbGljaXQgOiAhdGhpcy50dWNrVG9nZ2xlZDtcbiAgICB0aGlzLnVwZGF0ZVR1Y2tTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdWNrU3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMudHVja0tleUhlbGQgfHwgdGhpcy50dWNrVG9nZ2xlZDtcbiAgICBpZiAobmV4dCAhPT0gdGhpcy50dWNrZWQpIHtcbiAgICAgIHRoaXMudHVja2VkID0gbmV4dDtcbiAgICAgIGlmICh0aGlzLnR1Y2tlZCkge1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzaGVsbF90dWNrJywgMC44MiwgMC4wNik7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQoXG4gICAgICAgICAgdGhpcy5wbGF5ZXJYLFxuICAgICAgICAgIHRoaXMucGxheWVyWSAtIDI4LFxuICAgICAgICAgIHRoaXMuc3RhdHMuaGFzU2hlbGwgPyAnU0hFTEwgVFVDSycgOiAnQ1JPVUNIJyxcbiAgICAgICAgICAnI2Y1Yjk0MidcbiAgICAgICAgKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUNhbWVyYUxheW91dCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FtZXJhcz8ubWFpbikgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih3LCBoKTtcbiAgICBjb25zdCByZXNwb25zaXZlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gLyA2ODAsIDAuNjgsIDEuMTUpO1xuICAgIGNvbnN0IGJhc2Vab29tID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnN0YXRzID8gdGhpcy5zdGF0cy52aXNpb25ab29tIDogMC45O1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20oYmFzZVpvb20gKiByZXNwb25zaXZlU2NhbGUpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBEZXRlcm1pbmlzdGljIHNpbXVsYXRpb24gc3RlcCAoYWxzbyBjYWxsYWJsZSB2aWEgd2luZG93LmdhbWUuc2ltKHNlY29uZHMpKS5cbiAgICovXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICB0aGlzLnVwZGF0ZUFtYmllbnRNb3RlcyhkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgLy8gR2VudGxlIGNhbWVyYSBkcmlmdCBvbiBUaXRsZSAvIExhYiBiYWNrZHJvcFxuICAgICAgdGhpcy5wbGF5ZXJQaGFzZSArPSBkdDtcbiAgICAgIHRoaXMucGxheWVyWCA9IFdPUkxEX1NJWkUgLyAyICsgTWF0aC5jb3ModGhpcy5wbGF5ZXJQaGFzZSAqIDAuMjIpICogMjYwO1xuICAgICAgdGhpcy5wbGF5ZXJZID0gV09STERfU0laRSAvIDIgKyBNYXRoLnNpbih0aGlzLnBsYXllclBoYXNlICogMC4xNykgKiAyMTA7XG4gICAgICB0aGlzLnBsYXllckNvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSk7XG4gICAgICB0aGlzLnVwZGF0ZUVuZW1pZXMoZHQsIHRydWUpO1xuICAgICAgdGhpcy51cGRhdGVQaWNrdXBzKGR0LCB0cnVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnN1cnZpdmFsU2VjICs9IGR0O1xuICAgIHRoaXMuc2NvcmUgKz0gZHQgKiAoOCArIHRoaXMuZXBvY2hJbmRleCAqIDUpO1xuICAgIHRoaXMuaHVydEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5odXJ0Rmxhc2ggLSBkdCAqIDMuNSk7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaW52dWxuVGltZXIgLSBkdCk7XG4gICAgdGhpcy5pbmtDb29sZG93blRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5pbmtDb29sZG93blRpbWVyIC0gZHQpO1xuICAgIHRoaXMuc3dpc2hDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuc3dpc2hDb29sZG93biAtIGR0KTtcblxuICAgIC8vIEVwb2NoIHByb2dyZXNzaW9uXG4gICAgdGhpcy5jaGVja0Vwb2NoVGhyZXNob2xkcygpO1xuXG4gICAgLy8gUGxheWVyIG1vdmVtZW50ICYgZW5lcmd5IGVjb25vbXlcbiAgICB0aGlzLnVwZGF0ZVBsYXllcihkdCk7XG5cbiAgICAvLyBJbmsgY2xvdWRzXG4gICAgdGhpcy51cGRhdGVJbmtDbG91ZHMoZHQpO1xuXG4gICAgLy8gRW5lbWllcyAmIHNwYXduaW5nXG4gICAgdGhpcy51cGRhdGVTcGF3bmVycyhkdCk7XG4gICAgdGhpcy51cGRhdGVFbmVtaWVzKGR0LCBmYWxzZSk7XG5cbiAgICAvLyBQaWNrdXBzXG4gICAgdGhpcy51cGRhdGVQaWNrdXBzKGR0LCBmYWxzZSk7XG5cbiAgICAvLyBGbG9hdGluZyBub3Rlc1xuICAgIHRoaXMudXBkYXRlRmxvYXROb3RlcyhkdCk7XG5cbiAgICAvLyBQcmVkYXRvciB3YXJuaW5nIHJhZGFyIChib29zdGVkIGJ5IENvbXBvdW5kIEV5ZXMhKVxuICAgIHRoaXMuZHJhd1JhZGFyQW5kVG91Y2hHdWlkZSgpO1xuXG4gICAgLy8gRW1pdCBIVUQgYXQgfjE1IEh6XG4gICAgdGhpcy5odWRFbWl0VGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuaHVkRW1pdFRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuaHVkRW1pdFRpbWVyID0gMC4wNjU7XG4gICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrRXBvY2hUaHJlc2hvbGRzKCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSBFUE9DSFMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGlmICh0aGlzLnN1cnZpdmFsU2VjID49IEVQT0NIU1tpXS5zdGFydFRpbWVTZWMgJiYgaSA+IHRoaXMuZXBvY2hJbmRleCkge1xuICAgICAgICB0aGlzLmVwb2NoSW5kZXggPSBpO1xuICAgICAgICBjb25zdCBlcCA9IEVQT0NIU1tpXTtcbiAgICAgICAgaWYgKGVwLmRuYUJvbnVzID4gMCkge1xuICAgICAgICAgIHRoaXMuZG5hUnVuICs9IGVwLmRuYUJvbnVzO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gZXAuZG5hQm9udXMgKiAxNTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRUZXh0KHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZIC0gMzgsIGArJHtlcC5kbmFCb251c30gRVBPQ0ggRE5BIWAsICcjYzU3YmZmJyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5idXMuZW1pdCgnZXBvY2hCYW5uZXInLCAnRVZPTFVUSU9OQVJZIEVQT0NIJywgZXAubmFtZSwgZXAuc3VidGl0bGUpO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdlcG9jaCcsIDAuODUsIDAuMDIpO1xuXG4gICAgICAgIC8vIEltbWVkaWF0ZSBzaWduYXR1cmUgd2F2ZSBzcGF3blxuICAgICAgICBpZiAoaSA9PT0gMSkge1xuICAgICAgICAgIHRoaXMuc3Bhd25FbmVteSgnaHVudGVyX3RyaWxvYml0ZScsIGZhbHNlKTtcbiAgICAgICAgICB0aGlzLnNwYXduRW5lbXkoJ2h1bnRlcl90cmlsb2JpdGUnLCBmYWxzZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoaSA9PT0gMikge1xuICAgICAgICAgIHRoaXMuc3Bhd25FbmVteSgnaGFsbHVjaWdlbmlhJywgZmFsc2UpO1xuICAgICAgICAgIHRoaXMuc3Bhd25FbmVteSgnaHVudGVyX3RyaWxvYml0ZScsIGZhbHNlKTtcbiAgICAgICAgfSBlbHNlIGlmIChpID09PSAzKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkVuZW15KCdhbm9tYWxvY2FyaXMnLCBmYWxzZSk7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAwOCk7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLm1pbGVzdG9uZVRyaWdnZXJlZCAmJiAhdGhpcy5lbmRsZXNzTW9kZSAmJiB0aGlzLnN1cnZpdmFsU2VjID49IE1JTEVTVE9ORV9USU1FX1NFQykge1xuICAgICAgdGhpcy5taWxlc3RvbmVUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgdGhpcy5kbmFSdW4gKz0gMjU7XG4gICAgICB0aGlzLnNjb3JlICs9IDUwMDtcbiAgICAgIHRoaXMuZmluaXNoUnVuKHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0SW5wdXRWZWN0b3IoKTogeyBpeDogbnVtYmVyOyBpeTogbnVtYmVyIH0ge1xuICAgIGxldCBpeCA9IDA7XG4gICAgbGV0IGl5ID0gMDtcblxuICAgIGlmICh0aGlzLmN1cnNvcnMpIHtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLmEuaXNEb3duKSBpeCAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLmQuaXNEb3duKSBpeCArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzLncuaXNEb3duKSBpeSAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMucy5pc0Rvd24pIGl5ICs9IDE7XG4gICAgfVxuXG4gICAgLy8gVG91Y2ggZHJhZyB2ZWN0b3JcbiAgICBpZiAodGhpcy5kcmFnQWN0aXZlICYmIChNYXRoLmFicyh0aGlzLmRyYWdWZWNYKSA+IDAuMDUgfHwgTWF0aC5hYnModGhpcy5kcmFnVmVjWSkgPiAwLjA1KSkge1xuICAgICAgaXggKz0gdGhpcy5kcmFnVmVjWDtcbiAgICAgIGl5ICs9IHRoaXMuZHJhZ1ZlY1k7XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKHBhZHMpIHtcbiAgICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBheCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICAgIGNvbnN0IGF5ID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QoYXgsIGF5KSA+IDAuMikge1xuICAgICAgICAgIGl4ICs9IGF4O1xuICAgICAgICAgIGl5ICs9IGF5O1xuICAgICAgICB9XG4gICAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkgdGhpcy50cmlnZ2VySW5rQ2xvdWQoKTtcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKSB7XG4gICAgICAgICAgdGhpcy50dWNrS2V5SGVsZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy51cGRhdGVUdWNrU3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoaXgsIGl5KTtcbiAgICBpZiAobGVuID4gMSkge1xuICAgICAgaXggLz0gbGVuO1xuICAgICAgaXkgLz0gbGVuO1xuICAgIH1cbiAgICByZXR1cm4geyBpeCwgaXkgfTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGxheWVyKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB7IGl4LCBpeSB9ID0gdGhpcy5nZXRJbnB1dFZlY3RvcigpO1xuICAgIGNvbnN0IGlucHV0TWFnID0gTWF0aC5oeXBvdChpeCwgaXkpO1xuICAgIGNvbnN0IGV4aGF1c3RlZCA9IHRoaXMuZW5lcmd5IDw9IDAuNTtcbiAgICBjb25zdCBzcGVlZE11bHQgPSB0aGlzLnR1Y2tlZCA/IDAuMTQgOiBleGhhdXN0ZWQgPyAwLjUyIDogMS4wO1xuICAgIGNvbnN0IHRhcmdldFNwZWVkID0gdGhpcy5zdGF0cy5tb3ZlU3BlZWQgKiBzcGVlZE11bHQ7XG5cbiAgICBpZiAoaW5wdXRNYWcgPiAwLjA2KSB7XG4gICAgICBjb25zdCB0YXJnZXRBbmdsZSA9IE1hdGguYXRhbjIoaXksIGl4KTtcbiAgICAgIGNvbnN0IGRpZmYgPSBQaGFzZXIuTWF0aC5BbmdsZS5XcmFwKHRhcmdldEFuZ2xlIC0gdGhpcy5wbGF5ZXJBbmdsZSk7XG4gICAgICB0aGlzLnBsYXllckFuZ2xlICs9IFBoYXNlci5NYXRoLkNsYW1wKGRpZmYsIC10aGlzLnN0YXRzLnR1cm5SYXRlICogZHQsIHRoaXMuc3RhdHMudHVyblJhdGUgKiBkdCk7XG5cbiAgICAgIGNvbnN0IGFjY2VsID0gOTIwO1xuICAgICAgdGhpcy5wbGF5ZXJWeCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnBsYXllclZ4LCBpeCAqIHRhcmdldFNwZWVkLCBNYXRoLm1pbigxLCBhY2NlbCAqIGR0IC8gTWF0aC5tYXgoMSwgdGFyZ2V0U3BlZWQpKSk7XG4gICAgICB0aGlzLnBsYXllclZ5ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucGxheWVyVnksIGl5ICogdGFyZ2V0U3BlZWQsIE1hdGgubWluKDEsIGFjY2VsICogZHQgLyBNYXRoLm1heCgxLCB0YXJnZXRTcGVlZCkpKTtcblxuICAgICAgaWYgKCF0aGlzLnR1Y2tlZCAmJiB0aGlzLnNhdmUuZXF1aXBwZWQuZmlucyA+IDAgJiYgdGhpcy5zd2lzaENvb2xkb3duIDw9IDAgJiYgaW5wdXRNYWcgPiAwLjcpIHtcbiAgICAgICAgdGhpcy5zd2lzaENvb2xkb3duID0gMC42NTtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZmluX3N3aXNoJywgMC4yMiwgMC4xNCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGRyYWcgPSB0aGlzLnR1Y2tlZCA/IDAuODIgOiAwLjkxO1xuICAgICAgY29uc3QgZmFjdG9yID0gTWF0aC5wb3coZHJhZywgZHQgKiA2MCk7XG4gICAgICB0aGlzLnBsYXllclZ4ICo9IGZhY3RvcjtcbiAgICAgIHRoaXMucGxheWVyVnkgKj0gZmFjdG9yO1xuICAgIH1cblxuICAgIHRoaXMucGxheWVyWCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyWCArIHRoaXMucGxheWVyVnggKiBkdCwgNDgsIFdPUkxEX1NJWkUgLSA0OCk7XG4gICAgdGhpcy5wbGF5ZXJZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wbGF5ZXJZICsgdGhpcy5wbGF5ZXJWeSAqIGR0LCA0OCwgV09STERfU0laRSAtIDQ4KTtcblxuICAgIC8vIFJlc29sdmUgc21vb3RoIGNpcmNsZSBjb2xsaXNpb24gYWdhaW5zdCBzdHJvbWF0b2xpdGUgY29yYWwgbW91bmRzXG4gICAgY29uc3QgcGxheWVyUiA9IDI0O1xuICAgIGZvciAoY29uc3Qgb2JzIG9mIHRoaXMub2JzdGFjbGVzKSB7XG4gICAgICBjb25zdCBkeCA9IHRoaXMucGxheWVyWCAtIG9icy54O1xuICAgICAgY29uc3QgZHkgPSB0aGlzLnBsYXllclkgLSBvYnMueTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBjb25zdCBtaW5EaXN0ID0gcGxheWVyUiArIG9icy5yYWRpdXM7XG4gICAgICBpZiAoZGlzdCA8IG1pbkRpc3QgJiYgZGlzdCA+IDAuMDAxKSB7XG4gICAgICAgIGNvbnN0IHB1c2ggPSBtaW5EaXN0IC0gZGlzdDtcbiAgICAgICAgdGhpcy5wbGF5ZXJYICs9IChkeCAvIGRpc3QpICogcHVzaDtcbiAgICAgICAgdGhpcy5wbGF5ZXJZICs9IChkeSAvIGRpc3QpICogcHVzaDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBFbmVyZ3kgZHJhaW4gKHRhY3RpY2FsIHBhY2luZylcbiAgICBjb25zdCBzcGVlZFJhdGlvID0gTWF0aC5taW4oMSwgTWF0aC5oeXBvdCh0aGlzLnBsYXllclZ4LCB0aGlzLnBsYXllclZ5KSAvIE1hdGgubWF4KDEsIHRoaXMuc3RhdHMubW92ZVNwZWVkKSk7XG4gICAgY29uc3QgdHVja0RyYWluID0gdGhpcy50dWNrZWQgPyAyLjQgOiAwO1xuICAgIGNvbnN0IGRyYWluID0gKHRoaXMuc3RhdHMucGFzc2l2ZURyYWluUGVyU2VjICsgc3BlZWRSYXRpbyAqIHRoaXMuc3RhdHMubW92ZURyYWluUGVyU2VjICsgdHVja0RyYWluKSAqIGR0O1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSBkcmFpbik7XG5cbiAgICBpZiAodGhpcy5lbmVyZ3kgPD0gMC4xKSB7XG4gICAgICAvLyBTdGFydmF0aW9uIHRpY2tzIEhQIGdlbnRseVxuICAgICAgdGhpcy5ocCA9IE1hdGgubWF4KDAsIHRoaXMuaHAgLSA0LjUgKiBkdCk7XG4gICAgICBpZiAodGhpcy5ocCA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmluaXNoUnVuKGZhbHNlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgJiBkcmF3IGN1c3RvbWl6YWJsZSBvcmdhbmlzbVxuICAgIHRoaXMucGxheWVyUGhhc2UgKz0gZHQgKiAoMSArIHNwZWVkUmF0aW8gKiAxLjQpO1xuICAgIHRoaXMucGxheWVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZKTtcbiAgICB0aGlzLnBsYXllckNvbnRhaW5lci5zZXRSb3RhdGlvbih0aGlzLnBsYXllckFuZ2xlICsgTWF0aC5QSSAvIDIpO1xuXG4gICAgZHJhd0NyZWF0dXJlUGhhc2VyKHRoaXMucGxheWVyR3JhcGhpY3MsIHtcbiAgICAgIHBsYW46IHRoaXMuc2F2ZS5lcXVpcHBlZCxcbiAgICAgIHBoYXNlOiB0aGlzLnBsYXllclBoYXNlLFxuICAgICAgc3BlZWRSYXRpbyxcbiAgICAgIHR1Y2tlZDogdGhpcy50dWNrZWQsXG4gICAgICBodXJ0Rmxhc2g6IHRoaXMuaHVydEZsYXNoLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTcGF3bmVycyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gS2VlcCByZWVmIHN0b2NrZWQgd2l0aCBtaWNyb2JpYWwgbWF0cyBhbmQgb2NjYXNpb25hbCBETkEgc2hhcmRzXG4gICAgdGhpcy5waWNrdXBUaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5waWNrdXBUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnBpY2t1cFRpbWVyID0gMS42O1xuICAgICAgY29uc3QgbWF0Q291bnQgPSB0aGlzLnBpY2t1cHMuZmlsdGVyKChwKSA9PiBwLmtpbmQgPT09ICdtYXQnKS5sZW5ndGg7XG4gICAgICBjb25zdCBkbmFDb3VudCA9IHRoaXMucGlja3Vwcy5maWx0ZXIoKHApID0+IHAua2luZCA9PT0gJ2RuYScpLmxlbmd0aDtcbiAgICAgIGlmIChtYXRDb3VudCA8IDIyKSB0aGlzLnNwYXduUGlja3VwKCdtYXQnKTtcbiAgICAgIGlmIChkbmFDb3VudCA8IDcpIHRoaXMuc3Bhd25QaWNrdXAoJ2RuYScpO1xuICAgIH1cblxuICAgIC8vIEVzY2FsYXRpbmcgcHJlZGF0b3ItcHJleSB3YXZlIHNwYXduaW5nIGJ5IEVwb2NoXG4gICAgdGhpcy5zcGF3blRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCkge1xuICAgICAgY29uc3QgbWF4RW5lbWllcyA9IDkgKyB0aGlzLmVwb2NoSW5kZXggKiA0ICsgKHRoaXMuZW5kbGVzc01vZGUgPyA1IDogMCk7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSBNYXRoLm1heCgxLjQsIDMuNiAtIHRoaXMuZXBvY2hJbmRleCAqIDAuNTUpO1xuXG4gICAgICBpZiAodGhpcy5lbmVtaWVzLmxlbmd0aCA8IG1heEVuZW1pZXMpIHtcbiAgICAgICAgY29uc3Qgcm9sbCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICAgIGlmICh0aGlzLmVwb2NoSW5kZXggPT09IDApIHtcbiAgICAgICAgICB0aGlzLnNwYXduRW5lbXkocm9sbCA8IDAuNyA/ICdwcmV5X3RyaWxvYml0ZScgOiAnaGFsbHVjaWdlbmlhJywgZmFsc2UpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuZXBvY2hJbmRleCA9PT0gMSkge1xuICAgICAgICAgIGlmIChyb2xsIDwgMC4zNSkgdGhpcy5zcGF3bkVuZW15KCdwcmV5X3RyaWxvYml0ZScsIGZhbHNlKTtcbiAgICAgICAgICBlbHNlIGlmIChyb2xsIDwgMC44KSB0aGlzLnNwYXduRW5lbXkoJ2h1bnRlcl90cmlsb2JpdGUnLCBmYWxzZSk7XG4gICAgICAgICAgZWxzZSB0aGlzLnNwYXduRW5lbXkoJ2hhbGx1Y2lnZW5pYScsIGZhbHNlKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmVwb2NoSW5kZXggPT09IDIpIHtcbiAgICAgICAgICBpZiAocm9sbCA8IDAuMjIpIHRoaXMuc3Bhd25FbmVteSgncHJleV90cmlsb2JpdGUnLCBmYWxzZSk7XG4gICAgICAgICAgZWxzZSBpZiAocm9sbCA8IDAuNjIpIHRoaXMuc3Bhd25FbmVteSgnaHVudGVyX3RyaWxvYml0ZScsIGZhbHNlKTtcbiAgICAgICAgICBlbHNlIHRoaXMuc3Bhd25FbmVteSgnaGFsbHVjaWdlbmlhJywgZmFsc2UpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGFub21Db3VudCA9IHRoaXMuZW5lbWllcy5maWx0ZXIoKGUpID0+IGUua2luZCA9PT0gJ2Fub21hbG9jYXJpcycpLmxlbmd0aDtcbiAgICAgICAgICBjb25zdCBtYXhBbm9tID0gdGhpcy5lbmRsZXNzTW9kZSA/IDQgOiAyO1xuICAgICAgICAgIGlmIChhbm9tQ291bnQgPCBtYXhBbm9tICYmIHJvbGwgPCAwLjM0KSB0aGlzLnNwYXduRW5lbXkoJ2Fub21hbG9jYXJpcycsIGZhbHNlKTtcbiAgICAgICAgICBlbHNlIGlmIChyb2xsIDwgMC42NSkgdGhpcy5zcGF3bkVuZW15KCdodW50ZXJfdHJpbG9iaXRlJywgZmFsc2UpO1xuICAgICAgICAgIGVsc2UgaWYgKHJvbGwgPCAwLjg1KSB0aGlzLnNwYXduRW5lbXkoJ2hhbGx1Y2lnZW5pYScsIGZhbHNlKTtcbiAgICAgICAgICBlbHNlIHRoaXMuc3Bhd25FbmVteSgncHJleV90cmlsb2JpdGUnLCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmRTYWZlU3Bhd25Qb3MobWluRGlzdEZyb21QbGF5ZXI6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgZm9yIChsZXQgYXR0ZW1wdCA9IDA7IGF0dGVtcHQgPCAyMDsgYXR0ZW1wdCsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGRpc3QgPSBtaW5EaXN0RnJvbVBsYXllciArIE1hdGgucmFuZG9tKCkgKiA1MjA7XG4gICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wbGF5ZXJYICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdCwgOTAsIFdPUkxEX1NJWkUgLSA5MCk7XG4gICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wbGF5ZXJZICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCwgOTAsIFdPUkxEX1NJWkUgLSA5MCk7XG4gICAgICBpZiAoTWF0aC5oeXBvdCh4IC0gdGhpcy5wbGF5ZXJYLCB5IC0gdGhpcy5wbGF5ZXJZKSA+PSBtaW5EaXN0RnJvbVBsYXllciAqIDAuODUpIHtcbiAgICAgICAgcmV0dXJuIHsgeCwgeSB9O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4geyB4OiAxNDAsIHk6IDE0MCB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkVuZW15KGtpbmQ6IEVuZW15S2luZCwgYW1iaWVudDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IGFtYmllbnRcbiAgICAgID8geyB4OiAxODAgKyBNYXRoLnJhbmRvbSgpICogKFdPUkxEX1NJWkUgLSAzNjApLCB5OiAxODAgKyBNYXRoLnJhbmRvbSgpICogKFdPUkxEX1NJWkUgLSAzNjApIH1cbiAgICAgIDogdGhpcy5maW5kU2FmZVNwYXduUG9zKDQ0MCk7XG5cbiAgICBsZXQga2V5ID0gJ3RyaWxvYml0ZSc7XG4gICAgbGV0IGJhc2VTY2FsZSA9IDAuMjg7XG4gICAgbGV0IHJhZGl1cyA9IDI0O1xuICAgIGxldCBiYXNlU3BlZWQgPSAxMTU7XG4gICAgbGV0IGRhbWFnZSA9IDA7XG4gICAgbGV0IGFnZ3JvUmFuZ2UgPSAyODA7XG4gICAgbGV0IHRpbnQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gICAgaWYgKGtpbmQgPT09ICdwcmV5X3RyaWxvYml0ZScpIHtcbiAgICAgIGtleSA9ICd0cmlsb2JpdGUnO1xuICAgICAgYmFzZVNjYWxlID0gMC4yMjtcbiAgICAgIHJhZGl1cyA9IDIwO1xuICAgICAgYmFzZVNwZWVkID0gMTE1O1xuICAgICAgZGFtYWdlID0gMDtcbiAgICAgIGFnZ3JvUmFuZ2UgPSAyMjA7XG4gICAgICB0aW50ID0gMHg3ZmY1ZWE7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnaHVudGVyX3RyaWxvYml0ZScpIHtcbiAgICAgIGtleSA9ICd0cmlsb2JpdGUnO1xuICAgICAgYmFzZVNjYWxlID0gMC4zNDtcbiAgICAgIHJhZGl1cyA9IDMwO1xuICAgICAgYmFzZVNwZWVkID0gMTUyICsgdGhpcy5lcG9jaEluZGV4ICogODtcbiAgICAgIGRhbWFnZSA9IDE4O1xuICAgICAgYWdncm9SYW5nZSA9IDM5MDtcbiAgICAgIHRpbnQgPSAweGZmOWI2YTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdoYWxsdWNpZ2VuaWEnKSB7XG4gICAgICBrZXkgPSAnaGFsbHVjaWdlbmlhJztcbiAgICAgIGJhc2VTY2FsZSA9IDAuMzQ7XG4gICAgICByYWRpdXMgPSAyODtcbiAgICAgIGJhc2VTcGVlZCA9IDg4O1xuICAgICAgZGFtYWdlID0gMjI7XG4gICAgICBhZ2dyb1JhbmdlID0gMjAwO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ2Fub21hbG9jYXJpcycpIHtcbiAgICAgIGtleSA9ICdhbm9tYWxvY2FyaXMnO1xuICAgICAgYmFzZVNjYWxlID0gMC40NDtcbiAgICAgIHJhZGl1cyA9IDQ0O1xuICAgICAgYmFzZVNwZWVkID0gMTkyO1xuICAgICAgZGFtYWdlID0gMzI7XG4gICAgICBhZ2dyb1JhbmdlID0gNTQwO1xuICAgIH1cblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHBvcy54LCBwb3MueSwga2V5KS5zZXRTY2FsZShiYXNlU2NhbGUpLnNldERlcHRoKGtpbmQgPT09ICdhbm9tYWxvY2FyaXMnID8gMTggOiAxNSk7XG4gICAgaWYgKHRpbnQgIT09IG51bGwpIHNwcml0ZS5zZXRUaW50KHRpbnQpO1xuXG4gICAgdGhpcy5lbmVtaWVzLnB1c2goe1xuICAgICAga2luZCxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHg6IHBvcy54LFxuICAgICAgeTogcG9zLnksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHJhZGl1cyxcbiAgICAgIGJhc2VTcGVlZCxcbiAgICAgIGRhbWFnZSxcbiAgICAgIGFnZ3JvUmFuZ2UsXG4gICAgICBjb25mdXNlZFRpbWVyOiAwLFxuICAgICAgd2FuZGVyVGltZXI6IDEgKyBNYXRoLnJhbmRvbSgpICogMixcbiAgICAgIHdhbmRlckFuZ2xlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICBiYXNlU2NhbGUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGlja3VwKGtpbmQ6ICdtYXQnIHwgJ2RuYScpOiB2b2lkIHtcbiAgICBjb25zdCB4ID0gMTEwICsgTWF0aC5yYW5kb20oKSAqIChXT1JMRF9TSVpFIC0gMjIwKTtcbiAgICBjb25zdCB5ID0gMTEwICsgTWF0aC5yYW5kb20oKSAqIChXT1JMRF9TSVpFIC0gMjIwKTtcbiAgICBjb25zdCBrZXkgPSBraW5kID09PSAnbWF0JyA/ICdtaWNyb2JpYWxfbWF0JyA6ICdmb3NzaWxfc2hhcmQnO1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IGtpbmQgPT09ICdtYXQnID8gMC4yMiA6IDAuMjtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCBrZXkpLnNldFNjYWxlKGJhc2VTY2FsZSkuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5waWNrdXBzLnB1c2goe1xuICAgICAga2luZCxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgcmFkaXVzOiBraW5kID09PSAnbWF0JyA/IDI1IDogMjIsXG4gICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgYmFzZVNjYWxlLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFbmVtaWVzKGR0OiBudW1iZXIsIGFtYmllbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5lbmVtaWVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBlID0gdGhpcy5lbmVtaWVzW2ldO1xuICAgICAgZS5waGFzZSArPSBkdCAqIDY7XG4gICAgICBlLmNvbmZ1c2VkVGltZXIgPSBNYXRoLm1heCgwLCBlLmNvbmZ1c2VkVGltZXIgLSBkdCk7XG5cbiAgICAgIC8vIENoZWNrIEluayBDbG91ZCBjb25mdXNpb25cbiAgICAgIGZvciAoY29uc3QgY2xvdWQgb2YgdGhpcy5pbmtDbG91ZHMpIHtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QoZS54IC0gY2xvdWQueCwgZS55IC0gY2xvdWQueSkgPCBjbG91ZC5yYWRpdXMgKyBlLnJhZGl1cyAqIDAuNykge1xuICAgICAgICAgIGUuY29uZnVzZWRUaW1lciA9IE1hdGgubWF4KGUuY29uZnVzZWRUaW1lciwgMi4yKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBkeCA9IHRoaXMucGxheWVyWCAtIGUueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5wbGF5ZXJZIC0gZS55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcblxuICAgICAgLy8gU2hlbGwgVHVjayByZWR1Y2VzIHByZWRhdG9yIGRldGVjdGlvbiByYW5nZSBkcmFtYXRpY2FsbHkhXG4gICAgICBjb25zdCBlZmZlY3RpdmVBZ2dybyA9IHRoaXMudHVja2VkID8gZS5hZ2dyb1JhbmdlICogMC4zMiA6IGUuYWdncm9SYW5nZTtcblxuICAgICAgbGV0IHRhcmdldEFuZ2xlID0gZS53YW5kZXJBbmdsZTtcbiAgICAgIGxldCBzcGVlZCA9IGUuYmFzZVNwZWVkICogMC42NTtcblxuICAgICAgaWYgKGUuY29uZnVzZWRUaW1lciA+IDApIHtcbiAgICAgICAgLy8gQ29uZnVzZWQ6IHNwaW4gJiBkcmlmdCBzbG93bHkgYXdheVxuICAgICAgICB0YXJnZXRBbmdsZSA9IGUuYW5nbGUgKyAzLjIgKiBkdDtcbiAgICAgICAgc3BlZWQgPSBlLmJhc2VTcGVlZCAqIDAuMzI7XG4gICAgICAgIGlmICghZS5kaXp6eVJpbmcpIHtcbiAgICAgICAgICBlLmRpenp5UmluZyA9IHRoaXMuYWRkLmNpcmNsZShlLngsIGUueSwgZS5yYWRpdXMgKyA4KS5zZXRTdHJva2VTdHlsZSgyLjUsIDB4YzU3YmZmLCAwLjg1KS5zZXREZXB0aCgxOSk7XG4gICAgICAgIH1cbiAgICAgICAgZS5kaXp6eVJpbmcuc2V0UG9zaXRpb24oZS54LCBlLnkpO1xuICAgICAgICBlLmRpenp5UmluZy5zZXRTY2FsZSgwLjkgKyBNYXRoLnNpbihlLnBoYXNlICogMikgKiAwLjE0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmIChlLmRpenp5UmluZykge1xuICAgICAgICAgIGUuZGl6enlSaW5nLmRlc3Ryb3koKTtcbiAgICAgICAgICBlLmRpenp5UmluZyA9IHVuZGVmaW5lZDtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICghYW1iaWVudCAmJiBlLmtpbmQgPT09ICdwcmV5X3RyaWxvYml0ZScgJiYgZGlzdCA8IGVmZmVjdGl2ZUFnZ3JvKSB7XG4gICAgICAgICAgLy8gRmxlZSBmcm9tIHBsYXllclxuICAgICAgICAgIHRhcmdldEFuZ2xlID0gTWF0aC5hdGFuMigtZHksIC1keCk7XG4gICAgICAgICAgc3BlZWQgPSBlLmJhc2VTcGVlZCAqIDEuMDU7XG4gICAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgICAgIWFtYmllbnQgJiZcbiAgICAgICAgICAoZS5raW5kID09PSAnaHVudGVyX3RyaWxvYml0ZScgfHwgZS5raW5kID09PSAnYW5vbWFsb2NhcmlzJykgJiZcbiAgICAgICAgICBkaXN0IDwgZWZmZWN0aXZlQWdncm9cbiAgICAgICAgKSB7XG4gICAgICAgICAgLy8gSHVudCBwbGF5ZXIhXG4gICAgICAgICAgdGFyZ2V0QW5nbGUgPSBNYXRoLmF0YW4yKGR5LCBkeCk7XG4gICAgICAgICAgc3BlZWQgPSBlLmJhc2VTcGVlZCAqIChlLmtpbmQgPT09ICdhbm9tYWxvY2FyaXMnID8gMS4wOCA6IDEuMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gV2FuZGVyIHNtb290aGx5XG4gICAgICAgICAgZS53YW5kZXJUaW1lciAtPSBkdDtcbiAgICAgICAgICBpZiAoZS53YW5kZXJUaW1lciA8PSAwKSB7XG4gICAgICAgICAgICBlLndhbmRlclRpbWVyID0gMS42ICsgTWF0aC5yYW5kb20oKSAqIDIuNDtcbiAgICAgICAgICAgIGUud2FuZGVyQW5nbGUgKz0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMi4wO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0YXJnZXRBbmdsZSA9IGUud2FuZGVyQW5nbGU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU3RlZXIgYXdheSBmcm9tIHdvcmxkIGJvdW5kYXJpZXNcbiAgICAgIGNvbnN0IG1hcmdpbiA9IDEyMDtcbiAgICAgIGlmIChlLnggPCBtYXJnaW4pIHRhcmdldEFuZ2xlID0gMDtcbiAgICAgIGVsc2UgaWYgKGUueCA+IFdPUkxEX1NJWkUgLSBtYXJnaW4pIHRhcmdldEFuZ2xlID0gTWF0aC5QSTtcbiAgICAgIGVsc2UgaWYgKGUueSA8IG1hcmdpbikgdGFyZ2V0QW5nbGUgPSBNYXRoLlBJIC8gMjtcbiAgICAgIGVsc2UgaWYgKGUueSA+IFdPUkxEX1NJWkUgLSBtYXJnaW4pIHRhcmdldEFuZ2xlID0gLU1hdGguUEkgLyAyO1xuXG4gICAgICBjb25zdCBkaWZmID0gUGhhc2VyLk1hdGguQW5nbGUuV3JhcCh0YXJnZXRBbmdsZSAtIGUuYW5nbGUpO1xuICAgICAgZS5hbmdsZSArPSBQaGFzZXIuTWF0aC5DbGFtcChkaWZmLCAtMy41ICogZHQsIDMuNSAqIGR0KTtcblxuICAgICAgZS52eCA9IE1hdGguY29zKGUuYW5nbGUpICogc3BlZWQ7XG4gICAgICBlLnZ5ID0gTWF0aC5zaW4oZS5hbmdsZSkgKiBzcGVlZDtcbiAgICAgIGUueCA9IFBoYXNlci5NYXRoLkNsYW1wKGUueCArIGUudnggKiBkdCwgNTAsIFdPUkxEX1NJWkUgLSA1MCk7XG4gICAgICBlLnkgPSBQaGFzZXIuTWF0aC5DbGFtcChlLnkgKyBlLnZ5ICogZHQsIDUwLCBXT1JMRF9TSVpFIC0gNTApO1xuXG4gICAgICAvLyBQdXNoIGFyb3VuZCBzdHJvbWF0b2xpdGVzXG4gICAgICBmb3IgKGNvbnN0IG9icyBvZiB0aGlzLm9ic3RhY2xlcykge1xuICAgICAgICBjb25zdCBvZHggPSBlLnggLSBvYnMueDtcbiAgICAgICAgY29uc3Qgb2R5ID0gZS55IC0gb2JzLnk7XG4gICAgICAgIGNvbnN0IG9kID0gTWF0aC5oeXBvdChvZHgsIG9keSk7XG4gICAgICAgIGNvbnN0IG1pbkQgPSBlLnJhZGl1cyArIG9icy5yYWRpdXM7XG4gICAgICAgIGlmIChvZCA8IG1pbkQgJiYgb2QgPiAwLjAxKSB7XG4gICAgICAgICAgZS54ICs9IChvZHggLyBvZCkgKiAobWluRCAtIG9kKTtcbiAgICAgICAgICBlLnkgKz0gKG9keSAvIG9kKSAqIChtaW5EIC0gb2QpO1xuICAgICAgICAgIGUud2FuZGVyQW5nbGUgPSBNYXRoLmF0YW4yKG9keSwgb2R4KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBFeHByZXNzaXZlIHN3aW0gdW5kdWxhdGlvblxuICAgICAgY29uc3QgdW5kdWxhdGUgPSBNYXRoLnNpbihlLnBoYXNlKSAqIDAuMDY7XG4gICAgICBlLnNwcml0ZS5zZXRQb3NpdGlvbihlLngsIGUueSk7XG4gICAgICBlLnNwcml0ZS5zZXRSb3RhdGlvbihlLmFuZ2xlICsgTWF0aC5QSSAvIDIgKyB1bmR1bGF0ZSk7XG4gICAgICBlLnNwcml0ZS5zZXRTY2FsZShlLmJhc2VTY2FsZSAqICgxICsgTWF0aC5zaW4oZS5waGFzZSAqIDEuMikgKiAwLjA0KSwgZS5iYXNlU2NhbGUgKiAoMSAtIE1hdGguc2luKGUucGhhc2UgKiAxLjIpICogMC4wNCkpO1xuXG4gICAgICAvLyBQbGF5ZXIgY29sbGlzaW9uXG4gICAgICBpZiAoIWFtYmllbnQgJiYgZGlzdCA8IGUucmFkaXVzICsgMjIpIHtcbiAgICAgICAgaWYgKGUua2luZCA9PT0gJ3ByZXlfdHJpbG9iaXRlJykge1xuICAgICAgICAgIC8vIENhdGNoIHByZXkgZm9yIEROQSArIEVuZXJneSArIFNjb3JlIVxuICAgICAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4odGhpcy5zdGF0cy5tYXhFbmVyZ3ksIHRoaXMuZW5lcmd5ICsgMjQpO1xuICAgICAgICAgIHRoaXMuZG5hUnVuICs9IDQ7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAxMjA7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZG5hX3BpY2t1cCcsIDAuOCwgMC4xKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRUZXh0KGUueCwgZS55IC0gMTYsICcrNCBETkEgICsyNCBFTkcnLCAnIzdiZjFhOCcpO1xuICAgICAgICAgIGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICBlLmRpenp5UmluZz8uZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMuZW5lbWllcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5pbnZ1bG5UaW1lciA8PSAwICYmIGUuY29uZnVzZWRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgLy8gVGFrZSBkYW1hZ2UgKG1pdGlnYXRlZCBieSBNaW5lcmFsaXplZCBTaGVsbCBhbmQgU2hlbGwgVHVjayEpXG4gICAgICAgICAgY29uc3QgcmVkdWN0aW9uID0gdGhpcy50dWNrZWRcbiAgICAgICAgICAgID8gdGhpcy5zdGF0cy50dWNrRGFtYWdlUmVkdWN0aW9uXG4gICAgICAgICAgICA6IHRoaXMuc3RhdHMuYXJtb3JSZWR1Y3Rpb247XG4gICAgICAgICAgY29uc3QgZmluYWxEbWcgPSBNYXRoLm1heCgyLCBNYXRoLnJvdW5kKGUuZGFtYWdlICogKDEgLSByZWR1Y3Rpb24pKSk7XG4gICAgICAgICAgdGhpcy5ocCA9IE1hdGgubWF4KDAsIHRoaXMuaHAgLSBmaW5hbERtZyk7XG4gICAgICAgICAgdGhpcy5pbnZ1bG5UaW1lciA9IDAuNzI7XG4gICAgICAgICAgdGhpcy5odXJ0Rmxhc2ggPSAxLjA7XG5cbiAgICAgICAgICAvLyBLbm9ja2JhY2tcbiAgICAgICAgICBjb25zdCBrYiA9IHRoaXMudHVja2VkID8gODAgOiAyNDA7XG4gICAgICAgICAgY29uc3QgbnggPSBkaXN0ID4gMC4wMSA/IGR4IC8gZGlzdCA6IDE7XG4gICAgICAgICAgY29uc3QgbnkgPSBkaXN0ID4gMC4wMSA/IGR5IC8gZGlzdCA6IDA7XG4gICAgICAgICAgdGhpcy5wbGF5ZXJWeCArPSBueCAqIGtiO1xuICAgICAgICAgIHRoaXMucGxheWVyVnkgKz0gbnkgKiBrYjtcblxuICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXkodGhpcy50dWNrZWQgPyAnc2hlbGxfdHVjaycgOiAnaGl0JywgMC44NSwgMC4wOCk7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UodGhpcy50dWNrZWQgPyA5MCA6IDE4MCwgdGhpcy50dWNrZWQgPyAwLjAwMyA6IDAuMDA4KTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRUZXh0KFxuICAgICAgICAgICAgdGhpcy5wbGF5ZXJYLFxuICAgICAgICAgICAgdGhpcy5wbGF5ZXJZIC0gMjYsXG4gICAgICAgICAgICB0aGlzLnR1Y2tlZCA/IGBCTE9DS0VEIC0ke2ZpbmFsRG1nfWAgOiBgLSR7ZmluYWxEbWd9IEhQYCxcbiAgICAgICAgICAgIHRoaXMudHVja2VkID8gJyNmNWI5NDInIDogJyNmZjZiNGEnXG4gICAgICAgICAgKTtcbiAgICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKHRoaXMudHVja2VkID8gMTAgOiAyOCk7XG5cbiAgICAgICAgICBpZiAodGhpcy5ocCA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLmZpbmlzaFJ1bihmYWxzZSk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQaWNrdXBzKGR0OiBudW1iZXIsIGFtYmllbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5waWNrdXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5waWNrdXBzW2ldO1xuICAgICAgcC5waGFzZSArPSBkdCAqIDMuMjtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHAucGhhc2UpICogMC4wNztcbiAgICAgIHAuc3ByaXRlLnNldFNjYWxlKHAuYmFzZVNjYWxlICogcHVsc2UpO1xuICAgICAgaWYgKHAua2luZCA9PT0gJ2RuYScpIHtcbiAgICAgICAgcC5zcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4ocC5waGFzZSAqIDAuNykgKiAwLjI1KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGFtYmllbnQpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh0aGlzLnBsYXllclggLSBwLngsIHRoaXMucGxheWVyWSAtIHAueSk7XG4gICAgICAvLyBHZW50bGUgbWFnbmV0aWMgcHVsbCB3aGVuIGNsb3NlXG4gICAgICBjb25zdCBwdWxsUmFuZ2UgPSA1NCArIHRoaXMuc2F2ZS5lcXVpcHBlZC5leWVzICogMTA7XG4gICAgICBpZiAoZGlzdCA8IHB1bGxSYW5nZSAmJiBkaXN0ID4gMSkge1xuICAgICAgICBwLnggKz0gKCh0aGlzLnBsYXllclggLSBwLngpIC8gZGlzdCkgKiAxODAgKiBkdDtcbiAgICAgICAgcC55ICs9ICgodGhpcy5wbGF5ZXJZIC0gcC55KSAvIGRpc3QpICogMTgwICogZHQ7XG4gICAgICAgIHAuc3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGRpc3QgPCBwLnJhZGl1cyArIDIyKSB7XG4gICAgICAgIGlmIChwLmtpbmQgPT09ICdtYXQnKSB7XG4gICAgICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbih0aGlzLnN0YXRzLm1heEVuZXJneSwgdGhpcy5lbmVyZ3kgKyAyMik7XG4gICAgICAgICAgdGhpcy5ocCA9IE1hdGgubWluKHRoaXMuc3RhdHMubWF4SHAsIHRoaXMuaHAgKyA0KTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDM1O1xuICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2dyYXplJywgMC42NSwgMC4xMik7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0VGV4dChwLngsIHAueSAtIDE0LCAnKzIyIEVORycsICcjN2JmMWE4Jyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5kbmFSdW4gKz0gNTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdkbmFfcGlja3VwJywgMC44LCAwLjA4KTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRUZXh0KHAueCwgcC55IC0gMTQsICcrNSBETkEnLCAnI2M1N2JmZicpO1xuICAgICAgICB9XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5waWNrdXBzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUlua0Nsb3VkcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuaW5rQ2xvdWRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5pbmtDbG91ZHNbaV07XG4gICAgICBjLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAoYy5saWZlIDw9IDApIHtcbiAgICAgICAgYy5ncmFwaGljcy5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuaW5rQ2xvdWRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHByb2dyZXNzID0gMSAtIGMubGlmZSAvIGMubWF4TGlmZTtcbiAgICAgIGMucmFkaXVzID0gUGhhc2VyLk1hdGguTGluZWFyKGMucmFkaXVzLCBjLm1heFJhZGl1cywgTWF0aC5taW4oMSwgZHQgKiA2KSk7XG4gICAgICBjb25zdCBhbHBoYSA9IHByb2dyZXNzIDwgMC43NSA/IDAuNjIgOiAwLjYyICogKCgxIC0gcHJvZ3Jlc3MpIC8gMC4yNSk7XG5cbiAgICAgIGMuZ3JhcGhpY3MuY2xlYXIoKTtcbiAgICAgIC8vIExheWVyZWQgZ2VvbWV0cmljIG11cmt5IGluayBwb2x5Z29uc1xuICAgICAgYy5ncmFwaGljcy5maWxsU3R5bGUoMHgxYjBmMmUsIGFscGhhKTtcbiAgICAgIGMuZ3JhcGhpY3MuZmlsbENpcmNsZShjLngsIGMueSwgYy5yYWRpdXMpO1xuICAgICAgYy5ncmFwaGljcy5maWxsU3R5bGUoMHgzYTFjNWUsIGFscGhhICogMC43NSk7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDU7IGsrKykge1xuICAgICAgICBjb25zdCBhID0gcHJvZ3Jlc3MgKiAxLjQgKyAoayAqIE1hdGguUEkgKiAyKSAvIDU7XG4gICAgICAgIGNvbnN0IG94ID0gTWF0aC5jb3MoYSkgKiBjLnJhZGl1cyAqIDAuMzY7XG4gICAgICAgIGNvbnN0IG95ID0gTWF0aC5zaW4oYSkgKiBjLnJhZGl1cyAqIDAuMzY7XG4gICAgICAgIGMuZ3JhcGhpY3MuZmlsbENpcmNsZShjLnggKyBveCwgYy55ICsgb3ksIGMucmFkaXVzICogMC40NSk7XG4gICAgICB9XG4gICAgICBjLmdyYXBoaWNzLmxpbmVTdHlsZSgyLCAweGM1N2JmZiwgYWxwaGEgKiAwLjcpO1xuICAgICAgYy5ncmFwaGljcy5zdHJva2VDaXJjbGUoYy54LCBjLnksIGMucmFkaXVzICogMC45Mik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbWJpZW50TW90ZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2F1c3RpY0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3QgdmlldyA9IGNhbS53b3JsZFZpZXc7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuYW1iaWVudE1vdGVzKSB7XG4gICAgICBtLnggPSAobS54ICsgbS52eCAqIGR0ICsgV09STERfU0laRSkgJSBXT1JMRF9TSVpFO1xuICAgICAgbS55ID0gKG0ueSArIG0udnkgKiBkdCArIFdPUkxEX1NJWkUpICUgV09STERfU0laRTtcbiAgICAgIGlmIChtLnggPCB2aWV3LnggLSA0MCB8fCBtLnggPiB2aWV3LnJpZ2h0ICsgNDAgfHwgbS55IDwgdmlldy55IC0gNDAgfHwgbS55ID4gdmlldy5ib3R0b20gKyA0MCkge1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2F1c3RpY0dyYXBoaWNzLmZpbGxTdHlsZSgweDljZjdmMCwgbS5hbHBoYSk7XG4gICAgICB0aGlzLmNhdXN0aWNHcmFwaGljcy5maWxsQ2lyY2xlKG0ueCwgbS55LCBtLnIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JhZGFyQW5kVG91Y2hHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJhZGFyR3JhcGhpY3MuY2xlYXIoKTtcbiAgICB0aGlzLmRyYWdHcmFwaGljcy5jbGVhcigpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcblxuICAgIC8vIERyYXcgZWFybHkgcHJlZGF0b3Igd2FybmluZyBhcnJvd3MgYXQgdmlld3BvcnQgZWRnZSAoQ29tcG91bmQgRXllcyBib29zdCByYW5nZSEpXG4gICAgY29uc3QgcmFkYXJSYW5nZSA9IHRoaXMuc3RhdHMucmFkYXJSYW5nZTtcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbmVtaWVzKSB7XG4gICAgICBpZiAoZS5raW5kID09PSAncHJleV90cmlsb2JpdGUnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGUueCAtIHRoaXMucGxheWVyWCwgZS55IC0gdGhpcy5wbGF5ZXJZKTtcbiAgICAgIGlmIChkaXN0ID4gcmFkYXJSYW5nZSB8fCBkaXN0IDwgMTIwKSBjb250aW51ZTtcblxuICAgICAgY29uc3Qgc2NyZWVuWCA9IChlLnggLSBjYW0uc2Nyb2xsWCkgKiBjYW0uem9vbTtcbiAgICAgIGNvbnN0IHNjcmVlblkgPSAoZS55IC0gY2FtLnNjcm9sbFkpICogY2FtLnpvb207XG4gICAgICBjb25zdCBvblNjcmVlbiA9IHNjcmVlblggPiAzMCAmJiBzY3JlZW5YIDwgdyAtIDMwICYmIHNjcmVlblkgPiAzMCAmJiBzY3JlZW5ZIDwgaCAtIDMwO1xuICAgICAgaWYgKG9uU2NyZWVuKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihlLnkgLSB0aGlzLnBsYXllclksIGUueCAtIHRoaXMucGxheWVyWCk7XG4gICAgICBjb25zdCBwYWRYID0gdyAqIDAuNDM7XG4gICAgICBjb25zdCBwYWRZID0gaCAqIDAuNDE7XG4gICAgICBjb25zdCBpeCA9IGN4ICsgTWF0aC5jb3MoYW5nKSAqIHBhZFg7XG4gICAgICBjb25zdCBpeSA9IGN5ICsgTWF0aC5zaW4oYW5nKSAqIHBhZFk7XG5cbiAgICAgIGNvbnN0IGNvbG9yID0gZS5raW5kID09PSAnYW5vbWFsb2NhcmlzJyA/IDB4ZmY0NTNhIDogZS5raW5kID09PSAnaGFsbHVjaWdlbmlhJyA/IDB4ZmY2YmQ2IDogMHhmNWI5NDI7XG4gICAgICBjb25zdCBzeiA9IGUua2luZCA9PT0gJ2Fub21hbG9jYXJpcycgPyAxMiA6IDk7XG5cbiAgICAgIHRoaXMucmFkYXJHcmFwaGljcy5maWxsU3R5bGUoY29sb3IsIDAuOSk7XG4gICAgICB0aGlzLnJhZGFyR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnJhZGFyR3JhcGhpY3MubW92ZVRvKGl4ICsgTWF0aC5jb3MoYW5nKSAqIHN6LCBpeSArIE1hdGguc2luKGFuZykgKiBzeik7XG4gICAgICB0aGlzLnJhZGFyR3JhcGhpY3MubGluZVRvKGl4ICsgTWF0aC5jb3MoYW5nICsgMi40KSAqIHN6LCBpeSArIE1hdGguc2luKGFuZyArIDIuNCkgKiBzeik7XG4gICAgICB0aGlzLnJhZGFyR3JhcGhpY3MubGluZVRvKGl4ICsgTWF0aC5jb3MoYW5nIC0gMi40KSAqIHN6LCBpeSArIE1hdGguc2luKGFuZyAtIDIuNCkgKiBzeik7XG4gICAgICB0aGlzLnJhZGFyR3JhcGhpY3MuY2xvc2VQYXRoKCk7XG4gICAgICB0aGlzLnJhZGFyR3JhcGhpY3MuZmlsbFBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBUb3VjaCBkcmFnIHZpc3VhbCByaW5nXG4gICAgaWYgKHRoaXMuZHJhZ0FjdGl2ZSkge1xuICAgICAgdGhpcy5kcmFnR3JhcGhpY3MubGluZVN0eWxlKDIsIDB4NDhkYmQ0LCAwLjU1KTtcbiAgICAgIHRoaXMuZHJhZ0dyYXBoaWNzLnN0cm9rZUNpcmNsZSh0aGlzLmRyYWdPcmlnaW5YLCB0aGlzLmRyYWdPcmlnaW5ZLCA0NCk7XG4gICAgICB0aGlzLmRyYWdHcmFwaGljcy5maWxsU3R5bGUoMHg0OGRiZDQsIDAuNDUpO1xuICAgICAgdGhpcy5kcmFnR3JhcGhpY3MuZmlsbENpcmNsZShcbiAgICAgICAgdGhpcy5kcmFnT3JpZ2luWCArIHRoaXMuZHJhZ1ZlY1ggKiAzNixcbiAgICAgICAgdGhpcy5kcmFnT3JpZ2luWSArIHRoaXMuZHJhZ1ZlY1kgKiAzNixcbiAgICAgICAgMTZcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0VGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIG1zZywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDQxYTIyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDM1KTtcbiAgICB0aGlzLmZsb2F0Tm90ZXMucHVzaCh7IHRleHQsIHZ5OiAtNDIsIGxpZmU6IDAuOTUgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsb2F0Tm90ZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0Tm90ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGYgPSB0aGlzLmZsb2F0Tm90ZXNbaV07XG4gICAgICBmLmxpZmUgLT0gZHQ7XG4gICAgICBmLnRleHQueSArPSBmLnZ5ICogZHQ7XG4gICAgICBmLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgZi5saWZlIC8gMC45NSkpO1xuICAgICAgaWYgKGYubGlmZSA8PSAwKSB7XG4gICAgICAgIGYudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXROb3Rlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbWl0SHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGVwID0gRVBPQ0hTW3RoaXMuZXBvY2hJbmRleF0gPz8gRVBPQ0hTWzBdO1xuICAgIHRoaXMuYnVzLmVtaXQoJ2h1ZFVwZGF0ZScsIHtcbiAgICAgIGVwb2NoTmFtZTogZXAubmFtZSxcbiAgICAgIGVwb2NoSW5kZXg6IHRoaXMuZXBvY2hJbmRleCxcbiAgICAgIHN1cnZpdmFsU2VjOiB0aGlzLnN1cnZpdmFsU2VjLFxuICAgICAgaHA6IHRoaXMuaHAsXG4gICAgICBtYXhIcDogdGhpcy5zdGF0cy5tYXhIcCxcbiAgICAgIGVuZXJneTogdGhpcy5lbmVyZ3ksXG4gICAgICBtYXhFbmVyZ3k6IHRoaXMuc3RhdHMubWF4RW5lcmd5LFxuICAgICAgZG5hUnVuOiB0aGlzLmRuYVJ1bixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaW5rQ29vbGRvd25SYXRpbzogdGhpcy5zdGF0cy5pbmtDb29sZG93biA+IDAgPyB0aGlzLmlua0Nvb2xkb3duVGltZXIgLyB0aGlzLnN0YXRzLmlua0Nvb2xkb3duIDogMCxcbiAgICAgIGlua1JlYWR5OiB0aGlzLmlua0Nvb2xkb3duVGltZXIgPD0gMCAmJiB0aGlzLmVuZXJneSA+PSB0aGlzLnN0YXRzLmlua0Nvc3QsXG4gICAgICB0dWNrZWQ6IHRoaXMudHVja2VkLFxuICAgICAgaGFzU2hlbGw6IHRoaXMuc3RhdHMuaGFzU2hlbGwsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFJ1bih2aWN0b3J5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSB2aWN0b3J5ID8gJ21pbGVzdG9uZScgOiAnZ2FtZW92ZXInO1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLmRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnJhZGFyR3JhcGhpY3MuY2xlYXIoKTtcbiAgICB0aGlzLmRyYWdHcmFwaGljcy5jbGVhcigpO1xuXG4gICAgY29uc3QgZXAgPSBFUE9DSFNbdGhpcy5lcG9jaEluZGV4XSA/PyBFUE9DSFNbMF07XG4gICAgdGhpcy5idXMuZW1pdCgnZG5hQmFua2VkJywgdGhpcy5kbmFSdW4sIE1hdGguZmxvb3IodGhpcy5zY29yZSksIHRoaXMuc3Vydml2YWxTZWMsIHRoaXMuZXBvY2hJbmRleCk7XG4gICAgdGhpcy5idXMuZW1pdCgncnVuRW5kZWQnLCB7XG4gICAgICB2aWN0b3J5LFxuICAgICAgZXBvY2hOYW1lOiBlcC5uYW1lLFxuICAgICAgc3Vydml2YWxTZWM6IHRoaXMuc3Vydml2YWxTZWMsXG4gICAgICBkbmFFYXJuZWQ6IHRoaXMuZG5hUnVuLFxuICAgICAgc2NvcmU6IE1hdGguZmxvb3IodGhpcy5zY29yZSksXG4gICAgICBiZXN0VGltZVNlYzogTWF0aC5tYXgodGhpcy5zYXZlLmJlc3RUaW1lU2VjLCB0aGlzLnN1cnZpdmFsU2VjKSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXREZWJ1Z1N0YXRlKCkge1xuICAgIGNvbnN0IGVwID0gRVBPQ0hTW3RoaXMuZXBvY2hJbmRleF0gPz8gRVBPQ0hTWzBdO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGguZmxvb3IodGhpcy5zY29yZSksXG4gICAgICBsaXZlczogdGhpcy5ocCA+IDAgPyAxIDogMCxcbiAgICAgIGhwOiBNYXRoLnJvdW5kKHRoaXMuaHApLFxuICAgICAgbWF4SHA6IHRoaXMuc3RhdHM/Lm1heEhwID8/IDEwMCxcbiAgICAgIGVuZXJneTogTWF0aC5yb3VuZCh0aGlzLmVuZXJneSksXG4gICAgICBtYXhFbmVyZ3k6IHRoaXMuc3RhdHM/Lm1heEVuZXJneSA/PyAxMDAsXG4gICAgICBkbmFCYW5rOiB0aGlzLnNhdmU/LmRuYUJhbmsgPz8gMCxcbiAgICAgIGRuYVJ1bjogdGhpcy5kbmFSdW4sXG4gICAgICBlcG9jaEluZGV4OiB0aGlzLmVwb2NoSW5kZXgsXG4gICAgICBlcG9jaE5hbWU6IGVwLm5hbWUsXG4gICAgICBzdXJ2aXZhbFNlYzogTnVtYmVyKHRoaXMuc3Vydml2YWxTZWMudG9GaXhlZCgyKSksXG4gICAgICB0dWNrZWQ6IHRoaXMudHVja2VkLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJYKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBsYXllclkpLFxuICAgICAgICB2eDogTWF0aC5yb3VuZCh0aGlzLnBsYXllclZ4KSxcbiAgICAgICAgdnk6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJWeSksXG4gICAgICB9LFxuICAgICAgZW5lbWllc0NvdW50OiB0aGlzLmVuZW1pZXMubGVuZ3RoLFxuICAgICAgZXF1aXBwZWQ6IHsgLi4uKHRoaXMuc2F2ZT8uZXF1aXBwZWQgPz8geyBleWVzOiAxLCBzaGVsbDogMSwgbGltYnM6IDEsIGZpbnM6IDEgfSkgfSBhcyBCb2R5UGxhbkNvbmZpZyxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHsgQm9keVBsYW5Db25maWcsIEVwb2NoRGVmLCBNdXRhdGlvbkRlZiwgT3JnYW5pc21TdGF0cywgU2F2ZURhdGEsIFRyYWl0RGVmLCBUcmFpdElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9TSVpFID0gMjQwMDtcbmV4cG9ydCBjb25zdCBNSUxFU1RPTkVfVElNRV9TRUMgPSAxMzA7IC8vIDI6MTAgc3Vydml2YWwgbWlsZXN0b25lXG5cbmV4cG9ydCBjb25zdCBUUkFJVF9MSVNUOiBUcmFpdERlZltdID0gW1xuICB7XG4gICAgaWQ6ICdleWVzJyxcbiAgICBuYW1lOiAnQ29tcG91bmQgRXllcycsXG4gICAgc2hvcnREZXNjOiAnV2lkZW5zIHJlZWYgRk9WLCByZXZlYWxzIGVhcmx5IHByZWRhdG9yIGFycm93cyAmIGhpZ2hsaWdodHMgRE5BIHNoYXJkcy4nLFxuICAgIHRpZXJFbmVyZ3lDb3N0OiBbMCwgMTUsIDI1LCAzNV0sXG4gICAgdW5sb2NrRG5hQ29zdDogWzAsIDAsIDEyLCAyNl0sXG4gICAgYWNjZW50Q29sb3I6ICcjNDhkYmQ0JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2hlbGwnLFxuICAgIG5hbWU6ICdNaW5lcmFsaXplZCBTaGVsbCcsXG4gICAgc2hvcnREZXNjOiAnQWRkcyBnZW9tZXRyaWMgYXJtb3IgcGxhdGVzLCBib29zdHMgSFAgJiB1bmxvY2tzIGhlYXZ5IFNoZWxsIFR1Y2sgZGVmZW5zZS4nLFxuICAgIHRpZXJFbmVyZ3lDb3N0OiBbMCwgMjAsIDM1LCA1MF0sXG4gICAgdW5sb2NrRG5hQ29zdDogWzAsIDAsIDE0LCAzMF0sXG4gICAgYWNjZW50Q29sb3I6ICcjZjViOTQyJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGltYnMnLFxuICAgIG5hbWU6ICdTZWdtZW50ZWQgTGltYnMnLFxuICAgIHNob3J0RGVzYzogJ0FkZHMgYXJ0aWN1bGF0ZWQgc2N1dHRsaW5nIGxlZ3MgZm9yIGNyaXNwIGFnaWxpdHkgJiBsb3dlciB0cmF2ZWwgZHJhaW4uJyxcbiAgICB0aWVyRW5lcmd5Q29zdDogWzAsIDE1LCAyNSwgMzVdLFxuICAgIHVubG9ja0RuYUNvc3Q6IFswLCAwLCAxMiwgMjZdLFxuICAgIGFjY2VudENvbG9yOiAnI2ZmOGY1YycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZpbnMnLFxuICAgIG5hbWU6ICdBY3RpdmUgRmlucycsXG4gICAgc2hvcnREZXNjOiAnQWRkcyB1bmR1bGF0aW5nIHNpZGUgZmlucyBmb3IgZmFzdCBzd2ltIGJ1cnN0cyAmIGZhc3RlciBJbmsgQ2xvdWQgcmVjb3ZlcnkuJyxcbiAgICB0aWVyRW5lcmd5Q29zdDogWzAsIDIwLCAzMCwgNDVdLFxuICAgIHVubG9ja0RuYUNvc3Q6IFswLCAwLCAxNCwgMjhdLFxuICAgIGFjY2VudENvbG9yOiAnIzdiZjFhOCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFJBSVRfTUFQOiBSZWNvcmQ8VHJhaXRJZCwgVHJhaXREZWY+ID0ge1xuICBleWVzOiBUUkFJVF9MSVNUWzBdLFxuICBzaGVsbDogVFJBSVRfTElTVFsxXSxcbiAgbGltYnM6IFRSQUlUX0xJU1RbMl0sXG4gIGZpbnM6IFRSQUlUX0xJU1RbM10sXG59O1xuXG5leHBvcnQgY29uc3QgTVVUQVRJT05TOiBNdXRhdGlvbkRlZltdID0gW1xuICB7XG4gICAgaWQ6ICdtZXRhYm9saWNFeHBhbnNpb24nLFxuICAgIG5hbWU6ICdNZXRhYm9saWMgRXhwYW5zaW9uJyxcbiAgICBkZXNjOiAnKzIwIE1heCBFbmVyZ3kgQnVkZ2V0IGluIExhYiAmICsxNSBSZWVmIEVuZXJneScsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgZG5hQ29zdHM6IFsxNSwgMzAsIDUwXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW5rUG90ZW5jeScsXG4gICAgbmFtZTogJ0luayBTYWMgUG90ZW5jeScsXG4gICAgZGVzYzogJysyNSUgSW5rIENsb3VkIHJhZGl1cyAmIGxvbmdlciBwcmVkYXRvciBjb25mdXNpb24nLFxuICAgIG1heExldmVsOiAzLFxuICAgIGRuYUNvc3RzOiBbMTQsIDI4LCA0Nl0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRVBPQ0hTOiBFcG9jaERlZltdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJ0Vwb2NoIEk6IEVkaWFjYXJhbiBEYXduJyxcbiAgICBzaG9ydE5hbWU6ICdFcG9jaCBJJyxcbiAgICBzdGFydFRpbWVTZWM6IDAsXG4gICAgc3VidGl0bGU6ICdHcmF6ZSBncmVlbiBtaWNyb2JpYWwgbWF0cyAmIGNhdGNoIHNtYWxsIFRyaWxvYml0ZXMgZm9yIEROQSBzaGFyZHMuJyxcbiAgICBkbmFCb251czogMCxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIG5hbWU6ICdFcG9jaCBJSTogVGhlIEdyZWF0IEV5ZXNpZ2h0IEJvb20nLFxuICAgIHNob3J0TmFtZTogJ0Vwb2NoIElJJyxcbiAgICBzdGFydFRpbWVTZWM6IDI1LFxuICAgIHN1YnRpdGxlOiAnUHJlZGF0b3IgdmlzaW9uIGV2b2x2ZXMhIFN0YWxrZXIgVHJpbG9iaXRlcyBub3cgaHVudCBvbiBzaWdodC4nLFxuICAgIGRuYUJvbnVzOiA4LFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgbmFtZTogJ0Vwb2NoIElJSTogQXJtb3JlZCBBcm1zIFJhY2UnLFxuICAgIHNob3J0TmFtZTogJ0Vwb2NoIElJSScsXG4gICAgc3RhcnRUaW1lU2VjOiA1NSxcbiAgICBzdWJ0aXRsZTogJ1NwaWt5IEhhbGx1Y2lnZW5pYSAmIENoYXJnZXIgVHJpbG9iaXRlcyBzd2FybSEgVXNlIEluayBDbG91ZCAmIFNoZWxsIFR1Y2suJyxcbiAgICBkbmFCb251czogMTQsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICBuYW1lOiAnRXBvY2ggSVY6IEFwZXggQW5vbWFsb2NhcmlzIFJlaWduJyxcbiAgICBzaG9ydE5hbWU6ICdFcG9jaCBJVicsXG4gICAgc3RhcnRUaW1lU2VjOiA5MCxcbiAgICBzdWJ0aXRsZTogJ0dpYW50IHNlZ21lbnRlZCBBbm9tYWxvY2FyaXMgYXBleCBwcmVkYXRvcnMgZW50ZXIgdGhlIENhbWJyaWFuIHJlZWYhJyxcbiAgICBkbmFCb251czogMjAsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgZG5hQmFuazogMTIsIC8vIFN0YXJ0IHdpdGggZW5vdWdoIEROQSB0byB0cnkgYW4gaW1tZWRpYXRlIG11dGF0aW9uIG9yIHNhdmUgZm9yIFRpZXIgMlxuICB1bmxvY2tlZFRpZXJzOiB7XG4gICAgZXllczogMSxcbiAgICBzaGVsbDogMSxcbiAgICBsaW1iczogMSxcbiAgICBmaW5zOiAxLFxuICB9LFxuICBlcXVpcHBlZDoge1xuICAgIGV5ZXM6IDEsXG4gICAgc2hlbGw6IDEsXG4gICAgbGltYnM6IDEsXG4gICAgZmluczogMSxcbiAgfSxcbiAgbXV0YXRpb25zOiB7XG4gICAgbWV0YWJvbGljRXhwYW5zaW9uOiAwLFxuICAgIGlua1BvdGVuY3k6IDAsXG4gIH0sXG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFRpbWVTZWM6IDAsXG4gIGJlc3RFcG9jaEluZGV4OiAwLFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldEJ1ZGdldE1heChzYXZlOiBTYXZlRGF0YSk6IG51bWJlciB7XG4gIHJldHVybiAxMDAgKyBzYXZlLm11dGF0aW9ucy5tZXRhYm9saWNFeHBhbnNpb24gKiAyMDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEJ1ZGdldFVzZWQocGxhbjogQm9keVBsYW5Db25maWcpOiBudW1iZXIge1xuICByZXR1cm4gKFxuICAgIFRSQUlUX01BUC5leWVzLnRpZXJFbmVyZ3lDb3N0W3BsYW4uZXllc10gK1xuICAgIFRSQUlUX01BUC5zaGVsbC50aWVyRW5lcmd5Q29zdFtwbGFuLnNoZWxsXSArXG4gICAgVFJBSVRfTUFQLmxpbWJzLnRpZXJFbmVyZ3lDb3N0W3BsYW4ubGltYnNdICtcbiAgICBUUkFJVF9NQVAuZmlucy50aWVyRW5lcmd5Q29zdFtwbGFuLmZpbnNdXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlT3JnYW5pc21TdGF0cyhwbGFuOiBCb2R5UGxhbkNvbmZpZywgc2F2ZTogU2F2ZURhdGEpOiBPcmdhbmlzbVN0YXRzIHtcbiAgY29uc3QgYnVkZ2V0TWF4ID0gZ2V0QnVkZ2V0TWF4KHNhdmUpO1xuICBjb25zdCBidWRnZXRVc2VkID0gZ2V0QnVkZ2V0VXNlZChwbGFuKTtcbiAgY29uc3QgbWF4SHAgPSAxMDAgKyBwbGFuLnNoZWxsICogMzA7XG4gIGNvbnN0IG1heEVuZXJneSA9IDEwMCArIHNhdmUubXV0YXRpb25zLm1ldGFib2xpY0V4cGFuc2lvbiAqIDE1O1xuICBjb25zdCBhcm1vclJlZHVjdGlvbiA9IFswLCAwLjE0LCAwLjI4LCAwLjQyXVtwbGFuLnNoZWxsXSA/PyAwO1xuICBjb25zdCB0dWNrRGFtYWdlUmVkdWN0aW9uID0gWzAuMzUsIDAuNzIsIDAuODIsIDAuOTBdW3BsYW4uc2hlbGxdID8/IDAuMzU7XG4gIGNvbnN0IG1vdmVTcGVlZCA9IDE2NSArIHBsYW4ubGltYnMgKiAyOCArIHBsYW4uZmlucyAqIDM0O1xuICBjb25zdCB0dXJuUmF0ZSA9IDUuNSArIHBsYW4ubGltYnMgKiAxLjQgKyBwbGFuLmZpbnMgKiAwLjg7XG4gIGNvbnN0IHZpc2lvblpvb20gPSBbMS4wNiwgMC45NiwgMC44NywgMC43OF1bcGxhbi5leWVzXSA/PyAwLjk2O1xuICBjb25zdCByYWRhclJhbmdlID0gWzI2MCwgNDgwLCA2ODAsIDkyMF1bcGxhbi5leWVzXSA/PyA0ODA7XG5cbiAgLy8gSGlnaGVyIHRvdGFsIG1hc3MvdHJhaXRzIHNsaWdodGx5IHJhaXNlIG1ldGFib2xpYyB1cGtlZXAsIG1pdGlnYXRlZCBieSBTZWdtZW50ZWQgTGltYnNcbiAgY29uc3QgdHJhaXRNYXNzID0gcGxhbi5leWVzICsgcGxhbi5zaGVsbCArIHBsYW4ubGltYnMgKyBwbGFuLmZpbnM7XG4gIGNvbnN0IHBhc3NpdmVEcmFpblBlclNlYyA9IDEuNiArIHRyYWl0TWFzcyAqIDAuMTY7XG4gIGNvbnN0IG1vdmVEcmFpblBlclNlYyA9IE1hdGgubWF4KDEuMiwgMy4yICsgcGxhbi5maW5zICogMC40NSAtIHBsYW4ubGltYnMgKiAwLjU1KTtcblxuICBjb25zdCBpbmtDb3N0ID0gMTg7XG4gIGNvbnN0IGlua0Nvb2xkb3duID0gTWF0aC5tYXgoMi42LCA1LjIgLSBwbGFuLmZpbnMgKiAwLjY1KTtcbiAgY29uc3QgaW5rUmFkaXVzID0gMTE1ICogKDEgKyBzYXZlLm11dGF0aW9ucy5pbmtQb3RlbmN5ICogMC4yMik7XG4gIGNvbnN0IGlua0R1cmF0aW9uID0gNC4yICsgc2F2ZS5tdXRhdGlvbnMuaW5rUG90ZW5jeSAqIDEuMTtcblxuICByZXR1cm4ge1xuICAgIG1heEhwLFxuICAgIG1heEVuZXJneSxcbiAgICBidWRnZXRVc2VkLFxuICAgIGJ1ZGdldE1heCxcbiAgICBhcm1vclJlZHVjdGlvbixcbiAgICB0dWNrRGFtYWdlUmVkdWN0aW9uLFxuICAgIG1vdmVTcGVlZCxcbiAgICB0dXJuUmF0ZSxcbiAgICB2aXNpb25ab29tLFxuICAgIHJhZGFyUmFuZ2UsXG4gICAgcGFzc2l2ZURyYWluUGVyU2VjLFxuICAgIG1vdmVEcmFpblBlclNlYyxcbiAgICBpbmtDb3N0LFxuICAgIGlua0Nvb2xkb3duLFxuICAgIGlua1JhZGl1cyxcbiAgICBpbmtEdXJhdGlvbixcbiAgICBoYXNTaGVsbDogcGxhbi5zaGVsbCA+IDAsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRUaW1lKHNlY29uZHM6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IHMgPSBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHNlY29uZHMpKTtcbiAgY29uc3QgbSA9IE1hdGguZmxvb3IocyAvIDYwKTtcbiAgY29uc3QgcmVtID0gcyAlIDYwO1xuICByZXR1cm4gYCR7U3RyaW5nKG0pLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKHJlbSkucGFkU3RhcnQoMiwgJzAnKX1gO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvZHlQbGFuQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRHJhd0NyZWF0dXJlUGFyYW1zIHtcbiAgcGxhbjogQm9keVBsYW5Db25maWc7XG4gIHBoYXNlOiBudW1iZXI7ICAgICAgLy8gY29udGludW91cyBhbmltYXRpb24gY2xvY2tcbiAgc3BlZWRSYXRpbzogbnVtYmVyOyAvLyAwLi4xXG4gIHR1Y2tlZDogYm9vbGVhbjtcbiAgaHVydEZsYXNoOiBudW1iZXI7ICAvLyAwLi4xXG4gIHNjYWxlPzogbnVtYmVyO1xufVxuXG4vKipcbiAqIERyYXcgdGhlIGN1c3RvbWl6YWJsZSBnZW9tZXRyaWMgQ2FtYnJpYW4gb3JnYW5pc20gb250byBhIDJEIENhbnZhcyBjb250ZXh0XG4gKiAodXNlZCBmb3IgdGhlIGxpdmUgQm9keS1QbGFuIExhYiBNaXhlciBwcmV2aWV3KS4gQ3JlYXR1cmUgZmFjZXMgVVAgKC1ZKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRyYXdDcmVhdHVyZUNhbnZhczJEKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgY3g6IG51bWJlcixcbiAgY3k6IG51bWJlcixcbiAgcGFyYW1zOiBEcmF3Q3JlYXR1cmVQYXJhbXNcbik6IHZvaWQge1xuICBjb25zdCB7IHBsYW4sIHBoYXNlLCBzcGVlZFJhdGlvLCB0dWNrZWQsIHNjYWxlID0gMSB9ID0gcGFyYW1zO1xuICBjdHguc2F2ZSgpO1xuICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gIGN0eC5zY2FsZShzY2FsZSwgc2NhbGUpO1xuXG4gIGNvbnN0IHdpZ2dsZSA9IHR1Y2tlZCA/IDAgOiBNYXRoLnNpbihwaGFzZSAqICg1ICsgc3BlZWRSYXRpbyAqIDYpKSAqICgwLjE0ICsgc3BlZWRSYXRpbyAqIDAuMjUpO1xuXG4gIC8vIDEuIENvbXBvdW5kIEV5ZXMgdmlzaW9uIGFyYyAoc3VidGxlIGZvcndhcmQgY29uZSlcbiAgaWYgKHBsYW4uZXllcyA+IDAgJiYgIXR1Y2tlZCkge1xuICAgIGNvbnN0IGFyY1JhZGl1cyA9IDQyICsgcGxhbi5leWVzICogMTY7XG4gICAgY29uc3Qgc3ByZWFkID0gMC40MiArIHBsYW4uZXllcyAqIDAuMTQ7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAtMTQsIDQsIDAsIC0xNCwgYXJjUmFkaXVzKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg3MiwgMjE5LCAyMTIsIDAuMjgpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNzIsIDIxOSwgMjEyLCAwLjApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgLTE0KTtcbiAgICBjdHguYXJjKDAsIC0xNCwgYXJjUmFkaXVzLCAtTWF0aC5QSSAvIDIgLSBzcHJlYWQsIC1NYXRoLlBJIC8gMiArIHNwcmVhZCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICAvLyAyLiBTZWdtZW50ZWQgTGltYnMgKGFydGljdWxhdGVkIGdlb21ldHJpYyBzY3V0dGxpbmcgbGVncylcbiAgaWYgKHBsYW4ubGltYnMgPiAwKSB7XG4gICAgY29uc3QgcGFpcnMgPSBwbGFuLmxpbWJzICogMjsgLy8gMiwgNCwgNiBwYWlyc1xuICAgIGNvbnN0IGxlZ0xlbiA9IHR1Y2tlZCA/IDEwIDogMTggKyBwbGFuLmxpbWJzICogNDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmOWU2NCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuMjtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBhaXJzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBwYWlycyA9PT0gMSA/IDAuNSA6IGkgLyAocGFpcnMgLSAxKTtcbiAgICAgIGNvbnN0IHkgPSAtMTIgKyB0ICogMzQ7XG4gICAgICBjb25zdCBzdHJpZGUgPSB0dWNrZWQgPyAwIDogTWF0aC5zaW4ocGhhc2UgKiA5ICsgaSAqIDEuNCkgKiAoNCArIHNwZWVkUmF0aW8gKiA1KTtcbiAgICAgIGZvciAoY29uc3Qgc2lkZSBvZiBbLTEsIDFdKSB7XG4gICAgICAgIGNvbnN0IGtuZWVYID0gc2lkZSAqICgxNiArIGxlZ0xlbiAqIDAuNTUpO1xuICAgICAgICBjb25zdCBrbmVlWSA9IHkgKyBzdHJpZGUgKiBzaWRlICogMC42O1xuICAgICAgICBjb25zdCBmb290WCA9IHNpZGUgKiAoMTYgKyBsZWdMZW4pO1xuICAgICAgICBjb25zdCBmb290WSA9IHkgKyA1ICsgc3RyaWRlICogc2lkZTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHNpZGUgKiAxMiwgeSk7XG4gICAgICAgIGN0eC5saW5lVG8oa25lZVgsIGtuZWVZKTtcbiAgICAgICAgY3R4LmxpbmVUbyhmb290WCwgZm9vdFkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gSm9pbnQgZG90XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZTI5YSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhrbmVlWCwga25lZVksIDIuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIDMuIEFjdGl2ZSBGaW5zICh1bmR1bGF0aW5nIGdlb21ldHJpYyBkaWFtb25kL3JpYmJvbiBzaWRlIGxvYmVzKVxuICBpZiAocGxhbi5maW5zID4gMCkge1xuICAgIGNvbnN0IGZpblBhaXJzID0gcGxhbi5maW5zOyAvLyAxLi4zIHBhaXJzXG4gICAgY29uc3QgZmluU3BhbiA9IHR1Y2tlZCA/IDEyIDogMjQgKyBwbGFuLmZpbnMgKiA4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZmluUGFpcnM7IGkrKykge1xuICAgICAgY29uc3QgeSA9IC02ICsgaSAqIDE0O1xuICAgICAgY29uc3Qgc3dlZXAgPSB0dWNrZWQgPyAwIDogTWF0aC5zaW4ocGhhc2UgKiA4IC0gaSAqIDEuMSkgKiAoNiArIHNwZWVkUmF0aW8gKiA2KTtcbiAgICAgIGZvciAoY29uc3Qgc2lkZSBvZiBbLTEsIDFdKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMjMsIDI0MSwgMTY4LCAwLjcyKSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZDRmZmU0JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHNpZGUgKiAxMiwgeSAtIDYpO1xuICAgICAgICBjdHgubGluZVRvKHNpZGUgKiAoMTQgKyBmaW5TcGFuKSwgeSArIHN3ZWVwKTtcbiAgICAgICAgY3R4LmxpbmVUbyhzaWRlICogKDEwICsgZmluU3BhbiAqIDAuNjUpLCB5ICsgMTEgKyBzd2VlcCAqIDAuNSk7XG4gICAgICAgIGN0eC5saW5lVG8oc2lkZSAqIDExLCB5ICsgNyk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cbiAgICAvLyBHZW9tZXRyaWMgdGFpbCBmaW5cbiAgICBjb25zdCB0YWlsV2FnID0gdHVja2VkID8gMCA6IE1hdGguc2luKHBoYXNlICogMTApICogKDUgKyBzcGVlZFJhdGlvICogNik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcyLCAyMTksIDIxMiwgMC44NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIDI2KTtcbiAgICBjdHgubGluZVRvKC0xMCAtIHBsYW4uZmlucyAqIDMgKyB0YWlsV2FnLCA0MiArIHBsYW4uZmlucyAqIDQpO1xuICAgIGN0eC5saW5lVG8odGFpbFdhZyAqIDAuNSwgMzYgKyBwbGFuLmZpbnMgKiAyKTtcbiAgICBjdHgubGluZVRvKDEwICsgcGxhbi5maW5zICogMyArIHRhaWxXYWcsIDQyICsgcGxhbi5maW5zICogNCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICAvLyA0LiBDb3JlIEdlb21ldHJpYyBTZWdtZW50ZWQgT3JnYW5pc20gQm9keVxuICBjb25zdCBib2R5U2NhbGVYID0gdHVja2VkID8gMS4xOCA6IDEuMDtcbiAgY29uc3QgYm9keVNjYWxlWSA9IHR1Y2tlZCA/IDAuODQgOiAxLjA7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5zY2FsZShib2R5U2NhbGVYLCBib2R5U2NhbGVZKTtcblxuICAvLyBTb2Z0IGJpb2x1bWluZXNjZW50IGNvcmVcbiAgY3R4LmZpbGxTdHlsZSA9ICcjMWJiM2I4JztcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyNhOGZmZmInO1xuICBjdHgubGluZVdpZHRoID0gMjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDAsIC0yOCk7XG4gIGN0eC5saW5lVG8oMTYsIC0xMik7XG4gIGN0eC5saW5lVG8oMTQgKyB3aWdnbGUgKiA4LCAxNik7XG4gIGN0eC5saW5lVG8oMCArIHdpZ2dsZSAqIDEwLCAzMCk7XG4gIGN0eC5saW5lVG8oLTE0ICsgd2lnZ2xlICogOCwgMTYpO1xuICBjdHgubGluZVRvKC0xNiwgLTEyKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gSW5uZXIgZG9yc2FsIHNwaW5lIGNoZXZyb25cbiAgY3R4LmZpbGxTdHlsZSA9ICcjMGQ1ZTZlJztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDAsIC0yMCk7XG4gIGN0eC5saW5lVG8oOCwgLTYpO1xuICBjdHgubGluZVRvKDYsIDE2KTtcbiAgY3R4LmxpbmVUbygwLCAyMik7XG4gIGN0eC5saW5lVG8oLTYsIDE2KTtcbiAgY3R4LmxpbmVUbygtOCwgLTYpO1xuICBjdHguY2xvc2VQYXRoKCk7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gNS4gTWluZXJhbGl6ZWQgU2hlbGwgKG92ZXJsYXBwaW5nIGZhY2V0ZWQgZ2VvbWV0cmljIGRvcnNhbCBhcm1vciBwbGF0ZXMpXG4gIGlmIChwbGFuLnNoZWxsID4gMCkge1xuICAgIGNvbnN0IHBsYXRlcyA9IDIgKyBwbGFuLnNoZWxsOyAvLyAzLi41IHBsYXRlc1xuICAgIGNvbnN0IHdpZHRoQm9vc3QgPSBwbGFuLnNoZWxsICogMyArICh0dWNrZWQgPyA2IDogMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwbGF0ZXM7IGkrKykge1xuICAgICAgY29uc3QgcHkgPSAtMTYgKyBpICogKDM0IC8gcGxhdGVzKTtcbiAgICAgIGNvbnN0IHB3ID0gKDE3ICsgd2lkdGhCb29zdCkgKiAoMSAtIE1hdGguYWJzKGkgLSAxKSAqIDAuMTIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGkgJSAyID09PSAwID8gJyNmNWI5NDInIDogJyNkOTgzMjQnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmYwYzInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgcHkgLSA4KTtcbiAgICAgIGN0eC5saW5lVG8ocHcsIHB5KTtcbiAgICAgIGN0eC5saW5lVG8ocHcgKiAwLjc4LCBweSArIDkpO1xuICAgICAgY3R4LmxpbmVUbygwLCBweSArIDUpO1xuICAgICAgY3R4LmxpbmVUbygtcHcgKiAwLjc4LCBweSArIDkpO1xuICAgICAgY3R4LmxpbmVUbygtcHcsIHB5KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gNi4gQ29tcG91bmQgRXllcyAoZmFjZXRlZCBnZW9tZXRyaWMgc3RhbGtlZCBleWVzKVxuICBpZiAocGxhbi5leWVzID4gMCkge1xuICAgIGNvbnN0IGV5ZVIgPSA0LjIgKyBwbGFuLmV5ZXMgKiAxLjQ7XG4gICAgY29uc3Qgc3RhbGtYID0gOSArIHBsYW4uZXllcyAqIDIuNTtcbiAgICBjb25zdCBzdGFsa1kgPSAtMjAgLSBwbGFuLmV5ZXMgKiAxLjg7XG4gICAgZm9yIChjb25zdCBzaWRlIG9mIFstMSwgMV0pIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjN2VmOWYzJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHNpZGUgKiA2LCAtMTYpO1xuICAgICAgY3R4LmxpbmVUbyhzaWRlICogc3RhbGtYLCBzdGFsa1kpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBGYWNldGVkIGhleGFnb25hbCBleWVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjViOCc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzEyM2Q0OSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA2OyBrKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChrICogTWF0aC5QSSkgLyAzO1xuICAgICAgICBjb25zdCBleCA9IHNpZGUgKiBzdGFsa1ggKyBNYXRoLmNvcyhhKSAqIGV5ZVI7XG4gICAgICAgIGNvbnN0IGV5ID0gc3RhbGtZICsgTWF0aC5zaW4oYSkgKiBleWVSO1xuICAgICAgICBpZiAoayA9PT0gMCkgY3R4Lm1vdmVUbyhleCwgZXkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oZXgsIGV5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFB1cGlsIGdsaW50XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwNzIyMmInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzaWRlICogc3RhbGtYLCBzdGFsa1kgLSAxLCBleWVSICogMC4zOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgLy8gU2ltcGxlIHByaW1pdGl2ZSBleWVzcG90c1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA3MjIyYic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoLTUsIC0xOCwgMi4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmFyYyg1LCAtMTgsIDIuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIFNoZWxsIHR1Y2sgZGVmZW5zaXZlIHNoaWVsZCByaW5nXG4gIGlmICh0dWNrZWQpIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBwbGFuLnNoZWxsID4gMCA/ICdyZ2JhKDI0NSwgMTg1LCA2NiwgMC44NSknIDogJ3JnYmEoMTU1LCAxOTcsIDIwMiwgMC42KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnNldExpbmVEYXNoKFs3LCA1XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgMzQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbi8qKlxuICogRHJhdyB0aGUgY3VzdG9taXphYmxlIGdlb21ldHJpYyBDYW1icmlhbiBvcmdhbmlzbSBvbnRvIGEgUGhhc2VyIEdyYXBoaWNzIG9iamVjdFxuICogKGNlbnRlcmVkIGF0IDAsMCwgZmFjaW5nIFVQID0gLVkpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZHJhd0NyZWF0dXJlUGhhc2VyKFxuICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gIHBhcmFtczogRHJhd0NyZWF0dXJlUGFyYW1zXG4pOiB2b2lkIHtcbiAgY29uc3QgeyBwbGFuLCBwaGFzZSwgc3BlZWRSYXRpbywgdHVja2VkLCBodXJ0Rmxhc2ggfSA9IHBhcmFtcztcbiAgZy5jbGVhcigpO1xuXG4gIGNvbnN0IHdpZ2dsZSA9IHR1Y2tlZCA/IDAgOiBNYXRoLnNpbihwaGFzZSAqICg1ICsgc3BlZWRSYXRpbyAqIDYpKSAqICgwLjE0ICsgc3BlZWRSYXRpbyAqIDAuMjQpO1xuICBjb25zdCBmbGFzaFdoaXRlID0gaHVydEZsYXNoID4gMC4yNTtcblxuICAvLyAxLiBDb21wb3VuZCBFeWVzIGZvcndhcmQgdmlzaW9uIGFyY1xuICBpZiAocGxhbi5leWVzID4gMCAmJiAhdHVja2VkKSB7XG4gICAgY29uc3QgYXJjUmFkaXVzID0gNTIgKyBwbGFuLmV5ZXMgKiAyMjtcbiAgICBjb25zdCBzcHJlYWQgPSAwLjQyICsgcGxhbi5leWVzICogMC4xNDtcbiAgICBnLmZpbGxTdHlsZSgweDQ4ZGJkNCwgMC4xMiArIHBsYW4uZXllcyAqIDAuMDMpO1xuICAgIGcuc2xpY2UoMCwgLTE0LCBhcmNSYWRpdXMsIC1NYXRoLlBJIC8gMiAtIHNwcmVhZCwgLU1hdGguUEkgLyAyICsgc3ByZWFkLCBmYWxzZSk7XG4gICAgZy5maWxsUGF0aCgpO1xuICB9XG5cbiAgLy8gMi4gU2VnbWVudGVkIExpbWJzXG4gIGlmIChwbGFuLmxpbWJzID4gMCkge1xuICAgIGNvbnN0IHBhaXJzID0gcGxhbi5saW1icyAqIDI7XG4gICAgY29uc3QgbGVnTGVuID0gdHVja2VkID8gOSA6IDE2ICsgcGxhbi5saW1icyAqIDQ7XG4gICAgZy5saW5lU3R5bGUoMywgZmxhc2hXaGl0ZSA/IDB4ZmZmZmZmIDogMHhmZjllNjQsIDEpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGFpcnM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IHBhaXJzID09PSAxID8gMC41IDogaSAvIChwYWlycyAtIDEpO1xuICAgICAgY29uc3QgeSA9IC0xMSArIHQgKiAzMDtcbiAgICAgIGNvbnN0IHN0cmlkZSA9IHR1Y2tlZCA/IDAgOiBNYXRoLnNpbihwaGFzZSAqIDEwICsgaSAqIDEuNDUpICogKDQgKyBzcGVlZFJhdGlvICogNSk7XG4gICAgICBmb3IgKGNvbnN0IHNpZGUgb2YgWy0xLCAxXSkge1xuICAgICAgICBjb25zdCBrbmVlWCA9IHNpZGUgKiAoMTQgKyBsZWdMZW4gKiAwLjU1KTtcbiAgICAgICAgY29uc3Qga25lZVkgPSB5ICsgc3RyaWRlICogc2lkZSAqIDAuNjtcbiAgICAgICAgY29uc3QgZm9vdFggPSBzaWRlICogKDE0ICsgbGVnTGVuKTtcbiAgICAgICAgY29uc3QgZm9vdFkgPSB5ICsgNCArIHN0cmlkZSAqIHNpZGU7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHNpZGUgKiAxMSwgeSk7XG4gICAgICAgIGcubGluZVRvKGtuZWVYLCBrbmVlWSk7XG4gICAgICAgIGcubGluZVRvKGZvb3RYLCBmb290WSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlMjlhLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGtuZWVYLCBrbmVlWSwgMi4yKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyAzLiBBY3RpdmUgRmluc1xuICBpZiAocGxhbi5maW5zID4gMCkge1xuICAgIGNvbnN0IGZpblBhaXJzID0gcGxhbi5maW5zO1xuICAgIGNvbnN0IGZpblNwYW4gPSB0dWNrZWQgPyAxMCA6IDIxICsgcGxhbi5maW5zICogNztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGZpblBhaXJzOyBpKyspIHtcbiAgICAgIGNvbnN0IHkgPSAtNSArIGkgKiAxMztcbiAgICAgIGNvbnN0IHN3ZWVwID0gdHVja2VkID8gMCA6IE1hdGguc2luKHBoYXNlICogOSAtIGkgKiAxLjEpICogKDUgKyBzcGVlZFJhdGlvICogNik7XG4gICAgICBmb3IgKGNvbnN0IHNpZGUgb2YgWy0xLCAxXSkge1xuICAgICAgICBnLmZpbGxTdHlsZShmbGFzaFdoaXRlID8gMHhmZmZmZmYgOiAweDdiZjFhOCwgMC43OCk7XG4gICAgICAgIGcubGluZVN0eWxlKDEuNCwgMHhkNGZmZTQsIDAuOSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHNpZGUgKiAxMSwgeSAtIDUpO1xuICAgICAgICBnLmxpbmVUbyhzaWRlICogKDEzICsgZmluU3BhbiksIHkgKyBzd2VlcCk7XG4gICAgICAgIGcubGluZVRvKHNpZGUgKiAoOSArIGZpblNwYW4gKiAwLjY1KSwgeSArIDEwICsgc3dlZXAgKiAwLjUpO1xuICAgICAgICBnLmxpbmVUbyhzaWRlICogMTAsIHkgKyA2KTtcbiAgICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgICAgZy5maWxsUGF0aCgpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gVGFpbCBmaW5cbiAgICBjb25zdCB0YWlsV2FnID0gdHVja2VkID8gMCA6IE1hdGguc2luKHBoYXNlICogMTEpICogKDUgKyBzcGVlZFJhdGlvICogNik7XG4gICAgZy5maWxsU3R5bGUoZmxhc2hXaGl0ZSA/IDB4ZmZmZmZmIDogMHg0OGRiZDQsIDAuODgpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oMCwgMjIpO1xuICAgIGcubGluZVRvKC05IC0gcGxhbi5maW5zICogMi41ICsgdGFpbFdhZywgMzYgKyBwbGFuLmZpbnMgKiAzLjUpO1xuICAgIGcubGluZVRvKHRhaWxXYWcgKiAwLjUsIDMxICsgcGxhbi5maW5zICogMik7XG4gICAgZy5saW5lVG8oOSArIHBsYW4uZmlucyAqIDIuNSArIHRhaWxXYWcsIDM2ICsgcGxhbi5maW5zICogMy41KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgfVxuXG4gIC8vIDQuIENvcmUgQm9keVxuICBjb25zdCBzeCA9IHR1Y2tlZCA/IDEuMTggOiAxLjA7XG4gIGNvbnN0IHN5ID0gdHVja2VkID8gMC44MiA6IDEuMDtcblxuICBnLmZpbGxTdHlsZShmbGFzaFdoaXRlID8gMHhmZmZmZmYgOiAweDFiYjNiOCwgMSk7XG4gIGcubGluZVN0eWxlKDIsIDB4YThmZmZiLCAxKTtcbiAgZy5iZWdpblBhdGgoKTtcbiAgZy5tb3ZlVG8oMCwgLTI1ICogc3kpO1xuICBnLmxpbmVUbygxNCAqIHN4LCAtMTAgKiBzeSk7XG4gIGcubGluZVRvKCgxMiArIHdpZ2dsZSAqIDYpICogc3gsIDE0ICogc3kpO1xuICBnLmxpbmVUbygod2lnZ2xlICogOCkgKiBzeCwgMjYgKiBzeSk7XG4gIGcubGluZVRvKCgtMTIgKyB3aWdnbGUgKiA2KSAqIHN4LCAxNCAqIHN5KTtcbiAgZy5saW5lVG8oLTE0ICogc3gsIC0xMCAqIHN5KTtcbiAgZy5jbG9zZVBhdGgoKTtcbiAgZy5maWxsUGF0aCgpO1xuICBnLnN0cm9rZVBhdGgoKTtcblxuICAvLyBJbm5lciBkb3JzYWwgc3BpbmVcbiAgZy5maWxsU3R5bGUoMHgwZDVlNmUsIDEpO1xuICBnLmJlZ2luUGF0aCgpO1xuICBnLm1vdmVUbygwLCAtMTcgKiBzeSk7XG4gIGcubGluZVRvKDcgKiBzeCwgLTUgKiBzeSk7XG4gIGcubGluZVRvKDUgKiBzeCwgMTQgKiBzeSk7XG4gIGcubGluZVRvKDAsIDE5ICogc3kpO1xuICBnLmxpbmVUbygtNSAqIHN4LCAxNCAqIHN5KTtcbiAgZy5saW5lVG8oLTcgKiBzeCwgLTUgKiBzeSk7XG4gIGcuY2xvc2VQYXRoKCk7XG4gIGcuZmlsbFBhdGgoKTtcblxuICAvLyA1LiBNaW5lcmFsaXplZCBTaGVsbCBwbGF0ZXNcbiAgaWYgKHBsYW4uc2hlbGwgPiAwKSB7XG4gICAgY29uc3QgcGxhdGVzID0gMiArIHBsYW4uc2hlbGw7XG4gICAgY29uc3Qgd2lkdGhCb29zdCA9IHBsYW4uc2hlbGwgKiAyLjYgKyAodHVja2VkID8gNSA6IDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGxhdGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHB5ID0gKC0xNCArIGkgKiAoMzAgLyBwbGF0ZXMpKSAqIHN5O1xuICAgICAgY29uc3QgcHcgPSAoMTUgKyB3aWR0aEJvb3N0KSAqIHN4ICogKDEgLSBNYXRoLmFicyhpIC0gMSkgKiAwLjEyKTtcbiAgICAgIGcuZmlsbFN0eWxlKGZsYXNoV2hpdGUgPyAweGZmZmZmZiA6IGkgJSAyID09PSAwID8gMHhmNWI5NDIgOiAweGQ5ODMyNCwgMSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmZmMGMyLCAxKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbygwLCBweSAtIDcgKiBzeSk7XG4gICAgICBnLmxpbmVUbyhwdywgcHkpO1xuICAgICAgZy5saW5lVG8ocHcgKiAwLjc4LCBweSArIDggKiBzeSk7XG4gICAgICBnLmxpbmVUbygwLCBweSArIDQgKiBzeSk7XG4gICAgICBnLmxpbmVUbygtcHcgKiAwLjc4LCBweSArIDggKiBzeSk7XG4gICAgICBnLmxpbmVUbygtcHcsIHB5KTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICAvLyA2LiBDb21wb3VuZCBFeWVzXG4gIGlmIChwbGFuLmV5ZXMgPiAwKSB7XG4gICAgY29uc3QgZXllUiA9IDMuOCArIHBsYW4uZXllcyAqIDEuMjU7XG4gICAgY29uc3Qgc3RhbGtYID0gKDggKyBwbGFuLmV5ZXMgKiAyLjIpICogc3g7XG4gICAgY29uc3Qgc3RhbGtZID0gKC0xOCAtIHBsYW4uZXllcyAqIDEuNikgKiBzeTtcbiAgICBmb3IgKGNvbnN0IHNpZGUgb2YgWy0xLCAxXSkge1xuICAgICAgZy5saW5lU3R5bGUoMi4yLCAweDdlZjlmMywgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oc2lkZSAqIDUgKiBzeCwgLTE0ICogc3kpO1xuICAgICAgZy5saW5lVG8oc2lkZSAqIHN0YWxrWCwgc3RhbGtZKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBnLmZpbGxTdHlsZSgweGZmZjViOCwgMSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjQsIDB4MTIzZDQ5LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShzaWRlICogc3RhbGtYLCBzdGFsa1ksIGV5ZVIpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoc2lkZSAqIHN0YWxrWCwgc3RhbGtZLCBleWVSKTtcblxuICAgICAgZy5maWxsU3R5bGUoMHgwNzIyMmIsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHNpZGUgKiBzdGFsa1gsIHN0YWxrWSAtIDAuOCwgZXllUiAqIDAuNCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGcuZmlsbFN0eWxlKDB4MDcyMjJiLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoLTQuNSwgLTE2ICogc3ksIDIpO1xuICAgIGcuZmlsbENpcmNsZSg0LjUsIC0xNiAqIHN5LCAyKTtcbiAgfVxuXG4gIC8vIDcuIFNoZWxsIFR1Y2sgZGVmZW5zaXZlIHJpbmdcbiAgaWYgKHR1Y2tlZCkge1xuICAgIGcubGluZVN0eWxlKDMsIHBsYW4uc2hlbGwgPiAwID8gMHhmNWI5NDIgOiAweDliYzVjYSwgMC44NSk7XG4gICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgMzEgKyBwbGFuLnNoZWxsICogMik7XG4gICAgZy5maWxsU3R5bGUocGxhbi5zaGVsbCA+IDAgPyAweGY1Yjk0MiA6IDB4OWJjNWNhLCAwLjE0KTtcbiAgICBnLmZpbGxDaXJjbGUoMCwgMCwgMzEgKyBwbGFuLnNoZWxsICogMik7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBnZXRCdWRnZXRNYXgsIGdldEJ1ZGdldFVzZWQgfSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQgeyBCb2R5UGxhbkNvbmZpZywgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnY2FtYnJpYW5fbGFiX3NhdmVfdjEnO1xuXG5mdW5jdGlvbiBjbGFtcFRpZXIodmFsOiB1bmtub3duLCBtYXggPSAzKTogbnVtYmVyIHtcbiAgY29uc3QgbiA9IHR5cGVvZiB2YWwgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZSh2YWwpID8gTWF0aC5mbG9vcih2YWwpIDogMDtcbiAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgubWluKG1heCwgbikpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaHlkcmF0ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCByID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICBjb25zdCB1bmxvY2tlZFJhdyA9IChyLnVubG9ja2VkVGllcnMgPz8ge30pIGFzIFBhcnRpYWw8Qm9keVBsYW5Db25maWc+O1xuICBjb25zdCBlcXVpcHBlZFJhdyA9IChyLmVxdWlwcGVkID8/IHt9KSBhcyBQYXJ0aWFsPEJvZHlQbGFuQ29uZmlnPjtcbiAgY29uc3QgbXV0UmF3ID0gKHIubXV0YXRpb25zID8/IHt9KSBhcyBQYXJ0aWFsPFNhdmVEYXRhWydtdXRhdGlvbnMnXT47XG5cbiAgY29uc3QgdW5sb2NrZWRUaWVyczogQm9keVBsYW5Db25maWcgPSB7XG4gICAgZXllczogTWF0aC5tYXgoMSwgY2xhbXBUaWVyKHVubG9ja2VkUmF3LmV5ZXMgPz8gMSkpLFxuICAgIHNoZWxsOiBNYXRoLm1heCgxLCBjbGFtcFRpZXIodW5sb2NrZWRSYXcuc2hlbGwgPz8gMSkpLFxuICAgIGxpbWJzOiBNYXRoLm1heCgxLCBjbGFtcFRpZXIodW5sb2NrZWRSYXcubGltYnMgPz8gMSkpLFxuICAgIGZpbnM6IE1hdGgubWF4KDEsIGNsYW1wVGllcih1bmxvY2tlZFJhdy5maW5zID8/IDEpKSxcbiAgfTtcblxuICBjb25zdCBlcXVpcHBlZDogQm9keVBsYW5Db25maWcgPSB7XG4gICAgZXllczogTWF0aC5taW4odW5sb2NrZWRUaWVycy5leWVzLCBjbGFtcFRpZXIoZXF1aXBwZWRSYXcuZXllcyA/PyAxKSksXG4gICAgc2hlbGw6IE1hdGgubWluKHVubG9ja2VkVGllcnMuc2hlbGwsIGNsYW1wVGllcihlcXVpcHBlZFJhdy5zaGVsbCA/PyAxKSksXG4gICAgbGltYnM6IE1hdGgubWluKHVubG9ja2VkVGllcnMubGltYnMsIGNsYW1wVGllcihlcXVpcHBlZFJhdy5saW1icyA/PyAxKSksXG4gICAgZmluczogTWF0aC5taW4odW5sb2NrZWRUaWVycy5maW5zLCBjbGFtcFRpZXIoZXF1aXBwZWRSYXcuZmlucyA/PyAxKSksXG4gIH07XG5cbiAgY29uc3QgaHlkcmF0ZWQ6IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgZG5hQmFuazogTnVtYmVyLmlzRmluaXRlKHIuZG5hQmFuaykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHIuZG5hQmFuayEpKSA6IERFRkFVTFRfU0FWRS5kbmFCYW5rLFxuICAgIHVubG9ja2VkVGllcnMsXG4gICAgZXF1aXBwZWQsXG4gICAgbXV0YXRpb25zOiB7XG4gICAgICBtZXRhYm9saWNFeHBhbnNpb246IGNsYW1wVGllcihtdXRSYXcubWV0YWJvbGljRXhwYW5zaW9uID8/IDAsIDMpLFxuICAgICAgaW5rUG90ZW5jeTogY2xhbXBUaWVyKG11dFJhdy5pbmtQb3RlbmN5ID8/IDAsIDMpLFxuICAgIH0sXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoci5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihyLmhpZ2hTY29yZSEpKSA6IDAsXG4gICAgYmVzdFRpbWVTZWM6IE51bWJlci5pc0Zpbml0ZShyLmJlc3RUaW1lU2VjKSA/IE1hdGgubWF4KDAsIHIuYmVzdFRpbWVTZWMhKSA6IDAsXG4gICAgYmVzdEVwb2NoSW5kZXg6IGNsYW1wVGllcihyLmJlc3RFcG9jaEluZGV4ID8/IDAsIDMpLFxuICB9O1xuXG4gIC8vIEVuc3VyZSBlcXVpcHBlZCBmaXRzIHdpdGhpbiBidWRnZXRcbiAgY29uc3QgYnVkZ2V0TWF4ID0gZ2V0QnVkZ2V0TWF4KGh5ZHJhdGVkKTtcbiAgaWYgKGdldEJ1ZGdldFVzZWQoaHlkcmF0ZWQuZXF1aXBwZWQpID4gYnVkZ2V0TWF4KSB7XG4gICAgaHlkcmF0ZWQuZXF1aXBwZWQgPSB7IGV5ZXM6IDEsIHNoZWxsOiAxLCBsaW1iczogMSwgZmluczogMSB9O1xuICB9XG5cbiAgcmV0dXJuIGh5ZHJhdGVkO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzaW9uKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgcmV0dXJuIGh5ZHJhdGVTYXZlKHJhdyk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0UHJvZ3Jlc3Npb24oZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBkYXRhKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRBdXRvU2F2ZShnZXRTYXZlOiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBnZXRTYXZlKCksIHsgaW50ZXJ2YWxNczogMTIwMDAsIGtleTogU0FWRV9LRVkgfSk7XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIGNvbXB1dGVPcmdhbmlzbVN0YXRzLFxuICBFUE9DSFMsXG4gIGZvcm1hdFRpbWUsXG4gIGdldEJ1ZGdldE1heCxcbiAgZ2V0QnVkZ2V0VXNlZCxcbiAgTVVUQVRJT05TLFxuICBUUkFJVF9MSVNULFxuICBUUkFJVF9NQVAsXG59IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB7IGRyYXdDcmVhdHVyZUNhbnZhczJEIH0gZnJvbSAnLi9jcmVhdHVyZVJlbmRlcmVyJztcbmltcG9ydCB7IEdhbWVTY3JlZW4sIEh1ZFNuYXBzaG90LCBNdXRhdGlvbklkLCBSdW5TdW1tYXJ5LCBTYXZlRGF0YSwgVHJhaXRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJRXZlbnRzIHtcbiAgZW50ZXJMYWI6ICgpID0+IHZvaWQ7XG4gIHN0YXJ0RGl2ZTogKCkgPT4gdm9pZDtcbiAgY29udGludWVFbmRsZXNzOiAoKSA9PiB2b2lkO1xuICByZXR1cm5Ub0xhYjogKCkgPT4gdm9pZDtcbiAgdG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgdHJpZ2dlckluazogKCkgPT4gdm9pZDtcbiAgdG9nZ2xlVHVjazogKGFjdGl2ZT86IGJvb2xlYW4pID0+IHZvaWQ7XG4gIHNhdmVDaGFuZ2VkOiAoc2F2ZTogU2F2ZURhdGEpID0+IHZvaWQ7XG4gIHBsYXlDbGljazogKCkgPT4gdm9pZDtcbiAgcGxheUV2b2x2ZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciBleHRlbmRzIEV2ZW50RW1pdHRlcjxVSUV2ZW50cz4ge1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGxhYk92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGFiLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgaHVkT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZXBvY2hCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXBvY2gtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgdGl0bGVSZWNvcmRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXJlY29yZHMnKSE7XG4gIHByaXZhdGUgbGFiRG5hUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItZG5hLXBpbGwnKSE7XG4gIHByaXZhdGUgbGFiQnVkZ2V0UGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItYnVkZ2V0LXBpbGwnKSE7XG4gIHByaXZhdGUgbGFiQnVkZ2V0TGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGFiLWJ1ZGdldC1sYWJlbCcpITtcbiAgcHJpdmF0ZSBsYWJCdWRnZXRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGFiLWJ1ZGdldC1iYXInKSE7XG4gIHByaXZhdGUgbGFiVHJhaXRzR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItdHJhaXRzLWdyaWQnKSE7XG4gIHByaXZhdGUgbGFiTXV0YXRpb25zUm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1tdXRhdGlvbnMtcm93JykhO1xuICBwcml2YXRlIHByZXZpZXdDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGFiLXByZXZpZXctY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcHJldmlld0N0eCA9IHRoaXMucHJldmlld0NhbnZhcy5nZXRDb250ZXh0KCcyZCcpITtcblxuICBwcml2YXRlIHN0YXRIcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWhwJykhO1xuICBwcml2YXRlIHN0YXRBcm1vciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWFybW9yJykhO1xuICBwcml2YXRlIHN0YXRTcGVlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXNwZWVkJykhO1xuICBwcml2YXRlIHN0YXRWaXNpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC12aXNpb24nKSE7XG4gIHByaXZhdGUgc3RhdFR1Y2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC10dWNrJykhO1xuICBwcml2YXRlIHN0YXREcmFpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWRyYWluJykhO1xuXG4gIHByaXZhdGUgaHVkRXBvY2hOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lcG9jaC1uYW1lJykhO1xuICBwcml2YXRlIGh1ZFRpbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lcicpITtcbiAgcHJpdmF0ZSBodWRIcEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhwLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkSHBWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhwLXZhbCcpITtcbiAgcHJpdmF0ZSBodWRFbmdGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lbmctZmlsbCcpITtcbiAgcHJpdmF0ZSBodWRFbmdWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWVuZy12YWwnKSE7XG4gIHByaXZhdGUgaHVkRG5hID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1kbmEnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSBidG5JbmsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWluaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGFiSW5rTWV0YSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhYi1pbmstbWV0YScpITtcbiAgcHJpdmF0ZSBhYklua0NkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FiLWluay1jZCcpITtcbiAgcHJpdmF0ZSBidG5UdWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dWNrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYWJUdWNrTWV0YSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhYi10dWNrLW1ldGEnKSE7XG5cbiAgcHJpdmF0ZSBidG5MYWJNdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYWItbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkh1ZE11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWh1ZC1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBiYW5uZXJLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXBvY2gtYmFubmVyLWtpY2tlcicpITtcbiAgcHJpdmF0ZSBiYW5uZXJUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcG9jaC1iYW5uZXItdGl0bGUnKSE7XG4gIHByaXZhdGUgYmFubmVyU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Vwb2NoLWJhbm5lci1zdWInKSE7XG4gIHByaXZhdGUgYmFubmVyVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc3VtVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGFnJykhO1xuICBwcml2YXRlIHN1bVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGl0bGUnKSE7XG4gIHByaXZhdGUgc3VtU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3ViJykhO1xuICBwcml2YXRlIHN1bUVwb2NoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1lcG9jaCcpITtcbiAgcHJpdmF0ZSBzdW1UaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS10aW1lJykhO1xuICBwcml2YXRlIHN1bURuYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tZG5hJykhO1xuICBwcml2YXRlIHN1bVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1zY29yZScpITtcbiAgcHJpdmF0ZSBidG5TdW1Db250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VtLWNvbnRpbnVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YTtcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHByZXZpZXdSYWY6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHByZXZpZXdQaGFzZSA9IDA7XG4gIHByaXZhdGUgaXNDb2Fyc2UgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsU2F2ZTogU2F2ZURhdGEpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuc2F2ZSA9IGluaXRpYWxTYXZlO1xuICAgIHRoaXMuaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VIaW50cygpO1xuICAgIHRoaXMucmVuZGVyVGl0bGVSZWNvcmRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbnRlci1sYWInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3BsYXlDbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdlbnRlckxhYicpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcXVpY2stZGl2ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgncGxheUNsaWNrJyk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXJ0RGl2ZScpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoLWRpdmUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3BsYXlDbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdzdGFydERpdmUnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWh1ZC1sYWInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3BsYXlDbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdyZXR1cm5Ub0xhYicpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VtLWxhYicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgncGxheUNsaWNrJyk7XG4gICAgICB0aGlzLmVtaXQoJ3JldHVyblRvTGFiJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW0tcmV0cnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3BsYXlDbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdzdGFydERpdmUnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1bS1jb250aW51ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgncGxheUNsaWNrJyk7XG4gICAgICB0aGlzLmVtaXQoJ2NvbnRpbnVlRW5kbGVzcycpO1xuICAgIH0pO1xuXG4gICAgY29uc3Qgb25NdXRlID0gKCkgPT4gdGhpcy5lbWl0KCd0b2dnbGVNdXRlJyk7XG4gICAgdGhpcy5idG5MYWJNdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgb25NdXRlKTtcbiAgICB0aGlzLmJ0bkh1ZE11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBvbk11dGUpO1xuXG4gICAgLy8gQWJpbGl0eSBidXR0b25zICh3b3JrIGNsZWFubHkgb24gYm90aCBtb3VzZSBjbGljayBhbmQgdG91Y2ggdGFwKVxuICAgIHRoaXMuYnRuSW5rLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmVtaXQoJ3RyaWdnZXJJbmsnKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blR1Y2suYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuZW1pdCgndG9nZ2xlVHVjaycpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNDb2Fyc2UpIHtcbiAgICAgICAgdGhpcy5pc0NvYXJzZSA9IHRydWU7XG4gICAgICAgIHRoaXMudXBkYXRlRGV2aWNlSGludHMoKTtcbiAgICAgIH1cbiAgICB9LCB7IHBhc3NpdmU6IHRydWUsIG9uY2U6IHRydWUgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy5lbWl0KCdwbGF5Q2xpY2snKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2VudGVyTGFiJyk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdsYWInKSB7XG4gICAgICAgICAgdGhpcy5lbWl0KCdwbGF5Q2xpY2snKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3N0YXJ0RGl2ZScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURldmljZUhpbnRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzQ29hcnNlKSB7XG4gICAgICB0aGlzLmh1ZEhpbnQudGV4dENvbnRlbnQgPSAnRHJhZyBSZWVmOiBTd2ltIFx1MjAyMiBUYXAgQnV0dG9uczogSW5rIENsb3VkICYgU2hlbGwgVHVjayc7XG4gICAgICB0aGlzLmFiSW5rTWV0YS50ZXh0Q29udGVudCA9ICdUYXAgXHUyMDIyIDE4IEVORyc7XG4gICAgICB0aGlzLmFiVHVja01ldGEudGV4dENvbnRlbnQgPSAnVGFwIFRvZ2dsZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkSGludC50ZXh0Q29udGVudCA9ICdXQVNEIC8gQXJyb3dzOiBTd2ltIFx1MjAyMiBRIC8gU3BhY2U6IEluayBDbG91ZCBcdTIwMjIgRSAvIFNoaWZ0OiBTaGVsbCBUdWNrJztcbiAgICAgIHRoaXMuYWJJbmtNZXRhLnRleHRDb250ZW50ID0gJ1tRIC8gU3BhY2VdIDE4IEVORyc7XG4gICAgICB0aGlzLmFiVHVja01ldGEudGV4dENvbnRlbnQgPSAnW0UgLyBTaGlmdF0gSG9sZC9UYXAnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGxhYmVsID0gbXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgICB0aGlzLmJ0bkxhYk11dGUudGV4dENvbnRlbnQgPSBsYWJlbDtcbiAgICB0aGlzLmJ0bkh1ZE11dGUudGV4dENvbnRlbnQgPSBsYWJlbDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVTYXZlKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlID0gc2F2ZTtcbiAgICB0aGlzLnJlbmRlclRpdGxlUmVjb3JkcygpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2xhYicpIHtcbiAgICAgIHRoaXMucmVuZGVyTGFiKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHNjcmVlbjtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMubGFiT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdsYWInKTtcbiAgICB0aGlzLmh1ZE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncGxheWluZycpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAnZ2FtZW92ZXInICYmIHNjcmVlbiAhPT0gJ21pbGVzdG9uZScpO1xuXG4gICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5yZW5kZXJUaXRsZVJlY29yZHMoKTtcbiAgICB9XG4gICAgaWYgKHNjcmVlbiA9PT0gJ2xhYicpIHtcbiAgICAgIHRoaXMucmVuZGVyTGFiKCk7XG4gICAgICB0aGlzLnN0YXJ0UHJldmlld0xvb3AoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdG9wUHJldmlld0xvb3AoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlUmVjb3JkcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLmJlc3RUaW1lU2VjID4gMCB8fCB0aGlzLnNhdmUuaGlnaFNjb3JlID4gMCkge1xuICAgICAgY29uc3QgZXBvY2hOYW1lID0gRVBPQ0hTW3RoaXMuc2F2ZS5iZXN0RXBvY2hJbmRleF0/LnNob3J0TmFtZSA/PyAnRXBvY2ggSSc7XG4gICAgICB0aGlzLnRpdGxlUmVjb3Jkcy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuPkJlc3QgU3Vydml2YWw6IDxzdHJvbmc+JHtmb3JtYXRUaW1lKHRoaXMuc2F2ZS5iZXN0VGltZVNlYyl9PC9zdHJvbmc+ICgke2Vwb2NoTmFtZX0pPC9zcGFuPlxuICAgICAgICA8c3Bhbj5IaWdoIFNjb3JlOiA8c3Ryb25nPiR7dGhpcy5zYXZlLmhpZ2hTY29yZX08L3N0cm9uZz48L3NwYW4+XG4gICAgICAgIDxzcGFuPkROQSBCYW5rOiA8c3Ryb25nPiR7dGhpcy5zYXZlLmRuYUJhbmt9PC9zdHJvbmc+PC9zcGFuPlxuICAgICAgYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZVJlY29yZHMuaW5uZXJIVE1MID0gYDxzcGFuPkROQSBCYW5rOiA8c3Ryb25nPiR7dGhpcy5zYXZlLmRuYUJhbmt9PC9zdHJvbmc+ICZidWxsOyBSZWFkeSB0byBFdm9sdmU8L3NwYW4+YDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyTGFiKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1ZGdldE1heCA9IGdldEJ1ZGdldE1heCh0aGlzLnNhdmUpO1xuICAgIGNvbnN0IGJ1ZGdldFVzZWQgPSBnZXRCdWRnZXRVc2VkKHRoaXMuc2F2ZS5lcXVpcHBlZCk7XG4gICAgY29uc3Qgc3RhdHMgPSBjb21wdXRlT3JnYW5pc21TdGF0cyh0aGlzLnNhdmUuZXF1aXBwZWQsIHRoaXMuc2F2ZSk7XG5cbiAgICB0aGlzLmxhYkRuYVBpbGwudGV4dENvbnRlbnQgPSBgRE5BOiAke3RoaXMuc2F2ZS5kbmFCYW5rfWA7XG4gICAgdGhpcy5sYWJCdWRnZXRQaWxsLnRleHRDb250ZW50ID0gYEJ1ZGdldDogJHtidWRnZXRVc2VkfSAvICR7YnVkZ2V0TWF4fSBFYDtcbiAgICB0aGlzLmxhYkJ1ZGdldFBpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnb3ZlcicsIGJ1ZGdldFVzZWQgPiBidWRnZXRNYXgpO1xuICAgIHRoaXMubGFiQnVkZ2V0TGFiZWwudGV4dENvbnRlbnQgPSBgJHtidWRnZXRVc2VkfSAvICR7YnVkZ2V0TWF4fSBFYDtcblxuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgKGJ1ZGdldFVzZWQgLyBNYXRoLm1heCgxLCBidWRnZXRNYXgpKSAqIDEwMCk7XG4gICAgdGhpcy5sYWJCdWRnZXRCYXIuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgdGhpcy5sYWJCdWRnZXRCYXIuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICBidWRnZXRVc2VkID4gYnVkZ2V0TWF4ID8gJyNmZjZiNGEnIDogcGN0ID4gODUgPyAnI2Y1Yjk0MicgOiAnIzdiZjFhOCc7XG5cbiAgICB0aGlzLnN0YXRIcC50ZXh0Q29udGVudCA9IGAke3N0YXRzLm1heEhwfWA7XG4gICAgdGhpcy5zdGF0QXJtb3IudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRzLmFybW9yUmVkdWN0aW9uICogMTAwKX0lYDtcbiAgICB0aGlzLnN0YXRTcGVlZC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdHMubW92ZVNwZWVkKX1gO1xuICAgIHRoaXMuc3RhdFZpc2lvbi50ZXh0Q29udGVudCA9IGAkeygxIC8gc3RhdHMudmlzaW9uWm9vbSkudG9GaXhlZCgyKX14YDtcbiAgICB0aGlzLnN0YXRUdWNrLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0cy50dWNrRGFtYWdlUmVkdWN0aW9uICogMTAwKX0lYDtcbiAgICB0aGlzLnN0YXREcmFpbi50ZXh0Q29udGVudCA9XG4gICAgICBzdGF0cy5tb3ZlRHJhaW5QZXJTZWMgPCAyLjMgPyAnTG93JyA6IHN0YXRzLm1vdmVEcmFpblBlclNlYyA8IDMuNCA/ICdCYWxhbmNlZCcgOiAnSGlnaCc7XG5cbiAgICAvLyBSZW5kZXIgNCB0cmFpdCBjYXJkc1xuICAgIHRoaXMubGFiVHJhaXRzR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBUUkFJVF9MSVNUKSB7XG4gICAgICBjb25zdCBpZCA9IGRlZi5pZDtcbiAgICAgIGNvbnN0IGVxID0gdGhpcy5zYXZlLmVxdWlwcGVkW2lkXTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zYXZlLnVubG9ja2VkVGllcnNbaWRdO1xuICAgICAgY29uc3QgY3VyQ29zdCA9IGRlZi50aWVyRW5lcmd5Q29zdFtlcV07XG4gICAgICBjb25zdCBuZXh0RXFDb3N0ID0gZXEgPCB1bmxvY2tlZCA/IGRlZi50aWVyRW5lcmd5Q29zdFtlcSArIDFdIC0gY3VyQ29zdCA6IDA7XG4gICAgICBjb25zdCBjYW5JbmMgPSBlcSA8IHVubG9ja2VkICYmIGJ1ZGdldFVzZWQgKyBuZXh0RXFDb3N0IDw9IGJ1ZGdldE1heDtcbiAgICAgIGNvbnN0IGNhbkRlYyA9IGVxID4gMDtcblxuICAgICAgY29uc3QgbmV4dFVubG9ja1RpZXIgPSB1bmxvY2tlZCArIDE7XG4gICAgICBjb25zdCB1bmxvY2tDb3N0ID0gbmV4dFVubG9ja1RpZXIgPD0gMyA/IGRlZi51bmxvY2tEbmFDb3N0W25leHRVbmxvY2tUaWVyXSA6IDA7XG4gICAgICBjb25zdCBjYW5VbmxvY2sgPSBuZXh0VW5sb2NrVGllciA8PSAzICYmIHRoaXMuc2F2ZS5kbmFCYW5rID49IHVubG9ja0Nvc3Q7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHRyYWl0LWNhcmQke2VxID4gMCA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInRyYWl0LXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidHJhaXQtbmFtZVwiIHN0eWxlPVwiY29sb3I6JHtkZWYuYWNjZW50Q29sb3J9XCI+JHtkZWYubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cmFpdC1jb3N0XCI+JHtjdXJDb3N0fSBFPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRyYWl0LWRlc2NcIj4ke2RlZi5zaG9ydERlc2N9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0cmFpdC1jb250cm9sc1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aWVyLXN0ZXBwZXJcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc3RlcFwiIGRhdGEtYWN0PVwiZGVjXCIgZGF0YS10cmFpdD1cIiR7aWR9XCIgJHtjYW5EZWMgPyAnJyA6ICdkaXNhYmxlZCd9Pi08L2J1dHRvbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGllci1iYWRnZVwiPlQke2VxfSAvIFQke3VubG9ja2VkfTwvc3Bhbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc3RlcFwiIGRhdGEtYWN0PVwiaW5jXCIgZGF0YS10cmFpdD1cIiR7aWR9XCIgJHtjYW5JbmMgPyAnJyA6ICdkaXNhYmxlZCd9Pis8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgbmV4dFVubG9ja1RpZXIgPD0gM1xuICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuLXVubG9ja1wiIGRhdGEtYWN0PVwidW5sb2NrXCIgZGF0YS10cmFpdD1cIiR7aWR9XCIgJHtjYW5VbmxvY2sgPyAnJyA6ICdkaXNhYmxlZCd9PlVubG9jayBUJHtuZXh0VW5sb2NrVGllcn0gKCR7dW5sb2NrQ29zdH0gRE5BKTwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiBgPHNwYW4gY2xhc3M9XCJ0aWVyLWJhZGdlXCIgc3R5bGU9XCJjb2xvcjojN2JmMWE4XCI+TUFYRUQ8L3NwYW4+YFxuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5sYWJUcmFpdHNHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIC8vIEJpbmQgdHJhaXQgYnV0dG9uc1xuICAgIHRoaXMubGFiVHJhaXRzR3JpZC5xdWVyeVNlbGVjdG9yQWxsKCdidXR0b25bZGF0YS10cmFpdF0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGVsIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgICAgICBjb25zdCB0cmFpdCA9IGJ0bi5kYXRhc2V0LnRyYWl0IGFzIFRyYWl0SWQ7XG4gICAgICAgIGNvbnN0IGFjdCA9IGJ0bi5kYXRhc2V0LmFjdDtcbiAgICAgICAgaWYgKGFjdCA9PT0gJ2luYycpIHRoaXMuYWRqdXN0VHJhaXQodHJhaXQsIDEpO1xuICAgICAgICBlbHNlIGlmIChhY3QgPT09ICdkZWMnKSB0aGlzLmFkanVzdFRyYWl0KHRyYWl0LCAtMSk7XG4gICAgICAgIGVsc2UgaWYgKGFjdCA9PT0gJ3VubG9jaycpIHRoaXMudW5sb2NrVHJhaXQodHJhaXQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBSZW5kZXIgMiBtdXRhdGlvbiBjYXJkc1xuICAgIHRoaXMubGFiTXV0YXRpb25zUm93LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgbXV0IG9mIE1VVEFUSU9OUykge1xuICAgICAgY29uc3QgbHZsID0gdGhpcy5zYXZlLm11dGF0aW9uc1ttdXQuaWRdO1xuICAgICAgY29uc3QgbWF4ZWQgPSBsdmwgPj0gbXV0Lm1heExldmVsO1xuICAgICAgY29uc3QgY29zdCA9IG1heGVkID8gMCA6IG11dC5kbmFDb3N0c1tsdmxdO1xuICAgICAgY29uc3QgY2FuQnV5ID0gIW1heGVkICYmIHRoaXMuc2F2ZS5kbmFCYW5rID49IGNvc3Q7XG4gICAgICBjb25zdCBtQ2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgbUNhcmQuY2xhc3NOYW1lID0gJ211dGF0aW9uLWNhcmQnO1xuICAgICAgbUNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibXV0YXRpb24taW5mb1wiPlxuICAgICAgICAgIDxzdHJvbmc+JHttdXQubmFtZX0gKEx2ICR7bHZsfS8ke211dC5tYXhMZXZlbH0pPC9zdHJvbmc+XG4gICAgICAgICAgPHNwYW4+JHttdXQuZGVzY308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICAke1xuICAgICAgICAgIG1heGVkXG4gICAgICAgICAgICA/IGA8c3BhbiBjbGFzcz1cInRpZXItYmFkZ2VcIiBzdHlsZT1cImNvbG9yOiM3YmYxYThcIj5NQVg8L3NwYW4+YFxuICAgICAgICAgICAgOiBgPGJ1dHRvbiBjbGFzcz1cImJ0bi11bmxvY2tcIiBkYXRhLW11dD1cIiR7bXV0LmlkfVwiICR7Y2FuQnV5ID8gJycgOiAnZGlzYWJsZWQnfT5Fdm9sdmUgKCR7Y29zdH0gRE5BKTwvYnV0dG9uPmBcbiAgICAgICAgfVxuICAgICAgYDtcbiAgICAgIHRoaXMubGFiTXV0YXRpb25zUm93LmFwcGVuZENoaWxkKG1DYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLmxhYk11dGF0aW9uc1Jvdy5xdWVyeVNlbGVjdG9yQWxsKCdidXR0b25bZGF0YS1tdXRdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRJZCA9IChlbCBhcyBIVE1MQnV0dG9uRWxlbWVudCkuZGF0YXNldC5tdXQgYXMgTXV0YXRpb25JZDtcbiAgICAgICAgdGhpcy5idXlNdXRhdGlvbihtdXRJZCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYWRqdXN0VHJhaXQoaWQ6IFRyYWl0SWQsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5zYXZlLmVxdWlwcGVkW2lkXSArIGRlbHRhO1xuICAgIGlmIChuZXh0IDwgMCB8fCBuZXh0ID4gdGhpcy5zYXZlLnVubG9ja2VkVGllcnNbaWRdKSByZXR1cm47XG4gICAgY29uc3QgY2FuZGlkYXRlID0geyAuLi50aGlzLnNhdmUuZXF1aXBwZWQsIFtpZF06IG5leHQgfTtcbiAgICBpZiAoZ2V0QnVkZ2V0VXNlZChjYW5kaWRhdGUpID4gZ2V0QnVkZ2V0TWF4KHRoaXMuc2F2ZSkpIHJldHVybjtcbiAgICB0aGlzLnNhdmUuZXF1aXBwZWQgPSBjYW5kaWRhdGU7XG4gICAgdGhpcy5lbWl0KCdwbGF5Q2xpY2snKTtcbiAgICB0aGlzLmVtaXQoJ3NhdmVDaGFuZ2VkJywgdGhpcy5zYXZlKTtcbiAgICB0aGlzLnJlbmRlckxhYigpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tUcmFpdChpZDogVHJhaXRJZCk6IHZvaWQge1xuICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zYXZlLnVubG9ja2VkVGllcnNbaWRdO1xuICAgIGlmICh1bmxvY2tlZCA+PSAzKSByZXR1cm47XG4gICAgY29uc3QgbmV4dFRpZXIgPSB1bmxvY2tlZCArIDE7XG4gICAgY29uc3QgY29zdCA9IFRSQUlUX01BUFtpZF0udW5sb2NrRG5hQ29zdFtuZXh0VGllcl07XG4gICAgaWYgKHRoaXMuc2F2ZS5kbmFCYW5rIDwgY29zdCkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZS5kbmFCYW5rIC09IGNvc3Q7XG4gICAgdGhpcy5zYXZlLnVubG9ja2VkVGllcnNbaWRdID0gbmV4dFRpZXI7XG4gICAgLy8gQXV0by1lcXVpcCBpZiBpdCBmaXRzIGluIHRoZSByZW1haW5pbmcgYnVkZ2V0XG4gICAgY29uc3QgY2FuZGlkYXRlID0geyAuLi50aGlzLnNhdmUuZXF1aXBwZWQsIFtpZF06IG5leHRUaWVyIH07XG4gICAgaWYgKGdldEJ1ZGdldFVzZWQoY2FuZGlkYXRlKSA8PSBnZXRCdWRnZXRNYXgodGhpcy5zYXZlKSkge1xuICAgICAgdGhpcy5zYXZlLmVxdWlwcGVkID0gY2FuZGlkYXRlO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3BsYXlFdm9sdmUnKTtcbiAgICB0aGlzLmVtaXQoJ3NhdmVDaGFuZ2VkJywgdGhpcy5zYXZlKTtcbiAgICB0aGlzLnJlbmRlckxhYigpO1xuICB9XG5cbiAgcHJpdmF0ZSBidXlNdXRhdGlvbihpZDogTXV0YXRpb25JZCk6IHZvaWQge1xuICAgIGNvbnN0IG11dCA9IE1VVEFUSU9OUy5maW5kKChtKSA9PiBtLmlkID09PSBpZCk7XG4gICAgaWYgKCFtdXQpIHJldHVybjtcbiAgICBjb25zdCBsdmwgPSB0aGlzLnNhdmUubXV0YXRpb25zW2lkXTtcbiAgICBpZiAobHZsID49IG11dC5tYXhMZXZlbCkgcmV0dXJuO1xuICAgIGNvbnN0IGNvc3QgPSBtdXQuZG5hQ29zdHNbbHZsXTtcbiAgICBpZiAodGhpcy5zYXZlLmRuYUJhbmsgPCBjb3N0KSByZXR1cm47XG4gICAgdGhpcy5zYXZlLmRuYUJhbmsgLT0gY29zdDtcbiAgICB0aGlzLnNhdmUubXV0YXRpb25zW2lkXSA9IGx2bCArIDE7XG4gICAgdGhpcy5lbWl0KCdwbGF5RXZvbHZlJyk7XG4gICAgdGhpcy5lbWl0KCdzYXZlQ2hhbmdlZCcsIHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5yZW5kZXJMYWIoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRQcmV2aWV3TG9vcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wcmV2aWV3UmFmICE9PSBudWxsKSByZXR1cm47XG4gICAgbGV0IGxhc3QgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIChub3cgLSBsYXN0KSAvIDEwMDApO1xuICAgICAgbGFzdCA9IG5vdztcbiAgICAgIHRoaXMucHJldmlld1BoYXNlICs9IGR0O1xuICAgICAgdGhpcy5kcmF3UHJldmlldygpO1xuICAgICAgdGhpcy5wcmV2aWV3UmFmID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5wcmV2aWV3UmFmID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBzdG9wUHJldmlld0xvb3AoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucHJldmlld1JhZiAhPT0gbnVsbCkge1xuICAgICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5wcmV2aWV3UmFmKTtcbiAgICAgIHRoaXMucHJldmlld1JhZiA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHJldmlldygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnByZXZpZXdDdHg7XG4gICAgY29uc3QgdyA9IHRoaXMucHJldmlld0NhbnZhcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5wcmV2aWV3Q2FudmFzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGdlb21ldHJpYyBsYWIgZ3JpZCByaW5nc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDcyLCAyMTksIDIxMiwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAoY29uc3QgciBvZiBbMzYsIDYyLCA4Nl0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModyAvIDIsIGggLyAyLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgZHJhd0NyZWF0dXJlQ2FudmFzMkQoY3R4LCB3IC8gMiwgaCAvIDIgKyA0LCB7XG4gICAgICBwbGFuOiB0aGlzLnNhdmUuZXF1aXBwZWQsXG4gICAgICBwaGFzZTogdGhpcy5wcmV2aWV3UGhhc2UsXG4gICAgICBzcGVlZFJhdGlvOiAwLjU1LFxuICAgICAgdHVja2VkOiBmYWxzZSxcbiAgICAgIGh1cnRGbGFzaDogMCxcbiAgICAgIHNjYWxlOiAxLjU1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUh1ZChzbmFwOiBIdWRTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuaHVkRXBvY2hOYW1lLnRleHRDb250ZW50ID0gc25hcC5lcG9jaE5hbWU7XG4gICAgdGhpcy5odWRUaW1lci50ZXh0Q29udGVudCA9IGZvcm1hdFRpbWUoc25hcC5zdXJ2aXZhbFNlYyk7XG5cbiAgICBjb25zdCBocFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKHNuYXAuaHAgLyBNYXRoLm1heCgxLCBzbmFwLm1heEhwKSkgKiAxMDApKTtcbiAgICB0aGlzLmh1ZEhwRmlsbC5zdHlsZS53aWR0aCA9IGAke2hwUGN0fSVgO1xuICAgIHRoaXMuaHVkSHBGaWxsLnN0eWxlLmJhY2tncm91bmQgPSBocFBjdCA+IDQ1ID8gJyNmZjZiNGEnIDogJyNmZjNiMzAnO1xuICAgIHRoaXMuaHVkSHBWYWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoc25hcC5ocCl9LyR7c25hcC5tYXhIcH1gO1xuXG4gICAgY29uc3QgZW5nUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoc25hcC5lbmVyZ3kgLyBNYXRoLm1heCgxLCBzbmFwLm1heEVuZXJneSkpICogMTAwKSk7XG4gICAgdGhpcy5odWRFbmdGaWxsLnN0eWxlLndpZHRoID0gYCR7ZW5nUGN0fSVgO1xuICAgIHRoaXMuaHVkRW5nRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gZW5nUGN0ID4gMzAgPyAnIzdiZjFhOCcgOiAnI2Y1Yjk0Mic7XG4gICAgdGhpcy5odWRFbmdWYWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoc25hcC5lbmVyZ3kpfS8ke3NuYXAubWF4RW5lcmd5fWA7XG5cbiAgICB0aGlzLmh1ZERuYS50ZXh0Q29udGVudCA9IGBETkE6ICske3NuYXAuZG5hUnVufWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IGBTQ09SRTogJHtNYXRoLmZsb29yKHNuYXAuc2NvcmUpfWA7XG5cbiAgICBjb25zdCByZWFkeVBjdCA9IE1hdGgucm91bmQoKDEgLSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBzbmFwLmlua0Nvb2xkb3duUmF0aW8pKSkgKiAxMDApO1xuICAgIHRoaXMuYWJJbmtDZC5zdHlsZS53aWR0aCA9IGAke3JlYWR5UGN0fSVgO1xuICAgIHRoaXMuYWJJbmtDZC5zdHlsZS5iYWNrZ3JvdW5kID0gc25hcC5pbmtSZWFkeSA/ICcjYzU3YmZmJyA6ICcjNmM1YThhJztcbiAgICB0aGlzLmJ0bkluay5zdHlsZS5vcGFjaXR5ID0gc25hcC5pbmtSZWFkeSA/ICcxJyA6ICcwLjY4JztcblxuICAgIHRoaXMuYnRuVHVjay5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnR1Y2tlZCk7XG4gICAgaWYgKCF0aGlzLmlzQ29hcnNlKSB7XG4gICAgICB0aGlzLmFiVHVja01ldGEudGV4dENvbnRlbnQgPSBzbmFwLnR1Y2tlZFxuICAgICAgICA/ICdUVUNLRUQhIFtSZWxlYXNlXSdcbiAgICAgICAgOiBzbmFwLmhhc1NoZWxsXG4gICAgICAgID8gJ1tFIC8gU2hpZnRdIEFybW9yIFR1Y2snXG4gICAgICAgIDogJ1tFIC8gU2hpZnRdIEZsYXQgQ3JvdWNoJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hYlR1Y2tNZXRhLnRleHRDb250ZW50ID0gc25hcC50dWNrZWQgPyAnVFVDS0VEIChUYXApJyA6IHNuYXAuaGFzU2hlbGwgPyAnVGFwIEFybW9yIFR1Y2snIDogJ1RhcCBDcm91Y2gnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93RXBvY2hCYW5uZXIoa2lja2VyOiBzdHJpbmcsIHRpdGxlOiBzdHJpbmcsIHN1YnRpdGxlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lcktpY2tlci50ZXh0Q29udGVudCA9IGtpY2tlcjtcbiAgICB0aGlzLmJhbm5lclRpdGxlLnRleHRDb250ZW50ID0gdGl0bGU7XG4gICAgdGhpcy5iYW5uZXJTdWIudGV4dENvbnRlbnQgPSBzdWJ0aXRsZTtcbiAgICB0aGlzLmVwb2NoQmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICBpZiAodGhpcy5iYW5uZXJUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmJhbm5lclRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZXBvY2hCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIDM2MDApO1xuICB9XG5cbiAgcHVibGljIHNob3dTdW1tYXJ5KHN1bW1hcnk6IFJ1blN1bW1hcnkpOiB2b2lkIHtcbiAgICB0aGlzLnN1bVRhZy50ZXh0Q29udGVudCA9IHN1bW1hcnkudmljdG9yeSA/ICdDQU1CUklBTiBNSUxFU1RPTkUgUkVBQ0hFRCcgOiAnU1BFQ0lNRU4gRVhUSU5DVCc7XG4gICAgdGhpcy5zdW1UaXRsZS50ZXh0Q29udGVudCA9IHN1bW1hcnkudmljdG9yeSA/ICdBcGV4IFN1cnZpdm9yIScgOiAnRGl2ZSBDb21wbGV0ZSc7XG4gICAgdGhpcy5zdW1TdWIudGV4dENvbnRlbnQgPSBzdW1tYXJ5LnZpY3RvcnlcbiAgICAgID8gJ1lvdSBzdXJ2aXZlZCB0aGUgZW50aXJlIENhbWJyaWFuIEV4cGxvc2lvbiBhcm1zIHJhY2UhIENvbnRpbnVlIGVuZGxlc3Mgb3IgcmVmaW5lIHlvdXIgYm9keSBwbGFuLidcbiAgICAgIDogJ1lvdXIgY29sbGVjdGVkIEROQSBzaGFyZHMgYXJlIGJhbmtlZC4gQWRhcHQgeW91ciBib2R5IHBsYW4gaW4gdGhlIExhYiBhbmQgZGl2ZSBhZ2FpbiEnO1xuICAgIHRoaXMuc3VtRXBvY2gudGV4dENvbnRlbnQgPSBzdW1tYXJ5LmVwb2NoTmFtZTtcbiAgICB0aGlzLnN1bVRpbWUudGV4dENvbnRlbnQgPSBmb3JtYXRUaW1lKHN1bW1hcnkuc3Vydml2YWxTZWMpO1xuICAgIHRoaXMuc3VtRG5hLnRleHRDb250ZW50ID0gYCske3N1bW1hcnkuZG5hRWFybmVkfWA7XG4gICAgdGhpcy5zdW1TY29yZS50ZXh0Q29udGVudCA9IGAke01hdGguZmxvb3Ioc3VtbWFyeS5zY29yZSl9YDtcbiAgICB0aGlzLmJ0blN1bUNvbnRpbnVlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzdW1tYXJ5LnZpY3RvcnkpO1xuICAgIHRoaXMuc2V0U2NyZWVuKHN1bW1hcnkudmljdG9yeSA/ICdtaWxlc3RvbmUnIDogJ2dhbWVvdmVyJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJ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
