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

  // ../tmp/pf-build-phaser-shim-LimTbh/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-LimTbh/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/SoundEngine.ts
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    pulseTimer = 0;
    pulseStep = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "tardigrade_tun_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      try {
        const result = await this.audio.load({
          bgm: "assets/audio/bgm_microscope.mp3"
        });
        this.bgmLoaded = result.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted) {
        this.unlockAndStartBgm();
        this.playUiClick();
      }
      return muted;
    }
    updateMood(phase, shockType, dt) {
      const ctx = this.audio.context;
      const bgmGain = this.audio.bgmGain;
      if (!ctx || !bgmGain || this.audio.isMuted()) return;
      if (phase === "warning") {
        this.pulseTimer += dt;
        if (this.pulseTimer >= 0.85) {
          this.pulseTimer = 0;
          this.playWarningPulse(shockType, this.pulseStep++);
        }
      } else if (phase === "shock") {
        this.pulseTimer += dt;
        if (this.pulseTimer >= 1.15) {
          this.pulseTimer = 0;
          this.playShockAmbientPulse(shockType, this.pulseStep++);
        }
      } else {
        this.pulseTimer = 0;
        this.pulseStep = 0;
      }
    }
    getSfxBus() {
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || this.audio.isMuted() || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playForagePop(isWater) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isWater ? "sine" : "triangle";
      const base = isWater ? 480 + Math.random() * 120 : 340 + Math.random() * 90;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * (isWater ? 1.85 : 1.45), now + 0.09);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.14);
    }
    playTunGlass() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const notes = [1046.5, 1318.5, 1567.98];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.032;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.11 - i * 0.02, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
    playRehydrateSplash() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const freqs = [392, 523.25, 659.25];
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.04;
        osc.frequency.setValueAtTime(freq * 0.85, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.11);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.18);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    }
    playWarningPulse(shockType, step) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (shockType === "desiccation") {
        osc.type = "triangle";
        const f = step % 2 === 0 ? 293.66 : 329.63;
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.linearRampToValueAtTime(f * 1.06, now + 0.22);
      } else if (shockType === "freeze") {
        osc.type = "sine";
        const f = step % 2 === 0 ? 880 : 1174.66;
        osc.frequency.setValueAtTime(f, now);
      } else {
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1100, now);
        const f = step % 2 === 0 ? 440 : 554.37;
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(0.06, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.24);
        return;
      }
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.25);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.26);
    }
    playShockAmbientPulse(shockType, step) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = shockType === "uv" ? "triangle" : "sine";
      const base = shockType === "desiccation" ? 146.83 : shockType === "freeze" ? 783.99 : 220;
      osc.frequency.setValueAtTime(base * (step % 2 === 0 ? 1 : 1.12), now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.45);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.48);
    }
    playShockStart(shockType) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = shockType === "uv" ? "sawtooth" : "triangle";
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(shockType === "freeze" ? 2200 : 900, now);
      const startF = shockType === "freeze" ? 980 : shockType === "uv" ? 520 : 260;
      const endF = shockType === "freeze" ? 320 : shockType === "uv" ? 140 : 110;
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(endF, now + 0.45);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.5);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.52);
    }
    playRecoveryChime() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.075;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.35);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
    playCraft(kind) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const seq = kind === "hatch" ? [440, 554.37, 659.25] : kind === "moss" ? [329.63, 440, 523.25] : [587.33, 880, 1174.66];
      seq.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = kind === "dsup" ? "sine" : "triangle";
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.13, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
    playHurt() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.17);
    }
    playUiClick() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/ColonyScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/game/constants.ts
  var PETRI_RADIUS = 370;
  var INITIAL_WATER = 45;
  var INITIAL_MOSS = 35;
  var INITIAL_POPULATION = 3;
  var INITIAL_MOSS_PATCHES = 3;
  var MAX_MOSS_PATCHES = 8;
  var BASE_MAX_POP = 6;
  var POP_PER_EXTRA_MOSS = 2;
  var MAX_DSUP_LEVEL = 5;
  var REHYDRATE_WATER_COST = 1.5;
  var SHOCK_INFO = {
    desiccation: {
      name: "DESICCATION WAVE",
      shortName: "Desiccation",
      warningTip: "Dry heat incoming! Toggle TUN to preserve water",
      activeTip: "Droplets evaporating \u2014 keep water bears in Tun!",
      colorHex: "#d9822b",
      tint: 16757575
    },
    freeze: {
      name: "DEEP FREEZE",
      shortName: "Deep Freeze",
      warningTip: "Cryo frost creeping in! Retract into glass Tuns",
      activeTip: "Sub-zero ice crystals \u2014 active bears freeze!",
      colorHex: "#2196b8",
      tint: 7397887
    },
    uv: {
      name: "SOLAR UV BLAST",
      shortName: "Solar UV",
      warningTip: "Blinding UV flare! Engage DSUP glass shields",
      activeTip: "Radiation surge \u2014 DSUP Tuns block all UV!",
      colorHex: "#a832b5",
      tint: 14706431
    }
  };
  function getHatchCost(currentPop) {
    const extra = Math.max(0, currentPop - INITIAL_POPULATION);
    return {
      water: 16 + extra * 4,
      moss: 20 + extra * 5
    };
  }
  function getMossExpandCost(mossCount) {
    const extra = Math.max(0, mossCount - INITIAL_MOSS_PATCHES);
    return {
      water: 15 + extra * 6,
      moss: 24 + extra * 8
    };
  }
  function getDsupUpgradeCost(dsupLevel) {
    const extra = Math.max(0, dsupLevel - 1);
    return {
      water: 20 + extra * 10,
      moss: 20 + extra * 10
    };
  }
  function getTunTransitionSeconds(dsupLevel) {
    return Math.max(0.32, 1.15 - (dsupLevel - 1) * 0.2);
  }
  function getShockResilienceMultiplier(dsupLevel) {
    return Math.max(0.45, 1 - (dsupLevel - 1) * 0.13);
  }
  function getPhaseDurations(cycle) {
    return {
      calm: Math.max(9.5, 14 - (cycle - 1) * 0.45),
      warning: Math.max(4, 5.5 - (cycle - 1) * 0.12),
      shock: Math.min(11.5, 7.2 + (cycle - 1) * 0.45),
      recovery: 5.5
    };
  }

  // src/scenes/ColonyScene.ts
  var SHOCK_ORDER = ["desiccation", "freeze", "uv"];
  var ColonyScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    sfx;
    bestCycles = 0;
    bestScore = 0;
    // Core simulation state
    screen = "title";
    paused = false;
    water = INITIAL_WATER;
    moss = INITIAL_MOSS;
    cycle = 1;
    score = 0;
    phase = "calm";
    nextShock = "desiccation";
    shockIndex = 0;
    phaseTimeLeft = 14;
    phaseDuration = 14;
    dsupLevel = 1;
    peakPopulation = INITIAL_POPULATION;
    // Entities
    nextEntityId = 1;
    mossPatches = [];
    resources = [];
    tardigrades = [];
    floatingTexts = [];
    // Visual layers
    bgImage;
    reticleGfx;
    shockOverlayGfx;
    shockWaveGfx;
    worldTime = 0;
    hudEmitAccum = 0;
    ambientSpawnTimer = 0;
    shockWavePhase = 0;
    hurtSfxCooldown = 0;
    // Animation metadata
    animMeta = {
      coral: { loaded: false, origin: [0.5, 0.5], cycleSeconds: 0.7, strideHeights: 0.9 },
      lavender: { loaded: false, origin: [0.5, 0.5], cycleSeconds: 0.7, strideHeights: 0.9 }
    };
    // Input handlers
    spaceKey;
    resizeHandler;
    prevGamepadButtons = [false, false, false, false];
    constructor() {
      super({ key: "ColonyScene" });
    }
    configure(sound, bestCycles, bestScore) {
      this.sfx = sound;
      this.bestCycles = bestCycles;
      this.bestScore = bestScore;
    }
    updateBestRecords(bestCycles, bestScore) {
      this.bestCycles = Math.max(this.bestCycles, bestCycles);
      this.bestScore = Math.max(this.bestScore, bestScore);
    }
    preload() {
      this.load.image("microscope_slide", "assets/backgrounds/microscope_slide.png");
      this.load.image("tardigrade_active", "assets/sprites/tardigrade_active.png");
      this.load.image("tardigrade_lavender", "assets/sprites/tardigrade_lavender.png");
      this.load.image("tardigrade_tun", "assets/sprites/tardigrade_tun.png");
      this.load.image("moss_patch", "assets/sprites/moss_patch.png");
      this.load.image("water_droplet", "assets/sprites/water_droplet.png");
      this.load.image("moss_spore", "assets/sprites/moss_spore.png");
      this.load.pack("tardigrade_coral_walk_pack", "assets/tardigrade_coral_walk/pack.json");
      this.load.pack("tardigrade_lavender_walk_pack", "assets/tardigrade_lavender_walk/pack.json");
    }
    create() {
      this.parseAnimManifest("coral", "tardigrade_coral_walk");
      this.parseAnimManifest("lavender", "tardigrade_lavender_walk");
      if (!this.textures.exists("soft_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(16, 16, 14);
        g.generateTexture("soft_dot", 32, 32);
        g.destroy();
      }
      this.bgImage = this.add.image(0, 0, "microscope_slide").setDepth(-20);
      this.reticleGfx = this.add.graphics().setDepth(-15);
      this.drawPetriReticle();
      this.shockOverlayGfx = this.add.graphics().setDepth(40);
      this.shockWaveGfx = this.add.graphics().setDepth(42);
      this.cameras.main.centerOn(0, 0);
      if (this.input.keyboard) {
        this.spaceKey = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.spaceKey.on("down", () => {
          if (this.screen === "playing") {
            this.toggleAllTun();
          }
        });
      }
      this.resizeHandler = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.updateLayout(this.scale.width, this.scale.height);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        if (this.spaceKey) {
          this.spaceKey.removeAllListeners();
          this.spaceKey = void 0;
        }
      });
      this.resetWorldEntities();
      this.screen = "title";
      this.emitHudSnapshot();
      this.eventsBus.emit("ready");
    }
    parseAnimManifest(variant, key) {
      const json = this.cache.json.get(`${key}__anims`);
      if (this.anims.exists(key)) {
        this.animMeta[variant] = {
          loaded: true,
          origin: json?.origin ?? [0.5, 0.5],
          cycleSeconds: json?.cycleSeconds ?? 0.7,
          strideHeights: json?.strideHeights ?? 0.9
        };
      }
    }
    drawPetriReticle() {
      const g = this.reticleGfx;
      g.clear();
      g.lineStyle(3, 8102310, 0.35);
      g.strokeCircle(0, 0, PETRI_RADIUS + 10);
      g.lineStyle(1.5, 9418170, 0.25);
      g.strokeCircle(0, 0, PETRI_RADIUS - 6);
      g.strokeCircle(0, 0, PETRI_RADIUS * 0.62);
      g.strokeCircle(0, 0, PETRI_RADIUS * 0.28);
      for (let i = 0; i < 36; i++) {
        const a = i / 36 * Math.PI * 2;
        const len = i % 3 === 0 ? 14 : 7;
        const r1 = PETRI_RADIUS + 10;
        const r2 = r1 + len;
        g.lineStyle(i % 3 === 0 ? 2 : 1, 8102310, 0.28);
        g.beginPath();
        g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        g.strokePath();
      }
    }
    updateLayout(width, height) {
      if (!this.cameras?.main || width <= 0 || height <= 0) return;
      const isShort = height < 480;
      const verticalReserve = isShort ? 128 : 196;
      const usableH = Math.max(220, height - verticalReserve);
      const usableW = Math.max(260, width - 32);
      const dishDiameter = (PETRI_RADIUS + 8) * 2;
      const zoom = Math.min(usableW / dishDiameter, usableH / dishDiameter) * 1.14;
      const clampedZoom = import_phaser.default.Math.Clamp(zoom, 0.44, 1.48);
      this.cameras.main.setZoom(clampedZoom);
      const yOffset = isShort ? -4 : -14;
      this.cameras.main.centerOn(0, yOffset);
      if (this.bgImage && this.bgImage.width > 0) {
        const viewW = width / clampedZoom;
        const viewH = height / clampedZoom;
        const bgScale = Math.max(viewW / this.bgImage.width, viewH / this.bgImage.height) * 1.06;
        this.bgImage.setScale(bgScale);
        this.bgImage.setPosition(0, yOffset);
      }
    }
    // ---- Public Game Controls ----
    startNewGame() {
      this.sfx?.unlockAndStartBgm();
      this.sfx?.playUiClick();
      this.resetWorldEntities();
      this.screen = "playing";
      this.paused = false;
      this.emitHudSnapshot();
    }
    setPaused(p) {
      this.paused = p;
    }
    getMaxPopulation() {
      const extraMoss = Math.max(0, this.mossPatches.length - INITIAL_MOSS_PATCHES);
      return BASE_MAX_POP + extraMoss * POP_PER_EXTRA_MOSS;
    }
    getGameState() {
      let activeCount = 0;
      let tunCount = 0;
      for (const t of this.tardigrades) {
        if (t.state === "tun" || t.state === "entering_tun") tunCount++;
        else activeCount++;
      }
      return {
        screen: this.screen,
        score: Math.floor(this.score),
        lives: this.tardigrades.length,
        cycle: this.cycle,
        water: Math.floor(this.water),
        moss: Math.floor(this.moss),
        phase: this.phase,
        nextShock: this.nextShock,
        dsupLevel: this.dsupLevel,
        mossCount: this.mossPatches.length,
        player: {
          activeCount,
          tunCount,
          total: this.tardigrades.length
        }
      };
    }
    toggleAllTun() {
      if (this.screen !== "playing" || this.tardigrades.length === 0) return;
      this.sfx?.unlockAndStartBgm();
      const anyActive = this.tardigrades.some(
        (t) => t.state === "active" || t.state === "rehydrating"
      );
      if (anyActive) {
        let count = 0;
        for (const t of this.tardigrades) {
          if (t.state === "active" || t.state === "rehydrating") {
            this.beginEnterTun(t);
            count++;
          }
        }
        if (count > 0) this.sfx?.playTunGlass();
      } else {
        let woke = 0;
        let lackedWater = false;
        for (const t of this.tardigrades) {
          if (t.state === "tun" || t.state === "entering_tun") {
            if (this.tryBeginRehydrate(t)) {
              woke++;
            } else {
              lackedWater = true;
            }
          }
        }
        if (woke > 0) {
          this.sfx?.playRehydrateSplash();
        } else if (lackedWater) {
          this.spawnFloatingText(0, -30, "Need Water to Rehydrate!", "#d9781e");
          this.sfx?.playUiClick();
        }
      }
      this.emitHudSnapshot();
    }
    hatchTardigrade() {
      if (this.screen !== "playing") return;
      this.sfx?.unlockAndStartBgm();
      const maxPop = this.getMaxPopulation();
      if (this.tardigrades.length >= maxPop) return;
      const cost = getHatchCost(this.tardigrades.length);
      if (this.water < cost.water || this.moss < cost.moss) return;
      this.water -= cost.water;
      this.moss -= cost.moss;
      this.score += 35;
      const patch = this.mossPatches[Math.floor(Math.random() * this.mossPatches.length)];
      const angle = Math.random() * Math.PI * 2;
      const sx = (patch ? patch.x : 0) + Math.cos(angle) * 35;
      const sy = (patch ? patch.y : 0) + Math.sin(angle) * 35;
      const variant = this.tardigrades.length % 2 === 0 ? "coral" : "lavender";
      const bear = this.spawnTardigrade(sx, sy, variant);
      if (this.phase === "shock") {
        this.beginEnterTun(bear);
      }
      this.peakPopulation = Math.max(this.peakPopulation, this.tardigrades.length);
      this.spawnBurst(sx, sy, 16032916, 12);
      this.spawnFloatingText(sx, sy - 26, "New Water Bear!", "#e57a67");
      this.sfx?.playCraft("hatch");
      this.emitHudSnapshot();
    }
    expandMoss() {
      if (this.screen !== "playing") return;
      this.sfx?.unlockAndStartBgm();
      if (this.mossPatches.length >= MAX_MOSS_PATCHES) return;
      const cost = getMossExpandCost(this.mossPatches.length);
      if (this.water < cost.water || this.moss < cost.moss) return;
      this.water -= cost.water;
      this.moss -= cost.moss;
      this.score += 50;
      const pos = this.findMossPlacement();
      const patch = this.spawnMossPatch(pos.x, pos.y);
      this.spawnResourceNear(patch.x, patch.y, "spore");
      this.spawnResourceNear(patch.x, patch.y, "water");
      this.spawnBurst(patch.x, patch.y, 7328136, 16);
      this.spawnFloatingText(patch.x, patch.y - 34, "+Moss Habitat (+2 Cap)", "#3e9458");
      this.sfx?.playCraft("moss");
      this.emitHudSnapshot();
    }
    upgradeDsup() {
      if (this.screen !== "playing") return;
      this.sfx?.unlockAndStartBgm();
      if (this.dsupLevel >= MAX_DSUP_LEVEL) return;
      const cost = getDsupUpgradeCost(this.dsupLevel);
      if (this.water < cost.water || this.moss < cost.moss) return;
      this.water -= cost.water;
      this.moss -= cost.moss;
      this.dsupLevel += 1;
      this.score += 65;
      for (const t of this.tardigrades) {
        this.spawnBurst(t.x, t.y, 10214645, 8);
      }
      this.spawnFloatingText(0, -40, `DSUP Glass Lv.${this.dsupLevel}!`, "#6f73c7");
      this.sfx?.playCraft("dsup");
      this.emitHudSnapshot();
    }
    // ---- World Reset & Spawning ----
    resetWorldEntities() {
      for (const m of this.mossPatches) m.sprite.destroy();
      for (const r of this.resources) r.sprite.destroy();
      for (const t of this.tardigrades) {
        t.sprite.destroy();
        t.aura.destroy();
        t.hpBg.destroy();
        t.hpFill.destroy();
      }
      for (const f of this.floatingTexts) f.text.destroy();
      this.mossPatches = [];
      this.resources = [];
      this.tardigrades = [];
      this.floatingTexts = [];
      this.water = INITIAL_WATER;
      this.moss = INITIAL_MOSS;
      this.cycle = 1;
      this.score = 0;
      this.dsupLevel = 1;
      this.peakPopulation = INITIAL_POPULATION;
      this.shockIndex = 0;
      this.nextShock = SHOCK_ORDER[0];
      this.phase = "calm";
      const durs = getPhaseDurations(1);
      this.phaseDuration = durs.calm;
      this.phaseTimeLeft = durs.calm;
      this.ambientSpawnTimer = 0;
      this.shockOverlayGfx?.clear();
      this.shockWaveGfx?.clear();
      const baseAngles = [-Math.PI / 2, Math.PI / 6, 5 * Math.PI / 6];
      for (let i = 0; i < INITIAL_MOSS_PATCHES; i++) {
        const a = baseAngles[i] + 0.18;
        const r = 135;
        this.spawnMossPatch(Math.cos(a) * r, Math.sin(a) * r);
      }
      for (const p of this.mossPatches) {
        this.spawnResourceNear(p.x, p.y, "water");
        this.spawnResourceNear(p.x, p.y, "spore");
      }
      this.spawnResourceAt(0, 0, "water");
      const variants = ["coral", "lavender", "coral"];
      for (let i = 0; i < INITIAL_POPULATION; i++) {
        const a = i / INITIAL_POPULATION * Math.PI * 2 + 0.4;
        this.spawnTardigrade(Math.cos(a) * 65, Math.sin(a) * 65, variants[i % variants.length]);
      }
    }
    findMossPlacement() {
      let best = { x: 0, y: 0 };
      let bestDist = -1;
      for (let attempt = 0; attempt < 28; attempt++) {
        const a = Math.random() * Math.PI * 2;
        const r = 70 + Math.random() * (PETRI_RADIUS - 140);
        const cx = Math.cos(a) * r;
        const cy = Math.sin(a) * r;
        let minD = 9999;
        for (const m of this.mossPatches) {
          minD = Math.min(minD, import_phaser.default.Math.Distance.Between(cx, cy, m.x, m.y));
        }
        if (minD > bestDist) {
          bestDist = minD;
          best = { x: cx, y: cy };
        }
      }
      return best;
    }
    spawnMossPatch(x, y) {
      const baseScale = 0.25 + Math.random() * 0.04;
      const sprite = this.add.image(x, y, "moss_patch").setDepth(-5).setScale(0.02);
      sprite.setRotation(Math.random() * Math.PI * 2);
      this.tweens.add({
        targets: sprite,
        scale: baseScale,
        duration: 420,
        ease: "Back.easeOut"
      });
      const entity = {
        id: this.nextEntityId++,
        x,
        y,
        radius: 56,
        sprite,
        baseScale,
        phase: Math.random() * Math.PI * 2,
        sporeTimer: 2.2 + Math.random() * 2.5,
        waterTimer: 2.8 + Math.random() * 2.5
      };
      this.mossPatches.push(entity);
      return entity;
    }
    spawnResourceNear(cx, cy, kind) {
      const a = Math.random() * Math.PI * 2;
      const dist = 34 + Math.random() * 54;
      let rx = cx + Math.cos(a) * dist;
      let ry = cy + Math.sin(a) * dist;
      const len = Math.hypot(rx, ry);
      if (len > PETRI_RADIUS - 36) {
        rx = rx / len * (PETRI_RADIUS - 36);
        ry = ry / len * (PETRI_RADIUS - 36);
      }
      this.spawnResourceAt(rx, ry, kind);
    }
    spawnResourceAt(x, y, kind) {
      const maxOfKind = kind === "water" ? 14 : 14;
      const current = this.resources.filter((r) => r.kind === kind).length;
      if (current >= maxOfKind) return;
      const tex = kind === "water" ? "water_droplet" : "moss_spore";
      const baseScale = kind === "water" ? 0.135 : 0.135;
      const sprite = this.add.image(x, y, tex).setDepth(2).setScale(0.01);
      this.tweens.add({
        targets: sprite,
        scale: baseScale,
        duration: 280,
        ease: "Back.easeOut"
      });
      const entity = {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        value: kind === "water" ? 8 : 7,
        life: 0,
        maxLife: 28 + Math.random() * 10,
        sprite,
        baseScale,
        bobPhase: Math.random() * Math.PI * 2,
        claimedBy: null
      };
      this.resources.push(entity);
    }
    spawnTardigrade(x, y, variant) {
      const animKey = variant === "coral" ? "tardigrade_coral_walk" : "tardigrade_lavender_walk";
      const meta = this.animMeta[variant];
      const fallbackTex = variant === "coral" ? "tardigrade_active" : "tardigrade_lavender";
      const aura = this.add.circle(x, y, 30, 10414327, 0).setDepth(9);
      aura.setStrokeStyle(2.5, 9298165, 0);
      const sprite = meta.loaded ? this.add.sprite(x, y, `${animKey}__f000`).setDepth(10) : this.add.sprite(x, y, fallbackTex).setDepth(10);
      if (meta.loaded) {
        sprite.setOrigin(meta.origin[0], meta.origin[1]);
        sprite.setScale(1);
        sprite.play(animKey);
      } else {
        sprite.setOrigin(0.5, 0.5);
        sprite.setScale(0.32);
      }
      sprite.setInteractive({ useHandCursor: true });
      const hpBg = this.add.rectangle(x, y - 34, 38, 5, 2898496, 0.55).setDepth(20).setVisible(false);
      const hpFill = this.add.rectangle(x - 18, y - 34, 36, 3, 6476164, 1).setOrigin(0, 0.5).setDepth(21).setVisible(false);
      const entity = {
        id: this.nextEntityId++,
        variant,
        x,
        y,
        vx: 0,
        vy: 0,
        heading: Math.random() * Math.PI * 2,
        state: "active",
        transitionTimer: 0,
        transitionDuration: getTunTransitionSeconds(this.dsupLevel),
        hp: 100,
        maxHp: 100,
        hurtFlash: 0,
        wanderTarget: null,
        targetResourceId: null,
        shimmerPhase: Math.random() * Math.PI * 2,
        sprite,
        aura,
        hpBg,
        hpFill
      };
      sprite.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.sfx?.unlockAndStartBgm();
        this.toggleSingleTardigrade(entity);
      });
      this.tardigrades.push(entity);
      return entity;
    }
    toggleSingleTardigrade(t) {
      if (t.state === "active" || t.state === "rehydrating") {
        this.beginEnterTun(t);
        this.sfx?.playTunGlass();
      } else {
        if (this.tryBeginRehydrate(t)) {
          this.sfx?.playRehydrateSplash();
        } else {
          this.spawnFloatingText(t.x, t.y - 28, "Need Water!", "#d9781e");
          this.sfx?.playUiClick();
        }
      }
      this.emitHudSnapshot();
    }
    beginEnterTun(t) {
      t.state = "entering_tun";
      t.transitionDuration = getTunTransitionSeconds(this.dsupLevel);
      t.transitionTimer = t.transitionDuration;
      t.targetResourceId = null;
      this.spawnBurst(t.x, t.y, 10281975, 7);
    }
    tryBeginRehydrate(t) {
      const hasWater = this.water >= REHYDRATE_WATER_COST || this.phase === "recovery";
      if (!hasWater) return false;
      if (this.water >= REHYDRATE_WATER_COST) {
        this.water = Math.max(0, this.water - REHYDRATE_WATER_COST);
      }
      t.state = "rehydrating";
      t.transitionDuration = getTunTransitionSeconds(this.dsupLevel) * 0.85;
      t.transitionTimer = t.transitionDuration;
      this.spawnBurst(t.x, t.y, 6478312, 8);
      return true;
    }
    switchSpriteToTun(t) {
      t.sprite.stop();
      t.sprite.setTexture("tardigrade_tun");
      t.sprite.setOrigin(0.5, 0.5);
      t.sprite.setScale(0.24);
      t.sprite.setRotation(0);
      t.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
    }
    switchSpriteToActive(t) {
      const animKey = t.variant === "coral" ? "tardigrade_coral_walk" : "tardigrade_lavender_walk";
      const meta = this.animMeta[t.variant];
      if (meta.loaded) {
        t.sprite.setTexture(`${animKey}__f000`);
        t.sprite.setOrigin(meta.origin[0], meta.origin[1]);
        t.sprite.setScale(1);
        t.sprite.play(animKey);
      } else {
        t.sprite.setTexture(t.variant === "coral" ? "tardigrade_active" : "tardigrade_lavender");
        t.sprite.setOrigin(0.5, 0.5);
        t.sprite.setScale(0.32);
      }
      t.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
    }
    // ---- Main Simulation Step ----
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.pollGamepad();
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
      this.emitHudSnapshot();
    }
    stepSimulation(dt) {
      this.worldTime += dt;
      this.updateMossPatches(dt);
      this.updateResources(dt);
      this.updateTardigrades(dt);
      this.updateFloatingTexts(dt);
      if (this.screen === "playing") {
        this.updateCycle(dt);
        this.sfx?.updateMood(this.phase, this.nextShock, dt);
        this.drawShockAtmosphere(dt);
        this.score += dt * (1.2 + this.tardigrades.length * 0.35);
        if (this.hurtSfxCooldown > 0) this.hurtSfxCooldown -= dt;
        if (this.tardigrades.length === 0) {
          this.triggerGameOver();
        }
      } else {
        this.shockOverlayGfx.clear();
        this.shockWaveGfx.clear();
      }
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.1) {
        this.hudEmitAccum = 0;
        this.emitHudSnapshot();
      }
    }
    updateCycle(dt) {
      this.phaseTimeLeft -= dt;
      if (this.phase === "recovery") {
        this.water = Math.min(999, this.water + dt * (1.6 + this.mossPatches.length * 0.25));
        this.ambientSpawnTimer += dt;
        if (this.ambientSpawnTimer >= 0.7) {
          this.ambientSpawnTimer = 0;
          const p = this.mossPatches[Math.floor(Math.random() * this.mossPatches.length)];
          if (p) {
            this.spawnResourceNear(p.x, p.y, Math.random() < 0.62 ? "water" : "spore");
          }
        }
      }
      if (this.phaseTimeLeft <= 0) {
        const durs = getPhaseDurations(this.cycle);
        if (this.phase === "calm") {
          this.phase = "warning";
          this.phaseDuration = durs.warning;
          this.phaseTimeLeft = durs.warning;
          this.sfx?.playWarningPulse(this.nextShock, 0);
        } else if (this.phase === "warning") {
          this.phase = "shock";
          this.phaseDuration = durs.shock;
          this.phaseTimeLeft = durs.shock;
          this.shockWavePhase = 0;
          this.sfx?.playShockStart(this.nextShock);
        } else if (this.phase === "shock") {
          this.phase = "recovery";
          this.phaseDuration = durs.recovery;
          this.phaseTimeLeft = durs.recovery;
          this.ambientSpawnTimer = 0;
          this.cycle += 1;
          this.score += 100 + this.tardigrades.length * 25;
          this.eventsBus.emit("record", this.cycle - 1, Math.floor(this.score));
          this.sfx?.playRecoveryChime();
          for (const p of this.mossPatches) {
            this.spawnResourceNear(p.x, p.y, "water");
            if (Math.random() < 0.7) this.spawnResourceNear(p.x, p.y, "spore");
          }
          this.spawnFloatingText(0, -55, `Cycle ${this.cycle - 1} Survived!`, "#3bb6c4");
        } else {
          this.phase = "calm";
          const nextDurs = getPhaseDurations(this.cycle);
          this.phaseDuration = nextDurs.calm;
          this.phaseTimeLeft = nextDurs.calm;
          this.shockIndex = (this.shockIndex + 1) % SHOCK_ORDER.length;
          this.nextShock = SHOCK_ORDER[this.shockIndex];
        }
        this.emitHudSnapshot();
      }
    }
    updateMossPatches(dt) {
      const isDesiccation = this.screen === "playing" && this.phase === "shock" && this.nextShock === "desiccation";
      const isFreeze = this.screen === "playing" && this.phase === "shock" && this.nextShock === "freeze";
      const spawnMult = isDesiccation || isFreeze ? 0.18 : this.phase === "recovery" ? 1.8 : 1;
      for (const p of this.mossPatches) {
        p.phase += dt * 1.4;
        const pulse = 1 + Math.sin(p.phase) * 0.025;
        p.sprite.setScale(p.baseScale * pulse);
        p.sporeTimer -= dt * spawnMult;
        if (p.sporeTimer <= 0) {
          p.sporeTimer = 4.6 + Math.random() * 2.8;
          this.spawnResourceNear(p.x, p.y, "spore");
        }
        p.waterTimer -= dt * (isDesiccation ? 0 : spawnMult);
        if (p.waterTimer <= 0) {
          p.waterTimer = 4.4 + Math.random() * 2.8;
          this.spawnResourceNear(p.x, p.y, "water");
        }
      }
    }
    updateResources(dt) {
      const isDesiccation = this.screen === "playing" && this.phase === "shock" && this.nextShock === "desiccation";
      const retentionBonus = Math.max(0.45, 1 - (this.mossPatches.length - INITIAL_MOSS_PATCHES) * 0.09);
      for (let i = this.resources.length - 1; i >= 0; i--) {
        const r = this.resources[i];
        r.life += dt;
        r.bobPhase += dt * 3;
        if (isDesiccation && r.kind === "water") {
          r.life += dt * 5.2 * retentionBonus;
          const remainRatio = Math.max(0.2, 1 - r.life / r.maxLife);
          r.sprite.setScale(r.baseScale * remainRatio);
          if (Math.random() < dt * 2.2) {
            this.spawnBurst(r.x, r.y, 16774100, 2);
          }
        } else {
          const shimmer = 1 + Math.sin(r.bobPhase) * 0.06;
          r.sprite.setScale(r.baseScale * shimmer);
        }
        if (r.life >= r.maxLife) {
          r.sprite.destroy();
          this.resources.splice(i, 1);
        }
      }
    }
    updateTardigrades(dt) {
      const isShock = this.screen === "playing" && this.phase === "shock";
      const shockScale = 1 + (this.cycle - 1) * 0.14;
      const resilience = getShockResilienceMultiplier(this.dsupLevel);
      for (let i = this.tardigrades.length - 1; i >= 0; i--) {
        const t = this.tardigrades[i];
        t.shimmerPhase += dt * 4.2;
        if (t.hurtFlash > 0) {
          t.hurtFlash -= dt;
          if (t.hurtFlash <= 0) {
            t.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        }
        if (t.state === "entering_tun") {
          t.transitionTimer -= dt;
          const progress = 1 - Math.max(0, t.transitionTimer / Math.max(0.05, t.transitionDuration));
          t.aura.setPosition(t.x, t.y);
          t.aura.setFillStyle(10281975, 0.25 * progress);
          t.aura.setStrokeStyle(2.5, 7391208, 0.85);
          t.aura.setRadius(34 - progress * 8);
          if (isShock) {
            this.applyShockDamage(t, dt * 8 * shockScale * resilience);
          }
          if (t.transitionTimer <= 0) {
            t.state = "tun";
            this.switchSpriteToTun(t);
          }
        } else if (t.state === "tun") {
          const glow = 0.22 + Math.sin(t.shimmerPhase) * 0.12;
          t.aura.setPosition(t.x, t.y);
          t.aura.setFillStyle(11922682, glow);
          t.aura.setStrokeStyle(2.2, 15268863, 0.78);
          t.aura.setRadius(27 + Math.sin(t.shimmerPhase * 1.4) * 1.6);
          t.sprite.setPosition(t.x, t.y);
        } else if (t.state === "rehydrating") {
          t.transitionTimer -= dt;
          const progress = 1 - Math.max(0, t.transitionTimer / Math.max(0.05, t.transitionDuration));
          t.aura.setPosition(t.x, t.y);
          t.aura.setFillStyle(6478312, 0.28 * (1 - progress));
          t.aura.setStrokeStyle(2, 6478312, 0.7 * (1 - progress));
          t.aura.setRadius(24 + progress * 14);
          if (isShock) {
            this.applyShockDamage(t, dt * 10 * shockScale * resilience);
          }
          if (t.transitionTimer <= 0) {
            t.state = "active";
            t.aura.setFillStyle(10414327, 0);
            t.aura.setStrokeStyle(0, 9298165, 0);
            this.switchSpriteToActive(t);
          }
        } else {
          t.aura.setFillStyle(10414327, 0);
          t.aura.setStrokeStyle(0, 9298165, 0);
          if (this.screen === "playing") {
            this.water = Math.max(0, this.water - dt * 0.22);
            this.moss = Math.max(0, this.moss - dt * 0.14);
            if (isShock) {
              const baseDmg = this.nextShock === "uv" ? 24 : this.nextShock === "desiccation" ? 19 : 17;
              if (this.nextShock === "desiccation") {
                this.water = Math.max(0, this.water - dt * 1.4);
              }
              this.applyShockDamage(t, dt * baseDmg * shockScale * resilience);
            } else if (this.water > 5 && this.moss > 5 && t.hp < t.maxHp) {
              t.hp = Math.min(t.maxHp, t.hp + dt * 5.5);
            }
          }
          this.steerActiveTardigrade(t, dt, isShock && this.nextShock === "freeze");
        }
        const showHp = t.hp < t.maxHp - 1;
        t.hpBg.setVisible(showHp).setPosition(t.x, t.y - 34);
        t.hpFill.setVisible(showHp).setPosition(t.x - 18, t.y - 34).setDisplaySize(Math.max(1, 36 * (t.hp / t.maxHp)), 3);
        t.hpFill.setFillStyle(t.hp > 50 ? 6476164 : t.hp > 25 ? 15381319 : 15033171);
        if (t.hp <= 0) {
          this.spawnBurst(t.x, t.y, 15251652, 14);
          this.spawnFloatingText(t.x, t.y - 20, "Perished!", "#d4504c");
          t.sprite.destroy();
          t.aura.destroy();
          t.hpBg.destroy();
          t.hpFill.destroy();
          this.tardigrades.splice(i, 1);
        }
      }
    }
    applyShockDamage(t, dmg) {
      t.hp = Math.max(0, t.hp - dmg);
      if (t.hurtFlash <= 0) {
        t.hurtFlash = 0.22;
        const tint = SHOCK_INFO[this.nextShock].tint;
        t.sprite.setTint(tint).setTintMode(import_phaser.default.TintModes.FILL);
        if (this.hurtSfxCooldown <= 0) {
          this.hurtSfxCooldown = 0.42;
          this.sfx?.playHurt();
        }
      }
    }
    steerActiveTardigrade(t, dt, slowedByFreeze) {
      let targetRes = this.resources.find((r) => r.id === t.targetResourceId);
      if (!targetRes) {
        t.targetResourceId = null;
        const preferWater = this.water <= this.moss;
        let bestScore = Infinity;
        for (const r of this.resources) {
          if (r.claimedBy !== null && r.claimedBy !== t.id) continue;
          const d = import_phaser.default.Math.Distance.Between(t.x, t.y, r.x, r.y);
          const weight = preferWater && r.kind === "water" || !preferWater && r.kind === "spore" ? 0.72 : 1;
          const s = d * weight;
          if (s < bestScore) {
            bestScore = s;
            targetRes = r;
          }
        }
        if (targetRes) {
          targetRes.claimedBy = t.id;
          t.targetResourceId = targetRes.id;
        }
      }
      let tx = t.x;
      let ty = t.y;
      if (targetRes) {
        tx = targetRes.x;
        ty = targetRes.y;
      } else {
        if (!t.wanderTarget || import_phaser.default.Math.Distance.Between(t.x, t.y, t.wanderTarget.x, t.wanderTarget.y) < 22) {
          const a = Math.random() * Math.PI * 2;
          const rad = 40 + Math.random() * (PETRI_RADIUS - 85);
          t.wanderTarget = { x: Math.cos(a) * rad, y: Math.sin(a) * rad };
        }
        tx = t.wanderTarget.x;
        ty = t.wanderTarget.y;
      }
      const dx = tx - t.x;
      const dy = ty - t.y;
      const dist = Math.hypot(dx, dy);
      const maxSpeed = slowedByFreeze ? 32 : 76;
      if (dist > 4) {
        const desiredHeading = Math.atan2(dy, dx);
        const diff = import_phaser.default.Math.Angle.Wrap(desiredHeading - t.heading);
        t.heading += import_phaser.default.Math.Clamp(diff, -5.5 * dt, 5.5 * dt);
        const speed = Math.min(maxSpeed, dist * 3.5);
        t.vx = Math.cos(t.heading) * speed;
        t.vy = Math.sin(t.heading) * speed;
        t.x += t.vx * dt;
        t.y += t.vy * dt;
      }
      for (const other of this.tardigrades) {
        if (other.id === t.id) continue;
        const ox = t.x - other.x;
        const oy = t.y - other.y;
        const od = Math.hypot(ox, oy);
        if (od > 0.01 && od < 42) {
          const push = (42 - od) * 1.4 * dt;
          t.x += ox / od * push;
          t.y += oy / od * push;
        }
      }
      const rLen = Math.hypot(t.x, t.y);
      if (rLen > PETRI_RADIUS - 28) {
        t.x = t.x / rLen * (PETRI_RADIUS - 28);
        t.y = t.y / rLen * (PETRI_RADIUS - 28);
      }
      t.sprite.setPosition(t.x, t.y);
      t.sprite.setRotation(t.heading);
      const meta = this.animMeta[t.variant];
      if (meta.loaded && t.sprite.anims) {
        const speed = Math.hypot(t.vx, t.vy);
        const rate = import_phaser.default.Math.Clamp(speed * meta.cycleSeconds / (meta.strideHeights * 55), 0.65, 1.8);
        t.sprite.anims.timeScale = slowedByFreeze ? 0.5 : rate;
      }
      if (targetRes && import_phaser.default.Math.Distance.Between(t.x, t.y, targetRes.x, targetRes.y) < 30) {
        const idx = this.resources.findIndex((r) => r.id === targetRes.id);
        if (idx !== -1) {
          if (this.screen === "playing") {
            if (targetRes.kind === "water") {
              this.water = Math.min(999, this.water + targetRes.value);
              this.score += 5;
              this.spawnFloatingText(targetRes.x, targetRes.y - 14, `+${targetRes.value}`, "#2fa8b8");
              this.spawnBurst(targetRes.x, targetRes.y, 7397877, 8);
              this.sfx?.playForagePop(true);
            } else {
              this.moss = Math.min(999, this.moss + targetRes.value);
              this.score += 5;
              this.spawnFloatingText(targetRes.x, targetRes.y - 14, `+${targetRes.value}`, "#47a362");
              this.spawnBurst(targetRes.x, targetRes.y, 12838517, 8);
              this.sfx?.playForagePop(false);
            }
          }
          targetRes.sprite.destroy();
          this.resources.splice(idx, 1);
        }
        t.targetResourceId = null;
      }
    }
    drawShockAtmosphere(dt) {
      const ov = this.shockOverlayGfx;
      const wv = this.shockWaveGfx;
      ov.clear();
      wv.clear();
      if (this.phase === "calm") return;
      this.shockWavePhase += dt;
      if (this.phase === "warning") {
        const pulse = 0.08 + Math.abs(Math.sin(this.worldTime * 4.5)) * 0.1;
        const color = SHOCK_INFO[this.nextShock].tint;
        ov.lineStyle(10, color, pulse * 2.2);
        ov.strokeCircle(0, 0, PETRI_RADIUS + 8);
        return;
      }
      if (this.phase === "recovery") {
        const ringR = this.worldTime * 90 % PETRI_RADIUS;
        const alpha = Math.max(0, 0.24 * (1 - ringR / PETRI_RADIUS));
        wv.lineStyle(4, 6478312, alpha);
        wv.strokeCircle(0, 0, ringR);
        return;
      }
      if (this.nextShock === "desiccation") {
        const a = 0.16 + Math.sin(this.worldTime * 5) * 0.04;
        ov.fillStyle(16755003, a);
        ov.fillCircle(0, 0, PETRI_RADIUS + 14);
        for (let i = 0; i < 3; i++) {
          const y = -PETRI_RADIUS + (this.shockWavePhase * 110 + i * 240) % (PETRI_RADIUS * 2);
          wv.lineStyle(4, 16769692, 0.35);
          wv.beginPath();
          for (let x = -260; x <= 260; x += 26) {
            const wy = y + Math.sin(x * 0.03 + this.worldTime * 8) * 8;
            if (x === -260) wv.moveTo(x, wy);
            else wv.lineTo(x, wy);
          }
          wv.strokePath();
        }
      } else if (this.nextShock === "freeze") {
        const a = 0.16 + Math.sin(this.worldTime * 3.5) * 0.03;
        ov.fillStyle(7068661, a);
        ov.fillCircle(0, 0, PETRI_RADIUS + 14);
        wv.lineStyle(3, 14219519, 0.55);
        for (let i = 0; i < 16; i++) {
          const ang = i / 16 * Math.PI * 2 + Math.sin(this.worldTime) * 0.03;
          const inner = PETRI_RADIUS - 36 - i % 2 * 26;
          wv.beginPath();
          wv.moveTo(Math.cos(ang) * (PETRI_RADIUS + 10), Math.sin(ang) * (PETRI_RADIUS + 10));
          wv.lineTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
          wv.strokePath();
        }
      } else {
        const a = 0.15 + Math.abs(Math.sin(this.worldTime * 7)) * 0.12;
        ov.fillStyle(14240744, a);
        ov.fillCircle(0, 0, PETRI_RADIUS + 14);
        for (let i = 0; i < 2; i++) {
          const r = (this.shockWavePhase * 220 + i * 185) % (PETRI_RADIUS + 20);
          const alpha = Math.max(0, 0.55 * (1 - r / (PETRI_RADIUS + 20)));
          wv.lineStyle(6, 16168447, alpha);
          wv.strokeCircle(0, 0, r);
        }
      }
    }
    spawnBurst(x, y, color, count) {
      const emitter = this.add.particles(x, y, "soft_dot", {
        speed: { min: 25, max: 95 },
        scale: { start: 0.34, end: 0 },
        alpha: { start: 0.9, end: 0 },
        lifespan: 420,
        tint: color,
        emitting: false
      });
      emitter.setDepth(30);
      emitter.explode(count);
      this.time.delayedCall(480, () => emitter.destroy());
    }
    spawnFloatingText(x, y, label, color) {
      const text = this.add.text(x, y, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color,
        stroke: "#fcfaf2",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(50);
      this.floatingTexts.push({
        text,
        vy: -34,
        life: 0,
        maxLife: 1.05
      });
    }
    updateFloatingTexts(dt) {
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const f = this.floatingTexts[i];
        f.life += dt;
        f.text.y += f.vy * dt;
        f.text.setAlpha(Math.max(0, 1 - f.life / f.maxLife));
        if (f.life >= f.maxLife) {
          f.text.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
    }
    triggerGameOver() {
      this.screen = "gameover";
      const survived = Math.max(0, this.cycle - 1);
      this.bestCycles = Math.max(this.bestCycles, survived);
      this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
      this.eventsBus.emit("record", this.bestCycles, this.bestScore);
      this.emitHudSnapshot();
    }
    pollGamepad() {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const pressed = [
        Boolean(pad.buttons[0]?.pressed),
        Boolean(pad.buttons[1]?.pressed),
        Boolean(pad.buttons[2]?.pressed),
        Boolean(pad.buttons[3]?.pressed)
      ];
      if (pressed[0] && !this.prevGamepadButtons[0]) this.toggleAllTun();
      if (pressed[1] && !this.prevGamepadButtons[1]) this.hatchTardigrade();
      if (pressed[2] && !this.prevGamepadButtons[2]) this.expandMoss();
      if (pressed[3] && !this.prevGamepadButtons[3]) this.upgradeDsup();
      this.prevGamepadButtons = pressed;
    }
    emitHudSnapshot() {
      let activeCount = 0;
      let tunCount = 0;
      for (const t of this.tardigrades) {
        if (t.state === "tun" || t.state === "entering_tun") tunCount++;
        else activeCount++;
      }
      const maxPop = this.getMaxPopulation();
      const hatchCost = getHatchCost(this.tardigrades.length);
      const mossCost = getMossExpandCost(this.mossPatches.length);
      const dsupCost = getDsupUpgradeCost(this.dsupLevel);
      this.eventsBus.emit("hud", {
        screen: this.screen,
        water: this.water,
        moss: this.moss,
        population: this.tardigrades.length,
        activeCount,
        tunCount,
        maxPopulation: maxPop,
        cycle: this.cycle,
        score: this.score,
        phase: this.phase,
        nextShock: this.nextShock,
        phaseTimeLeft: this.phaseTimeLeft,
        phaseDuration: this.phaseDuration,
        dsupLevel: this.dsupLevel,
        mossCount: this.mossPatches.length,
        peakPopulation: this.peakPopulation,
        bestCycles: this.bestCycles,
        bestScore: this.bestScore,
        allTunned: activeCount === 0 && tunCount > 0,
        costs: {
          hatch: {
            ...hatchCost,
            canAfford: this.water >= hatchCost.water && this.moss >= hatchCost.moss,
            atCap: this.tardigrades.length >= maxPop
          },
          moss: {
            ...mossCost,
            canAfford: this.water >= mossCost.water && this.moss >= mossCost.moss,
            atCap: this.mossPatches.length >= MAX_MOSS_PATCHES
          },
          dsup: {
            ...dsupCost,
            canAfford: this.water >= dsupCost.water && this.moss >= dsupCost.moss,
            atMax: this.dsupLevel >= MAX_DSUP_LEVEL
          }
        }
      });
    }
  };

  // src/ui/HudController.ts
  var HudController = class extends eventemitter3_default {
    uiLayer;
    titleOverlay;
    gameoverOverlay;
    btnStart;
    btnRestart;
    btnMute;
    muteLabel;
    hudWater;
    hudMoss;
    hudPop;
    hudCycle;
    shockBanner;
    shockTitle;
    shockTimer;
    shockBarFill;
    shockSub;
    btnTunAll;
    tunAllLabel;
    tunAllSub;
    btnHatch;
    costHatch;
    btnMoss;
    costMoss;
    btnDsup;
    labelDsup;
    costDsup;
    titleRecord;
    goCycles;
    goScore;
    goPeak;
    goBest;
    lastScreen = "";
    constructor() {
      super();
      this.uiLayer = this.mustGet("ui-layer");
      this.titleOverlay = this.mustGet("title-overlay");
      this.gameoverOverlay = this.mustGet("gameover-overlay");
      this.btnStart = this.mustGet("btn-start");
      this.btnRestart = this.mustGet("btn-restart");
      this.btnMute = this.mustGet("btn-mute");
      this.muteLabel = this.mustGet("mute-label");
      this.hudWater = this.mustGet("hud-water");
      this.hudMoss = this.mustGet("hud-moss");
      this.hudPop = this.mustGet("hud-pop");
      this.hudCycle = this.mustGet("hud-cycle");
      this.shockBanner = this.mustGet("shock-banner");
      this.shockTitle = this.mustGet("shock-title");
      this.shockTimer = this.mustGet("shock-timer");
      this.shockBarFill = this.mustGet("shock-bar-fill");
      this.shockSub = this.mustGet("shock-sub");
      this.btnTunAll = this.mustGet("btn-tun-all");
      this.tunAllLabel = this.mustGet("tun-all-label");
      this.tunAllSub = this.mustGet("tun-all-sub");
      this.btnHatch = this.mustGet("btn-hatch");
      this.costHatch = this.mustGet("cost-hatch");
      this.btnMoss = this.mustGet("btn-moss");
      this.costMoss = this.mustGet("cost-moss");
      this.btnDsup = this.mustGet("btn-dsup");
      this.labelDsup = this.mustGet("label-dsup");
      this.costDsup = this.mustGet("cost-dsup");
      this.titleRecord = this.mustGet("title-record");
      this.goCycles = this.mustGet("go-cycles");
      this.goScore = this.mustGet("go-score");
      this.goPeak = this.mustGet("go-peak");
      this.goBest = this.mustGet("go-best");
      this.bindEvents();
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing HUD element: #${id}`);
      return el;
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        if (!this.btnStart.disabled) {
          this.emit("action", "start");
        }
      });
      this.btnRestart.addEventListener("click", () => {
        this.emit("action", "restart");
      });
      this.btnTunAll.addEventListener("click", () => {
        this.emit("action", "toggle-tun-all");
      });
      this.btnHatch.addEventListener("click", () => {
        this.emit("action", "hatch");
      });
      this.btnMoss.addEventListener("click", () => {
        this.emit("action", "expand-moss");
      });
      this.btnDsup.addEventListener("click", () => {
        this.emit("action", "upgrade-dsup");
      });
      this.btnMute.addEventListener("click", () => {
        this.emit("action", "toggle-mute");
      });
    }
    setReady(bestCycles) {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "START COLONY";
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      const controlHint = isTouch ? "Tap water bears or use TUN ALL to shelter" : "Click water bears or press SPACE to toggle Tun State";
      this.titleRecord.textContent = bestCycles > 0 ? `Best Survival: ${bestCycles} Cycles \u2022 ${controlHint}` : controlHint;
    }
    setMuted(muted) {
      this.muteLabel.textContent = muted ? "MUTED" : "SFX ON";
    }
    render(snap) {
      if (snap.screen !== this.lastScreen) {
        this.lastScreen = snap.screen;
        this.titleOverlay.classList.toggle("hud-hidden", snap.screen !== "title");
        this.uiLayer.classList.toggle("hud-hidden", snap.screen !== "playing");
        this.gameoverOverlay.classList.toggle("hud-hidden", snap.screen !== "gameover");
        if (snap.screen === "gameover") {
          this.goCycles.textContent = String(Math.max(0, snap.cycle - 1));
          this.goScore.textContent = String(Math.floor(snap.score));
          this.goPeak.textContent = String(snap.peakPopulation);
          this.goBest.textContent = String(snap.bestCycles);
        }
      }
      if (snap.screen !== "playing") return;
      this.hudWater.textContent = String(Math.floor(snap.water));
      this.hudMoss.textContent = String(Math.floor(snap.moss));
      this.hudPop.textContent = `${snap.population} / ${snap.maxPopulation}`;
      this.hudCycle.textContent = String(snap.cycle);
      const shockMeta = SHOCK_INFO[snap.nextShock];
      const pct = Math.max(
        0,
        Math.min(100, snap.phaseTimeLeft / Math.max(0.1, snap.phaseDuration) * 100)
      );
      this.shockTimer.textContent = `${Math.max(0, snap.phaseTimeLeft).toFixed(1)}s`;
      this.shockBarFill.style.width = `${pct.toFixed(1)}%`;
      this.shockBanner.className = "shock-banner";
      if (snap.phase === "calm") {
        this.shockBanner.classList.add("phase-calm");
        this.shockTitle.textContent = `CALM HABITAT \u2022 Next: ${shockMeta.shortName}`;
        this.shockSub.textContent = "Water bears are foraging moss spores & droplets";
        this.shockBarFill.style.background = "#4ea568";
      } else if (snap.phase === "warning") {
        this.shockBanner.classList.add("phase-warning");
        this.shockTitle.textContent = `INCOMING ${shockMeta.name}!`;
        this.shockSub.textContent = shockMeta.warningTip;
        this.shockBarFill.style.background = shockMeta.colorHex;
      } else if (snap.phase === "shock") {
        this.shockBanner.classList.add(`phase-shock-${snap.nextShock}`);
        this.shockTitle.textContent = `${shockMeta.name} ACTIVE`;
        this.shockSub.textContent = shockMeta.activeTip;
        this.shockBarFill.style.background = shockMeta.colorHex;
      } else {
        this.shockBanner.classList.add("phase-recovery");
        this.shockTitle.textContent = "RECOVERY \u2022 FRESH WATER RETURNING";
        this.shockSub.textContent = "Rehydrate your glass tuns to forage & grow!";
        this.shockBarFill.style.background = "#3bb6c4";
      }
      this.btnTunAll.classList.toggle("is-tunned", snap.allTunned);
      if (snap.allTunned) {
        this.tunAllLabel.textContent = "REHYDRATE ALL";
        this.tunAllSub.textContent = snap.phase === "shock" ? "Wait for shock to clear!" : `Wake ${snap.tunCount} glass tun${snap.tunCount === 1 ? "" : "s"}`;
      } else {
        this.tunAllLabel.textContent = "TUN ALL";
        this.tunAllSub.textContent = `Shield ${snap.activeCount} active bear${snap.activeCount === 1 ? "" : "s"}`;
      }
      this.btnHatch.disabled = !snap.costs.hatch.canAfford || snap.costs.hatch.atCap;
      this.costHatch.textContent = snap.costs.hatch.atCap ? "Expand Moss for space" : `${snap.costs.hatch.water} Water \u2022 ${snap.costs.hatch.moss} Moss`;
      this.btnMoss.disabled = !snap.costs.moss.canAfford || snap.costs.moss.atCap;
      this.costMoss.textContent = snap.costs.moss.atCap ? "Max Moss Reached" : `${snap.costs.moss.water} Water \u2022 ${snap.costs.moss.moss} Moss`;
      this.btnDsup.disabled = !snap.costs.dsup.canAfford || snap.costs.dsup.atMax;
      this.labelDsup.textContent = snap.dsupLevel >= MAX_DSUP_LEVEL ? `DSUP MAX (Lv.${snap.dsupLevel})` : `DSUP GLASS Lv.${snap.dsupLevel}`;
      this.costDsup.textContent = snap.costs.dsup.atMax ? "Max Glass Resilience" : `${snap.costs.dsup.water} Water \u2022 ${snap.costs.dsup.moss} Moss`;
    }
  };

  // src/main.ts
  var DEFAULT_RECORDS = {
    schemaVersion: 1,
    bestCycles: 0,
    bestScore: 0
  };
  async function waitForFonts() {
    if (!document.fonts?.ready) return;
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 1200))
    ]);
  }
  async function boot() {
    await waitForFonts();
    const saved = await loadState("tardigrade_records", DEFAULT_RECORDS);
    let bestCycles = Number.isFinite(saved?.bestCycles) ? saved.bestCycles : 0;
    let bestScore = Number.isFinite(saved?.bestScore) ? saved.bestScore : 0;
    const sound = new SoundEngine();
    void sound.preload();
    const hud = new HudController();
    hud.setMuted(sound.isMuted());
    const scene = new ColonyScene();
    scene.configure(sound, bestCycles, bestScore);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#eef4f0",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    scene.eventsBus.on("ready", () => {
      hud.setReady(bestCycles);
    });
    scene.eventsBus.on("hud", (snap) => {
      hud.render(snap);
    });
    scene.eventsBus.on("record", (cycles, score) => {
      const nextBestCycles = Math.max(bestCycles, cycles);
      const nextBestScore = Math.max(bestScore, score);
      if (nextBestCycles !== bestCycles || nextBestScore !== bestScore) {
        bestCycles = nextBestCycles;
        bestScore = nextBestScore;
        scene.updateBestRecords(bestCycles, bestScore);
        void saveState("tardigrade_records", {
          schemaVersion: 1,
          bestCycles,
          bestScore
        });
      }
    });
    hud.on("action", (action) => {
      if (action === "start" || action === "restart") {
        scene.startNewGame();
      } else if (action === "toggle-tun-all") {
        scene.toggleAllTun();
      } else if (action === "hatch") {
        scene.hatchTardigrade();
      } else if (action === "expand-moss") {
        scene.expandMoss();
      } else if (action === "upgrade-dsup") {
        scene.upgradeDsup();
      } else if (action === "toggle-mute") {
        hud.setMuted(sound.toggleMute());
      }
    });
    registerAutoSave(
      () => ({
        tardigrade_records: {
          schemaVersion: 1,
          bestCycles,
          bestScore
        }
      }),
      { intervalMs: 15e3 }
    );
    window.game = {
      get state() {
        return scene.getGameState();
      },
      sim(seconds) {
        scene.sim(seconds);
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      toggleAllTun() {
        scene.toggleAllTun();
      },
      startGame() {
        scene.startNewGame();
      },
      restartGame() {
        scene.startNewGame();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUxpbVRiaC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL1NvdW5kRW5naW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ29sb255U2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZ2FtZS9jb25zdGFudHMudHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4vYXVkaW8vU291bmRFbmdpbmUnO1xuaW1wb3J0IHsgQ29sb255U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Db2xvbnlTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB0eXBlIHsgU2F2ZWRSZWNvcmRzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEUzogU2F2ZWRSZWNvcmRzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0Q3ljbGVzOiAwLFxuICBiZXN0U2NvcmU6IDAsXG59O1xuXG5hc3luYyBmdW5jdGlvbiB3YWl0Rm9yRm9udHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmICghZG9jdW1lbnQuZm9udHM/LnJlYWR5KSByZXR1cm47XG4gIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMTIwMCkpLFxuICBdKTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgd2FpdEZvckZvbnRzKCk7XG5cbiAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRSZWNvcmRzPigndGFyZGlncmFkZV9yZWNvcmRzJywgREVGQVVMVF9SRUNPUkRTKTtcbiAgbGV0IGJlc3RDeWNsZXMgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQ/LmJlc3RDeWNsZXMpID8gc2F2ZWQuYmVzdEN5Y2xlcyA6IDA7XG4gIGxldCBiZXN0U2NvcmUgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQ/LmJlc3RTY29yZSkgPyBzYXZlZC5iZXN0U2NvcmUgOiAwO1xuXG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kRW5naW5lKCk7XG4gIHZvaWQgc291bmQucHJlbG9hZCgpO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKCk7XG4gIGh1ZC5zZXRNdXRlZChzb3VuZC5pc011dGVkKCkpO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IENvbG9ueVNjZW5lKCk7XG4gIHNjZW5lLmNvbmZpZ3VyZShzb3VuZCwgYmVzdEN5Y2xlcywgYmVzdFNjb3JlKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyNlZWY0ZjAnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgc2NlbmUuZXZlbnRzQnVzLm9uKCdyZWFkeScsICgpID0+IHtcbiAgICBodWQuc2V0UmVhZHkoYmVzdEN5Y2xlcyk7XG4gIH0pO1xuXG4gIHNjZW5lLmV2ZW50c0J1cy5vbignaHVkJywgKHNuYXApID0+IHtcbiAgICBodWQucmVuZGVyKHNuYXApO1xuICB9KTtcblxuICBzY2VuZS5ldmVudHNCdXMub24oJ3JlY29yZCcsIChjeWNsZXMsIHNjb3JlKSA9PiB7XG4gICAgY29uc3QgbmV4dEJlc3RDeWNsZXMgPSBNYXRoLm1heChiZXN0Q3ljbGVzLCBjeWNsZXMpO1xuICAgIGNvbnN0IG5leHRCZXN0U2NvcmUgPSBNYXRoLm1heChiZXN0U2NvcmUsIHNjb3JlKTtcbiAgICBpZiAobmV4dEJlc3RDeWNsZXMgIT09IGJlc3RDeWNsZXMgfHwgbmV4dEJlc3RTY29yZSAhPT0gYmVzdFNjb3JlKSB7XG4gICAgICBiZXN0Q3ljbGVzID0gbmV4dEJlc3RDeWNsZXM7XG4gICAgICBiZXN0U2NvcmUgPSBuZXh0QmVzdFNjb3JlO1xuICAgICAgc2NlbmUudXBkYXRlQmVzdFJlY29yZHMoYmVzdEN5Y2xlcywgYmVzdFNjb3JlKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCd0YXJkaWdyYWRlX3JlY29yZHMnLCB7XG4gICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgIGJlc3RDeWNsZXMsXG4gICAgICAgIGJlc3RTY29yZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgaHVkLm9uKCdhY3Rpb24nLCAoYWN0aW9uKSA9PiB7XG4gICAgaWYgKGFjdGlvbiA9PT0gJ3N0YXJ0JyB8fCBhY3Rpb24gPT09ICdyZXN0YXJ0Jykge1xuICAgICAgc2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSBlbHNlIGlmIChhY3Rpb24gPT09ICd0b2dnbGUtdHVuLWFsbCcpIHtcbiAgICAgIHNjZW5lLnRvZ2dsZUFsbFR1bigpO1xuICAgIH0gZWxzZSBpZiAoYWN0aW9uID09PSAnaGF0Y2gnKSB7XG4gICAgICBzY2VuZS5oYXRjaFRhcmRpZ3JhZGUoKTtcbiAgICB9IGVsc2UgaWYgKGFjdGlvbiA9PT0gJ2V4cGFuZC1tb3NzJykge1xuICAgICAgc2NlbmUuZXhwYW5kTW9zcygpO1xuICAgIH0gZWxzZSBpZiAoYWN0aW9uID09PSAndXBncmFkZS1kc3VwJykge1xuICAgICAgc2NlbmUudXBncmFkZURzdXAoKTtcbiAgICB9IGVsc2UgaWYgKGFjdGlvbiA9PT0gJ3RvZ2dsZS1tdXRlJykge1xuICAgICAgaHVkLnNldE11dGVkKHNvdW5kLnRvZ2dsZU11dGUoKSk7XG4gICAgfVxuICB9KTtcblxuICByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+ICh7XG4gICAgICB0YXJkaWdyYWRlX3JlY29yZHM6IHtcbiAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgYmVzdEN5Y2xlcyxcbiAgICAgICAgYmVzdFNjb3JlLFxuICAgICAgfSxcbiAgICB9KSxcbiAgICB7IGludGVydmFsTXM6IDE1MDAwIH0sXG4gICk7XG5cbiAgLy8gUmVnaXN0ZXIgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLmdldEdhbWVTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgc2NlbmUuc2ltKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgdG9nZ2xlQWxsVHVuKCkge1xuICAgICAgc2NlbmUudG9nZ2xlQWxsVHVuKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzY2VuZS5zdGFydE5ld0dhbWUoKTtcbiAgICB9LFxuICAgIHJlc3RhcnRHYW1lKCkge1xuICAgICAgc2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBDeWNsZVBoYXNlLCBTaG9ja1R5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZEVuZ2luZSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgcHVsc2VUaW1lciA9IDA7XG4gIHByaXZhdGUgcHVsc2VTdGVwID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0YXJkaWdyYWRlX3R1bl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbWljcm9zY29wZS5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlc3VsdC5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnBsYXlVaUNsaWNrKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVNb29kKHBoYXNlOiBDeWNsZVBoYXNlLCBzaG9ja1R5cGU6IFNob2NrVHlwZSwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBiZ21HYWluID0gdGhpcy5hdWRpby5iZ21HYWluO1xuICAgIGlmICghY3R4IHx8ICFiZ21HYWluIHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBpZiAocGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgdGhpcy5wdWxzZVRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMucHVsc2VUaW1lciA+PSAwLjg1KSB7XG4gICAgICAgIHRoaXMucHVsc2VUaW1lciA9IDA7XG4gICAgICAgIHRoaXMucGxheVdhcm5pbmdQdWxzZShzaG9ja1R5cGUsIHRoaXMucHVsc2VTdGVwKyspO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICdzaG9jaycpIHtcbiAgICAgIHRoaXMucHVsc2VUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLnB1bHNlVGltZXIgPj0gMS4xNSkge1xuICAgICAgICB0aGlzLnB1bHNlVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnBsYXlTaG9ja0FtYmllbnRQdWxzZShzaG9ja1R5cGUsIHRoaXMucHVsc2VTdGVwKyspO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnB1bHNlVGltZXIgPSAwO1xuICAgICAgdGhpcy5wdWxzZVN0ZXAgPSAwO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2Z4QnVzKCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Rm9yYWdlUG9wKGlzV2F0ZXI6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSBpc1dhdGVyID8gJ3NpbmUnIDogJ3RyaWFuZ2xlJztcblxuICAgIGNvbnN0IGJhc2UgPSBpc1dhdGVyID8gNDgwICsgTWF0aC5yYW5kb20oKSAqIDEyMCA6IDM0MCArIE1hdGgucmFuZG9tKCkgKiA5MDtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2UsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2UgKiAoaXNXYXRlciA/IDEuODUgOiAxLjQ1KSwgbm93ICsgMC4wOSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIG5vdyArIDAuMDE1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xMyk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjE0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VHVuR2xhc3MoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFsxMDQ2LjUsIDEzMTguNSwgMTU2Ny45OF07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDMyO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMSAtIGkgKiAwLjAyLCB0ICsgMC4wMSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSZWh5ZHJhdGVTcGxhc2goKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBmcmVxcyA9IFszOTIsIDUyMy4yNSwgNjU5LjI1XTtcbiAgICBmcmVxcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNDtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSAqIDAuODUsIHQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGZyZXEgKiAxLjE1LCB0ICsgMC4xMSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTIsIHQgKyAwLjAxOCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjIpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlXYXJuaW5nUHVsc2Uoc2hvY2tUeXBlOiBTaG9ja1R5cGUsIHN0ZXA6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgIGlmIChzaG9ja1R5cGUgPT09ICdkZXNpY2NhdGlvbicpIHtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IGYgPSBzdGVwICUgMiA9PT0gMCA/IDI5My42NiA6IDMyOS42MztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoZiAqIDEuMDYsIG5vdyArIDAuMjIpO1xuICAgIH0gZWxzZSBpZiAoc2hvY2tUeXBlID09PSAnZnJlZXplJykge1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCBmID0gc3RlcCAlIDIgPT09IDAgPyA4ODAgOiAxMTc0LjY2O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCBub3cpO1xuICAgIH0gZWxzZSB7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTEwMCwgbm93KTtcbiAgICAgIGNvbnN0IGYgPSBzdGVwICUgMiA9PT0gMCA/IDQ0MCA6IDU1NC4zNztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA2LCBub3cgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIyKTtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjI0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDgsIG5vdyArIDAuMDIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjYpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5U2hvY2tBbWJpZW50UHVsc2Uoc2hvY2tUeXBlOiBTaG9ja1R5cGUsIHN0ZXA6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHNob2NrVHlwZSA9PT0gJ3V2JyA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgY29uc3QgYmFzZSA9XG4gICAgICBzaG9ja1R5cGUgPT09ICdkZXNpY2NhdGlvbidcbiAgICAgICAgPyAxNDYuODNcbiAgICAgICAgOiBzaG9ja1R5cGUgPT09ICdmcmVlemUnXG4gICAgICAgICAgPyA3ODMuOTlcbiAgICAgICAgICA6IDIyMDtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2UgKiAoc3RlcCAlIDIgPT09IDAgPyAxIDogMS4xMiksIG5vdyk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA1NSwgbm93ICsgMC4wOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNDUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuNDgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTaG9ja1N0YXJ0KHNob2NrVHlwZTogU2hvY2tUeXBlKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gc2hvY2tUeXBlID09PSAndXYnID8gJ3Nhd3Rvb3RoJyA6ICd0cmlhbmdsZSc7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShzaG9ja1R5cGUgPT09ICdmcmVlemUnID8gMjIwMCA6IDkwMCwgbm93KTtcblxuICAgIGNvbnN0IHN0YXJ0RiA9IHNob2NrVHlwZSA9PT0gJ2ZyZWV6ZScgPyA5ODAgOiBzaG9ja1R5cGUgPT09ICd1dicgPyA1MjAgOiAyNjA7XG4gICAgY29uc3QgZW5kRiA9IHNob2NrVHlwZSA9PT0gJ2ZyZWV6ZScgPyAzMjAgOiBzaG9ja1R5cGUgPT09ICd1dicgPyAxNDAgOiAxMTA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShzdGFydEYsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGVuZEYsIG5vdyArIDAuNDUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCBub3cgKyAwLjA0KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC41KTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC41Mik7XG4gIH1cblxuICBwdWJsaWMgcGxheVJlY292ZXJ5Q2hpbWUoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XS5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNzU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCB0ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjM1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zOCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNyYWZ0KGtpbmQ6ICdoYXRjaCcgfCAnbW9zcycgfCAnZHN1cCcpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IHNlcSA9XG4gICAgICBraW5kID09PSAnaGF0Y2gnXG4gICAgICAgID8gWzQ0MCwgNTU0LjM3LCA2NTkuMjVdXG4gICAgICAgIDoga2luZCA9PT0gJ21vc3MnXG4gICAgICAgICAgPyBbMzI5LjYzLCA0NDAsIDUyMy4yNV1cbiAgICAgICAgICA6IFs1ODcuMzMsIDg4MCwgMTE3NC42Nl07XG4gICAgc2VxLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0ga2luZCA9PT0gJ2RzdXAnID8gJ3NpbmUnIDogJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNTU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEzLCB0ICsgMC4wMTIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI0KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4yNik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUh1cnQoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTEwLCBub3cgKyAwLjE0KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIG5vdyArIDAuMDE1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xNyk7XG4gIH1cblxuICBwdWJsaWMgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0ODAsIG5vdyArIDAuMDQ1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDksIG5vdyArIDAuMDA4KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBCQVNFX01BWF9QT1AsXG4gIGdldERzdXBVcGdyYWRlQ29zdCxcbiAgZ2V0SGF0Y2hDb3N0LFxuICBnZXRNb3NzRXhwYW5kQ29zdCxcbiAgZ2V0UGhhc2VEdXJhdGlvbnMsXG4gIGdldFNob2NrUmVzaWxpZW5jZU11bHRpcGxpZXIsXG4gIGdldFR1blRyYW5zaXRpb25TZWNvbmRzLFxuICBJTklUSUFMX01PU1MsXG4gIElOSVRJQUxfTU9TU19QQVRDSEVTLFxuICBJTklUSUFMX1BPUFVMQVRJT04sXG4gIElOSVRJQUxfV0FURVIsXG4gIE1BWF9EU1VQX0xFVkVMLFxuICBNQVhfTU9TU19QQVRDSEVTLFxuICBQRVRSSV9SQURJVVMsXG4gIFBPUF9QRVJfRVhUUkFfTU9TUyxcbiAgUkVIWURSQVRFX1dBVEVSX0NPU1QsXG4gIFNIT0NLX0lORk8sXG59IGZyb20gJy4uL2dhbWUvY29uc3RhbnRzJztcbmltcG9ydCB0eXBlIHtcbiAgQ3ljbGVQaGFzZSxcbiAgSHVkU25hcHNob3QsXG4gIFNjcmVlblN0YXRlLFxuICBTaG9ja1R5cGUsXG4gIFRhcmRpZ3JhZGVTdGF0ZSxcbiAgVGFyZGlncmFkZVZhcmlhbnQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgU291bmRFbmdpbmUgfSBmcm9tICcuLi9hdWRpby9Tb3VuZEVuZ2luZSc7XG5cbmludGVyZmFjZSBNb3NzUGF0Y2hFbnRpdHkge1xuICBpZDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BvcmVUaW1lcjogbnVtYmVyO1xuICB3YXRlclRpbWVyOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSZXNvdXJjZUVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIGtpbmQ6ICd3YXRlcicgfCAnc3BvcmUnO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdmFsdWU6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgYm9iUGhhc2U6IG51bWJlcjtcbiAgY2xhaW1lZEJ5OiBudW1iZXIgfCBudWxsO1xufVxuXG5pbnRlcmZhY2UgVGFyZGlncmFkZUVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIHZhcmlhbnQ6IFRhcmRpZ3JhZGVWYXJpYW50O1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgaGVhZGluZzogbnVtYmVyO1xuICBzdGF0ZTogVGFyZGlncmFkZVN0YXRlO1xuICB0cmFuc2l0aW9uVGltZXI6IG51bWJlcjtcbiAgdHJhbnNpdGlvbkR1cmF0aW9uOiBudW1iZXI7XG4gIGhwOiBudW1iZXI7XG4gIG1heEhwOiBudW1iZXI7XG4gIGh1cnRGbGFzaDogbnVtYmVyO1xuICB3YW5kZXJUYXJnZXQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGw7XG4gIHRhcmdldFJlc291cmNlSWQ6IG51bWJlciB8IG51bGw7XG4gIHNoaW1tZXJQaGFzZTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGF1cmE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGhwQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGhwRmlsbDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nVGV4dCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFuaW1NYW5pZmVzdCB7XG4gIG9yaWdpbj86IFtudW1iZXIsIG51bWJlcl07XG4gIGN5Y2xlU2Vjb25kcz86IG51bWJlcjtcbiAgc3RyaWRlSGVpZ2h0cz86IG51bWJlcjtcbn1cblxuY29uc3QgU0hPQ0tfT1JERVI6IFNob2NrVHlwZVtdID0gWydkZXNpY2NhdGlvbicsICdmcmVlemUnLCAndXYnXTtcblxuZXhwb3J0IGNsYXNzIENvbG9ueVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHJlYWRvbmx5IGV2ZW50c0J1cyA9IG5ldyBFdmVudEVtaXR0ZXI8e1xuICAgIGh1ZDogKHNuYXA6IEh1ZFNuYXBzaG90KSA9PiB2b2lkO1xuICAgIHJlYWR5OiAoKSA9PiB2b2lkO1xuICAgIHJlY29yZDogKGN5Y2xlczogbnVtYmVyLCBzY29yZTogbnVtYmVyKSA9PiB2b2lkO1xuICB9PigpO1xuXG4gIHByaXZhdGUgc2Z4ITogU291bmRFbmdpbmU7XG4gIHByaXZhdGUgYmVzdEN5Y2xlcyA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcblxuICAvLyBDb3JlIHNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3YXRlciA9IElOSVRJQUxfV0FURVI7XG4gIHByaXZhdGUgbW9zcyA9IElOSVRJQUxfTU9TUztcbiAgcHJpdmF0ZSBjeWNsZSA9IDE7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHBoYXNlOiBDeWNsZVBoYXNlID0gJ2NhbG0nO1xuICBwcml2YXRlIG5leHRTaG9jazogU2hvY2tUeXBlID0gJ2Rlc2ljY2F0aW9uJztcbiAgcHJpdmF0ZSBzaG9ja0luZGV4ID0gMDtcbiAgcHJpdmF0ZSBwaGFzZVRpbWVMZWZ0ID0gMTQ7XG4gIHByaXZhdGUgcGhhc2VEdXJhdGlvbiA9IDE0O1xuICBwcml2YXRlIGRzdXBMZXZlbCA9IDE7XG4gIHByaXZhdGUgcGVha1BvcHVsYXRpb24gPSBJTklUSUFMX1BPUFVMQVRJT047XG5cbiAgLy8gRW50aXRpZXNcbiAgcHJpdmF0ZSBuZXh0RW50aXR5SWQgPSAxO1xuICBwcml2YXRlIG1vc3NQYXRjaGVzOiBNb3NzUGF0Y2hFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHJlc291cmNlczogUmVzb3VyY2VFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHRhcmRpZ3JhZGVzOiBUYXJkaWdyYWRlRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ1RleHRzOiBGbG9hdGluZ1RleHRbXSA9IFtdO1xuXG4gIC8vIFZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJldGljbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2hvY2tPdmVybGF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNob2NrV2F2ZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3b3JsZFRpbWUgPSAwO1xuICBwcml2YXRlIGh1ZEVtaXRBY2N1bSA9IDA7XG4gIHByaXZhdGUgYW1iaWVudFNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHNob2NrV2F2ZVBoYXNlID0gMDtcbiAgcHJpdmF0ZSBodXJ0U2Z4Q29vbGRvd24gPSAwO1xuXG4gIC8vIEFuaW1hdGlvbiBtZXRhZGF0YVxuICBwcml2YXRlIGFuaW1NZXRhOiBSZWNvcmQ8VGFyZGlncmFkZVZhcmlhbnQsIHsgbG9hZGVkOiBib29sZWFuOyBvcmlnaW46IFtudW1iZXIsIG51bWJlcl07IGN5Y2xlU2Vjb25kczogbnVtYmVyOyBzdHJpZGVIZWlnaHRzOiBudW1iZXIgfT4gPSB7XG4gICAgY29yYWw6IHsgbG9hZGVkOiBmYWxzZSwgb3JpZ2luOiBbMC41LCAwLjVdLCBjeWNsZVNlY29uZHM6IDAuNywgc3RyaWRlSGVpZ2h0czogMC45IH0sXG4gICAgbGF2ZW5kZXI6IHsgbG9hZGVkOiBmYWxzZSwgb3JpZ2luOiBbMC41LCAwLjVdLCBjeWNsZVNlY29uZHM6IDAuNywgc3RyaWRlSGVpZ2h0czogMC45IH0sXG4gIH07XG5cbiAgLy8gSW5wdXQgaGFuZGxlcnNcbiAgcHJpdmF0ZSBzcGFjZUtleT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtmYWxzZSwgZmFsc2UsIGZhbHNlLCBmYWxzZV07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDb2xvbnlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlKHNvdW5kOiBTb3VuZEVuZ2luZSwgYmVzdEN5Y2xlczogbnVtYmVyLCBiZXN0U2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2Z4ID0gc291bmQ7XG4gICAgdGhpcy5iZXN0Q3ljbGVzID0gYmVzdEN5Y2xlcztcbiAgICB0aGlzLmJlc3RTY29yZSA9IGJlc3RTY29yZTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVCZXN0UmVjb3JkcyhiZXN0Q3ljbGVzOiBudW1iZXIsIGJlc3RTY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iZXN0Q3ljbGVzID0gTWF0aC5tYXgodGhpcy5iZXN0Q3ljbGVzLCBiZXN0Q3ljbGVzKTtcbiAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCBiZXN0U2NvcmUpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtaWNyb3Njb3BlX3NsaWRlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9taWNyb3Njb3BlX3NsaWRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGFyZGlncmFkZV9hY3RpdmUnLCAnYXNzZXRzL3Nwcml0ZXMvdGFyZGlncmFkZV9hY3RpdmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0YXJkaWdyYWRlX2xhdmVuZGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3RhcmRpZ3JhZGVfbGF2ZW5kZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0YXJkaWdyYWRlX3R1bicsICdhc3NldHMvc3ByaXRlcy90YXJkaWdyYWRlX3R1bi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vc3NfcGF0Y2gnLCAnYXNzZXRzL3Nwcml0ZXMvbW9zc19wYXRjaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dhdGVyX2Ryb3BsZXQnLCAnYXNzZXRzL3Nwcml0ZXMvd2F0ZXJfZHJvcGxldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vc3Nfc3BvcmUnLCAnYXNzZXRzL3Nwcml0ZXMvbW9zc19zcG9yZS5wbmcnKTtcblxuICAgIC8vIExvYWQgdmlkZW8tZ2VuZXJhdGVkIHRhcmRpZ3JhZGUgd2FsayBwYWNrc1xuICAgIHRoaXMubG9hZC5wYWNrKCd0YXJkaWdyYWRlX2NvcmFsX3dhbGtfcGFjaycsICdhc3NldHMvdGFyZGlncmFkZV9jb3JhbF93YWxrL3BhY2suanNvbicpO1xuICAgIHRoaXMubG9hZC5wYWNrKCd0YXJkaWdyYWRlX2xhdmVuZGVyX3dhbGtfcGFjaycsICdhc3NldHMvdGFyZGlncmFkZV9sYXZlbmRlcl93YWxrL3BhY2suanNvbicpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZWFkIGFuaW1hdGlvbiBtYW5pZmVzdHMgaWYgbG9hZGVkXG4gICAgdGhpcy5wYXJzZUFuaW1NYW5pZmVzdCgnY29yYWwnLCAndGFyZGlncmFkZV9jb3JhbF93YWxrJyk7XG4gICAgdGhpcy5wYXJzZUFuaW1NYW5pZmVzdCgnbGF2ZW5kZXInLCAndGFyZGlncmFkZV9sYXZlbmRlcl93YWxrJyk7XG5cbiAgICAvLyBTb2Z0IGdsb3dpbmcgcGFydGljbGUgZG90IHRleHR1cmVcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzb2Z0X2RvdCcpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSgxNiwgMTYsIDE0KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzb2Z0X2RvdCcsIDMyLCAzMik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGltYWdlIGNlbnRlcmVkIGF0IHdvcmxkICgwLDApXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21pY3Jvc2NvcGVfc2xpZGUnKS5zZXREZXB0aCgtMjApO1xuXG4gICAgLy8gU3VidGxlIGdlb21ldHJpYyBwZXRyaS1kaXNoIHJpbmdzXG4gICAgdGhpcy5yZXRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgtMTUpO1xuICAgIHRoaXMuZHJhd1BldHJpUmV0aWNsZSgpO1xuXG4gICAgLy8gU2hvY2sgYXRtb3NwaGVyZSBvdmVybGF5cyAoaW4gd29ybGQgc3BhY2UsIGNvdmVyaW5nIGRpc2ggY2xlYW5seSlcbiAgICB0aGlzLnNob2NrT3ZlcmxheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDApO1xuICAgIHRoaXMuc2hvY2tXYXZlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0Mik7XG5cbiAgICAvLyBDYW1lcmEgY2VudGVyZWQgb24gKDAsMClcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5jZW50ZXJPbigwLCAwKTtcblxuICAgIC8vIEtleWJvYXJkIGJpbmRpbmdcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5zcGFjZUtleSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSk7XG4gICAgICB0aGlzLnNwYWNlS2V5Lm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMudG9nZ2xlQWxsVHVuKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy51cGRhdGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gQ2xlYW4gdGVhcmRvd24gb24gc2h1dGRvd25cbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zcGFjZUtleSkge1xuICAgICAgICB0aGlzLnNwYWNlS2V5LnJlbW92ZUFsbExpc3RlbmVycygpO1xuICAgICAgICB0aGlzLnNwYWNlS2V5ID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU3Bhd24gbGl2ZSBhbmltYXRlZCBwcmV2aWV3IGNvbG9ueSBpbW1lZGlhdGVseSBiZWhpbmQgVGl0bGUgT3ZlcmxheVxuICAgIHRoaXMucmVzZXRXb3JsZEVudGl0aWVzKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuZW1pdEh1ZFNuYXBzaG90KCk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgncmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgcGFyc2VBbmltTWFuaWZlc3QodmFyaWFudDogVGFyZGlncmFkZVZhcmlhbnQsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QganNvbiA9IHRoaXMuY2FjaGUuanNvbi5nZXQoYCR7a2V5fV9fYW5pbXNgKSBhcyBBbmltTWFuaWZlc3QgfCB1bmRlZmluZWQ7XG4gICAgaWYgKHRoaXMuYW5pbXMuZXhpc3RzKGtleSkpIHtcbiAgICAgIHRoaXMuYW5pbU1ldGFbdmFyaWFudF0gPSB7XG4gICAgICAgIGxvYWRlZDogdHJ1ZSxcbiAgICAgICAgb3JpZ2luOiBqc29uPy5vcmlnaW4gPz8gWzAuNSwgMC41XSxcbiAgICAgICAgY3ljbGVTZWNvbmRzOiBqc29uPy5jeWNsZVNlY29uZHMgPz8gMC43LFxuICAgICAgICBzdHJpZGVIZWlnaHRzOiBqc29uPy5zdHJpZGVIZWlnaHRzID8/IDAuOSxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGV0cmlSZXRpY2xlKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnJldGljbGVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gT3V0ZXIgcGV0cmkgcmltXG4gICAgZy5saW5lU3R5bGUoMywgMHg3YmExYTYsIDAuMzUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIFBFVFJJX1JBRElVUyArIDEwKTtcblxuICAgIGcubGluZVN0eWxlKDEuNSwgMHg4ZmI1YmEsIDAuMjUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIFBFVFJJX1JBRElVUyAtIDYpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIFBFVFJJX1JBRElVUyAqIDAuNjIpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIFBFVFJJX1JBRElVUyAqIDAuMjgpO1xuXG4gICAgLy8gQ29tcGFzcyByZXRpY2xlIHRpY2tzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyAzNikgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGxlbiA9IGkgJSAzID09PSAwID8gMTQgOiA3O1xuICAgICAgY29uc3QgcjEgPSBQRVRSSV9SQURJVVMgKyAxMDtcbiAgICAgIGNvbnN0IHIyID0gcjEgKyBsZW47XG4gICAgICBnLmxpbmVTdHlsZShpICUgMyA9PT0gMCA/IDIgOiAxLCAweDdiYTFhNiwgMC4yOCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oTWF0aC5jb3MoYSkgKiByMSwgTWF0aC5zaW4oYSkgKiByMSk7XG4gICAgICBnLmxpbmVUbyhNYXRoLmNvcyhhKSAqIHIyLCBNYXRoLnNpbihhKSAqIHIyKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbWVyYXM/Lm1haW4gfHwgd2lkdGggPD0gMCB8fCBoZWlnaHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIHZlcnRpY2FsIHNwYWNlIGZvciB0b3AgSFVEICsgc2hvY2sgYmFubmVyIGFuZCBib3R0b20gYWN0aW9uIGJhclxuICAgIGNvbnN0IGlzU2hvcnQgPSBoZWlnaHQgPCA0ODA7XG4gICAgY29uc3QgdmVydGljYWxSZXNlcnZlID0gaXNTaG9ydCA/IDEyOCA6IDE5NjtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMjIwLCBoZWlnaHQgLSB2ZXJ0aWNhbFJlc2VydmUpO1xuICAgIGNvbnN0IHVzYWJsZVcgPSBNYXRoLm1heCgyNjAsIHdpZHRoIC0gMzIpO1xuXG4gICAgY29uc3QgZGlzaERpYW1ldGVyID0gKFBFVFJJX1JBRElVUyArIDgpICogMjtcbiAgICBjb25zdCB6b29tID0gTWF0aC5taW4odXNhYmxlVyAvIGRpc2hEaWFtZXRlciwgdXNhYmxlSCAvIGRpc2hEaWFtZXRlcikgKiAxLjE0O1xuICAgIGNvbnN0IGNsYW1wZWRab29tID0gUGhhc2VyLk1hdGguQ2xhbXAoem9vbSwgMC40NCwgMS40OCk7XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKGNsYW1wZWRab29tKTtcbiAgICAvLyBTbGlnaHRseSBvZmZzZXQgY2FtZXJhIFkgc28gcGV0cmkgZGlzaCBzaXRzIGNlbnRlcmVkIGJldHdlZW4gdG9wIGJhbm5lciBhbmQgYm90dG9tIGJhclxuICAgIGNvbnN0IHlPZmZzZXQgPSBpc1Nob3J0ID8gLTQgOiAtMTQ7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uY2VudGVyT24oMCwgeU9mZnNldCk7XG5cbiAgICAvLyBTY2FsZSBiYWNrZ3JvdW5kIGltYWdlIHRvIGFsd2F5cyBjb3ZlciBmdWxsIHZpc2libGUgdmlld3BvcnRcbiAgICBpZiAodGhpcy5iZ0ltYWdlICYmIHRoaXMuYmdJbWFnZS53aWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IHZpZXdXID0gd2lkdGggLyBjbGFtcGVkWm9vbTtcbiAgICAgIGNvbnN0IHZpZXdIID0gaGVpZ2h0IC8gY2xhbXBlZFpvb207XG4gICAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodmlld1cgLyB0aGlzLmJnSW1hZ2Uud2lkdGgsIHZpZXdIIC8gdGhpcy5iZ0ltYWdlLmhlaWdodCkgKiAxLjA2O1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKDAsIHlPZmZzZXQpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0gUHVibGljIEdhbWUgQ29udHJvbHMgLS0tLVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zZng/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zZng/LnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5yZXNldFdvcmxkRW50aXRpZXMoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdEh1ZFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBwdWJsaWMgZ2V0TWF4UG9wdWxhdGlvbigpOiBudW1iZXIge1xuICAgIGNvbnN0IGV4dHJhTW9zcyA9IE1hdGgubWF4KDAsIHRoaXMubW9zc1BhdGNoZXMubGVuZ3RoIC0gSU5JVElBTF9NT1NTX1BBVENIRVMpO1xuICAgIHJldHVybiBCQVNFX01BWF9QT1AgKyBleHRyYU1vc3MgKiBQT1BfUEVSX0VYVFJBX01PU1M7XG4gIH1cblxuICBwdWJsaWMgZ2V0R2FtZVN0YXRlKCkge1xuICAgIGxldCBhY3RpdmVDb3VudCA9IDA7XG4gICAgbGV0IHR1bkNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50YXJkaWdyYWRlcykge1xuICAgICAgaWYgKHQuc3RhdGUgPT09ICd0dW4nIHx8IHQuc3RhdGUgPT09ICdlbnRlcmluZ190dW4nKSB0dW5Db3VudCsrO1xuICAgICAgZWxzZSBhY3RpdmVDb3VudCsrO1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiBNYXRoLmZsb29yKHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IHRoaXMudGFyZGlncmFkZXMubGVuZ3RoLFxuICAgICAgY3ljbGU6IHRoaXMuY3ljbGUsXG4gICAgICB3YXRlcjogTWF0aC5mbG9vcih0aGlzLndhdGVyKSxcbiAgICAgIG1vc3M6IE1hdGguZmxvb3IodGhpcy5tb3NzKSxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgbmV4dFNob2NrOiB0aGlzLm5leHRTaG9jayxcbiAgICAgIGRzdXBMZXZlbDogdGhpcy5kc3VwTGV2ZWwsXG4gICAgICBtb3NzQ291bnQ6IHRoaXMubW9zc1BhdGNoZXMubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGFjdGl2ZUNvdW50LFxuICAgICAgICB0dW5Db3VudCxcbiAgICAgICAgdG90YWw6IHRoaXMudGFyZGlncmFkZXMubGVuZ3RoLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUFsbFR1bigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnRhcmRpZ3JhZGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIHRoaXMuc2Z4Py51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgYW55QWN0aXZlID0gdGhpcy50YXJkaWdyYWRlcy5zb21lKFxuICAgICAgKHQpID0+IHQuc3RhdGUgPT09ICdhY3RpdmUnIHx8IHQuc3RhdGUgPT09ICdyZWh5ZHJhdGluZycsXG4gICAgKTtcbiAgICBpZiAoYW55QWN0aXZlKSB7XG4gICAgICBsZXQgY291bnQgPSAwO1xuICAgICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGFyZGlncmFkZXMpIHtcbiAgICAgICAgaWYgKHQuc3RhdGUgPT09ICdhY3RpdmUnIHx8IHQuc3RhdGUgPT09ICdyZWh5ZHJhdGluZycpIHtcbiAgICAgICAgICB0aGlzLmJlZ2luRW50ZXJUdW4odCk7XG4gICAgICAgICAgY291bnQrKztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGNvdW50ID4gMCkgdGhpcy5zZng/LnBsYXlUdW5HbGFzcygpO1xuICAgIH0gZWxzZSB7XG4gICAgICBsZXQgd29rZSA9IDA7XG4gICAgICBsZXQgbGFja2VkV2F0ZXIgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRhcmRpZ3JhZGVzKSB7XG4gICAgICAgIGlmICh0LnN0YXRlID09PSAndHVuJyB8fCB0LnN0YXRlID09PSAnZW50ZXJpbmdfdHVuJykge1xuICAgICAgICAgIGlmICh0aGlzLnRyeUJlZ2luUmVoeWRyYXRlKHQpKSB7XG4gICAgICAgICAgICB3b2tlKys7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGxhY2tlZFdhdGVyID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICh3b2tlID4gMCkge1xuICAgICAgICB0aGlzLnNmeD8ucGxheVJlaHlkcmF0ZVNwbGFzaCgpO1xuICAgICAgfSBlbHNlIGlmIChsYWNrZWRXYXRlcikge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KDAsIC0zMCwgJ05lZWQgV2F0ZXIgdG8gUmVoeWRyYXRlIScsICcjZDk3ODFlJyk7XG4gICAgICAgIHRoaXMuc2Z4Py5wbGF5VWlDbGljaygpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmVtaXRIdWRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIGhhdGNoVGFyZGlncmFkZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2Z4Py51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IG1heFBvcCA9IHRoaXMuZ2V0TWF4UG9wdWxhdGlvbigpO1xuICAgIGlmICh0aGlzLnRhcmRpZ3JhZGVzLmxlbmd0aCA+PSBtYXhQb3ApIHJldHVybjtcblxuICAgIGNvbnN0IGNvc3QgPSBnZXRIYXRjaENvc3QodGhpcy50YXJkaWdyYWRlcy5sZW5ndGgpO1xuICAgIGlmICh0aGlzLndhdGVyIDwgY29zdC53YXRlciB8fCB0aGlzLm1vc3MgPCBjb3N0Lm1vc3MpIHJldHVybjtcblxuICAgIHRoaXMud2F0ZXIgLT0gY29zdC53YXRlcjtcbiAgICB0aGlzLm1vc3MgLT0gY29zdC5tb3NzO1xuICAgIHRoaXMuc2NvcmUgKz0gMzU7XG5cbiAgICBjb25zdCBwYXRjaCA9IHRoaXMubW9zc1BhdGNoZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogdGhpcy5tb3NzUGF0Y2hlcy5sZW5ndGgpXTtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICBjb25zdCBzeCA9IChwYXRjaCA/IHBhdGNoLnggOiAwKSArIE1hdGguY29zKGFuZ2xlKSAqIDM1O1xuICAgIGNvbnN0IHN5ID0gKHBhdGNoID8gcGF0Y2gueSA6IDApICsgTWF0aC5zaW4oYW5nbGUpICogMzU7XG5cbiAgICBjb25zdCB2YXJpYW50OiBUYXJkaWdyYWRlVmFyaWFudCA9IHRoaXMudGFyZGlncmFkZXMubGVuZ3RoICUgMiA9PT0gMCA/ICdjb3JhbCcgOiAnbGF2ZW5kZXInO1xuICAgIGNvbnN0IGJlYXIgPSB0aGlzLnNwYXduVGFyZGlncmFkZShzeCwgc3ksIHZhcmlhbnQpO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2hvY2snKSB7XG4gICAgICAvLyBTcGF3bmVkIHNhZmVseSBpbnRvIHR1biBpZiBoYXRjaGVkIGR1cmluZyBhIHNob2NrXG4gICAgICB0aGlzLmJlZ2luRW50ZXJUdW4oYmVhcik7XG4gICAgfVxuXG4gICAgdGhpcy5wZWFrUG9wdWxhdGlvbiA9IE1hdGgubWF4KHRoaXMucGVha1BvcHVsYXRpb24sIHRoaXMudGFyZGlncmFkZXMubGVuZ3RoKTtcbiAgICB0aGlzLnNwYXduQnVyc3Qoc3gsIHN5LCAweGY0YTQ5NCwgMTIpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoc3gsIHN5IC0gMjYsICdOZXcgV2F0ZXIgQmVhciEnLCAnI2U1N2E2NycpO1xuICAgIHRoaXMuc2Z4Py5wbGF5Q3JhZnQoJ2hhdGNoJyk7XG4gICAgdGhpcy5lbWl0SHVkU25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBleHBhbmRNb3NzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zZng/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMubW9zc1BhdGNoZXMubGVuZ3RoID49IE1BWF9NT1NTX1BBVENIRVMpIHJldHVybjtcblxuICAgIGNvbnN0IGNvc3QgPSBnZXRNb3NzRXhwYW5kQ29zdCh0aGlzLm1vc3NQYXRjaGVzLmxlbmd0aCk7XG4gICAgaWYgKHRoaXMud2F0ZXIgPCBjb3N0LndhdGVyIHx8IHRoaXMubW9zcyA8IGNvc3QubW9zcykgcmV0dXJuO1xuXG4gICAgdGhpcy53YXRlciAtPSBjb3N0LndhdGVyO1xuICAgIHRoaXMubW9zcyAtPSBjb3N0Lm1vc3M7XG4gICAgdGhpcy5zY29yZSArPSA1MDtcblxuICAgIGNvbnN0IHBvcyA9IHRoaXMuZmluZE1vc3NQbGFjZW1lbnQoKTtcbiAgICBjb25zdCBwYXRjaCA9IHRoaXMuc3Bhd25Nb3NzUGF0Y2gocG9zLngsIHBvcy55KTtcbiAgICAvLyBJbW1lZGlhdGVseSBibG9vbSBhIHNwb3JlICYgZHJvcGxldFxuICAgIHRoaXMuc3Bhd25SZXNvdXJjZU5lYXIocGF0Y2gueCwgcGF0Y2gueSwgJ3Nwb3JlJyk7XG4gICAgdGhpcy5zcGF3blJlc291cmNlTmVhcihwYXRjaC54LCBwYXRjaC55LCAnd2F0ZXInKTtcblxuICAgIHRoaXMuc3Bhd25CdXJzdChwYXRjaC54LCBwYXRjaC55LCAweDZmZDE4OCwgMTYpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocGF0Y2gueCwgcGF0Y2gueSAtIDM0LCAnK01vc3MgSGFiaXRhdCAoKzIgQ2FwKScsICcjM2U5NDU4Jyk7XG4gICAgdGhpcy5zZng/LnBsYXlDcmFmdCgnbW9zcycpO1xuICAgIHRoaXMuZW1pdEh1ZFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgdXBncmFkZURzdXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNmeD8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5kc3VwTGV2ZWwgPj0gTUFYX0RTVVBfTEVWRUwpIHJldHVybjtcblxuICAgIGNvbnN0IGNvc3QgPSBnZXREc3VwVXBncmFkZUNvc3QodGhpcy5kc3VwTGV2ZWwpO1xuICAgIGlmICh0aGlzLndhdGVyIDwgY29zdC53YXRlciB8fCB0aGlzLm1vc3MgPCBjb3N0Lm1vc3MpIHJldHVybjtcblxuICAgIHRoaXMud2F0ZXIgLT0gY29zdC53YXRlcjtcbiAgICB0aGlzLm1vc3MgLT0gY29zdC5tb3NzO1xuICAgIHRoaXMuZHN1cExldmVsICs9IDE7XG4gICAgdGhpcy5zY29yZSArPSA2NTtcblxuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRhcmRpZ3JhZGVzKSB7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodC54LCB0LnksIDB4OWJkY2Y1LCA4KTtcbiAgICB9XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCgwLCAtNDAsIGBEU1VQIEdsYXNzIEx2LiR7dGhpcy5kc3VwTGV2ZWx9IWAsICcjNmY3M2M3Jyk7XG4gICAgdGhpcy5zZng/LnBsYXlDcmFmdCgnZHN1cCcpO1xuICAgIHRoaXMuZW1pdEh1ZFNuYXBzaG90KCk7XG4gIH1cblxuICAvLyAtLS0tIFdvcmxkIFJlc2V0ICYgU3Bhd25pbmcgLS0tLVxuXG4gIHByaXZhdGUgcmVzZXRXb3JsZEVudGl0aWVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vc3NQYXRjaGVzKSBtLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmVzb3VyY2VzKSByLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGFyZGlncmFkZXMpIHtcbiAgICAgIHQuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIHQuYXVyYS5kZXN0cm95KCk7XG4gICAgICB0LmhwQmcuZGVzdHJveSgpO1xuICAgICAgdC5ocEZpbGwuZGVzdHJveSgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbG9hdGluZ1RleHRzKSBmLnRleHQuZGVzdHJveSgpO1xuXG4gICAgdGhpcy5tb3NzUGF0Y2hlcyA9IFtdO1xuICAgIHRoaXMucmVzb3VyY2VzID0gW107XG4gICAgdGhpcy50YXJkaWdyYWRlcyA9IFtdO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0cyA9IFtdO1xuXG4gICAgdGhpcy53YXRlciA9IElOSVRJQUxfV0FURVI7XG4gICAgdGhpcy5tb3NzID0gSU5JVElBTF9NT1NTO1xuICAgIHRoaXMuY3ljbGUgPSAxO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZHN1cExldmVsID0gMTtcbiAgICB0aGlzLnBlYWtQb3B1bGF0aW9uID0gSU5JVElBTF9QT1BVTEFUSU9OO1xuXG4gICAgdGhpcy5zaG9ja0luZGV4ID0gMDtcbiAgICB0aGlzLm5leHRTaG9jayA9IFNIT0NLX09SREVSWzBdO1xuICAgIHRoaXMucGhhc2UgPSAnY2FsbSc7XG4gICAgY29uc3QgZHVycyA9IGdldFBoYXNlRHVyYXRpb25zKDEpO1xuICAgIHRoaXMucGhhc2VEdXJhdGlvbiA9IGR1cnMuY2FsbTtcbiAgICB0aGlzLnBoYXNlVGltZUxlZnQgPSBkdXJzLmNhbG07XG4gICAgdGhpcy5hbWJpZW50U3Bhd25UaW1lciA9IDA7XG4gICAgdGhpcy5zaG9ja092ZXJsYXlHZng/LmNsZWFyKCk7XG4gICAgdGhpcy5zaG9ja1dhdmVHZng/LmNsZWFyKCk7XG5cbiAgICAvLyBQbGFjZSBpbml0aWFsIDMgbW9zcyBwYXRjaGVzIGluIGEgYmFsYW5jZWQgdHJpYW5nbGVcbiAgICBjb25zdCBiYXNlQW5nbGVzID0gWy1NYXRoLlBJIC8gMiwgTWF0aC5QSSAvIDYsICg1ICogTWF0aC5QSSkgLyA2XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IElOSVRJQUxfTU9TU19QQVRDSEVTOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBiYXNlQW5nbGVzW2ldICsgMC4xODtcbiAgICAgIGNvbnN0IHIgPSAxMzU7XG4gICAgICB0aGlzLnNwYXduTW9zc1BhdGNoKE1hdGguY29zKGEpICogciwgTWF0aC5zaW4oYSkgKiByKTtcbiAgICB9XG5cbiAgICAvLyBJbml0aWFsIHdhdGVyIGRyb3BsZXRzICYgc3BvcmVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMubW9zc1BhdGNoZXMpIHtcbiAgICAgIHRoaXMuc3Bhd25SZXNvdXJjZU5lYXIocC54LCBwLnksICd3YXRlcicpO1xuICAgICAgdGhpcy5zcGF3blJlc291cmNlTmVhcihwLngsIHAueSwgJ3Nwb3JlJyk7XG4gICAgfVxuICAgIHRoaXMuc3Bhd25SZXNvdXJjZUF0KDAsIDAsICd3YXRlcicpO1xuXG4gICAgLy8gU3Bhd24gMyBhZG9yYWJsZSB0YXJkaWdyYWRlcyAoY29yYWwgJiBsYXZlbmRlciBtaXgpXG4gICAgY29uc3QgdmFyaWFudHM6IFRhcmRpZ3JhZGVWYXJpYW50W10gPSBbJ2NvcmFsJywgJ2xhdmVuZGVyJywgJ2NvcmFsJ107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBJTklUSUFMX1BPUFVMQVRJT047IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gSU5JVElBTF9QT1BVTEFUSU9OKSAqIE1hdGguUEkgKiAyICsgMC40O1xuICAgICAgdGhpcy5zcGF3blRhcmRpZ3JhZGUoTWF0aC5jb3MoYSkgKiA2NSwgTWF0aC5zaW4oYSkgKiA2NSwgdmFyaWFudHNbaSAlIHZhcmlhbnRzLmxlbmd0aF0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluZE1vc3NQbGFjZW1lbnQoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBsZXQgYmVzdCA9IHsgeDogMCwgeTogMCB9O1xuICAgIGxldCBiZXN0RGlzdCA9IC0xO1xuICAgIGZvciAobGV0IGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgMjg7IGF0dGVtcHQrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHIgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAoUEVUUklfUkFESVVTIC0gMTQwKTtcbiAgICAgIGNvbnN0IGN4ID0gTWF0aC5jb3MoYSkgKiByO1xuICAgICAgY29uc3QgY3kgPSBNYXRoLnNpbihhKSAqIHI7XG4gICAgICBsZXQgbWluRCA9IDk5OTk7XG4gICAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3NzUGF0Y2hlcykge1xuICAgICAgICBtaW5EID0gTWF0aC5taW4obWluRCwgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihjeCwgY3ksIG0ueCwgbS55KSk7XG4gICAgICB9XG4gICAgICBpZiAobWluRCA+IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gbWluRDtcbiAgICAgICAgYmVzdCA9IHsgeDogY3gsIHk6IGN5IH07XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk1vc3NQYXRjaCh4OiBudW1iZXIsIHk6IG51bWJlcik6IE1vc3NQYXRjaEVudGl0eSB7XG4gICAgY29uc3QgYmFzZVNjYWxlID0gMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjA0O1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHgsIHksICdtb3NzX3BhdGNoJykuc2V0RGVwdGgoLTUpLnNldFNjYWxlKDAuMDIpO1xuICAgIHNwcml0ZS5zZXRSb3RhdGlvbihNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNwcml0ZSxcbiAgICAgIHNjYWxlOiBiYXNlU2NhbGUsXG4gICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICBjb25zdCBlbnRpdHk6IE1vc3NQYXRjaEVudGl0eSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRFbnRpdHlJZCsrLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IDU2LFxuICAgICAgc3ByaXRlLFxuICAgICAgYmFzZVNjYWxlLFxuICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHNwb3JlVGltZXI6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICB3YXRlclRpbWVyOiAyLjggKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgIH07XG4gICAgdGhpcy5tb3NzUGF0Y2hlcy5wdXNoKGVudGl0eSk7XG4gICAgcmV0dXJuIGVudGl0eTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SZXNvdXJjZU5lYXIoY3g6IG51bWJlciwgY3k6IG51bWJlciwga2luZDogJ3dhdGVyJyB8ICdzcG9yZScpOiB2b2lkIHtcbiAgICBjb25zdCBhID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IGRpc3QgPSAzNCArIE1hdGgucmFuZG9tKCkgKiA1NDtcbiAgICBsZXQgcnggPSBjeCArIE1hdGguY29zKGEpICogZGlzdDtcbiAgICBsZXQgcnkgPSBjeSArIE1hdGguc2luKGEpICogZGlzdDtcbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KHJ4LCByeSk7XG4gICAgaWYgKGxlbiA+IFBFVFJJX1JBRElVUyAtIDM2KSB7XG4gICAgICByeCA9IChyeCAvIGxlbikgKiAoUEVUUklfUkFESVVTIC0gMzYpO1xuICAgICAgcnkgPSAocnkgLyBsZW4pICogKFBFVFJJX1JBRElVUyAtIDM2KTtcbiAgICB9XG4gICAgdGhpcy5zcGF3blJlc291cmNlQXQocngsIHJ5LCBraW5kKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SZXNvdXJjZUF0KHg6IG51bWJlciwgeTogbnVtYmVyLCBraW5kOiAnd2F0ZXInIHwgJ3Nwb3JlJyk6IHZvaWQge1xuICAgIGNvbnN0IG1heE9mS2luZCA9IGtpbmQgPT09ICd3YXRlcicgPyAxNCA6IDE0O1xuICAgIGNvbnN0IGN1cnJlbnQgPSB0aGlzLnJlc291cmNlcy5maWx0ZXIoKHIpID0+IHIua2luZCA9PT0ga2luZCkubGVuZ3RoO1xuICAgIGlmIChjdXJyZW50ID49IG1heE9mS2luZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdGV4ID0ga2luZCA9PT0gJ3dhdGVyJyA/ICd3YXRlcl9kcm9wbGV0JyA6ICdtb3NzX3Nwb3JlJztcbiAgICBjb25zdCBiYXNlU2NhbGUgPSBraW5kID09PSAnd2F0ZXInID8gMC4xMzUgOiAwLjEzNTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCB0ZXgpLnNldERlcHRoKDIpLnNldFNjYWxlKDAuMDEpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNwcml0ZSxcbiAgICAgIHNjYWxlOiBiYXNlU2NhbGUsXG4gICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICBjb25zdCBlbnRpdHk6IFJlc291cmNlRW50aXR5ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICBraW5kLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2YWx1ZToga2luZCA9PT0gJ3dhdGVyJyA/IDggOiA3LFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDI4ICsgTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgc3ByaXRlLFxuICAgICAgYmFzZVNjYWxlLFxuICAgICAgYm9iUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIGNsYWltZWRCeTogbnVsbCxcbiAgICB9O1xuICAgIHRoaXMucmVzb3VyY2VzLnB1c2goZW50aXR5KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25UYXJkaWdyYWRlKHg6IG51bWJlciwgeTogbnVtYmVyLCB2YXJpYW50OiBUYXJkaWdyYWRlVmFyaWFudCk6IFRhcmRpZ3JhZGVFbnRpdHkge1xuICAgIGNvbnN0IGFuaW1LZXkgPSB2YXJpYW50ID09PSAnY29yYWwnID8gJ3RhcmRpZ3JhZGVfY29yYWxfd2FsaycgOiAndGFyZGlncmFkZV9sYXZlbmRlcl93YWxrJztcbiAgICBjb25zdCBtZXRhID0gdGhpcy5hbmltTWV0YVt2YXJpYW50XTtcbiAgICBjb25zdCBmYWxsYmFja1RleCA9IHZhcmlhbnQgPT09ICdjb3JhbCcgPyAndGFyZGlncmFkZV9hY3RpdmUnIDogJ3RhcmRpZ3JhZGVfbGF2ZW5kZXInO1xuXG4gICAgY29uc3QgYXVyYSA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCAzMCwgMHg5ZWU4ZjcsIDApLnNldERlcHRoKDkpO1xuICAgIGF1cmEuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDhkZTBmNSwgMCk7XG5cbiAgICBjb25zdCBzcHJpdGUgPSBtZXRhLmxvYWRlZFxuICAgICAgPyB0aGlzLmFkZC5zcHJpdGUoeCwgeSwgYCR7YW5pbUtleX1fX2YwMDBgKS5zZXREZXB0aCgxMClcbiAgICAgIDogdGhpcy5hZGQuc3ByaXRlKHgsIHksIGZhbGxiYWNrVGV4KS5zZXREZXB0aCgxMCk7XG5cbiAgICBpZiAobWV0YS5sb2FkZWQpIHtcbiAgICAgIHNwcml0ZS5zZXRPcmlnaW4obWV0YS5vcmlnaW5bMF0sIG1ldGEub3JpZ2luWzFdKTtcbiAgICAgIHNwcml0ZS5zZXRTY2FsZSgxKTtcbiAgICAgIHNwcml0ZS5wbGF5KGFuaW1LZXkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzcHJpdGUuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHNwcml0ZS5zZXRTY2FsZSgwLjMyKTtcbiAgICB9XG5cbiAgICAvLyBHZW5lcm91cyBjbGlja2FibGUgaGl0IGFyZWFcbiAgICBzcHJpdGUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3QgaHBCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh4LCB5IC0gMzQsIDM4LCA1LCAweDJjM2E0MCwgMC41NSkuc2V0RGVwdGgoMjApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IGhwRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSh4IC0gMTgsIHkgLSAzNCwgMzYsIDMsIDB4NjJkMTg0LCAxKS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCgyMSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBlbnRpdHk6IFRhcmRpZ3JhZGVFbnRpdHkgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgIHZhcmlhbnQsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ4OiAwLFxuICAgICAgdnk6IDAsXG4gICAgICBoZWFkaW5nOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBzdGF0ZTogJ2FjdGl2ZScsXG4gICAgICB0cmFuc2l0aW9uVGltZXI6IDAsXG4gICAgICB0cmFuc2l0aW9uRHVyYXRpb246IGdldFR1blRyYW5zaXRpb25TZWNvbmRzKHRoaXMuZHN1cExldmVsKSxcbiAgICAgIGhwOiAxMDAsXG4gICAgICBtYXhIcDogMTAwLFxuICAgICAgaHVydEZsYXNoOiAwLFxuICAgICAgd2FuZGVyVGFyZ2V0OiBudWxsLFxuICAgICAgdGFyZ2V0UmVzb3VyY2VJZDogbnVsbCxcbiAgICAgIHNoaW1tZXJQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgc3ByaXRlLFxuICAgICAgYXVyYSxcbiAgICAgIGhwQmcsXG4gICAgICBocEZpbGwsXG4gICAgfTtcblxuICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zZng/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRvZ2dsZVNpbmdsZVRhcmRpZ3JhZGUoZW50aXR5KTtcbiAgICB9KTtcblxuICAgIHRoaXMudGFyZGlncmFkZXMucHVzaChlbnRpdHkpO1xuICAgIHJldHVybiBlbnRpdHk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVNpbmdsZVRhcmRpZ3JhZGUodDogVGFyZGlncmFkZUVudGl0eSk6IHZvaWQge1xuICAgIGlmICh0LnN0YXRlID09PSAnYWN0aXZlJyB8fCB0LnN0YXRlID09PSAncmVoeWRyYXRpbmcnKSB7XG4gICAgICB0aGlzLmJlZ2luRW50ZXJUdW4odCk7XG4gICAgICB0aGlzLnNmeD8ucGxheVR1bkdsYXNzKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLnRyeUJlZ2luUmVoeWRyYXRlKHQpKSB7XG4gICAgICAgIHRoaXMuc2Z4Py5wbGF5UmVoeWRyYXRlU3BsYXNoKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHQueCwgdC55IC0gMjgsICdOZWVkIFdhdGVyIScsICcjZDk3ODFlJyk7XG4gICAgICAgIHRoaXMuc2Z4Py5wbGF5VWlDbGljaygpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmVtaXRIdWRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiZWdpbkVudGVyVHVuKHQ6IFRhcmRpZ3JhZGVFbnRpdHkpOiB2b2lkIHtcbiAgICB0LnN0YXRlID0gJ2VudGVyaW5nX3R1bic7XG4gICAgdC50cmFuc2l0aW9uRHVyYXRpb24gPSBnZXRUdW5UcmFuc2l0aW9uU2Vjb25kcyh0aGlzLmRzdXBMZXZlbCk7XG4gICAgdC50cmFuc2l0aW9uVGltZXIgPSB0LnRyYW5zaXRpb25EdXJhdGlvbjtcbiAgICB0LnRhcmdldFJlc291cmNlSWQgPSBudWxsO1xuICAgIHRoaXMuc3Bhd25CdXJzdCh0LngsIHQueSwgMHg5Y2UzZjcsIDcpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlCZWdpblJlaHlkcmF0ZSh0OiBUYXJkaWdyYWRlRW50aXR5KTogYm9vbGVhbiB7XG4gICAgLy8gQWxsb3cgZnJlZSByZWh5ZHJhdGlvbiBkdXJpbmcgcmVjb3Zlcnkgb3IgaWYgd2F0ZXIgPj0gY29zdDsgYmxvY2sgb25seSB3aGVuIGNvbXBsZXRlbHkgZHJ5IG91dHNpZGUgcmVjb3ZlcnlcbiAgICBjb25zdCBoYXNXYXRlciA9IHRoaXMud2F0ZXIgPj0gUkVIWURSQVRFX1dBVEVSX0NPU1QgfHwgdGhpcy5waGFzZSA9PT0gJ3JlY292ZXJ5JztcbiAgICBpZiAoIWhhc1dhdGVyKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMud2F0ZXIgPj0gUkVIWURSQVRFX1dBVEVSX0NPU1QpIHtcbiAgICAgIHRoaXMud2F0ZXIgPSBNYXRoLm1heCgwLCB0aGlzLndhdGVyIC0gUkVIWURSQVRFX1dBVEVSX0NPU1QpO1xuICAgIH1cbiAgICB0LnN0YXRlID0gJ3JlaHlkcmF0aW5nJztcbiAgICB0LnRyYW5zaXRpb25EdXJhdGlvbiA9IGdldFR1blRyYW5zaXRpb25TZWNvbmRzKHRoaXMuZHN1cExldmVsKSAqIDAuODU7XG4gICAgdC50cmFuc2l0aW9uVGltZXIgPSB0LnRyYW5zaXRpb25EdXJhdGlvbjtcbiAgICB0aGlzLnNwYXduQnVyc3QodC54LCB0LnksIDB4NjJkOWU4LCA4KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgc3dpdGNoU3ByaXRlVG9UdW4odDogVGFyZGlncmFkZUVudGl0eSk6IHZvaWQge1xuICAgIHQuc3ByaXRlLnN0b3AoKTtcbiAgICB0LnNwcml0ZS5zZXRUZXh0dXJlKCd0YXJkaWdyYWRlX3R1bicpO1xuICAgIHQuc3ByaXRlLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdC5zcHJpdGUuc2V0U2NhbGUoMC4yNCk7XG4gICAgdC5zcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgdC5zcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gIH1cblxuICBwcml2YXRlIHN3aXRjaFNwcml0ZVRvQWN0aXZlKHQ6IFRhcmRpZ3JhZGVFbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBhbmltS2V5ID0gdC52YXJpYW50ID09PSAnY29yYWwnID8gJ3RhcmRpZ3JhZGVfY29yYWxfd2FsaycgOiAndGFyZGlncmFkZV9sYXZlbmRlcl93YWxrJztcbiAgICBjb25zdCBtZXRhID0gdGhpcy5hbmltTWV0YVt0LnZhcmlhbnRdO1xuICAgIGlmIChtZXRhLmxvYWRlZCkge1xuICAgICAgdC5zcHJpdGUuc2V0VGV4dHVyZShgJHthbmltS2V5fV9fZjAwMGApO1xuICAgICAgdC5zcHJpdGUuc2V0T3JpZ2luKG1ldGEub3JpZ2luWzBdLCBtZXRhLm9yaWdpblsxXSk7XG4gICAgICB0LnNwcml0ZS5zZXRTY2FsZSgxKTtcbiAgICAgIHQuc3ByaXRlLnBsYXkoYW5pbUtleSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHQuc3ByaXRlLnNldFRleHR1cmUodC52YXJpYW50ID09PSAnY29yYWwnID8gJ3RhcmRpZ3JhZGVfYWN0aXZlJyA6ICd0YXJkaWdyYWRlX2xhdmVuZGVyJyk7XG4gICAgICB0LnNwcml0ZS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgdC5zcHJpdGUuc2V0U2NhbGUoMC4zMik7XG4gICAgfVxuICAgIHQuc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICB9XG5cbiAgLy8gLS0tLSBNYWluIFNpbXVsYXRpb24gU3RlcCAtLS0tXG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gICAgdGhpcy5lbWl0SHVkU25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud29ybGRUaW1lICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIG1vc3MgYnJlYXRoaW5nICYgcmVzb3VyY2Ugc3Bhd25pbmdcbiAgICB0aGlzLnVwZGF0ZU1vc3NQYXRjaGVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVJlc291cmNlcyhkdCk7XG4gICAgdGhpcy51cGRhdGVUYXJkaWdyYWRlcyhkdCk7XG4gICAgdGhpcy51cGRhdGVGbG9hdGluZ1RleHRzKGR0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnVwZGF0ZUN5Y2xlKGR0KTtcbiAgICAgIHRoaXMuc2Z4Py51cGRhdGVNb29kKHRoaXMucGhhc2UsIHRoaXMubmV4dFNob2NrLCBkdCk7XG4gICAgICB0aGlzLmRyYXdTaG9ja0F0bW9zcGhlcmUoZHQpO1xuXG4gICAgICAvLyBHZW50bGUgcGFzc2l2ZSBzY29yZSBnYWluIHdoaWxlIGFsaXZlXG4gICAgICB0aGlzLnNjb3JlICs9IGR0ICogKDEuMiArIHRoaXMudGFyZGlncmFkZXMubGVuZ3RoICogMC4zNSk7XG5cbiAgICAgIGlmICh0aGlzLmh1cnRTZnhDb29sZG93biA+IDApIHRoaXMuaHVydFNmeENvb2xkb3duIC09IGR0O1xuXG4gICAgICAvLyBDaGVjayBkZWZlYXRcbiAgICAgIGlmICh0aGlzLnRhcmRpZ3JhZGVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob2NrT3ZlcmxheUdmeC5jbGVhcigpO1xuICAgICAgdGhpcy5zaG9ja1dhdmVHZnguY2xlYXIoKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZEVtaXRBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5odWRFbWl0QWNjdW0gPj0gMC4xKSB7XG4gICAgICB0aGlzLmh1ZEVtaXRBY2N1bSA9IDA7XG4gICAgICB0aGlzLmVtaXRIdWRTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ3ljbGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucGhhc2VUaW1lTGVmdCAtPSBkdDtcblxuICAgIC8vIER1cmluZyByZWNvdmVyeSwgY29uZGVuc2F0aW9uIGdlbnRseSByZXBsZW5pc2hlcyB3YXRlciAmIGJsb29tcyByZXNvdXJjZXNcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JlY292ZXJ5Jykge1xuICAgICAgdGhpcy53YXRlciA9IE1hdGgubWluKDk5OSwgdGhpcy53YXRlciArIGR0ICogKDEuNiArIHRoaXMubW9zc1BhdGNoZXMubGVuZ3RoICogMC4yNSkpO1xuICAgICAgdGhpcy5hbWJpZW50U3Bhd25UaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLmFtYmllbnRTcGF3blRpbWVyID49IDAuNykge1xuICAgICAgICB0aGlzLmFtYmllbnRTcGF3blRpbWVyID0gMDtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMubW9zc1BhdGNoZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogdGhpcy5tb3NzUGF0Y2hlcy5sZW5ndGgpXTtcbiAgICAgICAgaWYgKHApIHtcbiAgICAgICAgICB0aGlzLnNwYXduUmVzb3VyY2VOZWFyKHAueCwgcC55LCBNYXRoLnJhbmRvbSgpIDwgMC42MiA/ICd3YXRlcicgOiAnc3BvcmUnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlVGltZUxlZnQgPD0gMCkge1xuICAgICAgY29uc3QgZHVycyA9IGdldFBoYXNlRHVyYXRpb25zKHRoaXMuY3ljbGUpO1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdjYWxtJykge1xuICAgICAgICB0aGlzLnBoYXNlID0gJ3dhcm5pbmcnO1xuICAgICAgICB0aGlzLnBoYXNlRHVyYXRpb24gPSBkdXJzLndhcm5pbmc7XG4gICAgICAgIHRoaXMucGhhc2VUaW1lTGVmdCA9IGR1cnMud2FybmluZztcbiAgICAgICAgdGhpcy5zZng/LnBsYXlXYXJuaW5nUHVsc2UodGhpcy5uZXh0U2hvY2ssIDApO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnd2FybmluZycpIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdzaG9jayc7XG4gICAgICAgIHRoaXMucGhhc2VEdXJhdGlvbiA9IGR1cnMuc2hvY2s7XG4gICAgICAgIHRoaXMucGhhc2VUaW1lTGVmdCA9IGR1cnMuc2hvY2s7XG4gICAgICAgIHRoaXMuc2hvY2tXYXZlUGhhc2UgPSAwO1xuICAgICAgICB0aGlzLnNmeD8ucGxheVNob2NrU3RhcnQodGhpcy5uZXh0U2hvY2spO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc2hvY2snKSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAncmVjb3ZlcnknO1xuICAgICAgICB0aGlzLnBoYXNlRHVyYXRpb24gPSBkdXJzLnJlY292ZXJ5O1xuICAgICAgICB0aGlzLnBoYXNlVGltZUxlZnQgPSBkdXJzLnJlY292ZXJ5O1xuICAgICAgICB0aGlzLmFtYmllbnRTcGF3blRpbWVyID0gMDtcbiAgICAgICAgLy8gU3Vydml2ZWQgYSBmdWxsIHNob2NrIVxuICAgICAgICB0aGlzLmN5Y2xlICs9IDE7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTAwICsgdGhpcy50YXJkaWdyYWRlcy5sZW5ndGggKiAyNTtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgncmVjb3JkJywgdGhpcy5jeWNsZSAtIDEsIE1hdGguZmxvb3IodGhpcy5zY29yZSkpO1xuICAgICAgICB0aGlzLnNmeD8ucGxheVJlY292ZXJ5Q2hpbWUoKTtcblxuICAgICAgICAvLyBTcGxhc2ggZnJlc2ggZHJvcGxldHMgb250byB0aGUgc2xpZGUgaW1tZWRpYXRlbHlcbiAgICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMubW9zc1BhdGNoZXMpIHtcbiAgICAgICAgICB0aGlzLnNwYXduUmVzb3VyY2VOZWFyKHAueCwgcC55LCAnd2F0ZXInKTtcbiAgICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNykgdGhpcy5zcGF3blJlc291cmNlTmVhcihwLngsIHAueSwgJ3Nwb3JlJyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCgwLCAtNTUsIGBDeWNsZSAke3RoaXMuY3ljbGUgLSAxfSBTdXJ2aXZlZCFgLCAnIzNiYjZjNCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmVjb3ZlcnkgLT4gbmV4dCBDYWxtXG4gICAgICAgIHRoaXMucGhhc2UgPSAnY2FsbSc7XG4gICAgICAgIGNvbnN0IG5leHREdXJzID0gZ2V0UGhhc2VEdXJhdGlvbnModGhpcy5jeWNsZSk7XG4gICAgICAgIHRoaXMucGhhc2VEdXJhdGlvbiA9IG5leHREdXJzLmNhbG07XG4gICAgICAgIHRoaXMucGhhc2VUaW1lTGVmdCA9IG5leHREdXJzLmNhbG07XG4gICAgICAgIHRoaXMuc2hvY2tJbmRleCA9ICh0aGlzLnNob2NrSW5kZXggKyAxKSAlIFNIT0NLX09SREVSLmxlbmd0aDtcbiAgICAgICAgdGhpcy5uZXh0U2hvY2sgPSBTSE9DS19PUkRFUlt0aGlzLnNob2NrSW5kZXhdO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0SHVkU25hcHNob3QoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU1vc3NQYXRjaGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpc0Rlc2ljY2F0aW9uID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAnc2hvY2snICYmIHRoaXMubmV4dFNob2NrID09PSAnZGVzaWNjYXRpb24nO1xuICAgIGNvbnN0IGlzRnJlZXplID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAnc2hvY2snICYmIHRoaXMubmV4dFNob2NrID09PSAnZnJlZXplJztcbiAgICBjb25zdCBzcGF3bk11bHQgPSBpc0Rlc2ljY2F0aW9uIHx8IGlzRnJlZXplID8gMC4xOCA6IHRoaXMucGhhc2UgPT09ICdyZWNvdmVyeScgPyAxLjggOiAxLjA7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5tb3NzUGF0Y2hlcykge1xuICAgICAgcC5waGFzZSArPSBkdCAqIDEuNDtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHAucGhhc2UpICogMC4wMjU7XG4gICAgICBwLnNwcml0ZS5zZXRTY2FsZShwLmJhc2VTY2FsZSAqIHB1bHNlKTtcblxuICAgICAgcC5zcG9yZVRpbWVyIC09IGR0ICogc3Bhd25NdWx0O1xuICAgICAgaWYgKHAuc3BvcmVUaW1lciA8PSAwKSB7XG4gICAgICAgIHAuc3BvcmVUaW1lciA9IDQuNiArIE1hdGgucmFuZG9tKCkgKiAyLjg7XG4gICAgICAgIHRoaXMuc3Bhd25SZXNvdXJjZU5lYXIocC54LCBwLnksICdzcG9yZScpO1xuICAgICAgfVxuXG4gICAgICBwLndhdGVyVGltZXIgLT0gZHQgKiAoaXNEZXNpY2NhdGlvbiA/IDAgOiBzcGF3bk11bHQpO1xuICAgICAgaWYgKHAud2F0ZXJUaW1lciA8PSAwKSB7XG4gICAgICAgIHAud2F0ZXJUaW1lciA9IDQuNCArIE1hdGgucmFuZG9tKCkgKiAyLjg7XG4gICAgICAgIHRoaXMuc3Bhd25SZXNvdXJjZU5lYXIocC54LCBwLnksICd3YXRlcicpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmVzb3VyY2VzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpc0Rlc2ljY2F0aW9uID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAnc2hvY2snICYmIHRoaXMubmV4dFNob2NrID09PSAnZGVzaWNjYXRpb24nO1xuICAgIC8vIE1vcmUgbW9zcyBwYXRjaGVzIGltcHJvdmUgd2F0ZXIgcmV0ZW50aW9uIGR1cmluZyBkZXNpY2NhdGlvbiFcbiAgICBjb25zdCByZXRlbnRpb25Cb251cyA9IE1hdGgubWF4KDAuNDUsIDEuMCAtICh0aGlzLm1vc3NQYXRjaGVzLmxlbmd0aCAtIElOSVRJQUxfTU9TU19QQVRDSEVTKSAqIDAuMDkpO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmVzb3VyY2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yZXNvdXJjZXNbaV07XG4gICAgICByLmxpZmUgKz0gZHQ7XG4gICAgICByLmJvYlBoYXNlICs9IGR0ICogMy4wO1xuXG4gICAgICBpZiAoaXNEZXNpY2NhdGlvbiAmJiByLmtpbmQgPT09ICd3YXRlcicpIHtcbiAgICAgICAgLy8gRXZhcG9yYXRlIGV4cG9zZWQgZHJvcGxldHMgcmFwaWRseVxuICAgICAgICByLmxpZmUgKz0gZHQgKiA1LjIgKiByZXRlbnRpb25Cb251cztcbiAgICAgICAgY29uc3QgcmVtYWluUmF0aW8gPSBNYXRoLm1heCgwLjIsIDEgLSByLmxpZmUgLyByLm1heExpZmUpO1xuICAgICAgICByLnNwcml0ZS5zZXRTY2FsZShyLmJhc2VTY2FsZSAqIHJlbWFpblJhdGlvKTtcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBkdCAqIDIuMikge1xuICAgICAgICAgIHRoaXMuc3Bhd25CdXJzdChyLngsIHIueSwgMHhmZmYzZDQsIDIpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzaGltbWVyID0gMSArIE1hdGguc2luKHIuYm9iUGhhc2UpICogMC4wNjtcbiAgICAgICAgci5zcHJpdGUuc2V0U2NhbGUoci5iYXNlU2NhbGUgKiBzaGltbWVyKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHIubGlmZSA+PSByLm1heExpZmUpIHtcbiAgICAgICAgci5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnJlc291cmNlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUYXJkaWdyYWRlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNTaG9jayA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ3Nob2NrJztcbiAgICBjb25zdCBzaG9ja1NjYWxlID0gMSArICh0aGlzLmN5Y2xlIC0gMSkgKiAwLjE0O1xuICAgIGNvbnN0IHJlc2lsaWVuY2UgPSBnZXRTaG9ja1Jlc2lsaWVuY2VNdWx0aXBsaWVyKHRoaXMuZHN1cExldmVsKTtcblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnRhcmRpZ3JhZGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy50YXJkaWdyYWRlc1tpXTtcbiAgICAgIHQuc2hpbW1lclBoYXNlICs9IGR0ICogNC4yO1xuXG4gICAgICBpZiAodC5odXJ0Rmxhc2ggPiAwKSB7XG4gICAgICAgIHQuaHVydEZsYXNoIC09IGR0O1xuICAgICAgICBpZiAodC5odXJ0Rmxhc2ggPD0gMCkge1xuICAgICAgICAgIHQuc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFN0YXRlIG1hY2hpbmVcbiAgICAgIGlmICh0LnN0YXRlID09PSAnZW50ZXJpbmdfdHVuJykge1xuICAgICAgICB0LnRyYW5zaXRpb25UaW1lciAtPSBkdDtcbiAgICAgICAgY29uc3QgcHJvZ3Jlc3MgPSAxIC0gTWF0aC5tYXgoMCwgdC50cmFuc2l0aW9uVGltZXIgLyBNYXRoLm1heCgwLjA1LCB0LnRyYW5zaXRpb25EdXJhdGlvbikpO1xuICAgICAgICB0LmF1cmEuc2V0UG9zaXRpb24odC54LCB0LnkpO1xuICAgICAgICB0LmF1cmEuc2V0RmlsbFN0eWxlKDB4OWNlM2Y3LCAwLjI1ICogcHJvZ3Jlc3MpO1xuICAgICAgICB0LmF1cmEuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDcwYzdlOCwgMC44NSk7XG4gICAgICAgIHQuYXVyYS5zZXRSYWRpdXMoMzQgLSBwcm9ncmVzcyAqIDgpO1xuXG4gICAgICAgIGlmIChpc1Nob2NrKSB7XG4gICAgICAgICAgdGhpcy5hcHBseVNob2NrRGFtYWdlKHQsIGR0ICogOCAqIHNob2NrU2NhbGUgKiByZXNpbGllbmNlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0LnRyYW5zaXRpb25UaW1lciA8PSAwKSB7XG4gICAgICAgICAgdC5zdGF0ZSA9ICd0dW4nO1xuICAgICAgICAgIHRoaXMuc3dpdGNoU3ByaXRlVG9UdW4odCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodC5zdGF0ZSA9PT0gJ3R1bicpIHtcbiAgICAgICAgLy8gSW52dWxuZXJhYmxlIGdsYXNzeSBEU1VQIGNhcHN1bGUhXG4gICAgICAgIGNvbnN0IGdsb3cgPSAwLjIyICsgTWF0aC5zaW4odC5zaGltbWVyUGhhc2UpICogMC4xMjtcbiAgICAgICAgdC5hdXJhLnNldFBvc2l0aW9uKHQueCwgdC55KTtcbiAgICAgICAgdC5hdXJhLnNldEZpbGxTdHlsZSgweGI1ZWNmYSwgZ2xvdyk7XG4gICAgICAgIHQuYXVyYS5zZXRTdHJva2VTdHlsZSgyLjIsIDB4ZThmYmZmLCAwLjc4KTtcbiAgICAgICAgdC5hdXJhLnNldFJhZGl1cygyNyArIE1hdGguc2luKHQuc2hpbW1lclBoYXNlICogMS40KSAqIDEuNik7XG4gICAgICAgIHQuc3ByaXRlLnNldFBvc2l0aW9uKHQueCwgdC55KTtcbiAgICAgIH0gZWxzZSBpZiAodC5zdGF0ZSA9PT0gJ3JlaHlkcmF0aW5nJykge1xuICAgICAgICB0LnRyYW5zaXRpb25UaW1lciAtPSBkdDtcbiAgICAgICAgY29uc3QgcHJvZ3Jlc3MgPSAxIC0gTWF0aC5tYXgoMCwgdC50cmFuc2l0aW9uVGltZXIgLyBNYXRoLm1heCgwLjA1LCB0LnRyYW5zaXRpb25EdXJhdGlvbikpO1xuICAgICAgICB0LmF1cmEuc2V0UG9zaXRpb24odC54LCB0LnkpO1xuICAgICAgICB0LmF1cmEuc2V0RmlsbFN0eWxlKDB4NjJkOWU4LCAwLjI4ICogKDEgLSBwcm9ncmVzcykpO1xuICAgICAgICB0LmF1cmEuc2V0U3Ryb2tlU3R5bGUoMiwgMHg2MmQ5ZTgsIDAuNyAqICgxIC0gcHJvZ3Jlc3MpKTtcbiAgICAgICAgdC5hdXJhLnNldFJhZGl1cygyNCArIHByb2dyZXNzICogMTQpO1xuXG4gICAgICAgIGlmIChpc1Nob2NrKSB7XG4gICAgICAgICAgdGhpcy5hcHBseVNob2NrRGFtYWdlKHQsIGR0ICogMTAgKiBzaG9ja1NjYWxlICogcmVzaWxpZW5jZSk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodC50cmFuc2l0aW9uVGltZXIgPD0gMCkge1xuICAgICAgICAgIHQuc3RhdGUgPSAnYWN0aXZlJztcbiAgICAgICAgICB0LmF1cmEuc2V0RmlsbFN0eWxlKDB4OWVlOGY3LCAwKTtcbiAgICAgICAgICB0LmF1cmEuc2V0U3Ryb2tlU3R5bGUoMCwgMHg4ZGUwZjUsIDApO1xuICAgICAgICAgIHRoaXMuc3dpdGNoU3ByaXRlVG9BY3RpdmUodCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEFDVElWRTogZm9yYWdlIHdhdGVyICYgbW9zcywgaGVhbCBnZW50bHkgd2hlbiBoeWRyYXRlZCwgdnVsbmVyYWJsZSB0byBzaG9ja3NcbiAgICAgICAgdC5hdXJhLnNldEZpbGxTdHlsZSgweDllZThmNywgMCk7XG4gICAgICAgIHQuYXVyYS5zZXRTdHJva2VTdHlsZSgwLCAweDhkZTBmNSwgMCk7XG5cbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICAvLyBHZW50bGUgbWV0YWJvbGljIGNvbnN1bXB0aW9uXG4gICAgICAgICAgdGhpcy53YXRlciA9IE1hdGgubWF4KDAsIHRoaXMud2F0ZXIgLSBkdCAqIDAuMjIpO1xuICAgICAgICAgIHRoaXMubW9zcyA9IE1hdGgubWF4KDAsIHRoaXMubW9zcyAtIGR0ICogMC4xNCk7XG5cbiAgICAgICAgICBpZiAoaXNTaG9jaykge1xuICAgICAgICAgICAgY29uc3QgYmFzZURtZyA9XG4gICAgICAgICAgICAgIHRoaXMubmV4dFNob2NrID09PSAndXYnXG4gICAgICAgICAgICAgICAgPyAyNFxuICAgICAgICAgICAgICAgIDogdGhpcy5uZXh0U2hvY2sgPT09ICdkZXNpY2NhdGlvbidcbiAgICAgICAgICAgICAgICAgID8gMTlcbiAgICAgICAgICAgICAgICAgIDogMTc7XG4gICAgICAgICAgICBpZiAodGhpcy5uZXh0U2hvY2sgPT09ICdkZXNpY2NhdGlvbicpIHtcbiAgICAgICAgICAgICAgdGhpcy53YXRlciA9IE1hdGgubWF4KDAsIHRoaXMud2F0ZXIgLSBkdCAqIDEuNCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLmFwcGx5U2hvY2tEYW1hZ2UodCwgZHQgKiBiYXNlRG1nICogc2hvY2tTY2FsZSAqIHJlc2lsaWVuY2UpO1xuICAgICAgICAgIH0gZWxzZSBpZiAodGhpcy53YXRlciA+IDUgJiYgdGhpcy5tb3NzID4gNSAmJiB0LmhwIDwgdC5tYXhIcCkge1xuICAgICAgICAgICAgdC5ocCA9IE1hdGgubWluKHQubWF4SHAsIHQuaHAgKyBkdCAqIDUuNSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5zdGVlckFjdGl2ZVRhcmRpZ3JhZGUodCwgZHQsIGlzU2hvY2sgJiYgdGhpcy5uZXh0U2hvY2sgPT09ICdmcmVlemUnKTtcbiAgICAgIH1cblxuICAgICAgLy8gSGVhbHRoIGJhciAob25seSBzaG93IGlmIGRhbWFnZWQpXG4gICAgICBjb25zdCBzaG93SHAgPSB0LmhwIDwgdC5tYXhIcCAtIDE7XG4gICAgICB0LmhwQmcuc2V0VmlzaWJsZShzaG93SHApLnNldFBvc2l0aW9uKHQueCwgdC55IC0gMzQpO1xuICAgICAgdC5ocEZpbGxcbiAgICAgICAgLnNldFZpc2libGUoc2hvd0hwKVxuICAgICAgICAuc2V0UG9zaXRpb24odC54IC0gMTgsIHQueSAtIDM0KVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoTWF0aC5tYXgoMSwgMzYgKiAodC5ocCAvIHQubWF4SHApKSwgMyk7XG4gICAgICB0LmhwRmlsbC5zZXRGaWxsU3R5bGUodC5ocCA+IDUwID8gMHg2MmQxODQgOiB0LmhwID4gMjUgPyAweGVhYjM0NyA6IDB4ZTU2MzUzKTtcblxuICAgICAgLy8gUmVtb3ZlIGlmIHBlcmlzaGVkXG4gICAgICBpZiAodC5ocCA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdCh0LngsIHQueSwgMHhlOGI4YzQsIDE0KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0LngsIHQueSAtIDIwLCAnUGVyaXNoZWQhJywgJyNkNDUwNGMnKTtcbiAgICAgICAgdC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0LmF1cmEuZGVzdHJveSgpO1xuICAgICAgICB0LmhwQmcuZGVzdHJveSgpO1xuICAgICAgICB0LmhwRmlsbC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMudGFyZGlncmFkZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlTaG9ja0RhbWFnZSh0OiBUYXJkaWdyYWRlRW50aXR5LCBkbWc6IG51bWJlcik6IHZvaWQge1xuICAgIHQuaHAgPSBNYXRoLm1heCgwLCB0LmhwIC0gZG1nKTtcbiAgICBpZiAodC5odXJ0Rmxhc2ggPD0gMCkge1xuICAgICAgdC5odXJ0Rmxhc2ggPSAwLjIyO1xuICAgICAgY29uc3QgdGludCA9IFNIT0NLX0lORk9bdGhpcy5uZXh0U2hvY2tdLnRpbnQ7XG4gICAgICB0LnNwcml0ZS5zZXRUaW50KHRpbnQpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgICBpZiAodGhpcy5odXJ0U2Z4Q29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLmh1cnRTZnhDb29sZG93biA9IDAuNDI7XG4gICAgICAgIHRoaXMuc2Z4Py5wbGF5SHVydCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlZXJBY3RpdmVUYXJkaWdyYWRlKHQ6IFRhcmRpZ3JhZGVFbnRpdHksIGR0OiBudW1iZXIsIHNsb3dlZEJ5RnJlZXplOiBib29sZWFuKTogdm9pZCB7XG4gICAgLy8gUGljayBuZWFyZXN0IHJlc291cmNlIG9yIHdhbmRlclxuICAgIGxldCB0YXJnZXRSZXMgPSB0aGlzLnJlc291cmNlcy5maW5kKChyKSA9PiByLmlkID09PSB0LnRhcmdldFJlc291cmNlSWQpO1xuICAgIGlmICghdGFyZ2V0UmVzKSB7XG4gICAgICB0LnRhcmdldFJlc291cmNlSWQgPSBudWxsO1xuICAgICAgY29uc3QgcHJlZmVyV2F0ZXIgPSB0aGlzLndhdGVyIDw9IHRoaXMubW9zcztcbiAgICAgIGxldCBiZXN0U2NvcmUgPSBJbmZpbml0eTtcbiAgICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJlc291cmNlcykge1xuICAgICAgICBpZiAoci5jbGFpbWVkQnkgIT09IG51bGwgJiYgci5jbGFpbWVkQnkgIT09IHQuaWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0LngsIHQueSwgci54LCByLnkpO1xuICAgICAgICBjb25zdCB3ZWlnaHQgPSAocHJlZmVyV2F0ZXIgJiYgci5raW5kID09PSAnd2F0ZXInKSB8fCAoIXByZWZlcldhdGVyICYmIHIua2luZCA9PT0gJ3Nwb3JlJykgPyAwLjcyIDogMS4wO1xuICAgICAgICBjb25zdCBzID0gZCAqIHdlaWdodDtcbiAgICAgICAgaWYgKHMgPCBiZXN0U2NvcmUpIHtcbiAgICAgICAgICBiZXN0U2NvcmUgPSBzO1xuICAgICAgICAgIHRhcmdldFJlcyA9IHI7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICh0YXJnZXRSZXMpIHtcbiAgICAgICAgdGFyZ2V0UmVzLmNsYWltZWRCeSA9IHQuaWQ7XG4gICAgICAgIHQudGFyZ2V0UmVzb3VyY2VJZCA9IHRhcmdldFJlcy5pZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBsZXQgdHggPSB0Lng7XG4gICAgbGV0IHR5ID0gdC55O1xuICAgIGlmICh0YXJnZXRSZXMpIHtcbiAgICAgIHR4ID0gdGFyZ2V0UmVzLng7XG4gICAgICB0eSA9IHRhcmdldFJlcy55O1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoIXQud2FuZGVyVGFyZ2V0IHx8IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odC54LCB0LnksIHQud2FuZGVyVGFyZ2V0LngsIHQud2FuZGVyVGFyZ2V0LnkpIDwgMjIpIHtcbiAgICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgcmFkID0gNDAgKyBNYXRoLnJhbmRvbSgpICogKFBFVFJJX1JBRElVUyAtIDg1KTtcbiAgICAgICAgdC53YW5kZXJUYXJnZXQgPSB7IHg6IE1hdGguY29zKGEpICogcmFkLCB5OiBNYXRoLnNpbihhKSAqIHJhZCB9O1xuICAgICAgfVxuICAgICAgdHggPSB0LndhbmRlclRhcmdldC54O1xuICAgICAgdHkgPSB0LndhbmRlclRhcmdldC55O1xuICAgIH1cblxuICAgIGNvbnN0IGR4ID0gdHggLSB0Lng7XG4gICAgY29uc3QgZHkgPSB0eSAtIHQueTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuXG4gICAgY29uc3QgbWF4U3BlZWQgPSBzbG93ZWRCeUZyZWV6ZSA/IDMyIDogNzY7XG4gICAgaWYgKGRpc3QgPiA0KSB7XG4gICAgICBjb25zdCBkZXNpcmVkSGVhZGluZyA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICAgIGNvbnN0IGRpZmYgPSBQaGFzZXIuTWF0aC5BbmdsZS5XcmFwKGRlc2lyZWRIZWFkaW5nIC0gdC5oZWFkaW5nKTtcbiAgICAgIHQuaGVhZGluZyArPSBQaGFzZXIuTWF0aC5DbGFtcChkaWZmLCAtNS41ICogZHQsIDUuNSAqIGR0KTtcblxuICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLm1pbihtYXhTcGVlZCwgZGlzdCAqIDMuNSk7XG4gICAgICB0LnZ4ID0gTWF0aC5jb3ModC5oZWFkaW5nKSAqIHNwZWVkO1xuICAgICAgdC52eSA9IE1hdGguc2luKHQuaGVhZGluZykgKiBzcGVlZDtcbiAgICAgIHQueCArPSB0LnZ4ICogZHQ7XG4gICAgICB0LnkgKz0gdC52eSAqIGR0O1xuICAgIH1cblxuICAgIC8vIFNvZnQgc2VwYXJhdGlvbiBmcm9tIG90aGVyIHRhcmRpZ3JhZGVzXG4gICAgZm9yIChjb25zdCBvdGhlciBvZiB0aGlzLnRhcmRpZ3JhZGVzKSB7XG4gICAgICBpZiAob3RoZXIuaWQgPT09IHQuaWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgb3ggPSB0LnggLSBvdGhlci54O1xuICAgICAgY29uc3Qgb3kgPSB0LnkgLSBvdGhlci55O1xuICAgICAgY29uc3Qgb2QgPSBNYXRoLmh5cG90KG94LCBveSk7XG4gICAgICBpZiAob2QgPiAwLjAxICYmIG9kIDwgNDIpIHtcbiAgICAgICAgY29uc3QgcHVzaCA9ICg0MiAtIG9kKSAqIDEuNCAqIGR0O1xuICAgICAgICB0LnggKz0gKG94IC8gb2QpICogcHVzaDtcbiAgICAgICAgdC55ICs9IChveSAvIG9kKSAqIHB1c2g7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2xhbXAgaW5zaWRlIHBldHJpIGRpc2hcbiAgICBjb25zdCByTGVuID0gTWF0aC5oeXBvdCh0LngsIHQueSk7XG4gICAgaWYgKHJMZW4gPiBQRVRSSV9SQURJVVMgLSAyOCkge1xuICAgICAgdC54ID0gKHQueCAvIHJMZW4pICogKFBFVFJJX1JBRElVUyAtIDI4KTtcbiAgICAgIHQueSA9ICh0LnkgLyByTGVuKSAqIChQRVRSSV9SQURJVVMgLSAyOCk7XG4gICAgfVxuXG4gICAgdC5zcHJpdGUuc2V0UG9zaXRpb24odC54LCB0LnkpO1xuICAgIHQuc3ByaXRlLnNldFJvdGF0aW9uKHQuaGVhZGluZyk7XG5cbiAgICAvLyBTeW5jIHdhbGsgYW5pbWF0aW9uIHNwZWVkXG4gICAgY29uc3QgbWV0YSA9IHRoaXMuYW5pbU1ldGFbdC52YXJpYW50XTtcbiAgICBpZiAobWV0YS5sb2FkZWQgJiYgdC5zcHJpdGUuYW5pbXMpIHtcbiAgICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdCh0LnZ4LCB0LnZ5KTtcbiAgICAgIGNvbnN0IHJhdGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgoc3BlZWQgKiBtZXRhLmN5Y2xlU2Vjb25kcykgLyAobWV0YS5zdHJpZGVIZWlnaHRzICogNTUpLCAwLjY1LCAxLjgpO1xuICAgICAgdC5zcHJpdGUuYW5pbXMudGltZVNjYWxlID0gc2xvd2VkQnlGcmVlemUgPyAwLjUgOiByYXRlO1xuICAgIH1cblxuICAgIC8vIENvbGxlY3QgdGFyZ2V0IHJlc291cmNlIGlmIGNsb3NlIGVub3VnaFxuICAgIGlmICh0YXJnZXRSZXMgJiYgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0LngsIHQueSwgdGFyZ2V0UmVzLngsIHRhcmdldFJlcy55KSA8IDMwKSB7XG4gICAgICBjb25zdCBpZHggPSB0aGlzLnJlc291cmNlcy5maW5kSW5kZXgoKHIpID0+IHIuaWQgPT09IHRhcmdldFJlcyEuaWQpO1xuICAgICAgaWYgKGlkeCAhPT0gLTEpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICBpZiAodGFyZ2V0UmVzLmtpbmQgPT09ICd3YXRlcicpIHtcbiAgICAgICAgICAgIHRoaXMud2F0ZXIgPSBNYXRoLm1pbig5OTksIHRoaXMud2F0ZXIgKyB0YXJnZXRSZXMudmFsdWUpO1xuICAgICAgICAgICAgdGhpcy5zY29yZSArPSA1O1xuICAgICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0YXJnZXRSZXMueCwgdGFyZ2V0UmVzLnkgLSAxNCwgYCske3RhcmdldFJlcy52YWx1ZX1gLCAnIzJmYThiOCcpO1xuICAgICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRhcmdldFJlcy54LCB0YXJnZXRSZXMueSwgMHg3MGUxZjUsIDgpO1xuICAgICAgICAgICAgdGhpcy5zZng/LnBsYXlGb3JhZ2VQb3AodHJ1ZSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMubW9zcyA9IE1hdGgubWluKDk5OSwgdGhpcy5tb3NzICsgdGFyZ2V0UmVzLnZhbHVlKTtcbiAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gNTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGFyZ2V0UmVzLngsIHRhcmdldFJlcy55IC0gMTQsIGArJHt0YXJnZXRSZXMudmFsdWV9YCwgJyM0N2EzNjInKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25CdXJzdCh0YXJnZXRSZXMueCwgdGFyZ2V0UmVzLnksIDB4YzNlNjc1LCA4KTtcbiAgICAgICAgICAgIHRoaXMuc2Z4Py5wbGF5Rm9yYWdlUG9wKGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgdGFyZ2V0UmVzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucmVzb3VyY2VzLnNwbGljZShpZHgsIDEpO1xuICAgICAgfVxuICAgICAgdC50YXJnZXRSZXNvdXJjZUlkID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaG9ja0F0bW9zcGhlcmUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG92ID0gdGhpcy5zaG9ja092ZXJsYXlHZng7XG4gICAgY29uc3Qgd3YgPSB0aGlzLnNob2NrV2F2ZUdmeDtcbiAgICBvdi5jbGVhcigpO1xuICAgIHd2LmNsZWFyKCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NhbG0nKSByZXR1cm47XG5cbiAgICB0aGlzLnNob2NrV2F2ZVBoYXNlICs9IGR0O1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjA4ICsgTWF0aC5hYnMoTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiA0LjUpKSAqIDAuMTtcbiAgICAgIGNvbnN0IGNvbG9yID0gU0hPQ0tfSU5GT1t0aGlzLm5leHRTaG9ja10udGludDtcbiAgICAgIG92LmxpbmVTdHlsZSgxMCwgY29sb3IsIHB1bHNlICogMi4yKTtcbiAgICAgIG92LnN0cm9rZUNpcmNsZSgwLCAwLCBQRVRSSV9SQURJVVMgKyA4KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JlY292ZXJ5Jykge1xuICAgICAgY29uc3QgcmluZ1IgPSAoKHRoaXMud29ybGRUaW1lICogOTApICUgUEVUUklfUkFESVVTKTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMC4yNCAqICgxIC0gcmluZ1IgLyBQRVRSSV9SQURJVVMpKTtcbiAgICAgIHd2LmxpbmVTdHlsZSg0LCAweDYyZDllOCwgYWxwaGEpO1xuICAgICAgd3Yuc3Ryb2tlQ2lyY2xlKDAsIDAsIHJpbmdSKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBBQ1RJVkUgU0hPQ0sgVkZYXG4gICAgaWYgKHRoaXMubmV4dFNob2NrID09PSAnZGVzaWNjYXRpb24nKSB7XG4gICAgICBjb25zdCBhID0gMC4xNiArIE1hdGguc2luKHRoaXMud29ybGRUaW1lICogNSkgKiAwLjA0O1xuICAgICAgb3YuZmlsbFN0eWxlKDB4ZmZhOTNiLCBhKTtcbiAgICAgIG92LmZpbGxDaXJjbGUoMCwgMCwgUEVUUklfUkFESVVTICsgMTQpO1xuICAgICAgLy8gUmlzaW5nIGhlYXQgc2hpbW1lciBhcmNzXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCB5ID0gLVBFVFJJX1JBRElVUyArICgoKHRoaXMuc2hvY2tXYXZlUGhhc2UgKiAxMTAgKyBpICogMjQwKSAlIChQRVRSSV9SQURJVVMgKiAyKSkpO1xuICAgICAgICB3di5saW5lU3R5bGUoNCwgMHhmZmUyOWMsIDAuMzUpO1xuICAgICAgICB3di5iZWdpblBhdGgoKTtcbiAgICAgICAgZm9yIChsZXQgeCA9IC0yNjA7IHggPD0gMjYwOyB4ICs9IDI2KSB7XG4gICAgICAgICAgY29uc3Qgd3kgPSB5ICsgTWF0aC5zaW4oeCAqIDAuMDMgKyB0aGlzLndvcmxkVGltZSAqIDgpICogODtcbiAgICAgICAgICBpZiAoeCA9PT0gLTI2MCkgd3YubW92ZVRvKHgsIHd5KTtcbiAgICAgICAgICBlbHNlIHd2LmxpbmVUbyh4LCB3eSk7XG4gICAgICAgIH1cbiAgICAgICAgd3Yuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5uZXh0U2hvY2sgPT09ICdmcmVlemUnKSB7XG4gICAgICBjb25zdCBhID0gMC4xNiArIE1hdGguc2luKHRoaXMud29ybGRUaW1lICogMy41KSAqIDAuMDM7XG4gICAgICBvdi5maWxsU3R5bGUoMHg2YmRiZjUsIGEpO1xuICAgICAgb3YuZmlsbENpcmNsZSgwLCAwLCBQRVRSSV9SQURJVVMgKyAxNCk7XG4gICAgICAvLyBDcmVlcGluZyBmcm9zdCBjcnlzdGFsIHNwaWtlcyBhcm91bmQgcmltXG4gICAgICB3di5saW5lU3R5bGUoMywgMHhkOGY4ZmYsIDAuNTUpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IChpIC8gMTYpICogTWF0aC5QSSAqIDIgKyBNYXRoLnNpbih0aGlzLndvcmxkVGltZSkgKiAwLjAzO1xuICAgICAgICBjb25zdCBpbm5lciA9IFBFVFJJX1JBRElVUyAtIDM2IC0gKGkgJSAyKSAqIDI2O1xuICAgICAgICB3di5iZWdpblBhdGgoKTtcbiAgICAgICAgd3YubW92ZVRvKE1hdGguY29zKGFuZykgKiAoUEVUUklfUkFESVVTICsgMTApLCBNYXRoLnNpbihhbmcpICogKFBFVFJJX1JBRElVUyArIDEwKSk7XG4gICAgICAgIHd2LmxpbmVUbyhNYXRoLmNvcyhhbmcpICogaW5uZXIsIE1hdGguc2luKGFuZykgKiBpbm5lcik7XG4gICAgICAgIHd2LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU29sYXIgVVYgQmxhc3RcbiAgICAgIGNvbnN0IGEgPSAwLjE1ICsgTWF0aC5hYnMoTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiA3KSkgKiAwLjEyO1xuICAgICAgb3YuZmlsbFN0eWxlKDB4ZDk0YmU4LCBhKTtcbiAgICAgIG92LmZpbGxDaXJjbGUoMCwgMCwgUEVUUklfUkFESVVTICsgMTQpO1xuICAgICAgLy8gRXhwYW5kaW5nIFVWIHB1bHNlIHJpbmdzXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgICBjb25zdCByID0gKCh0aGlzLnNob2NrV2F2ZVBoYXNlICogMjIwICsgaSAqIDE4NSkgJSAoUEVUUklfUkFESVVTICsgMjApKTtcbiAgICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAwLjU1ICogKDEgLSByIC8gKFBFVFJJX1JBRElVUyArIDIwKSkpO1xuICAgICAgICB3di5saW5lU3R5bGUoNiwgMHhmNmI1ZmYsIGFscGhhKTtcbiAgICAgICAgd3Yuc3Ryb2tlQ2lyY2xlKDAsIDAsIHIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoeCwgeSwgJ3NvZnRfZG90Jywge1xuICAgICAgc3BlZWQ6IHsgbWluOiAyNSwgbWF4OiA5NSB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuMzQsIGVuZDogMCB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDAuOSwgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogNDIwLFxuICAgICAgdGludDogY29sb3IsXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSk7XG4gICAgZW1pdHRlci5zZXREZXB0aCgzMCk7XG4gICAgZW1pdHRlci5leHBsb2RlKGNvdW50KTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNDgwLCAoKSA9PiBlbWl0dGVyLmRlc3Ryb3koKSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyNmY2ZhZjInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNTApO1xuXG4gICAgdGhpcy5mbG9hdGluZ1RleHRzLnB1c2goe1xuICAgICAgdGV4dCxcbiAgICAgIHZ5OiAtMzQsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMS4wNSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRmxvYXRpbmdUZXh0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdUZXh0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZiA9IHRoaXMuZmxvYXRpbmdUZXh0c1tpXTtcbiAgICAgIGYubGlmZSArPSBkdDtcbiAgICAgIGYudGV4dC55ICs9IGYudnkgKiBkdDtcbiAgICAgIGYudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gZi5saWZlIC8gZi5tYXhMaWZlKSk7XG4gICAgICBpZiAoZi5saWZlID49IGYubWF4TGlmZSkge1xuICAgICAgICBmLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0aW5nVGV4dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBjb25zdCBzdXJ2aXZlZCA9IE1hdGgubWF4KDAsIHRoaXMuY3ljbGUgLSAxKTtcbiAgICB0aGlzLmJlc3RDeWNsZXMgPSBNYXRoLm1heCh0aGlzLmJlc3RDeWNsZXMsIHN1cnZpdmVkKTtcbiAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCBNYXRoLmZsb29yKHRoaXMuc2NvcmUpKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdyZWNvcmQnLCB0aGlzLmJlc3RDeWNsZXMsIHRoaXMuYmVzdFNjb3JlKTtcbiAgICB0aGlzLmVtaXRIdWRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IFtcbiAgICAgIEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpLFxuICAgICAgQm9vbGVhbihwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZCksXG4gICAgICBCb29sZWFuKHBhZC5idXR0b25zWzJdPy5wcmVzc2VkKSxcbiAgICAgIEJvb2xlYW4ocGFkLmJ1dHRvbnNbM10/LnByZXNzZWQpLFxuICAgIF07XG5cbiAgICBpZiAocHJlc3NlZFswXSAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnNbMF0pIHRoaXMudG9nZ2xlQWxsVHVuKCk7XG4gICAgaWYgKHByZXNzZWRbMV0gJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zWzFdKSB0aGlzLmhhdGNoVGFyZGlncmFkZSgpO1xuICAgIGlmIChwcmVzc2VkWzJdICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1syXSkgdGhpcy5leHBhbmRNb3NzKCk7XG4gICAgaWYgKHByZXNzZWRbM10gJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zWzNdKSB0aGlzLnVwZ3JhZGVEc3VwKCk7XG5cbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IHByZXNzZWQ7XG4gIH1cblxuICBwcml2YXRlIGVtaXRIdWRTbmFwc2hvdCgpOiB2b2lkIHtcbiAgICBsZXQgYWN0aXZlQ291bnQgPSAwO1xuICAgIGxldCB0dW5Db3VudCA9IDA7XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGFyZGlncmFkZXMpIHtcbiAgICAgIGlmICh0LnN0YXRlID09PSAndHVuJyB8fCB0LnN0YXRlID09PSAnZW50ZXJpbmdfdHVuJykgdHVuQ291bnQrKztcbiAgICAgIGVsc2UgYWN0aXZlQ291bnQrKztcbiAgICB9XG5cbiAgICBjb25zdCBtYXhQb3AgPSB0aGlzLmdldE1heFBvcHVsYXRpb24oKTtcbiAgICBjb25zdCBoYXRjaENvc3QgPSBnZXRIYXRjaENvc3QodGhpcy50YXJkaWdyYWRlcy5sZW5ndGgpO1xuICAgIGNvbnN0IG1vc3NDb3N0ID0gZ2V0TW9zc0V4cGFuZENvc3QodGhpcy5tb3NzUGF0Y2hlcy5sZW5ndGgpO1xuICAgIGNvbnN0IGRzdXBDb3N0ID0gZ2V0RHN1cFVwZ3JhZGVDb3N0KHRoaXMuZHN1cExldmVsKTtcblxuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2h1ZCcsIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICB3YXRlcjogdGhpcy53YXRlcixcbiAgICAgIG1vc3M6IHRoaXMubW9zcyxcbiAgICAgIHBvcHVsYXRpb246IHRoaXMudGFyZGlncmFkZXMubGVuZ3RoLFxuICAgICAgYWN0aXZlQ291bnQsXG4gICAgICB0dW5Db3VudCxcbiAgICAgIG1heFBvcHVsYXRpb246IG1heFBvcCxcbiAgICAgIGN5Y2xlOiB0aGlzLmN5Y2xlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIG5leHRTaG9jazogdGhpcy5uZXh0U2hvY2ssXG4gICAgICBwaGFzZVRpbWVMZWZ0OiB0aGlzLnBoYXNlVGltZUxlZnQsXG4gICAgICBwaGFzZUR1cmF0aW9uOiB0aGlzLnBoYXNlRHVyYXRpb24sXG4gICAgICBkc3VwTGV2ZWw6IHRoaXMuZHN1cExldmVsLFxuICAgICAgbW9zc0NvdW50OiB0aGlzLm1vc3NQYXRjaGVzLmxlbmd0aCxcbiAgICAgIHBlYWtQb3B1bGF0aW9uOiB0aGlzLnBlYWtQb3B1bGF0aW9uLFxuICAgICAgYmVzdEN5Y2xlczogdGhpcy5iZXN0Q3ljbGVzLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIGFsbFR1bm5lZDogYWN0aXZlQ291bnQgPT09IDAgJiYgdHVuQ291bnQgPiAwLFxuICAgICAgY29zdHM6IHtcbiAgICAgICAgaGF0Y2g6IHtcbiAgICAgICAgICAuLi5oYXRjaENvc3QsXG4gICAgICAgICAgY2FuQWZmb3JkOiB0aGlzLndhdGVyID49IGhhdGNoQ29zdC53YXRlciAmJiB0aGlzLm1vc3MgPj0gaGF0Y2hDb3N0Lm1vc3MsXG4gICAgICAgICAgYXRDYXA6IHRoaXMudGFyZGlncmFkZXMubGVuZ3RoID49IG1heFBvcCxcbiAgICAgICAgfSxcbiAgICAgICAgbW9zczoge1xuICAgICAgICAgIC4uLm1vc3NDb3N0LFxuICAgICAgICAgIGNhbkFmZm9yZDogdGhpcy53YXRlciA+PSBtb3NzQ29zdC53YXRlciAmJiB0aGlzLm1vc3MgPj0gbW9zc0Nvc3QubW9zcyxcbiAgICAgICAgICBhdENhcDogdGhpcy5tb3NzUGF0Y2hlcy5sZW5ndGggPj0gTUFYX01PU1NfUEFUQ0hFUyxcbiAgICAgICAgfSxcbiAgICAgICAgZHN1cDoge1xuICAgICAgICAgIC4uLmRzdXBDb3N0LFxuICAgICAgICAgIGNhbkFmZm9yZDogdGhpcy53YXRlciA+PSBkc3VwQ29zdC53YXRlciAmJiB0aGlzLm1vc3MgPj0gZHN1cENvc3QubW9zcyxcbiAgICAgICAgICBhdE1heDogdGhpcy5kc3VwTGV2ZWwgPj0gTUFYX0RTVVBfTEVWRUwsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUgeyBTaG9ja1R5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQRVRSSV9SQURJVVMgPSAzNzA7XG5cbmV4cG9ydCBjb25zdCBJTklUSUFMX1dBVEVSID0gNDU7XG5leHBvcnQgY29uc3QgSU5JVElBTF9NT1NTID0gMzU7XG5leHBvcnQgY29uc3QgSU5JVElBTF9QT1BVTEFUSU9OID0gMztcbmV4cG9ydCBjb25zdCBJTklUSUFMX01PU1NfUEFUQ0hFUyA9IDM7XG5leHBvcnQgY29uc3QgTUFYX01PU1NfUEFUQ0hFUyA9IDg7XG5leHBvcnQgY29uc3QgQkFTRV9NQVhfUE9QID0gNjtcbmV4cG9ydCBjb25zdCBQT1BfUEVSX0VYVFJBX01PU1MgPSAyO1xuZXhwb3J0IGNvbnN0IE1BWF9EU1VQX0xFVkVMID0gNTtcblxuZXhwb3J0IGNvbnN0IFJFSFlEUkFURV9XQVRFUl9DT1NUID0gMS41O1xuXG5leHBvcnQgY29uc3QgU0hPQ0tfSU5GTzogUmVjb3JkPFxuICBTaG9ja1R5cGUsXG4gIHtcbiAgICBuYW1lOiBzdHJpbmc7XG4gICAgc2hvcnROYW1lOiBzdHJpbmc7XG4gICAgd2FybmluZ1RpcDogc3RyaW5nO1xuICAgIGFjdGl2ZVRpcDogc3RyaW5nO1xuICAgIGNvbG9ySGV4OiBzdHJpbmc7XG4gICAgdGludDogbnVtYmVyO1xuICB9XG4+ID0ge1xuICBkZXNpY2NhdGlvbjoge1xuICAgIG5hbWU6ICdERVNJQ0NBVElPTiBXQVZFJyxcbiAgICBzaG9ydE5hbWU6ICdEZXNpY2NhdGlvbicsXG4gICAgd2FybmluZ1RpcDogJ0RyeSBoZWF0IGluY29taW5nISBUb2dnbGUgVFVOIHRvIHByZXNlcnZlIHdhdGVyJyxcbiAgICBhY3RpdmVUaXA6ICdEcm9wbGV0cyBldmFwb3JhdGluZyBcdTIwMTQga2VlcCB3YXRlciBiZWFycyBpbiBUdW4hJyxcbiAgICBjb2xvckhleDogJyNkOTgyMmInLFxuICAgIHRpbnQ6IDB4ZmZiMzQ3LFxuICB9LFxuICBmcmVlemU6IHtcbiAgICBuYW1lOiAnREVFUCBGUkVFWkUnLFxuICAgIHNob3J0TmFtZTogJ0RlZXAgRnJlZXplJyxcbiAgICB3YXJuaW5nVGlwOiAnQ3J5byBmcm9zdCBjcmVlcGluZyBpbiEgUmV0cmFjdCBpbnRvIGdsYXNzIFR1bnMnLFxuICAgIGFjdGl2ZVRpcDogJ1N1Yi16ZXJvIGljZSBjcnlzdGFscyBcdTIwMTQgYWN0aXZlIGJlYXJzIGZyZWV6ZSEnLFxuICAgIGNvbG9ySGV4OiAnIzIxOTZiOCcsXG4gICAgdGludDogMHg3MGUxZmYsXG4gIH0sXG4gIHV2OiB7XG4gICAgbmFtZTogJ1NPTEFSIFVWIEJMQVNUJyxcbiAgICBzaG9ydE5hbWU6ICdTb2xhciBVVicsXG4gICAgd2FybmluZ1RpcDogJ0JsaW5kaW5nIFVWIGZsYXJlISBFbmdhZ2UgRFNVUCBnbGFzcyBzaGllbGRzJyxcbiAgICBhY3RpdmVUaXA6ICdSYWRpYXRpb24gc3VyZ2UgXHUyMDE0IERTVVAgVHVucyBibG9jayBhbGwgVVYhJyxcbiAgICBjb2xvckhleDogJyNhODMyYjUnLFxuICAgIHRpbnQ6IDB4ZTA2NmZmLFxuICB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldEhhdGNoQ29zdChjdXJyZW50UG9wOiBudW1iZXIpOiB7IHdhdGVyOiBudW1iZXI7IG1vc3M6IG51bWJlciB9IHtcbiAgY29uc3QgZXh0cmEgPSBNYXRoLm1heCgwLCBjdXJyZW50UG9wIC0gSU5JVElBTF9QT1BVTEFUSU9OKTtcbiAgcmV0dXJuIHtcbiAgICB3YXRlcjogMTYgKyBleHRyYSAqIDQsXG4gICAgbW9zczogMjAgKyBleHRyYSAqIDUsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRNb3NzRXhwYW5kQ29zdChtb3NzQ291bnQ6IG51bWJlcik6IHsgd2F0ZXI6IG51bWJlcjsgbW9zczogbnVtYmVyIH0ge1xuICBjb25zdCBleHRyYSA9IE1hdGgubWF4KDAsIG1vc3NDb3VudCAtIElOSVRJQUxfTU9TU19QQVRDSEVTKTtcbiAgcmV0dXJuIHtcbiAgICB3YXRlcjogMTUgKyBleHRyYSAqIDYsXG4gICAgbW9zczogMjQgKyBleHRyYSAqIDgsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXREc3VwVXBncmFkZUNvc3QoZHN1cExldmVsOiBudW1iZXIpOiB7IHdhdGVyOiBudW1iZXI7IG1vc3M6IG51bWJlciB9IHtcbiAgY29uc3QgZXh0cmEgPSBNYXRoLm1heCgwLCBkc3VwTGV2ZWwgLSAxKTtcbiAgcmV0dXJuIHtcbiAgICB3YXRlcjogMjAgKyBleHRyYSAqIDEwLFxuICAgIG1vc3M6IDIwICsgZXh0cmEgKiAxMCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFR1blRyYW5zaXRpb25TZWNvbmRzKGRzdXBMZXZlbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KDAuMzIsIDEuMTUgLSAoZHN1cExldmVsIC0gMSkgKiAwLjIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2hvY2tSZXNpbGllbmNlTXVsdGlwbGllcihkc3VwTGV2ZWw6IG51bWJlcik6IG51bWJlciB7XG4gIC8vIEhpZ2hlciBEU1VQIGxldmVsIHJlZHVjZXMgZGFtYWdlIHRha2VuIHdoaWxlIGFjdGl2ZSBvciBtaWQtdHJhbnNpdGlvblxuICByZXR1cm4gTWF0aC5tYXgoMC40NSwgMS4wIC0gKGRzdXBMZXZlbCAtIDEpICogMC4xMyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQaGFzZUR1cmF0aW9ucyhjeWNsZTogbnVtYmVyKToge1xuICBjYWxtOiBudW1iZXI7XG4gIHdhcm5pbmc6IG51bWJlcjtcbiAgc2hvY2s6IG51bWJlcjtcbiAgcmVjb3Zlcnk6IG51bWJlcjtcbn0ge1xuICByZXR1cm4ge1xuICAgIGNhbG06IE1hdGgubWF4KDkuNSwgMTQuMCAtIChjeWNsZSAtIDEpICogMC40NSksXG4gICAgd2FybmluZzogTWF0aC5tYXgoNC4wLCA1LjUgLSAoY3ljbGUgLSAxKSAqIDAuMTIpLFxuICAgIHNob2NrOiBNYXRoLm1pbigxMS41LCA3LjIgKyAoY3ljbGUgLSAxKSAqIDAuNDUpLFxuICAgIHJlY292ZXJ5OiA1LjUsXG4gIH07XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IE1BWF9EU1VQX0xFVkVMLCBTSE9DS19JTkZPIH0gZnJvbSAnLi4vZ2FtZS9jb25zdGFudHMnO1xuaW1wb3J0IHR5cGUgeyBIdWRTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IHR5cGUgSHVkQWN0aW9uRXZlbnQgPVxuICB8ICdzdGFydCdcbiAgfCAncmVzdGFydCdcbiAgfCAndG9nZ2xlLXR1bi1hbGwnXG4gIHwgJ2hhdGNoJ1xuICB8ICdleHBhbmQtbW9zcydcbiAgfCAndXBncmFkZS1kc3VwJ1xuICB8ICd0b2dnbGUtbXV0ZSc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIGV4dGVuZHMgRXZlbnRFbWl0dGVyPHsgYWN0aW9uOiAoYWN0aW9uOiBIdWRBY3Rpb25FdmVudCkgPT4gdm9pZCB9PiB7XG4gIHByaXZhdGUgdWlMYXllcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXk6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVMYWJlbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRXYXRlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTW9zczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUG9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRDeWNsZTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzaG9ja0Jhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2hvY2tUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2hvY2tUaW1lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2hvY2tCYXJGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzaG9ja1N1YjogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5UdW5BbGw6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHR1bkFsbExhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dW5BbGxTdWI6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuSGF0Y2g6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvc3RIYXRjaDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5Nb3NzOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjb3N0TW9zczogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5Ec3VwOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBsYWJlbERzdXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvc3REc3VwOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHRpdGxlUmVjb3JkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb0N5Y2xlczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29TY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29QZWFrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb0Jlc3Q6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbGFzdFNjcmVlbjogc3RyaW5nID0gJyc7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcblxuICAgIHRoaXMudWlMYXllciA9IHRoaXMubXVzdEdldCgndWktbGF5ZXInKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMubXVzdEdldCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5ID0gdGhpcy5tdXN0R2V0KCdnYW1lb3Zlci1vdmVybGF5Jyk7XG5cbiAgICB0aGlzLmJ0blN0YXJ0ID0gdGhpcy5tdXN0R2V0KCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlc3RhcnQgPSB0aGlzLm11c3RHZXQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5NdXRlID0gdGhpcy5tdXN0R2V0KCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubXV0ZUxhYmVsID0gdGhpcy5tdXN0R2V0KCdtdXRlLWxhYmVsJyk7XG5cbiAgICB0aGlzLmh1ZFdhdGVyID0gdGhpcy5tdXN0R2V0KCdodWQtd2F0ZXInKTtcbiAgICB0aGlzLmh1ZE1vc3MgPSB0aGlzLm11c3RHZXQoJ2h1ZC1tb3NzJyk7XG4gICAgdGhpcy5odWRQb3AgPSB0aGlzLm11c3RHZXQoJ2h1ZC1wb3AnKTtcbiAgICB0aGlzLmh1ZEN5Y2xlID0gdGhpcy5tdXN0R2V0KCdodWQtY3ljbGUnKTtcblxuICAgIHRoaXMuc2hvY2tCYW5uZXIgPSB0aGlzLm11c3RHZXQoJ3Nob2NrLWJhbm5lcicpO1xuICAgIHRoaXMuc2hvY2tUaXRsZSA9IHRoaXMubXVzdEdldCgnc2hvY2stdGl0bGUnKTtcbiAgICB0aGlzLnNob2NrVGltZXIgPSB0aGlzLm11c3RHZXQoJ3Nob2NrLXRpbWVyJyk7XG4gICAgdGhpcy5zaG9ja0JhckZpbGwgPSB0aGlzLm11c3RHZXQoJ3Nob2NrLWJhci1maWxsJyk7XG4gICAgdGhpcy5zaG9ja1N1YiA9IHRoaXMubXVzdEdldCgnc2hvY2stc3ViJyk7XG5cbiAgICB0aGlzLmJ0blR1bkFsbCA9IHRoaXMubXVzdEdldCgnYnRuLXR1bi1hbGwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnR1bkFsbExhYmVsID0gdGhpcy5tdXN0R2V0KCd0dW4tYWxsLWxhYmVsJyk7XG4gICAgdGhpcy50dW5BbGxTdWIgPSB0aGlzLm11c3RHZXQoJ3R1bi1hbGwtc3ViJyk7XG5cbiAgICB0aGlzLmJ0bkhhdGNoID0gdGhpcy5tdXN0R2V0KCdidG4taGF0Y2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmNvc3RIYXRjaCA9IHRoaXMubXVzdEdldCgnY29zdC1oYXRjaCcpO1xuXG4gICAgdGhpcy5idG5Nb3NzID0gdGhpcy5tdXN0R2V0KCdidG4tbW9zcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuY29zdE1vc3MgPSB0aGlzLm11c3RHZXQoJ2Nvc3QtbW9zcycpO1xuXG4gICAgdGhpcy5idG5Ec3VwID0gdGhpcy5tdXN0R2V0KCdidG4tZHN1cCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubGFiZWxEc3VwID0gdGhpcy5tdXN0R2V0KCdsYWJlbC1kc3VwJyk7XG4gICAgdGhpcy5jb3N0RHN1cCA9IHRoaXMubXVzdEdldCgnY29zdC1kc3VwJyk7XG5cbiAgICB0aGlzLnRpdGxlUmVjb3JkID0gdGhpcy5tdXN0R2V0KCd0aXRsZS1yZWNvcmQnKTtcbiAgICB0aGlzLmdvQ3ljbGVzID0gdGhpcy5tdXN0R2V0KCdnby1jeWNsZXMnKTtcbiAgICB0aGlzLmdvU2NvcmUgPSB0aGlzLm11c3RHZXQoJ2dvLXNjb3JlJyk7XG4gICAgdGhpcy5nb1BlYWsgPSB0aGlzLm11c3RHZXQoJ2dvLXBlYWsnKTtcbiAgICB0aGlzLmdvQmVzdCA9IHRoaXMubXVzdEdldCgnZ28tYmVzdCcpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIG11c3RHZXQoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgSFVEIGVsZW1lbnQ6ICMke2lkfWApO1xuICAgIHJldHVybiBlbDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSB7XG4gICAgICAgIHRoaXMuZW1pdCgnYWN0aW9uJywgJ3N0YXJ0Jyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ2FjdGlvbicsICdyZXN0YXJ0Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1bkFsbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgnYWN0aW9uJywgJ3RvZ2dsZS10dW4tYWxsJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkhhdGNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCdhY3Rpb24nLCAnaGF0Y2gnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTW9zcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgnYWN0aW9uJywgJ2V4cGFuZC1tb3NzJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkRzdXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ2FjdGlvbicsICd1cGdyYWRlLWRzdXAnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgnYWN0aW9uJywgJ3RvZ2dsZS1tdXRlJyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHkoYmVzdEN5Y2xlczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnU1RBUlQgQ09MT05ZJztcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGNvbnN0IGNvbnRyb2xIaW50ID0gaXNUb3VjaFxuICAgICAgPyAnVGFwIHdhdGVyIGJlYXJzIG9yIHVzZSBUVU4gQUxMIHRvIHNoZWx0ZXInXG4gICAgICA6ICdDbGljayB3YXRlciBiZWFycyBvciBwcmVzcyBTUEFDRSB0byB0b2dnbGUgVHVuIFN0YXRlJztcbiAgICB0aGlzLnRpdGxlUmVjb3JkLnRleHRDb250ZW50ID1cbiAgICAgIGJlc3RDeWNsZXMgPiAwID8gYEJlc3QgU3Vydml2YWw6ICR7YmVzdEN5Y2xlc30gQ3ljbGVzIFx1MjAyMiAke2NvbnRyb2xIaW50fWAgOiBjb250cm9sSGludDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUxhYmVsLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURUQnIDogJ1NGWCBPTic7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNuYXA6IEh1ZFNuYXBzaG90KTogdm9pZCB7XG4gICAgaWYgKHNuYXAuc2NyZWVuICE9PSB0aGlzLmxhc3RTY3JlZW4pIHtcbiAgICAgIHRoaXMubGFzdFNjcmVlbiA9IHNuYXAuc2NyZWVuO1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICAgIHRoaXMudWlMYXllci5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5nb0N5Y2xlcy50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLm1heCgwLCBzbmFwLmN5Y2xlIC0gMSkpO1xuICAgICAgICB0aGlzLmdvU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcihzbmFwLnNjb3JlKSk7XG4gICAgICAgIHRoaXMuZ29QZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAucGVha1BvcHVsYXRpb24pO1xuICAgICAgICB0aGlzLmdvQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmJlc3RDeWNsZXMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICB0aGlzLmh1ZFdhdGVyLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3Ioc25hcC53YXRlcikpO1xuICAgIHRoaXMuaHVkTW9zcy50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLmZsb29yKHNuYXAubW9zcykpO1xuICAgIHRoaXMuaHVkUG9wLnRleHRDb250ZW50ID0gYCR7c25hcC5wb3B1bGF0aW9ufSAvICR7c25hcC5tYXhQb3B1bGF0aW9ufWA7XG4gICAgdGhpcy5odWRDeWNsZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmN5Y2xlKTtcblxuICAgIGNvbnN0IHNob2NrTWV0YSA9IFNIT0NLX0lORk9bc25hcC5uZXh0U2hvY2tdO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KFxuICAgICAgMCxcbiAgICAgIE1hdGgubWluKDEwMCwgKHNuYXAucGhhc2VUaW1lTGVmdCAvIE1hdGgubWF4KDAuMSwgc25hcC5waGFzZUR1cmF0aW9uKSkgKiAxMDApLFxuICAgICk7XG4gICAgdGhpcy5zaG9ja1RpbWVyLnRleHRDb250ZW50ID0gYCR7TWF0aC5tYXgoMCwgc25hcC5waGFzZVRpbWVMZWZ0KS50b0ZpeGVkKDEpfXNgO1xuICAgIHRoaXMuc2hvY2tCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0LnRvRml4ZWQoMSl9JWA7XG5cbiAgICB0aGlzLnNob2NrQmFubmVyLmNsYXNzTmFtZSA9ICdzaG9jay1iYW5uZXInO1xuICAgIGlmIChzbmFwLnBoYXNlID09PSAnY2FsbScpIHtcbiAgICAgIHRoaXMuc2hvY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgncGhhc2UtY2FsbScpO1xuICAgICAgdGhpcy5zaG9ja1RpdGxlLnRleHRDb250ZW50ID0gYENBTE0gSEFCSVRBVCBcdTIwMjIgTmV4dDogJHtzaG9ja01ldGEuc2hvcnROYW1lfWA7XG4gICAgICB0aGlzLnNob2NrU3ViLnRleHRDb250ZW50ID0gJ1dhdGVyIGJlYXJzIGFyZSBmb3JhZ2luZyBtb3NzIHNwb3JlcyAmIGRyb3BsZXRzJztcbiAgICAgIHRoaXMuc2hvY2tCYXJGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnIzRlYTU2OCc7XG4gICAgfSBlbHNlIGlmIChzbmFwLnBoYXNlID09PSAnd2FybmluZycpIHtcbiAgICAgIHRoaXMuc2hvY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgncGhhc2Utd2FybmluZycpO1xuICAgICAgdGhpcy5zaG9ja1RpdGxlLnRleHRDb250ZW50ID0gYElOQ09NSU5HICR7c2hvY2tNZXRhLm5hbWV9IWA7XG4gICAgICB0aGlzLnNob2NrU3ViLnRleHRDb250ZW50ID0gc2hvY2tNZXRhLndhcm5pbmdUaXA7XG4gICAgICB0aGlzLnNob2NrQmFyRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gc2hvY2tNZXRhLmNvbG9ySGV4O1xuICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ3Nob2NrJykge1xuICAgICAgdGhpcy5zaG9ja0Jhbm5lci5jbGFzc0xpc3QuYWRkKGBwaGFzZS1zaG9jay0ke3NuYXAubmV4dFNob2NrfWApO1xuICAgICAgdGhpcy5zaG9ja1RpdGxlLnRleHRDb250ZW50ID0gYCR7c2hvY2tNZXRhLm5hbWV9IEFDVElWRWA7XG4gICAgICB0aGlzLnNob2NrU3ViLnRleHRDb250ZW50ID0gc2hvY2tNZXRhLmFjdGl2ZVRpcDtcbiAgICAgIHRoaXMuc2hvY2tCYXJGaWxsLnN0eWxlLmJhY2tncm91bmQgPSBzaG9ja01ldGEuY29sb3JIZXg7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hvY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgncGhhc2UtcmVjb3ZlcnknKTtcbiAgICAgIHRoaXMuc2hvY2tUaXRsZS50ZXh0Q29udGVudCA9ICdSRUNPVkVSWSBcdTIwMjIgRlJFU0ggV0FURVIgUkVUVVJOSU5HJztcbiAgICAgIHRoaXMuc2hvY2tTdWIudGV4dENvbnRlbnQgPSAnUmVoeWRyYXRlIHlvdXIgZ2xhc3MgdHVucyB0byBmb3JhZ2UgJiBncm93ISc7XG4gICAgICB0aGlzLnNob2NrQmFyRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJyMzYmI2YzQnO1xuICAgIH1cblxuICAgIC8vIENvbG9ueSBUdW4gLyBSZWh5ZHJhdGUgdG9nZ2xlXG4gICAgdGhpcy5idG5UdW5BbGwuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtdHVubmVkJywgc25hcC5hbGxUdW5uZWQpO1xuICAgIGlmIChzbmFwLmFsbFR1bm5lZCkge1xuICAgICAgdGhpcy50dW5BbGxMYWJlbC50ZXh0Q29udGVudCA9ICdSRUhZRFJBVEUgQUxMJztcbiAgICAgIHRoaXMudHVuQWxsU3ViLnRleHRDb250ZW50ID1cbiAgICAgICAgc25hcC5waGFzZSA9PT0gJ3Nob2NrJ1xuICAgICAgICAgID8gJ1dhaXQgZm9yIHNob2NrIHRvIGNsZWFyISdcbiAgICAgICAgICA6IGBXYWtlICR7c25hcC50dW5Db3VudH0gZ2xhc3MgdHVuJHtzbmFwLnR1bkNvdW50ID09PSAxID8gJycgOiAncyd9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dW5BbGxMYWJlbC50ZXh0Q29udGVudCA9ICdUVU4gQUxMJztcbiAgICAgIHRoaXMudHVuQWxsU3ViLnRleHRDb250ZW50ID0gYFNoaWVsZCAke3NuYXAuYWN0aXZlQ291bnR9IGFjdGl2ZSBiZWFyJHtzbmFwLmFjdGl2ZUNvdW50ID09PSAxID8gJycgOiAncyd9YDtcbiAgICB9XG5cbiAgICAvLyBIYXRjaCBidXR0b25cbiAgICB0aGlzLmJ0bkhhdGNoLmRpc2FibGVkID0gIXNuYXAuY29zdHMuaGF0Y2guY2FuQWZmb3JkIHx8IHNuYXAuY29zdHMuaGF0Y2guYXRDYXA7XG4gICAgdGhpcy5jb3N0SGF0Y2gudGV4dENvbnRlbnQgPSBzbmFwLmNvc3RzLmhhdGNoLmF0Q2FwXG4gICAgICA/ICdFeHBhbmQgTW9zcyBmb3Igc3BhY2UnXG4gICAgICA6IGAke3NuYXAuY29zdHMuaGF0Y2gud2F0ZXJ9IFdhdGVyIFx1MjAyMiAke3NuYXAuY29zdHMuaGF0Y2gubW9zc30gTW9zc2A7XG5cbiAgICAvLyBFeHBhbmQgTW9zcyBidXR0b25cbiAgICB0aGlzLmJ0bk1vc3MuZGlzYWJsZWQgPSAhc25hcC5jb3N0cy5tb3NzLmNhbkFmZm9yZCB8fCBzbmFwLmNvc3RzLm1vc3MuYXRDYXA7XG4gICAgdGhpcy5jb3N0TW9zcy50ZXh0Q29udGVudCA9IHNuYXAuY29zdHMubW9zcy5hdENhcFxuICAgICAgPyAnTWF4IE1vc3MgUmVhY2hlZCdcbiAgICAgIDogYCR7c25hcC5jb3N0cy5tb3NzLndhdGVyfSBXYXRlciBcdTIwMjIgJHtzbmFwLmNvc3RzLm1vc3MubW9zc30gTW9zc2A7XG5cbiAgICAvLyBVcGdyYWRlIERTVVAgYnV0dG9uXG4gICAgdGhpcy5idG5Ec3VwLmRpc2FibGVkID0gIXNuYXAuY29zdHMuZHN1cC5jYW5BZmZvcmQgfHwgc25hcC5jb3N0cy5kc3VwLmF0TWF4O1xuICAgIHRoaXMubGFiZWxEc3VwLnRleHRDb250ZW50ID1cbiAgICAgIHNuYXAuZHN1cExldmVsID49IE1BWF9EU1VQX0xFVkVMXG4gICAgICAgID8gYERTVVAgTUFYIChMdi4ke3NuYXAuZHN1cExldmVsfSlgXG4gICAgICAgIDogYERTVVAgR0xBU1MgTHYuJHtzbmFwLmRzdXBMZXZlbH1gO1xuICAgIHRoaXMuY29zdERzdXAudGV4dENvbnRlbnQgPSBzbmFwLmNvc3RzLmRzdXAuYXRNYXhcbiAgICAgID8gJ01heCBHbGFzcyBSZXNpbGllbmNlJ1xuICAgICAgOiBgJHtzbmFwLmNvc3RzLmRzdXAud2F0ZXJ9IFdhdGVyIFx1MjAyMiAke3NuYXAuY29zdHMuZHN1cC5tb3NzfSBNb3NzYDtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUcsU0FBUSxRQUFRLEdBQUcsSUFBSSxVQUFVLFFBQVE7QUFBQSxpQkFDM0QsQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFFLEdBQUksU0FBUSxRQUFRLEdBQUcsRUFBRSxLQUFLLFFBQVE7QUFBQSxZQUNoRSxTQUFRLFFBQVEsR0FBRyxJQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsR0FBRyxRQUFRO0FBRTNELGVBQU87QUFBQSxNQUNUO0FBU0EsZUFBUyxXQUFXLFNBQVMsS0FBSztBQUNoQyxZQUFJLEVBQUUsUUFBUSxpQkFBaUIsRUFBRyxTQUFRLFVBQVUsSUFBSSxPQUFPO0FBQUEsWUFDMUQsUUFBTyxRQUFRLFFBQVEsR0FBRztBQUFBLE1BQ2pDO0FBU0EsZUFBU0EsZ0JBQWU7QUFDdEIsYUFBSyxVQUFVLElBQUksT0FBTztBQUMxQixhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQVNBLE1BQUFBLGNBQWEsVUFBVSxhQUFhLFNBQVMsYUFBYTtBQUN4RCxZQUFJLFFBQVEsQ0FBQyxHQUNULFFBQ0E7QUFFSixZQUFJLEtBQUssaUJBQWlCLEVBQUcsUUFBTztBQUVwQyxhQUFLLFFBQVMsU0FBUyxLQUFLLFNBQVU7QUFDcEMsY0FBSSxJQUFJLEtBQUssUUFBUSxJQUFJLEVBQUcsT0FBTSxLQUFLLFNBQVMsS0FBSyxNQUFNLENBQUMsSUFBSSxJQUFJO0FBQUEsUUFDdEU7QUFFQSxZQUFJLE9BQU8sdUJBQXVCO0FBQ2hDLGlCQUFPLE1BQU0sT0FBTyxPQUFPLHNCQUFzQixNQUFNLENBQUM7QUFBQSxRQUMxRDtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLFlBQVksU0FBUyxVQUFVLE9BQU87QUFDM0QsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRLE9BQ2hDLFdBQVcsS0FBSyxRQUFRLEdBQUc7QUFFL0IsWUFBSSxDQUFDLFNBQVUsUUFBTyxDQUFDO0FBQ3ZCLFlBQUksU0FBUyxHQUFJLFFBQU8sQ0FBQyxTQUFTLEVBQUU7QUFFcEMsaUJBQVMsSUFBSSxHQUFHLElBQUksU0FBUyxRQUFRLEtBQUssSUFBSSxNQUFNLENBQUMsR0FBRyxJQUFJLEdBQUcsS0FBSztBQUNsRSxhQUFHLENBQUMsSUFBSSxTQUFTLENBQUMsRUFBRTtBQUFBLFFBQ3RCO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFTQSxNQUFBQSxjQUFhLFVBQVUsZ0JBQWdCLFNBQVMsY0FBYyxPQUFPO0FBQ25FLFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUSxPQUNoQyxZQUFZLEtBQUssUUFBUSxHQUFHO0FBRWhDLFlBQUksQ0FBQyxVQUFXLFFBQU87QUFDdkIsWUFBSSxVQUFVLEdBQUksUUFBTztBQUN6QixlQUFPLFVBQVU7QUFBQSxNQUNuQjtBQVNBLE1BQUFBLGNBQWEsVUFBVSxPQUFPLFNBQVMsS0FBSyxPQUFPLElBQUksSUFBSSxJQUFJLElBQUksSUFBSTtBQUNyRSxZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLEtBQUssUUFBUSxHQUFHLEVBQUcsUUFBTztBQUUvQixZQUFJLFlBQVksS0FBSyxRQUFRLEdBQUcsR0FDNUIsTUFBTSxVQUFVLFFBQ2hCLE1BQ0E7QUFFSixZQUFJLFVBQVUsSUFBSTtBQUNoQixjQUFJLFVBQVUsS0FBTSxNQUFLLGVBQWUsT0FBTyxVQUFVLElBQUksUUFBVyxJQUFJO0FBRTVFLGtCQUFRLEtBQUs7QUFBQSxZQUNYLEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLE9BQU8sR0FBRztBQUFBLFlBQ3JELEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsRUFBRSxHQUFHO0FBQUEsWUFDekQsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLEVBQUUsR0FBRztBQUFBLFlBQzdELEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxJQUFJLEVBQUUsR0FBRztBQUFBLFlBQ2pFLEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxJQUFJLElBQUksRUFBRSxHQUFHO0FBQUEsWUFDckUsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUUsR0FBRztBQUFBLFVBQzNFO0FBRUEsZUFBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLE1BQU0sTUFBSyxDQUFDLEdBQUcsSUFBSSxLQUFLLEtBQUs7QUFDbEQsaUJBQUssSUFBSSxDQUFDLElBQUksVUFBVSxDQUFDO0FBQUEsVUFDM0I7QUFFQSxvQkFBVSxHQUFHLE1BQU0sVUFBVSxTQUFTLElBQUk7QUFBQSxRQUM1QyxPQUFPO0FBQ0wsY0FBSSxTQUFTLFVBQVUsUUFDbkI7QUFFSixlQUFLLElBQUksR0FBRyxJQUFJLFFBQVEsS0FBSztBQUMzQixnQkFBSSxVQUFVLENBQUMsRUFBRSxLQUFNLE1BQUssZUFBZSxPQUFPLFVBQVUsQ0FBQyxFQUFFLElBQUksUUFBVyxJQUFJO0FBRWxGLG9CQUFRLEtBQUs7QUFBQSxjQUNYLEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLE9BQU87QUFBRztBQUFBLGNBQ3BELEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUFHO0FBQUEsY0FDeEQsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxJQUFJLEVBQUU7QUFBRztBQUFBLGNBQzVELEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSSxJQUFJLEVBQUU7QUFBRztBQUFBLGNBQ2hFO0FBQ0Usb0JBQUksQ0FBQyxLQUFNLE1BQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxNQUFNLE1BQUssQ0FBQyxHQUFHLElBQUksS0FBSyxLQUFLO0FBQzdELHVCQUFLLElBQUksQ0FBQyxJQUFJLFVBQVUsQ0FBQztBQUFBLGdCQUMzQjtBQUVBLDBCQUFVLENBQUMsRUFBRSxHQUFHLE1BQU0sVUFBVSxDQUFDLEVBQUUsU0FBUyxJQUFJO0FBQUEsWUFDcEQ7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBV0EsTUFBQUEsY0FBYSxVQUFVLEtBQUssU0FBUyxHQUFHLE9BQU8sSUFBSSxTQUFTO0FBQzFELGVBQU8sWUFBWSxNQUFNLE9BQU8sSUFBSSxTQUFTLEtBQUs7QUFBQSxNQUNwRDtBQVdBLE1BQUFBLGNBQWEsVUFBVSxPQUFPLFNBQVMsS0FBSyxPQUFPLElBQUksU0FBUztBQUM5RCxlQUFPLFlBQVksTUFBTSxPQUFPLElBQUksU0FBUyxJQUFJO0FBQUEsTUFDbkQ7QUFZQSxNQUFBQSxjQUFhLFVBQVUsaUJBQWlCLFNBQVMsZUFBZSxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3hGLFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsS0FBSyxRQUFRLEdBQUcsRUFBRyxRQUFPO0FBQy9CLFlBQUksQ0FBQyxJQUFJO0FBQ1AscUJBQVcsTUFBTSxHQUFHO0FBQ3BCLGlCQUFPO0FBQUEsUUFDVDtBQUVBLFlBQUksWUFBWSxLQUFLLFFBQVEsR0FBRztBQUVoQyxZQUFJLFVBQVUsSUFBSTtBQUNoQixjQUNFLFVBQVUsT0FBTyxPQUNoQixDQUFDLFFBQVEsVUFBVSxVQUNuQixDQUFDLFdBQVcsVUFBVSxZQUFZLFVBQ25DO0FBQ0EsdUJBQVcsTUFBTSxHQUFHO0FBQUEsVUFDdEI7QUFBQSxRQUNGLE9BQU87QUFDTCxtQkFBUyxJQUFJLEdBQUcsU0FBUyxDQUFDLEdBQUcsU0FBUyxVQUFVLFFBQVEsSUFBSSxRQUFRLEtBQUs7QUFDdkUsZ0JBQ0UsVUFBVSxDQUFDLEVBQUUsT0FBTyxNQUNuQixRQUFRLENBQUMsVUFBVSxDQUFDLEVBQUUsUUFDdEIsV0FBVyxVQUFVLENBQUMsRUFBRSxZQUFZLFNBQ3JDO0FBQ0EscUJBQU8sS0FBSyxVQUFVLENBQUMsQ0FBQztBQUFBLFlBQzFCO0FBQUEsVUFDRjtBQUtBLGNBQUksT0FBTyxPQUFRLE1BQUssUUFBUSxHQUFHLElBQUksT0FBTyxXQUFXLElBQUksT0FBTyxDQUFDLElBQUk7QUFBQSxjQUNwRSxZQUFXLE1BQU0sR0FBRztBQUFBLFFBQzNCO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFTQSxNQUFBQSxjQUFhLFVBQVUscUJBQXFCLFNBQVMsbUJBQW1CLE9BQU87QUFDN0UsWUFBSTtBQUVKLFlBQUksT0FBTztBQUNULGdCQUFNLFNBQVMsU0FBUyxRQUFRO0FBQ2hDLGNBQUksS0FBSyxRQUFRLEdBQUcsRUFBRyxZQUFXLE1BQU0sR0FBRztBQUFBLFFBQzdDLE9BQU87QUFDTCxlQUFLLFVBQVUsSUFBSSxPQUFPO0FBQzFCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFLQSxNQUFBQSxjQUFhLFVBQVUsTUFBTUEsY0FBYSxVQUFVO0FBQ3BELE1BQUFBLGNBQWEsVUFBVSxjQUFjQSxjQUFhLFVBQVU7QUFLNUQsTUFBQUEsY0FBYSxXQUFXO0FBS3hCLE1BQUFBLGNBQWEsZUFBZUE7QUFLNUIsVUFBSSxnQkFBZ0IsT0FBTyxRQUFRO0FBQ2pDLGVBQU8sVUFBVUE7QUFBQSxNQUNuQjtBQUFBO0FBQUE7OztBQy9VQSxNQUFBQyxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FBQ0YsWUFBTSxNQUFNLFdBQVcsY0FBYyxRQUFRLEdBQUc7QUFDaEQsVUFBSSxRQUFRLFFBQVEsUUFBUSxPQUFXLFFBQU87QUFDOUMsYUFBTyxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ3ZCLFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGtCQUFrQixLQUFhLE9BQXNCO0FBQzVELFFBQUk7QUFDRixVQUFJLFVBQVUsUUFBVztBQUN2QixtQkFBVyxjQUFjLFdBQVcsR0FBRztBQUN2QztBQUFBLE1BQ0Y7QUFDQSxZQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsVUFBSSxlQUFlLFFBQVc7QUFDNUIsbUJBQVcsY0FBYyxRQUFRLEtBQUssVUFBVTtBQUFBLE1BQ2xEO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLGNBQTZCO0FBQzNFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGNBQU0sUUFBUSxNQUFNO0FBQUEsVUFBZ0I7QUFBQSxVQUFTLE1BQzNDLFFBQVEsSUFBTyxLQUFLLFlBQVk7QUFBQSxRQUNsQztBQUNBLGVBQU8sVUFBVSxRQUFRLFVBQVUsU0FBWSxlQUFlO0FBQUEsTUFDaEUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxpQkFBaUIsS0FBSyxZQUFZO0FBQUEsRUFDM0M7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLE9BQXNCO0FBQ3BFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGVBQU8sTUFBTSxnQkFBZ0IsU0FBUyxNQUFNLFFBQVEsSUFBSSxLQUFLLEtBQUssQ0FBQztBQUFBLE1BQ3JFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLHNCQUFrQixLQUFLLEtBQUs7QUFDNUIsV0FBTztBQUFBLEVBQ1Q7QUFvQkEsV0FBUyw2QkFDUCxNQUNBLFNBQ007QUFDTixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZix3QkFBa0IsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNyQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxpQkFBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLE9BQU8sUUFBUSxJQUErQixHQUFHO0FBQ3BFLFlBQUksTUFBTSxPQUFXLG1CQUFrQixHQUFHLENBQUM7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQWUsc0JBQ2IsTUFDQSxTQUNlO0FBQ2YsUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2YsWUFBTSxVQUFVLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDbkMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsWUFBTSxRQUFRO0FBQUEsUUFDWixPQUFPLFFBQVEsSUFBK0IsRUFDM0MsT0FBTyxDQUFDLENBQUMsRUFBRSxDQUFDLE1BQU0sTUFBTSxNQUFTLEVBQ2pDLElBQUksQ0FBQyxDQUFDLEdBQUcsQ0FBQyxNQUFNLFVBQVUsR0FBRyxDQUFDLENBQUM7QUFBQSxNQUNwQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBT08sV0FBUyxpQkFDZCxVQUNBLFVBQTJCLENBQUMsR0FDaEI7QUFDWixVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxjQUFjLENBQUMsaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ3pELGFBQU8sUUFBUSxXQUFXLE9BQU8sV0FBVztBQUMxQyxjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsWUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsZ0JBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUN6QyxpQkFBTztBQUFBLFFBQ1Q7QUFJQSxxQ0FBNkIsTUFBTSxPQUFPO0FBQzFDLGVBQU87QUFBQSxNQUNULEdBQUcsT0FBTztBQUFBLElBQ1o7QUFFQSxRQUFJLFdBQVc7QUFDZixVQUFNLE1BQU0sT0FBTyxXQUFtQjtBQUNwQyxVQUFJLFNBQVU7QUFDZCxVQUFJO0FBQ0YsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLGNBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUFBLE1BQzNDLFNBQVMsT0FBTztBQUNkLGdCQUFRLE1BQU0sd0JBQXdCLEtBQUs7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxlQUFlLEVBQUMsUUFBUSxNQUFNLE9BQU07QUFDMUMsVUFBTSxNQUFPLFdBQXFDO0FBQ2xELFVBQU0sTUFBTyxXQUFpQztBQUM5QyxTQUFLO0FBQUEsTUFDSDtBQUFBLE1BQ0EsTUFBTTtBQUNKLFlBQUksS0FBSyxvQkFBb0IsU0FBVSxNQUFLLElBQUksa0JBQWtCO0FBQUEsTUFDcEU7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUNBLFNBQUssaUJBQWlCLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFlBQVk7QUFFMUUsVUFBTSxjQUFjLFFBQVEsY0FBYztBQUMxQyxRQUFJLFFBQStDO0FBQ25ELFFBQUksT0FBTyxTQUFTLFdBQVcsS0FBSyxjQUFjLEdBQUc7QUFDbkQsWUFBTSxZQUFZLEtBQUssSUFBSSxLQUFNLFdBQVc7QUFDNUMsY0FBUSxZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxTQUFTO0FBQUEsSUFDM0Q7QUFFQSxXQUFPLE1BQU07QUFDWCxpQkFBVztBQUNYLFlBQU0sTUFBTTtBQUNaLFVBQUksVUFBVSxLQUFNLGVBQWMsS0FBSztBQUFBLElBQ3pDO0FBQUEsRUFDRjs7O0FDdk1BLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ3piTyxNQUFNLGNBQU4sTUFBa0I7QUFBQSxJQUNmO0FBQUEsSUFDQSxZQUFZO0FBQUEsSUFDWixhQUFhO0FBQUEsSUFDYixhQUFhO0FBQUEsSUFDYixZQUFZO0FBQUEsSUFFcEIsY0FBYztBQUNaLFdBQUssUUFBUSxZQUFZO0FBQUEsUUFDdkIsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsZ0JBQWdCO0FBQUEsUUFDaEIsb0JBQW9CO0FBQUEsTUFDdEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLE1BQWEsVUFBeUI7QUFDcEMsVUFBSTtBQUNGLGNBQU0sU0FBUyxNQUFNLEtBQUssTUFBTSxLQUFLO0FBQUEsVUFDbkMsS0FBSztBQUFBLFFBQ1AsQ0FBQztBQUNELGFBQUssWUFBWSxPQUFPLE9BQU8sU0FBUyxLQUFLO0FBQUEsTUFDL0MsUUFBUTtBQUNOLGFBQUssWUFBWTtBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFdBQUssTUFBTSxPQUFPO0FBQ2xCLFVBQUksS0FBSyxhQUFhLENBQUMsS0FBSyxZQUFZO0FBQ3RDLGFBQUssYUFBYTtBQUNsQixhQUFLLE1BQU0sUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLE1BQ3JFO0FBQUEsSUFDRjtBQUFBLElBRU8sVUFBbUI7QUFDeEIsYUFBTyxLQUFLLE1BQU0sUUFBUTtBQUFBLElBQzVCO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixXQUFLLE1BQU0sT0FBTztBQUNsQixZQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDcEMsVUFBSSxDQUFDLE9BQU87QUFDVixhQUFLLGtCQUFrQjtBQUN2QixhQUFLLFlBQVk7QUFBQSxNQUNuQjtBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxXQUFXLE9BQW1CLFdBQXNCLElBQWtCO0FBQzNFLFlBQU0sTUFBTSxLQUFLLE1BQU07QUFDdkIsWUFBTSxVQUFVLEtBQUssTUFBTTtBQUMzQixVQUFJLENBQUMsT0FBTyxDQUFDLFdBQVcsS0FBSyxNQUFNLFFBQVEsRUFBRztBQUU5QyxVQUFJLFVBQVUsV0FBVztBQUN2QixhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGNBQWMsTUFBTTtBQUMzQixlQUFLLGFBQWE7QUFDbEIsZUFBSyxpQkFBaUIsV0FBVyxLQUFLLFdBQVc7QUFBQSxRQUNuRDtBQUFBLE1BQ0YsV0FBVyxVQUFVLFNBQVM7QUFDNUIsYUFBSyxjQUFjO0FBQ25CLFlBQUksS0FBSyxjQUFjLE1BQU07QUFDM0IsZUFBSyxhQUFhO0FBQ2xCLGVBQUssc0JBQXNCLFdBQVcsS0FBSyxXQUFXO0FBQUEsUUFDeEQ7QUFBQSxNQUNGLE9BQU87QUFDTCxhQUFLLGFBQWE7QUFDbEIsYUFBSyxZQUFZO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFFUSxZQUF5RDtBQUMvRCxZQUFNLE1BQU0sS0FBSyxNQUFNO0FBQ3ZCLFlBQU0sTUFBTSxLQUFLLE1BQU07QUFDdkIsVUFBSSxDQUFDLE9BQU8sQ0FBQyxPQUFPLEtBQUssTUFBTSxRQUFRLEtBQUssSUFBSSxVQUFVLFVBQVcsUUFBTztBQUM1RSxhQUFPLEVBQUUsS0FBSyxJQUFJO0FBQUEsSUFDcEI7QUFBQSxJQUVPLGNBQWMsU0FBd0I7QUFDM0MsWUFBTSxNQUFNLEtBQUssVUFBVTtBQUMzQixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sRUFBRSxLQUFLLElBQUksSUFBSTtBQUNyQixZQUFNLE1BQU0sSUFBSTtBQUVoQixZQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsWUFBTSxPQUFPLElBQUksV0FBVztBQUM1QixVQUFJLE9BQU8sVUFBVSxTQUFTO0FBRTlCLFlBQU0sT0FBTyxVQUFVLE1BQU0sS0FBSyxPQUFPLElBQUksTUFBTSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQ3pFLFVBQUksVUFBVSxlQUFlLE1BQU0sR0FBRztBQUN0QyxVQUFJLFVBQVUsNkJBQTZCLFFBQVEsVUFBVSxPQUFPLE9BQU8sTUFBTSxJQUFJO0FBRXJGLFdBQUssS0FBSyxlQUFlLE1BQU8sR0FBRztBQUNuQyxXQUFLLEtBQUssd0JBQXdCLE1BQU0sTUFBTSxLQUFLO0FBQ25ELFdBQUssS0FBSyw2QkFBNkIsTUFBTyxNQUFNLElBQUk7QUFFeEQsVUFBSSxRQUFRLElBQUk7QUFDaEIsV0FBSyxRQUFRLEdBQUc7QUFDaEIsVUFBSSxNQUFNLEdBQUc7QUFDYixVQUFJLEtBQUssTUFBTSxJQUFJO0FBQUEsSUFDckI7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxNQUFNLElBQUk7QUFFaEIsWUFBTSxRQUFRLENBQUMsUUFBUSxRQUFRLE9BQU87QUFDdEMsWUFBTSxRQUFRLENBQUMsTUFBTSxNQUFNO0FBQ3pCLGNBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFlBQUksT0FBTztBQUNYLGNBQU0sSUFBSSxNQUFNLElBQUk7QUFDcEIsWUFBSSxVQUFVLGVBQWUsTUFBTSxDQUFDO0FBQ3BDLGFBQUssS0FBSyxlQUFlLE1BQU8sQ0FBQztBQUNqQyxhQUFLLEtBQUssd0JBQXdCLE9BQU8sSUFBSSxNQUFNLElBQUksSUFBSTtBQUMzRCxhQUFLLEtBQUssNkJBQTZCLE1BQU8sSUFBSSxJQUFJO0FBQ3RELFlBQUksUUFBUSxJQUFJO0FBQ2hCLGFBQUssUUFBUSxHQUFHO0FBQ2hCLFlBQUksTUFBTSxDQUFDO0FBQ1gsWUFBSSxLQUFLLElBQUksR0FBRztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxzQkFBNEI7QUFDakMsWUFBTSxNQUFNLEtBQUssVUFBVTtBQUMzQixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sRUFBRSxLQUFLLElBQUksSUFBSTtBQUNyQixZQUFNLE1BQU0sSUFBSTtBQUVoQixZQUFNLFFBQVEsQ0FBQyxLQUFLLFFBQVEsTUFBTTtBQUNsQyxZQUFNLFFBQVEsQ0FBQyxNQUFNLE1BQU07QUFDekIsY0FBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsWUFBSSxPQUFPO0FBQ1gsY0FBTSxJQUFJLE1BQU0sSUFBSTtBQUNwQixZQUFJLFVBQVUsZUFBZSxPQUFPLE1BQU0sQ0FBQztBQUMzQyxZQUFJLFVBQVUsNkJBQTZCLE9BQU8sTUFBTSxJQUFJLElBQUk7QUFDaEUsYUFBSyxLQUFLLGVBQWUsTUFBTyxDQUFDO0FBQ2pDLGFBQUssS0FBSyx3QkFBd0IsTUFBTSxJQUFJLEtBQUs7QUFDakQsYUFBSyxLQUFLLDZCQUE2QixNQUFPLElBQUksSUFBSTtBQUN0RCxZQUFJLFFBQVEsSUFBSTtBQUNoQixhQUFLLFFBQVEsR0FBRztBQUNoQixZQUFJLE1BQU0sQ0FBQztBQUNYLFlBQUksS0FBSyxJQUFJLEdBQUc7QUFBQSxNQUNsQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8saUJBQWlCLFdBQXNCLE1BQW9CO0FBQ2hFLFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxNQUFNLElBQUk7QUFFaEIsWUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLFlBQU0sT0FBTyxJQUFJLFdBQVc7QUFFNUIsVUFBSSxjQUFjLGVBQWU7QUFDL0IsWUFBSSxPQUFPO0FBQ1gsY0FBTSxJQUFJLE9BQU8sTUFBTSxJQUFJLFNBQVM7QUFDcEMsWUFBSSxVQUFVLGVBQWUsR0FBRyxHQUFHO0FBQ25DLFlBQUksVUFBVSx3QkFBd0IsSUFBSSxNQUFNLE1BQU0sSUFBSTtBQUFBLE1BQzVELFdBQVcsY0FBYyxVQUFVO0FBQ2pDLFlBQUksT0FBTztBQUNYLGNBQU0sSUFBSSxPQUFPLE1BQU0sSUFBSSxNQUFNO0FBQ2pDLFlBQUksVUFBVSxlQUFlLEdBQUcsR0FBRztBQUFBLE1BQ3JDLE9BQU87QUFDTCxZQUFJLE9BQU87QUFDWCxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsZUFBTyxPQUFPO0FBQ2QsZUFBTyxVQUFVLGVBQWUsTUFBTSxHQUFHO0FBQ3pDLGNBQU0sSUFBSSxPQUFPLE1BQU0sSUFBSSxNQUFNO0FBQ2pDLFlBQUksVUFBVSxlQUFlLEdBQUcsR0FBRztBQUNuQyxhQUFLLEtBQUssZUFBZSxNQUFPLEdBQUc7QUFDbkMsYUFBSyxLQUFLLHdCQUF3QixNQUFNLE1BQU0sSUFBSTtBQUNsRCxhQUFLLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBQ3hELFlBQUksUUFBUSxNQUFNO0FBQ2xCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxHQUFHO0FBQ2hCLFlBQUksTUFBTSxHQUFHO0FBQ2IsWUFBSSxLQUFLLE1BQU0sSUFBSTtBQUNuQjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLEtBQUssZUFBZSxNQUFPLEdBQUc7QUFDbkMsV0FBSyxLQUFLLHdCQUF3QixNQUFNLE1BQU0sSUFBSTtBQUNsRCxXQUFLLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBRXhELFVBQUksUUFBUSxJQUFJO0FBQ2hCLFdBQUssUUFBUSxHQUFHO0FBQ2hCLFVBQUksTUFBTSxHQUFHO0FBQ2IsVUFBSSxLQUFLLE1BQU0sSUFBSTtBQUFBLElBQ3JCO0FBQUEsSUFFUSxzQkFBc0IsV0FBc0IsTUFBb0I7QUFDdEUsWUFBTSxNQUFNLEtBQUssVUFBVTtBQUMzQixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sRUFBRSxLQUFLLElBQUksSUFBSTtBQUNyQixZQUFNLE1BQU0sSUFBSTtBQUVoQixZQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsWUFBTSxPQUFPLElBQUksV0FBVztBQUM1QixVQUFJLE9BQU8sY0FBYyxPQUFPLGFBQWE7QUFDN0MsWUFBTSxPQUNKLGNBQWMsZ0JBQ1YsU0FDQSxjQUFjLFdBQ1osU0FDQTtBQUNSLFVBQUksVUFBVSxlQUFlLFFBQVEsT0FBTyxNQUFNLElBQUksSUFBSSxPQUFPLEdBQUc7QUFDcEUsV0FBSyxLQUFLLGVBQWUsTUFBTyxHQUFHO0FBQ25DLFdBQUssS0FBSyx3QkFBd0IsT0FBTyxNQUFNLElBQUk7QUFDbkQsV0FBSyxLQUFLLDZCQUE2QixNQUFPLE1BQU0sSUFBSTtBQUN4RCxVQUFJLFFBQVEsSUFBSTtBQUNoQixXQUFLLFFBQVEsR0FBRztBQUNoQixVQUFJLE1BQU0sR0FBRztBQUNiLFVBQUksS0FBSyxNQUFNLElBQUk7QUFBQSxJQUNyQjtBQUFBLElBRU8sZUFBZSxXQUE0QjtBQUNoRCxZQUFNLE1BQU0sS0FBSyxVQUFVO0FBQzNCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBRWhCLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFVBQUksT0FBTyxjQUFjLE9BQU8sYUFBYTtBQUU3QyxZQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsYUFBTyxPQUFPO0FBQ2QsYUFBTyxVQUFVLGVBQWUsY0FBYyxXQUFXLE9BQU8sS0FBSyxHQUFHO0FBRXhFLFlBQU0sU0FBUyxjQUFjLFdBQVcsTUFBTSxjQUFjLE9BQU8sTUFBTTtBQUN6RSxZQUFNLE9BQU8sY0FBYyxXQUFXLE1BQU0sY0FBYyxPQUFPLE1BQU07QUFDdkUsVUFBSSxVQUFVLGVBQWUsUUFBUSxHQUFHO0FBQ3hDLFVBQUksVUFBVSw2QkFBNkIsTUFBTSxNQUFNLElBQUk7QUFFM0QsV0FBSyxLQUFLLGVBQWUsTUFBTyxHQUFHO0FBQ25DLFdBQUssS0FBSyx3QkFBd0IsTUFBTSxNQUFNLElBQUk7QUFDbEQsV0FBSyxLQUFLLDZCQUE2QixNQUFPLE1BQU0sR0FBRztBQUV2RCxVQUFJLFFBQVEsTUFBTTtBQUNsQixhQUFPLFFBQVEsSUFBSTtBQUNuQixXQUFLLFFBQVEsR0FBRztBQUNoQixVQUFJLE1BQU0sR0FBRztBQUNiLFVBQUksS0FBSyxNQUFNLElBQUk7QUFBQSxJQUNyQjtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxNQUFNLElBQUk7QUFFaEIsT0FBQyxRQUFRLFFBQVEsUUFBUSxNQUFNLEVBQUUsUUFBUSxDQUFDLE1BQU0sTUFBTTtBQUNwRCxjQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixZQUFJLE9BQU87QUFDWCxjQUFNLElBQUksTUFBTSxJQUFJO0FBQ3BCLFlBQUksVUFBVSxlQUFlLE1BQU0sQ0FBQztBQUNwQyxhQUFLLEtBQUssZUFBZSxNQUFPLENBQUM7QUFDakMsYUFBSyxLQUFLLHdCQUF3QixNQUFNLElBQUksS0FBSztBQUNqRCxhQUFLLEtBQUssNkJBQTZCLE1BQU8sSUFBSSxJQUFJO0FBQ3RELFlBQUksUUFBUSxJQUFJO0FBQ2hCLGFBQUssUUFBUSxHQUFHO0FBQ2hCLFlBQUksTUFBTSxDQUFDO0FBQ1gsWUFBSSxLQUFLLElBQUksSUFBSTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxVQUFVLE1BQXVDO0FBQ3RELFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxNQUFNLElBQUk7QUFFaEIsWUFBTSxNQUNKLFNBQVMsVUFDTCxDQUFDLEtBQUssUUFBUSxNQUFNLElBQ3BCLFNBQVMsU0FDUCxDQUFDLFFBQVEsS0FBSyxNQUFNLElBQ3BCLENBQUMsUUFBUSxLQUFLLE9BQU87QUFDN0IsVUFBSSxRQUFRLENBQUMsR0FBRyxNQUFNO0FBQ3BCLGNBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFlBQUksT0FBTyxTQUFTLFNBQVMsU0FBUztBQUN0QyxjQUFNLElBQUksTUFBTSxJQUFJO0FBQ3BCLFlBQUksVUFBVSxlQUFlLEdBQUcsQ0FBQztBQUNqQyxhQUFLLEtBQUssZUFBZSxNQUFPLENBQUM7QUFDakMsYUFBSyxLQUFLLHdCQUF3QixNQUFNLElBQUksS0FBSztBQUNqRCxhQUFLLEtBQUssNkJBQTZCLE1BQU8sSUFBSSxJQUFJO0FBQ3RELFlBQUksUUFBUSxJQUFJO0FBQ2hCLGFBQUssUUFBUSxHQUFHO0FBQ2hCLFlBQUksTUFBTSxDQUFDO0FBQ1gsWUFBSSxLQUFLLElBQUksSUFBSTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxXQUFpQjtBQUN0QixZQUFNLE1BQU0sS0FBSyxVQUFVO0FBQzNCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBRWhCLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxlQUFlLEtBQUssR0FBRztBQUNyQyxVQUFJLFVBQVUsNkJBQTZCLEtBQUssTUFBTSxJQUFJO0FBQzFELFdBQUssS0FBSyxlQUFlLE1BQU8sR0FBRztBQUNuQyxXQUFLLEtBQUssd0JBQXdCLE1BQU0sTUFBTSxLQUFLO0FBQ25ELFdBQUssS0FBSyw2QkFBNkIsTUFBTyxNQUFNLElBQUk7QUFDeEQsVUFBSSxRQUFRLElBQUk7QUFDaEIsV0FBSyxRQUFRLEdBQUc7QUFDaEIsVUFBSSxNQUFNLEdBQUc7QUFDYixVQUFJLEtBQUssTUFBTSxJQUFJO0FBQUEsSUFDckI7QUFBQSxJQUVPLGNBQW9CO0FBQ3pCLFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxNQUFNLElBQUk7QUFFaEIsWUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLFlBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxVQUFVLGVBQWUsS0FBSyxHQUFHO0FBQ3JDLFVBQUksVUFBVSw2QkFBNkIsS0FBSyxNQUFNLEtBQUs7QUFDM0QsV0FBSyxLQUFLLGVBQWUsTUFBTyxHQUFHO0FBQ25DLFdBQUssS0FBSyx3QkFBd0IsTUFBTSxNQUFNLElBQUs7QUFDbkQsV0FBSyxLQUFLLDZCQUE2QixNQUFPLE1BQU0sSUFBSTtBQUN4RCxVQUFJLFFBQVEsSUFBSTtBQUNoQixXQUFLLFFBQVEsR0FBRztBQUNoQixVQUFJLE1BQU0sR0FBRztBQUNiLFVBQUksS0FBSyxNQUFNLElBQUk7QUFBQSxJQUNyQjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxNQUFNLFFBQVE7QUFBQSxJQUNyQjtBQUFBLEVBQ0Y7OztBQzNWQSxzQkFBbUI7OztBQ0FuQixxQkFBeUI7QUFHekIsTUFBTyx3QkFBUSxhQUFBQzs7O0FDRFIsTUFBTSxlQUFlO0FBRXJCLE1BQU0sZ0JBQWdCO0FBQ3RCLE1BQU0sZUFBZTtBQUNyQixNQUFNLHFCQUFxQjtBQUMzQixNQUFNLHVCQUF1QjtBQUM3QixNQUFNLG1CQUFtQjtBQUN6QixNQUFNLGVBQWU7QUFDckIsTUFBTSxxQkFBcUI7QUFDM0IsTUFBTSxpQkFBaUI7QUFFdkIsTUFBTSx1QkFBdUI7QUFFN0IsTUFBTSxhQVVUO0FBQUEsSUFDRixhQUFhO0FBQUEsTUFDWCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBLElBQUk7QUFBQSxNQUNGLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxJQUNSO0FBQUEsRUFDRjtBQUVPLFdBQVMsYUFBYSxZQUFxRDtBQUNoRixVQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsYUFBYSxrQkFBa0I7QUFDekQsV0FBTztBQUFBLE1BQ0wsT0FBTyxLQUFLLFFBQVE7QUFBQSxNQUNwQixNQUFNLEtBQUssUUFBUTtBQUFBLElBQ3JCO0FBQUEsRUFDRjtBQUVPLFdBQVMsa0JBQWtCLFdBQW9EO0FBQ3BGLFVBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxZQUFZLG9CQUFvQjtBQUMxRCxXQUFPO0FBQUEsTUFDTCxPQUFPLEtBQUssUUFBUTtBQUFBLE1BQ3BCLE1BQU0sS0FBSyxRQUFRO0FBQUEsSUFDckI7QUFBQSxFQUNGO0FBRU8sV0FBUyxtQkFBbUIsV0FBb0Q7QUFDckYsVUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLFlBQVksQ0FBQztBQUN2QyxXQUFPO0FBQUEsTUFDTCxPQUFPLEtBQUssUUFBUTtBQUFBLE1BQ3BCLE1BQU0sS0FBSyxRQUFRO0FBQUEsSUFDckI7QUFBQSxFQUNGO0FBRU8sV0FBUyx3QkFBd0IsV0FBMkI7QUFDakUsV0FBTyxLQUFLLElBQUksTUFBTSxRQUFRLFlBQVksS0FBSyxHQUFHO0FBQUEsRUFDcEQ7QUFFTyxXQUFTLDZCQUE2QixXQUEyQjtBQUV0RSxXQUFPLEtBQUssSUFBSSxNQUFNLEtBQU8sWUFBWSxLQUFLLElBQUk7QUFBQSxFQUNwRDtBQUVPLFdBQVMsa0JBQWtCLE9BS2hDO0FBQ0EsV0FBTztBQUFBLE1BQ0wsTUFBTSxLQUFLLElBQUksS0FBSyxNQUFRLFFBQVEsS0FBSyxJQUFJO0FBQUEsTUFDN0MsU0FBUyxLQUFLLElBQUksR0FBSyxPQUFPLFFBQVEsS0FBSyxJQUFJO0FBQUEsTUFDL0MsT0FBTyxLQUFLLElBQUksTUFBTSxPQUFPLFFBQVEsS0FBSyxJQUFJO0FBQUEsTUFDOUMsVUFBVTtBQUFBLElBQ1o7QUFBQSxFQUNGOzs7QUZKQSxNQUFNLGNBQTJCLENBQUMsZUFBZSxVQUFVLElBQUk7QUFFeEQsTUFBTSxjQUFOLGNBQTBCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQzVCLFlBQVksSUFBSSxzQkFJN0I7QUFBQSxJQUVLO0FBQUEsSUFDQSxhQUFhO0FBQUEsSUFDYixZQUFZO0FBQUE7QUFBQSxJQUdaLFNBQXNCO0FBQUEsSUFDdEIsU0FBUztBQUFBLElBQ1QsUUFBUTtBQUFBLElBQ1IsT0FBTztBQUFBLElBQ1AsUUFBUTtBQUFBLElBQ1IsUUFBUTtBQUFBLElBQ1IsUUFBb0I7QUFBQSxJQUNwQixZQUF1QjtBQUFBLElBQ3ZCLGFBQWE7QUFBQSxJQUNiLGdCQUFnQjtBQUFBLElBQ2hCLGdCQUFnQjtBQUFBLElBQ2hCLFlBQVk7QUFBQSxJQUNaLGlCQUFpQjtBQUFBO0FBQUEsSUFHakIsZUFBZTtBQUFBLElBQ2YsY0FBaUMsQ0FBQztBQUFBLElBQ2xDLFlBQThCLENBQUM7QUFBQSxJQUMvQixjQUFrQyxDQUFDO0FBQUEsSUFDbkMsZ0JBQWdDLENBQUM7QUFBQTtBQUFBLElBR2pDO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxZQUFZO0FBQUEsSUFDWixlQUFlO0FBQUEsSUFDZixvQkFBb0I7QUFBQSxJQUNwQixpQkFBaUI7QUFBQSxJQUNqQixrQkFBa0I7QUFBQTtBQUFBLElBR2xCLFdBQWtJO0FBQUEsTUFDeEksT0FBTyxFQUFFLFFBQVEsT0FBTyxRQUFRLENBQUMsS0FBSyxHQUFHLEdBQUcsY0FBYyxLQUFLLGVBQWUsSUFBSTtBQUFBLE1BQ2xGLFVBQVUsRUFBRSxRQUFRLE9BQU8sUUFBUSxDQUFDLEtBQUssR0FBRyxHQUFHLGNBQWMsS0FBSyxlQUFlLElBQUk7QUFBQSxJQUN2RjtBQUFBO0FBQUEsSUFHUTtBQUFBLElBQ0E7QUFBQSxJQUNBLHFCQUFnQyxDQUFDLE9BQU8sT0FBTyxPQUFPLEtBQUs7QUFBQSxJQUVuRSxjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssY0FBYyxDQUFDO0FBQUEsSUFDOUI7QUFBQSxJQUVPLFVBQVUsT0FBb0IsWUFBb0IsV0FBeUI7QUFDaEYsV0FBSyxNQUFNO0FBQ1gsV0FBSyxhQUFhO0FBQ2xCLFdBQUssWUFBWTtBQUFBLElBQ25CO0FBQUEsSUFFTyxrQkFBa0IsWUFBb0IsV0FBeUI7QUFDcEUsV0FBSyxhQUFhLEtBQUssSUFBSSxLQUFLLFlBQVksVUFBVTtBQUN0RCxXQUFLLFlBQVksS0FBSyxJQUFJLEtBQUssV0FBVyxTQUFTO0FBQUEsSUFDckQ7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssS0FBSyxNQUFNLG9CQUFvQix5Q0FBeUM7QUFDN0UsV0FBSyxLQUFLLE1BQU0scUJBQXFCLHNDQUFzQztBQUMzRSxXQUFLLEtBQUssTUFBTSx1QkFBdUIsd0NBQXdDO0FBQy9FLFdBQUssS0FBSyxNQUFNLGtCQUFrQixtQ0FBbUM7QUFDckUsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0saUJBQWlCLGtDQUFrQztBQUNuRSxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUc3RCxXQUFLLEtBQUssS0FBSyw4QkFBOEIsd0NBQXdDO0FBQ3JGLFdBQUssS0FBSyxLQUFLLGlDQUFpQywyQ0FBMkM7QUFBQSxJQUM3RjtBQUFBLElBRU8sU0FBZTtBQUVwQixXQUFLLGtCQUFrQixTQUFTLHVCQUF1QjtBQUN2RCxXQUFLLGtCQUFrQixZQUFZLDBCQUEwQjtBQUc3RCxVQUFJLENBQUMsS0FBSyxTQUFTLE9BQU8sVUFBVSxHQUFHO0FBQ3JDLGNBQU0sSUFBSSxLQUFLLEtBQUssU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQztBQUMzQyxVQUFFLFVBQVUsVUFBVSxDQUFDO0FBQ3ZCLFVBQUUsV0FBVyxJQUFJLElBQUksRUFBRTtBQUN2QixVQUFFLGdCQUFnQixZQUFZLElBQUksRUFBRTtBQUNwQyxVQUFFLFFBQVE7QUFBQSxNQUNaO0FBR0EsV0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxrQkFBa0IsRUFBRSxTQUFTLEdBQUc7QUFHcEUsV0FBSyxhQUFhLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxHQUFHO0FBQ2xELFdBQUssaUJBQWlCO0FBR3RCLFdBQUssa0JBQWtCLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ3RELFdBQUssZUFBZSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUduRCxXQUFLLFFBQVEsS0FBSyxTQUFTLEdBQUcsQ0FBQztBQUcvQixVQUFJLEtBQUssTUFBTSxVQUFVO0FBQ3ZCLGFBQUssV0FBVyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsS0FBSztBQUMvRSxhQUFLLFNBQVMsR0FBRyxRQUFRLE1BQU07QUFDN0IsY0FBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixpQkFBSyxhQUFhO0FBQUEsVUFDcEI7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBR0EsV0FBSyxnQkFBZ0IsQ0FBQyxhQUFrQztBQUN0RCxhQUFLLGFBQWEsU0FBUyxPQUFPLFNBQVMsTUFBTTtBQUFBLE1BQ25EO0FBQ0EsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGFBQWE7QUFDMUMsV0FBSyxhQUFhLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBR3JELFdBQUssT0FBTyxLQUFLLGNBQUFBLFFBQU8sT0FBTyxPQUFPLFVBQVUsTUFBTTtBQUNwRCxZQUFJLEtBQUssZUFBZTtBQUN0QixlQUFLLE1BQU0sSUFBSSxVQUFVLEtBQUssYUFBYTtBQUMzQyxlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQ0EsWUFBSSxLQUFLLFVBQVU7QUFDakIsZUFBSyxTQUFTLG1CQUFtQjtBQUNqQyxlQUFLLFdBQVc7QUFBQSxRQUNsQjtBQUFBLE1BQ0YsQ0FBQztBQUdELFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssU0FBUztBQUNkLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssVUFBVSxLQUFLLE9BQU87QUFBQSxJQUM3QjtBQUFBLElBRVEsa0JBQWtCLFNBQTRCLEtBQW1CO0FBQ3ZFLFlBQU0sT0FBTyxLQUFLLE1BQU0sS0FBSyxJQUFJLEdBQUcsR0FBRyxTQUFTO0FBQ2hELFVBQUksS0FBSyxNQUFNLE9BQU8sR0FBRyxHQUFHO0FBQzFCLGFBQUssU0FBUyxPQUFPLElBQUk7QUFBQSxVQUN2QixRQUFRO0FBQUEsVUFDUixRQUFRLE1BQU0sVUFBVSxDQUFDLEtBQUssR0FBRztBQUFBLFVBQ2pDLGNBQWMsTUFBTSxnQkFBZ0I7QUFBQSxVQUNwQyxlQUFlLE1BQU0saUJBQWlCO0FBQUEsUUFDeEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBR1IsUUFBRSxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzdCLFFBQUUsYUFBYSxHQUFHLEdBQUcsZUFBZSxFQUFFO0FBRXRDLFFBQUUsVUFBVSxLQUFLLFNBQVUsSUFBSTtBQUMvQixRQUFFLGFBQWEsR0FBRyxHQUFHLGVBQWUsQ0FBQztBQUNyQyxRQUFFLGFBQWEsR0FBRyxHQUFHLGVBQWUsSUFBSTtBQUN4QyxRQUFFLGFBQWEsR0FBRyxHQUFHLGVBQWUsSUFBSTtBQUd4QyxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLElBQUssSUFBSSxLQUFNLEtBQUssS0FBSztBQUMvQixjQUFNLE1BQU0sSUFBSSxNQUFNLElBQUksS0FBSztBQUMvQixjQUFNLEtBQUssZUFBZTtBQUMxQixjQUFNLEtBQUssS0FBSztBQUNoQixVQUFFLFVBQVUsSUFBSSxNQUFNLElBQUksSUFBSSxHQUFHLFNBQVUsSUFBSTtBQUMvQyxVQUFFLFVBQVU7QUFDWixVQUFFLE9BQU8sS0FBSyxJQUFJLENBQUMsSUFBSSxJQUFJLEtBQUssSUFBSSxDQUFDLElBQUksRUFBRTtBQUMzQyxVQUFFLE9BQU8sS0FBSyxJQUFJLENBQUMsSUFBSSxJQUFJLEtBQUssSUFBSSxDQUFDLElBQUksRUFBRTtBQUMzQyxVQUFFLFdBQVc7QUFBQSxNQUNmO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFBYSxPQUFlLFFBQXNCO0FBQ3hELFVBQUksQ0FBQyxLQUFLLFNBQVMsUUFBUSxTQUFTLEtBQUssVUFBVSxFQUFHO0FBR3RELFlBQU0sVUFBVSxTQUFTO0FBQ3pCLFlBQU0sa0JBQWtCLFVBQVUsTUFBTTtBQUN4QyxZQUFNLFVBQVUsS0FBSyxJQUFJLEtBQUssU0FBUyxlQUFlO0FBQ3RELFlBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxRQUFRLEVBQUU7QUFFeEMsWUFBTSxnQkFBZ0IsZUFBZSxLQUFLO0FBQzFDLFlBQU0sT0FBTyxLQUFLLElBQUksVUFBVSxjQUFjLFVBQVUsWUFBWSxJQUFJO0FBQ3hFLFlBQU0sY0FBYyxjQUFBQSxRQUFPLEtBQUssTUFBTSxNQUFNLE1BQU0sSUFBSTtBQUV0RCxXQUFLLFFBQVEsS0FBSyxRQUFRLFdBQVc7QUFFckMsWUFBTSxVQUFVLFVBQVUsS0FBSztBQUMvQixXQUFLLFFBQVEsS0FBSyxTQUFTLEdBQUcsT0FBTztBQUdyQyxVQUFJLEtBQUssV0FBVyxLQUFLLFFBQVEsUUFBUSxHQUFHO0FBQzFDLGNBQU0sUUFBUSxRQUFRO0FBQ3RCLGNBQU0sUUFBUSxTQUFTO0FBQ3ZCLGNBQU0sVUFBVSxLQUFLLElBQUksUUFBUSxLQUFLLFFBQVEsT0FBTyxRQUFRLEtBQUssUUFBUSxNQUFNLElBQUk7QUFDcEYsYUFBSyxRQUFRLFNBQVMsT0FBTztBQUM3QixhQUFLLFFBQVEsWUFBWSxHQUFHLE9BQU87QUFBQSxNQUNyQztBQUFBLElBQ0Y7QUFBQTtBQUFBLElBSU8sZUFBcUI7QUFDMUIsV0FBSyxLQUFLLGtCQUFrQjtBQUM1QixXQUFLLEtBQUssWUFBWTtBQUN0QixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLFNBQVM7QUFDZCxXQUFLLFNBQVM7QUFDZCxXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFTyxVQUFVLEdBQWtCO0FBQ2pDLFdBQUssU0FBUztBQUFBLElBQ2hCO0FBQUEsSUFFTyxtQkFBMkI7QUFDaEMsWUFBTSxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssWUFBWSxTQUFTLG9CQUFvQjtBQUM1RSxhQUFPLGVBQWUsWUFBWTtBQUFBLElBQ3BDO0FBQUEsSUFFTyxlQUFlO0FBQ3BCLFVBQUksY0FBYztBQUNsQixVQUFJLFdBQVc7QUFDZixpQkFBVyxLQUFLLEtBQUssYUFBYTtBQUNoQyxZQUFJLEVBQUUsVUFBVSxTQUFTLEVBQUUsVUFBVSxlQUFnQjtBQUFBLFlBQ2hEO0FBQUEsTUFDUDtBQUNBLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLLE1BQU0sS0FBSyxLQUFLO0FBQUEsUUFDNUIsT0FBTyxLQUFLLFlBQVk7QUFBQSxRQUN4QixPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU8sS0FBSyxNQUFNLEtBQUssS0FBSztBQUFBLFFBQzVCLE1BQU0sS0FBSyxNQUFNLEtBQUssSUFBSTtBQUFBLFFBQzFCLE9BQU8sS0FBSztBQUFBLFFBQ1osV0FBVyxLQUFLO0FBQUEsUUFDaEIsV0FBVyxLQUFLO0FBQUEsUUFDaEIsV0FBVyxLQUFLLFlBQVk7QUFBQSxRQUM1QixRQUFRO0FBQUEsVUFDTjtBQUFBLFVBQ0E7QUFBQSxVQUNBLE9BQU8sS0FBSyxZQUFZO0FBQUEsUUFDMUI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sZUFBcUI7QUFDMUIsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFlBQVksV0FBVyxFQUFHO0FBQ2hFLFdBQUssS0FBSyxrQkFBa0I7QUFFNUIsWUFBTSxZQUFZLEtBQUssWUFBWTtBQUFBLFFBQ2pDLENBQUMsTUFBTSxFQUFFLFVBQVUsWUFBWSxFQUFFLFVBQVU7QUFBQSxNQUM3QztBQUNBLFVBQUksV0FBVztBQUNiLFlBQUksUUFBUTtBQUNaLG1CQUFXLEtBQUssS0FBSyxhQUFhO0FBQ2hDLGNBQUksRUFBRSxVQUFVLFlBQVksRUFBRSxVQUFVLGVBQWU7QUFDckQsaUJBQUssY0FBYyxDQUFDO0FBQ3BCO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFDQSxZQUFJLFFBQVEsRUFBRyxNQUFLLEtBQUssYUFBYTtBQUFBLE1BQ3hDLE9BQU87QUFDTCxZQUFJLE9BQU87QUFDWCxZQUFJLGNBQWM7QUFDbEIsbUJBQVcsS0FBSyxLQUFLLGFBQWE7QUFDaEMsY0FBSSxFQUFFLFVBQVUsU0FBUyxFQUFFLFVBQVUsZ0JBQWdCO0FBQ25ELGdCQUFJLEtBQUssa0JBQWtCLENBQUMsR0FBRztBQUM3QjtBQUFBLFlBQ0YsT0FBTztBQUNMLDRCQUFjO0FBQUEsWUFDaEI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUNBLFlBQUksT0FBTyxHQUFHO0FBQ1osZUFBSyxLQUFLLG9CQUFvQjtBQUFBLFFBQ2hDLFdBQVcsYUFBYTtBQUN0QixlQUFLLGtCQUFrQixHQUFHLEtBQUssNEJBQTRCLFNBQVM7QUFDcEUsZUFBSyxLQUFLLFlBQVk7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFTyxrQkFBd0I7QUFDN0IsVUFBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixXQUFLLEtBQUssa0JBQWtCO0FBQzVCLFlBQU0sU0FBUyxLQUFLLGlCQUFpQjtBQUNyQyxVQUFJLEtBQUssWUFBWSxVQUFVLE9BQVE7QUFFdkMsWUFBTSxPQUFPLGFBQWEsS0FBSyxZQUFZLE1BQU07QUFDakQsVUFBSSxLQUFLLFFBQVEsS0FBSyxTQUFTLEtBQUssT0FBTyxLQUFLLEtBQU07QUFFdEQsV0FBSyxTQUFTLEtBQUs7QUFDbkIsV0FBSyxRQUFRLEtBQUs7QUFDbEIsV0FBSyxTQUFTO0FBRWQsWUFBTSxRQUFRLEtBQUssWUFBWSxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksS0FBSyxZQUFZLE1BQU0sQ0FBQztBQUNsRixZQUFNLFFBQVEsS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQ3hDLFlBQU0sTUFBTSxRQUFRLE1BQU0sSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDckQsWUFBTSxNQUFNLFFBQVEsTUFBTSxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssSUFBSTtBQUVyRCxZQUFNLFVBQTZCLEtBQUssWUFBWSxTQUFTLE1BQU0sSUFBSSxVQUFVO0FBQ2pGLFlBQU0sT0FBTyxLQUFLLGdCQUFnQixJQUFJLElBQUksT0FBTztBQUNqRCxVQUFJLEtBQUssVUFBVSxTQUFTO0FBRTFCLGFBQUssY0FBYyxJQUFJO0FBQUEsTUFDekI7QUFFQSxXQUFLLGlCQUFpQixLQUFLLElBQUksS0FBSyxnQkFBZ0IsS0FBSyxZQUFZLE1BQU07QUFDM0UsV0FBSyxXQUFXLElBQUksSUFBSSxVQUFVLEVBQUU7QUFDcEMsV0FBSyxrQkFBa0IsSUFBSSxLQUFLLElBQUksbUJBQW1CLFNBQVM7QUFDaEUsV0FBSyxLQUFLLFVBQVUsT0FBTztBQUMzQixXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFTyxhQUFtQjtBQUN4QixVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFdBQUssS0FBSyxrQkFBa0I7QUFDNUIsVUFBSSxLQUFLLFlBQVksVUFBVSxpQkFBa0I7QUFFakQsWUFBTSxPQUFPLGtCQUFrQixLQUFLLFlBQVksTUFBTTtBQUN0RCxVQUFJLEtBQUssUUFBUSxLQUFLLFNBQVMsS0FBSyxPQUFPLEtBQUssS0FBTTtBQUV0RCxXQUFLLFNBQVMsS0FBSztBQUNuQixXQUFLLFFBQVEsS0FBSztBQUNsQixXQUFLLFNBQVM7QUFFZCxZQUFNLE1BQU0sS0FBSyxrQkFBa0I7QUFDbkMsWUFBTSxRQUFRLEtBQUssZUFBZSxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBRTlDLFdBQUssa0JBQWtCLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTztBQUNoRCxXQUFLLGtCQUFrQixNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU87QUFFaEQsV0FBSyxXQUFXLE1BQU0sR0FBRyxNQUFNLEdBQUcsU0FBVSxFQUFFO0FBQzlDLFdBQUssa0JBQWtCLE1BQU0sR0FBRyxNQUFNLElBQUksSUFBSSwwQkFBMEIsU0FBUztBQUNqRixXQUFLLEtBQUssVUFBVSxNQUFNO0FBQzFCLFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVPLGNBQW9CO0FBQ3pCLFVBQUksS0FBSyxXQUFXLFVBQVc7QUFDL0IsV0FBSyxLQUFLLGtCQUFrQjtBQUM1QixVQUFJLEtBQUssYUFBYSxlQUFnQjtBQUV0QyxZQUFNLE9BQU8sbUJBQW1CLEtBQUssU0FBUztBQUM5QyxVQUFJLEtBQUssUUFBUSxLQUFLLFNBQVMsS0FBSyxPQUFPLEtBQUssS0FBTTtBQUV0RCxXQUFLLFNBQVMsS0FBSztBQUNuQixXQUFLLFFBQVEsS0FBSztBQUNsQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxTQUFTO0FBRWQsaUJBQVcsS0FBSyxLQUFLLGFBQWE7QUFDaEMsYUFBSyxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsVUFBVSxDQUFDO0FBQUEsTUFDdkM7QUFDQSxXQUFLLGtCQUFrQixHQUFHLEtBQUssaUJBQWlCLEtBQUssU0FBUyxLQUFLLFNBQVM7QUFDNUUsV0FBSyxLQUFLLFVBQVUsTUFBTTtBQUMxQixXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUE7QUFBQSxJQUlRLHFCQUEyQjtBQUNqQyxpQkFBVyxLQUFLLEtBQUssWUFBYSxHQUFFLE9BQU8sUUFBUTtBQUNuRCxpQkFBVyxLQUFLLEtBQUssVUFBVyxHQUFFLE9BQU8sUUFBUTtBQUNqRCxpQkFBVyxLQUFLLEtBQUssYUFBYTtBQUNoQyxVQUFFLE9BQU8sUUFBUTtBQUNqQixVQUFFLEtBQUssUUFBUTtBQUNmLFVBQUUsS0FBSyxRQUFRO0FBQ2YsVUFBRSxPQUFPLFFBQVE7QUFBQSxNQUNuQjtBQUNBLGlCQUFXLEtBQUssS0FBSyxjQUFlLEdBQUUsS0FBSyxRQUFRO0FBRW5ELFdBQUssY0FBYyxDQUFDO0FBQ3BCLFdBQUssWUFBWSxDQUFDO0FBQ2xCLFdBQUssY0FBYyxDQUFDO0FBQ3BCLFdBQUssZ0JBQWdCLENBQUM7QUFFdEIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxPQUFPO0FBQ1osV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxZQUFZO0FBQ2pCLFdBQUssaUJBQWlCO0FBRXRCLFdBQUssYUFBYTtBQUNsQixXQUFLLFlBQVksWUFBWSxDQUFDO0FBQzlCLFdBQUssUUFBUTtBQUNiLFlBQU0sT0FBTyxrQkFBa0IsQ0FBQztBQUNoQyxXQUFLLGdCQUFnQixLQUFLO0FBQzFCLFdBQUssZ0JBQWdCLEtBQUs7QUFDMUIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxpQkFBaUIsTUFBTTtBQUM1QixXQUFLLGNBQWMsTUFBTTtBQUd6QixZQUFNLGFBQWEsQ0FBQyxDQUFDLEtBQUssS0FBSyxHQUFHLEtBQUssS0FBSyxHQUFJLElBQUksS0FBSyxLQUFNLENBQUM7QUFDaEUsZUFBUyxJQUFJLEdBQUcsSUFBSSxzQkFBc0IsS0FBSztBQUM3QyxjQUFNLElBQUksV0FBVyxDQUFDLElBQUk7QUFDMUIsY0FBTSxJQUFJO0FBQ1YsYUFBSyxlQUFlLEtBQUssSUFBSSxDQUFDLElBQUksR0FBRyxLQUFLLElBQUksQ0FBQyxJQUFJLENBQUM7QUFBQSxNQUN0RDtBQUdBLGlCQUFXLEtBQUssS0FBSyxhQUFhO0FBQ2hDLGFBQUssa0JBQWtCLEVBQUUsR0FBRyxFQUFFLEdBQUcsT0FBTztBQUN4QyxhQUFLLGtCQUFrQixFQUFFLEdBQUcsRUFBRSxHQUFHLE9BQU87QUFBQSxNQUMxQztBQUNBLFdBQUssZ0JBQWdCLEdBQUcsR0FBRyxPQUFPO0FBR2xDLFlBQU0sV0FBZ0MsQ0FBQyxTQUFTLFlBQVksT0FBTztBQUNuRSxlQUFTLElBQUksR0FBRyxJQUFJLG9CQUFvQixLQUFLO0FBQzNDLGNBQU0sSUFBSyxJQUFJLHFCQUFzQixLQUFLLEtBQUssSUFBSTtBQUNuRCxhQUFLLGdCQUFnQixLQUFLLElBQUksQ0FBQyxJQUFJLElBQUksS0FBSyxJQUFJLENBQUMsSUFBSSxJQUFJLFNBQVMsSUFBSSxTQUFTLE1BQU0sQ0FBQztBQUFBLE1BQ3hGO0FBQUEsSUFDRjtBQUFBLElBRVEsb0JBQThDO0FBQ3BELFVBQUksT0FBTyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDeEIsVUFBSSxXQUFXO0FBQ2YsZUFBUyxVQUFVLEdBQUcsVUFBVSxJQUFJLFdBQVc7QUFDN0MsY0FBTSxJQUFJLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUNwQyxjQUFNLElBQUksS0FBSyxLQUFLLE9BQU8sS0FBSyxlQUFlO0FBQy9DLGNBQU0sS0FBSyxLQUFLLElBQUksQ0FBQyxJQUFJO0FBQ3pCLGNBQU0sS0FBSyxLQUFLLElBQUksQ0FBQyxJQUFJO0FBQ3pCLFlBQUksT0FBTztBQUNYLG1CQUFXLEtBQUssS0FBSyxhQUFhO0FBQ2hDLGlCQUFPLEtBQUssSUFBSSxNQUFNLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsSUFBSSxJQUFJLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQztBQUFBLFFBQ3RFO0FBQ0EsWUFBSSxPQUFPLFVBQVU7QUFDbkIscUJBQVc7QUFDWCxpQkFBTyxFQUFFLEdBQUcsSUFBSSxHQUFHLEdBQUc7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRVEsZUFBZSxHQUFXLEdBQTRCO0FBQzVELFlBQU0sWUFBWSxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQ3pDLFlBQU0sU0FBUyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsWUFBWSxFQUFFLFNBQVMsRUFBRSxFQUFFLFNBQVMsSUFBSTtBQUM1RSxhQUFPLFlBQVksS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLLENBQUM7QUFFOUMsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxNQUNSLENBQUM7QUFFRCxZQUFNLFNBQTBCO0FBQUEsUUFDOUIsSUFBSSxLQUFLO0FBQUEsUUFDVDtBQUFBLFFBQ0E7QUFBQSxRQUNBLFFBQVE7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFFBQ0EsT0FBTyxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxRQUNqQyxZQUFZLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxRQUNsQyxZQUFZLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxNQUNwQztBQUNBLFdBQUssWUFBWSxLQUFLLE1BQU07QUFDNUIsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLGtCQUFrQixJQUFZLElBQVksTUFBK0I7QUFDL0UsWUFBTSxJQUFJLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUNwQyxZQUFNLE9BQU8sS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUNsQyxVQUFJLEtBQUssS0FBSyxLQUFLLElBQUksQ0FBQyxJQUFJO0FBQzVCLFVBQUksS0FBSyxLQUFLLEtBQUssSUFBSSxDQUFDLElBQUk7QUFDNUIsWUFBTSxNQUFNLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFDN0IsVUFBSSxNQUFNLGVBQWUsSUFBSTtBQUMzQixhQUFNLEtBQUssT0FBUSxlQUFlO0FBQ2xDLGFBQU0sS0FBSyxPQUFRLGVBQWU7QUFBQSxNQUNwQztBQUNBLFdBQUssZ0JBQWdCLElBQUksSUFBSSxJQUFJO0FBQUEsSUFDbkM7QUFBQSxJQUVRLGdCQUFnQixHQUFXLEdBQVcsTUFBK0I7QUFDM0UsWUFBTSxZQUFZLFNBQVMsVUFBVSxLQUFLO0FBQzFDLFlBQU0sVUFBVSxLQUFLLFVBQVUsT0FBTyxDQUFDLE1BQU0sRUFBRSxTQUFTLElBQUksRUFBRTtBQUM5RCxVQUFJLFdBQVcsVUFBVztBQUUxQixZQUFNLE1BQU0sU0FBUyxVQUFVLGtCQUFrQjtBQUNqRCxZQUFNLFlBQVksU0FBUyxVQUFVLFFBQVE7QUFDN0MsWUFBTSxTQUFTLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxHQUFHLEVBQUUsU0FBUyxDQUFDLEVBQUUsU0FBUyxJQUFJO0FBRWxFLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsUUFDUCxVQUFVO0FBQUEsUUFDVixNQUFNO0FBQUEsTUFDUixDQUFDO0FBRUQsWUFBTSxTQUF5QjtBQUFBLFFBQzdCLElBQUksS0FBSztBQUFBLFFBQ1Q7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsT0FBTyxTQUFTLFVBQVUsSUFBSTtBQUFBLFFBQzlCLE1BQU07QUFBQSxRQUNOLFNBQVMsS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQzlCO0FBQUEsUUFDQTtBQUFBLFFBQ0EsVUFBVSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxRQUNwQyxXQUFXO0FBQUEsTUFDYjtBQUNBLFdBQUssVUFBVSxLQUFLLE1BQU07QUFBQSxJQUM1QjtBQUFBLElBRVEsZ0JBQWdCLEdBQVcsR0FBVyxTQUE4QztBQUMxRixZQUFNLFVBQVUsWUFBWSxVQUFVLDBCQUEwQjtBQUNoRSxZQUFNLE9BQU8sS0FBSyxTQUFTLE9BQU87QUFDbEMsWUFBTSxjQUFjLFlBQVksVUFBVSxzQkFBc0I7QUFFaEUsWUFBTSxPQUFPLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxJQUFJLFVBQVUsQ0FBQyxFQUFFLFNBQVMsQ0FBQztBQUM5RCxXQUFLLGVBQWUsS0FBSyxTQUFVLENBQUM7QUFFcEMsWUFBTSxTQUFTLEtBQUssU0FDaEIsS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLEdBQUcsT0FBTyxRQUFRLEVBQUUsU0FBUyxFQUFFLElBQ3JELEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxXQUFXLEVBQUUsU0FBUyxFQUFFO0FBRWxELFVBQUksS0FBSyxRQUFRO0FBQ2YsZUFBTyxVQUFVLEtBQUssT0FBTyxDQUFDLEdBQUcsS0FBSyxPQUFPLENBQUMsQ0FBQztBQUMvQyxlQUFPLFNBQVMsQ0FBQztBQUNqQixlQUFPLEtBQUssT0FBTztBQUFBLE1BQ3JCLE9BQU87QUFDTCxlQUFPLFVBQVUsS0FBSyxHQUFHO0FBQ3pCLGVBQU8sU0FBUyxJQUFJO0FBQUEsTUFDdEI7QUFHQSxhQUFPLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUU3QyxZQUFNLE9BQU8sS0FBSyxJQUFJLFVBQVUsR0FBRyxJQUFJLElBQUksSUFBSSxHQUFHLFNBQVUsSUFBSSxFQUFFLFNBQVMsRUFBRSxFQUFFLFdBQVcsS0FBSztBQUMvRixZQUFNLFNBQVMsS0FBSyxJQUFJLFVBQVUsSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsU0FBVSxDQUFDLEVBQUUsVUFBVSxHQUFHLEdBQUcsRUFBRSxTQUFTLEVBQUUsRUFBRSxXQUFXLEtBQUs7QUFFckgsWUFBTSxTQUEyQjtBQUFBLFFBQy9CLElBQUksS0FBSztBQUFBLFFBQ1Q7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osU0FBUyxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxRQUNuQyxPQUFPO0FBQUEsUUFDUCxpQkFBaUI7QUFBQSxRQUNqQixvQkFBb0Isd0JBQXdCLEtBQUssU0FBUztBQUFBLFFBQzFELElBQUk7QUFBQSxRQUNKLE9BQU87QUFBQSxRQUNQLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxRQUNkLGtCQUFrQjtBQUFBLFFBQ2xCLGNBQWMsS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQUEsUUFDeEM7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBRUEsYUFBTyxHQUFHLGVBQWUsTUFBTTtBQUM3QixZQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLGFBQUssS0FBSyxrQkFBa0I7QUFDNUIsYUFBSyx1QkFBdUIsTUFBTTtBQUFBLE1BQ3BDLENBQUM7QUFFRCxXQUFLLFlBQVksS0FBSyxNQUFNO0FBQzVCLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSx1QkFBdUIsR0FBMkI7QUFDeEQsVUFBSSxFQUFFLFVBQVUsWUFBWSxFQUFFLFVBQVUsZUFBZTtBQUNyRCxhQUFLLGNBQWMsQ0FBQztBQUNwQixhQUFLLEtBQUssYUFBYTtBQUFBLE1BQ3pCLE9BQU87QUFDTCxZQUFJLEtBQUssa0JBQWtCLENBQUMsR0FBRztBQUM3QixlQUFLLEtBQUssb0JBQW9CO0FBQUEsUUFDaEMsT0FBTztBQUNMLGVBQUssa0JBQWtCLEVBQUUsR0FBRyxFQUFFLElBQUksSUFBSSxlQUFlLFNBQVM7QUFDOUQsZUFBSyxLQUFLLFlBQVk7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFUSxjQUFjLEdBQTJCO0FBQy9DLFFBQUUsUUFBUTtBQUNWLFFBQUUscUJBQXFCLHdCQUF3QixLQUFLLFNBQVM7QUFDN0QsUUFBRSxrQkFBa0IsRUFBRTtBQUN0QixRQUFFLG1CQUFtQjtBQUNyQixXQUFLLFdBQVcsRUFBRSxHQUFHLEVBQUUsR0FBRyxVQUFVLENBQUM7QUFBQSxJQUN2QztBQUFBLElBRVEsa0JBQWtCLEdBQThCO0FBRXRELFlBQU0sV0FBVyxLQUFLLFNBQVMsd0JBQXdCLEtBQUssVUFBVTtBQUN0RSxVQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLFVBQUksS0FBSyxTQUFTLHNCQUFzQjtBQUN0QyxhQUFLLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxRQUFRLG9CQUFvQjtBQUFBLE1BQzVEO0FBQ0EsUUFBRSxRQUFRO0FBQ1YsUUFBRSxxQkFBcUIsd0JBQXdCLEtBQUssU0FBUyxJQUFJO0FBQ2pFLFFBQUUsa0JBQWtCLEVBQUU7QUFDdEIsV0FBSyxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsU0FBVSxDQUFDO0FBQ3JDLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxrQkFBa0IsR0FBMkI7QUFDbkQsUUFBRSxPQUFPLEtBQUs7QUFDZCxRQUFFLE9BQU8sV0FBVyxnQkFBZ0I7QUFDcEMsUUFBRSxPQUFPLFVBQVUsS0FBSyxHQUFHO0FBQzNCLFFBQUUsT0FBTyxTQUFTLElBQUk7QUFDdEIsUUFBRSxPQUFPLFlBQVksQ0FBQztBQUN0QixRQUFFLE9BQU8sVUFBVSxFQUFFLFlBQVksY0FBQUEsUUFBTyxVQUFVLFFBQVE7QUFBQSxJQUM1RDtBQUFBLElBRVEscUJBQXFCLEdBQTJCO0FBQ3RELFlBQU0sVUFBVSxFQUFFLFlBQVksVUFBVSwwQkFBMEI7QUFDbEUsWUFBTSxPQUFPLEtBQUssU0FBUyxFQUFFLE9BQU87QUFDcEMsVUFBSSxLQUFLLFFBQVE7QUFDZixVQUFFLE9BQU8sV0FBVyxHQUFHLE9BQU8sUUFBUTtBQUN0QyxVQUFFLE9BQU8sVUFBVSxLQUFLLE9BQU8sQ0FBQyxHQUFHLEtBQUssT0FBTyxDQUFDLENBQUM7QUFDakQsVUFBRSxPQUFPLFNBQVMsQ0FBQztBQUNuQixVQUFFLE9BQU8sS0FBSyxPQUFPO0FBQUEsTUFDdkIsT0FBTztBQUNMLFVBQUUsT0FBTyxXQUFXLEVBQUUsWUFBWSxVQUFVLHNCQUFzQixxQkFBcUI7QUFDdkYsVUFBRSxPQUFPLFVBQVUsS0FBSyxHQUFHO0FBQzNCLFVBQUUsT0FBTyxTQUFTLElBQUk7QUFBQSxNQUN4QjtBQUNBLFFBQUUsT0FBTyxVQUFVLEVBQUUsWUFBWSxjQUFBQSxRQUFPLFVBQVUsUUFBUTtBQUFBLElBQzVEO0FBQUE7QUFBQSxJQUlPLE9BQU8sT0FBZSxTQUF1QjtBQUNsRCxZQUFNLEtBQUssS0FBSyxJQUFJLFVBQVUsS0FBTSxJQUFJO0FBQ3hDLFVBQUksQ0FBQyxLQUFLLFFBQVE7QUFDaEIsYUFBSyxlQUFlLEVBQUU7QUFBQSxNQUN4QjtBQUNBLFdBQUssWUFBWTtBQUFBLElBQ25CO0FBQUEsSUFFTyxJQUFJLFNBQXVCO0FBQ2hDLFlBQU0sT0FBTyxJQUFJO0FBQ2pCLFVBQUksWUFBWSxLQUFLLElBQUksR0FBRyxPQUFPO0FBQ25DLGFBQU8sWUFBWSxNQUFRO0FBQ3pCLGNBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxTQUFTO0FBQ25DLGFBQUssZUFBZSxFQUFFO0FBQ3RCLHFCQUFhO0FBQUEsTUFDZjtBQUNBLFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVRLGVBQWUsSUFBa0I7QUFDdkMsV0FBSyxhQUFhO0FBR2xCLFdBQUssa0JBQWtCLEVBQUU7QUFDekIsV0FBSyxnQkFBZ0IsRUFBRTtBQUN2QixXQUFLLGtCQUFrQixFQUFFO0FBQ3pCLFdBQUssb0JBQW9CLEVBQUU7QUFFM0IsVUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixhQUFLLFlBQVksRUFBRTtBQUNuQixhQUFLLEtBQUssV0FBVyxLQUFLLE9BQU8sS0FBSyxXQUFXLEVBQUU7QUFDbkQsYUFBSyxvQkFBb0IsRUFBRTtBQUczQixhQUFLLFNBQVMsTUFBTSxNQUFNLEtBQUssWUFBWSxTQUFTO0FBRXBELFlBQUksS0FBSyxrQkFBa0IsRUFBRyxNQUFLLG1CQUFtQjtBQUd0RCxZQUFJLEtBQUssWUFBWSxXQUFXLEdBQUc7QUFDakMsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QjtBQUFBLE1BQ0YsT0FBTztBQUNMLGFBQUssZ0JBQWdCLE1BQU07QUFDM0IsYUFBSyxhQUFhLE1BQU07QUFBQSxNQUMxQjtBQUVBLFdBQUssZ0JBQWdCO0FBQ3JCLFVBQUksS0FBSyxnQkFBZ0IsS0FBSztBQUM1QixhQUFLLGVBQWU7QUFDcEIsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQVksSUFBa0I7QUFDcEMsV0FBSyxpQkFBaUI7QUFHdEIsVUFBSSxLQUFLLFVBQVUsWUFBWTtBQUM3QixhQUFLLFFBQVEsS0FBSyxJQUFJLEtBQUssS0FBSyxRQUFRLE1BQU0sTUFBTSxLQUFLLFlBQVksU0FBUyxLQUFLO0FBQ25GLGFBQUsscUJBQXFCO0FBQzFCLFlBQUksS0FBSyxxQkFBcUIsS0FBSztBQUNqQyxlQUFLLG9CQUFvQjtBQUN6QixnQkFBTSxJQUFJLEtBQUssWUFBWSxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksS0FBSyxZQUFZLE1BQU0sQ0FBQztBQUM5RSxjQUFJLEdBQUc7QUFDTCxpQkFBSyxrQkFBa0IsRUFBRSxHQUFHLEVBQUUsR0FBRyxLQUFLLE9BQU8sSUFBSSxPQUFPLFVBQVUsT0FBTztBQUFBLFVBQzNFO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssaUJBQWlCLEdBQUc7QUFDM0IsY0FBTSxPQUFPLGtCQUFrQixLQUFLLEtBQUs7QUFDekMsWUFBSSxLQUFLLFVBQVUsUUFBUTtBQUN6QixlQUFLLFFBQVE7QUFDYixlQUFLLGdCQUFnQixLQUFLO0FBQzFCLGVBQUssZ0JBQWdCLEtBQUs7QUFDMUIsZUFBSyxLQUFLLGlCQUFpQixLQUFLLFdBQVcsQ0FBQztBQUFBLFFBQzlDLFdBQVcsS0FBSyxVQUFVLFdBQVc7QUFDbkMsZUFBSyxRQUFRO0FBQ2IsZUFBSyxnQkFBZ0IsS0FBSztBQUMxQixlQUFLLGdCQUFnQixLQUFLO0FBQzFCLGVBQUssaUJBQWlCO0FBQ3RCLGVBQUssS0FBSyxlQUFlLEtBQUssU0FBUztBQUFBLFFBQ3pDLFdBQVcsS0FBSyxVQUFVLFNBQVM7QUFDakMsZUFBSyxRQUFRO0FBQ2IsZUFBSyxnQkFBZ0IsS0FBSztBQUMxQixlQUFLLGdCQUFnQixLQUFLO0FBQzFCLGVBQUssb0JBQW9CO0FBRXpCLGVBQUssU0FBUztBQUNkLGVBQUssU0FBUyxNQUFNLEtBQUssWUFBWSxTQUFTO0FBQzlDLGVBQUssVUFBVSxLQUFLLFVBQVUsS0FBSyxRQUFRLEdBQUcsS0FBSyxNQUFNLEtBQUssS0FBSyxDQUFDO0FBQ3BFLGVBQUssS0FBSyxrQkFBa0I7QUFHNUIscUJBQVcsS0FBSyxLQUFLLGFBQWE7QUFDaEMsaUJBQUssa0JBQWtCLEVBQUUsR0FBRyxFQUFFLEdBQUcsT0FBTztBQUN4QyxnQkFBSSxLQUFLLE9BQU8sSUFBSSxJQUFLLE1BQUssa0JBQWtCLEVBQUUsR0FBRyxFQUFFLEdBQUcsT0FBTztBQUFBLFVBQ25FO0FBQ0EsZUFBSyxrQkFBa0IsR0FBRyxLQUFLLFNBQVMsS0FBSyxRQUFRLENBQUMsY0FBYyxTQUFTO0FBQUEsUUFDL0UsT0FBTztBQUVMLGVBQUssUUFBUTtBQUNiLGdCQUFNLFdBQVcsa0JBQWtCLEtBQUssS0FBSztBQUM3QyxlQUFLLGdCQUFnQixTQUFTO0FBQzlCLGVBQUssZ0JBQWdCLFNBQVM7QUFDOUIsZUFBSyxjQUFjLEtBQUssYUFBYSxLQUFLLFlBQVk7QUFDdEQsZUFBSyxZQUFZLFlBQVksS0FBSyxVQUFVO0FBQUEsUUFDOUM7QUFDQSxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQWtCLElBQWtCO0FBQzFDLFlBQU0sZ0JBQWdCLEtBQUssV0FBVyxhQUFhLEtBQUssVUFBVSxXQUFXLEtBQUssY0FBYztBQUNoRyxZQUFNLFdBQVcsS0FBSyxXQUFXLGFBQWEsS0FBSyxVQUFVLFdBQVcsS0FBSyxjQUFjO0FBQzNGLFlBQU0sWUFBWSxpQkFBaUIsV0FBVyxPQUFPLEtBQUssVUFBVSxhQUFhLE1BQU07QUFFdkYsaUJBQVcsS0FBSyxLQUFLLGFBQWE7QUFDaEMsVUFBRSxTQUFTLEtBQUs7QUFDaEIsY0FBTSxRQUFRLElBQUksS0FBSyxJQUFJLEVBQUUsS0FBSyxJQUFJO0FBQ3RDLFVBQUUsT0FBTyxTQUFTLEVBQUUsWUFBWSxLQUFLO0FBRXJDLFVBQUUsY0FBYyxLQUFLO0FBQ3JCLFlBQUksRUFBRSxjQUFjLEdBQUc7QUFDckIsWUFBRSxhQUFhLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFDckMsZUFBSyxrQkFBa0IsRUFBRSxHQUFHLEVBQUUsR0FBRyxPQUFPO0FBQUEsUUFDMUM7QUFFQSxVQUFFLGNBQWMsTUFBTSxnQkFBZ0IsSUFBSTtBQUMxQyxZQUFJLEVBQUUsY0FBYyxHQUFHO0FBQ3JCLFlBQUUsYUFBYSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQ3JDLGVBQUssa0JBQWtCLEVBQUUsR0FBRyxFQUFFLEdBQUcsT0FBTztBQUFBLFFBQzFDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFnQixJQUFrQjtBQUN4QyxZQUFNLGdCQUFnQixLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsV0FBVyxLQUFLLGNBQWM7QUFFaEcsWUFBTSxpQkFBaUIsS0FBSyxJQUFJLE1BQU0sS0FBTyxLQUFLLFlBQVksU0FBUyx3QkFBd0IsSUFBSTtBQUVuRyxlQUFTLElBQUksS0FBSyxVQUFVLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNuRCxjQUFNLElBQUksS0FBSyxVQUFVLENBQUM7QUFDMUIsVUFBRSxRQUFRO0FBQ1YsVUFBRSxZQUFZLEtBQUs7QUFFbkIsWUFBSSxpQkFBaUIsRUFBRSxTQUFTLFNBQVM7QUFFdkMsWUFBRSxRQUFRLEtBQUssTUFBTTtBQUNyQixnQkFBTSxjQUFjLEtBQUssSUFBSSxLQUFLLElBQUksRUFBRSxPQUFPLEVBQUUsT0FBTztBQUN4RCxZQUFFLE9BQU8sU0FBUyxFQUFFLFlBQVksV0FBVztBQUMzQyxjQUFJLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUM1QixpQkFBSyxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsVUFBVSxDQUFDO0FBQUEsVUFDdkM7QUFBQSxRQUNGLE9BQU87QUFDTCxnQkFBTSxVQUFVLElBQUksS0FBSyxJQUFJLEVBQUUsUUFBUSxJQUFJO0FBQzNDLFlBQUUsT0FBTyxTQUFTLEVBQUUsWUFBWSxPQUFPO0FBQUEsUUFDekM7QUFFQSxZQUFJLEVBQUUsUUFBUSxFQUFFLFNBQVM7QUFDdkIsWUFBRSxPQUFPLFFBQVE7QUFDakIsZUFBSyxVQUFVLE9BQU8sR0FBRyxDQUFDO0FBQUEsUUFDNUI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQWtCLElBQWtCO0FBQzFDLFlBQU0sVUFBVSxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVU7QUFDNUQsWUFBTSxhQUFhLEtBQUssS0FBSyxRQUFRLEtBQUs7QUFDMUMsWUFBTSxhQUFhLDZCQUE2QixLQUFLLFNBQVM7QUFFOUQsZUFBUyxJQUFJLEtBQUssWUFBWSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDckQsY0FBTSxJQUFJLEtBQUssWUFBWSxDQUFDO0FBQzVCLFVBQUUsZ0JBQWdCLEtBQUs7QUFFdkIsWUFBSSxFQUFFLFlBQVksR0FBRztBQUNuQixZQUFFLGFBQWE7QUFDZixjQUFJLEVBQUUsYUFBYSxHQUFHO0FBQ3BCLGNBQUUsT0FBTyxVQUFVLEVBQUUsWUFBWSxjQUFBQSxRQUFPLFVBQVUsUUFBUTtBQUFBLFVBQzVEO0FBQUEsUUFDRjtBQUdBLFlBQUksRUFBRSxVQUFVLGdCQUFnQjtBQUM5QixZQUFFLG1CQUFtQjtBQUNyQixnQkFBTSxXQUFXLElBQUksS0FBSyxJQUFJLEdBQUcsRUFBRSxrQkFBa0IsS0FBSyxJQUFJLE1BQU0sRUFBRSxrQkFBa0IsQ0FBQztBQUN6RixZQUFFLEtBQUssWUFBWSxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQzNCLFlBQUUsS0FBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBQzdDLFlBQUUsS0FBSyxlQUFlLEtBQUssU0FBVSxJQUFJO0FBQ3pDLFlBQUUsS0FBSyxVQUFVLEtBQUssV0FBVyxDQUFDO0FBRWxDLGNBQUksU0FBUztBQUNYLGlCQUFLLGlCQUFpQixHQUFHLEtBQUssSUFBSSxhQUFhLFVBQVU7QUFBQSxVQUMzRDtBQUVBLGNBQUksRUFBRSxtQkFBbUIsR0FBRztBQUMxQixjQUFFLFFBQVE7QUFDVixpQkFBSyxrQkFBa0IsQ0FBQztBQUFBLFVBQzFCO0FBQUEsUUFDRixXQUFXLEVBQUUsVUFBVSxPQUFPO0FBRTVCLGdCQUFNLE9BQU8sT0FBTyxLQUFLLElBQUksRUFBRSxZQUFZLElBQUk7QUFDL0MsWUFBRSxLQUFLLFlBQVksRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUMzQixZQUFFLEtBQUssYUFBYSxVQUFVLElBQUk7QUFDbEMsWUFBRSxLQUFLLGVBQWUsS0FBSyxVQUFVLElBQUk7QUFDekMsWUFBRSxLQUFLLFVBQVUsS0FBSyxLQUFLLElBQUksRUFBRSxlQUFlLEdBQUcsSUFBSSxHQUFHO0FBQzFELFlBQUUsT0FBTyxZQUFZLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFBQSxRQUMvQixXQUFXLEVBQUUsVUFBVSxlQUFlO0FBQ3BDLFlBQUUsbUJBQW1CO0FBQ3JCLGdCQUFNLFdBQVcsSUFBSSxLQUFLLElBQUksR0FBRyxFQUFFLGtCQUFrQixLQUFLLElBQUksTUFBTSxFQUFFLGtCQUFrQixDQUFDO0FBQ3pGLFlBQUUsS0FBSyxZQUFZLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDM0IsWUFBRSxLQUFLLGFBQWEsU0FBVSxRQUFRLElBQUksU0FBUztBQUNuRCxZQUFFLEtBQUssZUFBZSxHQUFHLFNBQVUsT0FBTyxJQUFJLFNBQVM7QUFDdkQsWUFBRSxLQUFLLFVBQVUsS0FBSyxXQUFXLEVBQUU7QUFFbkMsY0FBSSxTQUFTO0FBQ1gsaUJBQUssaUJBQWlCLEdBQUcsS0FBSyxLQUFLLGFBQWEsVUFBVTtBQUFBLFVBQzVEO0FBRUEsY0FBSSxFQUFFLG1CQUFtQixHQUFHO0FBQzFCLGNBQUUsUUFBUTtBQUNWLGNBQUUsS0FBSyxhQUFhLFVBQVUsQ0FBQztBQUMvQixjQUFFLEtBQUssZUFBZSxHQUFHLFNBQVUsQ0FBQztBQUNwQyxpQkFBSyxxQkFBcUIsQ0FBQztBQUFBLFVBQzdCO0FBQUEsUUFDRixPQUFPO0FBRUwsWUFBRSxLQUFLLGFBQWEsVUFBVSxDQUFDO0FBQy9CLFlBQUUsS0FBSyxlQUFlLEdBQUcsU0FBVSxDQUFDO0FBRXBDLGNBQUksS0FBSyxXQUFXLFdBQVc7QUFFN0IsaUJBQUssUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLFFBQVEsS0FBSyxJQUFJO0FBQy9DLGlCQUFLLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxPQUFPLEtBQUssSUFBSTtBQUU3QyxnQkFBSSxTQUFTO0FBQ1gsb0JBQU0sVUFDSixLQUFLLGNBQWMsT0FDZixLQUNBLEtBQUssY0FBYyxnQkFDakIsS0FDQTtBQUNSLGtCQUFJLEtBQUssY0FBYyxlQUFlO0FBQ3BDLHFCQUFLLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxRQUFRLEtBQUssR0FBRztBQUFBLGNBQ2hEO0FBQ0EsbUJBQUssaUJBQWlCLEdBQUcsS0FBSyxVQUFVLGFBQWEsVUFBVTtBQUFBLFlBQ2pFLFdBQVcsS0FBSyxRQUFRLEtBQUssS0FBSyxPQUFPLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTztBQUM1RCxnQkFBRSxLQUFLLEtBQUssSUFBSSxFQUFFLE9BQU8sRUFBRSxLQUFLLEtBQUssR0FBRztBQUFBLFlBQzFDO0FBQUEsVUFDRjtBQUVBLGVBQUssc0JBQXNCLEdBQUcsSUFBSSxXQUFXLEtBQUssY0FBYyxRQUFRO0FBQUEsUUFDMUU7QUFHQSxjQUFNLFNBQVMsRUFBRSxLQUFLLEVBQUUsUUFBUTtBQUNoQyxVQUFFLEtBQUssV0FBVyxNQUFNLEVBQUUsWUFBWSxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUU7QUFDbkQsVUFBRSxPQUNDLFdBQVcsTUFBTSxFQUNqQixZQUFZLEVBQUUsSUFBSSxJQUFJLEVBQUUsSUFBSSxFQUFFLEVBQzlCLGVBQWUsS0FBSyxJQUFJLEdBQUcsTUFBTSxFQUFFLEtBQUssRUFBRSxNQUFNLEdBQUcsQ0FBQztBQUN2RCxVQUFFLE9BQU8sYUFBYSxFQUFFLEtBQUssS0FBSyxVQUFXLEVBQUUsS0FBSyxLQUFLLFdBQVcsUUFBUTtBQUc1RSxZQUFJLEVBQUUsTUFBTSxHQUFHO0FBQ2IsZUFBSyxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsVUFBVSxFQUFFO0FBQ3RDLGVBQUssa0JBQWtCLEVBQUUsR0FBRyxFQUFFLElBQUksSUFBSSxhQUFhLFNBQVM7QUFDNUQsWUFBRSxPQUFPLFFBQVE7QUFDakIsWUFBRSxLQUFLLFFBQVE7QUFDZixZQUFFLEtBQUssUUFBUTtBQUNmLFlBQUUsT0FBTyxRQUFRO0FBQ2pCLGVBQUssWUFBWSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQzlCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUFpQixHQUFxQixLQUFtQjtBQUMvRCxRQUFFLEtBQUssS0FBSyxJQUFJLEdBQUcsRUFBRSxLQUFLLEdBQUc7QUFDN0IsVUFBSSxFQUFFLGFBQWEsR0FBRztBQUNwQixVQUFFLFlBQVk7QUFDZCxjQUFNLE9BQU8sV0FBVyxLQUFLLFNBQVMsRUFBRTtBQUN4QyxVQUFFLE9BQU8sUUFBUSxJQUFJLEVBQUUsWUFBWSxjQUFBQSxRQUFPLFVBQVUsSUFBSTtBQUN4RCxZQUFJLEtBQUssbUJBQW1CLEdBQUc7QUFDN0IsZUFBSyxrQkFBa0I7QUFDdkIsZUFBSyxLQUFLLFNBQVM7QUFBQSxRQUNyQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxzQkFBc0IsR0FBcUIsSUFBWSxnQkFBK0I7QUFFNUYsVUFBSSxZQUFZLEtBQUssVUFBVSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRSxnQkFBZ0I7QUFDdEUsVUFBSSxDQUFDLFdBQVc7QUFDZCxVQUFFLG1CQUFtQjtBQUNyQixjQUFNLGNBQWMsS0FBSyxTQUFTLEtBQUs7QUFDdkMsWUFBSSxZQUFZO0FBQ2hCLG1CQUFXLEtBQUssS0FBSyxXQUFXO0FBQzlCLGNBQUksRUFBRSxjQUFjLFFBQVEsRUFBRSxjQUFjLEVBQUUsR0FBSTtBQUNsRCxnQkFBTSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQ3pELGdCQUFNLFNBQVUsZUFBZSxFQUFFLFNBQVMsV0FBYSxDQUFDLGVBQWUsRUFBRSxTQUFTLFVBQVcsT0FBTztBQUNwRyxnQkFBTSxJQUFJLElBQUk7QUFDZCxjQUFJLElBQUksV0FBVztBQUNqQix3QkFBWTtBQUNaLHdCQUFZO0FBQUEsVUFDZDtBQUFBLFFBQ0Y7QUFDQSxZQUFJLFdBQVc7QUFDYixvQkFBVSxZQUFZLEVBQUU7QUFDeEIsWUFBRSxtQkFBbUIsVUFBVTtBQUFBLFFBQ2pDO0FBQUEsTUFDRjtBQUVBLFVBQUksS0FBSyxFQUFFO0FBQ1gsVUFBSSxLQUFLLEVBQUU7QUFDWCxVQUFJLFdBQVc7QUFDYixhQUFLLFVBQVU7QUFDZixhQUFLLFVBQVU7QUFBQSxNQUNqQixPQUFPO0FBQ0wsWUFBSSxDQUFDLEVBQUUsZ0JBQWdCLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLGFBQWEsR0FBRyxFQUFFLGFBQWEsQ0FBQyxJQUFJLElBQUk7QUFDdEcsZ0JBQU0sSUFBSSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFDcEMsZ0JBQU0sTUFBTSxLQUFLLEtBQUssT0FBTyxLQUFLLGVBQWU7QUFDakQsWUFBRSxlQUFlLEVBQUUsR0FBRyxLQUFLLElBQUksQ0FBQyxJQUFJLEtBQUssR0FBRyxLQUFLLElBQUksQ0FBQyxJQUFJLElBQUk7QUFBQSxRQUNoRTtBQUNBLGFBQUssRUFBRSxhQUFhO0FBQ3BCLGFBQUssRUFBRSxhQUFhO0FBQUEsTUFDdEI7QUFFQSxZQUFNLEtBQUssS0FBSyxFQUFFO0FBQ2xCLFlBQU0sS0FBSyxLQUFLLEVBQUU7QUFDbEIsWUFBTSxPQUFPLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFFOUIsWUFBTSxXQUFXLGlCQUFpQixLQUFLO0FBQ3ZDLFVBQUksT0FBTyxHQUFHO0FBQ1osY0FBTSxpQkFBaUIsS0FBSyxNQUFNLElBQUksRUFBRTtBQUN4QyxjQUFNLE9BQU8sY0FBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxpQkFBaUIsRUFBRSxPQUFPO0FBQzlELFVBQUUsV0FBVyxjQUFBQSxRQUFPLEtBQUssTUFBTSxNQUFNLE9BQU8sSUFBSSxNQUFNLEVBQUU7QUFFeEQsY0FBTSxRQUFRLEtBQUssSUFBSSxVQUFVLE9BQU8sR0FBRztBQUMzQyxVQUFFLEtBQUssS0FBSyxJQUFJLEVBQUUsT0FBTyxJQUFJO0FBQzdCLFVBQUUsS0FBSyxLQUFLLElBQUksRUFBRSxPQUFPLElBQUk7QUFDN0IsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFBQSxNQUNoQjtBQUdBLGlCQUFXLFNBQVMsS0FBSyxhQUFhO0FBQ3BDLFlBQUksTUFBTSxPQUFPLEVBQUUsR0FBSTtBQUN2QixjQUFNLEtBQUssRUFBRSxJQUFJLE1BQU07QUFDdkIsY0FBTSxLQUFLLEVBQUUsSUFBSSxNQUFNO0FBQ3ZCLGNBQU0sS0FBSyxLQUFLLE1BQU0sSUFBSSxFQUFFO0FBQzVCLFlBQUksS0FBSyxRQUFRLEtBQUssSUFBSTtBQUN4QixnQkFBTSxRQUFRLEtBQUssTUFBTSxNQUFNO0FBQy9CLFlBQUUsS0FBTSxLQUFLLEtBQU07QUFDbkIsWUFBRSxLQUFNLEtBQUssS0FBTTtBQUFBLFFBQ3JCO0FBQUEsTUFDRjtBQUdBLFlBQU0sT0FBTyxLQUFLLE1BQU0sRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUNoQyxVQUFJLE9BQU8sZUFBZSxJQUFJO0FBQzVCLFVBQUUsSUFBSyxFQUFFLElBQUksUUFBUyxlQUFlO0FBQ3JDLFVBQUUsSUFBSyxFQUFFLElBQUksUUFBUyxlQUFlO0FBQUEsTUFDdkM7QUFFQSxRQUFFLE9BQU8sWUFBWSxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQzdCLFFBQUUsT0FBTyxZQUFZLEVBQUUsT0FBTztBQUc5QixZQUFNLE9BQU8sS0FBSyxTQUFTLEVBQUUsT0FBTztBQUNwQyxVQUFJLEtBQUssVUFBVSxFQUFFLE9BQU8sT0FBTztBQUNqQyxjQUFNLFFBQVEsS0FBSyxNQUFNLEVBQUUsSUFBSSxFQUFFLEVBQUU7QUFDbkMsY0FBTSxPQUFPLGNBQUFBLFFBQU8sS0FBSyxNQUFPLFFBQVEsS0FBSyxnQkFBaUIsS0FBSyxnQkFBZ0IsS0FBSyxNQUFNLEdBQUc7QUFDakcsVUFBRSxPQUFPLE1BQU0sWUFBWSxpQkFBaUIsTUFBTTtBQUFBLE1BQ3BEO0FBR0EsVUFBSSxhQUFhLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsRUFBRSxHQUFHLEVBQUUsR0FBRyxVQUFVLEdBQUcsVUFBVSxDQUFDLElBQUksSUFBSTtBQUN0RixjQUFNLE1BQU0sS0FBSyxVQUFVLFVBQVUsQ0FBQyxNQUFNLEVBQUUsT0FBTyxVQUFXLEVBQUU7QUFDbEUsWUFBSSxRQUFRLElBQUk7QUFDZCxjQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGdCQUFJLFVBQVUsU0FBUyxTQUFTO0FBQzlCLG1CQUFLLFFBQVEsS0FBSyxJQUFJLEtBQUssS0FBSyxRQUFRLFVBQVUsS0FBSztBQUN2RCxtQkFBSyxTQUFTO0FBQ2QsbUJBQUssa0JBQWtCLFVBQVUsR0FBRyxVQUFVLElBQUksSUFBSSxJQUFJLFVBQVUsS0FBSyxJQUFJLFNBQVM7QUFDdEYsbUJBQUssV0FBVyxVQUFVLEdBQUcsVUFBVSxHQUFHLFNBQVUsQ0FBQztBQUNyRCxtQkFBSyxLQUFLLGNBQWMsSUFBSTtBQUFBLFlBQzlCLE9BQU87QUFDTCxtQkFBSyxPQUFPLEtBQUssSUFBSSxLQUFLLEtBQUssT0FBTyxVQUFVLEtBQUs7QUFDckQsbUJBQUssU0FBUztBQUNkLG1CQUFLLGtCQUFrQixVQUFVLEdBQUcsVUFBVSxJQUFJLElBQUksSUFBSSxVQUFVLEtBQUssSUFBSSxTQUFTO0FBQ3RGLG1CQUFLLFdBQVcsVUFBVSxHQUFHLFVBQVUsR0FBRyxVQUFVLENBQUM7QUFDckQsbUJBQUssS0FBSyxjQUFjLEtBQUs7QUFBQSxZQUMvQjtBQUFBLFVBQ0Y7QUFDQSxvQkFBVSxPQUFPLFFBQVE7QUFDekIsZUFBSyxVQUFVLE9BQU8sS0FBSyxDQUFDO0FBQUEsUUFDOUI7QUFDQSxVQUFFLG1CQUFtQjtBQUFBLE1BQ3ZCO0FBQUEsSUFDRjtBQUFBLElBRVEsb0JBQW9CLElBQWtCO0FBQzVDLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFNBQUcsTUFBTTtBQUNULFNBQUcsTUFBTTtBQUVULFVBQUksS0FBSyxVQUFVLE9BQVE7QUFFM0IsV0FBSyxrQkFBa0I7QUFFdkIsVUFBSSxLQUFLLFVBQVUsV0FBVztBQUM1QixjQUFNLFFBQVEsT0FBTyxLQUFLLElBQUksS0FBSyxJQUFJLEtBQUssWUFBWSxHQUFHLENBQUMsSUFBSTtBQUNoRSxjQUFNLFFBQVEsV0FBVyxLQUFLLFNBQVMsRUFBRTtBQUN6QyxXQUFHLFVBQVUsSUFBSSxPQUFPLFFBQVEsR0FBRztBQUNuQyxXQUFHLGFBQWEsR0FBRyxHQUFHLGVBQWUsQ0FBQztBQUN0QztBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssVUFBVSxZQUFZO0FBQzdCLGNBQU0sUUFBVSxLQUFLLFlBQVksS0FBTTtBQUN2QyxjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsUUFBUSxJQUFJLFFBQVEsYUFBYTtBQUMzRCxXQUFHLFVBQVUsR0FBRyxTQUFVLEtBQUs7QUFDL0IsV0FBRyxhQUFhLEdBQUcsR0FBRyxLQUFLO0FBQzNCO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxjQUFjLGVBQWU7QUFDcEMsY0FBTSxJQUFJLE9BQU8sS0FBSyxJQUFJLEtBQUssWUFBWSxDQUFDLElBQUk7QUFDaEQsV0FBRyxVQUFVLFVBQVUsQ0FBQztBQUN4QixXQUFHLFdBQVcsR0FBRyxHQUFHLGVBQWUsRUFBRTtBQUVyQyxpQkFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsZ0JBQU0sSUFBSSxDQUFDLGdCQUFrQixLQUFLLGlCQUFpQixNQUFNLElBQUksUUFBUSxlQUFlO0FBQ3BGLGFBQUcsVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUM5QixhQUFHLFVBQVU7QUFDYixtQkFBUyxJQUFJLE1BQU0sS0FBSyxLQUFLLEtBQUssSUFBSTtBQUNwQyxrQkFBTSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUksT0FBTyxLQUFLLFlBQVksQ0FBQyxJQUFJO0FBQ3pELGdCQUFJLE1BQU0sS0FBTSxJQUFHLE9BQU8sR0FBRyxFQUFFO0FBQUEsZ0JBQzFCLElBQUcsT0FBTyxHQUFHLEVBQUU7QUFBQSxVQUN0QjtBQUNBLGFBQUcsV0FBVztBQUFBLFFBQ2hCO0FBQUEsTUFDRixXQUFXLEtBQUssY0FBYyxVQUFVO0FBQ3RDLGNBQU0sSUFBSSxPQUFPLEtBQUssSUFBSSxLQUFLLFlBQVksR0FBRyxJQUFJO0FBQ2xELFdBQUcsVUFBVSxTQUFVLENBQUM7QUFDeEIsV0FBRyxXQUFXLEdBQUcsR0FBRyxlQUFlLEVBQUU7QUFFckMsV0FBRyxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzlCLGlCQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixnQkFBTSxNQUFPLElBQUksS0FBTSxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxTQUFTLElBQUk7QUFDaEUsZ0JBQU0sUUFBUSxlQUFlLEtBQU0sSUFBSSxJQUFLO0FBQzVDLGFBQUcsVUFBVTtBQUNiLGFBQUcsT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLGVBQWUsS0FBSyxLQUFLLElBQUksR0FBRyxLQUFLLGVBQWUsR0FBRztBQUNsRixhQUFHLE9BQU8sS0FBSyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUssSUFBSSxHQUFHLElBQUksS0FBSztBQUN0RCxhQUFHLFdBQVc7QUFBQSxRQUNoQjtBQUFBLE1BQ0YsT0FBTztBQUVMLGNBQU0sSUFBSSxPQUFPLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxZQUFZLENBQUMsQ0FBQyxJQUFJO0FBQzFELFdBQUcsVUFBVSxVQUFVLENBQUM7QUFDeEIsV0FBRyxXQUFXLEdBQUcsR0FBRyxlQUFlLEVBQUU7QUFFckMsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGdCQUFNLEtBQU0sS0FBSyxpQkFBaUIsTUFBTSxJQUFJLFFBQVEsZUFBZTtBQUNuRSxnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLFFBQVEsSUFBSSxLQUFLLGVBQWUsSUFBSTtBQUM5RCxhQUFHLFVBQVUsR0FBRyxVQUFVLEtBQUs7QUFDL0IsYUFBRyxhQUFhLEdBQUcsR0FBRyxDQUFDO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsV0FBVyxHQUFXLEdBQVcsT0FBZSxPQUFxQjtBQUMzRSxZQUFNLFVBQVUsS0FBSyxJQUFJLFVBQVUsR0FBRyxHQUFHLFlBQVk7QUFBQSxRQUNuRCxPQUFPLEVBQUUsS0FBSyxJQUFJLEtBQUssR0FBRztBQUFBLFFBQzFCLE9BQU8sRUFBRSxPQUFPLE1BQU0sS0FBSyxFQUFFO0FBQUEsUUFDN0IsT0FBTyxFQUFFLE9BQU8sS0FBSyxLQUFLLEVBQUU7QUFBQSxRQUM1QixVQUFVO0FBQUEsUUFDVixNQUFNO0FBQUEsUUFDTixVQUFVO0FBQUEsTUFDWixDQUFDO0FBQ0QsY0FBUSxTQUFTLEVBQUU7QUFDbkIsY0FBUSxRQUFRLEtBQUs7QUFDckIsV0FBSyxLQUFLLFlBQVksS0FBSyxNQUFNLFFBQVEsUUFBUSxDQUFDO0FBQUEsSUFDcEQ7QUFBQSxJQUVRLGtCQUFrQixHQUFXLEdBQVcsT0FBZSxPQUFxQjtBQUNsRixZQUFNLE9BQU8sS0FBSyxJQUNmLEtBQUssR0FBRyxHQUFHLE9BQU87QUFBQSxRQUNqQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVjtBQUFBLFFBQ0EsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUVkLFdBQUssY0FBYyxLQUFLO0FBQUEsUUFDdEI7QUFBQSxRQUNBLElBQUk7QUFBQSxRQUNKLE1BQU07QUFBQSxRQUNOLFNBQVM7QUFBQSxNQUNYLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxvQkFBb0IsSUFBa0I7QUFDNUMsZUFBUyxJQUFJLEtBQUssY0FBYyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDdkQsY0FBTSxJQUFJLEtBQUssY0FBYyxDQUFDO0FBQzlCLFVBQUUsUUFBUTtBQUNWLFVBQUUsS0FBSyxLQUFLLEVBQUUsS0FBSztBQUNuQixVQUFFLEtBQUssU0FBUyxLQUFLLElBQUksR0FBRyxJQUFJLEVBQUUsT0FBTyxFQUFFLE9BQU8sQ0FBQztBQUNuRCxZQUFJLEVBQUUsUUFBUSxFQUFFLFNBQVM7QUFDdkIsWUFBRSxLQUFLLFFBQVE7QUFDZixlQUFLLGNBQWMsT0FBTyxHQUFHLENBQUM7QUFBQSxRQUNoQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsV0FBSyxTQUFTO0FBQ2QsWUFBTSxXQUFXLEtBQUssSUFBSSxHQUFHLEtBQUssUUFBUSxDQUFDO0FBQzNDLFdBQUssYUFBYSxLQUFLLElBQUksS0FBSyxZQUFZLFFBQVE7QUFDcEQsV0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSyxNQUFNLEtBQUssS0FBSyxDQUFDO0FBQ2hFLFdBQUssVUFBVSxLQUFLLFVBQVUsS0FBSyxZQUFZLEtBQUssU0FBUztBQUM3RCxXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixVQUFJLEtBQUssV0FBVyxhQUFhLENBQUMsVUFBVSxZQUFhO0FBQ3pELFlBQU0sT0FBTyxVQUFVLFlBQVk7QUFDbkMsWUFBTSxNQUFNLE9BQU8sQ0FBQztBQUNwQixVQUFJLENBQUMsSUFBSztBQUVWLFlBQU0sVUFBVTtBQUFBLFFBQ2QsUUFBUSxJQUFJLFFBQVEsQ0FBQyxHQUFHLE9BQU87QUFBQSxRQUMvQixRQUFRLElBQUksUUFBUSxDQUFDLEdBQUcsT0FBTztBQUFBLFFBQy9CLFFBQVEsSUFBSSxRQUFRLENBQUMsR0FBRyxPQUFPO0FBQUEsUUFDL0IsUUFBUSxJQUFJLFFBQVEsQ0FBQyxHQUFHLE9BQU87QUFBQSxNQUNqQztBQUVBLFVBQUksUUFBUSxDQUFDLEtBQUssQ0FBQyxLQUFLLG1CQUFtQixDQUFDLEVBQUcsTUFBSyxhQUFhO0FBQ2pFLFVBQUksUUFBUSxDQUFDLEtBQUssQ0FBQyxLQUFLLG1CQUFtQixDQUFDLEVBQUcsTUFBSyxnQkFBZ0I7QUFDcEUsVUFBSSxRQUFRLENBQUMsS0FBSyxDQUFDLEtBQUssbUJBQW1CLENBQUMsRUFBRyxNQUFLLFdBQVc7QUFDL0QsVUFBSSxRQUFRLENBQUMsS0FBSyxDQUFDLEtBQUssbUJBQW1CLENBQUMsRUFBRyxNQUFLLFlBQVk7QUFFaEUsV0FBSyxxQkFBcUI7QUFBQSxJQUM1QjtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFVBQUksY0FBYztBQUNsQixVQUFJLFdBQVc7QUFDZixpQkFBVyxLQUFLLEtBQUssYUFBYTtBQUNoQyxZQUFJLEVBQUUsVUFBVSxTQUFTLEVBQUUsVUFBVSxlQUFnQjtBQUFBLFlBQ2hEO0FBQUEsTUFDUDtBQUVBLFlBQU0sU0FBUyxLQUFLLGlCQUFpQjtBQUNyQyxZQUFNLFlBQVksYUFBYSxLQUFLLFlBQVksTUFBTTtBQUN0RCxZQUFNLFdBQVcsa0JBQWtCLEtBQUssWUFBWSxNQUFNO0FBQzFELFlBQU0sV0FBVyxtQkFBbUIsS0FBSyxTQUFTO0FBRWxELFdBQUssVUFBVSxLQUFLLE9BQU87QUFBQSxRQUN6QixRQUFRLEtBQUs7QUFBQSxRQUNiLE9BQU8sS0FBSztBQUFBLFFBQ1osTUFBTSxLQUFLO0FBQUEsUUFDWCxZQUFZLEtBQUssWUFBWTtBQUFBLFFBQzdCO0FBQUEsUUFDQTtBQUFBLFFBQ0EsZUFBZTtBQUFBLFFBQ2YsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU8sS0FBSztBQUFBLFFBQ1osV0FBVyxLQUFLO0FBQUEsUUFDaEIsZUFBZSxLQUFLO0FBQUEsUUFDcEIsZUFBZSxLQUFLO0FBQUEsUUFDcEIsV0FBVyxLQUFLO0FBQUEsUUFDaEIsV0FBVyxLQUFLLFlBQVk7QUFBQSxRQUM1QixnQkFBZ0IsS0FBSztBQUFBLFFBQ3JCLFlBQVksS0FBSztBQUFBLFFBQ2pCLFdBQVcsS0FBSztBQUFBLFFBQ2hCLFdBQVcsZ0JBQWdCLEtBQUssV0FBVztBQUFBLFFBQzNDLE9BQU87QUFBQSxVQUNMLE9BQU87QUFBQSxZQUNMLEdBQUc7QUFBQSxZQUNILFdBQVcsS0FBSyxTQUFTLFVBQVUsU0FBUyxLQUFLLFFBQVEsVUFBVTtBQUFBLFlBQ25FLE9BQU8sS0FBSyxZQUFZLFVBQVU7QUFBQSxVQUNwQztBQUFBLFVBQ0EsTUFBTTtBQUFBLFlBQ0osR0FBRztBQUFBLFlBQ0gsV0FBVyxLQUFLLFNBQVMsU0FBUyxTQUFTLEtBQUssUUFBUSxTQUFTO0FBQUEsWUFDakUsT0FBTyxLQUFLLFlBQVksVUFBVTtBQUFBLFVBQ3BDO0FBQUEsVUFDQSxNQUFNO0FBQUEsWUFDSixHQUFHO0FBQUEsWUFDSCxXQUFXLEtBQUssU0FBUyxTQUFTLFNBQVMsS0FBSyxRQUFRLFNBQVM7QUFBQSxZQUNqRSxPQUFPLEtBQUssYUFBYTtBQUFBLFVBQzNCO0FBQUEsUUFDRjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGOzs7QUd2ekNPLE1BQU0sZ0JBQU4sY0FBNEIsc0JBQTJEO0FBQUEsSUFDcEY7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBLGFBQXFCO0FBQUEsSUFFN0IsY0FBYztBQUNaLFlBQU07QUFFTixXQUFLLFVBQVUsS0FBSyxRQUFRLFVBQVU7QUFDdEMsV0FBSyxlQUFlLEtBQUssUUFBUSxlQUFlO0FBQ2hELFdBQUssa0JBQWtCLEtBQUssUUFBUSxrQkFBa0I7QUFFdEQsV0FBSyxXQUFXLEtBQUssUUFBUSxXQUFXO0FBQ3hDLFdBQUssYUFBYSxLQUFLLFFBQVEsYUFBYTtBQUM1QyxXQUFLLFVBQVUsS0FBSyxRQUFRLFVBQVU7QUFDdEMsV0FBSyxZQUFZLEtBQUssUUFBUSxZQUFZO0FBRTFDLFdBQUssV0FBVyxLQUFLLFFBQVEsV0FBVztBQUN4QyxXQUFLLFVBQVUsS0FBSyxRQUFRLFVBQVU7QUFDdEMsV0FBSyxTQUFTLEtBQUssUUFBUSxTQUFTO0FBQ3BDLFdBQUssV0FBVyxLQUFLLFFBQVEsV0FBVztBQUV4QyxXQUFLLGNBQWMsS0FBSyxRQUFRLGNBQWM7QUFDOUMsV0FBSyxhQUFhLEtBQUssUUFBUSxhQUFhO0FBQzVDLFdBQUssYUFBYSxLQUFLLFFBQVEsYUFBYTtBQUM1QyxXQUFLLGVBQWUsS0FBSyxRQUFRLGdCQUFnQjtBQUNqRCxXQUFLLFdBQVcsS0FBSyxRQUFRLFdBQVc7QUFFeEMsV0FBSyxZQUFZLEtBQUssUUFBUSxhQUFhO0FBQzNDLFdBQUssY0FBYyxLQUFLLFFBQVEsZUFBZTtBQUMvQyxXQUFLLFlBQVksS0FBSyxRQUFRLGFBQWE7QUFFM0MsV0FBSyxXQUFXLEtBQUssUUFBUSxXQUFXO0FBQ3hDLFdBQUssWUFBWSxLQUFLLFFBQVEsWUFBWTtBQUUxQyxXQUFLLFVBQVUsS0FBSyxRQUFRLFVBQVU7QUFDdEMsV0FBSyxXQUFXLEtBQUssUUFBUSxXQUFXO0FBRXhDLFdBQUssVUFBVSxLQUFLLFFBQVEsVUFBVTtBQUN0QyxXQUFLLFlBQVksS0FBSyxRQUFRLFlBQVk7QUFDMUMsV0FBSyxXQUFXLEtBQUssUUFBUSxXQUFXO0FBRXhDLFdBQUssY0FBYyxLQUFLLFFBQVEsY0FBYztBQUM5QyxXQUFLLFdBQVcsS0FBSyxRQUFRLFdBQVc7QUFDeEMsV0FBSyxVQUFVLEtBQUssUUFBUSxVQUFVO0FBQ3RDLFdBQUssU0FBUyxLQUFLLFFBQVEsU0FBUztBQUNwQyxXQUFLLFNBQVMsS0FBSyxRQUFRLFNBQVM7QUFFcEMsV0FBSyxXQUFXO0FBQUEsSUFDbEI7QUFBQSxJQUVRLFFBQVEsSUFBeUI7QUFDdkMsWUFBTSxLQUFLLFNBQVMsZUFBZSxFQUFFO0FBQ3JDLFVBQUksQ0FBQyxHQUFJLE9BQU0sSUFBSSxNQUFNLHlCQUF5QixFQUFFLEVBQUU7QUFDdEQsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVDLFlBQUksQ0FBQyxLQUFLLFNBQVMsVUFBVTtBQUMzQixlQUFLLEtBQUssVUFBVSxPQUFPO0FBQUEsUUFDN0I7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLEtBQUssVUFBVSxTQUFTO0FBQUEsTUFDL0IsQ0FBQztBQUVELFdBQUssVUFBVSxpQkFBaUIsU0FBUyxNQUFNO0FBQzdDLGFBQUssS0FBSyxVQUFVLGdCQUFnQjtBQUFBLE1BQ3RDLENBQUM7QUFFRCxXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxhQUFLLEtBQUssVUFBVSxPQUFPO0FBQUEsTUFDN0IsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssS0FBSyxVQUFVLGFBQWE7QUFBQSxNQUNuQyxDQUFDO0FBRUQsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsYUFBSyxLQUFLLFVBQVUsY0FBYztBQUFBLE1BQ3BDLENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxhQUFLLEtBQUssVUFBVSxhQUFhO0FBQUEsTUFDbkMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLFNBQVMsWUFBMEI7QUFDeEMsV0FBSyxTQUFTLFdBQVc7QUFDekIsV0FBSyxTQUFTLGNBQWM7QUFDNUIsWUFBTSxVQUFVLE9BQU8sYUFBYSxtQkFBbUIsRUFBRTtBQUN6RCxZQUFNLGNBQWMsVUFDaEIsOENBQ0E7QUFDSixXQUFLLFlBQVksY0FDZixhQUFhLElBQUksa0JBQWtCLFVBQVUsa0JBQWEsV0FBVyxLQUFLO0FBQUEsSUFDOUU7QUFBQSxJQUVPLFNBQVMsT0FBc0I7QUFDcEMsV0FBSyxVQUFVLGNBQWMsUUFBUSxVQUFVO0FBQUEsSUFDakQ7QUFBQSxJQUVPLE9BQU8sTUFBeUI7QUFDckMsVUFBSSxLQUFLLFdBQVcsS0FBSyxZQUFZO0FBQ25DLGFBQUssYUFBYSxLQUFLO0FBQ3ZCLGFBQUssYUFBYSxVQUFVLE9BQU8sY0FBYyxLQUFLLFdBQVcsT0FBTztBQUN4RSxhQUFLLFFBQVEsVUFBVSxPQUFPLGNBQWMsS0FBSyxXQUFXLFNBQVM7QUFDckUsYUFBSyxnQkFBZ0IsVUFBVSxPQUFPLGNBQWMsS0FBSyxXQUFXLFVBQVU7QUFFOUUsWUFBSSxLQUFLLFdBQVcsWUFBWTtBQUM5QixlQUFLLFNBQVMsY0FBYyxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssUUFBUSxDQUFDLENBQUM7QUFDOUQsZUFBSyxRQUFRLGNBQWMsT0FBTyxLQUFLLE1BQU0sS0FBSyxLQUFLLENBQUM7QUFDeEQsZUFBSyxPQUFPLGNBQWMsT0FBTyxLQUFLLGNBQWM7QUFDcEQsZUFBSyxPQUFPLGNBQWMsT0FBTyxLQUFLLFVBQVU7QUFBQSxRQUNsRDtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssV0FBVyxVQUFXO0FBRS9CLFdBQUssU0FBUyxjQUFjLE9BQU8sS0FBSyxNQUFNLEtBQUssS0FBSyxDQUFDO0FBQ3pELFdBQUssUUFBUSxjQUFjLE9BQU8sS0FBSyxNQUFNLEtBQUssSUFBSSxDQUFDO0FBQ3ZELFdBQUssT0FBTyxjQUFjLEdBQUcsS0FBSyxVQUFVLE1BQU0sS0FBSyxhQUFhO0FBQ3BFLFdBQUssU0FBUyxjQUFjLE9BQU8sS0FBSyxLQUFLO0FBRTdDLFlBQU0sWUFBWSxXQUFXLEtBQUssU0FBUztBQUMzQyxZQUFNLE1BQU0sS0FBSztBQUFBLFFBQ2Y7QUFBQSxRQUNBLEtBQUssSUFBSSxLQUFNLEtBQUssZ0JBQWdCLEtBQUssSUFBSSxLQUFLLEtBQUssYUFBYSxJQUFLLEdBQUc7QUFBQSxNQUM5RTtBQUNBLFdBQUssV0FBVyxjQUFjLEdBQUcsS0FBSyxJQUFJLEdBQUcsS0FBSyxhQUFhLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFDM0UsV0FBSyxhQUFhLE1BQU0sUUFBUSxHQUFHLElBQUksUUFBUSxDQUFDLENBQUM7QUFFakQsV0FBSyxZQUFZLFlBQVk7QUFDN0IsVUFBSSxLQUFLLFVBQVUsUUFBUTtBQUN6QixhQUFLLFlBQVksVUFBVSxJQUFJLFlBQVk7QUFDM0MsYUFBSyxXQUFXLGNBQWMsNkJBQXdCLFVBQVUsU0FBUztBQUN6RSxhQUFLLFNBQVMsY0FBYztBQUM1QixhQUFLLGFBQWEsTUFBTSxhQUFhO0FBQUEsTUFDdkMsV0FBVyxLQUFLLFVBQVUsV0FBVztBQUNuQyxhQUFLLFlBQVksVUFBVSxJQUFJLGVBQWU7QUFDOUMsYUFBSyxXQUFXLGNBQWMsWUFBWSxVQUFVLElBQUk7QUFDeEQsYUFBSyxTQUFTLGNBQWMsVUFBVTtBQUN0QyxhQUFLLGFBQWEsTUFBTSxhQUFhLFVBQVU7QUFBQSxNQUNqRCxXQUFXLEtBQUssVUFBVSxTQUFTO0FBQ2pDLGFBQUssWUFBWSxVQUFVLElBQUksZUFBZSxLQUFLLFNBQVMsRUFBRTtBQUM5RCxhQUFLLFdBQVcsY0FBYyxHQUFHLFVBQVUsSUFBSTtBQUMvQyxhQUFLLFNBQVMsY0FBYyxVQUFVO0FBQ3RDLGFBQUssYUFBYSxNQUFNLGFBQWEsVUFBVTtBQUFBLE1BQ2pELE9BQU87QUFDTCxhQUFLLFlBQVksVUFBVSxJQUFJLGdCQUFnQjtBQUMvQyxhQUFLLFdBQVcsY0FBYztBQUM5QixhQUFLLFNBQVMsY0FBYztBQUM1QixhQUFLLGFBQWEsTUFBTSxhQUFhO0FBQUEsTUFDdkM7QUFHQSxXQUFLLFVBQVUsVUFBVSxPQUFPLGFBQWEsS0FBSyxTQUFTO0FBQzNELFVBQUksS0FBSyxXQUFXO0FBQ2xCLGFBQUssWUFBWSxjQUFjO0FBQy9CLGFBQUssVUFBVSxjQUNiLEtBQUssVUFBVSxVQUNYLDZCQUNBLFFBQVEsS0FBSyxRQUFRLGFBQWEsS0FBSyxhQUFhLElBQUksS0FBSyxHQUFHO0FBQUEsTUFDeEUsT0FBTztBQUNMLGFBQUssWUFBWSxjQUFjO0FBQy9CLGFBQUssVUFBVSxjQUFjLFVBQVUsS0FBSyxXQUFXLGVBQWUsS0FBSyxnQkFBZ0IsSUFBSSxLQUFLLEdBQUc7QUFBQSxNQUN6RztBQUdBLFdBQUssU0FBUyxXQUFXLENBQUMsS0FBSyxNQUFNLE1BQU0sYUFBYSxLQUFLLE1BQU0sTUFBTTtBQUN6RSxXQUFLLFVBQVUsY0FBYyxLQUFLLE1BQU0sTUFBTSxRQUMxQywwQkFDQSxHQUFHLEtBQUssTUFBTSxNQUFNLEtBQUssaUJBQVksS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUc5RCxXQUFLLFFBQVEsV0FBVyxDQUFDLEtBQUssTUFBTSxLQUFLLGFBQWEsS0FBSyxNQUFNLEtBQUs7QUFDdEUsV0FBSyxTQUFTLGNBQWMsS0FBSyxNQUFNLEtBQUssUUFDeEMscUJBQ0EsR0FBRyxLQUFLLE1BQU0sS0FBSyxLQUFLLGlCQUFZLEtBQUssTUFBTSxLQUFLLElBQUk7QUFHNUQsV0FBSyxRQUFRLFdBQVcsQ0FBQyxLQUFLLE1BQU0sS0FBSyxhQUFhLEtBQUssTUFBTSxLQUFLO0FBQ3RFLFdBQUssVUFBVSxjQUNiLEtBQUssYUFBYSxpQkFDZCxnQkFBZ0IsS0FBSyxTQUFTLE1BQzlCLGlCQUFpQixLQUFLLFNBQVM7QUFDckMsV0FBSyxTQUFTLGNBQWMsS0FBSyxNQUFNLEtBQUssUUFDeEMseUJBQ0EsR0FBRyxLQUFLLE1BQU0sS0FBSyxLQUFLLGlCQUFZLEtBQUssTUFBTSxLQUFLLElBQUk7QUFBQSxJQUM5RDtBQUFBLEVBQ0Y7OztBUDVPQSxNQUFNLGtCQUFnQztBQUFBLElBQ3BDLGVBQWU7QUFBQSxJQUNmLFlBQVk7QUFBQSxJQUNaLFdBQVc7QUFBQSxFQUNiO0FBRUEsaUJBQWUsZUFBOEI7QUFDM0MsUUFBSSxDQUFDLFNBQVMsT0FBTyxNQUFPO0FBQzVCLFVBQU0sUUFBUSxLQUFLO0FBQUEsTUFDakIsU0FBUyxNQUFNO0FBQUEsTUFDZixJQUFJLFFBQWMsQ0FBQyxZQUFZLFdBQVcsU0FBUyxJQUFJLENBQUM7QUFBQSxJQUMxRCxDQUFDO0FBQUEsRUFDSDtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFVBQU0sYUFBYTtBQUVuQixVQUFNLFFBQVEsTUFBTSxVQUF3QixzQkFBc0IsZUFBZTtBQUNqRixRQUFJLGFBQWEsT0FBTyxTQUFTLE9BQU8sVUFBVSxJQUFJLE1BQU0sYUFBYTtBQUN6RSxRQUFJLFlBQVksT0FBTyxTQUFTLE9BQU8sU0FBUyxJQUFJLE1BQU0sWUFBWTtBQUV0RSxVQUFNLFFBQVEsSUFBSSxZQUFZO0FBQzlCLFNBQUssTUFBTSxRQUFRO0FBRW5CLFVBQU0sTUFBTSxJQUFJLGNBQWM7QUFDOUIsUUFBSSxTQUFTLE1BQU0sUUFBUSxDQUFDO0FBRTVCLFVBQU0sUUFBUSxJQUFJLFlBQVk7QUFDOUIsVUFBTSxVQUFVLE9BQU8sWUFBWSxTQUFTO0FBRTVDLFVBQU0sT0FBTyxJQUFJLGVBQUFDLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxLQUFLO0FBQUEsSUFDZixDQUFDO0FBR0QsU0FBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFFRCxVQUFNLFVBQVUsR0FBRyxTQUFTLE1BQU07QUFDaEMsVUFBSSxTQUFTLFVBQVU7QUFBQSxJQUN6QixDQUFDO0FBRUQsVUFBTSxVQUFVLEdBQUcsT0FBTyxDQUFDLFNBQVM7QUFDbEMsVUFBSSxPQUFPLElBQUk7QUFBQSxJQUNqQixDQUFDO0FBRUQsVUFBTSxVQUFVLEdBQUcsVUFBVSxDQUFDLFFBQVEsVUFBVTtBQUM5QyxZQUFNLGlCQUFpQixLQUFLLElBQUksWUFBWSxNQUFNO0FBQ2xELFlBQU0sZ0JBQWdCLEtBQUssSUFBSSxXQUFXLEtBQUs7QUFDL0MsVUFBSSxtQkFBbUIsY0FBYyxrQkFBa0IsV0FBVztBQUNoRSxxQkFBYTtBQUNiLG9CQUFZO0FBQ1osY0FBTSxrQkFBa0IsWUFBWSxTQUFTO0FBQzdDLGFBQUssVUFBVSxzQkFBc0I7QUFBQSxVQUNuQyxlQUFlO0FBQUEsVUFDZjtBQUFBLFVBQ0E7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBRUQsUUFBSSxHQUFHLFVBQVUsQ0FBQyxXQUFXO0FBQzNCLFVBQUksV0FBVyxXQUFXLFdBQVcsV0FBVztBQUM5QyxjQUFNLGFBQWE7QUFBQSxNQUNyQixXQUFXLFdBQVcsa0JBQWtCO0FBQ3RDLGNBQU0sYUFBYTtBQUFBLE1BQ3JCLFdBQVcsV0FBVyxTQUFTO0FBQzdCLGNBQU0sZ0JBQWdCO0FBQUEsTUFDeEIsV0FBVyxXQUFXLGVBQWU7QUFDbkMsY0FBTSxXQUFXO0FBQUEsTUFDbkIsV0FBVyxXQUFXLGdCQUFnQjtBQUNwQyxjQUFNLFlBQVk7QUFBQSxNQUNwQixXQUFXLFdBQVcsZUFBZTtBQUNuQyxZQUFJLFNBQVMsTUFBTSxXQUFXLENBQUM7QUFBQSxNQUNqQztBQUFBLElBQ0YsQ0FBQztBQUVEO0FBQUEsTUFDRSxPQUFPO0FBQUEsUUFDTCxvQkFBb0I7QUFBQSxVQUNsQixlQUFlO0FBQUEsVUFDZjtBQUFBLFVBQ0E7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsRUFBRSxZQUFZLEtBQU07QUFBQSxJQUN0QjtBQUdBLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxNQUFNLGFBQWE7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLElBQUksT0FBTztBQUFBLE1BQ25CO0FBQUEsTUFDQSxRQUFRO0FBQ04sY0FBTSxVQUFVLElBQUk7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxNQUNBLGVBQWU7QUFDYixjQUFNLGFBQWE7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sYUFBYTtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxjQUFjO0FBQ1osY0FBTSxhQUFhO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
