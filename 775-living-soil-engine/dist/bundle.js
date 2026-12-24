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

  // ../tmp/pf-build-phaser-shim-ZGlssf/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ZGlssf/phaser-global-shim.cjs"(exports, module) {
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
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.62,
        muteStorageKey: "living_soil_engine_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/woodland_bgm.mp3",
          carbon: "assets/audio/sfx_carbon.wav",
          root: "assets/audio/sfx_root.wav",
          worm: "assets/audio/sfx_worm.wav",
          microbe: "assets/audio/sfx_microbe.wav",
          water: "assets/audio/sfx_water.wav",
          milestone: "assets/audio/sfx_milestone.wav",
          alert: "assets/audio/sfx_event_alert.wav",
          rain: "assets/audio/sfx_rain.wav",
          click: "assets/audio/sfx_click.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    playTool(tool) {
      this.audio.unlock();
      const map = {
        canopy: "carbon",
        roots: "root",
        worms: "worm",
        microbes: "microbe",
        mulch: "water"
      };
      this.audio.playSfx(map[tool], { volume: 0.65, jitter: 0.08 });
    }
    playCarbonTap() {
      this.audio.unlock();
      this.audio.playSfx("carbon", { volume: 0.42, rate: 1.15, jitter: 0.12 });
    }
    playSoilTap() {
      this.audio.unlock();
      this.audio.playSfx("root", { volume: 0.38, rate: 1.1, jitter: 0.1 });
    }
    playMilestone() {
      this.audio.unlock();
      this.audio.playSfx("milestone", { volume: 0.72 });
    }
    playEventAlert() {
      this.audio.unlock();
      this.audio.playSfx("alert", { volume: 0.62 });
    }
    playRain() {
      this.audio.unlock();
      this.audio.playSfx("rain", { volume: 0.48, minGapMs: 700 });
    }
    playClick() {
      this.audio.unlock();
      this.audio.playSfx("click", { volume: 0.45, jitter: 0.06 });
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/config.ts
  var TOOLS = {
    canopy: {
      id: "canopy",
      label: "Canopy",
      hotkey: "1",
      icon: "\u{1F343}",
      baseCost: 12,
      costStep: 7,
      maxLevel: 10,
      tooltip: "Grow lush leaves to absorb more atmospheric CO\u2082 \u2192 builds 95% of wood mass & Bio-Energy."
    },
    roots: {
      id: "roots",
      label: "Roots",
      hotkey: "2",
      icon: "\u{1F331}",
      baseCost: 12,
      costStep: 7,
      maxLevel: 10,
      tooltip: "Expand deep roots to draw groundwater, anchor topsoil against floods, and feed microbes sugars.",
      countersEvent: "monsoon"
    },
    worms: {
      id: "worms",
      label: "Worms",
      hotkey: "3",
      icon: "\u{1FAB1}",
      baseCost: 14,
      costStep: 6,
      maxLevel: 10,
      tooltip: "Release earthworms to aerate compacted dust, drain monsoon water, and turn leaves into humus.",
      countersEvent: "monsoon"
    },
    microbes: {
      id: "microbes",
      label: "Microbes",
      hotkey: "4",
      icon: "\u{1F344}",
      baseCost: 15,
      costStep: 7,
      maxLevel: 10,
      tooltip: "Inoculate mycorrhizal fungi & compost to lock in dark soil carbon and heal Microbial Blight.",
      countersEvent: "blight"
    },
    mulch: {
      id: "mulch",
      label: "Mulch",
      hotkey: "5",
      icon: "\u{1F4A7}",
      baseCost: 10,
      costStep: 5,
      maxLevel: 10,
      tooltip: "Spread hydrating leaf mulch to lock in moisture during Carbon Droughts & cushion heavy rain.",
      countersEvent: "drought"
    }
  };
  var TOOL_ORDER = ["canopy", "roots", "worms", "microbes", "mulch"];
  var EVENTS = {
    drought: {
      type: "drought",
      name: "Carbon Drought",
      icon: "\u2600\uFE0F",
      warningHint: "Dry winds rising! Spread Water/Mulch & deepen Roots to keep stomata open.",
      activeHint: "Moisture falling & stomata closing! Use Water/Mulch + Roots to sustain CO\u2082 intake.",
      durationSec: 17,
      recommendedTools: ["mulch", "roots"]
    },
    blight: {
      type: "blight",
      name: "Microbial Blight",
      icon: "\u{1F9A0}",
      warningHint: "Fungal blight spores detected! Boost Microbes & Root sugars to protect soil life.",
      activeHint: "Soil microbes declining! Inoculate Microbes & grow Roots to restore the carbon web.",
      durationSec: 17,
      recommendedTools: ["microbes", "roots"]
    },
    monsoon: {
      type: "monsoon",
      name: "Monsoon Flood",
      icon: "\u{1F327}\uFE0F",
      warningHint: "Heavy rainstorm incoming! Expand Roots, Earthworms & Mulch to prevent topsoil erosion.",
      activeHint: "Torrential rain! Strong Roots & Worm tunnels drain water safely into the aquifer.",
      durationSec: 18,
      recommendedTools: ["roots", "worms", "mulch"]
    }
  };
  var SCIENCE_INSIGHTS = [
    {
      id: "air_and_water",
      title: "Why No Crater?",
      body: "95% of wood mass is sculpted from atmospheric CO\u2082 and water\u2014not dirt!"
    },
    {
      id: "worm_sponge",
      title: "Living Sponge",
      body: "Earthworm burrows aerate compacted dust so rain soaks in instead of washing topsoil away."
    },
    {
      id: "root_exudates",
      title: "Underground Sugar Trade",
      body: "Roots pump up to 30% of captured carbon sugars into the soil to feed mycorrhizal microbes."
    },
    {
      id: "dark_humus",
      title: "Carbon Turns Soil Dark",
      body: "Microbes bind organic matter into stable humus, turning pale dust into dark, fertile loam."
    },
    {
      id: "monsoon_shield",
      title: "Root Armor",
      body: "Interwoven roots and leaf mulch cushion raindrops and hold topsoil firmly during monsoons."
    }
  ];
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestSoilHealthPct: 0,
    maxWoodMassKg: 0,
    fastestWinSec: null,
    restorationsCompleted: 0
  };
  var GRID_COLS = 24;
  var GRID_ROWS = 10;

  // src/hud.ts
  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }
  var HudController = class {
    sim;
    sound;
    saveRecord = { ...DEFAULT_SAVE };
    topHud = document.getElementById("top-hud");
    bottomHud = document.getElementById("bottom-hud");
    titleOverlay = document.getElementById("title-overlay");
    victoryModal = document.getElementById("victory-modal");
    gameoverModal = document.getElementById("gameover-modal");
    guideModal = document.getElementById("guide-modal");
    valHealth = document.getElementById("val-health");
    barHealth = document.getElementById("bar-health");
    valWood = document.getElementById("val-wood");
    valCarbon = document.getElementById("val-carbon");
    valTopsoil = document.getElementById("val-topsoil");
    pillTopsoil = document.getElementById("pill-topsoil");
    valEnergy = document.getElementById("val-energy");
    eventBanner = document.getElementById("event-banner");
    eventIcon = document.getElementById("event-icon");
    eventTitle = document.getElementById("event-title");
    eventHint = document.getElementById("event-hint");
    eventTimerFill = document.getElementById("event-timer-fill");
    scienceToast = document.getElementById("science-toast");
    toolTooltip = document.getElementById("tool-tooltip");
    titleBestRecord = document.getElementById("title-best-record");
    btnMute = document.getElementById("btn-mute");
    btnGuide = document.getElementById("btn-guide");
    btnStart = document.getElementById("btn-start");
    btnSandbox = document.getElementById("btn-sandbox");
    btnWinRestart = document.getElementById("btn-win-restart");
    btnRetry = document.getElementById("btn-retry");
    btnGuideClose = document.getElementById("btn-guide-close");
    toastTimeout = null;
    unsubAutoSave;
    constructor(sim, sound) {
      this.sim = sim;
      this.sound = sound;
      this.bindDomEvents();
      this.bindSimEvents();
      void this.hydrateSave();
      this.syncUI();
    }
    async hydrateSave() {
      try {
        const loaded = await loadState("living_soil_records", DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.saveRecord = {
            ...DEFAULT_SAVE,
            ...loaded,
            bestSoilHealthPct: Number.isFinite(loaded.bestSoilHealthPct) ? loaded.bestSoilHealthPct : 0,
            maxWoodMassKg: Number.isFinite(loaded.maxWoodMassKg) ? loaded.maxWoodMassKg : 0,
            restorationsCompleted: Number.isFinite(loaded.restorationsCompleted) ? loaded.restorationsCompleted : 0
          };
        }
        this.renderBestRecord();
      } catch {
      }
      this.unsubAutoSave = registerAutoSave(
        () => {
          this.updateRecordsFromCurrentRun(false);
          return { living_soil_records: this.saveRecord };
        },
        { intervalMs: 12e3 }
      );
    }
    updateRecordsFromCurrentRun(won) {
      const snap = this.sim.getSnapshot();
      this.saveRecord.bestSoilHealthPct = Math.max(
        this.saveRecord.bestSoilHealthPct,
        snap.peakSoilHealthPct
      );
      this.saveRecord.maxWoodMassKg = Math.max(
        this.saveRecord.maxWoodMassKg,
        snap.woodMassKg
      );
      if (won) {
        this.saveRecord.restorationsCompleted += 1;
        if (this.saveRecord.fastestWinSec === null || snap.elapsedSec < this.saveRecord.fastestWinSec) {
          this.saveRecord.fastestWinSec = Math.round(snap.elapsedSec);
        }
      }
    }
    renderBestRecord() {
      if (this.saveRecord.bestSoilHealthPct > 15 || this.saveRecord.restorationsCompleted > 0) {
        const parts = [
          `Best Living Soil: ${this.saveRecord.bestSoilHealthPct}%`,
          `Max Wood: ${this.saveRecord.maxWoodMassKg} kg`
        ];
        if (this.saveRecord.fastestWinSec !== null) {
          parts.push(`Fastest Restore: ${formatTime(this.saveRecord.fastestWinSec)}`);
        }
        this.titleBestRecord.textContent = parts.join("  \u2022  ");
        this.titleBestRecord.classList.remove("hidden");
      }
    }
    bindDomEvents() {
      const startAction = () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.sim.startNewRun();
        this.syncUI();
      };
      this.btnStart.addEventListener("click", startAction);
      this.btnSandbox.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.enterSandbox();
        this.syncUI();
      });
      this.btnWinRestart.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.startNewRun();
        this.syncUI();
      });
      this.btnRetry.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.startNewRun();
        this.syncUI();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.btnGuide.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.paused = true;
        this.guideModal.classList.remove("hidden");
      });
      this.btnGuideClose.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.paused = false;
        this.guideModal.classList.add("hidden");
      });
      for (const toolId of TOOL_ORDER) {
        const btn = document.getElementById(`tool-${toolId}`);
        if (!btn) continue;
        btn.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          const ok = this.sim.applyTool(toolId);
          if (ok) {
            this.sound.playTool(toolId);
          } else {
            this.sound.playClick();
          }
          this.toolTooltip.textContent = TOOLS[toolId].tooltip;
          this.syncUI();
        });
        btn.addEventListener("mouseenter", () => {
          this.toolTooltip.textContent = TOOLS[toolId].tooltip;
        });
      }
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        if (this.sim.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          startAction();
          return;
        }
        if (e.key === "m" || e.key === "M") {
          const muted = this.sound.toggleMute();
          this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
          return;
        }
        if (e.key === "?" || e.key === "h" || e.key === "H") {
          if (this.sim.screen === "playing") {
            this.sim.paused = !this.sim.paused;
            this.guideModal.classList.toggle("hidden", !this.sim.paused);
          }
          return;
        }
        if (e.key === "Escape" && !this.guideModal.classList.contains("hidden")) {
          this.sim.paused = false;
          this.guideModal.classList.add("hidden");
          return;
        }
        if (this.sim.screen === "playing" && !this.sim.paused) {
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < TOOL_ORDER.length) {
            const toolId = TOOL_ORDER[idx];
            this.sound.unlockAndStartBgm();
            if (this.sim.applyTool(toolId)) {
              this.sound.playTool(toolId);
              this.toolTooltip.textContent = TOOLS[toolId].tooltip;
              this.syncUI();
            }
          }
        }
      });
    }
    bindSimEvents() {
      this.sim.on("insightUnlocked", (insight) => {
        this.showScienceToast(insight.title, insight.body);
      });
      this.sim.on("milestone", () => {
        this.sound.playMilestone();
      });
      this.sim.on("eventWarning", () => {
        this.sound.playEventAlert();
      });
      this.sim.on("victory", (snap) => {
        this.sound.playMilestone();
        this.updateRecordsFromCurrentRun(true);
        void saveState("living_soil_records", this.saveRecord);
        document.getElementById("win-wood").textContent = `${snap.woodMassKg} kg`;
        document.getElementById("win-carbon").textContent = `${snap.soilCarbonPct.toFixed(1)}%`;
        document.getElementById("win-topsoil").textContent = `${snap.topsoilDepthCm.toFixed(1)} cm`;
        document.getElementById("win-time").textContent = formatTime(snap.elapsedSec);
        this.syncUI();
      });
      this.sim.on("gameover", (snap) => {
        this.sound.playEventAlert();
        this.updateRecordsFromCurrentRun(false);
        void saveState("living_soil_records", this.saveRecord);
        document.getElementById("gameover-title").textContent = snap.topsoilDepthCm <= 0.1 ? "Topsoil Eroded" : "Tree Vitality Lost";
        document.getElementById("gameover-reason").textContent = snap.gameoverReason;
        document.getElementById("lose-health").textContent = `${snap.peakSoilHealthPct}%`;
        document.getElementById("lose-wood").textContent = `${snap.woodMassKg} kg`;
        this.syncUI();
      });
    }
    showScienceToast(title, body) {
      this.scienceToast.innerHTML = `<strong>${title}:</strong> ${body}`;
      this.scienceToast.classList.remove("hidden");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.scienceToast.classList.add("hidden");
      }, 6200);
    }
    syncUI() {
      const snap = this.sim.getSnapshot();
      const isPlaying = snap.screen === "playing";
      this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      this.victoryModal.classList.toggle("hidden", snap.screen !== "victory");
      this.gameoverModal.classList.toggle("hidden", snap.screen !== "gameover");
      this.topHud.classList.toggle("hidden", !isPlaying);
      this.bottomHud.classList.toggle("hidden", !isPlaying);
      this.btnMute.textContent = this.sound.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      if (!isPlaying) {
        this.eventBanner.classList.add("hidden");
        this.renderBestRecord();
        return;
      }
      this.valHealth.textContent = `${snap.soilHealthPct}%`;
      this.barHealth.style.width = `${Math.max(4, snap.soilHealthPct)}%`;
      this.valWood.textContent = `${snap.woodMassKg} kg`;
      this.valCarbon.textContent = `${snap.soilCarbonPct.toFixed(1)}%`;
      this.valTopsoil.textContent = `${snap.topsoilDepthCm.toFixed(1)} cm`;
      this.valEnergy.textContent = `${snap.bioEnergy}`;
      this.pillTopsoil.classList.toggle("danger-pulse", snap.topsoilDepthCm < 5.5 || snap.erosionRate > 0.35);
      const ev = snap.activeEvent;
      if (ev) {
        const cfg = EVENTS[ev.type];
        this.eventBanner.classList.remove("hidden", "event-monsoon", "event-blight", "event-drought");
        this.eventBanner.classList.add(`event-${ev.type}`);
        this.eventIcon.textContent = cfg.icon;
        this.eventTitle.textContent = ev.phase === "warning" ? `${cfg.name} Incoming (${Math.ceil(ev.remainingSec)}s)` : `${cfg.name} Active (${Math.ceil(ev.remainingSec)}s)`;
        this.eventHint.textContent = ev.phase === "warning" ? cfg.warningHint : cfg.activeHint;
        const pct = Math.max(0, Math.min(100, ev.remainingSec / ev.totalSec * 100));
        this.eventTimerFill.style.width = `${pct}%`;
      } else {
        this.eventBanner.classList.add("hidden");
      }
      const recTools = ev ? EVENTS[ev.type].recommendedTools : [];
      for (const toolId of TOOL_ORDER) {
        const btn = document.getElementById(`tool-${toolId}`);
        const costEl = document.getElementById(`cost-${toolId}`);
        const lvlEl = document.getElementById(`lvl-${toolId}`);
        if (!btn || !costEl || !lvlEl) continue;
        const lvl = this.sim.getToolLevel(toolId);
        const cost = this.sim.getToolCost(toolId);
        const cfg = TOOLS[toolId];
        const maxed = lvl >= cfg.maxLevel && toolId !== "mulch" && toolId !== "microbes";
        const affordable = this.sim.canAfford(toolId);
        costEl.textContent = maxed ? "MAX" : `${cost}\u2600\uFE0F`;
        lvlEl.textContent = toolId === "worms" ? `${lvl}` : `Lv ${lvl}`;
        btn.classList.toggle("cannot-afford", !affordable);
        btn.classList.toggle("recommended", recTools.includes(toolId) && affordable);
        btn.disabled = maxed;
      }
    }
    dispose() {
      this.unsubAutoSave?.();
    }
  };

  // src/scenes/EcosystemScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function lerpColor(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
    const r1 = c1 >> 16 & 255;
    const g1 = c1 >> 8 & 255;
    const b1 = c1 & 255;
    const r2 = c2 >> 16 & 255;
    const g2 = c2 >> 8 & 255;
    const b2 = c2 & 255;
    const r = Math.round(lerp(r1, r2, k));
    const g = Math.round(lerp(g1, g2, k));
    const b = Math.round(lerp(b1, b2, k));
    return r << 16 | g << 8 | b;
  }
  var EcosystemScene = class extends import_phaser.default.Scene {
    sim;
    sfx;
    skyImage;
    soilGfx;
    rootGfx;
    treeGfx;
    fxGfx;
    weatherGfx;
    leafSprites = [];
    wormSprites = /* @__PURE__ */ new Map();
    mulchSprites = [];
    mushroomSprites = [];
    calloutTexts = /* @__PURE__ */ new Map();
    strataLabels = [];
    noCraterBadge;
    co2Particles = [];
    fallingLeaves = [];
    rainDrops = [];
    microbeMotes = [];
    viewW = 1280;
    viewH = 720;
    horizonY = 330;
    animTime = 0;
    leafSpawnTimer = 0;
    rainSfxTimer = 0;
    onResizeBound;
    onToolAppliedBound;
    constructor() {
      super({ key: "EcosystemScene" });
    }
    init(data) {
      this.sim = data.sim;
      this.sfx = data.sound;
      this.leafSprites = [];
      this.wormSprites.clear();
      this.mulchSprites = [];
      this.mushroomSprites = [];
      this.calloutTexts.clear();
      this.strataLabels = [];
      this.co2Particles = [];
      this.fallingLeaves = [];
      this.rainDrops = [];
      this.microbeMotes = [];
      this.animTime = 0;
    }
    preload() {
      this.load.image("woodland_sky", "assets/backgrounds/woodland_sky.png");
      this.load.image("earthworm", "assets/sprites/earthworm.png");
      this.load.image("leaf_cluster", "assets/sprites/leaf_cluster.png");
      this.load.image("mushroom_clump", "assets/sprites/mushroom_clump.png");
      this.load.image("compost_mulch", "assets/sprites/compost_mulch.png");
    }
    create() {
      this.skyImage = this.add.image(0, 0, "woodland_sky").setOrigin(0.5, 1).setDepth(1);
      this.soilGfx = this.add.graphics().setDepth(3);
      this.rootGfx = this.add.graphics().setDepth(5);
      this.treeGfx = this.add.graphics().setDepth(8);
      this.fxGfx = this.add.graphics().setDepth(14);
      this.weatherGfx = this.add.graphics().setDepth(16);
      const labelStyle = {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#f5ead4",
        backgroundColor: "rgba(44, 30, 20, 0.58)",
        padding: { x: 6, y: 2 }
      };
      this.strataLabels = [
        this.add.text(14, 0, "TOPSOIL", labelStyle).setDepth(17),
        this.add.text(14, 0, "SUBSOIL", labelStyle).setDepth(17),
        this.add.text(14, 0, "BEDROCK & AQUIFER", labelStyle).setDepth(17)
      ];
      this.noCraterBadge = this.add.text(0, 0, "No Crater: 95% of wood is built from CO\u2082 + Water", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#fef3c7",
        backgroundColor: "rgba(30, 58, 42, 0.72)",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 0.5).setDepth(17);
      for (const seg of this.sim.branches) {
        if (seg.hasLeafCluster) {
          const spr = this.add.image(0, 0, "leaf_cluster").setOrigin(0.5, 0.5).setDepth(10).setVisible(false);
          spr.setData("branchId", seg.id);
          this.leafSprites.push(spr);
        }
      }
      const mulchSlots = [-0.26, -0.14, 0.14, 0.26, -0.36, 0.36];
      for (let i = 0; i < mulchSlots.length; i++) {
        const spr = this.add.image(0, 0, "compost_mulch").setOrigin(0.5, 0.85).setDepth(9).setVisible(false);
        spr.setData("offsetX", mulchSlots[i]);
        spr.setData("slotIdx", i);
        this.mulchSprites.push(spr);
      }
      const mushSlots = [-0.2, 0.21, -0.32, 0.33];
      for (let i = 0; i < mushSlots.length; i++) {
        const spr = this.add.image(0, 0, "mushroom_clump").setOrigin(0.5, 0.92).setDepth(11).setVisible(false);
        spr.setData("offsetX", mushSlots[i]);
        spr.setData("slotIdx", i);
        this.mushroomSprites.push(spr);
      }
      for (let i = 0; i < 42; i++) {
        this.microbeMotes.push({
          nx: 0.08 + i * 0.193 % 0.84,
          ny: 0.06 + i * 0.271 % 0.66,
          phase: i * 0.77,
          size: 1.8 + i % 3 * 0.9
        });
      }
      for (let i = 0; i < 24; i++) {
        this.co2Particles.push(this.createCo2Particle(Math.random()));
      }
      for (let i = 0; i < 75; i++) {
        this.rainDrops.push({
          x: Math.random() * 1400,
          y: Math.random() * 500,
          len: 14 + Math.random() * 16,
          speed: 520 + Math.random() * 240
        });
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.sim.screen !== "playing" || this.sim.paused) return;
        if (pointer.y > this.viewH - 86 || pointer.y < 64) return;
        this.sfx.unlockAndStartBgm();
        const nx = import_phaser.default.Math.Clamp(pointer.x / this.viewW, 0.05, 0.95);
        if (pointer.y < this.horizonY) {
          const ny = import_phaser.default.Math.Clamp(pointer.y / this.viewH, 0.1, 0.44);
          this.sim.tapSky(nx, ny);
          this.sfx.playCarbonTap();
          for (let i = 0; i < 5; i++) {
            const p = this.createCo2Particle(0);
            p.x = pointer.x + (Math.random() - 0.5) * 32;
            p.y = pointer.y + (Math.random() - 0.5) * 24;
            p.bright = true;
            p.size = 5.2;
            p.speed = 0.75 + Math.random() * 0.35;
            this.co2Particles.push(p);
          }
        } else {
          const soilH = Math.max(1, this.viewH - this.horizonY);
          const nySoil = import_phaser.default.Math.Clamp((pointer.y - this.horizonY) / soilH, 0.02, 0.85);
          this.sim.tapSoil(nx, nySoil);
          this.sfx.playSoilTap();
        }
      });
      this.onToolAppliedBound = (tool) => {
        if (tool === "canopy") {
          for (let i = 0; i < 8; i++) {
            const p = this.createCo2Particle(0);
            p.bright = true;
            p.size = 5.5;
            this.co2Particles.push(p);
          }
        }
      };
      this.sim.on("toolApplied", this.onToolAppliedBound);
      this.updateLayout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        if (this.onToolAppliedBound) {
          this.sim.off("toolApplied", this.onToolAppliedBound);
        }
        this.wormSprites.clear();
        this.calloutTexts.clear();
      });
    }
    updateLayout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(300, h);
      this.horizonY = Math.round(this.viewH * 0.47);
      const skyScale = Math.max(this.viewW / 2048, (this.horizonY + 24) / 1024);
      this.skyImage.setPosition(this.viewW * 0.5, this.horizonY + 18);
      this.skyImage.setScale(skyScale);
      const soilH = this.viewH - this.horizonY;
      const hideLabels = this.viewW < 620;
      this.strataLabels[0].setPosition(14, this.horizonY + 12).setVisible(!hideLabels);
      this.strataLabels[1].setPosition(14, this.horizonY + soilH * 0.34).setVisible(!hideLabels);
      this.strataLabels[2].setPosition(14, this.horizonY + soilH * 0.8).setVisible(!hideLabels);
      this.noCraterBadge.setPosition(this.viewW * 0.5, this.horizonY + 16);
      this.noCraterBadge.setVisible(this.viewH > 420 && this.sim.screen === "playing");
    }
    createCo2Particle(initialProgress) {
      const startLeft = Math.random() < 0.5;
      const x = startLeft ? Math.random() * this.viewW * 0.36 : this.viewW * (0.64 + Math.random() * 0.36);
      const y = 36 + Math.random() * Math.max(80, this.horizonY - 90);
      const treeScale = this.getTreeScale();
      const targetX = this.viewW * 0.5 + (Math.random() - 0.5) * treeScale * 0.95;
      const targetY = this.horizonY - treeScale * (0.58 + Math.random() * 0.42);
      return {
        x,
        y,
        targetX,
        targetY,
        progress: initialProgress,
        speed: 0.24 + Math.random() * 0.18,
        curveOffset: (Math.random() - 0.5) * 70,
        size: 3 + Math.random() * 2.2,
        bright: false
      };
    }
    getTreeScale() {
      const growthNorm = import_phaser.default.Math.Clamp((this.sim.woodMassKg - 14) / 480, 0, 1);
      const maxTreeH = Math.min(this.horizonY * 0.84, this.viewW * 0.36);
      return lerp(maxTreeH * 0.42, maxTreeH * 1, Math.pow(growthNorm, 0.72));
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.animTime += dt;
      this.sim.step(dt);
      this.noCraterBadge.setVisible(
        this.viewH > 430 && this.sim.screen === "playing" && this.sim.woodMassKg >= 24
      );
      this.renderSoilCrossSection();
      this.renderRootsAndMicrobes();
      this.renderWorms();
      this.renderSurfaceProps();
      this.renderTreeAndCanopy();
      this.renderCo2AndLeaves(dt);
      this.renderWeather(dt);
      this.renderCallouts();
    }
    renderSoilCrossSection() {
      const g = this.soilGfx;
      g.clear();
      const w = this.viewW;
      const soilTop = this.horizonY;
      const soilH = this.viewH - soilTop;
      const cellW = w / GRID_COLS;
      const cellH = soilH / GRID_ROWS;
      const topsoilFrac = import_phaser.default.Math.Clamp(this.sim.topsoilDepthCm / 110, 0.04, 0.38);
      for (const cell of this.sim.soilGrid) {
        const cx = cell.col * cellW;
        const cy = soilTop + cell.row * cellH;
        const rowNorm = (cell.row + 0.5) / GRID_ROWS;
        let color;
        if (cell.stratum === "bedrock") {
          color = lerpColor(5985100, 3886430, cell.moisture * 0.45);
        } else if (rowNorm <= topsoilFrac) {
          const richness = import_phaser.default.Math.Clamp(cell.carbon * 0.65 + cell.aeration * 0.25 + cell.moisture * 0.1, 0, 1);
          color = lerpColor(13218448, 3547411, richness);
        } else {
          const richness = import_phaser.default.Math.Clamp(cell.carbon * 0.55 + cell.aeration * 0.3, 0, 1);
          color = lerpColor(10583897, 5191202, richness);
        }
        g.fillStyle(color, 1);
        g.fillRect(cx - 0.5, cy - 0.5, cellW + 1.5, cellH + 1.5);
        if (cell.stratum !== "bedrock") {
          if (cell.aeration > 0.25) {
            g.fillStyle(2167561, 0.18 + cell.aeration * 0.22);
            const px = cx + (cell.col * 37 + cell.row * 17) % 10 * 0.08 * cellW + cellW * 0.12;
            const py = cy + (cell.col * 19 + cell.row * 41) % 10 * 0.07 * cellH + cellH * 0.15;
            g.fillCircle(px, py, 2.2 + cell.aeration * 2.5);
          }
          if (cell.carbon > 0.28) {
            g.fillStyle(5424268, 0.14 + cell.carbon * 0.26);
            const hx = cx + (cell.col * 23 + cell.row * 53) % 10 * 0.08 * cellW + cellW * 0.1;
            const hy = cy + (cell.col * 29 + cell.row * 13) % 10 * 0.08 * cellH + cellH * 0.1;
            g.fillCircle(hx, hy, 1.8 + cell.carbon * 1.8);
          }
        }
      }
      const bedrockY = soilTop + soilH * 0.8;
      g.fillStyle(3718648, 0.18 + this.sim.moisturePct / 100 * 0.2);
      g.fillRect(0, bedrockY + soilH * 0.08, w, soilH * 0.12);
      g.lineStyle(2, 3880240, 0.55);
      for (let i = 0; i < 9; i++) {
        const rx = i / 8 * w;
        g.beginPath();
        g.moveTo(rx, bedrockY);
        g.lineTo(rx + 28, bedrockY + 14);
        g.lineTo(rx + 68, bedrockY + 6);
        g.strokePath();
      }
      const meadowHealth = this.sim.soilHealthPct / 100;
      const grassColor = lerpColor(12100722, 4033610, meadowHealth);
      const grassTopColor = lerpColor(13811855, 5945443, meadowHealth);
      g.fillStyle(grassColor, 1);
      g.fillRect(0, soilTop - 6, w, 12);
      g.fillStyle(grassTopColor, 0.9);
      g.fillRect(0, soilTop - 8, w, 5);
      if (meadowHealth > 0.2) {
        const bladeCount = Math.floor(24 + meadowHealth * 44);
        g.lineStyle(2, grassTopColor, 0.9);
        for (let i = 0; i < bladeCount; i++) {
          const bx = i * 73.1 % 100 * 0.01 * w;
          const sway = Math.sin(this.animTime * 2 + i) * 3;
          const bh = 6 + i % 4 * 3 * meadowHealth;
          g.beginPath();
          g.moveTo(bx, soilTop - 5);
          g.lineTo(bx + sway, soilTop - 5 - bh);
          g.strokePath();
        }
      }
    }
    renderRootsAndMicrobes() {
      const g = this.rootGfx;
      g.clear();
      const cx = this.viewW * 0.5;
      const soilTop = this.horizonY;
      const soilH = this.viewH - soilTop;
      const rootSpreadX = Math.min(this.viewW * 0.44, 440);
      const rootMaxDepth = soilH * 0.86;
      const unlockedStage = this.sim.rootLevel;
      const microbeGlow = this.sim.microbePct / 100;
      const blightActive = this.sim.activeEvent?.phase === "active" && this.sim.activeEvent.type === "blight";
      if (microbeGlow > 0.15) {
        const hyphaeColor = blightActive ? 11032055 : 16498468;
        g.lineStyle(1.4, hyphaeColor, 0.16 + microbeGlow * 0.34);
        for (const seg of this.sim.roots) {
          if (seg.unlockStage > unlockedStage) continue;
          if (seg.depth < 1) continue;
          const x2 = cx + seg.x2 * rootSpreadX;
          const y2 = soilTop + seg.y2 * rootMaxDepth;
          const filamentLen = 16 + microbeGlow * 28;
          for (let k = -1; k <= 1; k++) {
            const ang = Math.PI * 0.5 + k * 0.85 + Math.sin(this.animTime + seg.id) * 0.08;
            g.beginPath();
            g.moveTo(x2, y2);
            g.lineTo(x2 + Math.cos(ang) * filamentLen, y2 + Math.sin(ang) * filamentLen * 0.7);
            g.strokePath();
          }
        }
      }
      const baseThick = 9 + Math.min(18, this.sim.woodMassKg / 500 * 16 + this.sim.rootLevel * 1.1);
      for (const seg of this.sim.roots) {
        if (seg.unlockStage > unlockedStage) continue;
        const x1 = cx + seg.x1 * rootSpreadX;
        const y1 = soilTop + seg.y1 * rootMaxDepth;
        const x2 = cx + seg.x2 * rootSpreadX;
        const y2 = soilTop + seg.y2 * rootMaxDepth;
        const thick = Math.max(1.8, baseThick * seg.thicknessFactor);
        g.lineStyle(thick + 2, 3875860, 0.92);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokePath();
        g.fillStyle(3875860, 0.92);
        g.fillCircle(x1, y1, (thick + 2) * 0.5);
        g.fillCircle(x2, y2, (thick + 2) * 0.5);
        g.lineStyle(thick, 9396793, 0.95);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokePath();
        g.fillStyle(9396793, 0.95);
        g.fillCircle(x1, y1, thick * 0.5);
        g.fillCircle(x2, y2, thick * 0.5);
        const tWater = (this.animTime * 0.55 + seg.exudatePhase) % 1;
        const wx = lerp(x2, x1, tWater);
        const wy = lerp(y2, y1, tWater);
        g.fillStyle(3718648, 0.75);
        g.fillCircle(wx, wy, Math.max(1.8, thick * 0.28));
        const tSugar = (this.animTime * 0.42 + seg.exudatePhase + 0.5) % 1;
        const sx = lerp(x1, x2, tSugar);
        const sy = lerp(y1, y2, tSugar);
        g.fillStyle(16498468, 0.7);
        g.fillCircle(sx, sy, Math.max(1.6, thick * 0.25));
      }
      const visibleMotes = Math.floor(this.microbeMotes.length * import_phaser.default.Math.Clamp(microbeGlow * 1.1, 0.12, 1));
      for (let i = 0; i < visibleMotes; i++) {
        const m = this.microbeMotes[i];
        const pulse = 0.35 + 0.65 * Math.sin(this.animTime * 3.1 + m.phase);
        const mx = m.nx * this.viewW;
        const my = soilTop + m.ny * soilH;
        const col = blightActive ? 12616956 : i % 2 === 0 ? 16498468 : 3462041;
        g.fillStyle(col, pulse * 0.72);
        g.fillCircle(mx, my, m.size * (0.8 + pulse * 0.35));
      }
    }
    renderWorms() {
      const soilTop = this.horizonY;
      const soilH = this.viewH - soilTop;
      const activeIds = /* @__PURE__ */ new Set();
      for (const w of this.sim.worms) {
        activeIds.add(w.id);
        let spr = this.wormSprites.get(w.id);
        if (!spr) {
          spr = this.add.image(0, 0, "earthworm").setOrigin(0.5, 0.5).setDepth(7);
          this.wormSprites.set(w.id, spr);
        }
        const x = w.nx * this.viewW;
        const y = soilTop + w.ny * soilH;
        const scale = this.viewW < 640 ? 0.18 : 0.24;
        spr.setPosition(x, y);
        spr.setScale(scale * (1 + Math.sin(w.wigglePhase) * 0.08), scale * (1 - Math.sin(w.wigglePhase) * 0.06));
        spr.setFlipX(w.facing < 0);
        spr.setRotation(Math.sin(w.wigglePhase * 0.5) * 0.14);
      }
      for (const [id, spr] of this.wormSprites.entries()) {
        if (!activeIds.has(id)) {
          spr.destroy();
          this.wormSprites.delete(id);
        }
      }
    }
    renderSurfaceProps() {
      const cx = this.viewW * 0.5;
      const y = this.horizonY - 2;
      const spread = Math.min(this.viewW * 0.45, 420);
      const visibleMulch = Math.min(this.mulchSprites.length, Math.ceil(this.sim.mulchLevel * 0.85));
      for (let i = 0; i < this.mulchSprites.length; i++) {
        const spr = this.mulchSprites[i];
        const offsetX = spr.getData("offsetX");
        spr.setVisible(i < visibleMulch);
        spr.setPosition(cx + offsetX * spread, y + 4);
        const s = this.viewW < 640 ? 0.3 : 0.44;
        spr.setScale(s);
      }
      const visibleMush = this.sim.microbePct > 28 ? Math.min(this.mushroomSprites.length, Math.floor((this.sim.microbePct - 18) / 18)) : 0;
      for (let i = 0; i < this.mushroomSprites.length; i++) {
        const spr = this.mushroomSprites[i];
        const offsetX = spr.getData("offsetX");
        spr.setVisible(i < visibleMush);
        spr.setPosition(cx + offsetX * spread, y + 2);
        const s = this.viewW < 640 ? 0.18 : 0.28;
        spr.setScale(s);
      }
    }
    renderTreeAndCanopy() {
      const g = this.treeGfx;
      g.clear();
      const cx = this.viewW * 0.5;
      const baseY = this.horizonY - 2;
      const treeScale = this.getTreeScale();
      const unlockedStage = Math.max(1, this.sim.canopyLevel);
      const woodNorm = import_phaser.default.Math.Clamp((this.sim.woodMassKg - 14) / 500, 0, 1);
      const trunkThick = lerp(12, 42, Math.pow(woodNorm, 0.7));
      const sway = Math.sin(this.animTime * 1.15) * (3.5 + woodNorm * 3);
      const nodePositions = /* @__PURE__ */ new Map();
      for (const seg of this.sim.branches) {
        if (seg.unlockStage > unlockedStage) continue;
        const sway1 = seg.depth === 0 ? 0 : sway * (seg.depth * 0.35);
        const sway2 = sway * ((seg.depth + 0.5) * 0.45);
        const x1 = cx + seg.x1 * treeScale + sway1;
        const y1 = baseY + seg.y1 * treeScale;
        const x2 = cx + seg.x2 * treeScale + sway2;
        const y2 = baseY + seg.y2 * treeScale;
        nodePositions.set(seg.id, { x: x2, y: y2 });
        const thick = Math.max(3, trunkThick * seg.thicknessFactor);
        g.lineStyle(thick + 3, 3875860, 1);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokePath();
        g.lineStyle(thick, 7030056, 1);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokePath();
        g.lineStyle(Math.max(1.5, thick * 0.25), 10251588, 0.65);
        g.beginPath();
        g.moveTo(x1 + thick * 0.22, y1);
        g.lineTo(x2 + thick * 0.22, y2);
        g.strokePath();
      }
      const trunkTopY = baseY - treeScale * 0.62;
      for (let i = 0; i < 4; i++) {
        const tUp = (this.animTime * 0.48 + i * 0.25) % 1;
        g.fillStyle(3718648, 0.75);
        g.fillCircle(cx - trunkThick * 0.14, lerp(baseY - 4, trunkTopY, tUp), 2.8);
        const tDown = (this.animTime * 0.42 + i * 0.25 + 0.12) % 1;
        g.fillStyle(3462041, 0.78);
        g.fillCircle(cx + trunkThick * 0.14, lerp(trunkTopY, baseY - 4, tDown), 2.8);
      }
      const leafBaseScale = lerp(0.2, 0.44, Math.pow(woodNorm, 0.65)) * (this.viewW < 640 ? 0.78 : 1);
      const vitalityTint = this.sim.treeVitalityPct < 45 ? 13943671 : 16777215;
      for (const spr of this.leafSprites) {
        const branchId = spr.getData("branchId");
        const pos = nodePositions.get(branchId);
        if (pos) {
          const rustle = Math.sin(this.animTime * 2.1 + branchId) * 0.05;
          spr.setVisible(true);
          spr.setPosition(pos.x, pos.y);
          spr.setScale(leafBaseScale * (0.9 + branchId % 3 * 0.1));
          spr.setRotation(rustle);
          if (vitalityTint !== 16777215) {
            spr.setTint(vitalityTint);
          } else {
            spr.clearTint();
          }
        } else {
          spr.setVisible(false);
        }
      }
    }
    renderCo2AndLeaves(dt) {
      const g = this.fxGfx;
      g.clear();
      const desiredCount = Math.min(54, Math.floor(14 + this.sim.co2IntakeRate * 3.2));
      while (this.co2Particles.length < desiredCount) {
        this.co2Particles.push(this.createCo2Particle(0));
      }
      if (this.co2Particles.length > 72) {
        this.co2Particles.splice(0, this.co2Particles.length - 72);
      }
      for (let i = 0; i < this.co2Particles.length; i++) {
        const p = this.co2Particles[i];
        p.progress += p.speed * dt;
        if (p.progress >= 1) {
          this.co2Particles[i] = this.createCo2Particle(0);
          continue;
        }
        const t = p.progress;
        const inv = 1 - t;
        const midX = (p.x + p.targetX) * 0.5;
        const midY = (p.y + p.targetY) * 0.5 + p.curveOffset;
        const curX = inv * inv * p.x + 2 * inv * t * midX + t * t * p.targetX;
        const curY = inv * inv * p.y + 2 * inv * t * midY + t * t * p.targetY;
        const prevT = Math.max(0, t - 0.08);
        const pInv = 1 - prevT;
        const prevX = pInv * pInv * p.x + 2 * pInv * prevT * midX + prevT * prevT * p.targetX;
        const prevY = pInv * pInv * p.y + 2 * pInv * prevT * midY + prevT * prevT * p.targetY;
        const alpha = Math.sin(t * Math.PI) * (p.bright ? 0.95 : 0.72);
        const trailCol = p.bright ? 6809849 : 3462041;
        g.lineStyle(p.size * 0.65, trailCol, alpha * 0.55);
        g.beginPath();
        g.moveTo(prevX, prevY);
        g.lineTo(curX, curY);
        g.strokePath();
        g.fillStyle(3718648, alpha * 0.35);
        g.fillCircle(curX, curY, p.size * 2.1);
        g.fillStyle(11006928, alpha);
        g.fillCircle(curX, curY, p.size);
      }
      this.leafSpawnTimer -= dt;
      if (this.leafSpawnTimer <= 0 && this.fallingLeaves.length < 12) {
        this.leafSpawnTimer = Math.max(0.7, 2.2 - this.sim.canopyLevel * 0.14);
        const treeScale = this.getTreeScale();
        this.fallingLeaves.push({
          x: this.viewW * 0.5 + (Math.random() - 0.5) * treeScale * 0.95,
          y: this.horizonY - treeScale * (0.55 + Math.random() * 0.3),
          vx: (Math.random() - 0.5) * 20,
          vy: 18 + Math.random() * 14,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 2.4,
          color: Math.random() < 0.5 ? 14251782 : 6660877,
          size: 4.5 + Math.random() * 2.5
        });
      }
      for (let i = this.fallingLeaves.length - 1; i >= 0; i--) {
        const lf = this.fallingLeaves[i];
        lf.x += (lf.vx + Math.sin(this.animTime * 2.6 + i) * 18) * dt;
        lf.y += lf.vy * dt;
        lf.rot += lf.vRot * dt;
        g.fillStyle(lf.color, 0.88);
        g.fillEllipse(lf.x, lf.y, lf.size * 1.8, lf.size);
        if (lf.y >= this.horizonY - 2) {
          this.fallingLeaves.splice(i, 1);
        }
      }
    }
    renderWeather(dt) {
      const g = this.weatherGfx;
      g.clear();
      const ev = this.sim.activeEvent;
      const isActive = ev?.phase === "active";
      if (!isActive || ev?.type === "drought") {
        const intensity = ev?.type === "drought" && isActive ? 0.22 : 0.08;
        g.fillStyle(16707722, intensity);
        for (let i = 0; i < 3; i++) {
          const rx = this.viewW * (0.22 + i * 0.28) + Math.sin(this.animTime * 0.3 + i) * 18;
          g.beginPath();
          g.moveTo(rx - 40, 0);
          g.lineTo(rx + 40, 0);
          g.lineTo(rx - 90, this.horizonY);
          g.lineTo(rx - 180, this.horizonY);
          g.closePath();
          g.fillPath();
        }
      }
      if (!isActive || !ev) return;
      if (ev.type === "drought") {
        g.fillStyle(16347926, 0.14 + Math.sin(this.animTime * 3) * 0.03);
        g.fillRect(0, 0, this.viewW, this.horizonY + 26);
      } else if (ev.type === "blight") {
        g.fillStyle(5774471, 0.18 + Math.sin(this.animTime * 2.5) * 0.04);
        g.fillRect(0, this.horizonY, this.viewW, this.viewH - this.horizonY);
        g.fillStyle(14202110, 0.45);
        for (let i = 0; i < 16; i++) {
          const sx = (i * 97 + this.animTime * 24) % this.viewW;
          const sy = this.horizonY + 18 + i * 53 % Math.max(40, this.viewH - this.horizonY - 40);
          g.fillCircle(sx, sy, 3 + i % 3);
        }
      } else if (ev.type === "monsoon") {
        g.fillStyle(1981023, 0.22);
        g.fillRect(0, 0, this.viewW, this.horizonY);
        this.rainSfxTimer -= dt;
        if (this.rainSfxTimer <= 0) {
          this.rainSfxTimer = 0.85;
          this.sfx.playRain();
        }
        g.lineStyle(1.8, 12248829, 0.65);
        for (const r of this.rainDrops) {
          r.x -= r.speed * 0.22 * dt;
          r.y += r.speed * dt;
          if (r.y > this.horizonY + 8) {
            r.y = -20;
            r.x = Math.random() * (this.viewW + 180);
          }
          g.beginPath();
          g.moveTo(r.x, r.y);
          g.lineTo(r.x - r.len * 0.22, r.y + r.len);
          g.strokePath();
        }
        if (this.sim.erosionRate > 0.25) {
          g.fillStyle(9584654, 0.35);
          g.fillRect(0, this.horizonY - 4, this.viewW, 10);
        }
      }
    }
    renderCallouts() {
      const activeIds = /* @__PURE__ */ new Set();
      for (const c of this.sim.callouts) {
        activeIds.add(c.id);
        let txt = this.calloutTexts.get(c.id);
        if (!txt) {
          txt = this.add.text(0, 0, c.text, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "15px",
            fontStyle: "bold",
            color: c.color,
            stroke: "#23150b",
            strokeThickness: 4
          }).setOrigin(0.5, 0.5).setDepth(20);
          this.calloutTexts.set(c.id, txt);
        }
        const alpha = import_phaser.default.Math.Clamp(1 - c.age / c.lifetime, 0, 1);
        txt.setPosition(c.nx * this.viewW, c.ny * this.viewH);
        txt.setAlpha(alpha);
      }
      for (const [id, txt] of this.calloutTexts.entries()) {
        if (!activeIds.has(id)) {
          txt.destroy();
          this.calloutTexts.delete(id);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);

  // src/simulation.ts
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }
  function seededRand(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  var EcosystemSimulation = class extends import_index.default {
    screen = "title";
    sandboxMode = false;
    paused = false;
    elapsedSec = 0;
    bioEnergy = 36;
    woodMassKg = 14;
    soilCarbonPct = 0.65;
    // starts degraded ~0.6%, thriving >= 6.0%
    topsoilDepthCm = 11;
    // starts thin 11cm, thriving >= 36cm, loss <= 0
    soilHealthPct = 12;
    peakSoilHealthPct = 12;
    treeVitalityPct = 78;
    moisturePct = 42;
    aerationPct = 20;
    microbePct = 18;
    canopyLevel = 1;
    rootLevel = 1;
    wormCount = 1;
    microbeLevel = 1;
    mulchLevel = 0;
    co2IntakeRate = 0;
    erosionRate = 0;
    gameoverReason = "";
    activeEvent = null;
    nextEventCooldown = 20;
    eventCycleIndex = 0;
    eventOrder = ["drought", "monsoon", "blight"];
    soilGrid = [];
    branches = [];
    roots = [];
    worms = [];
    callouts = [];
    nextCalloutId = 1;
    nextWormId = 1;
    unlockedInsights = /* @__PURE__ */ new Set();
    unlockedMilestones = /* @__PURE__ */ new Set();
    constructor() {
      super();
      this.buildSkeletons();
      this.reset("title");
    }
    reset(targetScreen = "playing") {
      this.screen = targetScreen;
      this.sandboxMode = false;
      this.paused = false;
      this.elapsedSec = 0;
      this.bioEnergy = 36;
      this.woodMassKg = 14;
      this.soilCarbonPct = 0.65;
      this.topsoilDepthCm = 11;
      this.treeVitalityPct = 82;
      this.moisturePct = 45;
      this.aerationPct = 22;
      this.microbePct = 18;
      this.canopyLevel = 1;
      this.rootLevel = 1;
      this.wormCount = 1;
      this.microbeLevel = 1;
      this.mulchLevel = 0;
      this.co2IntakeRate = 1.6;
      this.erosionRate = 0;
      this.gameoverReason = "";
      this.activeEvent = null;
      this.nextEventCooldown = 22;
      this.eventCycleIndex = 0;
      this.callouts = [];
      this.unlockedInsights.clear();
      this.unlockedMilestones.clear();
      this.initSoilGrid();
      this.worms = [];
      this.spawnWorm();
      this.recomputeSoilHealth();
      this.peakSoilHealthPct = this.soilHealthPct;
    }
    startNewRun() {
      this.reset("playing");
      this.unlockInsight("air_and_water");
    }
    enterSandbox() {
      if (this.screen === "victory") {
        this.sandboxMode = true;
        this.screen = "playing";
        this.addCallout(0.5, 0.38, "Sandbox Mode Active!", "#34d399");
      }
    }
    initSoilGrid() {
      this.soilGrid = [];
      const rand = seededRand(7751);
      for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
          const stratum = row < 3 ? "topsoil" : row < 8 ? "subsoil" : "bedrock";
          const distFromCenter = Math.abs((col + 0.5) / GRID_COLS - 0.5);
          const centerBoost = Math.max(0, 1 - distFromCenter * 3.2) * 0.14;
          this.soilGrid.push({
            col,
            row,
            carbon: clamp((stratum === "topsoil" ? 0.12 : 0.04) + centerBoost + rand() * 0.04, 0, 1),
            aeration: clamp((stratum === "topsoil" ? 0.16 : 0.07) + centerBoost * 0.8 + rand() * 0.04, 0, 1),
            moisture: clamp((stratum === "bedrock" ? 0.72 : 0.34) + rand() * 0.06, 0, 1),
            microbes: clamp((stratum === "topsoil" ? 0.14 : 0.05) + centerBoost + rand() * 0.03, 0, 1),
            stratum
          });
        }
      }
    }
    buildSkeletons() {
      const rand = seededRand(2026);
      this.branches = [];
      let bId = 1;
      const trunk1 = {
        id: bId++,
        parentId: null,
        x1: 0,
        y1: 0,
        x2: 0,
        y2: -0.34,
        depth: 0,
        thicknessFactor: 1,
        unlockStage: 0,
        hasLeafCluster: false,
        swayPhase: 0
      };
      const trunk2 = {
        id: bId++,
        parentId: trunk1.id,
        x1: 0,
        y1: -0.34,
        x2: 0.01,
        y2: -0.64,
        depth: 0,
        thicknessFactor: 0.78,
        unlockStage: 0,
        hasLeafCluster: true,
        swayPhase: 0.5
      };
      this.branches.push(trunk1, trunk2);
      const growBranch = (parentId, x, y, angle, len, depth, stage) => {
        if (depth > 3) return;
        const x2 = x + Math.cos(angle) * len;
        const y2 = y + Math.sin(angle) * len;
        const seg = {
          id: bId++,
          parentId,
          x1: x,
          y1: y,
          x2,
          y2,
          depth,
          thicknessFactor: Math.pow(0.65, depth),
          unlockStage: stage,
          hasLeafCluster: depth >= 2 || stage <= 2,
          swayPhase: rand() * Math.PI * 2
        };
        this.branches.push(seg);
        if (depth < 3) {
          const spread = 0.42 + rand() * 0.2;
          const childLen = len * (0.72 + rand() * 0.12);
          growBranch(seg.id, x2, y2, angle - spread, childLen, depth + 1, Math.min(10, stage + 1));
          growBranch(seg.id, x2, y2, angle + spread, childLen, depth + 1, Math.min(10, stage + 2));
        }
      };
      growBranch(trunk2.id, 0, -0.58, -Math.PI / 2 - 0.65, 0.34, 1, 1);
      growBranch(trunk2.id, 0, -0.58, -Math.PI / 2 + 0.62, 0.34, 1, 1);
      growBranch(trunk2.id, 0.01, -0.64, -Math.PI / 2 - 0.15, 0.36, 1, 2);
      growBranch(trunk2.id, 0.01, -0.64, -Math.PI / 2 + 0.22, 0.35, 1, 2);
      growBranch(trunk1.id, -0.01, -0.44, -Math.PI / 2 - 0.92, 0.3, 1, 3);
      growBranch(trunk1.id, 0.01, -0.46, -Math.PI / 2 + 0.9, 0.3, 1, 3);
      growBranch(trunk2.id, 0, -0.62, -Math.PI / 2 - 0.42, 0.38, 1, 5);
      growBranch(trunk2.id, 0, -0.62, -Math.PI / 2 + 0.45, 0.38, 1, 5);
      this.roots = [];
      let rId = 1;
      const growRoot = (parentId, x, y, angle, len, depth, stage) => {
        if (depth > 3) return;
        const x2 = clamp(x + Math.cos(angle) * len, -0.88, 0.88);
        const y2 = clamp(y + Math.sin(angle) * len, 0.05, 0.88);
        const seg = {
          id: rId++,
          parentId,
          x1: x,
          y1: y,
          x2,
          y2,
          depth,
          thicknessFactor: Math.pow(0.66, depth),
          unlockStage: stage,
          exudatePhase: rand() * Math.PI * 2
        };
        this.roots.push(seg);
        if (depth < 3) {
          const spread = 0.38 + rand() * 0.22;
          const childLen = len * (0.76 + rand() * 0.12);
          growRoot(seg.id, x2, y2, angle - spread, childLen, depth + 1, Math.min(10, stage + 1));
          growRoot(seg.id, x2, y2, angle + spread, childLen, depth + 1, Math.min(10, stage + 2));
        }
      };
      growRoot(null, 0, 0.01, Math.PI / 2 + 0.04, 0.22, 0, 0);
      growRoot(null, -0.02, 0.02, Math.PI / 2 + 0.72, 0.24, 0, 0);
      growRoot(null, 0.02, 0.02, Math.PI / 2 - 0.72, 0.24, 0, 0);
      growRoot(null, -0.03, 0.03, Math.PI / 2 + 1.08, 0.28, 0, 2);
      growRoot(null, 0.03, 0.03, Math.PI / 2 - 1.08, 0.28, 0, 2);
      growRoot(null, 0, 0.04, Math.PI / 2 - 0.28, 0.26, 0, 4);
      growRoot(null, 0, 0.04, Math.PI / 2 + 0.3, 0.26, 0, 4);
    }
    getToolLevel(tool) {
      switch (tool) {
        case "canopy":
          return this.canopyLevel;
        case "roots":
          return this.rootLevel;
        case "worms":
          return this.wormCount;
        case "microbes":
          return this.microbeLevel;
        case "mulch":
          return this.mulchLevel;
      }
    }
    getToolCost(tool) {
      const cfg = TOOLS[tool];
      const lvl = this.getToolLevel(tool);
      return Math.round(cfg.baseCost + lvl * cfg.costStep);
    }
    canAfford(tool) {
      const cfg = TOOLS[tool];
      const lvl = this.getToolLevel(tool);
      if (lvl >= cfg.maxLevel && tool !== "mulch" && tool !== "microbes") {
        return false;
      }
      return this.bioEnergy >= this.getToolCost(tool);
    }
    applyTool(tool) {
      if (this.screen !== "playing" || this.paused) return false;
      const cfg = TOOLS[tool];
      const lvl = this.getToolLevel(tool);
      const isRepeatableConsumable = tool === "mulch" || tool === "microbes";
      if (lvl >= cfg.maxLevel && !isRepeatableConsumable) return false;
      const cost = this.getToolCost(tool);
      if (this.bioEnergy < cost) return false;
      this.bioEnergy -= cost;
      switch (tool) {
        case "canopy":
          this.canopyLevel = Math.min(cfg.maxLevel, this.canopyLevel + 1);
          this.woodMassKg += 14 + this.canopyLevel * 4;
          this.treeVitalityPct = clamp(this.treeVitalityPct + 6, 0, 100);
          this.addCallout(0.5, 0.26, `+Canopy Lv.${this.canopyLevel} (More CO\u2082!)`, "#34d399");
          break;
        case "roots":
          this.rootLevel = Math.min(cfg.maxLevel, this.rootLevel + 1);
          this.aerationPct = clamp(this.aerationPct + 6, 0, 100);
          this.moisturePct = clamp(this.moisturePct + 5, 0, 100);
          this.enrichSoilRegion(0.5, 0.35, 0.28, 0.08, 0.14, 0.08, 0.1);
          this.addCallout(0.5, 0.62, `+Roots Lv.${this.rootLevel} (Deep Anchor)`, "#f59e0b");
          if (this.rootLevel >= 2) this.unlockInsight("root_exudates");
          break;
        case "worms":
          this.wormCount = Math.min(cfg.maxLevel, this.wormCount + 1);
          this.spawnWorm();
          this.aerationPct = clamp(this.aerationPct + 9, 0, 100);
          this.topsoilDepthCm = clamp(this.topsoilDepthCm + 1.8, 0, 52);
          this.enrichSoilRegion(0.5, 0.22, 0.35, 0.08, 0.18, 0.04, 0.08);
          this.addCallout(0.45, 0.56, `+Earthworm! (Aerating Soil)`, "#fb923c");
          if (this.wormCount >= 2) this.unlockInsight("worm_sponge");
          break;
        case "microbes":
          this.microbeLevel = Math.min(cfg.maxLevel, this.microbeLevel + 1);
          this.microbePct = clamp(this.microbePct + 18, 0, 100);
          this.soilCarbonPct = clamp(this.soilCarbonPct + 0.32, 0, 9.5);
          this.enrichSoilRegion(0.5, 0.32, 0.38, 0.14, 0.05, 0.04, 0.22);
          this.addCallout(0.54, 0.66, `+Mycorrhizal Microbes!`, "#fbbf24");
          if (this.microbeLevel >= 2) this.unlockInsight("dark_humus");
          break;
        case "mulch":
          this.mulchLevel = Math.min(cfg.maxLevel, this.mulchLevel + 1);
          this.moisturePct = clamp(this.moisturePct + 22, 0, 100);
          this.topsoilDepthCm = clamp(this.topsoilDepthCm + 1.4, 0, 52);
          this.treeVitalityPct = clamp(this.treeVitalityPct + 5, 0, 100);
          this.enrichSoilRegion(0.5, 0.1, 0.45, 0.1, 0.06, 0.22, 0.08);
          this.addCallout(0.5, 0.47, `+Water & Leaf Mulch!`, "#38bdf8");
          if (this.mulchLevel >= 2) this.unlockInsight("monsoon_shield");
          break;
      }
      this.recomputeSoilHealth();
      this.emit("toolApplied", tool, this.getToolLevel(tool));
      return true;
    }
    tapSky(nx, ny) {
      if (this.screen !== "playing" || this.paused) return;
      const gain = 2.4 + this.canopyLevel * 0.45;
      this.bioEnergy += gain;
      this.woodMassKg += 1.6 + this.canopyLevel * 0.35;
      this.addCallout(nx, ny, `+${gain.toFixed(0)}\u2600\uFE0F CO\u2082`, "#38bdf8");
      this.emit("co2Tap", nx, ny);
    }
    tapSoil(nx, nySoil) {
      if (this.screen !== "playing" || this.paused) return;
      const gain = 1.8 + this.wormCount * 0.25;
      this.bioEnergy += gain;
      this.aerationPct = clamp(this.aerationPct + 1.4, 0, 100);
      this.microbePct = clamp(this.microbePct + 1.2, 0, 100);
      this.enrichSoilRegion(nx, nySoil, 0.14, 0.05, 0.09, 0.04, 0.07);
      this.addCallout(nx, 0.48 + nySoil * 0.46, `+Aerate`, "#fbbf24");
      this.emit("soilTap", nx, nySoil);
    }
    triggerEvent(type) {
      if (this.screen !== "playing") return;
      const cfg = EVENTS[type];
      this.activeEvent = {
        type,
        phase: "warning",
        remainingSec: 4.5,
        totalSec: 4.5
      };
      this.nextEventCooldown = 28 + cfg.durationSec;
      this.emit("eventWarning", type);
    }
    spawnWorm() {
      const id = this.nextWormId++;
      const facing = id % 2 === 0 ? 1 : -1;
      this.worms.push({
        id,
        nx: 0.22 + id * 0.17 % 0.56,
        ny: 0.12 + id * 0.09 % 0.34,
        vx: facing * (0.025 + id % 3 * 8e-3),
        vy: (id % 2 === 0 ? 1 : -1) * 6e-3,
        facing,
        wigglePhase: id * 1.3,
        turnTimer: 3 + id % 4
      });
    }
    enrichSoilRegion(cx, cy, radius, dCarbon, dAeration, dMoisture, dMicrobes) {
      for (const cell of this.soilGrid) {
        if (cell.stratum === "bedrock") continue;
        const x = (cell.col + 0.5) / GRID_COLS;
        const y = (cell.row + 0.5) / GRID_ROWS;
        const dist = Math.hypot(x - cx, y - cy);
        if (dist < radius) {
          const falloff = 1 - dist / radius;
          cell.carbon = clamp(cell.carbon + dCarbon * falloff, 0, 1);
          cell.aeration = clamp(cell.aeration + dAeration * falloff, 0, 1);
          cell.moisture = clamp(cell.moisture + dMoisture * falloff, 0, 1);
          cell.microbes = clamp(cell.microbes + dMicrobes * falloff, 0, 1);
        }
      }
    }
    addCallout(nx, ny, text, color) {
      this.callouts.push({
        id: this.nextCalloutId++,
        nx: clamp(nx, 0.12, 0.88),
        ny: clamp(ny, 0.14, 0.88),
        text,
        color,
        age: 0,
        lifetime: 1.5
      });
      if (this.callouts.length > 18) {
        this.callouts.shift();
      }
    }
    unlockInsight(id) {
      if (this.unlockedInsights.has(id)) return;
      const found = SCIENCE_INSIGHTS.find((s) => s.id === id);
      if (found) {
        this.unlockedInsights.add(id);
        this.emit("insightUnlocked", found);
      }
    }
    step(dt) {
      if (dt <= 0) return;
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.age += dt;
        c.ny -= dt * 0.04;
        if (c.age >= c.lifetime) {
          this.callouts.splice(i, 1);
        }
      }
      this.stepWorms(dt, this.screen === "playing" && !this.paused);
      if (this.screen !== "playing" || this.paused) return;
      this.elapsedSec += dt;
      this.stepEvents(dt);
      const evType = this.activeEvent?.phase === "active" ? this.activeEvent.type : null;
      const rootWaterPull = 1.4 + this.rootLevel * 0.95;
      const mulchRetention = 1 - Math.min(0.65, this.mulchLevel * 0.085);
      const canopyTranspiration = 0.8 + this.canopyLevel * 0.35;
      let moistureDelta = (rootWaterPull - canopyTranspiration * mulchRetention) * 0.7;
      if (evType === "drought") {
        moistureDelta -= 5.8 * mulchRetention;
      } else if (evType === "monsoon") {
        moistureDelta += 8.5;
      } else {
        moistureDelta += (58 - this.moisturePct) * 0.03;
      }
      this.moisturePct = clamp(this.moisturePct + moistureDelta * dt, 5, 100);
      const wormAerationGain = this.wormCount * 0.72 + this.rootLevel * 0.28;
      const compactionDrag = evType === "monsoon" ? 1.8 : 0.45;
      this.aerationPct = clamp(
        this.aerationPct + (wormAerationGain - compactionDrag) * dt * 0.65,
        5,
        100
      );
      const moistureFactor = clamp(this.moisturePct / 45, 0.25, 1.15);
      const droughtStomata = evType === "drought" ? 0.52 + Math.min(0.32, this.mulchLevel * 0.05) : 1;
      this.co2IntakeRate = (1.5 + this.canopyLevel * 1.45) * moistureFactor * droughtStomata * (0.65 + 0.35 * (this.soilHealthPct / 100));
      const woodGrowth = this.co2IntakeRate * 1.15;
      this.woodMassKg += woodGrowth * dt;
      const energyIncome = 1.6 + this.co2IntakeRate * 0.85 + this.microbePct / 100 * 1.6 + this.wormCount * 0.22;
      this.bioEnergy += energyIncome * dt;
      const rootExudates = this.rootLevel * 0.55 + this.co2IntakeRate * 0.14;
      const microbeGrowth = (rootExudates + this.microbeLevel * 0.48 + this.wormCount * 0.24) * clamp(this.moisturePct / 40, 0.3, 1.1);
      let microbeDelta = microbeGrowth * 0.55 - 0.55;
      if (evType === "blight") {
        microbeDelta -= 5.6 - Math.min(2.6, this.microbeLevel * 0.3);
      }
      this.microbePct = clamp(this.microbePct + microbeDelta * dt, 2, 100);
      const carbonBuild = (this.microbePct / 100 * 0.085 + this.wormCount * 0.012 + this.rootLevel * 8e-3) * clamp(this.aerationPct / 45, 0.35, 1.15);
      let erosion = 0;
      if (evType === "monsoon") {
        const protection = clamp(
          this.rootLevel * 0.095 + this.aerationPct / 100 * 0.42 + this.mulchLevel * 0.085,
          0.05,
          0.96
        );
        erosion = (1 - protection) * 2.1;
      } else if (this.aerationPct < 14 && this.rootLevel < 2) {
        erosion = 0.08;
      }
      this.erosionRate = erosion;
      const topsoilBuild = (this.wormCount * 0.12 + this.microbePct / 100 * 0.22 + this.mulchLevel * 0.05) * clamp(this.moisturePct / 45, 0.4, 1.1);
      this.topsoilDepthCm = clamp(this.topsoilDepthCm + (topsoilBuild - erosion) * dt, 0, 52);
      const carbonLoss = erosion * 0.16 + (evType === "blight" ? 0.025 : 0);
      this.soilCarbonPct = clamp(this.soilCarbonPct + (carbonBuild - carbonLoss) * dt, 0.2, 9.5);
      let vitalityDelta = 0.8;
      if (this.moisturePct < 18) vitalityDelta -= 2.8;
      if (this.topsoilDepthCm < 4) vitalityDelta -= 3.2;
      if (evType === "blight" && this.microbePct < 15) vitalityDelta -= 2;
      if (evType === "drought" && this.moisturePct < 24) vitalityDelta -= 2.2;
      this.treeVitalityPct = clamp(this.treeVitalityPct + vitalityDelta * dt, 0, 100);
      this.stepSoilGrid(dt);
      this.recomputeSoilHealth();
      if (this.soilHealthPct > this.peakSoilHealthPct) {
        this.peakSoilHealthPct = this.soilHealthPct;
      }
      for (const m of [25, 50, 75]) {
        if (this.soilHealthPct >= m && !this.unlockedMilestones.has(m)) {
          this.unlockedMilestones.add(m);
          this.emit("milestone", `${m}% Living Soil!`);
          this.addCallout(0.5, 0.34, `Milestone: ${m}% Living Soil!`, "#fbbf24");
        }
      }
      if (!this.sandboxMode && this.soilHealthPct >= 100 && this.woodMassKg >= 420) {
        this.screen = "victory";
        this.activeEvent = null;
        this.emit("victory", this.getSnapshot());
      } else if (this.topsoilDepthCm <= 0.1 || this.treeVitalityPct <= 0.1) {
        this.screen = "gameover";
        this.activeEvent = null;
        this.gameoverReason = this.topsoilDepthCm <= 0.1 ? "Heavy runoff washed away the unprotected topsoil. Expand roots, earthworms, and mulch to anchor the earth!" : "Tree vitality dropped to zero during prolonged stress. Balance water, mulch, and soil microbes to keep the woodland thriving!";
        this.emit("gameover", this.getSnapshot());
      }
    }
    stepEvents(dt) {
      if (this.activeEvent) {
        this.activeEvent.remainingSec -= dt;
        if (this.activeEvent.remainingSec <= 0) {
          if (this.activeEvent.phase === "warning") {
            const cfg = EVENTS[this.activeEvent.type];
            this.activeEvent = {
              type: this.activeEvent.type,
              phase: "active",
              remainingSec: cfg.durationSec,
              totalSec: cfg.durationSec
            };
            this.emit("eventStarted", this.activeEvent.type);
          } else {
            const endedType = this.activeEvent.type;
            this.activeEvent = null;
            this.nextEventCooldown = 22;
            this.addCallout(0.5, 0.3, `${EVENTS[endedType].name} Survived! +12\u2600\uFE0F`, "#34d399");
            this.bioEnergy += 12;
            this.emit("eventEnded", endedType);
          }
        }
      } else if (this.elapsedSec > 16) {
        this.nextEventCooldown -= dt;
        if (this.nextEventCooldown <= 0) {
          const nextType = this.eventOrder[this.eventCycleIndex % this.eventOrder.length];
          this.eventCycleIndex++;
          this.triggerEvent(nextType);
        }
      }
    }
    stepWorms(dt, enrich) {
      for (const w of this.worms) {
        w.wigglePhase += dt * 7.5;
        w.turnTimer -= dt;
        if (w.turnTimer <= 0) {
          w.turnTimer = 2.6 + w.id * 1.37 % 3.2;
          w.vy = Math.sin(w.wigglePhase * 0.7) * 0.014;
          if (Math.cos(w.wigglePhase) > 0.35) {
            w.vx = -w.vx;
            w.facing = w.vx >= 0 ? 1 : -1;
          }
        }
        w.nx += w.vx * dt;
        w.ny += w.vy * dt;
        if (w.nx < 0.08) {
          w.nx = 0.08;
          w.vx = Math.abs(w.vx);
          w.facing = 1;
        } else if (w.nx > 0.92) {
          w.nx = 0.92;
          w.vx = -Math.abs(w.vx);
          w.facing = -1;
        }
        if (w.ny < 0.08) {
          w.ny = 0.08;
          w.vy = Math.abs(w.vy) + 4e-3;
        } else if (w.ny > 0.56) {
          w.ny = 0.56;
          w.vy = -Math.abs(w.vy) - 4e-3;
        }
        if (enrich) {
          const col = clamp(Math.floor(w.nx * GRID_COLS), 0, GRID_COLS - 1);
          const row = clamp(Math.floor(w.ny * GRID_ROWS), 0, GRID_ROWS - 3);
          const cell = this.soilGrid[row * GRID_COLS + col];
          if (cell) {
            cell.aeration = clamp(cell.aeration + dt * 0.24, 0, 1);
            cell.carbon = clamp(cell.carbon + dt * 0.14, 0, 1);
            cell.microbes = clamp(cell.microbes + dt * 0.12, 0, 1);
          }
        }
      }
    }
    stepSoilGrid(dt) {
      const targetCarbon = clamp(this.soilCarbonPct / 6.2, 0.08, 1);
      const targetAeration = clamp(this.aerationPct / 100, 0.08, 1);
      const targetMoisture = clamp(this.moisturePct / 100, 0.08, 1);
      const targetMicrobes = clamp(this.microbePct / 100, 0.06, 1);
      const rate = dt * 0.35;
      for (const cell of this.soilGrid) {
        if (cell.stratum === "bedrock") continue;
        const depthWeight = cell.stratum === "topsoil" ? 1 : 0.62;
        cell.carbon += (targetCarbon * depthWeight - cell.carbon) * rate;
        cell.aeration += (targetAeration * depthWeight - cell.aeration) * rate;
        cell.moisture += (targetMoisture - cell.moisture) * rate;
        cell.microbes += (targetMicrobes * depthWeight - cell.microbes) * rate;
      }
    }
    recomputeSoilHealth() {
      const carbonScore = clamp(this.soilCarbonPct / 5.8 * 100, 0, 100);
      const topsoilScore = clamp(this.topsoilDepthCm / 34 * 100, 0, 100);
      const woodScore = clamp(this.woodMassKg / 450 * 100, 0, 100);
      const raw = carbonScore * 0.28 + this.aerationPct * 0.2 + this.microbePct * 0.2 + topsoilScore * 0.16 + woodScore * 0.16;
      this.soilHealthPct = clamp(Math.round(raw * 10) / 10, 0, 100);
    }
    getSnapshot() {
      return {
        screen: this.screen,
        sandboxMode: this.sandboxMode,
        elapsedSec: Math.round(this.elapsedSec * 10) / 10,
        bioEnergy: Math.floor(this.bioEnergy),
        woodMassKg: Math.round(this.woodMassKg),
        soilCarbonPct: Math.round(this.soilCarbonPct * 10) / 10,
        topsoilDepthCm: Math.round(this.topsoilDepthCm * 10) / 10,
        soilHealthPct: Math.round(this.soilHealthPct),
        peakSoilHealthPct: Math.round(this.peakSoilHealthPct),
        treeVitalityPct: Math.round(this.treeVitalityPct),
        moisturePct: Math.round(this.moisturePct),
        aerationPct: Math.round(this.aerationPct),
        microbePct: Math.round(this.microbePct),
        canopyLevel: this.canopyLevel,
        rootLevel: this.rootLevel,
        wormCount: this.wormCount,
        microbeLevel: this.microbeLevel,
        mulchLevel: this.mulchLevel,
        co2IntakeRate: Math.round(this.co2IntakeRate * 10) / 10,
        erosionRate: Math.round(this.erosionRate * 100) / 100,
        activeEvent: this.activeEvent ? { ...this.activeEvent } : null,
        gameoverReason: this.gameoverReason,
        score: Math.round(this.woodMassKg + this.soilHealthPct * 10),
        lives: this.treeVitalityPct > 0 ? 1 : 0,
        player: {
          woodMassKg: Math.round(this.woodMassKg),
          soilHealthPct: Math.round(this.soilHealthPct),
          bioEnergy: Math.floor(this.bioEnergy)
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const sim = new EcosystemSimulation();
    const sound = new SoundController();
    void sound.preload();
    const hud = new HudController(sim, sound);
    const container = document.getElementById("game-container");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2c1e14",
      antialias: true,
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [EcosystemScene]
    });
    game.scene.start("EcosystemScene", { sim, sound });
    window.setInterval(() => {
      hud.syncUI();
    }, 100);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          sim.paused = true;
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sim.paused = false;
        });
      }
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        hud.syncUI();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startGame() {
        sim.startNewRun();
        hud.syncUI();
      },
      restartGame() {
        sim.startNewRun();
        hud.syncUI();
      },
      applyTool(tool) {
        const ok = sim.applyTool(tool);
        hud.syncUI();
        return ok;
      },
      triggerEvent(type) {
        sim.triggerEvent(type);
        hud.syncUI();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVpHbHNzZi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvc2NlbmVzL0Vjb3N5c3RlbVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vaHVkJztcbmltcG9ydCB7IEVjb3N5c3RlbVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRWNvc3lzdGVtU2NlbmUnO1xuaW1wb3J0IHsgRWNvc3lzdGVtU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBFdmVudFR5cGUsIFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGlmIGZvbnRzIEFQSSBpcyB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IEVjb3N5c3RlbVNpbXVsYXRpb24oKTtcbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4gIHZvaWQgc291bmQucHJlbG9hZCgpO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHNpbSwgc291bmQpO1xuXG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpITtcbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyYzFlMTQnLFxuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbRWNvc3lzdGVtU2NlbmVdLFxuICB9KTtcblxuICAvLyBTdGFydCBtYWluIGNyb3NzLXNlY3Rpb24gc2NlbmUgd2l0aCBzaGFyZWQgc2ltICsgc291bmQgcmVmZXJlbmNlc1xuICBnYW1lLnNjZW5lLnN0YXJ0KCdFY29zeXN0ZW1TY2VuZScsIHsgc2ltLCBzb3VuZCB9KTtcblxuICAvLyBQZXJpb2RpY2FsbHkgc3luYyBIVUQgYXQgfjEwSHogZm9yIGNyaXNwLCB6ZXJvLWphbmsgRE9NIHVwZGF0ZXNcbiAgd2luZG93LnNldEludGVydmFsKCgpID0+IHtcbiAgICBodWQuc3luY1VJKCk7XG4gIH0sIDEwMCk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGYtaW5zcGVjdCAmIHBmLXBsYXl0ZXN0XG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICBodWQuc3luY1VJKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc2ltLnN0YXJ0TmV3UnVuKCk7XG4gICAgICBodWQuc3luY1VJKCk7XG4gICAgfSxcbiAgICByZXN0YXJ0R2FtZSgpIHtcbiAgICAgIHNpbS5zdGFydE5ld1J1bigpO1xuICAgICAgaHVkLnN5bmNVSSgpO1xuICAgIH0sXG4gICAgYXBwbHlUb29sKHRvb2w6IFRvb2xJZCkge1xuICAgICAgY29uc3Qgb2sgPSBzaW0uYXBwbHlUb29sKHRvb2wpO1xuICAgICAgaHVkLnN5bmNVSSgpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgdHJpZ2dlckV2ZW50KHR5cGU6IEV2ZW50VHlwZSkge1xuICAgICAgc2ltLnRyaWdnZXJFdmVudCh0eXBlKTtcbiAgICAgIGh1ZC5zeW5jVUkoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC42MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnbGl2aW5nX3NvaWxfZW5naW5lX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNzAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby93b29kbGFuZF9iZ20ubXAzJyxcbiAgICAgICAgY2FyYm9uOiAnYXNzZXRzL2F1ZGlvL3NmeF9jYXJib24ud2F2JyxcbiAgICAgICAgcm9vdDogJ2Fzc2V0cy9hdWRpby9zZnhfcm9vdC53YXYnLFxuICAgICAgICB3b3JtOiAnYXNzZXRzL2F1ZGlvL3NmeF93b3JtLndhdicsXG4gICAgICAgIG1pY3JvYmU6ICdhc3NldHMvYXVkaW8vc2Z4X21pY3JvYmUud2F2JyxcbiAgICAgICAgd2F0ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3dhdGVyLndhdicsXG4gICAgICAgIG1pbGVzdG9uZTogJ2Fzc2V0cy9hdWRpby9zZnhfbWlsZXN0b25lLndhdicsXG4gICAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9ldmVudF9hbGVydC53YXYnLFxuICAgICAgICByYWluOiAnYXNzZXRzL2F1ZGlvL3NmeF9yYWluLndhdicsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaWYgYXVkaW8gZmFpbHMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5VG9vbCh0b29sOiBUb29sSWQpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG1hcDogUmVjb3JkPFRvb2xJZCwgc3RyaW5nPiA9IHtcbiAgICAgIGNhbm9weTogJ2NhcmJvbicsXG4gICAgICByb290czogJ3Jvb3QnLFxuICAgICAgd29ybXM6ICd3b3JtJyxcbiAgICAgIG1pY3JvYmVzOiAnbWljcm9iZScsXG4gICAgICBtdWxjaDogJ3dhdGVyJyxcbiAgICB9O1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChtYXBbdG9vbF0sIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNhcmJvblRhcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2FyYm9uJywgeyB2b2x1bWU6IDAuNDIsIHJhdGU6IDEuMTUsIGppdHRlcjogMC4xMiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U29pbFRhcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncm9vdCcsIHsgdm9sdW1lOiAwLjM4LCByYXRlOiAxLjEsIGppdHRlcjogMC4xIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlNaWxlc3RvbmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ21pbGVzdG9uZScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlFdmVudEFsZXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdhbGVydCcsIHsgdm9sdW1lOiAwLjYyIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSYWluKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyYWluJywgeyB2b2x1bWU6IDAuNDgsIG1pbkdhcE1zOiA3MDAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1LCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRXZlbnRDb25maWcsIEV2ZW50VHlwZSwgU2F2ZVJlY29yZCwgU2NpZW5jZUluc2lnaHQsIFRvb2xDb25maWcsIFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVE9PTFM6IFJlY29yZDxUb29sSWQsIFRvb2xDb25maWc+ID0ge1xuICBjYW5vcHk6IHtcbiAgICBpZDogJ2Nhbm9weScsXG4gICAgbGFiZWw6ICdDYW5vcHknLFxuICAgIGhvdGtleTogJzEnLFxuICAgIGljb246ICdcdUQ4M0NcdURGNDMnLFxuICAgIGJhc2VDb3N0OiAxMixcbiAgICBjb3N0U3RlcDogNyxcbiAgICBtYXhMZXZlbDogMTAsXG4gICAgdG9vbHRpcDogJ0dyb3cgbHVzaCBsZWF2ZXMgdG8gYWJzb3JiIG1vcmUgYXRtb3NwaGVyaWMgQ09cdTIwODIgXHUyMTkyIGJ1aWxkcyA5NSUgb2Ygd29vZCBtYXNzICYgQmlvLUVuZXJneS4nLFxuICB9LFxuICByb290czoge1xuICAgIGlkOiAncm9vdHMnLFxuICAgIGxhYmVsOiAnUm9vdHMnLFxuICAgIGhvdGtleTogJzInLFxuICAgIGljb246ICdcdUQ4M0NcdURGMzEnLFxuICAgIGJhc2VDb3N0OiAxMixcbiAgICBjb3N0U3RlcDogNyxcbiAgICBtYXhMZXZlbDogMTAsXG4gICAgdG9vbHRpcDogJ0V4cGFuZCBkZWVwIHJvb3RzIHRvIGRyYXcgZ3JvdW5kd2F0ZXIsIGFuY2hvciB0b3Bzb2lsIGFnYWluc3QgZmxvb2RzLCBhbmQgZmVlZCBtaWNyb2JlcyBzdWdhcnMuJyxcbiAgICBjb3VudGVyc0V2ZW50OiAnbW9uc29vbicsXG4gIH0sXG4gIHdvcm1zOiB7XG4gICAgaWQ6ICd3b3JtcycsXG4gICAgbGFiZWw6ICdXb3JtcycsXG4gICAgaG90a2V5OiAnMycsXG4gICAgaWNvbjogJ1x1RDgzRVx1REVCMScsXG4gICAgYmFzZUNvc3Q6IDE0LFxuICAgIGNvc3RTdGVwOiA2LFxuICAgIG1heExldmVsOiAxMCxcbiAgICB0b29sdGlwOiAnUmVsZWFzZSBlYXJ0aHdvcm1zIHRvIGFlcmF0ZSBjb21wYWN0ZWQgZHVzdCwgZHJhaW4gbW9uc29vbiB3YXRlciwgYW5kIHR1cm4gbGVhdmVzIGludG8gaHVtdXMuJyxcbiAgICBjb3VudGVyc0V2ZW50OiAnbW9uc29vbicsXG4gIH0sXG4gIG1pY3JvYmVzOiB7XG4gICAgaWQ6ICdtaWNyb2JlcycsXG4gICAgbGFiZWw6ICdNaWNyb2JlcycsXG4gICAgaG90a2V5OiAnNCcsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REY0NCcsXG4gICAgYmFzZUNvc3Q6IDE1LFxuICAgIGNvc3RTdGVwOiA3LFxuICAgIG1heExldmVsOiAxMCxcbiAgICB0b29sdGlwOiAnSW5vY3VsYXRlIG15Y29ycmhpemFsIGZ1bmdpICYgY29tcG9zdCB0byBsb2NrIGluIGRhcmsgc29pbCBjYXJib24gYW5kIGhlYWwgTWljcm9iaWFsIEJsaWdodC4nLFxuICAgIGNvdW50ZXJzRXZlbnQ6ICdibGlnaHQnLFxuICB9LFxuICBtdWxjaDoge1xuICAgIGlkOiAnbXVsY2gnLFxuICAgIGxhYmVsOiAnTXVsY2gnLFxuICAgIGhvdGtleTogJzUnLFxuICAgIGljb246ICdcdUQ4M0RcdURDQTcnLFxuICAgIGJhc2VDb3N0OiAxMCxcbiAgICBjb3N0U3RlcDogNSxcbiAgICBtYXhMZXZlbDogMTAsXG4gICAgdG9vbHRpcDogJ1NwcmVhZCBoeWRyYXRpbmcgbGVhZiBtdWxjaCB0byBsb2NrIGluIG1vaXN0dXJlIGR1cmluZyBDYXJib24gRHJvdWdodHMgJiBjdXNoaW9uIGhlYXZ5IHJhaW4uJyxcbiAgICBjb3VudGVyc0V2ZW50OiAnZHJvdWdodCcsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVE9PTF9PUkRFUjogVG9vbElkW10gPSBbJ2Nhbm9weScsICdyb290cycsICd3b3JtcycsICdtaWNyb2JlcycsICdtdWxjaCddO1xuXG5leHBvcnQgY29uc3QgRVZFTlRTOiBSZWNvcmQ8RXZlbnRUeXBlLCBFdmVudENvbmZpZz4gPSB7XG4gIGRyb3VnaHQ6IHtcbiAgICB0eXBlOiAnZHJvdWdodCcsXG4gICAgbmFtZTogJ0NhcmJvbiBEcm91Z2h0JyxcbiAgICBpY29uOiAnXHUyNjAwXHVGRTBGJyxcbiAgICB3YXJuaW5nSGludDogJ0RyeSB3aW5kcyByaXNpbmchIFNwcmVhZCBXYXRlci9NdWxjaCAmIGRlZXBlbiBSb290cyB0byBrZWVwIHN0b21hdGEgb3Blbi4nLFxuICAgIGFjdGl2ZUhpbnQ6ICdNb2lzdHVyZSBmYWxsaW5nICYgc3RvbWF0YSBjbG9zaW5nISBVc2UgV2F0ZXIvTXVsY2ggKyBSb290cyB0byBzdXN0YWluIENPXHUyMDgyIGludGFrZS4nLFxuICAgIGR1cmF0aW9uU2VjOiAxNyxcbiAgICByZWNvbW1lbmRlZFRvb2xzOiBbJ211bGNoJywgJ3Jvb3RzJ10sXG4gIH0sXG4gIGJsaWdodDoge1xuICAgIHR5cGU6ICdibGlnaHQnLFxuICAgIG5hbWU6ICdNaWNyb2JpYWwgQmxpZ2h0JyxcbiAgICBpY29uOiAnXHVEODNFXHVEREEwJyxcbiAgICB3YXJuaW5nSGludDogJ0Z1bmdhbCBibGlnaHQgc3BvcmVzIGRldGVjdGVkISBCb29zdCBNaWNyb2JlcyAmIFJvb3Qgc3VnYXJzIHRvIHByb3RlY3Qgc29pbCBsaWZlLicsXG4gICAgYWN0aXZlSGludDogJ1NvaWwgbWljcm9iZXMgZGVjbGluaW5nISBJbm9jdWxhdGUgTWljcm9iZXMgJiBncm93IFJvb3RzIHRvIHJlc3RvcmUgdGhlIGNhcmJvbiB3ZWIuJyxcbiAgICBkdXJhdGlvblNlYzogMTcsXG4gICAgcmVjb21tZW5kZWRUb29sczogWydtaWNyb2JlcycsICdyb290cyddLFxuICB9LFxuICBtb25zb29uOiB7XG4gICAgdHlwZTogJ21vbnNvb24nLFxuICAgIG5hbWU6ICdNb25zb29uIEZsb29kJyxcbiAgICBpY29uOiAnXHVEODNDXHVERjI3XHVGRTBGJyxcbiAgICB3YXJuaW5nSGludDogJ0hlYXZ5IHJhaW5zdG9ybSBpbmNvbWluZyEgRXhwYW5kIFJvb3RzLCBFYXJ0aHdvcm1zICYgTXVsY2ggdG8gcHJldmVudCB0b3Bzb2lsIGVyb3Npb24uJyxcbiAgICBhY3RpdmVIaW50OiAnVG9ycmVudGlhbCByYWluISBTdHJvbmcgUm9vdHMgJiBXb3JtIHR1bm5lbHMgZHJhaW4gd2F0ZXIgc2FmZWx5IGludG8gdGhlIGFxdWlmZXIuJyxcbiAgICBkdXJhdGlvblNlYzogMTgsXG4gICAgcmVjb21tZW5kZWRUb29sczogWydyb290cycsICd3b3JtcycsICdtdWxjaCddLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNDSUVOQ0VfSU5TSUdIVFM6IFNjaWVuY2VJbnNpZ2h0W10gPSBbXG4gIHtcbiAgICBpZDogJ2Fpcl9hbmRfd2F0ZXInLFxuICAgIHRpdGxlOiAnV2h5IE5vIENyYXRlcj8nLFxuICAgIGJvZHk6ICc5NSUgb2Ygd29vZCBtYXNzIGlzIHNjdWxwdGVkIGZyb20gYXRtb3NwaGVyaWMgQ09cdTIwODIgYW5kIHdhdGVyXHUyMDE0bm90IGRpcnQhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnd29ybV9zcG9uZ2UnLFxuICAgIHRpdGxlOiAnTGl2aW5nIFNwb25nZScsXG4gICAgYm9keTogJ0VhcnRod29ybSBidXJyb3dzIGFlcmF0ZSBjb21wYWN0ZWQgZHVzdCBzbyByYWluIHNvYWtzIGluIGluc3RlYWQgb2Ygd2FzaGluZyB0b3Bzb2lsIGF3YXkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncm9vdF9leHVkYXRlcycsXG4gICAgdGl0bGU6ICdVbmRlcmdyb3VuZCBTdWdhciBUcmFkZScsXG4gICAgYm9keTogJ1Jvb3RzIHB1bXAgdXAgdG8gMzAlIG9mIGNhcHR1cmVkIGNhcmJvbiBzdWdhcnMgaW50byB0aGUgc29pbCB0byBmZWVkIG15Y29ycmhpemFsIG1pY3JvYmVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RhcmtfaHVtdXMnLFxuICAgIHRpdGxlOiAnQ2FyYm9uIFR1cm5zIFNvaWwgRGFyaycsXG4gICAgYm9keTogJ01pY3JvYmVzIGJpbmQgb3JnYW5pYyBtYXR0ZXIgaW50byBzdGFibGUgaHVtdXMsIHR1cm5pbmcgcGFsZSBkdXN0IGludG8gZGFyaywgZmVydGlsZSBsb2FtLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vbnNvb25fc2hpZWxkJyxcbiAgICB0aXRsZTogJ1Jvb3QgQXJtb3InLFxuICAgIGJvZHk6ICdJbnRlcndvdmVuIHJvb3RzIGFuZCBsZWFmIG11bGNoIGN1c2hpb24gcmFpbmRyb3BzIGFuZCBob2xkIHRvcHNvaWwgZmlybWx5IGR1cmluZyBtb25zb29ucy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZVJlY29yZCA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNvaWxIZWFsdGhQY3Q6IDAsXG4gIG1heFdvb2RNYXNzS2c6IDAsXG4gIGZhc3Rlc3RXaW5TZWM6IG51bGwsXG4gIHJlc3RvcmF0aW9uc0NvbXBsZXRlZDogMCxcbn07XG5cbmV4cG9ydCBjb25zdCBHUklEX0NPTFMgPSAyNDtcbmV4cG9ydCBjb25zdCBHUklEX1JPV1MgPSAxMDtcbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBFVkVOVFMsIFRPT0xfT1JERVIsIFRPT0xTIH0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHsgRWNvc3lzdGVtU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFNhdmVSZWNvcmQsIFNjaWVuY2VJbnNpZ2h0LCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZm9ybWF0VGltZShzZWM6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IG0gPSBNYXRoLmZsb29yKHNlYyAvIDYwKTtcbiAgY29uc3QgcyA9IE1hdGguZmxvb3Ioc2VjICUgNjApO1xuICByZXR1cm4gYCR7bX06JHtzIDwgMTAgPyAnMCcgOiAnJ30ke3N9YDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogRWNvc3lzdGVtU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRDb250cm9sbGVyO1xuICBwcml2YXRlIHNhdmVSZWNvcmQ6IFNhdmVSZWNvcmQgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuXG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgYm90dG9tSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvdHRvbS1odWQnKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1tb2RhbCcpITtcbiAgcHJpdmF0ZSBndWlkZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLW1vZGFsJykhO1xuXG4gIHByaXZhdGUgdmFsSGVhbHRoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1oZWFsdGgnKSE7XG4gIHByaXZhdGUgYmFySGVhbHRoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1oZWFsdGgnKSE7XG4gIHByaXZhdGUgdmFsV29vZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtd29vZCcpITtcbiAgcHJpdmF0ZSB2YWxDYXJib24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWNhcmJvbicpITtcbiAgcHJpdmF0ZSB2YWxUb3Bzb2lsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC10b3Bzb2lsJykhO1xuICBwcml2YXRlIHBpbGxUb3Bzb2lsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpbGwtdG9wc29pbCcpITtcbiAgcHJpdmF0ZSB2YWxFbmVyZ3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWVuZXJneScpITtcblxuICBwcml2YXRlIGV2ZW50QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LWJhbm5lcicpITtcbiAgcHJpdmF0ZSBldmVudEljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtaWNvbicpITtcbiAgcHJpdmF0ZSBldmVudFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LXRpdGxlJykhO1xuICBwcml2YXRlIGV2ZW50SGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1oaW50JykhO1xuICBwcml2YXRlIGV2ZW50VGltZXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LXRpbWVyLWZpbGwnKSE7XG5cbiAgcHJpdmF0ZSBzY2llbmNlVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NpZW5jZS10b2FzdCcpITtcbiAgcHJpdmF0ZSB0b29sVG9vbHRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXRvb2x0aXAnKSE7XG4gIHByaXZhdGUgdGl0bGVCZXN0UmVjb3JkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QtcmVjb3JkJykhO1xuXG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNhbmRib3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNhbmRib3gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5XaW5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13aW4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXRyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkd1aWRlQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogRWNvc3lzdGVtU2ltdWxhdGlvbiwgc291bmQ6IFNvdW5kQ29udHJvbGxlcikge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLmJpbmREb21FdmVudHMoKTtcbiAgICB0aGlzLmJpbmRTaW1FdmVudHMoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVSZWNvcmQ+KCdsaXZpbmdfc29pbF9yZWNvcmRzJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5zYXZlUmVjb3JkID0ge1xuICAgICAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgICAgICAuLi5sb2FkZWQsXG4gICAgICAgICAgYmVzdFNvaWxIZWFsdGhQY3Q6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdFNvaWxIZWFsdGhQY3QpID8gbG9hZGVkLmJlc3RTb2lsSGVhbHRoUGN0IDogMCxcbiAgICAgICAgICBtYXhXb29kTWFzc0tnOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLm1heFdvb2RNYXNzS2cpID8gbG9hZGVkLm1heFdvb2RNYXNzS2cgOiAwLFxuICAgICAgICAgIHJlc3RvcmF0aW9uc0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5yZXN0b3JhdGlvbnNDb21wbGV0ZWQpID8gbG9hZGVkLnJlc3RvcmF0aW9uc0NvbXBsZXRlZCA6IDAsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlckJlc3RSZWNvcmQoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIGVycm9yc1xuICAgIH1cblxuICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMudXBkYXRlUmVjb3Jkc0Zyb21DdXJyZW50UnVuKGZhbHNlKTtcbiAgICAgICAgcmV0dXJuIHsgbGl2aW5nX3NvaWxfcmVjb3JkczogdGhpcy5zYXZlUmVjb3JkIH07XG4gICAgICB9LFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmVjb3Jkc0Zyb21DdXJyZW50UnVuKHdvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIHRoaXMuc2F2ZVJlY29yZC5iZXN0U29pbEhlYWx0aFBjdCA9IE1hdGgubWF4KFxuICAgICAgdGhpcy5zYXZlUmVjb3JkLmJlc3RTb2lsSGVhbHRoUGN0LFxuICAgICAgc25hcC5wZWFrU29pbEhlYWx0aFBjdFxuICAgICk7XG4gICAgdGhpcy5zYXZlUmVjb3JkLm1heFdvb2RNYXNzS2cgPSBNYXRoLm1heChcbiAgICAgIHRoaXMuc2F2ZVJlY29yZC5tYXhXb29kTWFzc0tnLFxuICAgICAgc25hcC53b29kTWFzc0tnXG4gICAgKTtcbiAgICBpZiAod29uKSB7XG4gICAgICB0aGlzLnNhdmVSZWNvcmQucmVzdG9yYXRpb25zQ29tcGxldGVkICs9IDE7XG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuc2F2ZVJlY29yZC5mYXN0ZXN0V2luU2VjID09PSBudWxsIHx8XG4gICAgICAgIHNuYXAuZWxhcHNlZFNlYyA8IHRoaXMuc2F2ZVJlY29yZC5mYXN0ZXN0V2luU2VjXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5zYXZlUmVjb3JkLmZhc3Rlc3RXaW5TZWMgPSBNYXRoLnJvdW5kKHNuYXAuZWxhcHNlZFNlYyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJCZXN0UmVjb3JkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmVSZWNvcmQuYmVzdFNvaWxIZWFsdGhQY3QgPiAxNSB8fCB0aGlzLnNhdmVSZWNvcmQucmVzdG9yYXRpb25zQ29tcGxldGVkID4gMCkge1xuICAgICAgY29uc3QgcGFydHMgPSBbXG4gICAgICAgIGBCZXN0IExpdmluZyBTb2lsOiAke3RoaXMuc2F2ZVJlY29yZC5iZXN0U29pbEhlYWx0aFBjdH0lYCxcbiAgICAgICAgYE1heCBXb29kOiAke3RoaXMuc2F2ZVJlY29yZC5tYXhXb29kTWFzc0tnfSBrZ2AsXG4gICAgICBdO1xuICAgICAgaWYgKHRoaXMuc2F2ZVJlY29yZC5mYXN0ZXN0V2luU2VjICE9PSBudWxsKSB7XG4gICAgICAgIHBhcnRzLnB1c2goYEZhc3Rlc3QgUmVzdG9yZTogJHtmb3JtYXRUaW1lKHRoaXMuc2F2ZVJlY29yZC5mYXN0ZXN0V2luU2VjKX1gKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudGl0bGVCZXN0UmVjb3JkLnRleHRDb250ZW50ID0gcGFydHMuam9pbignICBcdTIwMjIgICcpO1xuICAgICAgdGhpcy50aXRsZUJlc3RSZWNvcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRG9tRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QWN0aW9uID0gKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3UnVuKCk7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH07XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRBY3Rpb24pO1xuXG4gICAgdGhpcy5idG5TYW5kYm94LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLmVudGVyU2FuZGJveCgpO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuV2luUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld1J1bigpO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmV0cnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc3RhcnROZXdSdW4oKTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5wYXVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HdWlkZUNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gVG9vbCBidXR0b25zXG4gICAgZm9yIChjb25zdCB0b29sSWQgb2YgVE9PTF9PUkRFUikge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYHRvb2wtJHt0b29sSWR9YCkgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKCFidG4pIGNvbnRpbnVlO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IG9rID0gdGhpcy5zaW0uYXBwbHlUb29sKHRvb2xJZCk7XG4gICAgICAgIGlmIChvaykge1xuICAgICAgICAgIHRoaXMuc291bmQucGxheVRvb2wodG9vbElkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMudG9vbFRvb2x0aXAudGV4dENvbnRlbnQgPSBUT09MU1t0b29sSWRdLnRvb2x0aXA7XG4gICAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICB9KTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdtb3VzZWVudGVyJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnRvb2xUb29sdGlwLnRleHRDb250ZW50ID0gVE9PTFNbdG9vbElkXS50b29sdGlwO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUucmVwZWF0KSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHN0YXJ0QWN0aW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5rZXkgPT09ICc/JyB8fCBlLmtleSA9PT0gJ2gnIHx8IGUua2V5ID09PSAnSCcpIHtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5zaW0ucGF1c2VkID0gIXRoaXMuc2ltLnBhdXNlZDtcbiAgICAgICAgICB0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXRoaXMuc2ltLnBhdXNlZCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJyAmJiAhdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnNpbS5wYXVzZWQpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGUua2V5KSAtIDE7XG4gICAgICAgIGlmIChpZHggPj0gMCAmJiBpZHggPCBUT09MX09SREVSLmxlbmd0aCkge1xuICAgICAgICAgIGNvbnN0IHRvb2xJZCA9IFRPT0xfT1JERVJbaWR4XTtcbiAgICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgaWYgKHRoaXMuc2ltLmFwcGx5VG9vbCh0b29sSWQpKSB7XG4gICAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlUb29sKHRvb2xJZCk7XG4gICAgICAgICAgICB0aGlzLnRvb2xUb29sdGlwLnRleHRDb250ZW50ID0gVE9PTFNbdG9vbElkXS50b29sdGlwO1xuICAgICAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5vbignaW5zaWdodFVubG9ja2VkJywgKGluc2lnaHQ6IFNjaWVuY2VJbnNpZ2h0KSA9PiB7XG4gICAgICB0aGlzLnNob3dTY2llbmNlVG9hc3QoaW5zaWdodC50aXRsZSwgaW5zaWdodC5ib2R5KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdtaWxlc3RvbmUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlNaWxlc3RvbmUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdldmVudFdhcm5pbmcnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlFdmVudEFsZXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbigndmljdG9yeScsIChzbmFwKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlNaWxlc3RvbmUoKTtcbiAgICAgIHRoaXMudXBkYXRlUmVjb3Jkc0Zyb21DdXJyZW50UnVuKHRydWUpO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ2xpdmluZ19zb2lsX3JlY29yZHMnLCB0aGlzLnNhdmVSZWNvcmQpO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi13b29kJykhLnRleHRDb250ZW50ID0gYCR7c25hcC53b29kTWFzc0tnfSBrZ2A7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luLWNhcmJvbicpIS50ZXh0Q29udGVudCA9IGAke3NuYXAuc29pbENhcmJvblBjdC50b0ZpeGVkKDEpfSVgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi10b3Bzb2lsJykhLnRleHRDb250ZW50ID0gYCR7c25hcC50b3Bzb2lsRGVwdGhDbS50b0ZpeGVkKDEpfSBjbWA7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luLXRpbWUnKSEudGV4dENvbnRlbnQgPSBmb3JtYXRUaW1lKHNuYXAuZWxhcHNlZFNlYyk7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2dhbWVvdmVyJywgKHNuYXApID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUV2ZW50QWxlcnQoKTtcbiAgICAgIHRoaXMudXBkYXRlUmVjb3Jkc0Zyb21DdXJyZW50UnVuKGZhbHNlKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdsaXZpbmdfc29pbF9yZWNvcmRzJywgdGhpcy5zYXZlUmVjb3JkKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci10aXRsZScpIS50ZXh0Q29udGVudCA9XG4gICAgICAgIHNuYXAudG9wc29pbERlcHRoQ20gPD0gMC4xID8gJ1RvcHNvaWwgRXJvZGVkJyA6ICdUcmVlIFZpdGFsaXR5IExvc3QnO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXJlYXNvbicpIS50ZXh0Q29udGVudCA9IHNuYXAuZ2FtZW92ZXJSZWFzb247XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9zZS1oZWFsdGgnKSEudGV4dENvbnRlbnQgPSBgJHtzbmFwLnBlYWtTb2lsSGVhbHRoUGN0fSVgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvc2Utd29vZCcpIS50ZXh0Q29udGVudCA9IGAke3NuYXAud29vZE1hc3NLZ30ga2dgO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1NjaWVuY2VUb2FzdCh0aXRsZTogc3RyaW5nLCBib2R5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNjaWVuY2VUb2FzdC5pbm5lckhUTUwgPSBgPHN0cm9uZz4ke3RpdGxlfTo8L3N0cm9uZz4gJHtib2R5fWA7XG4gICAgdGhpcy5zY2llbmNlVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnNjaWVuY2VUb2FzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9LCA2MjAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jVUkoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3ZpY3RvcnknKTtcbiAgICB0aGlzLmdhbWVvdmVyTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuYm90dG9tSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuXG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5zb3VuZC5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuXG4gICAgaWYgKCFpc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlckJlc3RSZWNvcmQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdG9wIEhVRCBtZXRyaWNzXG4gICAgdGhpcy52YWxIZWFsdGgudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNvaWxIZWFsdGhQY3R9JWA7XG4gICAgdGhpcy5iYXJIZWFsdGguc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCg0LCBzbmFwLnNvaWxIZWFsdGhQY3QpfSVgO1xuICAgIHRoaXMudmFsV29vZC50ZXh0Q29udGVudCA9IGAke3NuYXAud29vZE1hc3NLZ30ga2dgO1xuICAgIHRoaXMudmFsQ2FyYm9uLnRleHRDb250ZW50ID0gYCR7c25hcC5zb2lsQ2FyYm9uUGN0LnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy52YWxUb3Bzb2lsLnRleHRDb250ZW50ID0gYCR7c25hcC50b3Bzb2lsRGVwdGhDbS50b0ZpeGVkKDEpfSBjbWA7XG4gICAgdGhpcy52YWxFbmVyZ3kudGV4dENvbnRlbnQgPSBgJHtzbmFwLmJpb0VuZXJneX1gO1xuXG4gICAgdGhpcy5waWxsVG9wc29pbC5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXItcHVsc2UnLCBzbmFwLnRvcHNvaWxEZXB0aENtIDwgNS41IHx8IHNuYXAuZXJvc2lvblJhdGUgPiAwLjM1KTtcblxuICAgIC8vIFVwZGF0ZSBldmVudCBiYW5uZXJcbiAgICBjb25zdCBldiA9IHNuYXAuYWN0aXZlRXZlbnQ7XG4gICAgaWYgKGV2KSB7XG4gICAgICBjb25zdCBjZmcgPSBFVkVOVFNbZXYudHlwZV07XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdldmVudC1tb25zb29uJywgJ2V2ZW50LWJsaWdodCcsICdldmVudC1kcm91Z2h0Jyk7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5hZGQoYGV2ZW50LSR7ZXYudHlwZX1gKTtcbiAgICAgIHRoaXMuZXZlbnRJY29uLnRleHRDb250ZW50ID0gY2ZnLmljb247XG4gICAgICB0aGlzLmV2ZW50VGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgICBldi5waGFzZSA9PT0gJ3dhcm5pbmcnXG4gICAgICAgICAgPyBgJHtjZmcubmFtZX0gSW5jb21pbmcgKCR7TWF0aC5jZWlsKGV2LnJlbWFpbmluZ1NlYyl9cylgXG4gICAgICAgICAgOiBgJHtjZmcubmFtZX0gQWN0aXZlICgke01hdGguY2VpbChldi5yZW1haW5pbmdTZWMpfXMpYDtcbiAgICAgIHRoaXMuZXZlbnRIaW50LnRleHRDb250ZW50ID0gZXYucGhhc2UgPT09ICd3YXJuaW5nJyA/IGNmZy53YXJuaW5nSGludCA6IGNmZy5hY3RpdmVIaW50O1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoZXYucmVtYWluaW5nU2VjIC8gZXYudG90YWxTZWMpICogMTAwKSk7XG4gICAgICB0aGlzLmV2ZW50VGltZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0b29sYmFyIGJ1dHRvbnNcbiAgICBjb25zdCByZWNUb29scyA9IGV2ID8gRVZFTlRTW2V2LnR5cGVdLnJlY29tbWVuZGVkVG9vbHMgOiBbXTtcbiAgICBmb3IgKGNvbnN0IHRvb2xJZCBvZiBUT09MX09SREVSKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgdG9vbC0ke3Rvb2xJZH1gKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gICAgICBjb25zdCBjb3N0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgY29zdC0ke3Rvb2xJZH1gKTtcbiAgICAgIGNvbnN0IGx2bEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGx2bC0ke3Rvb2xJZH1gKTtcbiAgICAgIGlmICghYnRuIHx8ICFjb3N0RWwgfHwgIWx2bEVsKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgbHZsID0gdGhpcy5zaW0uZ2V0VG9vbExldmVsKHRvb2xJZCk7XG4gICAgICBjb25zdCBjb3N0ID0gdGhpcy5zaW0uZ2V0VG9vbENvc3QodG9vbElkKTtcbiAgICAgIGNvbnN0IGNmZyA9IFRPT0xTW3Rvb2xJZF07XG4gICAgICBjb25zdCBtYXhlZCA9IGx2bCA+PSBjZmcubWF4TGV2ZWwgJiYgdG9vbElkICE9PSAnbXVsY2gnICYmIHRvb2xJZCAhPT0gJ21pY3JvYmVzJztcbiAgICAgIGNvbnN0IGFmZm9yZGFibGUgPSB0aGlzLnNpbS5jYW5BZmZvcmQodG9vbElkKTtcblxuICAgICAgY29zdEVsLnRleHRDb250ZW50ID0gbWF4ZWQgPyAnTUFYJyA6IGAke2Nvc3R9XHUyNjAwXHVGRTBGYDtcbiAgICAgIGx2bEVsLnRleHRDb250ZW50ID0gdG9vbElkID09PSAnd29ybXMnID8gYCR7bHZsfWAgOiBgTHYgJHtsdmx9YDtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdjYW5ub3QtYWZmb3JkJywgIWFmZm9yZGFibGUpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3JlY29tbWVuZGVkJywgcmVjVG9vbHMuaW5jbHVkZXModG9vbElkKSAmJiBhZmZvcmRhYmxlKTtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IG1heGVkO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMudW5zdWJBdXRvU2F2ZT8uKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHUklEX0NPTFMsIEdSSURfUk9XUyB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBFY29zeXN0ZW1TaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBUb29sSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBDbzJQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgcHJvZ3Jlc3M6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgY3VydmVPZmZzZXQ6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBicmlnaHQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBGYWxsaW5nTGVhZiB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByb3Q6IG51bWJlcjtcbiAgdlJvdDogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSYWluRHJvcCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIE1pY3JvYmVNb3RlIHtcbiAgbng6IG51bWJlcjtcbiAgbnk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5mdW5jdGlvbiBsZXJwKGE6IG51bWJlciwgYjogbnVtYmVyLCB0OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gYSArIChiIC0gYSkgKiB0O1xufVxuXG5mdW5jdGlvbiBsZXJwQ29sb3IoYzE6IG51bWJlciwgYzI6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgayA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHQpKTtcbiAgY29uc3QgcjEgPSAoYzEgPj4gMTYpICYgMjU1O1xuICBjb25zdCBnMSA9IChjMSA+PiA4KSAmIDI1NTtcbiAgY29uc3QgYjEgPSBjMSAmIDI1NTtcbiAgY29uc3QgcjIgPSAoYzIgPj4gMTYpICYgMjU1O1xuICBjb25zdCBnMiA9IChjMiA+PiA4KSAmIDI1NTtcbiAgY29uc3QgYjIgPSBjMiAmIDI1NTtcbiAgY29uc3QgciA9IE1hdGgucm91bmQobGVycChyMSwgcjIsIGspKTtcbiAgY29uc3QgZyA9IE1hdGgucm91bmQobGVycChnMSwgZzIsIGspKTtcbiAgY29uc3QgYiA9IE1hdGgucm91bmQobGVycChiMSwgYjIsIGspKTtcbiAgcmV0dXJuIChyIDw8IDE2KSB8IChnIDw8IDgpIHwgYjtcbn1cblxuZXhwb3J0IGNsYXNzIEVjb3N5c3RlbVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHNpbSE6IEVjb3N5c3RlbVNpbXVsYXRpb247XG4gIHB1YmxpYyBzZnghOiBTb3VuZENvbnRyb2xsZXI7XG5cbiAgcHJpdmF0ZSBza3lJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzb2lsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJvb3RHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJlZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3ZWF0aGVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgbGVhZlNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgd29ybVNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIG11bGNoU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBtdXNocm9vbVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgY2FsbG91dFRleHRzID0gbmV3IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PigpO1xuICBwcml2YXRlIHN0cmF0YUxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIG5vQ3JhdGVyQmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGNvMlBhcnRpY2xlczogQ28yUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGZhbGxpbmdMZWF2ZXM6IEZhbGxpbmdMZWFmW10gPSBbXTtcbiAgcHJpdmF0ZSByYWluRHJvcHM6IFJhaW5Ecm9wW10gPSBbXTtcbiAgcHJpdmF0ZSBtaWNyb2JlTW90ZXM6IE1pY3JvYmVNb3RlW10gPSBbXTtcblxuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSBob3Jpem9uWSA9IDMzMDtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgbGVhZlNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHJhaW5TZnhUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uVG9vbEFwcGxpZWRCb3VuZD86ICh0b29sOiBUb29sSWQpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdFY29zeXN0ZW1TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhOiB7IHNpbTogRWNvc3lzdGVtU2ltdWxhdGlvbjsgc291bmQ6IFNvdW5kQ29udHJvbGxlciB9KTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBkYXRhLnNpbTtcbiAgICB0aGlzLnNmeCA9IGRhdGEuc291bmQ7XG4gICAgdGhpcy5sZWFmU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMud29ybVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLm11bGNoU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMubXVzaHJvb21TcHJpdGVzID0gW107XG4gICAgdGhpcy5jYWxsb3V0VGV4dHMuY2xlYXIoKTtcbiAgICB0aGlzLnN0cmF0YUxhYmVscyA9IFtdO1xuICAgIHRoaXMuY28yUGFydGljbGVzID0gW107XG4gICAgdGhpcy5mYWxsaW5nTGVhdmVzID0gW107XG4gICAgdGhpcy5yYWluRHJvcHMgPSBbXTtcbiAgICB0aGlzLm1pY3JvYmVNb3RlcyA9IFtdO1xuICAgIHRoaXMuYW5pbVRpbWUgPSAwO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b29kbGFuZF9za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL3dvb2RsYW5kX3NreS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VhcnRod29ybScsICdhc3NldHMvc3ByaXRlcy9lYXJ0aHdvcm0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsZWFmX2NsdXN0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvbGVhZl9jbHVzdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbXVzaHJvb21fY2x1bXAnLCAnYXNzZXRzL3Nwcml0ZXMvbXVzaHJvb21fY2x1bXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb21wb3N0X211bGNoJywgJ2Fzc2V0cy9zcHJpdGVzL2NvbXBvc3RfbXVsY2gucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIDEuIFN1bmxpdCBXb29kbGFuZCBTa3kgQmFja2Ryb3AgKHRvcCBjcm9zcy1zZWN0aW9uKVxuICAgIHRoaXMuc2t5SW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd29vZGxhbmRfc2t5Jykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyAyLiBMYXllcmVkIEdyYXBoaWNzIFBpcGVsaW5lc1xuICAgIHRoaXMuc29pbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5yb290R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnRyZWVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLndlYXRoZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE2KTtcblxuICAgIC8vIDMuIFN0cmF0YSBMYWJlbHMgKHN1YnRsZSBsZWZ0LWVkZ2UgYm90YW5pY2FsIGRpYWdyYW0gbGFiZWxzKVxuICAgIGNvbnN0IGxhYmVsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjZjVlYWQ0JyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNDQsIDMwLCAyMCwgMC41OCknLFxuICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgfTtcbiAgICB0aGlzLnN0cmF0YUxhYmVscyA9IFtcbiAgICAgIHRoaXMuYWRkLnRleHQoMTQsIDAsICdUT1BTT0lMJywgbGFiZWxTdHlsZSkuc2V0RGVwdGgoMTcpLFxuICAgICAgdGhpcy5hZGQudGV4dCgxNCwgMCwgJ1NVQlNPSUwnLCBsYWJlbFN0eWxlKS5zZXREZXB0aCgxNyksXG4gICAgICB0aGlzLmFkZC50ZXh0KDE0LCAwLCAnQkVEUk9DSyAmIEFRVUlGRVInLCBsYWJlbFN0eWxlKS5zZXREZXB0aCgxNyksXG4gICAgXTtcblxuICAgIHRoaXMubm9DcmF0ZXJCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTm8gQ3JhdGVyOiA5NSUgb2Ygd29vZCBpcyBidWlsdCBmcm9tIENPXHUyMDgyICsgV2F0ZXInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjNjNycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMzAsIDU4LCA0MiwgMC43MiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDE3KTtcblxuICAgIC8vIDQuIFByZS1zZWVkIGxlYWYgY2x1c3RlciBzcHJpdGVzIGZvciB0aGUgY2Fub3B5XG4gICAgZm9yIChjb25zdCBzZWcgb2YgdGhpcy5zaW0uYnJhbmNoZXMpIHtcbiAgICAgIGlmIChzZWcuaGFzTGVhZkNsdXN0ZXIpIHtcbiAgICAgICAgY29uc3Qgc3ByID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UoMCwgMCwgJ2xlYWZfY2x1c3RlcicpXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgICAuc2V0RGVwdGgoMTApXG4gICAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBzcHIuc2V0RGF0YSgnYnJhbmNoSWQnLCBzZWcuaWQpO1xuICAgICAgICB0aGlzLmxlYWZTcHJpdGVzLnB1c2goc3ByKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBQcmUtc2VlZCBtdWxjaCBtb3VuZHMgYWxvbmcgaG9yaXpvblxuICAgIGNvbnN0IG11bGNoU2xvdHMgPSBbLTAuMjYsIC0wLjE0LCAwLjE0LCAwLjI2LCAtMC4zNiwgMC4zNl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBtdWxjaFNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ2NvbXBvc3RfbXVsY2gnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC44NSlcbiAgICAgICAgLnNldERlcHRoKDkpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHNwci5zZXREYXRhKCdvZmZzZXRYJywgbXVsY2hTbG90c1tpXSk7XG4gICAgICBzcHIuc2V0RGF0YSgnc2xvdElkeCcsIGkpO1xuICAgICAgdGhpcy5tdWxjaFNwcml0ZXMucHVzaChzcHIpO1xuICAgIH1cblxuICAgIC8vIDYuIFByZS1zZWVkIG11c2hyb29tIGNsdW1wcyBhbG9uZyBob3Jpem9uIChhcHBlYXIgYXMgbWljcm9iZXMgdGhyaXZlKVxuICAgIGNvbnN0IG11c2hTbG90cyA9IFstMC4yMCwgMC4yMSwgLTAuMzIsIDAuMzNdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbXVzaFNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ211c2hyb29tX2NsdW1wJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuOTIpXG4gICAgICAgIC5zZXREZXB0aCgxMSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgc3ByLnNldERhdGEoJ29mZnNldFgnLCBtdXNoU2xvdHNbaV0pO1xuICAgICAgc3ByLnNldERhdGEoJ3Nsb3RJZHgnLCBpKTtcbiAgICAgIHRoaXMubXVzaHJvb21TcHJpdGVzLnB1c2goc3ByKTtcbiAgICB9XG5cbiAgICAvLyA3LiBBbWJpZW50IG1pY3JvYmUgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMubWljcm9iZU1vdGVzLnB1c2goe1xuICAgICAgICBueDogMC4wOCArICgoaSAqIDAuMTkzKSAlIDAuODQpLFxuICAgICAgICBueTogMC4wNiArICgoaSAqIDAuMjcxKSAlIDAuNjYpLFxuICAgICAgICBwaGFzZTogaSAqIDAuNzcsXG4gICAgICAgIHNpemU6IDEuOCArIChpICUgMykgKiAwLjksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA4LiBTZWVkIGluaXRpYWwgQ08yIHN0cmVhbSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMuY28yUGFydGljbGVzLnB1c2godGhpcy5jcmVhdGVDbzJQYXJ0aWNsZShNYXRoLnJhbmRvbSgpKSk7XG4gICAgfVxuXG4gICAgLy8gOS4gU2VlZCByYWluIGRyb3BzIGZvciBtb25zb29uXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA3NTsgaSsrKSB7XG4gICAgICB0aGlzLnJhaW5Ecm9wcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIDE0MDAsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiA1MDAsXG4gICAgICAgIGxlbjogMTQgKyBNYXRoLnJhbmRvbSgpICogMTYsXG4gICAgICAgIHNwZWVkOiA1MjAgKyBNYXRoLnJhbmRvbSgpICogMjQwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMTAuIERpcmVjdCB3b3JsZCB0YXAvY2xpY2sgaW50ZXJhY3Rpb25cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgLy8gSWdub3JlIHRhcHMgaW4gYm90dG9tIHRvb2xiYXIgc2FmZSB6b25lXG4gICAgICBpZiAocG9pbnRlci55ID4gdGhpcy52aWV3SCAtIDg2IHx8IHBvaW50ZXIueSA8IDY0KSByZXR1cm47XG5cbiAgICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBueCA9IFBoYXNlci5NYXRoLkNsYW1wKHBvaW50ZXIueCAvIHRoaXMudmlld1csIDAuMDUsIDAuOTUpO1xuICAgICAgaWYgKHBvaW50ZXIueSA8IHRoaXMuaG9yaXpvblkpIHtcbiAgICAgICAgY29uc3QgbnkgPSBQaGFzZXIuTWF0aC5DbGFtcChwb2ludGVyLnkgLyB0aGlzLnZpZXdILCAwLjEsIDAuNDQpO1xuICAgICAgICB0aGlzLnNpbS50YXBTa3kobngsIG55KTtcbiAgICAgICAgdGhpcy5zZngucGxheUNhcmJvblRhcCgpO1xuICAgICAgICAvLyBCdXJzdCA1IGJyaWdodCBDTzIgcGFydGljbGVzIGZyb20gdGFwIHBvaW50IGludG8gY2Fub3B5XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgcCA9IHRoaXMuY3JlYXRlQ28yUGFydGljbGUoMCk7XG4gICAgICAgICAgcC54ID0gcG9pbnRlci54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzI7XG4gICAgICAgICAgcC55ID0gcG9pbnRlci55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQ7XG4gICAgICAgICAgcC5icmlnaHQgPSB0cnVlO1xuICAgICAgICAgIHAuc2l6ZSA9IDUuMjtcbiAgICAgICAgICBwLnNwZWVkID0gMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1O1xuICAgICAgICAgIHRoaXMuY28yUGFydGljbGVzLnB1c2gocCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHNvaWxIID0gTWF0aC5tYXgoMSwgdGhpcy52aWV3SCAtIHRoaXMuaG9yaXpvblkpO1xuICAgICAgICBjb25zdCBueVNvaWwgPSBQaGFzZXIuTWF0aC5DbGFtcCgocG9pbnRlci55IC0gdGhpcy5ob3Jpem9uWSkgLyBzb2lsSCwgMC4wMiwgMC44NSk7XG4gICAgICAgIHRoaXMuc2ltLnRhcFNvaWwobngsIG55U29pbCk7XG4gICAgICAgIHRoaXMuc2Z4LnBsYXlTb2lsVGFwKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyAxMS4gVG9vbC1hcHBsaWVkIGJ1cnN0IHZpc3VhbHNcbiAgICB0aGlzLm9uVG9vbEFwcGxpZWRCb3VuZCA9ICh0b29sOiBUb29sSWQpID0+IHtcbiAgICAgIGlmICh0b29sID09PSAnY2Fub3B5Jykge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHAgPSB0aGlzLmNyZWF0ZUNvMlBhcnRpY2xlKDApO1xuICAgICAgICAgIHAuYnJpZ2h0ID0gdHJ1ZTtcbiAgICAgICAgICBwLnNpemUgPSA1LjU7XG4gICAgICAgICAgdGhpcy5jbzJQYXJ0aWNsZXMucHVzaChwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5zaW0ub24oJ3Rvb2xBcHBsaWVkJywgdGhpcy5vblRvb2xBcHBsaWVkQm91bmQpO1xuXG4gICAgLy8gMTIuIFJlc3BvbnNpdmUgcmVzaXplIGhhbmRsaW5nXG4gICAgdGhpcy51cGRhdGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy51cGRhdGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMub25Ub29sQXBwbGllZEJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2ltLm9mZigndG9vbEFwcGxpZWQnLCB0aGlzLm9uVG9vbEFwcGxpZWRCb3VuZCk7XG4gICAgICB9XG4gICAgICB0aGlzLndvcm1TcHJpdGVzLmNsZWFyKCk7XG4gICAgICB0aGlzLmNhbGxvdXRUZXh0cy5jbGVhcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMzAwLCBoKTtcbiAgICB0aGlzLmhvcml6b25ZID0gTWF0aC5yb3VuZCh0aGlzLnZpZXdIICogMC40Nyk7XG5cbiAgICAvLyBQb3NpdGlvbiBza3kgYmFja2dyb3VuZCBjbGVhbmx5IGFib3ZlIGhvcml6b25cbiAgICBjb25zdCBza3lTY2FsZSA9IE1hdGgubWF4KHRoaXMudmlld1cgLyAyMDQ4LCAodGhpcy5ob3Jpem9uWSArIDI0KSAvIDEwMjQpO1xuICAgIHRoaXMuc2t5SW1hZ2Uuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNSwgdGhpcy5ob3Jpem9uWSArIDE4KTtcbiAgICB0aGlzLnNreUltYWdlLnNldFNjYWxlKHNreVNjYWxlKTtcblxuICAgIC8vIFVwZGF0ZSBzdHJhdGEgbGFiZWwgcG9zaXRpb25zXG4gICAgY29uc3Qgc29pbEggPSB0aGlzLnZpZXdIIC0gdGhpcy5ob3Jpem9uWTtcbiAgICBjb25zdCBoaWRlTGFiZWxzID0gdGhpcy52aWV3VyA8IDYyMDtcbiAgICB0aGlzLnN0cmF0YUxhYmVsc1swXS5zZXRQb3NpdGlvbigxNCwgdGhpcy5ob3Jpem9uWSArIDEyKS5zZXRWaXNpYmxlKCFoaWRlTGFiZWxzKTtcbiAgICB0aGlzLnN0cmF0YUxhYmVsc1sxXS5zZXRQb3NpdGlvbigxNCwgdGhpcy5ob3Jpem9uWSArIHNvaWxIICogMC4zNCkuc2V0VmlzaWJsZSghaGlkZUxhYmVscyk7XG4gICAgdGhpcy5zdHJhdGFMYWJlbHNbMl0uc2V0UG9zaXRpb24oMTQsIHRoaXMuaG9yaXpvblkgKyBzb2lsSCAqIDAuODApLnNldFZpc2libGUoIWhpZGVMYWJlbHMpO1xuXG4gICAgdGhpcy5ub0NyYXRlckJhZGdlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHRoaXMuaG9yaXpvblkgKyAxNik7XG4gICAgdGhpcy5ub0NyYXRlckJhZGdlLnNldFZpc2libGUodGhpcy52aWV3SCA+IDQyMCAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNvMlBhcnRpY2xlKGluaXRpYWxQcm9ncmVzczogbnVtYmVyKTogQ28yUGFydGljbGUge1xuICAgIGNvbnN0IHN0YXJ0TGVmdCA9IE1hdGgucmFuZG9tKCkgPCAwLjU7XG4gICAgY29uc3QgeCA9IHN0YXJ0TGVmdFxuICAgICAgPyBNYXRoLnJhbmRvbSgpICogdGhpcy52aWV3VyAqIDAuMzZcbiAgICAgIDogdGhpcy52aWV3VyAqICgwLjY0ICsgTWF0aC5yYW5kb20oKSAqIDAuMzYpO1xuICAgIGNvbnN0IHkgPSAzNiArIE1hdGgucmFuZG9tKCkgKiBNYXRoLm1heCg4MCwgdGhpcy5ob3Jpem9uWSAtIDkwKTtcbiAgICBjb25zdCB0cmVlU2NhbGUgPSB0aGlzLmdldFRyZWVTY2FsZSgpO1xuICAgIGNvbnN0IHRhcmdldFggPSB0aGlzLnZpZXdXICogMC41ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdHJlZVNjYWxlICogMC45NTtcbiAgICBjb25zdCB0YXJnZXRZID0gdGhpcy5ob3Jpem9uWSAtIHRyZWVTY2FsZSAqICgwLjU4ICsgTWF0aC5yYW5kb20oKSAqIDAuNDIpO1xuICAgIHJldHVybiB7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHRhcmdldFgsXG4gICAgICB0YXJnZXRZLFxuICAgICAgcHJvZ3Jlc3M6IGluaXRpYWxQcm9ncmVzcyxcbiAgICAgIHNwZWVkOiAwLjI0ICsgTWF0aC5yYW5kb20oKSAqIDAuMTgsXG4gICAgICBjdXJ2ZU9mZnNldDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzAsXG4gICAgICBzaXplOiAzLjAgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgYnJpZ2h0OiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUcmVlU2NhbGUoKTogbnVtYmVyIHtcbiAgICAvLyBUcmVlIGdyb3dzIHZpc2libHkgdGFsbGVyICYgZnVsbGVyIHdpdGggV29vZCBNYXNzICgxNCBrZyAtPiA1MDArIGtnKVxuICAgIGNvbnN0IGdyb3d0aE5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcCgodGhpcy5zaW0ud29vZE1hc3NLZyAtIDE0KSAvIDQ4MCwgMCwgMSk7XG4gICAgY29uc3QgbWF4VHJlZUggPSBNYXRoLm1pbih0aGlzLmhvcml6b25ZICogMC44NCwgdGhpcy52aWV3VyAqIDAuMzYpO1xuICAgIHJldHVybiBsZXJwKG1heFRyZWVIICogMC40MiwgbWF4VHJlZUggKiAxLjAsIE1hdGgucG93KGdyb3d0aE5vcm0sIDAuNzIpKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcblxuICAgIC8vIFN0ZXAgc2ltdWxhdGlvblxuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgdGhpcy5ub0NyYXRlckJhZGdlLnNldFZpc2libGUoXG4gICAgICB0aGlzLnZpZXdIID4gNDMwICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc2ltLndvb2RNYXNzS2cgPj0gMjRcbiAgICApO1xuXG4gICAgLy8gRHJhdyBhbGwgY3Jvc3Mtc2VjdGlvbiBsYXllcnNcbiAgICB0aGlzLnJlbmRlclNvaWxDcm9zc1NlY3Rpb24oKTtcbiAgICB0aGlzLnJlbmRlclJvb3RzQW5kTWljcm9iZXMoKTtcbiAgICB0aGlzLnJlbmRlcldvcm1zKCk7XG4gICAgdGhpcy5yZW5kZXJTdXJmYWNlUHJvcHMoKTtcbiAgICB0aGlzLnJlbmRlclRyZWVBbmRDYW5vcHkoKTtcbiAgICB0aGlzLnJlbmRlckNvMkFuZExlYXZlcyhkdCk7XG4gICAgdGhpcy5yZW5kZXJXZWF0aGVyKGR0KTtcbiAgICB0aGlzLnJlbmRlckNhbGxvdXRzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNvaWxDcm9zc1NlY3Rpb24oKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuc29pbEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy52aWV3VztcbiAgICBjb25zdCBzb2lsVG9wID0gdGhpcy5ob3Jpem9uWTtcbiAgICBjb25zdCBzb2lsSCA9IHRoaXMudmlld0ggLSBzb2lsVG9wO1xuICAgIGNvbnN0IGNlbGxXID0gdyAvIEdSSURfQ09MUztcbiAgICBjb25zdCBjZWxsSCA9IHNvaWxIIC8gR1JJRF9ST1dTO1xuXG4gICAgLy8gRHluYW1pYyB0b3Bzb2lsIHZpc3VhbCBkZXB0aCBmcmFjdGlvbiAoMTBjbS4uNDVjbSAtPiAxNCUuLjM4JSBvZiBzb2lsSClcbiAgICBjb25zdCB0b3Bzb2lsRnJhYyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc2ltLnRvcHNvaWxEZXB0aENtIC8gMTEwLCAwLjA0LCAwLjM4KTtcblxuICAgIC8vIEJhc2Ugc29pbCBzdHJhdGEgY2VsbHNcbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5zaW0uc29pbEdyaWQpIHtcbiAgICAgIGNvbnN0IGN4ID0gY2VsbC5jb2wgKiBjZWxsVztcbiAgICAgIGNvbnN0IGN5ID0gc29pbFRvcCArIGNlbGwucm93ICogY2VsbEg7XG4gICAgICBjb25zdCByb3dOb3JtID0gKGNlbGwucm93ICsgMC41KSAvIEdSSURfUk9XUztcblxuICAgICAgbGV0IGNvbG9yOiBudW1iZXI7XG4gICAgICBpZiAoY2VsbC5zdHJhdHVtID09PSAnYmVkcm9jaycpIHtcbiAgICAgICAgY29sb3IgPSBsZXJwQ29sb3IoMHg1YjUzNGMsIDB4M2I0ZDVlLCBjZWxsLm1vaXN0dXJlICogMC40NSk7XG4gICAgICB9IGVsc2UgaWYgKHJvd05vcm0gPD0gdG9wc29pbEZyYWMpIHtcbiAgICAgICAgLy8gUGFsZSBkZWdyYWRlZCBjb21wYWN0ZWQgZHVzdCAoI2M3YjA4ZSkgLT4gcmljaCBkYXJrIGNob2NvbGF0ZSBsaXZpbmcgbG9hbSAoIzM4MjMxNClcbiAgICAgICAgY29uc3QgcmljaG5lc3MgPSBQaGFzZXIuTWF0aC5DbGFtcChjZWxsLmNhcmJvbiAqIDAuNjUgKyBjZWxsLmFlcmF0aW9uICogMC4yNSArIGNlbGwubW9pc3R1cmUgKiAwLjEsIDAsIDEpO1xuICAgICAgICBjb2xvciA9IGxlcnBDb2xvcigweGM5YjI5MCwgMHgzNjIxMTMsIHJpY2huZXNzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFN1YnNvaWwgd2FybSBjbGF5LW9jaHJlICgjOWM3YTU2KSAtPiBkYXJrZXIgcm9vdC1lbnJpY2hlZCBzdWJzb2lsICgjNGUzNjIyKVxuICAgICAgICBjb25zdCByaWNobmVzcyA9IFBoYXNlci5NYXRoLkNsYW1wKGNlbGwuY2FyYm9uICogMC41NSArIGNlbGwuYWVyYXRpb24gKiAwLjMsIDAsIDEpO1xuICAgICAgICBjb2xvciA9IGxlcnBDb2xvcigweGExN2Y1OSwgMHg0ZjM2MjIsIHJpY2huZXNzKTtcbiAgICAgIH1cblxuICAgICAgZy5maWxsU3R5bGUoY29sb3IsIDEpO1xuICAgICAgZy5maWxsUmVjdChjeCAtIDAuNSwgY3kgLSAwLjUsIGNlbGxXICsgMS41LCBjZWxsSCArIDEuNSk7XG5cbiAgICAgIC8vIFN1YnRsZSBhZXJhdGVkIHBvcmUgcG9ja2V0cyAmIG9yZ2FuaWMgaHVtdXMgZmxlY2tzXG4gICAgICBpZiAoY2VsbC5zdHJhdHVtICE9PSAnYmVkcm9jaycpIHtcbiAgICAgICAgaWYgKGNlbGwuYWVyYXRpb24gPiAwLjI1KSB7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHgyMTEzMDksIDAuMTggKyBjZWxsLmFlcmF0aW9uICogMC4yMik7XG4gICAgICAgICAgY29uc3QgcHggPSBjeCArICgoY2VsbC5jb2wgKiAzNyArIGNlbGwucm93ICogMTcpICUgMTApICogMC4wOCAqIGNlbGxXICsgY2VsbFcgKiAwLjEyO1xuICAgICAgICAgIGNvbnN0IHB5ID0gY3kgKyAoKGNlbGwuY29sICogMTkgKyBjZWxsLnJvdyAqIDQxKSAlIDEwKSAqIDAuMDcgKiBjZWxsSCArIGNlbGxIICogMC4xNTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCAyLjIgKyBjZWxsLmFlcmF0aW9uICogMi41KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoY2VsbC5jYXJib24gPiAwLjI4KSB7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHg1MmM0OGMsIDAuMTQgKyBjZWxsLmNhcmJvbiAqIDAuMjYpO1xuICAgICAgICAgIGNvbnN0IGh4ID0gY3ggKyAoKGNlbGwuY29sICogMjMgKyBjZWxsLnJvdyAqIDUzKSAlIDEwKSAqIDAuMDggKiBjZWxsVyArIGNlbGxXICogMC4xO1xuICAgICAgICAgIGNvbnN0IGh5ID0gY3kgKyAoKGNlbGwuY29sICogMjkgKyBjZWxsLnJvdyAqIDEzKSAlIDEwKSAqIDAuMDggKiBjZWxsSCArIGNlbGxIICogMC4xO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShoeCwgaHksIDEuOCArIGNlbGwuY2FyYm9uICogMS44KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEJlZHJvY2sgc3RyYXRhIGZyYWN0dXJlZCBzdG9uZXMgJiBkZWVwIGdsb3dpbmcgZ3JvdW5kd2F0ZXIgYXF1aWZlclxuICAgIGNvbnN0IGJlZHJvY2tZID0gc29pbFRvcCArIHNvaWxIICogMC44MDtcbiAgICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMC4xOCArICh0aGlzLnNpbS5tb2lzdHVyZVBjdCAvIDEwMCkgKiAwLjIpO1xuICAgIGcuZmlsbFJlY3QoMCwgYmVkcm9ja1kgKyBzb2lsSCAqIDAuMDgsIHcsIHNvaWxIICogMC4xMik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgzYjM1MzAsIDAuNTUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgOTsgaSsrKSB7XG4gICAgICBjb25zdCByeCA9IChpIC8gOCkgKiB3O1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHJ4LCBiZWRyb2NrWSk7XG4gICAgICBnLmxpbmVUbyhyeCArIDI4LCBiZWRyb2NrWSArIDE0KTtcbiAgICAgIGcubGluZVRvKHJ4ICsgNjgsIGJlZHJvY2tZICsgNik7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBGbGF0LCBsaXZpbmcgbWVhZG93IGNydXN0IGF0IGhvcml6b25ZIChOTyBDUkFURVIgYXJvdW5kIHRydW5rISlcbiAgICBjb25zdCBtZWFkb3dIZWFsdGggPSB0aGlzLnNpbS5zb2lsSGVhbHRoUGN0IC8gMTAwO1xuICAgIGNvbnN0IGdyYXNzQ29sb3IgPSBsZXJwQ29sb3IoMHhiOGE0NzIsIDB4M2Q4YzRhLCBtZWFkb3dIZWFsdGgpO1xuICAgIGNvbnN0IGdyYXNzVG9wQ29sb3IgPSBsZXJwQ29sb3IoMHhkMmMwOGYsIDB4NWFiODYzLCBtZWFkb3dIZWFsdGgpO1xuICAgIGcuZmlsbFN0eWxlKGdyYXNzQ29sb3IsIDEpO1xuICAgIGcuZmlsbFJlY3QoMCwgc29pbFRvcCAtIDYsIHcsIDEyKTtcbiAgICBnLmZpbGxTdHlsZShncmFzc1RvcENvbG9yLCAwLjkpO1xuICAgIGcuZmlsbFJlY3QoMCwgc29pbFRvcCAtIDgsIHcsIDUpO1xuXG4gICAgLy8gU3VidGxlIGdyYXNzIGJsYWRlcyAmIHdpbGRmbG93ZXJzIHdoZW4gc29pbCBnZXRzIGhlYWx0aGllclxuICAgIGlmIChtZWFkb3dIZWFsdGggPiAwLjIpIHtcbiAgICAgIGNvbnN0IGJsYWRlQ291bnQgPSBNYXRoLmZsb29yKDI0ICsgbWVhZG93SGVhbHRoICogNDQpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgZ3Jhc3NUb3BDb2xvciwgMC45KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmxhZGVDb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGJ4ID0gKChpICogNzMuMSkgJSAxMDApICogMC4wMSAqIHc7XG4gICAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMiArIGkpICogMztcbiAgICAgICAgY29uc3QgYmggPSA2ICsgKGkgJSA0KSAqIDMgKiBtZWFkb3dIZWFsdGg7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKGJ4LCBzb2lsVG9wIC0gNSk7XG4gICAgICAgIGcubGluZVRvKGJ4ICsgc3dheSwgc29pbFRvcCAtIDUgLSBiaCk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUm9vdHNBbmRNaWNyb2JlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yb290R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGN4ID0gdGhpcy52aWV3VyAqIDAuNTtcbiAgICBjb25zdCBzb2lsVG9wID0gdGhpcy5ob3Jpem9uWTtcbiAgICBjb25zdCBzb2lsSCA9IHRoaXMudmlld0ggLSBzb2lsVG9wO1xuICAgIGNvbnN0IHJvb3RTcHJlYWRYID0gTWF0aC5taW4odGhpcy52aWV3VyAqIDAuNDQsIDQ0MCk7XG4gICAgY29uc3Qgcm9vdE1heERlcHRoID0gc29pbEggKiAwLjg2O1xuICAgIGNvbnN0IHVubG9ja2VkU3RhZ2UgPSB0aGlzLnNpbS5yb290TGV2ZWw7XG4gICAgY29uc3QgbWljcm9iZUdsb3cgPSB0aGlzLnNpbS5taWNyb2JlUGN0IC8gMTAwO1xuICAgIGNvbnN0IGJsaWdodEFjdGl2ZSA9XG4gICAgICB0aGlzLnNpbS5hY3RpdmVFdmVudD8ucGhhc2UgPT09ICdhY3RpdmUnICYmIHRoaXMuc2ltLmFjdGl2ZUV2ZW50LnR5cGUgPT09ICdibGlnaHQnO1xuXG4gICAgLy8gMS4gTXljb3JyaGl6YWwgZnVuZ2FsIGh5cGhhZSB3ZWIgY29ubmVjdGluZyByb290IG5vZGVzIHdoZW4gbWljcm9iZXMgdGhyaXZlXG4gICAgaWYgKG1pY3JvYmVHbG93ID4gMC4xNSkge1xuICAgICAgY29uc3QgaHlwaGFlQ29sb3IgPSBibGlnaHRBY3RpdmUgPyAweGE4NTVmNyA6IDB4ZmJiZjI0O1xuICAgICAgZy5saW5lU3R5bGUoMS40LCBoeXBoYWVDb2xvciwgMC4xNiArIG1pY3JvYmVHbG93ICogMC4zNCk7XG4gICAgICBmb3IgKGNvbnN0IHNlZyBvZiB0aGlzLnNpbS5yb290cykge1xuICAgICAgICBpZiAoc2VnLnVubG9ja1N0YWdlID4gdW5sb2NrZWRTdGFnZSkgY29udGludWU7XG4gICAgICAgIGlmIChzZWcuZGVwdGggPCAxKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgeDIgPSBjeCArIHNlZy54MiAqIHJvb3RTcHJlYWRYO1xuICAgICAgICBjb25zdCB5MiA9IHNvaWxUb3AgKyBzZWcueTIgKiByb290TWF4RGVwdGg7XG4gICAgICAgIC8vIERlbGljYXRlIHJhZGlhdGluZyBmdW5nYWwgZmlsYW1lbnRzIGZyb20gcm9vdCB0aXBzXG4gICAgICAgIGNvbnN0IGZpbGFtZW50TGVuID0gMTYgKyBtaWNyb2JlR2xvdyAqIDI4O1xuICAgICAgICBmb3IgKGxldCBrID0gLTE7IGsgPD0gMTsgaysrKSB7XG4gICAgICAgICAgY29uc3QgYW5nID0gTWF0aC5QSSAqIDAuNSArIGsgKiAwLjg1ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSArIHNlZy5pZCkgKiAwLjA4O1xuICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgZy5tb3ZlVG8oeDIsIHkyKTtcbiAgICAgICAgICBnLmxpbmVUbyh4MiArIE1hdGguY29zKGFuZykgKiBmaWxhbWVudExlbiwgeTIgKyBNYXRoLnNpbihhbmcpICogZmlsYW1lbnRMZW4gKiAwLjcpO1xuICAgICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQnJhbmNoaW5nIFVuZGVyZ3JvdW5kIFJvb3RzXG4gICAgY29uc3QgYmFzZVRoaWNrID0gOSArIE1hdGgubWluKDE4LCAodGhpcy5zaW0ud29vZE1hc3NLZyAvIDUwMCkgKiAxNiArIHRoaXMuc2ltLnJvb3RMZXZlbCAqIDEuMSk7XG4gICAgZm9yIChjb25zdCBzZWcgb2YgdGhpcy5zaW0ucm9vdHMpIHtcbiAgICAgIGlmIChzZWcudW5sb2NrU3RhZ2UgPiB1bmxvY2tlZFN0YWdlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHgxID0gY3ggKyBzZWcueDEgKiByb290U3ByZWFkWDtcbiAgICAgIGNvbnN0IHkxID0gc29pbFRvcCArIHNlZy55MSAqIHJvb3RNYXhEZXB0aDtcbiAgICAgIGNvbnN0IHgyID0gY3ggKyBzZWcueDIgKiByb290U3ByZWFkWDtcbiAgICAgIGNvbnN0IHkyID0gc29pbFRvcCArIHNlZy55MiAqIHJvb3RNYXhEZXB0aDtcbiAgICAgIGNvbnN0IHRoaWNrID0gTWF0aC5tYXgoMS44LCBiYXNlVGhpY2sgKiBzZWcudGhpY2tuZXNzRmFjdG9yKTtcblxuICAgICAgLy8gRGFyayByb290IG91dGxpbmUgKyB3YXJtIGxpdmluZyB3b29kIGNvcmUgd2l0aCBzbW9vdGggcm91bmRlZCBqb2ludHNcbiAgICAgIGcubGluZVN0eWxlKHRoaWNrICsgMiwgMHgzYjI0MTQsIDAuOTIpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHgxLCB5MSk7XG4gICAgICBnLmxpbmVUbyh4MiwgeTIpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweDNiMjQxNCwgMC45Mik7XG4gICAgICBnLmZpbGxDaXJjbGUoeDEsIHkxLCAodGhpY2sgKyAyKSAqIDAuNSk7XG4gICAgICBnLmZpbGxDaXJjbGUoeDIsIHkyLCAodGhpY2sgKyAyKSAqIDAuNSk7XG5cbiAgICAgIGcubGluZVN0eWxlKHRoaWNrLCAweDhmNjIzOSwgMC45NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgIGcubGluZVRvKHgyLCB5Mik7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4OGY2MjM5LCAwLjk1KTtcbiAgICAgIGcuZmlsbENpcmNsZSh4MSwgeTEsIHRoaWNrICogMC41KTtcbiAgICAgIGcuZmlsbENpcmNsZSh4MiwgeTIsIHRoaWNrICogMC41KTtcblxuICAgICAgLy8gVXB3YXJkIGJsdWUgd2F0ZXIgcHVsc2UgJiBkb3dud2FyZCBnb2xkZW4gY2FyYm9uLXN1Z2FyIGV4dWRhdGUgcHVsc2VcbiAgICAgIGNvbnN0IHRXYXRlciA9ICh0aGlzLmFuaW1UaW1lICogMC41NSArIHNlZy5leHVkYXRlUGhhc2UpICUgMTtcbiAgICAgIGNvbnN0IHd4ID0gbGVycCh4MiwgeDEsIHRXYXRlcik7XG4gICAgICBjb25zdCB3eSA9IGxlcnAoeTIsIHkxLCB0V2F0ZXIpO1xuICAgICAgZy5maWxsU3R5bGUoMHgzOGJkZjgsIDAuNzUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHd4LCB3eSwgTWF0aC5tYXgoMS44LCB0aGljayAqIDAuMjgpKTtcblxuICAgICAgY29uc3QgdFN1Z2FyID0gKHRoaXMuYW5pbVRpbWUgKiAwLjQyICsgc2VnLmV4dWRhdGVQaGFzZSArIDAuNSkgJSAxO1xuICAgICAgY29uc3Qgc3ggPSBsZXJwKHgxLCB4MiwgdFN1Z2FyKTtcbiAgICAgIGNvbnN0IHN5ID0gbGVycCh5MSwgeTIsIHRTdWdhcik7XG4gICAgICBnLmZpbGxTdHlsZSgweGZiYmYyNCwgMC43KTtcbiAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIE1hdGgubWF4KDEuNiwgdGhpY2sgKiAwLjI1KSk7XG4gICAgfVxuXG4gICAgLy8gMy4gVHdpbmtsaW5nIHVuZGVyZ3JvdW5kIG1pY3JvYmUgbW90ZXNcbiAgICBjb25zdCB2aXNpYmxlTW90ZXMgPSBNYXRoLmZsb29yKHRoaXMubWljcm9iZU1vdGVzLmxlbmd0aCAqIFBoYXNlci5NYXRoLkNsYW1wKG1pY3JvYmVHbG93ICogMS4xLCAwLjEyLCAxKSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB2aXNpYmxlTW90ZXM7IGkrKykge1xuICAgICAgY29uc3QgbSA9IHRoaXMubWljcm9iZU1vdGVzW2ldO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjM1ICsgMC42NSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAzLjEgKyBtLnBoYXNlKTtcbiAgICAgIGNvbnN0IG14ID0gbS5ueCAqIHRoaXMudmlld1c7XG4gICAgICBjb25zdCBteSA9IHNvaWxUb3AgKyBtLm55ICogc29pbEg7XG4gICAgICBjb25zdCBjb2wgPSBibGlnaHRBY3RpdmUgPyAweGMwODRmYyA6IGkgJSAyID09PSAwID8gMHhmYmJmMjQgOiAweDM0ZDM5OTtcbiAgICAgIGcuZmlsbFN0eWxlKGNvbCwgcHVsc2UgKiAwLjcyKTtcbiAgICAgIGcuZmlsbENpcmNsZShteCwgbXksIG0uc2l6ZSAqICgwLjggKyBwdWxzZSAqIDAuMzUpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldvcm1zKCk6IHZvaWQge1xuICAgIGNvbnN0IHNvaWxUb3AgPSB0aGlzLmhvcml6b25ZO1xuICAgIGNvbnN0IHNvaWxIID0gdGhpcy52aWV3SCAtIHNvaWxUb3A7XG4gICAgY29uc3QgYWN0aXZlSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG5cbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5zaW0ud29ybXMpIHtcbiAgICAgIGFjdGl2ZUlkcy5hZGQody5pZCk7XG4gICAgICBsZXQgc3ByID0gdGhpcy53b3JtU3ByaXRlcy5nZXQody5pZCk7XG4gICAgICBpZiAoIXNwcikge1xuICAgICAgICBzcHIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZWFydGh3b3JtJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg3KTtcbiAgICAgICAgdGhpcy53b3JtU3ByaXRlcy5zZXQody5pZCwgc3ByKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHggPSB3Lm54ICogdGhpcy52aWV3VztcbiAgICAgIGNvbnN0IHkgPSBzb2lsVG9wICsgdy5ueSAqIHNvaWxIO1xuICAgICAgY29uc3Qgc2NhbGUgPSB0aGlzLnZpZXdXIDwgNjQwID8gMC4xOCA6IDAuMjQ7XG4gICAgICBzcHIuc2V0UG9zaXRpb24oeCwgeSk7XG4gICAgICBzcHIuc2V0U2NhbGUoc2NhbGUgKiAoMSArIE1hdGguc2luKHcud2lnZ2xlUGhhc2UpICogMC4wOCksIHNjYWxlICogKDEgLSBNYXRoLnNpbih3LndpZ2dsZVBoYXNlKSAqIDAuMDYpKTtcbiAgICAgIHNwci5zZXRGbGlwWCh3LmZhY2luZyA8IDApO1xuICAgICAgc3ByLnNldFJvdGF0aW9uKE1hdGguc2luKHcud2lnZ2xlUGhhc2UgKiAwLjUpICogMC4xNCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbaWQsIHNwcl0gb2YgdGhpcy53b3JtU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3ByLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy53b3JtU3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3VyZmFjZVByb3BzKCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy52aWV3VyAqIDAuNTtcbiAgICBjb25zdCB5ID0gdGhpcy5ob3Jpem9uWSAtIDI7XG4gICAgY29uc3Qgc3ByZWFkID0gTWF0aC5taW4odGhpcy52aWV3VyAqIDAuNDUsIDQyMCk7XG5cbiAgICAvLyBNdWxjaCBtb3VuZHMgYXBwZWFyIGFzIG11bGNoTGV2ZWwgaW5jcmVhc2VzXG4gICAgY29uc3QgdmlzaWJsZU11bGNoID0gTWF0aC5taW4odGhpcy5tdWxjaFNwcml0ZXMubGVuZ3RoLCBNYXRoLmNlaWwodGhpcy5zaW0ubXVsY2hMZXZlbCAqIDAuODUpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubXVsY2hTcHJpdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLm11bGNoU3ByaXRlc1tpXTtcbiAgICAgIGNvbnN0IG9mZnNldFggPSBzcHIuZ2V0RGF0YSgnb2Zmc2V0WCcpIGFzIG51bWJlcjtcbiAgICAgIHNwci5zZXRWaXNpYmxlKGkgPCB2aXNpYmxlTXVsY2gpO1xuICAgICAgc3ByLnNldFBvc2l0aW9uKGN4ICsgb2Zmc2V0WCAqIHNwcmVhZCwgeSArIDQpO1xuICAgICAgY29uc3QgcyA9IHRoaXMudmlld1cgPCA2NDAgPyAwLjMwIDogMC40NDtcbiAgICAgIHNwci5zZXRTY2FsZShzKTtcbiAgICB9XG5cbiAgICAvLyBNeWNvcnJoaXphbCBtdXNocm9vbXMgYXBwZWFyIGFzIG1pY3JvYmVzIHRocml2ZVxuICAgIGNvbnN0IHZpc2libGVNdXNoID1cbiAgICAgIHRoaXMuc2ltLm1pY3JvYmVQY3QgPiAyOFxuICAgICAgICA/IE1hdGgubWluKHRoaXMubXVzaHJvb21TcHJpdGVzLmxlbmd0aCwgTWF0aC5mbG9vcigodGhpcy5zaW0ubWljcm9iZVBjdCAtIDE4KSAvIDE4KSlcbiAgICAgICAgOiAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5tdXNocm9vbVNwcml0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMubXVzaHJvb21TcHJpdGVzW2ldO1xuICAgICAgY29uc3Qgb2Zmc2V0WCA9IHNwci5nZXREYXRhKCdvZmZzZXRYJykgYXMgbnVtYmVyO1xuICAgICAgc3ByLnNldFZpc2libGUoaSA8IHZpc2libGVNdXNoKTtcbiAgICAgIHNwci5zZXRQb3NpdGlvbihjeCArIG9mZnNldFggKiBzcHJlYWQsIHkgKyAyKTtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnZpZXdXIDwgNjQwID8gMC4xOCA6IDAuMjg7XG4gICAgICBzcHIuc2V0U2NhbGUocyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUcmVlQW5kQ2Fub3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnRyZWVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgY3ggPSB0aGlzLnZpZXdXICogMC41O1xuICAgIGNvbnN0IGJhc2VZID0gdGhpcy5ob3Jpem9uWSAtIDI7XG4gICAgY29uc3QgdHJlZVNjYWxlID0gdGhpcy5nZXRUcmVlU2NhbGUoKTtcbiAgICBjb25zdCB1bmxvY2tlZFN0YWdlID0gTWF0aC5tYXgoMSwgdGhpcy5zaW0uY2Fub3B5TGV2ZWwpO1xuXG4gICAgLy8gVHJ1bmsgJiBicmFuY2ggdGhpY2tuZXNzIHZpc2libHkgZ3Jvd3Mgd2l0aCBXb29kIE1hc3MgKDk1JSBBaXIgKyBXYXRlciEpXG4gICAgY29uc3Qgd29vZE5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcCgodGhpcy5zaW0ud29vZE1hc3NLZyAtIDE0KSAvIDUwMCwgMCwgMSk7XG4gICAgY29uc3QgdHJ1bmtUaGljayA9IGxlcnAoMTIsIDQyLCBNYXRoLnBvdyh3b29kTm9ybSwgMC43KSk7XG4gICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxLjE1KSAqICgzLjUgKyB3b29kTm9ybSAqIDMpO1xuXG4gICAgY29uc3Qgbm9kZVBvc2l0aW9ucyA9IG5ldyBNYXA8bnVtYmVyLCB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+KCk7XG5cbiAgICBmb3IgKGNvbnN0IHNlZyBvZiB0aGlzLnNpbS5icmFuY2hlcykge1xuICAgICAgaWYgKHNlZy51bmxvY2tTdGFnZSA+IHVubG9ja2VkU3RhZ2UpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBzd2F5MSA9IHNlZy5kZXB0aCA9PT0gMCA/IDAgOiBzd2F5ICogKHNlZy5kZXB0aCAqIDAuMzUpO1xuICAgICAgY29uc3Qgc3dheTIgPSBzd2F5ICogKChzZWcuZGVwdGggKyAwLjUpICogMC40NSk7XG4gICAgICBjb25zdCB4MSA9IGN4ICsgc2VnLngxICogdHJlZVNjYWxlICsgc3dheTE7XG4gICAgICBjb25zdCB5MSA9IGJhc2VZICsgc2VnLnkxICogdHJlZVNjYWxlO1xuICAgICAgY29uc3QgeDIgPSBjeCArIHNlZy54MiAqIHRyZWVTY2FsZSArIHN3YXkyO1xuICAgICAgY29uc3QgeTIgPSBiYXNlWSArIHNlZy55MiAqIHRyZWVTY2FsZTtcbiAgICAgIG5vZGVQb3NpdGlvbnMuc2V0KHNlZy5pZCwgeyB4OiB4MiwgeTogeTIgfSk7XG5cbiAgICAgIGNvbnN0IHRoaWNrID0gTWF0aC5tYXgoMywgdHJ1bmtUaGljayAqIHNlZy50aGlja25lc3NGYWN0b3IpO1xuXG4gICAgICAvLyBXYXJtIGRhcmsgYmFyayBib3JkZXJcbiAgICAgIGcubGluZVN0eWxlKHRoaWNrICsgMywgMHgzYjI0MTQsIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHgxLCB5MSk7XG4gICAgICBnLmxpbmVUbyh4MiwgeTIpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFJpY2ggd29vZGxhbmQgb2FrIGJhcmsgZmlsbFxuICAgICAgZy5saW5lU3R5bGUodGhpY2ssIDB4NmI0NTI4LCAxKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh4MSwgeTEpO1xuICAgICAgZy5saW5lVG8oeDIsIHkyKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBTdW5saXQgd2FybSBoaWdobGlnaHQgYWxvbmcgcmlnaHQgZWRnZSBvZiB0cnVuay9icmFuY2hlc1xuICAgICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMS41LCB0aGljayAqIDAuMjUpLCAweDljNmQ0NCwgMC42NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeDEgKyB0aGljayAqIDAuMjIsIHkxKTtcbiAgICAgIGcubGluZVRvKHgyICsgdGhpY2sgKiAwLjIyLCB5Mik7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBJbnRlcm5hbCB2YXNjdWxhciBzYXAtZmxvdyBwdWxzZXMgaW4gdGhlIHRydW5rIChibHVlIHdhdGVyIHVwLCBjeWFuLWdvbGQgY2FyYm9uIGRvd24pXG4gICAgY29uc3QgdHJ1bmtUb3BZID0gYmFzZVkgLSB0cmVlU2NhbGUgKiAwLjYyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCB0VXAgPSAodGhpcy5hbmltVGltZSAqIDAuNDggKyBpICogMC4yNSkgJSAxO1xuICAgICAgZy5maWxsU3R5bGUoMHgzOGJkZjgsIDAuNzUpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN4IC0gdHJ1bmtUaGljayAqIDAuMTQsIGxlcnAoYmFzZVkgLSA0LCB0cnVua1RvcFksIHRVcCksIDIuOCk7XG5cbiAgICAgIGNvbnN0IHREb3duID0gKHRoaXMuYW5pbVRpbWUgKiAwLjQyICsgaSAqIDAuMjUgKyAwLjEyKSAlIDE7XG4gICAgICBnLmZpbGxTdHlsZSgweDM0ZDM5OSwgMC43OCk7XG4gICAgICBnLmZpbGxDaXJjbGUoY3ggKyB0cnVua1RoaWNrICogMC4xNCwgbGVycCh0cnVua1RvcFksIGJhc2VZIC0gNCwgdERvd24pLCAyLjgpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIHJhc3RlciBsZWFmIGNsdXN0ZXJzIG9uIHVubG9ja2VkIGJyYW5jaGVzXG4gICAgY29uc3QgbGVhZkJhc2VTY2FsZSA9IGxlcnAoMC4yMCwgMC40NCwgTWF0aC5wb3cod29vZE5vcm0sIDAuNjUpKSAqICh0aGlzLnZpZXdXIDwgNjQwID8gMC43OCA6IDEpO1xuICAgIGNvbnN0IHZpdGFsaXR5VGludCA9IHRoaXMuc2ltLnRyZWVWaXRhbGl0eVBjdCA8IDQ1ID8gMHhkNGMzNzcgOiAweGZmZmZmZjtcblxuICAgIGZvciAoY29uc3Qgc3ByIG9mIHRoaXMubGVhZlNwcml0ZXMpIHtcbiAgICAgIGNvbnN0IGJyYW5jaElkID0gc3ByLmdldERhdGEoJ2JyYW5jaElkJykgYXMgbnVtYmVyO1xuICAgICAgY29uc3QgcG9zID0gbm9kZVBvc2l0aW9ucy5nZXQoYnJhbmNoSWQpO1xuICAgICAgaWYgKHBvcykge1xuICAgICAgICBjb25zdCBydXN0bGUgPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMi4xICsgYnJhbmNoSWQpICogMC4wNTtcbiAgICAgICAgc3ByLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHNwci5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgICBzcHIuc2V0U2NhbGUobGVhZkJhc2VTY2FsZSAqICgwLjkgKyAoYnJhbmNoSWQgJSAzKSAqIDAuMSkpO1xuICAgICAgICBzcHIuc2V0Um90YXRpb24ocnVzdGxlKTtcbiAgICAgICAgaWYgKHZpdGFsaXR5VGludCAhPT0gMHhmZmZmZmYpIHtcbiAgICAgICAgICBzcHIuc2V0VGludCh2aXRhbGl0eVRpbnQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNwci5jbGVhclRpbnQoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3ByLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ28yQW5kTGVhdmVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBNYWludGFpbiB0YXJnZXQgQ08yIHBhcnRpY2xlIGNvdW50IHByb3BvcnRpb25hbCB0byBjYW5vcHkgaW50YWtlXG4gICAgY29uc3QgZGVzaXJlZENvdW50ID0gTWF0aC5taW4oNTQsIE1hdGguZmxvb3IoMTQgKyB0aGlzLnNpbS5jbzJJbnRha2VSYXRlICogMy4yKSk7XG4gICAgd2hpbGUgKHRoaXMuY28yUGFydGljbGVzLmxlbmd0aCA8IGRlc2lyZWRDb3VudCkge1xuICAgICAgdGhpcy5jbzJQYXJ0aWNsZXMucHVzaCh0aGlzLmNyZWF0ZUNvMlBhcnRpY2xlKDApKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY28yUGFydGljbGVzLmxlbmd0aCA+IDcyKSB7XG4gICAgICB0aGlzLmNvMlBhcnRpY2xlcy5zcGxpY2UoMCwgdGhpcy5jbzJQYXJ0aWNsZXMubGVuZ3RoIC0gNzIpO1xuICAgIH1cblxuICAgIC8vIERyYXcgZ2xvd2luZyBjdXJ2ZWQgYXRtb3NwaGVyaWMgQ08yIHN0cmVhbXMgZW50ZXJpbmcgdGhlIGxlYXZlcyFcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY28yUGFydGljbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5jbzJQYXJ0aWNsZXNbaV07XG4gICAgICBwLnByb2dyZXNzICs9IHAuc3BlZWQgKiBkdDtcbiAgICAgIGlmIChwLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5jbzJQYXJ0aWNsZXNbaV0gPSB0aGlzLmNyZWF0ZUNvMlBhcnRpY2xlKDApO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdCA9IHAucHJvZ3Jlc3M7XG4gICAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICAgIGNvbnN0IG1pZFggPSAocC54ICsgcC50YXJnZXRYKSAqIDAuNTtcbiAgICAgIGNvbnN0IG1pZFkgPSAocC55ICsgcC50YXJnZXRZKSAqIDAuNSArIHAuY3VydmVPZmZzZXQ7XG5cbiAgICAgIGNvbnN0IGN1clggPSBpbnYgKiBpbnYgKiBwLnggKyAyICogaW52ICogdCAqIG1pZFggKyB0ICogdCAqIHAudGFyZ2V0WDtcbiAgICAgIGNvbnN0IGN1clkgPSBpbnYgKiBpbnYgKiBwLnkgKyAyICogaW52ICogdCAqIG1pZFkgKyB0ICogdCAqIHAudGFyZ2V0WTtcblxuICAgICAgY29uc3QgcHJldlQgPSBNYXRoLm1heCgwLCB0IC0gMC4wOCk7XG4gICAgICBjb25zdCBwSW52ID0gMSAtIHByZXZUO1xuICAgICAgY29uc3QgcHJldlggPSBwSW52ICogcEludiAqIHAueCArIDIgKiBwSW52ICogcHJldlQgKiBtaWRYICsgcHJldlQgKiBwcmV2VCAqIHAudGFyZ2V0WDtcbiAgICAgIGNvbnN0IHByZXZZID0gcEludiAqIHBJbnYgKiBwLnkgKyAyICogcEludiAqIHByZXZUICogbWlkWSArIHByZXZUICogcHJldlQgKiBwLnRhcmdldFk7XG5cbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogKHAuYnJpZ2h0ID8gMC45NSA6IDAuNzIpO1xuICAgICAgY29uc3QgdHJhaWxDb2wgPSBwLmJyaWdodCA/IDB4NjdlOGY5IDogMHgzNGQzOTk7XG5cbiAgICAgIGcubGluZVN0eWxlKHAuc2l6ZSAqIDAuNjUsIHRyYWlsQ29sLCBhbHBoYSAqIDAuNTUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHByZXZYLCBwcmV2WSk7XG4gICAgICBnLmxpbmVUbyhjdXJYLCBjdXJZKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBTb2Z0IG91dGVyIGdsb3cgKyBicmlnaHQgY29yZVxuICAgICAgZy5maWxsU3R5bGUoMHgzOGJkZjgsIGFscGhhICogMC4zNSk7XG4gICAgICBnLmZpbGxDaXJjbGUoY3VyWCwgY3VyWSwgcC5zaXplICogMi4xKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4YTdmM2QwLCBhbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUoY3VyWCwgY3VyWSwgcC5zaXplKTtcbiAgICB9XG5cbiAgICAvLyBGYWxsaW5nIGF1dHVtbi9ncmVlbiBsZWF2ZXMgZHJpZnRpbmcgZG93biB0byBmZWVkIGVhcnRod29ybXNcbiAgICB0aGlzLmxlYWZTcGF3blRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmxlYWZTcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5mYWxsaW5nTGVhdmVzLmxlbmd0aCA8IDEyKSB7XG4gICAgICB0aGlzLmxlYWZTcGF3blRpbWVyID0gTWF0aC5tYXgoMC43LCAyLjIgLSB0aGlzLnNpbS5jYW5vcHlMZXZlbCAqIDAuMTQpO1xuICAgICAgY29uc3QgdHJlZVNjYWxlID0gdGhpcy5nZXRUcmVlU2NhbGUoKTtcbiAgICAgIHRoaXMuZmFsbGluZ0xlYXZlcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy52aWV3VyAqIDAuNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRyZWVTY2FsZSAqIDAuOTUsXG4gICAgICAgIHk6IHRoaXMuaG9yaXpvblkgLSB0cmVlU2NhbGUgKiAoMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjMpLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjAsXG4gICAgICAgIHZ5OiAxOCArIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgcm90OiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHZSb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIuNCxcbiAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAweGQ5NzcwNiA6IDB4NjVhMzBkLFxuICAgICAgICBzaXplOiA0LjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmFsbGluZ0xlYXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbGYgPSB0aGlzLmZhbGxpbmdMZWF2ZXNbaV07XG4gICAgICBsZi54ICs9IChsZi52eCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjYgKyBpKSAqIDE4KSAqIGR0O1xuICAgICAgbGYueSArPSBsZi52eSAqIGR0O1xuICAgICAgbGYucm90ICs9IGxmLnZSb3QgKiBkdDtcblxuICAgICAgZy5maWxsU3R5bGUobGYuY29sb3IsIDAuODgpO1xuICAgICAgZy5maWxsRWxsaXBzZShsZi54LCBsZi55LCBsZi5zaXplICogMS44LCBsZi5zaXplKTtcblxuICAgICAgaWYgKGxmLnkgPj0gdGhpcy5ob3Jpem9uWSAtIDIpIHtcbiAgICAgICAgdGhpcy5mYWxsaW5nTGVhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldlYXRoZXIoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLndlYXRoZXJHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgZXYgPSB0aGlzLnNpbS5hY3RpdmVFdmVudDtcbiAgICBjb25zdCBpc0FjdGl2ZSA9IGV2Py5waGFzZSA9PT0gJ2FjdGl2ZSc7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBnb2xkZW4gc3VuYmVhbXMgZHVyaW5nIGNhbG0gd2VhdGhlclxuICAgIGlmICghaXNBY3RpdmUgfHwgZXY/LnR5cGUgPT09ICdkcm91Z2h0Jykge1xuICAgICAgY29uc3QgaW50ZW5zaXR5ID0gZXY/LnR5cGUgPT09ICdkcm91Z2h0JyAmJiBpc0FjdGl2ZSA/IDAuMjIgOiAwLjA4O1xuICAgICAgZy5maWxsU3R5bGUoMHhmZWYwOGEsIGludGVuc2l0eSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCByeCA9IHRoaXMudmlld1cgKiAoMC4yMiArIGkgKiAwLjI4KSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAwLjMgKyBpKSAqIDE4O1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhyeCAtIDQwLCAwKTtcbiAgICAgICAgZy5saW5lVG8ocnggKyA0MCwgMCk7XG4gICAgICAgIGcubGluZVRvKHJ4IC0gOTAsIHRoaXMuaG9yaXpvblkpO1xuICAgICAgICBnLmxpbmVUbyhyeCAtIDE4MCwgdGhpcy5ob3Jpem9uWSk7XG4gICAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIWlzQWN0aXZlIHx8ICFldikgcmV0dXJuO1xuXG4gICAgaWYgKGV2LnR5cGUgPT09ICdkcm91Z2h0Jykge1xuICAgICAgLy8gV2FybSBhbWJlciBoZWF0IHNoaW1tZXIgb3ZlciBza3kgYW5kIHVwcGVyIHRvcHNvaWxcbiAgICAgIGcuZmlsbFN0eWxlKDB4Zjk3MzE2LCAwLjE0ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDMpICogMC4wMyk7XG4gICAgICBnLmZpbGxSZWN0KDAsIDAsIHRoaXMudmlld1csIHRoaXMuaG9yaXpvblkgKyAyNik7XG4gICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnYmxpZ2h0Jykge1xuICAgICAgLy8gUHVycGxlLXZpb2xldCBibGlnaHQgc3BvcmVzIGRyaWZ0aW5nIHVuZGVyZ3JvdW5kXG4gICAgICBnLmZpbGxTdHlsZSgweDU4MWM4NywgMC4xOCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjUpICogMC4wNCk7XG4gICAgICBnLmZpbGxSZWN0KDAsIHRoaXMuaG9yaXpvblksIHRoaXMudmlld1csIHRoaXMudmlld0ggLSB0aGlzLmhvcml6b25ZKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZDhiNGZlLCAwLjQ1KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgICBjb25zdCBzeCA9ICgoaSAqIDk3ICsgdGhpcy5hbmltVGltZSAqIDI0KSAlIHRoaXMudmlld1cpO1xuICAgICAgICBjb25zdCBzeSA9IHRoaXMuaG9yaXpvblkgKyAxOCArICgoaSAqIDUzKSAlIE1hdGgubWF4KDQwLCB0aGlzLnZpZXdIIC0gdGhpcy5ob3Jpem9uWSAtIDQwKSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIDMgKyAoaSAlIDMpKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdtb25zb29uJykge1xuICAgICAgLy8gQ29vbCBzdG9ybSB0aW50ICsgZGlhZ29uYWwgbW9uc29vbiByYWluIHN0cmVha3NcbiAgICAgIGcuZmlsbFN0eWxlKDB4MWUzYTVmLCAwLjIyKTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgdGhpcy52aWV3VywgdGhpcy5ob3Jpem9uWSk7XG5cbiAgICAgIHRoaXMucmFpblNmeFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucmFpblNmeFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5yYWluU2Z4VGltZXIgPSAwLjg1O1xuICAgICAgICB0aGlzLnNmeC5wbGF5UmFpbigpO1xuICAgICAgfVxuXG4gICAgICBnLmxpbmVTdHlsZSgxLjgsIDB4YmFlNmZkLCAwLjY1KTtcbiAgICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJhaW5Ecm9wcykge1xuICAgICAgICByLnggLT0gci5zcGVlZCAqIDAuMjIgKiBkdDtcbiAgICAgICAgci55ICs9IHIuc3BlZWQgKiBkdDtcbiAgICAgICAgaWYgKHIueSA+IHRoaXMuaG9yaXpvblkgKyA4KSB7XG4gICAgICAgICAgci55ID0gLTIwO1xuICAgICAgICAgIHIueCA9IE1hdGgucmFuZG9tKCkgKiAodGhpcy52aWV3VyArIDE4MCk7XG4gICAgICAgIH1cbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oci54LCByLnkpO1xuICAgICAgICBnLmxpbmVUbyhyLnggLSByLmxlbiAqIDAuMjIsIHIueSArIHIubGVuKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE11ZGR5IHJ1bm9mZiBzcGxhc2ggYWxvbmcgaG9yaXpvbiBpZiBlcm9zaW9uIGlzIG9jY3VycmluZ1xuICAgICAgaWYgKHRoaXMuc2ltLmVyb3Npb25SYXRlID4gMC4yNSkge1xuICAgICAgICBnLmZpbGxTdHlsZSgweDkyNDAwZSwgMC4zNSk7XG4gICAgICAgIGcuZmlsbFJlY3QoMCwgdGhpcy5ob3Jpem9uWSAtIDQsIHRoaXMudmlld1csIDEwKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNhbGxvdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUlkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnNpbS5jYWxsb3V0cykge1xuICAgICAgYWN0aXZlSWRzLmFkZChjLmlkKTtcbiAgICAgIGxldCB0eHQgPSB0aGlzLmNhbGxvdXRUZXh0cy5nZXQoYy5pZCk7XG4gICAgICBpZiAoIXR4dCkge1xuICAgICAgICB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIDAsIGMudGV4dCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGNvbG9yOiBjLmNvbG9yLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzIzMTUwYicsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAgIC5zZXREZXB0aCgyMCk7XG4gICAgICAgIHRoaXMuY2FsbG91dFRleHRzLnNldChjLmlkLCB0eHQpO1xuICAgICAgfVxuICAgICAgY29uc3QgYWxwaGEgPSBQaGFzZXIuTWF0aC5DbGFtcCgxIC0gYy5hZ2UgLyBjLmxpZmV0aW1lLCAwLCAxKTtcbiAgICAgIHR4dC5zZXRQb3NpdGlvbihjLm54ICogdGhpcy52aWV3VywgYy5ueSAqIHRoaXMudmlld0gpO1xuICAgICAgdHh0LnNldEFscGhhKGFscGhhKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IFtpZCwgdHh0XSBvZiB0aGlzLmNhbGxvdXRUZXh0cy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgdHh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jYWxsb3V0VGV4dHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBFdmVudEVtaXR0ZXIgfSBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEVWRU5UUywgR1JJRF9DT0xTLCBHUklEX1JPV1MsIFNDSUVOQ0VfSU5TSUdIVFMsIFRPT0xTIH0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHtcbiAgQWN0aXZlRXZlbnQsXG4gIEJyYW5jaFNlZ21lbnQsXG4gIEVjb3N5c3RlbVNuYXBzaG90LFxuICBFdmVudFR5cGUsXG4gIEZsb2F0aW5nQ2FsbG91dCxcbiAgUm9vdFNlZ21lbnQsXG4gIFNjaWVuY2VJbnNpZ2h0LFxuICBTY3JlZW5TdGF0ZSxcbiAgU29pbENlbGwsXG4gIFRvb2xJZCxcbiAgV29ybUFnZW50LFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICB0b29sQXBwbGllZDogKHRvb2w6IFRvb2xJZCwgbmV3TGV2ZWw6IG51bWJlcikgPT4gdm9pZDtcbiAgZXZlbnRXYXJuaW5nOiAodHlwZTogRXZlbnRUeXBlKSA9PiB2b2lkO1xuICBldmVudFN0YXJ0ZWQ6ICh0eXBlOiBFdmVudFR5cGUpID0+IHZvaWQ7XG4gIGV2ZW50RW5kZWQ6ICh0eXBlOiBFdmVudFR5cGUpID0+IHZvaWQ7XG4gIGluc2lnaHRVbmxvY2tlZDogKGluc2lnaHQ6IFNjaWVuY2VJbnNpZ2h0KSA9PiB2b2lkO1xuICBtaWxlc3RvbmU6IChsYWJlbDogc3RyaW5nKSA9PiB2b2lkO1xuICB2aWN0b3J5OiAoc25hcHNob3Q6IEVjb3N5c3RlbVNuYXBzaG90KSA9PiB2b2lkO1xuICBnYW1lb3ZlcjogKHNuYXBzaG90OiBFY29zeXN0ZW1TbmFwc2hvdCkgPT4gdm9pZDtcbiAgY28yVGFwOiAobng6IG51bWJlciwgbnk6IG51bWJlcikgPT4gdm9pZDtcbiAgc29pbFRhcDogKG54OiBudW1iZXIsIG55OiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIHYgPCBtaW4gPyBtaW4gOiB2ID4gbWF4ID8gbWF4IDogdjtcbn1cblxuZnVuY3Rpb24gc2VlZGVkUmFuZChzZWVkOiBudW1iZXIpOiAoKSA9PiBudW1iZXIge1xuICBsZXQgcyA9IHNlZWQgPj4+IDA7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgcyA9IChzICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiBzIC8gNDI5NDk2NzI5NjtcbiAgfTtcbn1cblxuZXhwb3J0IGNsYXNzIEVjb3N5c3RlbVNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHVibGljIHNhbmRib3hNb2RlID0gZmFsc2U7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgZWxhcHNlZFNlYyA9IDA7XG4gIHB1YmxpYyBiaW9FbmVyZ3kgPSAzNjtcbiAgcHVibGljIHdvb2RNYXNzS2cgPSAxNDtcbiAgcHVibGljIHNvaWxDYXJib25QY3QgPSAwLjY1OyAvLyBzdGFydHMgZGVncmFkZWQgfjAuNiUsIHRocml2aW5nID49IDYuMCVcbiAgcHVibGljIHRvcHNvaWxEZXB0aENtID0gMTEuMDsgLy8gc3RhcnRzIHRoaW4gMTFjbSwgdGhyaXZpbmcgPj0gMzZjbSwgbG9zcyA8PSAwXG4gIHB1YmxpYyBzb2lsSGVhbHRoUGN0ID0gMTI7XG4gIHB1YmxpYyBwZWFrU29pbEhlYWx0aFBjdCA9IDEyO1xuICBwdWJsaWMgdHJlZVZpdGFsaXR5UGN0ID0gNzg7XG5cbiAgcHVibGljIG1vaXN0dXJlUGN0ID0gNDI7XG4gIHB1YmxpYyBhZXJhdGlvblBjdCA9IDIwO1xuICBwdWJsaWMgbWljcm9iZVBjdCA9IDE4O1xuXG4gIHB1YmxpYyBjYW5vcHlMZXZlbCA9IDE7XG4gIHB1YmxpYyByb290TGV2ZWwgPSAxO1xuICBwdWJsaWMgd29ybUNvdW50ID0gMTtcbiAgcHVibGljIG1pY3JvYmVMZXZlbCA9IDE7XG4gIHB1YmxpYyBtdWxjaExldmVsID0gMDtcblxuICBwdWJsaWMgY28ySW50YWtlUmF0ZSA9IDA7XG4gIHB1YmxpYyBlcm9zaW9uUmF0ZSA9IDA7XG4gIHB1YmxpYyBnYW1lb3ZlclJlYXNvbiA9ICcnO1xuXG4gIHB1YmxpYyBhY3RpdmVFdmVudDogQWN0aXZlRXZlbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBuZXh0RXZlbnRDb29sZG93biA9IDIwO1xuICBwcml2YXRlIGV2ZW50Q3ljbGVJbmRleCA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgZXZlbnRPcmRlcjogRXZlbnRUeXBlW10gPSBbJ2Ryb3VnaHQnLCAnbW9uc29vbicsICdibGlnaHQnXTtcblxuICBwdWJsaWMgc29pbEdyaWQ6IFNvaWxDZWxsW10gPSBbXTtcbiAgcHVibGljIGJyYW5jaGVzOiBCcmFuY2hTZWdtZW50W10gPSBbXTtcbiAgcHVibGljIHJvb3RzOiBSb290U2VnbWVudFtdID0gW107XG4gIHB1YmxpYyB3b3JtczogV29ybUFnZW50W10gPSBbXTtcbiAgcHVibGljIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuXG4gIHByaXZhdGUgbmV4dENhbGxvdXRJZCA9IDE7XG4gIHByaXZhdGUgbmV4dFdvcm1JZCA9IDE7XG4gIHByaXZhdGUgdW5sb2NrZWRJbnNpZ2h0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHVubG9ja2VkTWlsZXN0b25lcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5idWlsZFNrZWxldG9ucygpO1xuICAgIHRoaXMucmVzZXQoJ3RpdGxlJyk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXQodGFyZ2V0U2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gdGFyZ2V0U2NyZWVuO1xuICAgIHRoaXMuc2FuZGJveE1vZGUgPSBmYWxzZTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG5cbiAgICB0aGlzLmJpb0VuZXJneSA9IDM2O1xuICAgIHRoaXMud29vZE1hc3NLZyA9IDE0O1xuICAgIHRoaXMuc29pbENhcmJvblBjdCA9IDAuNjU7XG4gICAgdGhpcy50b3Bzb2lsRGVwdGhDbSA9IDExLjA7XG4gICAgdGhpcy50cmVlVml0YWxpdHlQY3QgPSA4MjtcbiAgICB0aGlzLm1vaXN0dXJlUGN0ID0gNDU7XG4gICAgdGhpcy5hZXJhdGlvblBjdCA9IDIyO1xuICAgIHRoaXMubWljcm9iZVBjdCA9IDE4O1xuXG4gICAgdGhpcy5jYW5vcHlMZXZlbCA9IDE7XG4gICAgdGhpcy5yb290TGV2ZWwgPSAxO1xuICAgIHRoaXMud29ybUNvdW50ID0gMTtcbiAgICB0aGlzLm1pY3JvYmVMZXZlbCA9IDE7XG4gICAgdGhpcy5tdWxjaExldmVsID0gMDtcblxuICAgIHRoaXMuY28ySW50YWtlUmF0ZSA9IDEuNjtcbiAgICB0aGlzLmVyb3Npb25SYXRlID0gMDtcbiAgICB0aGlzLmdhbWVvdmVyUmVhc29uID0gJyc7XG4gICAgdGhpcy5hY3RpdmVFdmVudCA9IG51bGw7XG4gICAgdGhpcy5uZXh0RXZlbnRDb29sZG93biA9IDIyO1xuICAgIHRoaXMuZXZlbnRDeWNsZUluZGV4ID0gMDtcblxuICAgIHRoaXMuY2FsbG91dHMgPSBbXTtcbiAgICB0aGlzLnVubG9ja2VkSW5zaWdodHMuY2xlYXIoKTtcbiAgICB0aGlzLnVubG9ja2VkTWlsZXN0b25lcy5jbGVhcigpO1xuXG4gICAgdGhpcy5pbml0U29pbEdyaWQoKTtcbiAgICB0aGlzLndvcm1zID0gW107XG4gICAgdGhpcy5zcGF3bldvcm0oKTtcbiAgICB0aGlzLnJlY29tcHV0ZVNvaWxIZWFsdGgoKTtcbiAgICB0aGlzLnBlYWtTb2lsSGVhbHRoUGN0ID0gdGhpcy5zb2lsSGVhbHRoUGN0O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMucmVzZXQoJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnVubG9ja0luc2lnaHQoJ2Fpcl9hbmRfd2F0ZXInKTtcbiAgfVxuXG4gIHB1YmxpYyBlbnRlclNhbmRib3goKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuc2FuZGJveE1vZGUgPSB0cnVlO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmFkZENhbGxvdXQoMC41LCAwLjM4LCAnU2FuZGJveCBNb2RlIEFjdGl2ZSEnLCAnIzM0ZDM5OScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdFNvaWxHcmlkKCk6IHZvaWQge1xuICAgIHRoaXMuc29pbEdyaWQgPSBbXTtcbiAgICBjb25zdCByYW5kID0gc2VlZGVkUmFuZCg3NzUxKTtcbiAgICBmb3IgKGxldCByb3cgPSAwOyByb3cgPCBHUklEX1JPV1M7IHJvdysrKSB7XG4gICAgICBmb3IgKGxldCBjb2wgPSAwOyBjb2wgPCBHUklEX0NPTFM7IGNvbCsrKSB7XG4gICAgICAgIGNvbnN0IHN0cmF0dW06IFNvaWxDZWxsWydzdHJhdHVtJ10gPVxuICAgICAgICAgIHJvdyA8IDMgPyAndG9wc29pbCcgOiByb3cgPCA4ID8gJ3N1YnNvaWwnIDogJ2JlZHJvY2snO1xuICAgICAgICBjb25zdCBkaXN0RnJvbUNlbnRlciA9IE1hdGguYWJzKChjb2wgKyAwLjUpIC8gR1JJRF9DT0xTIC0gMC41KTtcbiAgICAgICAgY29uc3QgY2VudGVyQm9vc3QgPSBNYXRoLm1heCgwLCAxIC0gZGlzdEZyb21DZW50ZXIgKiAzLjIpICogMC4xNDtcbiAgICAgICAgdGhpcy5zb2lsR3JpZC5wdXNoKHtcbiAgICAgICAgICBjb2wsXG4gICAgICAgICAgcm93LFxuICAgICAgICAgIGNhcmJvbjogY2xhbXAoKHN0cmF0dW0gPT09ICd0b3Bzb2lsJyA/IDAuMTIgOiAwLjA0KSArIGNlbnRlckJvb3N0ICsgcmFuZCgpICogMC4wNCwgMCwgMSksXG4gICAgICAgICAgYWVyYXRpb246IGNsYW1wKChzdHJhdHVtID09PSAndG9wc29pbCcgPyAwLjE2IDogMC4wNykgKyBjZW50ZXJCb29zdCAqIDAuOCArIHJhbmQoKSAqIDAuMDQsIDAsIDEpLFxuICAgICAgICAgIG1vaXN0dXJlOiBjbGFtcCgoc3RyYXR1bSA9PT0gJ2JlZHJvY2snID8gMC43MiA6IDAuMzQpICsgcmFuZCgpICogMC4wNiwgMCwgMSksXG4gICAgICAgICAgbWljcm9iZXM6IGNsYW1wKChzdHJhdHVtID09PSAndG9wc29pbCcgPyAwLjE0IDogMC4wNSkgKyBjZW50ZXJCb29zdCArIHJhbmQoKSAqIDAuMDMsIDAsIDEpLFxuICAgICAgICAgIHN0cmF0dW0sXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTa2VsZXRvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgcmFuZCA9IHNlZWRlZFJhbmQoMjAyNik7XG4gICAgdGhpcy5icmFuY2hlcyA9IFtdO1xuICAgIGxldCBiSWQgPSAxO1xuXG4gICAgLy8gVHJ1bmsgYmFzZSBzZWdtZW50cyAodmVydGljYWwgdXB3YXJkIGluIHRyZWUgc3BhY2U6IHk9MCBpcyBncm91bmQsIG5lZ2F0aXZlIHkgaXMgdXApXG4gICAgY29uc3QgdHJ1bmsxOiBCcmFuY2hTZWdtZW50ID0ge1xuICAgICAgaWQ6IGJJZCsrLFxuICAgICAgcGFyZW50SWQ6IG51bGwsXG4gICAgICB4MTogMCxcbiAgICAgIHkxOiAwLFxuICAgICAgeDI6IDAsXG4gICAgICB5MjogLTAuMzQsXG4gICAgICBkZXB0aDogMCxcbiAgICAgIHRoaWNrbmVzc0ZhY3RvcjogMS4wLFxuICAgICAgdW5sb2NrU3RhZ2U6IDAsXG4gICAgICBoYXNMZWFmQ2x1c3RlcjogZmFsc2UsXG4gICAgICBzd2F5UGhhc2U6IDAsXG4gICAgfTtcbiAgICBjb25zdCB0cnVuazI6IEJyYW5jaFNlZ21lbnQgPSB7XG4gICAgICBpZDogYklkKyssXG4gICAgICBwYXJlbnRJZDogdHJ1bmsxLmlkLFxuICAgICAgeDE6IDAsXG4gICAgICB5MTogLTAuMzQsXG4gICAgICB4MjogMC4wMSxcbiAgICAgIHkyOiAtMC42NCxcbiAgICAgIGRlcHRoOiAwLFxuICAgICAgdGhpY2tuZXNzRmFjdG9yOiAwLjc4LFxuICAgICAgdW5sb2NrU3RhZ2U6IDAsXG4gICAgICBoYXNMZWFmQ2x1c3RlcjogdHJ1ZSxcbiAgICAgIHN3YXlQaGFzZTogMC41LFxuICAgIH07XG4gICAgdGhpcy5icmFuY2hlcy5wdXNoKHRydW5rMSwgdHJ1bmsyKTtcblxuICAgIGNvbnN0IGdyb3dCcmFuY2ggPSAoXG4gICAgICBwYXJlbnRJZDogbnVtYmVyLFxuICAgICAgeDogbnVtYmVyLFxuICAgICAgeTogbnVtYmVyLFxuICAgICAgYW5nbGU6IG51bWJlcixcbiAgICAgIGxlbjogbnVtYmVyLFxuICAgICAgZGVwdGg6IG51bWJlcixcbiAgICAgIHN0YWdlOiBudW1iZXJcbiAgICApID0+IHtcbiAgICAgIGlmIChkZXB0aCA+IDMpIHJldHVybjtcbiAgICAgIGNvbnN0IHgyID0geCArIE1hdGguY29zKGFuZ2xlKSAqIGxlbjtcbiAgICAgIGNvbnN0IHkyID0geSArIE1hdGguc2luKGFuZ2xlKSAqIGxlbjtcbiAgICAgIGNvbnN0IHNlZzogQnJhbmNoU2VnbWVudCA9IHtcbiAgICAgICAgaWQ6IGJJZCsrLFxuICAgICAgICBwYXJlbnRJZCxcbiAgICAgICAgeDE6IHgsXG4gICAgICAgIHkxOiB5LFxuICAgICAgICB4MixcbiAgICAgICAgeTIsXG4gICAgICAgIGRlcHRoLFxuICAgICAgICB0aGlja25lc3NGYWN0b3I6IE1hdGgucG93KDAuNjUsIGRlcHRoKSxcbiAgICAgICAgdW5sb2NrU3RhZ2U6IHN0YWdlLFxuICAgICAgICBoYXNMZWFmQ2x1c3RlcjogZGVwdGggPj0gMiB8fCBzdGFnZSA8PSAyLFxuICAgICAgICBzd2F5UGhhc2U6IHJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfTtcbiAgICAgIHRoaXMuYnJhbmNoZXMucHVzaChzZWcpO1xuXG4gICAgICBpZiAoZGVwdGggPCAzKSB7XG4gICAgICAgIGNvbnN0IHNwcmVhZCA9IDAuNDIgKyByYW5kKCkgKiAwLjI7XG4gICAgICAgIGNvbnN0IGNoaWxkTGVuID0gbGVuICogKDAuNzIgKyByYW5kKCkgKiAwLjEyKTtcbiAgICAgICAgZ3Jvd0JyYW5jaChzZWcuaWQsIHgyLCB5MiwgYW5nbGUgLSBzcHJlYWQsIGNoaWxkTGVuLCBkZXB0aCArIDEsIE1hdGgubWluKDEwLCBzdGFnZSArIDEpKTtcbiAgICAgICAgZ3Jvd0JyYW5jaChzZWcuaWQsIHgyLCB5MiwgYW5nbGUgKyBzcHJlYWQsIGNoaWxkTGVuLCBkZXB0aCArIDEsIE1hdGgubWluKDEwLCBzdGFnZSArIDIpKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gTWFpbiBwcmltYXJ5IGJvdWdocyByYWRpYXRpbmcgZnJvbSB1cHBlciB0cnVua1xuICAgIGdyb3dCcmFuY2godHJ1bmsyLmlkLCAwLCAtMC41OCwgLU1hdGguUEkgLyAyIC0gMC42NSwgMC4zNCwgMSwgMSk7XG4gICAgZ3Jvd0JyYW5jaCh0cnVuazIuaWQsIDAsIC0wLjU4LCAtTWF0aC5QSSAvIDIgKyAwLjYyLCAwLjM0LCAxLCAxKTtcbiAgICBncm93QnJhbmNoKHRydW5rMi5pZCwgMC4wMSwgLTAuNjQsIC1NYXRoLlBJIC8gMiAtIDAuMTUsIDAuMzYsIDEsIDIpO1xuICAgIGdyb3dCcmFuY2godHJ1bmsyLmlkLCAwLjAxLCAtMC42NCwgLU1hdGguUEkgLyAyICsgMC4yMiwgMC4zNSwgMSwgMik7XG4gICAgZ3Jvd0JyYW5jaCh0cnVuazEuaWQsIC0wLjAxLCAtMC40NCwgLU1hdGguUEkgLyAyIC0gMC45MiwgMC4zMCwgMSwgMyk7XG4gICAgZ3Jvd0JyYW5jaCh0cnVuazEuaWQsIDAuMDEsIC0wLjQ2LCAtTWF0aC5QSSAvIDIgKyAwLjkwLCAwLjMwLCAxLCAzKTtcbiAgICBncm93QnJhbmNoKHRydW5rMi5pZCwgMCwgLTAuNjIsIC1NYXRoLlBJIC8gMiAtIDAuNDIsIDAuMzgsIDEsIDUpO1xuICAgIGdyb3dCcmFuY2godHJ1bmsyLmlkLCAwLCAtMC42MiwgLU1hdGguUEkgLyAyICsgMC40NSwgMC4zOCwgMSwgNSk7XG5cbiAgICAvLyBVbmRlcmdyb3VuZCByb290IHNrZWxldG9uICh5PTAgaXMgZ3JvdW5kIHN1cmZhY2UsIHBvc2l0aXZlIHkgaXMgZGVlcGVyIGludG8gc29pbClcbiAgICB0aGlzLnJvb3RzID0gW107XG4gICAgbGV0IHJJZCA9IDE7XG4gICAgY29uc3QgZ3Jvd1Jvb3QgPSAoXG4gICAgICBwYXJlbnRJZDogbnVtYmVyIHwgbnVsbCxcbiAgICAgIHg6IG51bWJlcixcbiAgICAgIHk6IG51bWJlcixcbiAgICAgIGFuZ2xlOiBudW1iZXIsXG4gICAgICBsZW46IG51bWJlcixcbiAgICAgIGRlcHRoOiBudW1iZXIsXG4gICAgICBzdGFnZTogbnVtYmVyXG4gICAgKSA9PiB7XG4gICAgICBpZiAoZGVwdGggPiAzKSByZXR1cm47XG4gICAgICBjb25zdCB4MiA9IGNsYW1wKHggKyBNYXRoLmNvcyhhbmdsZSkgKiBsZW4sIC0wLjg4LCAwLjg4KTtcbiAgICAgIGNvbnN0IHkyID0gY2xhbXAoeSArIE1hdGguc2luKGFuZ2xlKSAqIGxlbiwgMC4wNSwgMC44OCk7XG4gICAgICBjb25zdCBzZWc6IFJvb3RTZWdtZW50ID0ge1xuICAgICAgICBpZDogcklkKyssXG4gICAgICAgIHBhcmVudElkLFxuICAgICAgICB4MTogeCxcbiAgICAgICAgeTE6IHksXG4gICAgICAgIHgyLFxuICAgICAgICB5MixcbiAgICAgICAgZGVwdGgsXG4gICAgICAgIHRoaWNrbmVzc0ZhY3RvcjogTWF0aC5wb3coMC42NiwgZGVwdGgpLFxuICAgICAgICB1bmxvY2tTdGFnZTogc3RhZ2UsXG4gICAgICAgIGV4dWRhdGVQaGFzZTogcmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9O1xuICAgICAgdGhpcy5yb290cy5wdXNoKHNlZyk7XG4gICAgICBpZiAoZGVwdGggPCAzKSB7XG4gICAgICAgIGNvbnN0IHNwcmVhZCA9IDAuMzggKyByYW5kKCkgKiAwLjIyO1xuICAgICAgICBjb25zdCBjaGlsZExlbiA9IGxlbiAqICgwLjc2ICsgcmFuZCgpICogMC4xMik7XG4gICAgICAgIGdyb3dSb290KHNlZy5pZCwgeDIsIHkyLCBhbmdsZSAtIHNwcmVhZCwgY2hpbGRMZW4sIGRlcHRoICsgMSwgTWF0aC5taW4oMTAsIHN0YWdlICsgMSkpO1xuICAgICAgICBncm93Um9vdChzZWcuaWQsIHgyLCB5MiwgYW5nbGUgKyBzcHJlYWQsIGNoaWxkTGVuLCBkZXB0aCArIDEsIE1hdGgubWluKDEwLCBzdGFnZSArIDIpKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gVGFwcm9vdCArIGxhdGVyYWwgZmVlZGVyIHJvb3RzXG4gICAgZ3Jvd1Jvb3QobnVsbCwgMCwgMC4wMSwgTWF0aC5QSSAvIDIgKyAwLjA0LCAwLjIyLCAwLCAwKTtcbiAgICBncm93Um9vdChudWxsLCAtMC4wMiwgMC4wMiwgTWF0aC5QSSAvIDIgKyAwLjcyLCAwLjI0LCAwLCAwKTtcbiAgICBncm93Um9vdChudWxsLCAwLjAyLCAwLjAyLCBNYXRoLlBJIC8gMiAtIDAuNzIsIDAuMjQsIDAsIDApO1xuICAgIGdyb3dSb290KG51bGwsIC0wLjAzLCAwLjAzLCBNYXRoLlBJIC8gMiArIDEuMDgsIDAuMjgsIDAsIDIpO1xuICAgIGdyb3dSb290KG51bGwsIDAuMDMsIDAuMDMsIE1hdGguUEkgLyAyIC0gMS4wOCwgMC4yOCwgMCwgMik7XG4gICAgZ3Jvd1Jvb3QobnVsbCwgMCwgMC4wNCwgTWF0aC5QSSAvIDIgLSAwLjI4LCAwLjI2LCAwLCA0KTtcbiAgICBncm93Um9vdChudWxsLCAwLCAwLjA0LCBNYXRoLlBJIC8gMiArIDAuMzAsIDAuMjYsIDAsIDQpO1xuICB9XG5cbiAgcHVibGljIGdldFRvb2xMZXZlbCh0b29sOiBUb29sSWQpOiBudW1iZXIge1xuICAgIHN3aXRjaCAodG9vbCkge1xuICAgICAgY2FzZSAnY2Fub3B5JzogcmV0dXJuIHRoaXMuY2Fub3B5TGV2ZWw7XG4gICAgICBjYXNlICdyb290cyc6IHJldHVybiB0aGlzLnJvb3RMZXZlbDtcbiAgICAgIGNhc2UgJ3dvcm1zJzogcmV0dXJuIHRoaXMud29ybUNvdW50O1xuICAgICAgY2FzZSAnbWljcm9iZXMnOiByZXR1cm4gdGhpcy5taWNyb2JlTGV2ZWw7XG4gICAgICBjYXNlICdtdWxjaCc6IHJldHVybiB0aGlzLm11bGNoTGV2ZWw7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFRvb2xDb3N0KHRvb2w6IFRvb2xJZCk6IG51bWJlciB7XG4gICAgY29uc3QgY2ZnID0gVE9PTFNbdG9vbF07XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRUb29sTGV2ZWwodG9vbCk7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoY2ZnLmJhc2VDb3N0ICsgbHZsICogY2ZnLmNvc3RTdGVwKTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5BZmZvcmQodG9vbDogVG9vbElkKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY2ZnID0gVE9PTFNbdG9vbF07XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRUb29sTGV2ZWwodG9vbCk7XG4gICAgaWYgKGx2bCA+PSBjZmcubWF4TGV2ZWwgJiYgdG9vbCAhPT0gJ211bGNoJyAmJiB0b29sICE9PSAnbWljcm9iZXMnKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmJpb0VuZXJneSA+PSB0aGlzLmdldFRvb2xDb3N0KHRvb2wpO1xuICB9XG5cbiAgcHVibGljIGFwcGx5VG9vbCh0b29sOiBUb29sSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNmZyA9IFRPT0xTW3Rvb2xdO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0VG9vbExldmVsKHRvb2wpO1xuICAgIGNvbnN0IGlzUmVwZWF0YWJsZUNvbnN1bWFibGUgPSB0b29sID09PSAnbXVsY2gnIHx8IHRvb2wgPT09ICdtaWNyb2Jlcyc7XG4gICAgaWYgKGx2bCA+PSBjZmcubWF4TGV2ZWwgJiYgIWlzUmVwZWF0YWJsZUNvbnN1bWFibGUpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGNvc3QgPSB0aGlzLmdldFRvb2xDb3N0KHRvb2wpO1xuICAgIGlmICh0aGlzLmJpb0VuZXJneSA8IGNvc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuYmlvRW5lcmd5IC09IGNvc3Q7XG5cbiAgICBzd2l0Y2ggKHRvb2wpIHtcbiAgICAgIGNhc2UgJ2Nhbm9weSc6XG4gICAgICAgIHRoaXMuY2Fub3B5TGV2ZWwgPSBNYXRoLm1pbihjZmcubWF4TGV2ZWwsIHRoaXMuY2Fub3B5TGV2ZWwgKyAxKTtcbiAgICAgICAgdGhpcy53b29kTWFzc0tnICs9IDE0ICsgdGhpcy5jYW5vcHlMZXZlbCAqIDQ7XG4gICAgICAgIHRoaXMudHJlZVZpdGFsaXR5UGN0ID0gY2xhbXAodGhpcy50cmVlVml0YWxpdHlQY3QgKyA2LCAwLCAxMDApO1xuICAgICAgICB0aGlzLmFkZENhbGxvdXQoMC41LCAwLjI2LCBgK0Nhbm9weSBMdi4ke3RoaXMuY2Fub3B5TGV2ZWx9IChNb3JlIENPXHUyMDgyISlgLCAnIzM0ZDM5OScpO1xuICAgICAgICBicmVhaztcblxuICAgICAgY2FzZSAncm9vdHMnOlxuICAgICAgICB0aGlzLnJvb3RMZXZlbCA9IE1hdGgubWluKGNmZy5tYXhMZXZlbCwgdGhpcy5yb290TGV2ZWwgKyAxKTtcbiAgICAgICAgdGhpcy5hZXJhdGlvblBjdCA9IGNsYW1wKHRoaXMuYWVyYXRpb25QY3QgKyA2LCAwLCAxMDApO1xuICAgICAgICB0aGlzLm1vaXN0dXJlUGN0ID0gY2xhbXAodGhpcy5tb2lzdHVyZVBjdCArIDUsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuZW5yaWNoU29pbFJlZ2lvbigwLjUsIDAuMzUsIDAuMjgsIDAuMDgsIDAuMTQsIDAuMDgsIDAuMTApO1xuICAgICAgICB0aGlzLmFkZENhbGxvdXQoMC41LCAwLjYyLCBgK1Jvb3RzIEx2LiR7dGhpcy5yb290TGV2ZWx9IChEZWVwIEFuY2hvcilgLCAnI2Y1OWUwYicpO1xuICAgICAgICBpZiAodGhpcy5yb290TGV2ZWwgPj0gMikgdGhpcy51bmxvY2tJbnNpZ2h0KCdyb290X2V4dWRhdGVzJyk7XG4gICAgICAgIGJyZWFrO1xuXG4gICAgICBjYXNlICd3b3Jtcyc6XG4gICAgICAgIHRoaXMud29ybUNvdW50ID0gTWF0aC5taW4oY2ZnLm1heExldmVsLCB0aGlzLndvcm1Db3VudCArIDEpO1xuICAgICAgICB0aGlzLnNwYXduV29ybSgpO1xuICAgICAgICB0aGlzLmFlcmF0aW9uUGN0ID0gY2xhbXAodGhpcy5hZXJhdGlvblBjdCArIDksIDAsIDEwMCk7XG4gICAgICAgIHRoaXMudG9wc29pbERlcHRoQ20gPSBjbGFtcCh0aGlzLnRvcHNvaWxEZXB0aENtICsgMS44LCAwLCA1Mik7XG4gICAgICAgIHRoaXMuZW5yaWNoU29pbFJlZ2lvbigwLjUsIDAuMjIsIDAuMzUsIDAuMDgsIDAuMTgsIDAuMDQsIDAuMDgpO1xuICAgICAgICB0aGlzLmFkZENhbGxvdXQoMC40NSwgMC41NiwgYCtFYXJ0aHdvcm0hIChBZXJhdGluZyBTb2lsKWAsICcjZmI5MjNjJyk7XG4gICAgICAgIGlmICh0aGlzLndvcm1Db3VudCA+PSAyKSB0aGlzLnVubG9ja0luc2lnaHQoJ3dvcm1fc3BvbmdlJyk7XG4gICAgICAgIGJyZWFrO1xuXG4gICAgICBjYXNlICdtaWNyb2Jlcyc6XG4gICAgICAgIHRoaXMubWljcm9iZUxldmVsID0gTWF0aC5taW4oY2ZnLm1heExldmVsLCB0aGlzLm1pY3JvYmVMZXZlbCArIDEpO1xuICAgICAgICB0aGlzLm1pY3JvYmVQY3QgPSBjbGFtcCh0aGlzLm1pY3JvYmVQY3QgKyAxOCwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5zb2lsQ2FyYm9uUGN0ID0gY2xhbXAodGhpcy5zb2lsQ2FyYm9uUGN0ICsgMC4zMiwgMCwgOS41KTtcbiAgICAgICAgdGhpcy5lbnJpY2hTb2lsUmVnaW9uKDAuNSwgMC4zMiwgMC4zOCwgMC4xNCwgMC4wNSwgMC4wNCwgMC4yMik7XG4gICAgICAgIHRoaXMuYWRkQ2FsbG91dCgwLjU0LCAwLjY2LCBgK015Y29ycmhpemFsIE1pY3JvYmVzIWAsICcjZmJiZjI0Jyk7XG4gICAgICAgIGlmICh0aGlzLm1pY3JvYmVMZXZlbCA+PSAyKSB0aGlzLnVubG9ja0luc2lnaHQoJ2RhcmtfaHVtdXMnKTtcbiAgICAgICAgYnJlYWs7XG5cbiAgICAgIGNhc2UgJ211bGNoJzpcbiAgICAgICAgdGhpcy5tdWxjaExldmVsID0gTWF0aC5taW4oY2ZnLm1heExldmVsLCB0aGlzLm11bGNoTGV2ZWwgKyAxKTtcbiAgICAgICAgdGhpcy5tb2lzdHVyZVBjdCA9IGNsYW1wKHRoaXMubW9pc3R1cmVQY3QgKyAyMiwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy50b3Bzb2lsRGVwdGhDbSA9IGNsYW1wKHRoaXMudG9wc29pbERlcHRoQ20gKyAxLjQsIDAsIDUyKTtcbiAgICAgICAgdGhpcy50cmVlVml0YWxpdHlQY3QgPSBjbGFtcCh0aGlzLnRyZWVWaXRhbGl0eVBjdCArIDUsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuZW5yaWNoU29pbFJlZ2lvbigwLjUsIDAuMTAsIDAuNDUsIDAuMTAsIDAuMDYsIDAuMjIsIDAuMDgpO1xuICAgICAgICB0aGlzLmFkZENhbGxvdXQoMC41LCAwLjQ3LCBgK1dhdGVyICYgTGVhZiBNdWxjaCFgLCAnIzM4YmRmOCcpO1xuICAgICAgICBpZiAodGhpcy5tdWxjaExldmVsID49IDIpIHRoaXMudW5sb2NrSW5zaWdodCgnbW9uc29vbl9zaGllbGQnKTtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVTb2lsSGVhbHRoKCk7XG4gICAgdGhpcy5lbWl0KCd0b29sQXBwbGllZCcsIHRvb2wsIHRoaXMuZ2V0VG9vbExldmVsKHRvb2wpKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0YXBTa3kobng6IG51bWJlciwgbnk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZ2FpbiA9IDIuNCArIHRoaXMuY2Fub3B5TGV2ZWwgKiAwLjQ1O1xuICAgIHRoaXMuYmlvRW5lcmd5ICs9IGdhaW47XG4gICAgdGhpcy53b29kTWFzc0tnICs9IDEuNiArIHRoaXMuY2Fub3B5TGV2ZWwgKiAwLjM1O1xuICAgIHRoaXMuYWRkQ2FsbG91dChueCwgbnksIGArJHtnYWluLnRvRml4ZWQoMCl9XHUyNjAwXHVGRTBGIENPXHUyMDgyYCwgJyMzOGJkZjgnKTtcbiAgICB0aGlzLmVtaXQoJ2NvMlRhcCcsIG54LCBueSk7XG4gIH1cblxuICBwdWJsaWMgdGFwU29pbChueDogbnVtYmVyLCBueVNvaWw6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZ2FpbiA9IDEuOCArIHRoaXMud29ybUNvdW50ICogMC4yNTtcbiAgICB0aGlzLmJpb0VuZXJneSArPSBnYWluO1xuICAgIHRoaXMuYWVyYXRpb25QY3QgPSBjbGFtcCh0aGlzLmFlcmF0aW9uUGN0ICsgMS40LCAwLCAxMDApO1xuICAgIHRoaXMubWljcm9iZVBjdCA9IGNsYW1wKHRoaXMubWljcm9iZVBjdCArIDEuMiwgMCwgMTAwKTtcbiAgICB0aGlzLmVucmljaFNvaWxSZWdpb24obngsIG55U29pbCwgMC4xNCwgMC4wNSwgMC4wOSwgMC4wNCwgMC4wNyk7XG4gICAgdGhpcy5hZGRDYWxsb3V0KG54LCAwLjQ4ICsgbnlTb2lsICogMC40NiwgYCtBZXJhdGVgLCAnI2ZiYmYyNCcpO1xuICAgIHRoaXMuZW1pdCgnc29pbFRhcCcsIG54LCBueVNvaWwpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJFdmVudCh0eXBlOiBFdmVudFR5cGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGNmZyA9IEVWRU5UU1t0eXBlXTtcbiAgICB0aGlzLmFjdGl2ZUV2ZW50ID0ge1xuICAgICAgdHlwZSxcbiAgICAgIHBoYXNlOiAnd2FybmluZycsXG4gICAgICByZW1haW5pbmdTZWM6IDQuNSxcbiAgICAgIHRvdGFsU2VjOiA0LjUsXG4gICAgfTtcbiAgICB0aGlzLm5leHRFdmVudENvb2xkb3duID0gMjggKyBjZmcuZHVyYXRpb25TZWM7XG4gICAgdGhpcy5lbWl0KCdldmVudFdhcm5pbmcnLCB0eXBlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Xb3JtKCk6IHZvaWQge1xuICAgIGNvbnN0IGlkID0gdGhpcy5uZXh0V29ybUlkKys7XG4gICAgY29uc3QgZmFjaW5nOiAxIHwgLTEgPSBpZCAlIDIgPT09IDAgPyAxIDogLTE7XG4gICAgdGhpcy53b3Jtcy5wdXNoKHtcbiAgICAgIGlkLFxuICAgICAgbng6IDAuMjIgKyAoKGlkICogMC4xNykgJSAwLjU2KSxcbiAgICAgIG55OiAwLjEyICsgKChpZCAqIDAuMDkpICUgMC4zNCksXG4gICAgICB2eDogZmFjaW5nICogKDAuMDI1ICsgKGlkICUgMykgKiAwLjAwOCksXG4gICAgICB2eTogKGlkICUgMiA9PT0gMCA/IDEgOiAtMSkgKiAwLjAwNixcbiAgICAgIGZhY2luZyxcbiAgICAgIHdpZ2dsZVBoYXNlOiBpZCAqIDEuMyxcbiAgICAgIHR1cm5UaW1lcjogMyArIChpZCAlIDQpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnJpY2hTb2lsUmVnaW9uKFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICBkQ2FyYm9uOiBudW1iZXIsXG4gICAgZEFlcmF0aW9uOiBudW1iZXIsXG4gICAgZE1vaXN0dXJlOiBudW1iZXIsXG4gICAgZE1pY3JvYmVzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjZWxsIG9mIHRoaXMuc29pbEdyaWQpIHtcbiAgICAgIGlmIChjZWxsLnN0cmF0dW0gPT09ICdiZWRyb2NrJykgY29udGludWU7XG4gICAgICBjb25zdCB4ID0gKGNlbGwuY29sICsgMC41KSAvIEdSSURfQ09MUztcbiAgICAgIGNvbnN0IHkgPSAoY2VsbC5yb3cgKyAwLjUpIC8gR1JJRF9ST1dTO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoeCAtIGN4LCB5IC0gY3kpO1xuICAgICAgaWYgKGRpc3QgPCByYWRpdXMpIHtcbiAgICAgICAgY29uc3QgZmFsbG9mZiA9IDEgLSBkaXN0IC8gcmFkaXVzO1xuICAgICAgICBjZWxsLmNhcmJvbiA9IGNsYW1wKGNlbGwuY2FyYm9uICsgZENhcmJvbiAqIGZhbGxvZmYsIDAsIDEpO1xuICAgICAgICBjZWxsLmFlcmF0aW9uID0gY2xhbXAoY2VsbC5hZXJhdGlvbiArIGRBZXJhdGlvbiAqIGZhbGxvZmYsIDAsIDEpO1xuICAgICAgICBjZWxsLm1vaXN0dXJlID0gY2xhbXAoY2VsbC5tb2lzdHVyZSArIGRNb2lzdHVyZSAqIGZhbGxvZmYsIDAsIDEpO1xuICAgICAgICBjZWxsLm1pY3JvYmVzID0gY2xhbXAoY2VsbC5taWNyb2JlcyArIGRNaWNyb2JlcyAqIGZhbGxvZmYsIDAsIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWRkQ2FsbG91dChueDogbnVtYmVyLCBueTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dENhbGxvdXRJZCsrLFxuICAgICAgbng6IGNsYW1wKG54LCAwLjEyLCAwLjg4KSxcbiAgICAgIG55OiBjbGFtcChueSwgMC4xNCwgMC44OCksXG4gICAgICB0ZXh0LFxuICAgICAgY29sb3IsXG4gICAgICBhZ2U6IDAsXG4gICAgICBsaWZldGltZTogMS41LFxuICAgIH0pO1xuICAgIGlmICh0aGlzLmNhbGxvdXRzLmxlbmd0aCA+IDE4KSB7XG4gICAgICB0aGlzLmNhbGxvdXRzLnNoaWZ0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tJbnNpZ2h0KGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZEluc2lnaHRzLmhhcyhpZCkpIHJldHVybjtcbiAgICBjb25zdCBmb3VuZCA9IFNDSUVOQ0VfSU5TSUdIVFMuZmluZCgocykgPT4gcy5pZCA9PT0gaWQpO1xuICAgIGlmIChmb3VuZCkge1xuICAgICAgdGhpcy51bmxvY2tlZEluc2lnaHRzLmFkZChpZCk7XG4gICAgICB0aGlzLmVtaXQoJ2luc2lnaHRVbmxvY2tlZCcsIGZvdW5kKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGR0IDw9IDApIHJldHVybjtcbiAgICAvLyBVcGRhdGUgY2FsbG91dHMgZXZlbiBvbiB0aXRsZS9lbmQgc2NyZWVuc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMuYWdlICs9IGR0O1xuICAgICAgYy5ueSAtPSBkdCAqIDAuMDQ7XG4gICAgICBpZiAoYy5hZ2UgPj0gYy5saWZldGltZSkge1xuICAgICAgICB0aGlzLmNhbGxvdXRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHZW50bHkgYW5pbWF0ZSB3b3JtcyBvbiB0aXRsZSBzY3JlZW4gdG9vXG4gICAgdGhpcy5zdGVwV29ybXMoZHQsIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG5cbiAgICAvLyAxLiBEeW5hbWljIEV2ZW50cyBMaWZlY3ljbGVcbiAgICB0aGlzLnN0ZXBFdmVudHMoZHQpO1xuXG4gICAgY29uc3QgZXZUeXBlID0gdGhpcy5hY3RpdmVFdmVudD8ucGhhc2UgPT09ICdhY3RpdmUnID8gdGhpcy5hY3RpdmVFdmVudC50eXBlIDogbnVsbDtcblxuICAgIC8vIDIuIFdhdGVyICYgTW9pc3R1cmUgQmFsYW5jZVxuICAgIGNvbnN0IHJvb3RXYXRlclB1bGwgPSAxLjQgKyB0aGlzLnJvb3RMZXZlbCAqIDAuOTU7XG4gICAgY29uc3QgbXVsY2hSZXRlbnRpb24gPSAxIC0gTWF0aC5taW4oMC42NSwgdGhpcy5tdWxjaExldmVsICogMC4wODUpO1xuICAgIGNvbnN0IGNhbm9weVRyYW5zcGlyYXRpb24gPSAwLjggKyB0aGlzLmNhbm9weUxldmVsICogMC4zNTtcbiAgICBsZXQgbW9pc3R1cmVEZWx0YSA9IChyb290V2F0ZXJQdWxsIC0gY2Fub3B5VHJhbnNwaXJhdGlvbiAqIG11bGNoUmV0ZW50aW9uKSAqIDAuNztcblxuICAgIGlmIChldlR5cGUgPT09ICdkcm91Z2h0Jykge1xuICAgICAgbW9pc3R1cmVEZWx0YSAtPSA1LjggKiBtdWxjaFJldGVudGlvbjtcbiAgICB9IGVsc2UgaWYgKGV2VHlwZSA9PT0gJ21vbnNvb24nKSB7XG4gICAgICBtb2lzdHVyZURlbHRhICs9IDguNTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gR2VudGxlIG5hdHVyYWwgZXF1aWxpYnJpdW0gdG93YXJkIDU1LTc1JVxuICAgICAgbW9pc3R1cmVEZWx0YSArPSAoNTggLSB0aGlzLm1vaXN0dXJlUGN0KSAqIDAuMDM7XG4gICAgfVxuICAgIHRoaXMubW9pc3R1cmVQY3QgPSBjbGFtcCh0aGlzLm1vaXN0dXJlUGN0ICsgbW9pc3R1cmVEZWx0YSAqIGR0LCA1LCAxMDApO1xuXG4gICAgLy8gMy4gRWFydGh3b3JtIEFlcmF0aW9uICYgSHVtdXMgRGVjb21wb3NpdGlvblxuICAgIGNvbnN0IHdvcm1BZXJhdGlvbkdhaW4gPSB0aGlzLndvcm1Db3VudCAqIDAuNzIgKyB0aGlzLnJvb3RMZXZlbCAqIDAuMjg7XG4gICAgY29uc3QgY29tcGFjdGlvbkRyYWcgPSBldlR5cGUgPT09ICdtb25zb29uJyA/IDEuOCA6IDAuNDU7XG4gICAgdGhpcy5hZXJhdGlvblBjdCA9IGNsYW1wKFxuICAgICAgdGhpcy5hZXJhdGlvblBjdCArICh3b3JtQWVyYXRpb25HYWluIC0gY29tcGFjdGlvbkRyYWcpICogZHQgKiAwLjY1LFxuICAgICAgNSxcbiAgICAgIDEwMFxuICAgICk7XG5cbiAgICAvLyA0LiBBdG1vc3BoZXJpYyBDTzIgSW50YWtlIC0+IDk1JSBvZiBXb29kIE1hc3MhXG4gICAgY29uc3QgbW9pc3R1cmVGYWN0b3IgPSBjbGFtcCh0aGlzLm1vaXN0dXJlUGN0IC8gNDUsIDAuMjUsIDEuMTUpO1xuICAgIGNvbnN0IGRyb3VnaHRTdG9tYXRhID0gZXZUeXBlID09PSAnZHJvdWdodCcgPyAwLjUyICsgTWF0aC5taW4oMC4zMiwgdGhpcy5tdWxjaExldmVsICogMC4wNSkgOiAxLjA7XG4gICAgdGhpcy5jbzJJbnRha2VSYXRlID1cbiAgICAgICgxLjUgKyB0aGlzLmNhbm9weUxldmVsICogMS40NSkgKiBtb2lzdHVyZUZhY3RvciAqIGRyb3VnaHRTdG9tYXRhICogKDAuNjUgKyAwLjM1ICogKHRoaXMuc29pbEhlYWx0aFBjdCAvIDEwMCkpO1xuXG4gICAgLy8gV29vZCBtYXNzIGJ1aWxkcyBmcm9tIENPMiArIFdhdGVyXG4gICAgY29uc3Qgd29vZEdyb3d0aCA9IHRoaXMuY28ySW50YWtlUmF0ZSAqIDEuMTU7XG4gICAgdGhpcy53b29kTWFzc0tnICs9IHdvb2RHcm93dGggKiBkdDtcblxuICAgIC8vIEJpby1FbmVyZ3kgaW5jb21lIGZyb20gcGhvdG9zeW50aGVzaXMgKyBtaWNyb2JpYWwgbnV0cmllbnQgY3ljbGluZ1xuICAgIGNvbnN0IGVuZXJneUluY29tZSA9XG4gICAgICAxLjYgK1xuICAgICAgdGhpcy5jbzJJbnRha2VSYXRlICogMC44NSArXG4gICAgICAodGhpcy5taWNyb2JlUGN0IC8gMTAwKSAqIDEuNiArXG4gICAgICB0aGlzLndvcm1Db3VudCAqIDAuMjI7XG4gICAgdGhpcy5iaW9FbmVyZ3kgKz0gZW5lcmd5SW5jb21lICogZHQ7XG5cbiAgICAvLyA1LiBNaWNyb2JpYWwgJiBNeWNvcnJoaXphbCBOZXR3b3JrIChmZWQgYnkgUm9vdCBFeHVkYXRlcyArIFdvcm1zKVxuICAgIGNvbnN0IHJvb3RFeHVkYXRlcyA9IHRoaXMucm9vdExldmVsICogMC41NSArIHRoaXMuY28ySW50YWtlUmF0ZSAqIDAuMTQ7XG4gICAgY29uc3QgbWljcm9iZUdyb3d0aCA9XG4gICAgICAocm9vdEV4dWRhdGVzICsgdGhpcy5taWNyb2JlTGV2ZWwgKiAwLjQ4ICsgdGhpcy53b3JtQ291bnQgKiAwLjI0KSAqXG4gICAgICBjbGFtcCh0aGlzLm1vaXN0dXJlUGN0IC8gNDAsIDAuMywgMS4xKTtcbiAgICBsZXQgbWljcm9iZURlbHRhID0gbWljcm9iZUdyb3d0aCAqIDAuNTUgLSAwLjU1O1xuICAgIGlmIChldlR5cGUgPT09ICdibGlnaHQnKSB7XG4gICAgICBtaWNyb2JlRGVsdGEgLT0gNS42IC0gTWF0aC5taW4oMi42LCB0aGlzLm1pY3JvYmVMZXZlbCAqIDAuMyk7XG4gICAgfVxuICAgIHRoaXMubWljcm9iZVBjdCA9IGNsYW1wKHRoaXMubWljcm9iZVBjdCArIG1pY3JvYmVEZWx0YSAqIGR0LCAyLCAxMDApO1xuXG4gICAgLy8gNi4gU29pbCBDYXJib24gU2VxdWVzdHJhdGlvbiAmIFRvcHNvaWwgUmV0ZW50aW9uIC8gTW9uc29vbiBFcm9zaW9uXG4gICAgY29uc3QgY2FyYm9uQnVpbGQgPVxuICAgICAgKCh0aGlzLm1pY3JvYmVQY3QgLyAxMDApICogMC4wODUgKyAodGhpcy53b3JtQ291bnQgKiAwLjAxMikgKyAodGhpcy5yb290TGV2ZWwgKiAwLjAwOCkpICpcbiAgICAgIGNsYW1wKHRoaXMuYWVyYXRpb25QY3QgLyA0NSwgMC4zNSwgMS4xNSk7XG5cbiAgICBsZXQgZXJvc2lvbiA9IDA7XG4gICAgaWYgKGV2VHlwZSA9PT0gJ21vbnNvb24nKSB7XG4gICAgICAvLyBTdHJvbmcgcm9vdHMsIGVhcnRod29ybSBzcG9uZ2UgYWVyYXRpb24sIGFuZCBtdWxjaCBwcm90ZWN0IHRvcHNvaWwhXG4gICAgICBjb25zdCBwcm90ZWN0aW9uID0gY2xhbXAoXG4gICAgICAgIHRoaXMucm9vdExldmVsICogMC4wOTUgKyAodGhpcy5hZXJhdGlvblBjdCAvIDEwMCkgKiAwLjQyICsgdGhpcy5tdWxjaExldmVsICogMC4wODUsXG4gICAgICAgIDAuMDUsXG4gICAgICAgIDAuOTZcbiAgICAgICk7XG4gICAgICBlcm9zaW9uID0gKDEgLSBwcm90ZWN0aW9uKSAqIDIuMTsgLy8gY20vc2VjIG1heCBpZiBjb21wbGV0ZWx5IHVucHJvdGVjdGVkXG4gICAgfSBlbHNlIGlmICh0aGlzLmFlcmF0aW9uUGN0IDwgMTQgJiYgdGhpcy5yb290TGV2ZWwgPCAyKSB7XG4gICAgICBlcm9zaW9uID0gMC4wODtcbiAgICB9XG4gICAgdGhpcy5lcm9zaW9uUmF0ZSA9IGVyb3Npb247XG5cbiAgICBjb25zdCB0b3Bzb2lsQnVpbGQgPVxuICAgICAgKHRoaXMud29ybUNvdW50ICogMC4xMiArICh0aGlzLm1pY3JvYmVQY3QgLyAxMDApICogMC4yMiArIHRoaXMubXVsY2hMZXZlbCAqIDAuMDUpICpcbiAgICAgIGNsYW1wKHRoaXMubW9pc3R1cmVQY3QgLyA0NSwgMC40LCAxLjEpO1xuICAgIHRoaXMudG9wc29pbERlcHRoQ20gPSBjbGFtcCh0aGlzLnRvcHNvaWxEZXB0aENtICsgKHRvcHNvaWxCdWlsZCAtIGVyb3Npb24pICogZHQsIDAsIDUyKTtcblxuICAgIGNvbnN0IGNhcmJvbkxvc3MgPSBlcm9zaW9uICogMC4xNiArIChldlR5cGUgPT09ICdibGlnaHQnID8gMC4wMjUgOiAwKTtcbiAgICB0aGlzLnNvaWxDYXJib25QY3QgPSBjbGFtcCh0aGlzLnNvaWxDYXJib25QY3QgKyAoY2FyYm9uQnVpbGQgLSBjYXJib25Mb3NzKSAqIGR0LCAwLjIsIDkuNSk7XG5cbiAgICAvLyA3LiBUcmVlIFZpdGFsaXR5XG4gICAgbGV0IHZpdGFsaXR5RGVsdGEgPSAwLjg7XG4gICAgaWYgKHRoaXMubW9pc3R1cmVQY3QgPCAxOCkgdml0YWxpdHlEZWx0YSAtPSAyLjg7XG4gICAgaWYgKHRoaXMudG9wc29pbERlcHRoQ20gPCA0KSB2aXRhbGl0eURlbHRhIC09IDMuMjtcbiAgICBpZiAoZXZUeXBlID09PSAnYmxpZ2h0JyAmJiB0aGlzLm1pY3JvYmVQY3QgPCAxNSkgdml0YWxpdHlEZWx0YSAtPSAyLjA7XG4gICAgaWYgKGV2VHlwZSA9PT0gJ2Ryb3VnaHQnICYmIHRoaXMubW9pc3R1cmVQY3QgPCAyNCkgdml0YWxpdHlEZWx0YSAtPSAyLjI7XG4gICAgdGhpcy50cmVlVml0YWxpdHlQY3QgPSBjbGFtcCh0aGlzLnRyZWVWaXRhbGl0eVBjdCArIHZpdGFsaXR5RGVsdGEgKiBkdCwgMCwgMTAwKTtcblxuICAgIC8vIDguIFNsb3dseSBzeW5jIHNvaWwgZ3JpZCB2aXN1YWxzIHdpdGggZWNvc3lzdGVtIHN0YXRlXG4gICAgdGhpcy5zdGVwU29pbEdyaWQoZHQpO1xuXG4gICAgLy8gOS4gUmVjb21wdXRlIE92ZXJhbGwgTGl2aW5nIFNvaWwgSGVhbHRoICglKVxuICAgIHRoaXMucmVjb21wdXRlU29pbEhlYWx0aCgpO1xuICAgIGlmICh0aGlzLnNvaWxIZWFsdGhQY3QgPiB0aGlzLnBlYWtTb2lsSGVhbHRoUGN0KSB7XG4gICAgICB0aGlzLnBlYWtTb2lsSGVhbHRoUGN0ID0gdGhpcy5zb2lsSGVhbHRoUGN0O1xuICAgIH1cblxuICAgIC8vIE1pbGVzdG9uZSBjZWxlYnJhdGlvbnMgYXQgMjUlLCA1MCUsIDc1JVxuICAgIGZvciAoY29uc3QgbSBvZiBbMjUsIDUwLCA3NV0pIHtcbiAgICAgIGlmICh0aGlzLnNvaWxIZWFsdGhQY3QgPj0gbSAmJiAhdGhpcy51bmxvY2tlZE1pbGVzdG9uZXMuaGFzKG0pKSB7XG4gICAgICAgIHRoaXMudW5sb2NrZWRNaWxlc3RvbmVzLmFkZChtKTtcbiAgICAgICAgdGhpcy5lbWl0KCdtaWxlc3RvbmUnLCBgJHttfSUgTGl2aW5nIFNvaWwhYCk7XG4gICAgICAgIHRoaXMuYWRkQ2FsbG91dCgwLjUsIDAuMzQsIGBNaWxlc3RvbmU6ICR7bX0lIExpdmluZyBTb2lsIWAsICcjZmJiZjI0Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMTAuIFdpbiAvIExvc3MgQ2hlY2tzXG4gICAgaWYgKCF0aGlzLnNhbmRib3hNb2RlICYmIHRoaXMuc29pbEhlYWx0aFBjdCA+PSAxMDAgJiYgdGhpcy53b29kTWFzc0tnID49IDQyMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50ID0gbnVsbDtcbiAgICAgIHRoaXMuZW1pdCgndmljdG9yeScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnRvcHNvaWxEZXB0aENtIDw9IDAuMSB8fCB0aGlzLnRyZWVWaXRhbGl0eVBjdCA8PSAwLjEpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuYWN0aXZlRXZlbnQgPSBudWxsO1xuICAgICAgdGhpcy5nYW1lb3ZlclJlYXNvbiA9XG4gICAgICAgIHRoaXMudG9wc29pbERlcHRoQ20gPD0gMC4xXG4gICAgICAgICAgPyAnSGVhdnkgcnVub2ZmIHdhc2hlZCBhd2F5IHRoZSB1bnByb3RlY3RlZCB0b3Bzb2lsLiBFeHBhbmQgcm9vdHMsIGVhcnRod29ybXMsIGFuZCBtdWxjaCB0byBhbmNob3IgdGhlIGVhcnRoISdcbiAgICAgICAgICA6ICdUcmVlIHZpdGFsaXR5IGRyb3BwZWQgdG8gemVybyBkdXJpbmcgcHJvbG9uZ2VkIHN0cmVzcy4gQmFsYW5jZSB3YXRlciwgbXVsY2gsIGFuZCBzb2lsIG1pY3JvYmVzIHRvIGtlZXAgdGhlIHdvb2RsYW5kIHRocml2aW5nISc7XG4gICAgICB0aGlzLmVtaXQoJ2dhbWVvdmVyJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBFdmVudHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50KSB7XG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50LnJlbWFpbmluZ1NlYyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50LnJlbWFpbmluZ1NlYyA8PSAwKSB7XG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50LnBoYXNlID09PSAnd2FybmluZycpIHtcbiAgICAgICAgICBjb25zdCBjZmcgPSBFVkVOVFNbdGhpcy5hY3RpdmVFdmVudC50eXBlXTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZUV2ZW50ID0ge1xuICAgICAgICAgICAgdHlwZTogdGhpcy5hY3RpdmVFdmVudC50eXBlLFxuICAgICAgICAgICAgcGhhc2U6ICdhY3RpdmUnLFxuICAgICAgICAgICAgcmVtYWluaW5nU2VjOiBjZmcuZHVyYXRpb25TZWMsXG4gICAgICAgICAgICB0b3RhbFNlYzogY2ZnLmR1cmF0aW9uU2VjLFxuICAgICAgICAgIH07XG4gICAgICAgICAgdGhpcy5lbWl0KCdldmVudFN0YXJ0ZWQnLCB0aGlzLmFjdGl2ZUV2ZW50LnR5cGUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGVuZGVkVHlwZSA9IHRoaXMuYWN0aXZlRXZlbnQudHlwZTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZUV2ZW50ID0gbnVsbDtcbiAgICAgICAgICB0aGlzLm5leHRFdmVudENvb2xkb3duID0gMjI7XG4gICAgICAgICAgdGhpcy5hZGRDYWxsb3V0KDAuNSwgMC4zMCwgYCR7RVZFTlRTW2VuZGVkVHlwZV0ubmFtZX0gU3Vydml2ZWQhICsxMlx1MjYwMFx1RkUwRmAsICcjMzRkMzk5Jyk7XG4gICAgICAgICAgdGhpcy5iaW9FbmVyZ3kgKz0gMTI7XG4gICAgICAgICAgdGhpcy5lbWl0KCdldmVudEVuZGVkJywgZW5kZWRUeXBlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5lbGFwc2VkU2VjID4gMTYpIHtcbiAgICAgIHRoaXMubmV4dEV2ZW50Q29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5uZXh0RXZlbnRDb29sZG93biA8PSAwKSB7XG4gICAgICAgIGNvbnN0IG5leHRUeXBlID0gdGhpcy5ldmVudE9yZGVyW3RoaXMuZXZlbnRDeWNsZUluZGV4ICUgdGhpcy5ldmVudE9yZGVyLmxlbmd0aF07XG4gICAgICAgIHRoaXMuZXZlbnRDeWNsZUluZGV4Kys7XG4gICAgICAgIHRoaXMudHJpZ2dlckV2ZW50KG5leHRUeXBlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBXb3JtcyhkdDogbnVtYmVyLCBlbnJpY2g6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy53b3Jtcykge1xuICAgICAgdy53aWdnbGVQaGFzZSArPSBkdCAqIDcuNTtcbiAgICAgIHcudHVyblRpbWVyIC09IGR0O1xuICAgICAgaWYgKHcudHVyblRpbWVyIDw9IDApIHtcbiAgICAgICAgdy50dXJuVGltZXIgPSAyLjYgKyAoKHcuaWQgKiAxLjM3KSAlIDMuMik7XG4gICAgICAgIHcudnkgPSAoTWF0aC5zaW4ody53aWdnbGVQaGFzZSAqIDAuNykgKiAwLjAxNCk7XG4gICAgICAgIGlmIChNYXRoLmNvcyh3LndpZ2dsZVBoYXNlKSA+IDAuMzUpIHtcbiAgICAgICAgICB3LnZ4ID0gLXcudng7XG4gICAgICAgICAgdy5mYWNpbmcgPSB3LnZ4ID49IDAgPyAxIDogLTE7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdy5ueCArPSB3LnZ4ICogZHQ7XG4gICAgICB3Lm55ICs9IHcudnkgKiBkdDtcblxuICAgICAgaWYgKHcubnggPCAwLjA4KSB7XG4gICAgICAgIHcubnggPSAwLjA4O1xuICAgICAgICB3LnZ4ID0gTWF0aC5hYnMody52eCk7XG4gICAgICAgIHcuZmFjaW5nID0gMTtcbiAgICAgIH0gZWxzZSBpZiAody5ueCA+IDAuOTIpIHtcbiAgICAgICAgdy5ueCA9IDAuOTI7XG4gICAgICAgIHcudnggPSAtTWF0aC5hYnMody52eCk7XG4gICAgICAgIHcuZmFjaW5nID0gLTE7XG4gICAgICB9XG5cbiAgICAgIGlmICh3Lm55IDwgMC4wOCkge1xuICAgICAgICB3Lm55ID0gMC4wODtcbiAgICAgICAgdy52eSA9IE1hdGguYWJzKHcudnkpICsgMC4wMDQ7XG4gICAgICB9IGVsc2UgaWYgKHcubnkgPiAwLjU2KSB7XG4gICAgICAgIHcubnkgPSAwLjU2O1xuICAgICAgICB3LnZ5ID0gLU1hdGguYWJzKHcudnkpIC0gMC4wMDQ7XG4gICAgICB9XG5cbiAgICAgIGlmIChlbnJpY2gpIHtcbiAgICAgICAgY29uc3QgY29sID0gY2xhbXAoTWF0aC5mbG9vcih3Lm54ICogR1JJRF9DT0xTKSwgMCwgR1JJRF9DT0xTIC0gMSk7XG4gICAgICAgIGNvbnN0IHJvdyA9IGNsYW1wKE1hdGguZmxvb3Iody5ueSAqIEdSSURfUk9XUyksIDAsIEdSSURfUk9XUyAtIDMpO1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5zb2lsR3JpZFtyb3cgKiBHUklEX0NPTFMgKyBjb2xdO1xuICAgICAgICBpZiAoY2VsbCkge1xuICAgICAgICAgIGNlbGwuYWVyYXRpb24gPSBjbGFtcChjZWxsLmFlcmF0aW9uICsgZHQgKiAwLjI0LCAwLCAxKTtcbiAgICAgICAgICBjZWxsLmNhcmJvbiA9IGNsYW1wKGNlbGwuY2FyYm9uICsgZHQgKiAwLjE0LCAwLCAxKTtcbiAgICAgICAgICBjZWxsLm1pY3JvYmVzID0gY2xhbXAoY2VsbC5taWNyb2JlcyArIGR0ICogMC4xMiwgMCwgMSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTb2lsR3JpZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0Q2FyYm9uID0gY2xhbXAodGhpcy5zb2lsQ2FyYm9uUGN0IC8gNi4yLCAwLjA4LCAxKTtcbiAgICBjb25zdCB0YXJnZXRBZXJhdGlvbiA9IGNsYW1wKHRoaXMuYWVyYXRpb25QY3QgLyAxMDAsIDAuMDgsIDEpO1xuICAgIGNvbnN0IHRhcmdldE1vaXN0dXJlID0gY2xhbXAodGhpcy5tb2lzdHVyZVBjdCAvIDEwMCwgMC4wOCwgMSk7XG4gICAgY29uc3QgdGFyZ2V0TWljcm9iZXMgPSBjbGFtcCh0aGlzLm1pY3JvYmVQY3QgLyAxMDAsIDAuMDYsIDEpO1xuXG4gICAgY29uc3QgcmF0ZSA9IGR0ICogMC4zNTtcbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5zb2lsR3JpZCkge1xuICAgICAgaWYgKGNlbGwuc3RyYXR1bSA9PT0gJ2JlZHJvY2snKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRlcHRoV2VpZ2h0ID0gY2VsbC5zdHJhdHVtID09PSAndG9wc29pbCcgPyAxLjAgOiAwLjYyO1xuICAgICAgY2VsbC5jYXJib24gKz0gKHRhcmdldENhcmJvbiAqIGRlcHRoV2VpZ2h0IC0gY2VsbC5jYXJib24pICogcmF0ZTtcbiAgICAgIGNlbGwuYWVyYXRpb24gKz0gKHRhcmdldEFlcmF0aW9uICogZGVwdGhXZWlnaHQgLSBjZWxsLmFlcmF0aW9uKSAqIHJhdGU7XG4gICAgICBjZWxsLm1vaXN0dXJlICs9ICh0YXJnZXRNb2lzdHVyZSAtIGNlbGwubW9pc3R1cmUpICogcmF0ZTtcbiAgICAgIGNlbGwubWljcm9iZXMgKz0gKHRhcmdldE1pY3JvYmVzICogZGVwdGhXZWlnaHQgLSBjZWxsLm1pY3JvYmVzKSAqIHJhdGU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVTb2lsSGVhbHRoKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmJvblNjb3JlID0gY2xhbXAoKHRoaXMuc29pbENhcmJvblBjdCAvIDUuOCkgKiAxMDAsIDAsIDEwMCk7XG4gICAgY29uc3QgdG9wc29pbFNjb3JlID0gY2xhbXAoKHRoaXMudG9wc29pbERlcHRoQ20gLyAzNCkgKiAxMDAsIDAsIDEwMCk7XG4gICAgY29uc3Qgd29vZFNjb3JlID0gY2xhbXAoKHRoaXMud29vZE1hc3NLZyAvIDQ1MCkgKiAxMDAsIDAsIDEwMCk7XG4gICAgY29uc3QgcmF3ID1cbiAgICAgIGNhcmJvblNjb3JlICogMC4yOCArXG4gICAgICB0aGlzLmFlcmF0aW9uUGN0ICogMC4yMCArXG4gICAgICB0aGlzLm1pY3JvYmVQY3QgKiAwLjIwICtcbiAgICAgIHRvcHNvaWxTY29yZSAqIDAuMTYgK1xuICAgICAgd29vZFNjb3JlICogMC4xNjtcbiAgICB0aGlzLnNvaWxIZWFsdGhQY3QgPSBjbGFtcChNYXRoLnJvdW5kKHJhdyAqIDEwKSAvIDEwLCAwLCAxMDApO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEVjb3N5c3RlbVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNhbmRib3hNb2RlOiB0aGlzLnNhbmRib3hNb2RlLFxuICAgICAgZWxhcHNlZFNlYzogTWF0aC5yb3VuZCh0aGlzLmVsYXBzZWRTZWMgKiAxMCkgLyAxMCxcbiAgICAgIGJpb0VuZXJneTogTWF0aC5mbG9vcih0aGlzLmJpb0VuZXJneSksXG4gICAgICB3b29kTWFzc0tnOiBNYXRoLnJvdW5kKHRoaXMud29vZE1hc3NLZyksXG4gICAgICBzb2lsQ2FyYm9uUGN0OiBNYXRoLnJvdW5kKHRoaXMuc29pbENhcmJvblBjdCAqIDEwKSAvIDEwLFxuICAgICAgdG9wc29pbERlcHRoQ206IE1hdGgucm91bmQodGhpcy50b3Bzb2lsRGVwdGhDbSAqIDEwKSAvIDEwLFxuICAgICAgc29pbEhlYWx0aFBjdDogTWF0aC5yb3VuZCh0aGlzLnNvaWxIZWFsdGhQY3QpLFxuICAgICAgcGVha1NvaWxIZWFsdGhQY3Q6IE1hdGgucm91bmQodGhpcy5wZWFrU29pbEhlYWx0aFBjdCksXG4gICAgICB0cmVlVml0YWxpdHlQY3Q6IE1hdGgucm91bmQodGhpcy50cmVlVml0YWxpdHlQY3QpLFxuICAgICAgbW9pc3R1cmVQY3Q6IE1hdGgucm91bmQodGhpcy5tb2lzdHVyZVBjdCksXG4gICAgICBhZXJhdGlvblBjdDogTWF0aC5yb3VuZCh0aGlzLmFlcmF0aW9uUGN0KSxcbiAgICAgIG1pY3JvYmVQY3Q6IE1hdGgucm91bmQodGhpcy5taWNyb2JlUGN0KSxcbiAgICAgIGNhbm9weUxldmVsOiB0aGlzLmNhbm9weUxldmVsLFxuICAgICAgcm9vdExldmVsOiB0aGlzLnJvb3RMZXZlbCxcbiAgICAgIHdvcm1Db3VudDogdGhpcy53b3JtQ291bnQsXG4gICAgICBtaWNyb2JlTGV2ZWw6IHRoaXMubWljcm9iZUxldmVsLFxuICAgICAgbXVsY2hMZXZlbDogdGhpcy5tdWxjaExldmVsLFxuICAgICAgY28ySW50YWtlUmF0ZTogTWF0aC5yb3VuZCh0aGlzLmNvMkludGFrZVJhdGUgKiAxMCkgLyAxMCxcbiAgICAgIGVyb3Npb25SYXRlOiBNYXRoLnJvdW5kKHRoaXMuZXJvc2lvblJhdGUgKiAxMDApIC8gMTAwLFxuICAgICAgYWN0aXZlRXZlbnQ6IHRoaXMuYWN0aXZlRXZlbnQgPyB7IC4uLnRoaXMuYWN0aXZlRXZlbnQgfSA6IG51bGwsXG4gICAgICBnYW1lb3ZlclJlYXNvbjogdGhpcy5nYW1lb3ZlclJlYXNvbixcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHRoaXMud29vZE1hc3NLZyArIHRoaXMuc29pbEhlYWx0aFBjdCAqIDEwKSxcbiAgICAgIGxpdmVzOiB0aGlzLnRyZWVWaXRhbGl0eVBjdCA+IDAgPyAxIDogMCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB3b29kTWFzc0tnOiBNYXRoLnJvdW5kKHRoaXMud29vZE1hc3NLZyksXG4gICAgICAgIHNvaWxIZWFsdGhQY3Q6IE1hdGgucm91bmQodGhpcy5zb2lsSGVhbHRoUGN0KSxcbiAgICAgICAgYmlvRW5lcmd5OiBNYXRoLmZsb29yKHRoaXMuYmlvRW5lcmd5KSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUcsU0FBUSxRQUFRLEdBQUcsSUFBSSxVQUFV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SSxLQUFLLEVBQUU7QUFBQSxRQUNiO0FBQ0EsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFNBQVM7QUFBQSxNQUNmO0FBQUEsTUFDQSxZQUFZO0FBQ1YsWUFBSSxZQUFZO0FBQ2hCLFlBQUksT0FBTztBQUFBLE1BQ2I7QUFBQSxNQUNBLGNBQWM7QUFDWixZQUFJLFlBQVk7QUFDaEIsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUFBLE1BQ0EsVUFBVSxNQUFjO0FBQ3RCLGNBQU0sS0FBSyxJQUFJLFVBQVUsSUFBSTtBQUM3QixZQUFJLE9BQU87QUFDWCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsYUFBYSxNQUFpQjtBQUM1QixZQUFJLGFBQWEsSUFBSTtBQUNyQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
